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

function SplashMountainBackdrop() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 520"
      preserveAspectRatio="none"
      className="sf-splash-mountains pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-[58%] w-full"
    >
      <defs>
        <linearGradient id="sf-splash-mountain-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#594325" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#1d1810" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#090807" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sf-splash-mountain-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#15120d" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#090807" stopOpacity="0.98" />
        </linearGradient>
      </defs>
      <path
        d="M0 395 170 235 315 335 505 130 695 330 860 205 1035 360 1225 220 1440 355V520H0Z"
        fill="url(#sf-splash-mountain-far)"
      />
      <path
        d="M0 455 140 365 300 425 470 300 640 420 820 330 1000 435 1195 345 1440 450V520H0Z"
        fill="url(#sf-splash-mountain-near)"
      />
    </svg>
  );
}

interface WelcomeSplashOverlayProps {
  readonly locale: Locale;
  readonly storeName: string;
  readonly logoSrc: string;
  readonly heroImageSrc: string | null;
}

export function WelcomeSplashOverlay({
  locale,
  storeName,
  logoSrc,
  heroImageSrc,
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
    try {
      if (hasDismissedSplashInStorage()) {
        setDismissed(true);
      }
    } catch {
      // Storage may be unavailable in private mode or with strict settings;
      // keep the splash visible for this visit.
    }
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
      className="sf-welcome-splash sf-splash-overlay fixed inset-0 z-[100] flex min-h-svh flex-col overflow-y-auto overflow-x-hidden bg-[#090807] text-sf-text-primary"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-30 bg-[radial-gradient(circle_at_16%_18%,rgba(168,120,48,0.3),transparent_36%),radial-gradient(circle_at_84%_80%,rgba(89,67,37,0.36),transparent_44%),linear-gradient(135deg,#15120d_0%,#090807_56%,#1d1810_100%)]"
      />

      {heroImageSrc ? (
        <div className="sf-splash-backdrop pointer-events-none absolute inset-0 -z-20 overflow-hidden">
          <StorefrontImage
            src={heroImageSrc}
            alt={copy.backgroundAlt}
            sizes="100vw"
            variant="hero"
            eager
            highPriority
            imageClassName="object-cover object-center"
          />
        </div>
      ) : (
        <SplashMountainBackdrop />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(9,8,7,0.86)_0%,rgba(9,8,7,0.45)_42%,rgba(9,8,7,0.95)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(270deg,rgba(9,8,7,0.94)_0%,rgba(9,8,7,0.72)_44%,rgba(9,8,7,0.3)_100%)] ltr:bg-[linear-gradient(90deg,rgba(9,8,7,0.94)_0%,rgba(9,8,7,0.72)_44%,rgba(9,8,7,0.3)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 -z-10 border border-[#c5964b]/15 sm:inset-6 lg:inset-8"
      />

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
        <header className="sf-splash-enter flex items-center justify-between gap-4 border-b border-[#594325]/40 pb-5 sm:pb-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="relative h-11 w-[5.25rem] shrink-0 overflow-hidden rounded-lg border border-sf-gold-border/50 bg-[#090807]/75 shadow-[0_10px_28px_rgba(0,0,0,0.4)] sm:h-12 sm:w-[5.75rem]">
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
                className="sf-button-gold min-h-14 w-full px-8 py-4 text-base sm:w-auto sm:px-10 sm:text-lg"
              >
                <span>{copy.cta}</span>
                <ArrowLeftIcon className="size-5 shrink-0" />
              </button>
            </div>

            <div className="sf-splash-enter sf-splash-enter-delay-3 mt-10 max-w-xl border-t border-[#594325]/45 pt-5 sm:mt-12">
              <div className="flex items-start gap-3 text-xs leading-6 text-sf-text-secondary sm:text-sm">
                <AlertIcon className="mt-1 size-4 shrink-0 text-sf-gold-light" />
                <p>{copy.responsibleNotice}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
