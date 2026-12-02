import { getLocales } from 'expo-localization';
import type { SQLiteDatabase } from 'expo-sqlite';

import { listRestPeriods, saveRestDays } from '@/db/rest-days';
import { loadSettings, saveSetting } from '@/db/settings';
import { todayKey } from '@/domain/date';
import { ACCENT_NAMES, type AccentName, type ThemeMode } from '@/theme/accents';

export type Language = 'id' | 'en';

export type Settings = {
  theme: ThemeMode;
  accent: AccentName;
  language: Language;
  restDays: number;
  onboardingDone: boolean;
  notificationsEnabled: boolean;
  effectsEnabled: boolean;
};

export const DEFAULT_REST_DAYS = 96;

export function defaultSettings(): Settings {
  const code = getLocales()[0]?.languageCode;
  return {
    theme: 'light',
    accent: 'purple',
    language: code === 'id' || code === 'in' ? 'id' : 'en',
    restDays: DEFAULT_REST_DAYS,
    onboardingDone: false,
    notificationsEnabled: false,
    effectsEnabled: true,
  };
}

function asAccent(value?: string): AccentName {
  return ACCENT_NAMES.includes(value as AccentName) ? (value as AccentName) : 'purple';
}

export async function loadAppSettings(db: SQLiteDatabase): Promise<Settings> {
  const [map, periods] = await Promise.all([loadSettings(db), listRestPeriods(db)]);
  const latest = periods.at(-1);
  const restFromMap = Number(map.restDays);
  const restDays =
    Number.isInteger(restFromMap) && restFromMap >= 0 && restFromMap <= 127
      ? restFromMap
      : latest?.weekdays ?? DEFAULT_REST_DAYS;

  if (!latest) {
    await saveRestDays(db, restDays, todayKey());
  }

  return {
    theme: map.theme === 'dark' ? 'dark' : 'light',
    accent: asAccent(map.accent),
    language: map.language === 'en' || map.language === 'id' ? map.language : defaultSettings().language,
    restDays,
    onboardingDone: map.onboardingDone === 'true',
    notificationsEnabled: map.notificationsEnabled === 'true',
    effectsEnabled: map.effectsEnabled === undefined ? true : map.effectsEnabled === 'true',
  };
}

export async function persistSettings(db: SQLiteDatabase, patch: Partial<Settings>) {
  if (patch.restDays !== undefined) {
    await saveRestDays(db, patch.restDays, todayKey());
  }
  for (const [key, value] of Object.entries(patch)) {
    if (key === 'restDays' || value === undefined) continue;
    await saveSetting(db, key, String(value));
  }
}
