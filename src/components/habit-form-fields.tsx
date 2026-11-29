import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { categoryName, DESCRIPTION_MAX, HABIT_NAME_MAX, habitIcon } from '@/constants/habits';
import type { HabitType, TrackingType } from '@/db/types';
import { useI18n } from '@/i18n';
import type { HabitDraft } from '@/state/use-habit-form';
import { getColors, Radius, Spacing, useTheme } from '@/theme';

import { ColorPicker } from './form/icon-color-picker';
import { IconPickerSheet } from './form/icon-picker-sheet';
import {
  CategoriesSheet,
  goalDots,
  ReminderSheet,
  RepeatSheet,
  repeatLabel,
} from './form/option-sheets';
import { Segmented } from './form/sheet';
import { AppIcon, AppInput, AppText } from './ui';

type HabitFormFieldsProps = {
  draft: HabitDraft;
  update: (patch: Partial<HabitDraft>) => void;
};

export function HabitFormFields({ draft, update }: HabitFormFieldsProps) {
  const { t } = useI18n();
  const { colors, mode } = useTheme();
  const accent = getColors(mode, draft.color);
  const [sheet, setSheet] = useState<'icon' | 'repeat' | 'reminder' | 'categories' | null>(null);

  const typeOptions: { value: HabitType; label: string }[] = [
    { value: 'build', label: t('buildHabit') },
    { value: 'quit', label: t('quitHabit') },
  ];
  const trackingOptions: { value: TrackingType; label: string }[] = [
    { value: 'yesno', label: t('trackingYesNo') },
    { value: 'count', label: t('trackingCount') },
    { value: 'measure', label: t('trackingMeasure') },
  ];
  const categories = draft.categories.map((id) => categoryName(id, t)).join(', ');

  return (
    <>
      <View style={{ alignItems: 'center', marginBottom: Spacing.xxl }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('changeIcon')}
          onPress={() => setSheet('icon')}
          style={{ alignItems: 'center' }}
        >
          <View
            style={{
              width: 104,
              height: 104,
              borderRadius: 52,
              backgroundColor: accent.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppIcon name={habitIcon(draft.icon)} size={52} tint={accent.primary} />
            <View
              style={{
                position: 'absolute',
                right: 2,
                bottom: 2,
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: accent.primary,
                borderWidth: 3,
                borderColor: colors.background,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppIcon name="pencil" size={15} tint={accent.onPrimary} />
            </View>
          </View>
          <AppText variant="bodySemiBold" color="primary" style={{ marginTop: Spacing.sm }}>
            {t('changeIcon')}
          </AppText>
        </Pressable>
      </View>

      <FieldLabel>{t('nameLabel')}</FieldLabel>
      <AppInput
        value={draft.name}
        onChangeText={(name) => update({ name })}
        placeholder={t('namePlaceholder')}
        maxLength={HABIT_NAME_MAX}
        returnKeyType="next"
      />

      <FieldLabel>{t('descriptionLabel')}</FieldLabel>
      <AppInput
        value={draft.description}
        onChangeText={(description) => update({ description })}
        placeholder={t('descriptionPlaceholder')}
        maxLength={DESCRIPTION_MAX}
        multiline
      />

      <FieldLabel>{t('colorLabel')}</FieldLabel>
      <ColorPicker value={draft.color} onChange={(color) => update({ color })} />

      <FieldLabel>{t('habitTypeLabel')}</FieldLabel>
      <Segmented
        options={typeOptions}
        value={draft.type}
        onChange={(type) => update({ type })}
      />
      <Hint>{t(draft.type === 'build' ? 'buildHabitBody' : 'quitHabitBody')}</Hint>

      <FieldLabel>{t('repeatTitle')}</FieldLabel>
      <Row
        value={repeatLabel(draft, t)}
        dots={goalDots(draft)}
        onPress={() => setSheet('repeat')}
      />

      <FieldLabel>{t('trackingLabel')}</FieldLabel>
      <Segmented
        options={trackingOptions}
        value={draft.tracking}
        onChange={(tracking) => update({ tracking })}
      />
      <Hint>
        {t(
          draft.tracking === 'yesno'
            ? 'trackingYesNoBody'
            : draft.tracking === 'count'
              ? 'trackingCountBody'
              : 'trackingMeasureBody',
        )}
      </Hint>
      {draft.tracking !== 'yesno' ? (
        <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
          <View style={{ flex: 1, gap: Spacing.xs }}>
            <FieldLabel>{t('targetLabel')}</FieldLabel>
            <AppInput
              value={String(draft.target)}
              onChangeText={(text) => update({ target: Number(text.replace(/[^0-9]/g, '')) || 1 })}
              keyboardType="number-pad"
              maxLength={4}
            />
          </View>
          <View style={{ flex: 1, gap: Spacing.xs }}>
            <FieldLabel>{t('unitLabel')}</FieldLabel>
            <AppInput
              value={draft.unit}
              onChangeText={(unit) => update({ unit })}
              placeholder={draft.tracking === 'measure' ? t('unitMeasurePlaceholder') : t('unitCountPlaceholder')}
              maxLength={12}
            />
          </View>
        </View>
      ) : null}

      <FieldLabel>{t('reminderTitle')}</FieldLabel>
      <Row
        value={draft.reminderEnabled ? draft.reminderTime : t('noReminders')}
        onPress={() => setSheet('reminder')}
      />

      <FieldLabel>{t('categoriesTitle')}</FieldLabel>
      <Row
        value={categories || t('none')}
        onPress={() => setSheet('categories')}
      />

      <IconPickerSheet
        visible={sheet === 'icon'}
        value={draft.icon}
        onChange={(icon) => update({ icon })}
        onClose={() => setSheet(null)}
      />
      <RepeatSheet
        visible={sheet === 'repeat'}
        draft={draft}
        update={update}
        onClose={() => setSheet(null)}
      />
      <ReminderSheet
        visible={sheet === 'reminder'}
        draft={draft}
        update={update}
        onClose={() => setSheet(null)}
      />
      <CategoriesSheet
        visible={sheet === 'categories'}
        draft={draft}
        update={update}
        onClose={() => setSheet(null)}
      />
    </>
  );
}

function FieldLabel({ children }: { children: string }) {
  return (
    <AppText
      variant="label"
      color="textSecondary"
      style={{
        textTransform: 'uppercase',
        letterSpacing: 1,
        fontSize: 11,
        marginTop: Spacing.xl,
        marginBottom: Spacing.xs,
      }}
    >
      {children}
    </AppText>
  );
}

function Hint({ children }: { children: string }) {
  return (
    <AppText variant="caption" color="textMuted" style={{ marginTop: Spacing.xs }}>
      {children}
    </AppText>
  );
}

function Row({
  value,
  dots,
  onPress,
}: {
  value: string;
  dots?: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        minHeight: 54,
        paddingHorizontal: Spacing.lg,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <AppText variant="bodySemiBold" style={{ flex: 1 }} numberOfLines={1}>
        {value}
      </AppText>
      {dots !== undefined ? (
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {Array.from({ length: 7 }, (_, index) => (
            <View
              key={index}
              style={{
                width: 6,
                height: 6,
                borderRadius: 1,
                backgroundColor: index < dots ? colors.primary : colors.border,
              }}
            />
          ))}
        </View>
      ) : null}
      <AppIcon name="chevron-right" size={20} tint={colors.textMuted} />
    </Pressable>
  );
}
