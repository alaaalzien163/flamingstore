import { getDictionary, type MessagesDictionary } from './dictionary';
import { DEFAULT_LOCALE, type Locale } from './locales';

export function getMessages(locale: Locale = DEFAULT_LOCALE): MessagesDictionary {
  return getDictionary(locale).messages;
}

export function getSharedMessages(locale: Locale = DEFAULT_LOCALE) {
  return getDictionary(locale).common;
}
