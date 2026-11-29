import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, useTheme } from '@/theme';

type ProgressBarProps = {
  value: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
};

export function ProgressBar({ value, height = 8, style }: ProgressBarProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(1, value));

  return (
    <View
      style={[
        {
          height,
          borderRadius: Radius.sm,
          backgroundColor: colors.progressTrack,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${Math.round(clamped * 100)}%`,
          height: '100%',
          backgroundColor: colors.progressFill,
        }}
      />
    </View>
  );
}
