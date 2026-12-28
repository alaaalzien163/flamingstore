'use client';

import type { Locale } from '@/i18n/locales';
import { WelcomeSplashOverlay } from './welcome-splash-overlay';

interface StorefrontWelcomeSplashProps {
  readonly locale: Locale;
  readonly storeName: string;
  readonly logoSrc: string;
  readonly heroImageSrc: string | null;
}

export function StorefrontWelcomeSplash({
  locale,
  storeName,
  logoSrc,
  heroImageSrc,
}: StorefrontWelcomeSplashProps) {
  return (
    <WelcomeSplashOverlay
      locale={locale}
      storeName={storeName}
      logoSrc={logoSrc}
      heroImageSrc={heroImageSrc}
    />
  );
}
