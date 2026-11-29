import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';

import { pad } from '@/domain/date';
import { useI18n } from '@/i18n';
import { Radius, Spacing, useTheme } from '@/theme';

import { AppButton, AppCard, AppIcon, AppText } from '../ui';

type TimeFieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

function toDate(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  return new Date(2000, 0, 1, hour, minute);
}

function toValue(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function TimeField({ value, onChange, disabled = false }: TimeFieldProps) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(value);

  const open = () => {
    if (disabled) return;
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: toDate(value),
        mode: 'time',
        is24Hour: true,
        onChange: (event, selected) => {
          if (event.type === 'set' && selected) onChange(toValue(selected));
        },
      });
      return;
    }
    setPending(value);
    setShow(true);
  };

  const label = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(toDate(value));

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('reminderTimeLabel')}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={open}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: Radius.sm,
          paddingHorizontal: 10,
          paddingVertical: 7,
          opacity: disabled ? 0.45 : 1,
        }}
      >
        <AppIcon name="clock-outline" size={16} color="textSecondary" />
        <AppText variant="label">{label}</AppText>
      </Pressable>
      <Modal visible={show} transparent animationType="fade" onRequestClose={() => setShow(false)}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShow(false)} />
          <AppCard style={{ gap: Spacing.md }}>
            <AppText variant="title" style={{ textAlign: 'center' }}>
              {t('reminderTimeLabel')}
            </AppText>
            <DateTimePicker
              value={toDate(pending)}
              mode="time"
              display="spinner"
              is24Hour
              onChange={(_, selected) => selected && setPending(toValue(selected))}
            />
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <AppButton
                label={t('cancel')}
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => setShow(false)}
              />
              <AppButton
                label={t('save')}
                style={{ flex: 1 }}
                onPress={() => {
                  onChange(pending);
                  setShow(false);
                }}
              />
            </View>
          </AppCard>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
});
