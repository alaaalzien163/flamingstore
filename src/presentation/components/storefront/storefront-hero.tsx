import Link from 'next/link';
import { getDictionary } from '@/i18n/dictionary';
import { getI18n } from '@/presentation/i18n/server';
import {
  getStorefrontProfile,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';
import { StorefrontBrandMark } from './storefront-brand-mark';
import { ArrowLeftIcon } from './storefront-icons';
import { StorefrontImage } from './storefront-image';

const DEFAULT_PUBLIC_HERO_URL = '/hero.jfif';

function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="camo-pattern camo-hero pointer-events-none absolute inset-0 -z-20 overflow-hidden"
    >
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#f0efe8_1px,transparent_1px),linear-gradient(to_bottom,#f0efe8_1px,transparent_1px)] [background-size:64px_64px]" />
      <StorefrontBrandMark className="absolute -bottom-10 start-[8%] size-64 rotate-[-8deg] opacity-25 blur-[0.5px] lg:size-80" />
    </div>
  );
}

export async function StorefrontHero() {
  const [{ t }, profile] = await Promise.all([
    getI18n(),
    getStorefrontProfile(),
  ]);
  const heroImageUrl =
    resolveStorefrontImageUrl(profile.heroImagePath) ?? DEFAULT_PUBLIC_HERO_URL;
  const copy = t.storefront.hero;
  const heroTitle = profile.heroTitle ?? copy.defaultTitle;
  const heroDescription = profile.heroDescription ?? copy.defaultDescription;

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[34rem] items-center overflow-hidden bg-sf-background text-sf-text-primary lg:min-h-[38rem]"
    >
      {heroImageUrl ? (
        <>
          <div className="absolute inset-0 -z-20">
            <StorefrontImage
              src={heroImageUrl}
              alt={heroTitle}
              sizes="100vw"
              variant="hero"
              eager
              highPriority
            />
          </div>
          <div
            aria-hidden="true"
            className="camo-veil pointer-events-none absolute inset-0 -z-20 opacity-[0.22]"
          />
        </>
      ) : (
        <HeroBackdrop />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-brand-ink/80 md:bg-gradient-to-l md:from-brand-ink/95 md:via-brand-ink/70 md:to-brand-ink/25 md:ltr:bg-gradient-to-r"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-l from-transparent via-brand-sand/45 to-transparent"
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="sf-eyebrow">
            <span>{profile.storeName}</span>
            <span aria-hidden="true" className="text-brand-sand/70">
              •
            </span>
            <span>{copy.eyebrowTagline}</span>
          </p>
          <h1
            id="hero-heading"
            dir="auto"
            className="sf-heading-display mt-5 text-start text-4xl sm:text-5xl lg:text-6xl"
          >
            {heroTitle}
          </h1>
          <p
            dir="auto"
            className="mt-5 max-w-xl text-start text-base leading-8 text-sf-text-secondary sm:text-lg"
          >
            {heroDescription}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="#categories"
              className="sf-button-primary px-5 py-3 text-sm sm:px-6 sm:py-3.5"
            >
              {copy.browseCategories}
              <ArrowLeftIcon className="size-4" />
            </Link>
            <Link
              href="#contact"
              className="sf-button-outline px-5 py-3 text-sm sm:px-6 sm:py-3.5"
            >
              {copy.contactUs}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StorefrontHeroFallback() {
  const t = getDictionary('ar').storefront.hero;
  return (
    <section
      aria-busy="true"
      className="camo-pattern camo-hero relative isolate flex min-h-[34rem] items-center overflow-hidden text-sf-text-primary lg:min-h-[38rem]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-brand-ink/30"
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl space-y-5">
          <span className="sr-only">{t.loading}</span>
          <div
            aria-hidden="true"
            className="h-6 w-48 animate-pulse rounded-full bg-sf-surface-accent/70 motion-reduce:animate-none"
          />
          <div aria-hidden="true" className="space-y-3">
            <div className="h-12 w-full max-w-xl animate-pulse rounded-2xl bg-sf-surface-accent/60 motion-reduce:animate-none" />
            <div className="h-12 w-4/5 max-w-lg animate-pulse rounded-2xl bg-sf-surface-accent/60 motion-reduce:animate-none" />
          </div>
          <div aria-hidden="true" className="space-y-3">
            <div className="h-4 w-full max-w-xl animate-pulse rounded-full bg-sf-surface-secondary motion-reduce:animate-none" />
            <div className="h-4 w-3/4 max-w-md animate-pulse rounded-full bg-sf-surface-secondary motion-reduce:animate-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <div
              aria-hidden="true"
              className="h-12 w-36 animate-pulse rounded-xl bg-sf-accent/35 motion-reduce:animate-none"
            />
            <div
              aria-hidden="true"
              className="h-12 w-32 animate-pulse rounded-xl border border-sf-border/50 bg-sf-surface motion-reduce:animate-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
