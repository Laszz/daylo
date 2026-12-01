import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { categoryName, habitIcon, WEEKDAY_KEYS } from '@/constants/habits';
import type { Completion, Habit, HabitSchedule, RestPeriod } from '@/db/types';
import { formatMonthYear, monthStart } from '@/domain/date';
import { completionKey, completionValues, isHabitComplete } from '@/domain/day';
import { buildMonthlyHabitHeatmap } from '@/domain/heatmap';
import { useI18n } from '@/i18n';
import { getColors, Spacing, useTheme } from '@/theme';

import { HabitHeatmap } from './habit-heatmap';
import { AppCard, AppIcon, AppText, IconButton, PixelCheckbox } from './ui';

type HabitCardProps = {
  habit: Habit;
  date: string;
  today: string;
  completions: Completion[];
  schedules: HabitSchedule[];
  restPeriods: RestPeriod[];
  onStep: (delta: number) => void;
  onEdit: () => void;
  onDelete: () => void;
  locked?: boolean;
};

export function HabitCard({
  habit,
  date,
  today,
  completions,
  schedules,
  restPeriods,
  onStep,
  onEdit,
  onDelete,
  locked = false,
}: HabitCardProps) {
  const { t, locale } = useI18n();
  const { mode } = useTheme();
  const habitColors = getColors(mode, habit.color);
  const values = useMemo(() => completionValues(completions), [completions]);
  const checked = isHabitComplete(habit, date, values);
  const value = values.get(completionKey(habit.id, date)) ?? 0;
  const month = monthStart(today);
  const heatmap = useMemo(
    () => buildMonthlyHabitHeatmap(habit, month, schedules, restPeriods, values, today),
    [habit, month, schedules, restPeriods, values, today],
  );
  const categories = habit.categories
    .map((id) => categoryName(id, t))
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('editHabitA11y', { name: habit.name })}
      onPress={onEdit}
      style={{ marginBottom: Spacing.md }}
    >
      <AppCard>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md }}>
          <View
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: 'row',
              alignItems: 'center',
              gap: Spacing.md,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: habitColors.primarySoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppIcon name={habitIcon(habit.icon)} size={23} tint={habitColors.primary} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <AppText variant="bodySemiBold" numberOfLines={1}>
                {habit.name}
              </AppText>
              <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                {categories || t('categoryOther')}
                {habit.reminderEnabled && habit.reminderTime ? ` · ${habit.reminderTime}` : ''}
              </AppText>
              {habit.description ? (
                <AppText variant="caption" color="textMuted" numberOfLines={1}>
                  {habit.description}
                </AppText>
              ) : null}
            </View>
          </View>
          <View style={{ alignItems: 'center', gap: Spacing.xs }}>
            {habit.tracking === 'yesno' ? (
              <PixelCheckbox
                checked={checked}
                disabled={locked}
                onPress={() => onStep(checked ? -1 : 1)}
                label={t(checked ? 'uncheckHabitA11y' : 'checkHabitA11y', { name: habit.name })}
                color={habitColors.primary}
              />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <IconButton
                  icon="minus"
                  label={t('decreaseHabitA11y', { name: habit.name })}
                  variant="plain"
                  size={26}
                  disabled={locked}
                  onPress={() => onStep(-1)}
                />
                <AppText variant="caption" numberOfLines={1}>
                  {`${value}/${habit.target}${habit.unit ? ` ${habit.unit}` : ''}`}
                </AppText>
                <IconButton
                  icon="plus"
                  label={t('increaseHabitA11y', { name: habit.name })}
                  variant="plain"
                  size={26}
                  disabled={locked}
                  onPress={() => onStep(1)}
                />
              </View>
            )}
            <IconButton
              icon="trash-can-outline"
              label={t('deleteHabit')}
              variant="soft"
              size={30}
              onPress={onDelete}
            />
          </View>
        </View>
        <View style={{ marginTop: Spacing.md }}>
          <HabitHeatmap
            cells={heatmap.cells}
            color={habit.color}
            labels={WEEKDAY_KEYS.map((key) => t(key))}
            monthLabel={formatMonthYear(month, locale)}
          />
        </View>
      </AppCard>
    </Pressable>
  );
}
