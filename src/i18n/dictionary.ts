import { adminDictionary, type AdminDictionary } from './dictionaries/admin';
import { commonDictionary, type CommonDictionary } from './dictionaries/common';
import {
  messagesDictionary,
  type MessagesDictionary,
} from './dictionaries/messages';
import {
  storefrontDictionary,
  type StorefrontDictionary,
} from './dictionaries/storefront';
import { DEFAULT_LOCALE, type Locale } from './locales';

export interface Dictionary {
  readonly common: CommonDictionary;
  readonly storefront: StorefrontDictionary;
  readonly admin: AdminDictionary;
  readonly messages: MessagesDictionary;
}

export const dictionaries: Readonly<Record<Locale, Dictionary>> = {
  ar: {
    common: commonDictionary.ar,
    storefront: storefrontDictionary.ar,
    admin: adminDictionary.ar,
    messages: messagesDictionary.ar,
  },
  en: {
    common: commonDictionary.en,
    storefront: storefrontDictionary.en,
    admin: adminDictionary.en,
    messages: messagesDictionary.en,
  },
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export type {
  AdminDictionary,
  CommonDictionary,
  MessagesDictionary,
  StorefrontDictionary,
};
