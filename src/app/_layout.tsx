import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  PixelifySans_400Regular,
  PixelifySans_500Medium,
  PixelifySans_600SemiBold,
  PixelifySans_700Bold,
} from '@expo-google-fonts/pixelify-sans';

import { DialogProvider } from '@/components/dialog-provider';
import { migrate } from '@/db/client';
import {
  consumePermissionSettingsPending,
  getPermissionState,
  syncNotifications,
} from '@/lib/notifications';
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
          <DialogProvider>
            <RootNavigator fontsReady={fontsReady} />
          </DialogProvider>
        </SettingsProvider>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const db = useSQLiteContext();
  const { ready, settings, updateSettings } = useSettings();
  const { colors } = useTheme();

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || !consumePermissionSettingsPending()) return;
      void (async () => {
        try {
          if ((await getPermissionState()) !== 'granted') return;
          if (!settings.notificationsEnabled) {
            await updateSettings({ notificationsEnabled: true });
          }
          await syncNotifications(db, settings.language, true);
        } catch {
          // user can retry from Settings
        }
      })();
    });
    return () => subscription.remove();
  }, [db, settings.language, settings.notificationsEnabled, updateSettings]);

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
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="habit/[id]"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack>
    </>
  );
}
