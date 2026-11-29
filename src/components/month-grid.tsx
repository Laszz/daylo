import { Pressable, View } from 'react-native';

import { WEEKDAY_KEYS } from '@/constants/habits';
import type { Habit, HabitSchedule, RestPeriod } from '@/db/types';
import {
  formatCalendarDate,
  formatMonthYear,
  monthDays,
  monthOffset,
} from '@/domain/date';
import { getDaySummary } from '@/domain/day';
import { useI18n } from '@/i18n';
import { Fonts, Spacing, useTheme } from '@/theme';

import { AppCard, AppText } from './ui';

const COLUMN = '14.2857%';

type MonthGridProps = {
  habits: Habit[];
  month: string;
  today: string;
  selected: string;
  values: Map<string, number>;
  schedules: HabitSchedule[];
  restPeriods: RestPeriod[];
  onSelect: (date: string) => void;
};

export function MonthGrid({
  habits,
  month,
  today,
  selected,
  values,
  schedules,
  restPeriods,
  onSelect,
}: MonthGridProps) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const offset = monthOffset(month);
  const days = monthDays(month);

  return (
    <AppCard style={{ marginBottom: Spacing.md }}>
      <AppText variant="title">{formatMonthYear(month, locale)}</AppText>
      <View style={{ flexDirection: 'row', marginTop: Spacing.sm }}>
        {WEEKDAY_KEYS.map((key) => (
          <View key={key} style={{ width: COLUMN, alignItems: 'center' }}>
            <AppText variant="caption" color="textMuted" style={{ fontSize: 10 }}>
              {t(key)}
            </AppText>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>
        {Array.from({ length: offset }, (_, index) => (
          <View key={`blank-${index}`} style={{ width: COLUMN, padding: 2 }} />
        ))}
        {days.map((day) => {
          const summary = getDaySummary(habits, day, schedules, restPeriods, values, today);
          const status = summary.isFuture ? 'future' : summary.status;
          const isSelected = day === selected;
          const background =
            status === 'complete'
              ? colors.primary
              : status === 'incomplete'
                ? colors.surfaceSecondary
                : status === 'rest'
                  ? colors.restDaySoft
                  : 'transparent';
          const textColor =
            status === 'complete'
              ? colors.onPrimary
              : status === 'incomplete'
                ? colors.textSecondary
                : status === 'rest'
                  ? colors.restDay
                  : status === 'future'
                    ? colors.disabled
                    : colors.textMuted;
          const statusLabel =
            status === 'complete'
              ? t('completed')
              : status === 'incomplete'
                ? t('notCompleted')
                : status === 'rest'
                  ? t('restDayLegend')
                  : status === 'future'
                    ? t('futureDate')
                    : t('empty');

          return (
            <View key={day} style={{ width: COLUMN, padding: 2 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${formatCalendarDate(day, locale)}, ${statusLabel}`}
                accessibilityState={{ selected: isSelected, disabled: status === 'future' }}
                disabled={status === 'future'}
                onPress={() => onSelect(day)}
                style={{
                  aspectRatio: 1,
                  borderRadius: 4,
                  backgroundColor: background,
                  borderWidth: isSelected ? 2 : day === today ? 1 : 0,
                  borderColor: isSelected ? colors.primaryPressed : colors.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppText
                  style={{
                    color: textColor,
                    fontFamily: Fonts.bodySemiBold,
                    fontSize: 12,
                  }}
                >
                  {Number(day.slice(8))}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>
    </AppCard>
  );
}
