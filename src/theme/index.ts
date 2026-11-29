import { useSettings } from '@/state/settings';

import { getColors } from './colors';

export { ACCENT_NAMES, SWATCHES, type AccentName } from './accents';
export { getColors, type AppColors } from './colors';
export { Fonts, FontSizes, Radius, Spacing } from './tokens';

export function useTheme() {
  const { settings } = useSettings();
  return {
    colors: getColors(settings.theme, settings.accent),
    mode: settings.theme,
    accent: settings.accent,
  };
}
