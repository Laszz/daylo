import { useState, type ComponentProps } from 'react';
import { Pressable, View } from 'react-native';

import { CATEGORIES, WEEKDAY_KEYS, categoryIcon, categoryName, customCategoryId } from '@/constants/habits';
import type { HabitGoal } from '@/db/types';
import type { TranslationKey } from '@/i18n';
import { useI18n } from '@/i18n';
import { openNotificationSettings, requestNotificationPermission } from '@/lib/notifications';
import { useSettings } from '@/state/settings';
import type { HabitDraft } from '@/state/use-habit-form';
import { Radius, Spacing, useTheme } from '@/theme';

import { AppIcon, AppInput, AppSwitch, AppText, IconButton, type IconName } from '../ui';
import { useDialog } from '../dialog-provider';
import { IconPickerSheet } from './icon-picker-sheet';
import { WeekdayPicker } from './category-weekday-picker';
import { TimeField } from './time-field';
import { Sheet } from './sheet';

type DraftSheetProps = {
  visible: boolean;
  draft: HabitDraft;
  update: (patch: Partial<HabitDraft>) => void;
  onClose: () => void;
};

function bitCount(mask: number) {
  let count = 0;
  let value = mask;
  while (value) {
    count += value & 1;
    value >>= 1;
  }
  return count;
}

export function goalDots(draft: HabitDraft) {
  if (draft.goal === 'daily') return 7;
  if (draft.goal === 'specific') return bitCount(draft.activeDays);
  if (draft.goal === 'interval') return 2;
  return Math.min(7, Math.max(1, draft.goalCount));
}

export function repeatLabel(
  draft: HabitDraft,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
) {
  if (draft.goal === 'daily') return t('repeatEveryDay');
  if (draft.goal === 'weekly') return t('timesPerWeek', { count: draft.goalCount });
  if (draft.goal === 'monthly') return t('timesPerMonth', { count: draft.goalCount });
  if (draft.goal === 'interval') return t('everyNDays', { count: draft.goalCount });
  if (draft.activeDays === 127) return t('repeatEveryDay');
  if (draft.activeDays === 31) return `${t('dayMon')}–${t('dayFri')}`;
  return WEEKDAY_KEYS.filter((_, index) => (draft.activeDays & (1 << index)) !== 0)
    .map((key) => t(key))
    .join(' · ');
}

const GOAL_COUNTS: Partial<Record<HabitGoal, { min: number; max: number; fallback: number }>> = {
  weekly: { min: 1, max: 7, fallback: 3 },
  monthly: { min: 1, max: 31, fallback: 8 },
  interval: { min: 2, max: 30, fallback: 3 },
};

export function RepeatSheet({ visible, draft, update, onClose }: DraftSheetProps) {
  const { t } = useI18n();
  const { colors } = useTheme();

  const options: { goal: HabitGoal; label: string; sub?: string }[] = [
    { goal: 'daily', label: t('repeatEveryDay') },
    { goal: 'specific', label: t('repeatSpecific'), sub: repeatLabel({ ...draft, goal: 'specific' }, t) },
    { goal: 'weekly', label: t('repeatWeekly') },
    { goal: 'monthly', label: t('repeatMonthly') },
    { goal: 'interval', label: t('repeatInterval') },
  ];

  const select = (goal: HabitGoal) => {
    const counts = GOAL_COUNTS[goal];
    update({
      goal,
      activeDays:
        goal === 'daily'
          ? 127
          : goal === 'specific' && draft.activeDays === 127
            ? 31
            : draft.activeDays,
      goalCount: counts ? counts.fallback : draft.goalCount,
    });
  };

  const count = GOAL_COUNTS[draft.goal];

  return (
    <Sheet visible={visible} title={t('repeatTitle')} onClose={onClose}>
      <View
        style={{
          borderRadius: Radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
        }}
      >
        {options.map((option, index) => {
          const selected = option.goal === draft.goal;
          return (
            <View key={option.goal}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => select(option.goal)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: Spacing.md,
                  padding: Spacing.lg,
                  backgroundColor: selected ? colors.primarySoft : colors.surface,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderColor: colors.border,
                }}
              >
                <Dots count={goalDots({ ...draft, goal: option.goal })} color={colors.primary} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="bodySemiBold">{option.label}</AppText>
                  {option.sub ? (
                    <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                      {option.sub}
                    </AppText>
                  ) : null}
                </View>
                {selected ? <AppIcon name="check" size={18} tint={colors.primary} /> : null}
              </Pressable>
              {selected && count ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: Spacing.lg,
                    paddingBottom: Spacing.md,
                    backgroundColor: colors.primarySoft,
                    gap: Spacing.md,
                  }}
                >
                  <AppText variant="caption" color="textSecondary" style={{ flex: 1 }}>
                    {t('repeatGoalHint')}
                  </AppText>
                  <IconButton
                    icon="minus"
                    label={t('decreaseGoal')}
                    variant="soft"
                    size={32}
                    disabled={draft.goalCount <= count.min}
                    onPress={() => update({ goalCount: Math.max(count.min, draft.goalCount - 1) })}
                  />
                  <AppText variant="bodySemiBold">{draft.goalCount}</AppText>
                  <IconButton
                    icon="plus"
                    label={t('increaseGoal')}
                    variant="soft"
                    size={32}
                    disabled={draft.goalCount >= count.max}
                    onPress={() => update({ goalCount: Math.min(count.max, draft.goalCount + 1) })}
                  />
                </View>
              ) : null}
              {selected && option.goal === 'specific' ? (
                <View style={{ padding: Spacing.lg, paddingTop: 0, backgroundColor: colors.primarySoft }}>
                  <WeekdayPicker
                    value={draft.activeDays}
                    onChange={(activeDays) => update({ activeDays })}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}

export function ReminderSheet({ visible, draft, update, onClose }: DraftSheetProps) {
  const { t, language } = useI18n();
  const { settings, updateSettings } = useSettings();
  const { alert } = useDialog();

  const setReminder = async (reminderEnabled: boolean) => {
    if (!reminderEnabled) {
      update({ reminderEnabled: false });
      return;
    }
    const permission = await requestNotificationPermission(language);
    if (permission !== 'granted') {
      alert(t('permissionDeniedTitle'), t('notificationsDeniedBody'), [
        { label: t('cancel'), variant: 'secondary' },
        { label: t('openSettings'), onPress: openNotificationSettings },
      ]);
      return;
    }
    update({ reminderEnabled: true });
    if (!settings.notificationsEnabled) {
      await updateSettings({ notificationsEnabled: true }).catch(() => undefined);
    }
  };

  return (
    <Sheet visible={visible} title={t('reminderTitle')} onClose={onClose}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
        <AppText variant="bodySemiBold" style={{ flex: 1 }}>
          {t('reminderLabel')}
        </AppText>
        <TimeField
          value={draft.reminderTime}
          onChange={(reminderTime) => update({ reminderTime })}
          disabled={!draft.reminderEnabled}
        />
        <AppSwitch
          value={draft.reminderEnabled}
          onValueChange={setReminder}
          label={t('reminderLabel')}
        />
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('reminderSheetBody')}
      </AppText>
    </Sheet>
  );
}

export function CategoriesSheet({ visible, draft, update, onClose }: DraftSheetProps) {
  const { t } = useI18n();
  const [custom, setCustom] = useState('');
  const [customIcon, setCustomIcon] = useState<IconName>('star-four-points');
  const [pickingIcon, setPickingIcon] = useState(false);

  const customs = draft.categories.filter((id) => id.startsWith('custom:'));
  const toggle = (id: string) => {
    update({
      categories: draft.categories.includes(id)
        ? draft.categories.filter((item) => item !== id)
        : [...draft.categories, id],
    });
  };
  const addCustom = () => {
    const label = custom.replace(/\|/g, ' ').trim();
    if (!label) return;
    const id = customCategoryId(label, customIcon);
    if (!draft.categories.includes(id)) update({ categories: [...draft.categories, id] });
    setCustom('');
  };

  return (
    <Sheet visible={visible} title={t('categoriesTitle')} onClose={onClose}>
      <AppText variant="caption" color="textSecondary">
        {t('categoriesBody')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
        {CATEGORIES.map((category) => (
          <CategoryChip
            key={category.id}
            icon={category.icon}
            label={t(category.label)}
            selected={draft.categories.includes(category.id)}
            onPress={() => toggle(category.id)}
          />
        ))}
        {customs.map((id) => (
          <CategoryChip
            key={id}
            icon={categoryIcon(id)}
            label={categoryName(id, t)}
            selected
            onPress={() => toggle(id)}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
        <IconButton
          icon={customIcon}
          label={t('changeIcon')}
          variant="soft"
          size={44}
          onPress={() => setPickingIcon(true)}
        />
        <AppInput
          value={custom}
          onChangeText={setCustom}
          placeholder={t('createCategoryPlaceholder')}
          maxLength={30}
          style={{ flex: 1 }}
          onSubmitEditing={addCustom}
          returnKeyType="done"
        />
        <IconButton
          icon="plus"
          label={t('addCategory')}
          variant="primary"
          size={44}
          onPress={addCustom}
          disabled={!custom.trim()}
        />
      </View>
      <AppText variant="caption" color="textMuted">
        {t('categoriesSelected', { count: draft.categories.length })}
      </AppText>
      <IconPickerSheet
        visible={pickingIcon}
        value={customIcon}
        onClose={() => setPickingIcon(false)}
        onChange={(icon) => setCustomIcon(icon as IconName)}
      />
    </Sheet>
  );
}

function CategoryChip({
  icon,
  label,
  selected,
  onPress,
}: {
  icon: ComponentProps<typeof AppIcon>['name'];
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: Spacing.md,
        paddingVertical: 10,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
      }}
    >
      <AppIcon
        name={icon}
        size={16}
        tint={selected ? colors.primary : colors.textSecondary}
      />
      <AppText variant="caption" color={selected ? 'primary' : 'textSecondary'}>
        {label}
      </AppText>
    </Pressable>
  );
}

function Dots({ count, color }: { count: number; color: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3, width: 54 }}>
      {Array.from({ length: 7 }, (_, index) => (
        <View
          key={index}
          style={{
            width: 6,
            height: 6,
            borderRadius: 1,
            backgroundColor: index < count ? color : 'rgba(128,128,128,0.3)',
          }}
        />
      ))}
    </View>
  );
}
