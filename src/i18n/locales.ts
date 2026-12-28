export const LOCALES = ['ar', 'en'] as const;

export type Locale = (typeof LOCALES)[number];
export type TextDirection = 'rtl' | 'ltr';

export const DEFAULT_LOCALE: Locale = 'ar';
export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const LOCALE_LABELS: Readonly<Record<Locale, string>> = {
  ar: 'العربية',
  en: 'English',
};

export const LOCALE_DIRECTIONS: Readonly<Record<Locale, TextDirection>> = {
  ar: 'rtl',
  en: 'ltr',
};

export const INTL_LOCALES: Readonly<Record<Locale, string>> = {
  ar: 'ar',
  en: 'en-US',
};

export function isLocale(value: unknown): value is Locale {
  return value === 'ar' || value === 'en';
}

export function normalizeLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function getTextDirection(locale: Locale): TextDirection {
  return LOCALE_DIRECTIONS[locale];
}

export function getIntlLocale(locale: Locale): string {
  return INTL_LOCALES[locale];
}

export function getOtherLocale(locale: Locale): Locale {
  return locale === 'ar' ? 'en' : 'ar';
}
