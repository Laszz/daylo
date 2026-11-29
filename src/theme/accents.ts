export type AccentName = 'purple' | 'pink' | 'blue' | 'teal' | 'gold' | 'green';
export type ThemeMode = 'light' | 'dark';

export type AccentTokens = {
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  primaryHighlight: string;
  progressFill: string;
  completed: string;
  onPrimary: string;
};

export const ACCENT_NAMES: AccentName[] = ['purple', 'pink', 'blue', 'teal', 'gold', 'green'];

export const SWATCHES: Record<AccentName, string> = {
  purple: '#7958C8',
  pink: '#E85D75',
  blue: '#2F6BFF',
  teal: '#2AA7A0',
  gold: '#D4A72C',
  green: '#3FA66B',
};

export const ACCENTS: Record<AccentName, Record<ThemeMode, AccentTokens>> = {
  purple: {
    light: {
      primary: '#6846AE',
      primaryPressed: '#59408F',
      primarySoft: '#E9E1F7',
      primaryHighlight: '#9578DA',
      progressFill: '#6846AE',
      completed: '#6846AE',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#9578DA',
      primaryPressed: '#7958C8',
      primarySoft: '#382D4E',
      primaryHighlight: '#B39AE8',
      progressFill: '#9578DA',
      completed: '#9578DA',
      onPrimary: '#17141E',
    },
  },
  pink: {
    light: {
      primary: '#C43D5B',
      primaryPressed: '#A8324C',
      primarySoft: '#F9E1E7',
      primaryHighlight: '#E8798F',
      progressFill: '#C43D5B',
      completed: '#C43D5B',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#F0809A',
      primaryPressed: '#D96680',
      primarySoft: '#4A2A35',
      primaryHighlight: '#F5A6B8',
      progressFill: '#F0809A',
      completed: '#F0809A',
      onPrimary: '#17141E',
    },
  },
  blue: {
    light: {
      primary: '#2457D6',
      primaryPressed: '#1E48B3',
      primarySoft: '#E1E8FB',
      primaryHighlight: '#5B86F0',
      progressFill: '#2457D6',
      completed: '#2457D6',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#7FA3FF',
      primaryPressed: '#5B86F0',
      primarySoft: '#23304F',
      primaryHighlight: '#A8C0FF',
      progressFill: '#7FA3FF',
      completed: '#7FA3FF',
      onPrimary: '#17141E',
    },
  },
  teal: {
    light: {
      primary: '#1F7F7A',
      primaryPressed: '#17635F',
      primarySoft: '#DFF3F1',
      primaryHighlight: '#4FB3AD',
      progressFill: '#1F7F7A',
      completed: '#1F7F7A',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#6FD0C9',
      primaryPressed: '#4FB3AD',
      primarySoft: '#1E3B39',
      primaryHighlight: '#9BE3DE',
      progressFill: '#6FD0C9',
      completed: '#6FD0C9',
      onPrimary: '#17141E',
    },
  },
  gold: {
    light: {
      primary: '#8C6D1F',
      primaryPressed: '#6F5618',
      primarySoft: '#F7EFD4',
      primaryHighlight: '#C9A43A',
      progressFill: '#8C6D1F',
      completed: '#8C6D1F',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#E8C94C',
      primaryPressed: '#C9A43A',
      primarySoft: '#3D3520',
      primaryHighlight: '#F2DD8A',
      progressFill: '#E8C94C',
      completed: '#E8C94C',
      onPrimary: '#17141E',
    },
  },
  green: {
    light: {
      primary: '#2E7D4F',
      primaryPressed: '#24633E',
      primarySoft: '#DFF2E6',
      primaryHighlight: '#5FAF7D',
      progressFill: '#2E7D4F',
      completed: '#2E7D4F',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#7FC99A',
      primaryPressed: '#5FAF7D',
      primarySoft: '#1E3A2A',
      primaryHighlight: '#A8DEBB',
      progressFill: '#7FC99A',
      completed: '#7FC99A',
      onPrimary: '#17141E',
    },
  },
};
