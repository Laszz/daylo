import { useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { Fonts, Radius, Spacing, useTheme } from '@/theme';

type AppInputProps = TextInputProps & {
  multiline?: boolean;
};

export function AppInput({ multiline = false, style, onFocus, onBlur, ...rest }: AppInputProps) {
  const { colors, mode } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      multiline={multiline}
      placeholderTextColor={colors.textMuted}
      keyboardAppearance={mode}
      selectionColor={colors.primary}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[
        {
          minHeight: multiline ? 88 : 48,
          borderWidth: 1,
          borderColor: focused ? colors.primary : colors.border,
          borderRadius: Radius.md,
          backgroundColor: colors.surface,
          color: colors.textPrimary,
          fontFamily: Fonts.body,
          fontSize: 16,
          paddingHorizontal: Spacing.md,
          paddingVertical: multiline ? Spacing.md : 0,
          textAlignVertical: multiline ? 'top' : 'center',
        },
        style,
      ]}
      {...rest}
    />
  );
}
