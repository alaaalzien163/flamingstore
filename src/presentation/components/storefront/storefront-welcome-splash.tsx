'use client';

import type { Locale } from '@/i18n/locales';
import { WelcomeSplashOverlay } from './welcome-splash-overlay';

interface StorefrontWelcomeSplashProps {
  readonly locale: Locale;
  readonly storeName: string;
  readonly logoSrc: string;
}

export function StorefrontWelcomeSplash({
  locale,
  storeName,
  logoSrc,
}: StorefrontWelcomeSplashProps) {
  return (
    <WelcomeSplashOverlay locale={locale} storeName={storeName} logoSrc={logoSrc} />
  );
}
