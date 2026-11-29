import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';

import type { AppColors } from '@/theme';
import { useTheme } from '@/theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: keyof AppColors;
  tint?: string;
  style?: ComponentProps<typeof MaterialCommunityIcons>['style'];
};

export function AppIcon({ name, size = 20, color = 'textSecondary', tint, style }: AppIconProps) {
  const { colors } = useTheme();
  return (
    <MaterialCommunityIcons name={name} size={size} color={tint ?? colors[color]} style={style} />
  );
}
