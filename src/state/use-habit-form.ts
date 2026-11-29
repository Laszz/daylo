import { useCallback, useEffect, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { createHabit, getHabit, softDeleteHabit, updateHabit } from '@/db/habits';
import type { HabitFields, HabitGoal, HabitType, TrackingType } from '@/db/types';
import { todayKey } from '@/domain/date';
import { syncNotifications } from '@/lib/notifications';
import { useSettings } from '@/state/settings';
import type { AccentName } from '@/theme/accents';

import { DEFAULT_ACTIVE_DAYS } from '@/constants/habits';

export type HabitDraft = {
  name: string;
  description: string;
  icon: string;
  color: AccentName;
  categories: string[];
  type: HabitType;
  tracking: TrackingType;
  target: number;
  unit: string;
  goal: HabitGoal;
  goalCount: number;
  activeDays: number;
  reminderEnabled: boolean;
  reminderTime: string;
};

function blankDraft(accent: AccentName): HabitDraft {
  return {
    name: '',
    description: '',
    icon: 'water',
    color: accent,
    categories: [],
    type: 'build',
    tracking: 'yesno',
    target: 1,
    unit: '',
    goal: 'daily',
    goalCount: 3,
    activeDays: DEFAULT_ACTIVE_DAYS,
    reminderEnabled: false,
    reminderTime: '07:00',
  };
}

export function useHabitForm(id?: string) {
  const db = useSQLiteContext();
  const { settings } = useSettings();
  const [draft, setDraft] = useState<HabitDraft>(() => blankDraft(settings.accent));
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    getHabit(db, id)
      .then((habit) => {
        if (!active) return;
        if (!habit) {
          setNotFound(true);
          return;
        }
        setDraft({
          name: habit.name,
          description: habit.description,
          icon: habit.icon,
          color: habit.color,
          categories: habit.categories,
          type: habit.type,
          tracking: habit.tracking,
          target: habit.target,
          unit: habit.unit,
          goal: habit.goal,
          goalCount: habit.goalCount,
          activeDays: habit.activeDays,
          reminderEnabled: habit.reminderEnabled,
          reminderTime: habit.reminderTime ?? '07:00',
        });
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [db, id]);

  const update = useCallback((patch: Partial<HabitDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const fields: HabitFields = {
        name: draft.name.trim(),
        description: draft.description.trim(),
        icon: draft.icon,
        color: draft.color,
        categories: draft.categories,
        type: draft.type,
        tracking: draft.tracking,
        target: draft.tracking === 'yesno' ? 1 : Math.max(1, draft.target),
        unit: draft.tracking === 'yesno' ? '' : draft.unit.trim(),
        goal: draft.goal,
        goalCount: draft.goalCount,
        activeDays: draft.goal === 'daily' ? DEFAULT_ACTIVE_DAYS : draft.activeDays,
        reminderTime: draft.reminderTime,
        reminderEnabled: draft.reminderEnabled,
      };
      let habitId: string;
      if (id) {
        habitId = id;
        await updateHabit(db, id, fields, todayKey());
      } else {
        habitId = await createHabit(db, { ...fields, createdAt: todayKey() });
      }

      try {
        const sync = await syncNotifications(
          db,
          settings.language,
          settings.notificationsEnabled,
          draft.reminderEnabled,
        );
        if (
          draft.reminderEnabled &&
          settings.notificationsEnabled &&
          sync.permission === 'denied'
        ) {
          await updateHabit(db, habitId, { ...fields, reminderEnabled: false }, todayKey());
          try {
            await syncNotifications(db, settings.language, false, false);
          } catch {
            return { habitId, permissionDenied: true };
          }
          return { habitId, permissionDenied: true };
        }
      } catch {
        return { habitId, permissionDenied: false };
      }
      return { habitId, permissionDenied: false };
    } finally {
      setSaving(false);
    }
  }, [db, draft, id, settings.language, settings.notificationsEnabled]);

  const remove = useCallback(async () => {
    if (!id) return;
    await softDeleteHabit(db, id, todayKey());
    await syncNotifications(db, settings.language, settings.notificationsEnabled, false);
  }, [db, id, settings.language, settings.notificationsEnabled]);

  return { draft, update, save, remove, loading, saving, notFound };
}
