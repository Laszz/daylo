import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { Fonts, Radius, Spacing, useTheme } from '@/theme';

import { AppIcon, type IconName } from './app-icon';
import { AppText } from './app-text';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

type AppButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  style,
}: AppButtonProps) {
  const { colors } = useTheme();
  const palette = {
    primary: {
      background: colors.primary,
      border: colors.primaryPressed,
      text: colors.onPrimary,
      icon: 'onPrimary' as const,
    },
    secondary: {
      background: colors.surface,
      border: colors.border,
      text: colors.textPrimary,
      icon: 'textPrimary' as const,
    },
    ghost: {
      background: 'transparent',
      border: 'transparent',
      text: colors.primary,
      icon: 'primary' as const,
    },
    danger: {
      background: colors.error,
      border: colors.error,
      text: '#FFFFFF',
      icon: 'textPrimary' as const,
    },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 48,
          borderRadius: Radius.md,
          borderWidth: variant === 'ghost' ? 0 : 1,
          borderBottomWidth: variant === 'ghost' ? 0 : 3,
          borderColor: palette.border,
          backgroundColor: palette.background,
          paddingHorizontal: Spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: Spacing.sm,
          opacity: disabled ? 0.45 : pressed ? 0.82 : 1,
          transform: [{ scale: disabled || loading ? 1 : pressed ? 0.96 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <>
          {icon ? <AppIcon name={icon} size={18} color={palette.icon} /> : null}
          <AppText
            style={{ color: palette.text, fontFamily: Fonts.bodySemiBold, fontSize: 15 }}
          >
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}
