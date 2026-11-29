import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Spacing } from '@/theme';

import { AppText } from './ui';

type SettingsRowProps = {
  title: string;
  body?: string;
  right?: ReactNode;
  onPress?: () => void;
};

export function SettingsRow({ title, body, right, onPress }: SettingsRowProps) {
  const content = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        padding: Spacing.lg,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <AppText variant="bodySemiBold">{title}</AppText>
        {body ? (
          <AppText variant="caption" color="textSecondary">
            {body}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );

  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {content}
    </Pressable>
  ) : (
    content
  );
}

