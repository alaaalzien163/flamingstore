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

const DEFAULT_PUBLIC_LOGO_URL = '/logo.PNG';
const STORE_GOOGLE_MAPS_URL =
  'https://maps.app.goo.gl/ZwaAUND7zmF19NQB9?g_st=ic';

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
        <span className="relative h-11 w-20 shrink-0 overflow-hidden rounded-xl border border-brand-sand/25 bg-brand-ink shadow-[0_10px_24px_rgba(0,0,0,0.35)]">
          <StorefrontImage
            src={logoUrl}
            alt={alt}
            sizes="80px"
            variant="logo"
            imageClassName="object-contain object-center p-1"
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
    <footer className="camo-pattern camo-footer border-t border-brand-sand/15 text-sf-text-secondary">
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="grid overflow-hidden rounded-3xl border border-brand-sand/25 bg-sf-surface/95 shadow-[0_28px_70px_rgba(0,0,0,0.38)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
          <div className="camo-pattern camo-footer relative overflow-hidden border-b border-brand-sand/20 p-7 sm:p-9 lg:border-b-0 lg:border-e lg:p-10">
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

            <div className="mt-7 border-t border-brand-sand/20 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sf-accent-light">
                {t.footer.locationLabel}
              </p>
              <ul className="mt-3 space-y-3">
                <li>
                  <p className="text-xs font-semibold text-sf-text-primary">
                    {t.footer.branchOneLabel}
                  </p>
                  <p className="mt-0.5 max-w-sm text-sm leading-7 text-sf-text-secondary">
                    {t.footer.branchOneValue}
                  </p>
                </li>
                <li>
                  <p className="text-xs font-semibold text-sf-text-primary">
                    {t.footer.branchTwoLabel}
                  </p>
                  <p className="mt-0.5 max-w-sm text-sm leading-7 text-sf-text-secondary">
                    {t.footer.branchTwoValue}
                  </p>
                </li>
              </ul>
              <a
                href={STORE_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-brand-sand/25 bg-brand-olive/25 px-3.5 py-2 text-xs font-semibold text-sf-accent-light transition-colors hover:border-brand-sand/55 hover:bg-brand-olive/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light"
              >
                {t.footer.mapAction}
                <ExternalLinkIcon className="size-3.5" />
                <span className="sr-only">{t.footer.opensInNewTab}</span>
              </a>
            </div>
          </div>

          <div className="border-t border-brand-sand/15 bg-sf-background/55 p-6 sm:p-8 lg:border-t-0 lg:p-10">
            {contactLinks.length > 0 ? (
              <ul role="list" className="grid gap-3 sm:grid-cols-2">
                {contactLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex h-full items-center gap-3 rounded-2xl border border-brand-sand/20 bg-sf-surface/80 px-4 py-4 transition-colors hover:border-brand-sand/55 hover:bg-brand-olive/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-brand-sand/25 bg-brand-olive/25 text-sf-accent-light ring-1 ring-inset ring-brand-sand/10">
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
                      <ExternalLinkIcon className="size-4 shrink-0 text-sf-text-secondary transition-colors group-hover:text-sf-accent-light" />
                      <span className="sr-only">{t.footer.opensInNewTab}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex min-h-28 items-center justify-center rounded-2xl border border-dashed border-sf-border/45 bg-sf-surface/50 px-6 py-8 text-center text-sm leading-7 text-sf-text-secondary">
                {t.footer.noLinks}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="border-t border-brand-sand/15 bg-brand-ink/35">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1.5 px-4 py-6 text-xs text-sf-text-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-semibold text-sf-accent-light">{profile.storeName}</p>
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
  const logoUrl =
    resolveStorefrontImageUrl(profile.logoPath) ?? DEFAULT_PUBLIC_LOGO_URL;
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
    <footer className="camo-pattern camo-footer border-t border-brand-sand/15 text-sf-text-secondary">
      <section
        id="contact"
        aria-labelledby="contact-heading"
        aria-busy="true"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <span className="sr-only">{t.footer.contactLoading}</span>
        <div className="grid overflow-hidden rounded-3xl border border-brand-sand/25 bg-sf-surface/95 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
          <div className="camo-pattern camo-footer space-y-4 border-b border-brand-sand/20 p-7 sm:p-9 lg:border-b-0 lg:border-e lg:p-10">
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
          <div className="grid gap-3 border-t border-brand-sand/15 bg-sf-background/55 p-6 sm:grid-cols-2 sm:p-8 lg:border-t-0 lg:p-10">
            {[0, 1].map((item) => (
              <div
                key={item}
                aria-hidden="true"
                className="h-[5.25rem] animate-pulse rounded-2xl border border-sf-border/40 bg-sf-surface/70 motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      </section>
      <div className="border-t border-brand-sand/15 bg-brand-ink/35">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 text-xs text-sf-text-secondary sm:px-6 lg:px-8">
          <p className="font-semibold text-sf-accent-light">{DEFAULT_STORE_NAME}</p>
        </div>
      </div>
    </footer>
  );
}
