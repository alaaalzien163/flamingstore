'use client';

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { getDictionary, type Dictionary } from '@/i18n/dictionary';
import {
  DEFAULT_LOCALE,
  getTextDirection,
  normalizeLocale,
  type Locale,
  type TextDirection,
} from '@/i18n/locales';

export interface I18nContextValue {
  readonly locale: Locale;
  readonly dir: TextDirection;
  readonly t: Dictionary;
}

const DEFAULT_CONTEXT: I18nContextValue = {
  locale: DEFAULT_LOCALE,
  dir: getTextDirection(DEFAULT_LOCALE),
  t: getDictionary(DEFAULT_LOCALE),
};

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  readonly locale: Locale;
  readonly children: ReactNode;
}

export function I18nProvider({ locale, children }: I18nProviderProps) {
  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir: getTextDirection(locale),
      t: getDictionary(locale),
    }),
    [locale],
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useOptionalI18n(): I18nContextValue | null {
  return useContext(I18nContext);
}

export function useI18n(): I18nContextValue {
  return useOptionalI18n() ?? DEFAULT_CONTEXT;
}

function subscribeToDocumentLocale(onStoreChange: () => void): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  return () => observer.disconnect();
}

function getDocumentLocaleSnapshot(): Locale {
  if (typeof document === 'undefined') {
    return DEFAULT_LOCALE;
  }

  return normalizeLocale(document.documentElement.lang);
}

function getDocumentLocaleServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

/**
 * Reads the active locale from the `<html lang>` attribute that the root
 * bootstrap script and the language switcher keep in sync. Used by client-only
 * surfaces such as error boundaries and not-found views that render outside
 * route-level locale props.
 */
export function useDocumentLocale(): Locale {
  return useSyncExternalStore(
    subscribeToDocumentLocale,
    getDocumentLocaleSnapshot,
    getDocumentLocaleServerSnapshot,
  );
}
