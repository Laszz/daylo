import { Text, type TextProps } from 'react-native';

import { Fonts, FontSizes, type AppColors } from '@/theme';
import { useTheme } from '@/theme';

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'title'
  | 'body'
  | 'bodyMedium'
  | 'bodySemiBold'
  | 'caption'
  | 'label';

const VARIANTS = {
  display: { fontFamily: Fonts.display, fontSize: FontSizes.display, lineHeight: 34 },
  h1: { fontFamily: Fonts.display, fontSize: FontSizes.h1, lineHeight: 30 },
  h2: { fontFamily: Fonts.display, fontSize: FontSizes.h2, lineHeight: 26 },
  title: { fontFamily: Fonts.bodySemiBold, fontSize: FontSizes.title, lineHeight: 24 },
  body: { fontFamily: Fonts.body, fontSize: FontSizes.bodyLarge, lineHeight: 23 },
  bodyMedium: { fontFamily: Fonts.bodyMedium, fontSize: FontSizes.bodyLarge, lineHeight: 23 },
  bodySemiBold: { fontFamily: Fonts.bodySemiBold, fontSize: FontSizes.bodyLarge, lineHeight: 23 },
  caption: { fontFamily: Fonts.body, fontSize: FontSizes.caption, lineHeight: 17 },
  label: { fontFamily: Fonts.bodySemiBold, fontSize: FontSizes.body, lineHeight: 19 },
} as const;

type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: keyof AppColors;
};

export function AppText({ variant = 'body', color = 'textPrimary', style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  return <Text style={[VARIANTS[variant], { color: colors[color] }, style]} {...rest} />;
}
