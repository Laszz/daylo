import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { Spacing } from '@/theme';

import { AppCard, AppText } from '../ui';

type FormSectionProps = {
  label?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function FormSection({ label, children, style }: FormSectionProps) {
  return (
    <AppCard style={[{ gap: Spacing.sm, marginBottom: Spacing.md }, style]}>
      {label ? (
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
      ) : null}
      {children}
    </AppCard>
  );
}
