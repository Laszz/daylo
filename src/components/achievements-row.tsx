import { View } from 'react-native';

import type { TranslationKey } from '@/i18n';
import { useI18n } from '@/i18n';
import { getColors, useTheme } from '@/theme';
import type { AccentName } from '@/theme/accents';

import { AppIcon, AppText } from './ui';

const TARGETS: {
  value: number;
  icon: 'star-four-points' | 'fire' | 'trophy-variant' | 'sprout' | 'shield-check';
  color: AccentName;
  label: TranslationKey;
}[] = [
  { value: 1, icon: 'star-four-points', color: 'gold', label: 'milestone1' },
  { value: 7, icon: 'fire', color: 'pink', label: 'milestone7' },
  { value: 30, icon: 'trophy-variant', color: 'purple', label: 'milestone30' },
  { value: 90, icon: 'sprout', color: 'green', label: 'milestone90' },
  { value: 365, icon: 'shield-check', color: 'blue', label: 'milestone365' },
];

export function AchievementsRow({ best }: { best: number }) {
  const { t } = useI18n();
  const { mode, colors } = useTheme();

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {TARGETS.map((target) => {
        const achieved = best >= target.value;
        const accent = getColors(mode, target.color);
        return (
          <View key={target.value} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 12,
                backgroundColor: achieved ? accent.primarySoft : colors.surfaceSecondary,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: achieved ? 1 : 0.55,
              }}
            >
              <AppIcon
                name={target.icon}
                size={26}
                tint={achieved ? accent.primary : colors.textMuted}
              />
            </View>
            <AppText
              variant="caption"
              color={achieved ? 'textSecondary' : 'textMuted'}
              style={{ fontSize: 10 }}
              numberOfLines={1}
            >
              {t(target.label)}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}
