import { Pressable } from 'react-native';

import { Radius, useTheme } from '@/theme';

import { AppIcon } from './app-icon';

type PixelCheckboxProps = {
  checked: boolean;
  onPress: () => void;
  label: string;
  disabled?: boolean;
  size?: number;
  color?: string;
};

export function PixelCheckbox({
  checked,
  onPress,
  label,
  disabled = false,
  size = 30,
  color,
}: PixelCheckboxProps) {
  const { colors } = useTheme();
  const fill = color ?? colors.primary;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: Radius.sm + 2,
        borderWidth: 2,
        borderColor: checked ? fill : colors.border,
        backgroundColor: checked ? fill : colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      {checked ? <AppIcon name="check-bold" size={size * 0.62} color="onPrimary" /> : null}
    </Pressable>
  );
}
