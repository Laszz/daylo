import { Modal, StyleSheet, View } from 'react-native';

import { Spacing, useTheme } from '@/theme';

import { AppButton, AppCard, AppText } from './ui';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <AppCard style={{ gap: Spacing.md }}>
          <AppText variant="h2">{title}</AppText>
          <AppText color="textSecondary">{body}</AppText>
          <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
            <AppButton
              label={cancelLabel}
              variant="secondary"
              style={{ flex: 1 }}
              onPress={onCancel}
            />
            <AppButton
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              style={{ flex: 1 }}
              onPress={onConfirm}
            />
          </View>
        </AppCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
});
