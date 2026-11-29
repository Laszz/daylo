import { ACCENTS, type AccentName, type AccentTokens, type ThemeMode } from './accents';

export type BaseColors = {
  background: string;
  surface: string;
  surfaceSecondary: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  progressTrack: string;
  success: string;
  warning: string;
  error: string;
  disabled: string;
  streakActive: string;
  streakInactive: string;
  restDay: string;
  restDaySoft: string;
  incomplete: string;
  unscheduled: string;
  overlay: string;
};

const LIGHT: BaseColors = {
  background: '#F6F4FB',
  surface: '#FFFFFF',
  surfaceSecondary: '#EFEBF6',
  accent: '#E8C94C',
  textPrimary: '#272330',
  textSecondary: '#777182',
  textMuted: '#A19AAC',
  border: '#E6E0EF',
  progressTrack: '#E8E3EF',
  success: '#477A58',
  warning: '#B98227',
  error: '#C43D45',
  disabled: '#D8D3E2',
  streakActive: '#D85B3D',
  streakInactive: '#85818D',
  restDay: '#B8E7F4',
  restDaySoft: '#E8F8FC',
  incomplete: '#B8B3C2',
  unscheduled: '#E6E2EB',
  overlay: 'rgba(39,35,48,0.45)',
};

const DARK: BaseColors = {
  background: '#17141E',
  surface: '#211D2B',
  surfaceSecondary: '#2C2638',
  accent: '#E8C94C',
  textPrimary: '#F8F6FC',
  textSecondary: '#C1BACF',
  textMuted: '#91899F',
  border: '#40374F',
  progressTrack: '#463D55',
  success: '#80B68D',
  warning: '#E0AE62',
  error: '#EF8585',
  disabled: '#50485C',
  streakActive: '#F0805F',
  streakInactive: '#898493',
  restDay: '#C8F2FF',
  restDaySoft: '#2A4550',
  incomplete: '#625B70',
  unscheduled: '#342E40',
  overlay: 'rgba(0,0,0,0.6)',
};

export type AppColors = BaseColors & AccentTokens;

export function getColors(mode: ThemeMode, accent: AccentName): AppColors {
  return { ...(mode === 'dark' ? DARK : LIGHT), ...ACCENTS[accent][mode] };
}
