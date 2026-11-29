import { View } from 'react-native';

import type { HeatCell } from '@/domain/heatmap';
import { Fonts, getColors, Spacing, useTheme } from '@/theme';
import type { AccentName } from '@/theme/accents';

import { AppText } from './ui';

const COLUMN = '14.2857%';

type HabitHeatmapProps = {
  cells: HeatCell[];
  color: AccentName;
  labels: string[];
  monthLabel: string;
};

export function HabitHeatmap({ cells, color, labels, monthLabel }: HabitHeatmapProps) {
  const { mode, colors } = useTheme();
  const accent = getColors(mode, color);

  const fill = (status: HeatCell['status']) => {
    if (status === 'complete') return accent.primary;
    if (status === 'incomplete') return colors.incomplete;
    if (status === 'rest') return colors.restDaySoft;
    if (status === 'empty') return colors.unscheduled;
    return 'transparent';
  };

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <AppText variant="caption" color="textMuted" style={{ marginBottom: Spacing.xs }}>
        {monthLabel}
      </AppText>
      <View style={{ flexDirection: 'row' }}>
        {labels.map((label) => (
          <View key={label} style={{ width: COLUMN, alignItems: 'center' }}>
            <AppText variant="caption" color="textMuted" style={{ fontSize: 9, lineHeight: 12 }}>
              {label}
            </AppText>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>
        {cells.map((cell, index) => (
          <View key={cell.date || `blank-${index}`} style={{ width: COLUMN, padding: 2 }}>
            {cell.date ? (
              <View
                style={{
                  aspectRatio: 1,
                  borderRadius: 2,
                  backgroundColor: fill(cell.status),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppText
                  style={{
                    color: cell.status === 'complete' ? accent.onPrimary : colors.textSecondary,
                    fontFamily: Fonts.bodyMedium,
                    fontSize: 9,
                    lineHeight: 11,
                  }}
                >
                  {Number(cell.date.slice(8))}
                </AppText>
              </View>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
