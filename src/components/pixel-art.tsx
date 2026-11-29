import { View } from 'react-native';

import { useTheme } from '@/theme';

export function PixelPlant() {
  const { colors } = useTheme();

  return (
    <View style={{ width: 150, height: 140, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View
        style={{
          position: 'absolute',
          top: 18,
          right: 18,
          width: 8,
          height: 8,
          backgroundColor: colors.accent,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 48,
          left: 14,
          width: 7,
          height: 7,
          backgroundColor: colors.primaryHighlight,
        }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginBottom: 4 }}>
        <View style={{ width: 14, height: 28, backgroundColor: colors.success }} />
        <View style={{ width: 14, height: 44, backgroundColor: colors.success }} />
        <View style={{ width: 14, height: 20, backgroundColor: colors.success }} />
      </View>
      <View style={{ width: 62, height: 8, backgroundColor: colors.accent }} />
      <View style={{ width: 48, height: 14, backgroundColor: colors.primary }} />
    </View>
  );
}

export function PixelBook() {
  const { colors } = useTheme();

  return (
    <View style={{ width: 150, height: 170, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          top: 14,
          right: 12,
          width: 10,
          height: 10,
          backgroundColor: colors.accent,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 28,
          left: 8,
          width: 7,
          height: 7,
          backgroundColor: colors.primaryHighlight,
        }}
      />
      <View style={{ width: 32, height: 12, backgroundColor: colors.textMuted }} />
      <View style={{ width: 66, height: 8, backgroundColor: colors.primary }} />
      <View
        style={{
          width: 96,
          height: 104,
          backgroundColor: colors.primary,
          padding: 10,
        }}
      >
        <View style={{ flex: 1, backgroundColor: colors.surface, padding: 8, gap: 8 }}>
          {[0, 1, 2].map((row) => (
            <View key={row} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 6, height: 6, backgroundColor: colors.accent }} />
              <View
                style={{
                  flex: 1,
                  height: 5,
                  backgroundColor: row === 1 ? colors.primarySoft : colors.border,
                }}
              />
            </View>
          ))}
        </View>
      </View>
      <View style={{ width: 80, height: 8, backgroundColor: colors.primary }} />
    </View>
  );
}
