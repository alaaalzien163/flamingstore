import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getI18n } from '@/presentation/i18n/server';
import {
  HomeCategoryGrid,
  HomeCategoryGridFallback,
} from '@/presentation/components/storefront/home-category-grid';
import {
  StorefrontHero,
  StorefrontHeroFallback,
} from '@/presentation/components/storefront/storefront-hero';
import { StorefrontWelcomeSplash } from '@/presentation/components/storefront/storefront-welcome-splash';
import {
  getStorefrontProfile,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';

export const instant = false;

const DEFAULT_PUBLIC_LOGO_URL = '/logo.PNG';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: { absolute: t.storefront.metadata.homeTitle },
    description: t.storefront.metadata.homeDescription,
  };
}

export default async function HomePage() {
  const [{ locale, t }, profile] = await Promise.all([
    getI18n(),
    getStorefrontProfile(),
  ]);
  const copy = t.storefront.home;
  const splashLogoSrc =
    resolveStorefrontImageUrl(profile.logoPath) ?? DEFAULT_PUBLIC_LOGO_URL;
  const splashHeroImageSrc = resolveStorefrontImageUrl(profile.heroImagePath);

  return (
    <>
      <StorefrontWelcomeSplash
        locale={locale}
        storeName={profile.storeName}
        logoSrc={splashLogoSrc}
        heroImageSrc={splashHeroImageSrc}
      />

      <Suspense fallback={<StorefrontHeroFallback />}>
        <StorefrontHero />
      </Suspense>

      <section
        id="categories"
        aria-labelledby="categories-heading"
        className="relative isolate scroll-mt-24 overflow-hidden border-t border-sf-gold-border/20 bg-sf-background"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-sf-background bg-cover bg-center"
          style={{ backgroundImage: "url('/shop.jfif')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(9,8,7,0.92)_0%,rgba(9,8,7,0.76)_36%,rgba(9,8,7,0.88)_100%)]"
        />

        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <header className="max-w-2xl">
            <p className="sf-eyebrow">{copy.eyebrow}</p>
            <h2
              id="categories-heading"
              className="sf-heading-display mt-3 text-2xl sm:text-3xl lg:text-4xl"
            >
              {copy.heading}
            </h2>
            <p className="mt-4 text-base leading-8 text-sf-text-secondary">
              {copy.description}
            </p>
          </header>

          <div className="mt-10 lg:mt-12">
            <Suspense fallback={<HomeCategoryGridFallback />}>
              <HomeCategoryGrid />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
