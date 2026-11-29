import { View } from 'react-native';

import type { StreakState } from '@/db/types';
import { useI18n } from '@/i18n';
import { Fonts, Spacing, useTheme } from '@/theme';

import { AppCard, AppIcon, AppText, ProgressBar } from './ui';

type StreakSummaryProps = {
  current: number;
  state: StreakState;
  done: number;
  total: number;
};

export function StreakSummary({ current, state, done, total }: StreakSummaryProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const color =
    state === 'active'
      ? colors.streakActive
      : state === 'frozen'
        ? colors.restDay
        : state === 'inactive'
          ? colors.streakInactive
          : colors.textMuted;
  const icon =
    state === 'active'
      ? 'fire'
      : state === 'frozen'
        ? 'snowflake'
        : state === 'inactive'
          ? 'circle-slice-8'
          : 'circle-outline';

  return (
    <AppCard style={{ marginBottom: Spacing.lg }} padding={Spacing.md}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
          <AppIcon name={icon} size={22} tint={color} />
          <AppText
            style={{
              color,
              fontFamily: Fonts.display,
              fontSize: current > 0 ? 20 : 14,
            }}
          >
            {current > 0 ? t('streakDays', { count: current }) : t('noStreak')}
          </AppText>
        </View>
        <AppText variant="bodySemiBold" color="textSecondary">
          {t('completedOf', { done, total })}
        </AppText>
      </View>
      <ProgressBar value={total === 0 ? 0 : done / total} height={4} style={{ marginTop: 10 }} />
    </AppCard>
  );
}
