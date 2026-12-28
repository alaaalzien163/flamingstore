import Link from 'next/link';
import { DEFAULT_STORE_NAME } from '@/application/storefront/store-profile';
import { interpolate } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { getDictionary } from '@/i18n/dictionary';
import { getI18n } from '@/presentation/i18n/server';
import { LanguageSwitcher } from '@/presentation/i18n/language-switcher';
import {
  getStorefrontProfile,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';
import { CartIndicator } from './cart-indicator';
import { StorefrontBrandMark } from './storefront-brand-mark';
import { StorefrontImage } from './storefront-image';

const DEFAULT_PUBLIC_LOGO_URL = '/logo.PNG';

const NAV_LINK_CLASS =
  'rounded-lg px-2.5 py-2 text-xs font-semibold text-sf-text-secondary transition-colors hover:bg-brand-olive/25 hover:text-sf-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light sm:px-3.5 sm:text-sm';

interface HeaderContentProps {
  readonly storeName: string;
  readonly logoUrl: string | null;
  readonly locale: Locale;
}

function HeaderContent({ storeName, logoUrl, locale }: HeaderContentProps) {
  const t = getDictionary(locale).storefront;
  const navLinks = [
    { href: '/', label: t.header.navHome },
    { href: '/#categories', label: t.header.navShop },
    { href: '/#contact', label: t.header.navContact },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-sand/20 bg-sf-background/95 text-sf-text-primary shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-md supports-[backdrop-filter]:bg-sf-background/88">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 md:min-h-[4.5rem] md:flex-nowrap md:gap-y-0 lg:px-8">
        <div className="order-1 flex min-w-0 flex-1 items-center">
          <Link
            href="/"
            aria-label={interpolate(t.header.homeLinkAria, { storeName })}
            className="group flex min-w-0 items-center gap-2.5 rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light sm:gap-3"
          >
            {logoUrl ? (
              <span className="relative h-10 w-[4.8rem] shrink-0 overflow-hidden rounded-lg border border-brand-sand/25 bg-brand-ink shadow-[0_8px_20px_rgba(0,0,0,0.35)] sm:h-12 sm:w-[5.75rem]">
                <StorefrontImage
                  src={logoUrl}
                  alt={interpolate(t.header.logoAlt, { storeName })}
                  sizes="(min-width: 640px) 190px, 160px"
                  variant="logo"
                  eager
                  imageClassName="object-contain object-center"
                />
              </span>
            ) : (
              <>
                <StorefrontBrandMark className="size-9 sm:size-10" />
                <span className="max-w-[7rem] truncate text-sm font-bold tracking-tight text-sf-text-primary transition-colors group-hover:text-sf-accent-light sm:max-w-[18rem] sm:text-base">
                  {storeName}
                </span>
              </>
            )}
          </Link>
        </div>

        <nav
          aria-label={t.a11y.mainNavigation}
          className="order-3 flex w-full items-center justify-center gap-1 border-t border-brand-sand/15 pt-2 md:order-2 md:w-auto md:flex-none md:border-t-0 md:pt-0"
        >
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className={NAV_LINK_CLASS}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="order-2 flex shrink-0 items-center justify-end gap-2 md:order-3 md:flex-1">
          <LanguageSwitcher locale={locale} />
          <CartIndicator locale={locale} />
        </div>
      </div>
    </header>
  );
}

export async function StorefrontHeader() {
  const [{ locale }, profile] = await Promise.all([
    getI18n(),
    getStorefrontProfile(),
  ]);
  const logoUrl =
    resolveStorefrontImageUrl(profile.logoPath) ?? DEFAULT_PUBLIC_LOGO_URL;

  return (
    <HeaderContent
      storeName={profile.storeName}
      logoUrl={logoUrl}
      locale={locale}
    />
  );
}

export function StorefrontHeaderFallback() {
  return (
    <HeaderContent
      storeName={DEFAULT_STORE_NAME}
      logoUrl={DEFAULT_PUBLIC_LOGO_URL}
      locale="ar"
    />
  );
}
