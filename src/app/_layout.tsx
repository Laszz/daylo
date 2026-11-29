import { useEffect, useRef } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  PixelifySans_400Regular,
  PixelifySans_500Medium,
  PixelifySans_600SemiBold,
  PixelifySans_700Bold,
} from '@expo-google-fonts/pixelify-sans';

import { migrate } from '@/db/client';
import { getPermissionState, requestNotificationPermission } from '@/lib/notifications';
import { SettingsProvider, useSettings } from '@/state/settings';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const FONTS = {
  PixelifySans_400Regular,
  PixelifySans_500Medium,
  PixelifySans_600SemiBold,
  PixelifySans_700Bold,
};

export default function RootLayout() {
  const [loaded, fontError] = useFonts(FONTS);
  const fontsReady = loaded || Boolean(fontError);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SQLiteProvider databaseName="daylo.db" onInit={migrate}>
        <SettingsProvider>
          <RootNavigator fontsReady={fontsReady} />
        </SettingsProvider>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { ready, settings, updateSettings } = useSettings();
  const { colors } = useTheme();
  const permissionAsked = useRef(false);

  useEffect(() => {
    if (fontsReady && ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady, ready]);

  useEffect(() => {
    if (!fontsReady || !ready || permissionAsked.current) return;
    permissionAsked.current = true;
    void (async () => {
      try {
        if ((await getPermissionState()) !== 'undetermined') return;
        const state = await requestNotificationPermission(settings.language);
        if (state !== 'granted' && settings.notificationsEnabled) {
          await updateSettings({ notificationsEnabled: false });
        }
      } catch {
        return;
      }
    })();
  }, [fontsReady, ready, settings.language, settings.notificationsEnabled, updateSettings]);

  if (!fontsReady || !ready) return null;

  return (
    <>
      <StatusBar style={settings.theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="habit/new"
          options={{ presentation: 'transparentModal', animation: 'fade', animationDuration: 100 }}
        />
        <Stack.Screen
          name="habit/[id]"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack>
    </>
  );
}
