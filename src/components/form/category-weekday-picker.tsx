import { Pressable, View } from 'react-native';

import { CATEGORIES, WEEKDAY_KEYS } from '@/constants/habits';
import { useI18n } from '@/i18n';
import { Radius, Spacing, useTheme } from '@/theme';

import { AppText } from '../ui';

type CategoryPickerProps = {
  value: string;
  onChange: (value: string) => void;
};

export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {CATEGORIES.map((category) => {
        const selected = category.id === value;
        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(category.id)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: Radius.sm,
              backgroundColor: selected ? colors.primary : colors.surfaceSecondary,
            }}
          >
            <AppText variant="caption" color={selected ? 'onPrimary' : 'textSecondary'}>
              {t(category.label)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

type WeekdayPickerProps = {
  value: number;
  onChange: (value: number) => void;
};

export function WeekdayPicker({ value, onChange }: WeekdayPickerProps) {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {WEEKDAY_KEYS.map((key, index) => {
        const selected = (value & (1 << index)) !== 0;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(value ^ (1 << index))}
            style={{
              flex: 1,
              height: 38,
              borderRadius: Radius.sm,
              backgroundColor: selected ? colors.primary : colors.surfaceSecondary,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: Spacing.xs,
            }}
          >
            <AppText variant="caption" color={selected ? 'onPrimary' : 'textSecondary'}>
              {t(key)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
