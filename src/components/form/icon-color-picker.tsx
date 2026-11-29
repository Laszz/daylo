import { Pressable, View } from 'react-native';

import { ACCENT_NAMES, SWATCHES, useTheme } from '@/theme';
import type { AccentName } from '@/theme/accents';

import { AppIcon } from '../ui';

type ColorPickerProps = {
  value: AccentName;
  onChange: (value: AccentName) => void;
};

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {ACCENT_NAMES.map((name) => {
        const selected = name === value;
        return (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(name)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              borderWidth: 2,
              borderColor: selected ? colors.textPrimary : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: SWATCHES[name],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {selected ? <AppIcon name="check" size={18} tint="#FFFFFF" /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
