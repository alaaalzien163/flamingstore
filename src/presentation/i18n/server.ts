import { cookies } from 'next/headers';
import { getDictionary, type Dictionary } from '@/i18n/dictionary';
import {
  LOCALE_COOKIE_NAME,
  getTextDirection,
  normalizeLocale,
  type Locale,
  type TextDirection,
} from '@/i18n/locales';

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
}

export interface RequestI18n {
  readonly locale: Locale;
  readonly dir: TextDirection;
  readonly t: Dictionary;
}

export async function getI18n(): Promise<RequestI18n> {
  const locale = await getLocale();
  return {
    locale,
    dir: getTextDirection(locale),
    t: getDictionary(locale),
  };
}
