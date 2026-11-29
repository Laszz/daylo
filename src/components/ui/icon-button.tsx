import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, useTheme } from '@/theme';

import { AppIcon, type IconName } from './app-icon';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'plain';
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon,
  label,
  onPress,
  variant = 'soft',
  size = 44,
  disabled = false,
  style,
}: IconButtonProps) {
  const { colors } = useTheme();
  const background =
    variant === 'primary' ? colors.primary : variant === 'soft' ? colors.surfaceSecondary : 'transparent';
  const color = variant === 'primary' ? 'onPrimary' : variant === 'soft' ? 'textPrimary' : 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: Radius.md,
          backgroundColor: background,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.35 : pressed ? 0.7 : 1,
          transform: [{ scale: disabled ? 1 : pressed ? 0.96 : 1 }],
        },
        style,
      ]}
    >
      <AppIcon name={icon} size={Math.round(size * 0.5)} color={color} />
    </Pressable>
  );
}
