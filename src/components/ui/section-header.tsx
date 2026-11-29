import { View } from 'react-native';

import { Spacing } from '@/theme';

import { AppText } from './app-text';

type SectionHeaderProps = {
  title: string;
  meta?: string;
  style?: { marginTop?: number; marginBottom?: number };
};

export function SectionHeader({ title, meta, style }: SectionHeaderProps) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: Spacing.sm,
          gap: Spacing.sm,
        },
        style,
      ]}
    >
      <AppText variant="bodySemiBold" color="primary">
        {title}
      </AppText>
      {meta ? (
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {meta}
        </AppText>
      ) : null}
    </View>
  );
}
