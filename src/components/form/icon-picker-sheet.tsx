import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { HABIT_ICONS } from '@/constants/habits';
import { useI18n } from '@/i18n';
import { Radius, useTheme } from '@/theme';

import { AppIcon, AppInput, AppText } from '../ui';
import { Sheet } from './sheet';

type IconPickerSheetProps = {
  visible: boolean;
  value: string;
  onClose: () => void;
  onChange: (icon: string) => void;
};

export function IconPickerSheet({ visible, value, onClose, onChange }: IconPickerSheetProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');

  const icons = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return HABIT_ICONS;
    return HABIT_ICONS.filter((icon) => icon.includes(needle));
  }, [query]);

  return (
    <Sheet visible={visible} title={t('changeIcon')} onClose={onClose}>
      <AppInput
        value={query}
        onChangeText={setQuery}
        placeholder={t('searchIcons')}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {icons.length === 0 ? (
        <AppText color="textSecondary">{t('noIconsFound')}</AppText>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {icons.map((icon) => {
            const selected = icon === value;
            return (
              <Pressable
                key={icon}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  onChange(icon);
                  onClose();
                }}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: Radius.md,
                  borderWidth: 1,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primarySoft : colors.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppIcon
                  name={icon}
                  size={26}
                  tint={selected ? colors.primary : colors.textPrimary}
                />
              </Pressable>
            );
          })}
        </View>
      )}
    </Sheet>
  );
}
