import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { getLocales } from 'expo-localization';
import { Linking, Platform } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';

import { listReminderHabits } from '@/db/habits';
import { loadSettings } from '@/db/settings';
import { translate, type Language } from '@/i18n';

export const NOTIFICATION_LIMIT = 60;
const CHANNEL_ID = 'reminders';
const REST_DAY_HOUR = 7;

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export type SyncResult = {
  scheduled: number;
  skipped: number;
  failed: number;
  permission: PermissionState;
};

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

function normalizePermission(status: Notifications.NotificationPermissionsStatus): PermissionState {
  if (status.granted) return 'granted';
  if (status.ios?.status === IosAuthorizationStatus.PROVISIONAL) return 'granted';
  return status.status === 'undetermined' ? 'undetermined' : 'denied';
}

export async function getPermissionState(): Promise<PermissionState> {
  if (Platform.OS === 'web') return 'denied';
  return normalizePermission(await Notifications.getPermissionsAsync());
}

async function ensureChannel(language: Language) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: translate(language, 'channelName'),
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 120, 200],
    lightColor: '#6846AE',
  });
}

async function ensurePermission(request: boolean, language: Language): Promise<PermissionState> {
  if (Platform.OS === 'web') return 'denied';
  await ensureChannel(language);
  const current = await getPermissionState();
  if (current === 'granted' || !request) return current;
  const asked = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });
  return normalizePermission(asked);
}

export async function requestNotificationPermission(language: Language): Promise<PermissionState> {
  return ensurePermission(true, language);
}

let permissionSettingsPending = false;

export function openNotificationSettings() {
  permissionSettingsPending = true;
  if (Platform.OS === 'web') return;
  Linking.openSettings().catch(() => undefined);
}

export function consumePermissionSettingsPending() {
  const pending = permissionSettingsPending;
  permissionSettingsPending = false;
  return pending;
}

export function openBatteryOptimizationSettings() {
  if (Platform.OS !== 'android') return;
  Linking.sendIntent('android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS').catch(() =>
    Linking.openSettings().catch(() => undefined),
  );
}

function parseTime(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  return { hour: Number.isFinite(hour) ? hour : 7, minute: Number.isFinite(minute) ? minute : 0 };
}

function expoWeekday(dayIndex: number) {
  return ((dayIndex + 1) % 7) + 1;
}

function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode;
  return code === 'id' || code === 'in' ? 'id' : 'en';
}

export async function syncNotifications(
  db: SQLiteDatabase,
  language: Language,
  enabled: boolean,
  request = false,
): Promise<SyncResult> {
  return runQueuedSync(db, language, enabled, request);
}

let syncQueue: Promise<unknown> = Promise.resolve();

function runQueuedSync(
  db: SQLiteDatabase,
  language: Language,
  enabled: boolean,
  request: boolean,
): Promise<SyncResult> {
  const run = syncQueue.then(() => runSync(db, language, enabled, request));
  syncQueue = run.catch(() => undefined);
  return run;
}

async function runSync(
  db: SQLiteDatabase,
  language: Language,
  enabled: boolean,
  request: boolean,
): Promise<SyncResult> {
  if (Platform.OS === 'web') return { scheduled: 0, skipped: 0, failed: 0, permission: 'denied' };
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) {
    return { scheduled: 0, skipped: 0, failed: 0, permission: await getPermissionState() };
  }

  const permission = await ensurePermission(request, language);
  if (permission !== 'granted') return { scheduled: 0, skipped: 0, failed: 0, permission };

  const [habits, settingsMap] = await Promise.all([listReminderHabits(db), loadSettings(db)]);
  const restDays = Number(settingsMap.restDays);
  const hasRestDays = Number.isInteger(restDays) && restDays > 0;
  const requests: Notifications.NotificationRequestInput[] = [];
  let skipped = 0;
  if (hasRestDays) {
    const restLanguage = deviceLanguage();
    for (let index = 0; index < 7; index += 1) {
      if ((restDays & (1 << index)) === 0) continue;
      if (requests.length >= NOTIFICATION_LIMIT) {
        skipped += 1;
        continue;
      }
      requests.push({
        content: {
          title: translate(restLanguage, 'restDayNotificationTitle'),
          body: translate(restLanguage, 'restDayBody'),
          data: { restDay: true },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: expoWeekday(index),
          hour: REST_DAY_HOUR,
          minute: 0,
          channelId: CHANNEL_ID,
        },
      });
    }
  }
  for (const habit of habits) {
    const time = parseTime(habit.reminderTime ?? '07:00');
    for (let index = 0; index < 7; index += 1) {
      if ((habit.activeDays & (1 << index)) === 0) continue;
      if (hasRestDays && (restDays & (1 << index)) !== 0) continue;
      if (requests.length >= NOTIFICATION_LIMIT) {
        skipped += 1;
        continue;
      }
      requests.push({
        content: {
          title: translate(language, 'notificationTitle'),
          body: translate(language, 'notificationBody', { name: habit.name }),
          data: { habitId: habit.id },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: expoWeekday(index),
          hour: time.hour,
          minute: time.minute,
          channelId: CHANNEL_ID,
        },
      });
    }
  }
  const results = await Promise.allSettled(
    requests.map((input) => Notifications.scheduleNotificationAsync(input)),
  );
  const failed = results.filter((result) => result.status === 'rejected').length;
  return { scheduled: results.length - failed, skipped, failed, permission };
}
