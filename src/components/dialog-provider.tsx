import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { Spacing, useTheme } from '@/theme';

import { AppButton, AppCard, AppText } from './ui';

type DialogVariant = 'primary' | 'secondary' | 'danger';

export type DialogAction = {
  label: string;
  variant?: DialogVariant;
  onPress?: () => void;
};

type DialogState = {
  title: string;
  body?: string;
  actions: DialogAction[];
};

type ConfirmOptions = {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
};

type DialogContextValue = {
  alert: (title: string, body?: string, actions?: DialogAction[]) => void;
  confirm: (options: ConfirmOptions) => void;
};

const DialogContext = createContext<DialogContextValue | null>(null);

export function DialogProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const alert = useCallback((title: string, body?: string, actions?: DialogAction[]) => {
    setDialog({ title, body, actions: actions ?? [] });
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    setDialog({
      title: options.title,
      body: options.body,
      actions: [
        { label: options.cancelLabel, variant: 'secondary' },
        {
          label: options.confirmLabel,
          variant: options.destructive ? 'danger' : 'primary',
          onPress: options.onConfirm,
        },
      ],
    });
  }, []);

  const value = useMemo(() => ({ alert, confirm }), [alert, confirm]);
  const close = () => setDialog(null);
  const actions = dialog?.actions.length
    ? dialog.actions
    : [{ label: t('ok'), variant: 'primary' as const }];

  return (
    <DialogContext.Provider value={value}>
      {children}
      <Modal visible={Boolean(dialog)} transparent animationType="fade" onRequestClose={close}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <AppCard style={{ gap: Spacing.md }}>
            <AppText variant="h2">{dialog?.title}</AppText>
            {dialog?.body ? <AppText color="textSecondary">{dialog.body}</AppText> : null}
            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
              {actions.map((action, index) => (
                <AppButton
                  key={`${action.label}-${index}`}
                  label={action.label}
                  variant={action.variant ?? 'primary'}
                  style={{ flex: 1 }}
                  onPress={() => {
                    close();
                    action.onPress?.();
                  }}
                />
              ))}
            </View>
          </AppCard>
        </View>
      </Modal>
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error('useDialog must be used inside DialogProvider');
  return context;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
});
