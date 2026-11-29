import { useSettings } from '@/state/settings';

import { enBase } from './en-base';
import { enExtra } from './en-extra';
import { idBase } from './id-base';
import { idExtra } from './id-extra';

const id = { ...idBase, ...idExtra };
const en: Record<keyof typeof id, string> = { ...enBase, ...enExtra };

export type TranslationKey = keyof typeof id;
export type Language = 'id' | 'en';

export function translate(language: Language, key: TranslationKey, params?: Record<string, string | number>) {
  let text: string = (language === 'id' ? id : en)[key];
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

export function useI18n() {
  const { settings } = useSettings();
  const language = settings.language;
  return {
    language,
    locale: language === 'id' ? 'id-ID' : 'en-US',
    t: (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(language, key, params),
  };
}
