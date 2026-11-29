import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { View } from 'react-native';

import { MonthGrid } from '@/components/month-grid';
import { AppButton, AppCard, AppText, IconButton, Screen, Skeleton } from '@/components/ui';
import {
  formatCalendarDate,
  formatMonthYear,
  monthStart,
  shiftMonth,
  todayKey,
} from '@/domain/date';
import { completionValues, getDaySummary } from '@/domain/day';
import { useI18n } from '@/i18n';
import { useDayData } from '@/state/use-day-data';
import { Spacing, useTheme } from '@/theme';

export default function CalendarScreen() {
  const { data, error, refresh } = useDayData();
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const today = todayKey();
  const [selectedDate, setSelectedDate] = useState(today);
  const [anchor, setAnchor] = useState(() => monthStart(today));

  useFocusEffect(
    useCallback(() => {
      const current = todayKey();
      setSelectedDate(current);
      setAnchor(monthStart(current));
    }, []),
  );

  const activeHabits = useMemo(
    () => data?.habits.filter((habit) => !habit.deletedAt) ?? [],
    [data],
  );
  const months = useMemo(
    () => [-1, 0, 1].map((offset) => shiftMonth(anchor, offset)),
    [anchor],
  );
  const values = useMemo(() => completionValues(data?.completions ?? []), [data]);
  const selectedSummary = data
    ? getDaySummary(
        activeHabits,
        selectedDate,
        data.schedules,
        data.restPeriods,
        values,
        today,
      )
    : null;
  const selectedStatus = selectedSummary?.isFuture ? 'future' : selectedSummary?.status;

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

  if (!data) {
    return (
      <Screen>
        <Skeleton style={{ width: 100, height: 14 }} />
        <Skeleton style={{ width: '46%', height: 34, marginTop: 8 }} />
        <Skeleton style={{ height: 74, marginTop: 24 }} />
        <Skeleton style={{ height: 48, marginTop: 12 }} />
        <Skeleton style={{ height: 280, marginTop: 12 }} />
        <Skeleton style={{ height: 280, marginTop: 12 }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText
        variant="caption"
        color="primary"
        style={{ letterSpacing: 2, marginTop: Spacing.xs, textTransform: 'uppercase' }}
      >
        {t('questLog')}
      </AppText>
      <AppText variant="h1" style={{ marginTop: 2 }}>
        {t('calendarTitle')}
      </AppText>

      <AppCard
            style={{
              marginTop: Spacing.lg,
              flexDirection: 'row',
              alignItems: 'center',
              gap: Spacing.md,
            }}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="bodySemiBold">{formatCalendarDate(selectedDate, locale)}</AppText>
              <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
                {t('completedOf', {
                  done: selectedSummary?.completed ?? 0,
                  total: selectedSummary?.total ?? activeHabits.length,
                })}
              </AppText>
            </View>
            <StatusBadge status={selectedStatus ?? 'empty'} />
          </AppCard>

          <AppCard
            padding={Spacing.sm}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: Spacing.sm,
              marginTop: Spacing.md,
              marginBottom: Spacing.md,
            }}
          >
            <IconButton
              icon="chevron-left"
              label={t('previousMonth')}
              variant="plain"
              size={36}
              onPress={() => setAnchor(shiftMonth(anchor, -3))}
            />
            <AppText variant="bodySemiBold" style={{ flex: 1, textAlign: 'center' }}>
              {t('calendarRange', {
                start: formatMonthYear(months[0], locale),
                end: formatMonthYear(months[2], locale),
              })}
            </AppText>
            <IconButton
              icon="chevron-right"
              label={t('nextMonth')}
              variant="plain"
              size={36}
              onPress={() => setAnchor(shiftMonth(anchor, 3))}
            />
          </AppCard>

          {months.map((month) => (
            <MonthGrid
              key={month}
              habits={activeHabits}
              month={month}
              today={today}
              selected={selectedDate}
              values={values}
              schedules={data.schedules}
              restPeriods={data.restPeriods}
              onSelect={setSelectedDate}
            />
          ))}

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: Spacing.md,
              marginTop: Spacing.sm,
            }}
          >
            <Legend color={colors.primary} label={t('completed')} />
            <Legend color={colors.surfaceSecondary} label={t('notCompleted')} />
            <Legend color={colors.restDaySoft} label={t('restDayLegend')} />
          </View>
    </Screen>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const label =
    status === 'complete'
      ? t('completed')
      : status === 'incomplete'
        ? t('notCompleted')
        : status === 'rest'
          ? t('restDayLegend')
          : status === 'future'
            ? t('futureDate')
            : t('empty');
  const background =
    status === 'complete'
      ? colors.primarySoft
      : status === 'rest'
        ? colors.restDaySoft
        : colors.surfaceSecondary;
  const color =
    status === 'complete'
      ? colors.primary
      : status === 'rest'
        ? colors.restDay
        : colors.textSecondary;

  return (
    <View style={{ borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: background }}>
      <AppText variant="caption" style={{ color }}>
        {label}
      </AppText>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
    </View>
  );
}
