import { useMemo } from 'react';
import { router } from 'expo-router';

import { AchievementsRow } from '@/components/achievements-row';
import { StatsSummary } from '@/components/stats-summary';
import { TopHabits } from '@/components/top-habits';
import { AppButton, AppText, Screen, SectionHeader, Skeleton } from '@/components/ui';
import { todayKey } from '@/domain/date';
import { getStatsSummary } from '@/domain/stats';
import { getStreak } from '@/domain/streak';
import { useI18n } from '@/i18n';
import { useDayData } from '@/state/use-day-data';
import { Spacing } from '@/theme';

export default function StatsScreen() {
  const { data, error, refresh } = useDayData();
  const { t } = useI18n();
  const today = todayKey();

  const model = useMemo(() => {
    if (!data) return null;
    return {
      summary: getStatsSummary(
        data.habits,
        today,
        data.schedules,
        data.restPeriods,
        data.completions,
      ),
      streak: getStreak(data.habits, today, data.schedules, data.restPeriods, data.completions),
    };
  }, [data, today]);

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

  if (!data || !model) {
    return (
      <Screen>
        <Skeleton style={{ width: '48%', height: 34 }} />
        <Skeleton style={{ height: 110, marginTop: 28 }} />
        <Skeleton style={{ height: 88, marginTop: 28 }} />
        <Skeleton style={{ height: 72, marginTop: 28 }} />
        <Skeleton style={{ height: 72, marginTop: 12 }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="h1" style={{ marginTop: Spacing.xs }}>
        {t('statsTitle')}
      </AppText>

      <SectionHeader title={t('summary')} meta={t('thisWeek')} style={{ marginTop: Spacing.xl }} />
      <StatsSummary
        average={model.summary.average}
        checkIns={model.summary.checkIns}
        streak={model.streak.current}
        best={model.streak.best}
      />

      <SectionHeader title={t('achievements')} style={{ marginTop: Spacing.xxl }} />
      <AchievementsRow best={model.streak.best} />

      <SectionHeader title={t('topHabits')} style={{ marginTop: Spacing.xxl }} />
      <TopHabits
        items={model.summary.topHabits}
        onPress={(id) => router.push({ pathname: '/habit/[id]', params: { id } })}
      />
    </Screen>
  );
}
