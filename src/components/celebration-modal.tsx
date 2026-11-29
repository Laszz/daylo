import { Modal, StyleSheet, View } from 'react-native';

import { milestoneKind } from '@/domain/milestones';
import { useI18n, type TranslationKey } from '@/i18n';
import { Spacing, useTheme } from '@/theme';

import { AppButton, AppCard, AppIcon, AppText } from './ui';

type CelebrationModalProps = {
  milestone: number | null;
  onClose: () => void;
};

function titleFor(milestone: number): TranslationKey {
  const kind = milestoneKind(milestone);
  if (kind === 'first') return 'celebration1Title';
  if (kind === 'early') return milestone === 3 ? 'celebration3Title' : 'celebration7Title';
  if (kind === 'weekly') return 'celebrationWeeklyTitle';
  if (kind === 'monthly') return 'celebrationMonthlyTitle';
  return 'celebrationYearlyTitle';
}

function bodyFor(milestone: number): TranslationKey {
  const kind = milestoneKind(milestone);
  if (kind === 'first') return 'celebration1Body';
  if (kind === 'early') return milestone === 3 ? 'celebration3Body' : 'celebration7Body';
  if (kind === 'weekly') return 'celebrationWeeklyBody';
  if (kind === 'monthly') return 'celebrationMonthlyBody';
  return 'celebrationYearlyBody';
}

export function CelebrationModal({ milestone, onClose }: CelebrationModalProps) {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <Modal
      visible={milestone !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <AppCard style={{ alignItems: 'center', gap: Spacing.md }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppIcon name="star-four-points" size={40} tint={colors.accent} />
          </View>
          <AppText variant="h2" style={{ textAlign: 'center' }}>
            {milestone ? t(titleFor(milestone), { count: milestone }) : ''}
          </AppText>
          <AppText color="textSecondary" style={{ textAlign: 'center' }}>
            {milestone ? t(bodyFor(milestone)) : ''}
          </AppText>
          <AppButton
            label={t('celebrationContinue')}
            onPress={onClose}
            style={{ alignSelf: 'stretch', marginTop: Spacing.sm }}
          />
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
