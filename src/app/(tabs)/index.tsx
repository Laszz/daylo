import { useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { CelebrationModal } from '@/components/celebration-modal';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { HabitCard } from '@/components/habit-card';
import { PixelPlant } from '@/components/pixel-art';
import { StreakSummary } from '@/components/streak-summary';
import { AppButton, AppCard, AppIcon, AppText, IconButton, Screen, Skeleton } from '@/components/ui';
import { softDeleteHabit } from '@/db/habits';
import { markMilestone } from '@/db/milestones';
import type { Habit } from '@/db/types';
import { setCompletion, setCompletionValue } from '@/db/logs';
import { todayKey } from '@/domain/date';
import { completionKey, completionValues, getDaySummary, isHabitComplete } from '@/domain/day';
import { milestoneAt } from '@/domain/milestones';
import { getStreak } from '@/domain/streak';
import { useI18n } from '@/i18n';
import { syncNotifications } from '@/lib/notifications';
import { useSettings } from '@/state/settings';
import { useDayData } from '@/state/use-day-data';
import { Spacing, useTheme } from '@/theme';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const { data, error, refresh } = useDayData();
  const { settings } = useSettings();
  const { t } = useI18n();
  const { colors } = useTheme();
  const selected = todayKey();
  const [celebration, setCelebration] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);
  const today = selected;

  const values = useMemo(() => completionValues(data?.completions ?? []), [data]);
  const activeHabits = useMemo(
    () =>
      [...(data?.habits.filter((habit) => !habit.deletedAt) ?? [])].sort((a, b) => {
        const aDone = isHabitComplete(a, selected, values);
        const bDone = isHabitComplete(b, selected, values);
        if (aDone !== bDone) return Number(aDone) - Number(bDone);
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [data, values, selected],
  );
  const summary = useMemo(
    () =>
      data
        ? getDaySummary(activeHabits, selected, data.schedules, data.restPeriods, values, today)
        : null,
    [data, activeHabits, selected, values, today],
  );
  const streak = useMemo(
    () =>
      data
        ? getStreak(activeHabits, today, data.schedules, data.restPeriods, data.completions)
        : null,
    [activeHabits, data, today],
  );
  const completedHabits = activeHabits.filter((habit) =>
    isHabitComplete(habit, selected, values),
  ).length;

  const deleteHabit = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    try {
      await softDeleteHabit(db, target.id, today);
      setDeleteTarget(null);
      await refresh();
      try {
        await syncNotifications(db, settings.language, settings.notificationsEnabled, false);
      } catch {
        return;
      }
    } catch {
      Alert.alert(t('error'), t('saveFailed'));
    }
  };

  const step = async (habit: Habit, delta: number) => {
    if (!data || summary?.isRestDay) return;
    try {
      if (settings.effectsEnabled) {
        await Haptics.impactAsync(
          delta < 0 ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
        );
      }
      const completedAt = new Date().toISOString();
      if (habit.tracking === 'yesno') {
        await setCompletion(db, habit.id, selected, delta > 0, completedAt);
      } else {
        const current = values.get(completionKey(habit.id, selected)) ?? 0;
        const target = Math.max(1, habit.target);
        await setCompletionValue(
          db,
          habit.id,
          selected,
          Math.min(target, Math.max(0, current + delta)),
          completedAt,
        );
      }
      const next = await refresh();
      if (!next) return;
      const nextValues = completionValues(next.completions);
      const nextSummary = getDaySummary(
        next.habits,
        selected,
        next.schedules,
        next.restPeriods,
        nextValues,
        today,
      );
      if (selected === today && nextSummary.status === 'complete') {
        const nextStreak = getStreak(
          next.habits,
          today,
          next.schedules,
          next.restPeriods,
          next.completions,
        );
        const milestone = milestoneAt(nextStreak.current);
        if (milestone && !next.milestones.includes(milestone)) {
          await markMilestone(db, milestone, today);
          if (settings.effectsEnabled) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          setCelebration(milestone);
        }
      }
    } catch {
      Alert.alert(t('error'), t('saveFailed'));
    }
  };

  if (error && !data) {
    return (
      <Screen scroll={false} contentStyle={{ justifyContent: 'center' }}>
        <AppText color="error">{t('error')}</AppText>
        <AppButton
          label={t('retry')}
          variant="secondary"
          onPress={refresh}
          style={{ marginTop: Spacing.lg }}
        />
      </Screen>
    );
  }

  if (!data || !summary || !streak) {
    return (
      <Screen>
        <Skeleton style={{ width: 90, height: 24 }} />
        <Skeleton style={{ width: '72%', height: 34, marginTop: 18 }} />
        <Skeleton style={{ width: '48%', height: 18, marginTop: 8 }} />
        <Skeleton style={{ height: 74, marginTop: 24 }} />
        <Skeleton style={{ height: 220, marginTop: 16 }} />
        <Skeleton style={{ height: 220, marginTop: 12 }} />
      </Screen>
    );
  }

  const hour = new Date().getHours();
  const greeting =
    hour < 11
      ? 'homeGreetingMorning'
      : hour < 15
        ? 'homeGreetingAfternoon'
        : hour < 19
          ? 'homeGreetingEvening'
          : 'homeGreetingNight';

  return (
    <>
      <Screen>
        <AppText
          style={{
            color: colors.primary,
            fontFamily: 'PixelifySans_700Bold',
            fontSize: 22,
            lineHeight: 26,
            letterSpacing: 1,
          }}
        >
          DAYLO
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: Spacing.lg,
            marginTop: Spacing.lg,
          }}
        >
          <View style={{ flex: 1, minWidth: 0, gap: Spacing.xs }}>
            <AppText variant="h1">{t(greeting)}</AppText>
            <AppText color="textSecondary">{t('homeSubtitle')}</AppText>
          </View>
          <IconButton
            icon="plus"
            label={t('addHabit')}
            variant="primary"
            size={40}
            onPress={() => router.push('/habit/new')}
          />
        </View>

        <View style={{ marginTop: Spacing.xl }}>
          <StreakSummary
            current={streak.current}
            state={streak.state}
            done={completedHabits}
            total={activeHabits.length}
          />
        </View>

        {summary.isRestDay ? (
          <AppCard
            style={{
              marginBottom: Spacing.lg,
              backgroundColor: colors.restDaySoft,
              borderColor: colors.restDay,
              flexDirection: 'row',
              alignItems: 'center',
              gap: Spacing.md,
            }}
          >
            <AppIcon name="snowflake" size={26} tint={colors.restDay} />
            <View style={{ flex: 1 }}>
              <AppText variant="bodySemiBold">{t('restDayTitle')}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t('restDayBody')}
              </AppText>
            </View>
          </AppCard>
        ) : null}

        {activeHabits.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: Spacing.huge }}>
            <PixelPlant />
            <AppText variant="h2" style={{ marginTop: Spacing.xl, textAlign: 'center' }}>
              {t('noHabitsTitle')}
            </AppText>
            <AppText color="textSecondary" style={{ marginTop: Spacing.sm, textAlign: 'center' }}>
              {t('noHabitsBody')}
            </AppText>
            <AppButton
              label={t('addHabit')}
              icon="plus"
              onPress={() => router.push('/habit/new')}
              style={{ alignSelf: 'stretch', marginTop: Spacing.xxl }}
            />
          </View>
        ) : (
          activeHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              date={selected}
              today={today}
              completions={data.completions}
              schedules={data.schedules}
              restPeriods={data.restPeriods}
              locked={summary.isRestDay}
              onStep={(delta) => void step(habit, delta)}
              onDelete={() => setDeleteTarget(habit)}
              onEdit={() =>
                router.push({ pathname: '/habit/[id]', params: { id: habit.id } })
              }
            />
          ))
        )}
      </Screen>
      <CelebrationModal milestone={celebration} onClose={() => setCelebration(null)} />
      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        title={t('deleteHabitTitle')}
        body={t('deleteHabitBody')}
        confirmLabel={t('deleteConfirm')}
        cancelLabel={t('cancel')}
        destructive
        onConfirm={() => void deleteHabit()}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
