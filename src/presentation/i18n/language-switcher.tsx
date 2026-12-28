'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useEffect, useState } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import {
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_COOKIE_NAME,
  LOCALE_LABELS,
  LOCALES,
  getTextDirection,
  type Locale,
} from '@/i18n/locales';
import { useOptionalI18n } from './client';

interface LanguageSwitcherProps {
  readonly className?: string;
  readonly locale?: Locale;
}

function persistLocaleCookie(locale: Locale): void {
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; secure'
      : '';
  document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax${secure}`;
}

export function LanguageSwitcher({
  className = '',
  locale: localeProp,
}: LanguageSwitcherProps) {
  const context = useOptionalI18n();
  const locale = localeProp ?? context?.locale ?? 'ar';
  const t = context?.t ?? getDictionary(locale);
  const router = useRouter();
  const [pendingLocale, setPendingLocale] = useState<Locale | null>(null);
  const pending = pendingLocale !== null;

  // Keep the document language and direction in sync with the active or
  // pending locale so the UI does not flash in the previous direction while
  // the server refresh streams in.
  useEffect(() => {
    const activeLocale = pendingLocale ?? locale;
    document.documentElement.lang = activeLocale;
    document.documentElement.dir = getTextDirection(activeLocale);
    document.documentElement.dataset.locale = activeLocale;
  }, [locale, pendingLocale]);

  function handleSelect(nextLocale: Locale) {
    if (nextLocale === locale || pending) {
      return;
    }

    setPendingLocale(nextLocale);
    persistLocaleCookie(nextLocale);

    startTransition(() => {
      // router.refresh() re-renders the current route with the new locale
      // cookie while keeping the URL, query string, cart store, and mounted
      // client form state intact.
      router.refresh();
      setPendingLocale(null);
    });
  }

  return (
    <div
      role="group"
      aria-label={t.common.language.switcherLabel}
      className={`inline-flex items-center rounded-full border border-[#c9a24b]/45 bg-[#0b0a08]/95 p-0.5 shadow-[0_6px_20px_rgba(0,0,0,0.28)] ${className}`}
    >
      {LOCALES.map((item, index) => {
        const active = item === locale;
        const isPendingTarget = pendingLocale === item;

        return (
          <span key={item} className="inline-flex items-center">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className="px-0.5 text-[0.68rem] font-medium text-[#c9a24b]/45"
              >
                |
              </span>
            ) : null}
            <button
              type="button"
              lang={item}
              onClick={() => handleSelect(item)}
              disabled={pending}
              aria-pressed={active}
              aria-label={
                active
                  ? `${LOCALE_LABELS[item]} — ${t.common.language.currentLanguage}`
                  : `${t.common.language.switcherLabel}: ${LOCALE_LABELS[item]}`
              }
              className={`rounded-full px-2.5 py-1.5 text-[0.7rem] font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3c67a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0a08] disabled:cursor-wait sm:text-xs ${
                active
                  ? 'bg-gradient-to-b from-[#e3c67a] to-[#b98c3e] text-[#130f09] shadow-[0_2px_8px_rgba(0,0,0,0.35)]'
                  : 'text-[#e9ddc3] hover:bg-[#c9a24b]/15 hover:text-[#fff6df]'
              }`}
            >
              {isPendingTarget ? (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="size-3 animate-spin rounded-full border-2 border-current/30 border-t-current motion-reduce:animate-none"
                  />
                  {LOCALE_LABELS[item]}
                </span>
              ) : (
                LOCALE_LABELS[item]
              )}
            </button>
          </span>
        );
      })}
    </div>
  );
}
