import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import {
  defaultSettings,
  loadAppSettings,
  persistSettings,
  type Settings,
} from './settings-storage';

type SettingsContextValue = {
  settings: Settings;
  ready: boolean;
  error: string | null;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadAppSettings(db)
      .then((loaded) => {
        if (!active) return;
        setSettings(loaded);
        setReady(true);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : 'SETTINGS_LOAD_FAILED');
        setReady(true);
      });
    return () => {
      active = false;
    };
  }, [db]);

  useEffect(() => {
    if (ready) Appearance.setColorScheme(settings.theme);
  }, [ready, settings.theme]);

  const updateSettings = useCallback(
    async (patch: Partial<Settings>) => {
      const previous = settings;
      setSettings((current) => ({ ...current, ...patch }));
      try {
        await persistSettings(db, patch);
        setError(null);
      } catch (cause) {
        setSettings(previous);
        setError(cause instanceof Error ? cause.message : 'SETTINGS_SAVE_FAILED');
        throw cause;
      }
    },
    [db, settings],
  );

  const value = useMemo(
    () => ({ settings, ready, error, updateSettings }),
    [settings, ready, error, updateSettings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
