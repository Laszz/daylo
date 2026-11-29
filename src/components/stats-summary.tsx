import { View } from 'react-native';

import { useI18n } from '@/i18n';
import { Fonts, Spacing, useTheme } from '@/theme';

import { AppCard, AppText } from './ui';

type StatsSummaryProps = {
  average: number;
  checkIns: number;
  streak: number;
  best: number;
};

export function StatsSummary({ average, checkIns, streak, best }: StatsSummaryProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const items = [
    { value: `${average}%`, label: t('average') },
    { value: String(checkIns), label: t('checkIns') },
    { value: String(streak), label: t('streak') },
    { value: String(best), label: t('best') },
  ];

  return (
    <AppCard padding={Spacing.md}>
      <View style={{ flexDirection: 'row' }}>
        {items.map((item, index) => (
          <View
            key={item.label}
            style={{
              flex: 1,
              alignItems: 'center',
borderStartWidth: index === 0 ? 0 : 1,
               borderStartColor: colors.border,
              paddingHorizontal: 2,
            }}
          >
            <AppText style={{ fontFamily: Fonts.display, fontSize: 22 }}>
              {item.value}
            </AppText>
            <AppText variant="caption" color="textMuted" style={{ marginTop: 2 }}>
              {item.label}
            </AppText>
          </View>
        ))}
      </View>
    </AppCard>
  );
}
