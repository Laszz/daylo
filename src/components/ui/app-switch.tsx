import { Pressable } from 'react-native';

import { useTheme } from '@/theme';

type AppSwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
};

export function AppSwitch({ value, onValueChange, label, disabled = false }: AppSwitchProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      style={{
        width: 46,
        height: 26,
        borderRadius: 13,
        padding: 3,
        backgroundColor: value ? colors.primary : colors.progressTrack,
        opacity: disabled ? 0.45 : 1,
        justifyContent: 'center',
      }}
    >
      <Pressable
        pointerEvents="none"
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: value ? colors.onPrimary : colors.surface,
          transform: [{ translateX: value ? 20 : 0 }],
        }}
      />
    </Pressable>
  );
}
