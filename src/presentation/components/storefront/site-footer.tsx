import { io } from 'next/cache';
import type { ReactNode } from 'react';
import {
  DEFAULT_STORE_NAME,
  type StorefrontProfile,
} from '@/application/storefront/store-profile';
import { interpolate } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { getDictionary } from '@/i18n/dictionary';
import { getI18n } from '@/presentation/i18n/server';
import {
  getStorefrontProfile,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';
import { StorefrontBrandMark } from './storefront-brand-mark';
import {
  ExternalLinkIcon,
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
} from './storefront-icons';
import { StorefrontImage } from './storefront-image';

interface ContactLink {
  readonly id: 'whatsapp' | 'instagram' | 'facebook';
  readonly label: string;
  readonly action: string;
  readonly href: string;
  readonly icon: ReactNode;
}

function buildContactLinks(
  profile: StorefrontProfile,
  locale: Locale,
): ContactLink[] {
  const t = getDictionary(locale).storefront.footer;
  const links: ContactLink[] = [];

  if (profile.whatsappUrl) {
    links.push({
      id: 'whatsapp',
      label: t.whatsappLabel,
      action: t.whatsappAction,
      href: profile.whatsappUrl,
      icon: <WhatsAppIcon className="size-5" />,
    });
  }

  if (profile.instagramUrl) {
    links.push({
      id: 'instagram',
      label: t.instagramLabel,
      action: t.instagramAction,
      href: profile.instagramUrl,
      icon: <InstagramIcon className="size-5" />,
    });
  }

  if (profile.facebookUrl) {
    links.push({
      id: 'facebook',
      label: t.facebookLabel,
      action: t.facebookAction,
      href: profile.facebookUrl,
      icon: <FacebookIcon className="size-5" />,
    });
  }

  return links;
}

function StorefrontLogo({
  storeName,
  logoUrl,
  alt,
}: {
  readonly storeName: string;
  readonly logoUrl: string | null;
  readonly alt: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {logoUrl ? (
        <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-sf-gold-border/60 bg-sf-background shadow-[0_10px_24px_rgba(0,0,0,0.35)]">
          <StorefrontImage
            src={logoUrl}
            alt={alt}
            sizes="44px"
            variant="logo"
            imageClassName="object-contain p-1"
          />
        </span>
      ) : (
        <StorefrontBrandMark className="size-11" />
      )}
      <span className="max-w-[13rem] truncate text-base font-bold tracking-tight text-sf-text-primary">
        {storeName}
      </span>
    </div>
  );
}

function FooterContent({
  profile,
  logoUrl,
  locale,
  currentYear,
}: {
  readonly profile: StorefrontProfile;
  readonly logoUrl: string | null;
  readonly locale: Locale;
  readonly currentYear: number;
}) {
  const t = getDictionary(locale).storefront;
  const contactLinks = buildContactLinks(profile, locale);

  return (
    <footer className="border-t border-sf-gold-border/40 bg-sf-background text-sf-text-secondary">
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="grid overflow-hidden rounded-3xl border border-sf-gold-border/55 bg-sf-surface shadow-[0_28px_70px_rgba(0,0,0,0.35)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
          <div className="relative overflow-hidden bg-[radial-gradient(circle_at_12%_10%,rgba(168,120,48,0.22),transparent_44%),linear-gradient(160deg,#1d1810_0%,#15120d_100%)] p-7 sm:p-9 lg:p-10">
            <StorefrontLogo
              storeName={profile.storeName}
              logoUrl={logoUrl}
              alt={interpolate(t.footer.logoAlt, { storeName: profile.storeName })}
            />

            <p className="sf-eyebrow mt-9">{t.footer.contactEyebrow}</p>
            <h2
              id="contact-heading"
              className="sf-heading-display mt-3 text-2xl sm:text-3xl"
            >
              {t.footer.contactTitle}
            </h2>
            {contactLinks.length > 0 ? (
              <p className="mt-3 max-w-sm text-sm leading-7 text-sf-text-secondary">
                {interpolate(t.footer.contactText, {
                  storeName: profile.storeName,
                })}
              </p>
            ) : (
              <p className="mt-3 max-w-sm text-sm leading-7 text-sf-text-secondary">
                {t.footer.contactUnavailableText}
              </p>
            )}

            <div className="mt-7 border-t border-sf-gold-border/35 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sf-gold-light">
                {t.footer.locationLabel}
              </p>
              <p className="mt-1.5 max-w-sm text-sm leading-7 text-sf-text-secondary">
                {t.footer.locationValue}
              </p>
            </div>
          </div>

          <div className="border-t border-sf-gold-border/35 bg-sf-background/40 p-6 sm:p-8 lg:border-s lg:border-t-0 lg:p-10">
            {contactLinks.length > 0 ? (
              <ul role="list" className="grid gap-3 sm:grid-cols-2">
                {contactLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex h-full items-center gap-3 rounded-2xl border border-sf-gold-border/40 bg-sf-surface/80 px-4 py-4 transition-colors hover:border-sf-gold-light/70 hover:bg-sf-surface-accent/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-gold-light"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sf-gold-border/50 bg-sf-surface-accent/50 text-sf-gold-light ring-1 ring-inset ring-sf-gold-border/25">
                        {link.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-sf-text-primary">
                          {link.label}
                        </span>
                        <span className="block truncate text-xs text-sf-text-secondary">
                          {link.action}
                        </span>
                      </span>
                      <ExternalLinkIcon className="size-4 shrink-0 text-sf-text-secondary transition-colors group-hover:text-sf-gold-light" />
                      <span className="sr-only">{t.footer.opensInNewTab}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex min-h-28 items-center justify-center rounded-2xl border border-dashed border-sf-gold-border/45 bg-sf-surface/50 px-6 py-8 text-center text-sm leading-7 text-sf-text-secondary">
                {t.footer.noLinks}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="border-t border-sf-gold-border/30">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1.5 px-4 py-6 text-xs text-sf-text-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-semibold text-sf-gold-light">{profile.storeName}</p>
          <p dir="ltr" className="text-sf-text-secondary/80">
            © {currentYear} {profile.storeName}
          </p>
        </div>
      </div>
    </footer>
  );
}

export async function StorefrontFooter() {
  const [{ locale }, profile] = await Promise.all([
    getI18n(),
    getStorefrontProfile(),
  ]);
  // The footer is rendered inside a Suspense boundary and may be evaluated
  // during a runtime prefetch. Read the year only after marking the read as
  // request-time IO so prerendering does not observe the clock.
  await io();
  const currentYear = new Date().getFullYear();
  const logoUrl = resolveStorefrontImageUrl(profile.logoPath);
  return (
    <FooterContent
      profile={profile}
      logoUrl={logoUrl}
      locale={locale}
      currentYear={currentYear}
    />
  );
}

export function StorefrontFooterFallback() {
  const t = getDictionary('ar').storefront;
  return (
    <footer className="border-t border-sf-gold-border/40 bg-sf-background text-sf-text-secondary">
      <section
        id="contact"
        aria-labelledby="contact-heading"
        aria-busy="true"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <span className="sr-only">{t.footer.contactLoading}</span>
        <div className="grid overflow-hidden rounded-3xl border border-sf-gold-border/50 bg-sf-surface lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
          <div className="space-y-4 p-7 sm:p-9 lg:p-10">
            <div
              aria-hidden="true"
              className="h-11 w-40 animate-pulse rounded-xl bg-sf-surface-accent/60 motion-reduce:animate-none"
            />
            <div
              aria-hidden="true"
              className="h-3 w-24 animate-pulse rounded-full bg-sf-surface-accent/60 motion-reduce:animate-none"
            />
            <div
              aria-hidden="true"
              className="h-8 w-52 max-w-full animate-pulse rounded-xl bg-sf-surface-accent/60 motion-reduce:animate-none"
            />
            <div
              aria-hidden="true"
              className="h-4 w-full max-w-xs animate-pulse rounded-full bg-sf-surface-secondary motion-reduce:animate-none"
            />
          </div>
          <div className="grid gap-3 border-t border-sf-gold-border/35 bg-sf-background/40 p-6 sm:grid-cols-2 sm:p-8 lg:border-s lg:border-t-0 lg:p-10">
            {[0, 1].map((item) => (
              <div
                key={item}
                aria-hidden="true"
                className="h-[5.25rem] animate-pulse rounded-2xl border border-sf-gold-border/40 bg-sf-surface/70 motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      </section>
      <div className="border-t border-sf-gold-border/30">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 text-xs text-sf-text-secondary sm:px-6 lg:px-8">
          <p className="font-semibold text-sf-gold-light">{DEFAULT_STORE_NAME}</p>
        </div>
      </div>
    </footer>
  );
}
