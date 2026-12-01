import { Pressable, View } from 'react-native';

import { habitIcon } from '@/constants/habits';
import type { TopHabit } from '@/domain/stats';
import { useI18n } from '@/i18n';
import { getColors, Spacing, useTheme } from '@/theme';

import { AppCard, AppIcon, AppText } from './ui';

type TopHabitsProps = {
  items: TopHabit[];
  onPress: (habitId: string) => void;
};

function formatTime(minutes: number) {
  if (!Number.isFinite(minutes)) return '—';
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function TopHabits({ items, onPress }: TopHabitsProps) {
  const { t } = useI18n();
  const { mode } = useTheme();

  if (items.length === 0) {
    return (
      <AppCard>
        <AppText color="textMuted">{t('noTopHabits')}</AppText>
      </AppCard>
    );
  }

  return (
    <View style={{ gap: Spacing.sm }}>
      {items.map((item) => {
        const colors = getColors(mode, item.habit.color);
        return (
          <Pressable
            key={item.habit.id}
            accessibilityRole="button"
            onPress={() => onPress(item.habit.id)}
          >
            <AppCard
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: Spacing.md,
                padding: Spacing.md,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                   backgroundColor: colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppIcon name={habitIcon(item.habit.icon)} size={20} tint={colors.primary} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppText variant="bodySemiBold" numberOfLines={1}>
                  {item.habit.name}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {t('checkInCount', { count: item.checkIns })} · {formatTime(item.averageMinutes)}
                </AppText>
              </View>
              <AppIcon name="chevron-right" size={20} color="textMuted" />
            </AppCard>
          </Pressable>
        );
      })}
    </View>
  );
}
