import Constants from "expo-constants";
import { useSQLiteContext } from "expo-sqlite";
import { Platform, Pressable, View } from "react-native";

import { useDialog } from "@/components/dialog-provider";
import { WeekdayPicker } from "@/components/form/category-weekday-picker";
import { ColorPicker } from "@/components/form/icon-color-picker";
import { SettingsRow } from "@/components/settings-row";
import {
  AppCard,
  AppSwitch,
  AppText,
  Screen,
  SectionHeader,
} from "@/components/ui";
import { countDays, REST_DAY_LIMIT } from "@/db/rest-days";
import { useI18n } from "@/i18n";
import {
  openBatteryOptimizationSettings,
  openNotificationSettings,
  syncNotifications,
} from "@/lib/notifications";
import { useSettings } from "@/state/settings";
import type { Settings } from "@/state/settings-storage";
import { Radius, Spacing, useTheme } from "@/theme";

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const { settings, updateSettings } = useSettings();
  const { t } = useI18n();
  const { alert } = useDialog();
  const version = Constants.expoConfig?.version ?? "1.0.0";

  const save = async (patch: Partial<Settings>) => {
    try {
      await updateSettings(patch);
    } catch {
      alert(t("error"), t("saveFailed"));
    }
  };

  const setNotifications = async (enabled: boolean) => {
    try {
      await updateSettings({ notificationsEnabled: enabled });
    } catch {
      alert(t("error"), t("saveFailed"));
      return;
    }
    try {
      const result = await syncNotifications(
        db,
        settings.language,
        enabled,
        enabled,
      );
      if (enabled && result.permission !== "granted") {
        await updateSettings({ notificationsEnabled: false });
        alert(t("permissionDeniedTitle"), t("notificationsDeniedBody"), [
          { label: t("cancel"), variant: "secondary" },
          { label: t("openSettings"), onPress: openNotificationSettings },
        ]);
      } else if (enabled && result.skipped > 0) {
        alert(
          t("notifications"),
          t("notificationLimit", { count: result.skipped }),
        );
      }
    } catch {
      return;
    }
  };

  const setLanguage = async (language: Settings["language"]) => {
    try {
      await updateSettings({ language });
    } catch {
      alert(t("error"), t("saveFailed"));
      return;
    }
    if (settings.notificationsEnabled) {
      try {
        await syncNotifications(db, language, true);
      } catch {
        return;
      }
    }
  };

  const setRestDays = async (weekdays: number) => {
    if (countDays(weekdays) > REST_DAY_LIMIT) {
      alert(t("restDayMaxTitle"), t("restDayMaxBody"));
      return;
    }
    await save({ restDays: weekdays });
    if (settings.notificationsEnabled) {
      await syncNotifications(db, settings.language, true).catch(() => undefined);
    }
  };

  return (
    <Screen>
      <AppText variant="h1" style={{ marginTop: Spacing.xs }}>
        {t("settingsTitle")}
      </AppText>

      <SectionHeader
        title={t("notifications")}
        style={{ marginTop: Spacing.xl }}
      />
      <AppCard style={{ padding: 0 }}>
        <SettingsRow
          title={t("dailyReminder")}
          body={t("notificationsBody")}
          right={
            <AppSwitch
              label={t("notifications")}
              value={settings.notificationsEnabled}
              onValueChange={(value) => void setNotifications(value)}
            />
          }
        />
        {Platform.OS === "android" ? (
          <>
            <Divider />
            <SettingsRow
              title={t("reminderReliability")}
              body={t("reminderReliabilityBody")}
              onPress={openBatteryOptimizationSettings}
            />
          </>
        ) : null}
      </AppCard>

      <SectionHeader
        title={t("appearance")}
        style={{ marginTop: Spacing.xxl }}
      />
      <AppCard style={{ padding: 0 }}>
        <SettingsRow
          title={t("darkMode")}
          body={settings.theme === "dark" ? t("themeDark") : t("themeLight")}
          right={
            <AppSwitch
              label={t("darkMode")}
              value={settings.theme === "dark"}
              onValueChange={(value) =>
                void save({ theme: value ? "dark" : "light" })
              }
            />
          }
        />
        <Divider />
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          <AppText variant="bodySemiBold">{t("accentColor")}</AppText>
          <ColorPicker
            value={settings.accent}
            onChange={(accent) => void save({ accent })}
          />
        </View>
      </AppCard>

      <SectionHeader
        title={t("soundEffects")}
        style={{ marginTop: Spacing.xxl }}
      />
      <AppCard style={{ padding: 0 }}>
        <SettingsRow
          title={t("completionEffects")}
          body={t("completionEffectsBody")}
          right={
            <AppSwitch
              label={t("completionEffects")}
              value={settings.effectsEnabled}
              onValueChange={(value) => void save({ effectsEnabled: value })}
            />
          }
        />
      </AppCard>

      <SectionHeader title={t("habits")} style={{ marginTop: Spacing.xxl }} />
      <AppCard>
        <AppText variant="bodySemiBold">{t("restDay")}</AppText>
        <AppText
          variant="caption"
          color="textSecondary"
          style={{ marginTop: 2 }}
        >
          {t("restDayBody")}
        </AppText>
        <View style={{ marginTop: Spacing.md }}>
          <WeekdayPicker
            value={settings.restDays}
            onChange={(mask) => void setRestDays(mask)}
          />
        </View>
        <AppText
          variant="caption"
          color="textMuted"
          style={{ marginTop: Spacing.sm }}
        >
          {t("restDayCount", { count: countDays(settings.restDays) })}
        </AppText>
      </AppCard>

      <SectionHeader title={t("language")} style={{ marginTop: Spacing.xxl }} />
      <AppCard style={{ padding: 0 }}>
        <View style={{ padding: Spacing.lg, gap: Spacing.md }}>
          <AppText variant="caption" color="textSecondary">
            {t("languageBody")}
          </AppText>
          <View style={{ flexDirection: "row", gap: Spacing.sm }}>
            <LanguageButton
              label={t("indonesian")}
              selected={settings.language === "id"}
              onPress={() => void setLanguage("id")}
            />
            <LanguageButton
              label={t("english")}
              selected={settings.language === "en"}
              onPress={() => void setLanguage("en")}
            />
          </View>
        </View>
      </AppCard>

      <SectionHeader
        title={t("dataPrivacy")}
        style={{ marginTop: Spacing.xxl }}
      />
      <AppCard style={{ padding: 0 }}>
        <SettingsRow title={t("dataLocal")} body={t("dataLocalBody")} />
      </AppCard>

      <SectionHeader title={t("about")} style={{ marginTop: Spacing.xxl }} />
      <AppCard style={{ padding: 0 }}>
        <SettingsRow title={t("appName")} body={`v${version}`} />
      </AppCard>
      <AppText
        variant="caption"
        color="textMuted"
        style={{ textAlign: "center", marginTop: Spacing.lg }}
      ></AppText>
    </Screen>
  );
}

function Divider() {
  const { colors } = useTheme();
  return (
    <View
      style={{
        height: 1,
        backgroundColor: colors.border,
        marginStart: Spacing.lg,
      }}
    />
  );
}

function LanguageButton({
  label,
  selected,
  onPress,
}: {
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
        flex: 1,
        paddingVertical: 10,
        borderRadius: Radius.md,
        backgroundColor: selected ? colors.primary : colors.surfaceSecondary,
        alignItems: "center",
      }}
    >
      <AppText
        variant="bodySemiBold"
        color={selected ? "onPrimary" : "textSecondary"}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
