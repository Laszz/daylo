import { Redirect, router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Animated } from "react-native";

import { useDialog } from "@/components/dialog-provider";
import { PixelBook } from "@/components/pixel-art";
import { AppButton, AppText, Screen } from "@/components/ui";
import { useI18n } from "@/i18n";
import { useSettings } from "@/state/settings";
import { Spacing } from "@/theme";

function fadeIn() {
  return [0, 1, 2, 3].map(() => new Animated.Value(0));
}

export default function Onboarding() {
  const { settings, updateSettings } = useSettings();
  const { t } = useI18n();
  const { alert } = useDialog();
  const [saving, setSaving] = useState(false);
  const [entrance] = useState(fadeIn);
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);
  useEffect(() => {
    Animated.stagger(
      120,
      entrance.map((value) =>
        Animated.timing(value, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [entrance]);

  const enter = (value: Animated.Value, distance: number) => ({
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [distance, 0],
        }),
      },
    ],
  });

  if (settings.onboardingDone) return <Redirect href="/(tabs)" />;

  const start = async () => {
    setSaving(true);
    try {
      await updateSettings({ onboardingDone: true });
      router.replace("/(tabs)");
    } catch {
      alert(t("error"), t("saveFailed"));
      setSaving(false);
    }
  };

  return (
    <Screen
      scroll={false}
      contentStyle={{ justifyContent: "center", alignItems: "center" }}
    >
      <Animated.View style={enter(entrance[0], 18)}>
        <PixelBook />
      </Animated.View>
      <Animated.View style={enter(entrance[1], 16)}>
        <AppText
          variant="h1"
          style={{ marginTop: Spacing.xxxl, textAlign: "center" }}
        >
          {t("onboardingTitle")}
        </AppText>
      </Animated.View>
      <Animated.View style={enter(entrance[2], 14)}>
        <AppText
          color="textSecondary"
          style={{ marginTop: Spacing.md, textAlign: "center", maxWidth: 320 }}
        >
          {t("onboardingBody")}
        </AppText>
      </Animated.View>
      <Animated.View
        style={[
          { width: "100%", marginTop: Spacing.huge },
          enter(entrance[3], 12),
        ]}
      >
        <AppButton
          label={t("onboardingCta")}
          onPress={start}
          loading={saving}
        />
        <AppText
          variant="caption"
          color="textMuted"
          style={{ textAlign: "center", marginTop: Spacing.md }}
        ></AppText>
      </Animated.View>
    </Screen>
  );
}
