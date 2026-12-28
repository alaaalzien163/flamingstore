'use client';

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { interpolate } from '@/i18n/format';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { LanguageSwitcher } from '@/presentation/i18n/language-switcher';
import { AlertIcon, ArrowLeftIcon } from './storefront-icons';
import { StorefrontImage } from './storefront-image';
import {
  WELCOME_SPLASH_LEGACY_SESSION_KEY,
  WELCOME_SPLASH_SESSION_KEY,
} from './welcome-splash-config';

function hasDismissedSplashInStorage(): boolean {
  if (
    window.sessionStorage.getItem(WELCOME_SPLASH_SESSION_KEY) === 'true' ||
    window.sessionStorage.getItem(WELCOME_SPLASH_LEGACY_SESSION_KEY) === '1'
  ) {
    if (window.sessionStorage.getItem(WELCOME_SPLASH_SESSION_KEY) !== 'true') {
      window.sessionStorage.setItem(WELCOME_SPLASH_SESSION_KEY, 'true');
    }
    window.sessionStorage.removeItem(WELCOME_SPLASH_LEGACY_SESSION_KEY);
    return true;
  }

  return false;
}

function persistSplashDismissed(): void {
  window.sessionStorage.setItem(WELCOME_SPLASH_SESSION_KEY, 'true');
  window.sessionStorage.removeItem(WELCOME_SPLASH_LEGACY_SESSION_KEY);
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'button:not([disabled])',
    '[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (element) => element.getAttribute('aria-hidden') !== 'true',
  );
}

interface WelcomeSplashOverlayProps {
  readonly locale: Locale;
  readonly storeName: string;
  readonly logoSrc: string;
}

export function WelcomeSplashOverlay({
  locale,
  storeName,
  logoSrc,
}: WelcomeSplashOverlayProps) {
  const [dismissed, setDismissed] = useState(false);
  const t = getDictionary(locale).storefront;
  const copy = t.welcomeSplash;
  const dialogRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);

  // sessionStorage is browser-only state, so read it after mounting instead of
  // during render. This keeps the server and first client render identical.
  useEffect(() => {
    let cancelled = false;

    try {
      if (hasDismissedSplashInStorage()) {
        queueMicrotask(() => {
          if (!cancelled) {
            setDismissed(true);
          }
        });
      }
    } catch {
      // Storage may be unavailable in private mode or with strict settings;
      // keep the splash visible for this visit.
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (dismissed) {
      return;
    }

    const activeElement = document.activeElement;
    previousFocusRef.current =
      activeElement instanceof HTMLElement ? activeElement : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      ctaRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
    };
  }, [dismissed]);

  useEffect(() => {
    if (!dismissed || !shouldRestoreFocusRef.current) {
      return;
    }

    shouldRestoreFocusRef.current = false;
    const previousElement = previousFocusRef.current;

    if (
      previousElement &&
      previousElement.isConnected &&
      previousElement !== document.body
    ) {
      previousElement.focus({ preventScroll: true });
      return;
    }

    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [dismissed]);

  if (dismissed) {
    return null;
  }

  function handleDismiss() {
    shouldRestoreFocusRef.current = true;

    try {
      persistSplashDismissed();
    } catch {
      // Storage may be unavailable; the boolean state still dismisses the
      // overlay for the current page without touching cart or locale data.
    }

    setDismissed(true);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      handleDismiss();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    const focusable = getFocusableElements(dialog);

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !dialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-splash-heading"
      aria-describedby="welcome-splash-description"
      onKeyDown={handleKeyDown}
      className="camo-pattern camo-auth sf-welcome-splash sf-splash-overlay isolate fixed inset-0 z-[100] flex min-h-svh flex-col overflow-y-auto overflow-x-hidden text-brand-offwhite"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(196,178,139,0.16),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(89,107,66,0.34),transparent_56%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:linear-gradient(to_right,#f0efe8_1px,transparent_1px),linear-gradient(to_bottom,#f0efe8_1px,transparent_1px)] [background-size:56px_56px]"
      />

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
        <header className="sf-splash-enter flex items-center justify-between gap-4 border-b border-brand-sand/20 pb-5 sm:pb-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="relative h-11 w-[5.25rem] shrink-0 overflow-hidden rounded-lg border border-brand-sand/25 bg-brand-ink/70 shadow-[0_10px_28px_rgba(0,0,0,0.4)] sm:h-12 sm:w-[5.75rem]">
              <StorefrontImage
                src={logoSrc}
                alt={interpolate(t.header.logoAlt, { storeName })}
                sizes="(min-width: 640px) 184px, 168px"
                variant="logo"
                eager
                imageClassName="object-contain object-center"
              />
            </span>
            <span className="min-w-0 truncate text-sm font-semibold tracking-[0.08em] text-sf-text-primary sm:text-base">
              {storeName}
            </span>
          </div>

          <LanguageSwitcher locale={locale} className="shrink-0" />
        </header>

        <div className="flex flex-1 items-center py-10 sm:py-14 lg:py-16">
          <div className="w-full max-w-2xl text-start">
            <p className="sf-eyebrow sf-splash-enter sf-splash-enter-delay-1">
              {copy.supporting}
            </p>

            <h1
              id="welcome-splash-heading"
              dir="auto"
              className="sf-heading-display sf-splash-enter sf-splash-enter-delay-1 mt-5 text-4xl sm:text-5xl lg:text-6xl xl:text-7xl"
            >
              {copy.headline}
            </h1>

            <p
              id="welcome-splash-description"
              dir="auto"
              className="sf-splash-enter sf-splash-enter-delay-2 mt-5 max-w-xl text-base leading-8 text-sf-text-secondary sm:text-lg sm:leading-9"
            >
              {copy.description}
            </p>

            <div className="sf-splash-enter sf-splash-enter-delay-2 mt-8 sm:mt-10">
              <button
                ref={ctaRef}
                type="button"
                onClick={handleDismiss}
                className="sf-button-primary min-h-14 w-full px-8 py-4 text-base sm:w-auto sm:px-10 sm:text-lg"
              >
                <span>{copy.cta}</span>
                <ArrowLeftIcon className="size-5 shrink-0" />
              </button>
            </div>

            <div className="sf-splash-enter sf-splash-enter-delay-3 mt-10 max-w-xl border-t border-brand-sand/20 pt-5 sm:mt-12">
              <div className="flex items-start gap-3 text-xs leading-6 text-sf-text-secondary sm:text-sm">
                <AlertIcon className="mt-1 size-4 shrink-0 text-sf-accent-light" />
                <p>{copy.responsibleNotice}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
