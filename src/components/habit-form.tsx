import { useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';

import { ConfirmDialog } from './confirm-dialog';
import { HabitFormFields } from './habit-form-fields';
import { AppButton, AppText, IconButton, Screen, Skeleton } from './ui';
import { useI18n } from '@/i18n';
import { openNotificationSettings } from '@/lib/notifications';
import { useHabitForm } from '@/state/use-habit-form';
import { Spacing } from '@/theme';

export function HabitForm({ habitId }: { habitId?: string }) {
  const { draft, update, save, remove, loading, saving, notFound } = useHabitForm(habitId);
  const { t } = useI18n();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const back = () => router.back();

  const submit = async () => {
    if (!draft.name.trim()) {
      Alert.alert(t('error'), t('nameRequired'));
      return;
    }
    if (draft.goal === 'specific' && draft.activeDays === 0) {
      Alert.alert(t('error'), t('selectAtLeastOneDay'));
      return;
    }
    if (draft.goal !== 'daily' && draft.goal !== 'specific' && draft.goalCount < 1) {
      Alert.alert(t('error'), t('goalCountRequired'));
      return;
    }
    try {
      const result = await save();
      if (result.permissionDenied) {
        Alert.alert(t('permissionDeniedTitle'), t('permissionDeniedBody'), [
          { text: t('continue'), onPress: back },
          {
            text: t('openSettings'),
            onPress: () => {
              openNotificationSettings();
              back();
            },
          },
        ]);
      } else {
        back();
      }
    } catch (cause) {
      if (cause instanceof Error && cause.message === 'HABIT_LIMIT') {
        Alert.alert(t('limitReachedTitle'), t('limitReachedBody'));
      } else {
        Alert.alert(t('error'), t('saveFailed'));
      }
    }
  };

  const confirmDelete = async () => {
    try {
      await remove();
      setDeleteOpen(false);
      back();
    } catch {
      Alert.alert(t('error'), t('saveFailed'));
    }
  };

  if (notFound) {
    return (
      <Screen scroll={false} contentStyle={{ justifyContent: 'center' }}>
        <AppText variant="h2">{t('error')}</AppText>
        <AppButton
          label={t('back')}
          variant="secondary"
          onPress={back}
          style={{ marginTop: Spacing.lg }}
        />
      </Screen>
    );
  }

  if (loading) {
    return (
      <Screen>
        <Skeleton style={{ width: 40, height: 40, borderRadius: 20 }} />
        <Skeleton style={{ width: 110, height: 110, borderRadius: 55, alignSelf: 'center', marginTop: 24 }} />
        <Skeleton style={{ height: 54, marginTop: 32 }} />
        <Skeleton style={{ height: 80, marginTop: 16 }} />
        <Skeleton style={{ height: 54, marginTop: 16 }} />
        <Skeleton style={{ height: 54, marginTop: 16 }} />
      </Screen>
    );
  }

  return (
    <>
      <Screen>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: Spacing.lg,
          }}
        >
          <IconButton icon="close" label={t('cancel')} variant="soft" size={40} onPress={back} />
          <AppText variant="h2" style={{ flex: 1, textAlign: 'center' }}>
            {t(habitId ? 'editHabitTitle' : 'newHabitTitle')}
          </AppText>
          <View style={{ width: 40 }} />
        </View>
        <HabitFormFields draft={draft} update={update} />
        <AppButton
          label={t('saveHabit')}
          loading={saving}
          onPress={submit}
          style={{ marginTop: Spacing.xxl }}
        />
        {habitId ? (
          <AppButton
            label={t('deleteHabit')}
            variant="danger"
            icon="trash-can-outline"
            onPress={() => setDeleteOpen(true)}
            style={{ marginTop: Spacing.md }}
          />
        ) : null}
      </Screen>
      <ConfirmDialog
        visible={deleteOpen}
        title={t('deleteHabitTitle')}
        body={t('deleteHabitBody')}
        confirmLabel={t('deleteConfirm')}
        cancelLabel={t('cancel')}
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}
