import { getLocales } from 'expo-localization';

/** Chinese when the phone (or this app's language in iOS Settings) is Chinese, English for everything else */
export type Lang = 'zh' | 'en';

function detect(): Lang {
  try {
    return getLocales()[0]?.languageCode === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

/** Read once at launch; iOS restarts the app when its language changes */
export const lang: Lang = detect();

/** The text for the current language */
export const tr = (zh: string, en: string): string => (lang === 'zh' ? zh : en);
