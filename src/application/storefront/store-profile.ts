import { normalizePhoneNumber } from '@/application/shared/phone';
import { getDictionary } from '@/i18n/dictionary';
import { DEFAULT_LOCALE, getIntlLocale, type Locale } from '@/i18n/locales';
import type { StoreProfile } from '@/domain/entities/store-profile';

export const DEFAULT_STORE_NAME = 'FlamingStore';
export const DEFAULT_HERO_TITLE = 'Get ready for your next hunt.';
export const DEFAULT_HERO_DESCRIPTION =
  'Discover hunting rifles, ammunition, hunting tools, and essential gear for every trip. Find the right equipment for your next shot.';
export const DEFAULT_CURRENCY_CODE = 'EUR';

export interface StorefrontProfile {
  readonly storeName: string;
  readonly logoPath: string | null;
  readonly heroTitle: string | null;
  readonly heroDescription: string | null;
  readonly heroImagePath: string | null;
  readonly whatsappUrl: string | null;
  readonly instagramUrl: string | null;
  readonly facebookUrl: string | null;
  readonly currencyCode: string;
  readonly hasContactLinks: boolean;
}

let cachedSupportedCurrencies: ReadonlySet<string> | null | undefined;

function getSupportedCurrencySet(): ReadonlySet<string> | null {
  if (cachedSupportedCurrencies !== undefined) {
    return cachedSupportedCurrencies;
  }

  if (typeof Intl.supportedValuesOf !== 'function') {
    cachedSupportedCurrencies = null;
    return cachedSupportedCurrencies;
  }

  try {
    cachedSupportedCurrencies = new Set(
      Intl.supportedValuesOf('currency').map((code) => code.toUpperCase()),
    );
  } catch {
    cachedSupportedCurrencies = null;
  }

  return cachedSupportedCurrencies;
}

/**
 * Returns the supported ISO 4217 currency codes in a stable order. The
 * runtime list is used when available; otherwise EUR remains the safe default.
 */
export function getSupportedCurrencyCodes(): readonly string[] {
  const supportedCurrencies = getSupportedCurrencySet();

  if (!supportedCurrencies) {
    return [DEFAULT_CURRENCY_CODE];
  }

  return Array.from(supportedCurrencies).sort();
}

/**
 * Validates an ISO 4217 currency code without silently replacing it. Intl
 * alone does not reject every unknown three-letter code, so supportedValuesOf
 * is checked when the runtime provides it.
 */
export function isValidCurrencyCode(rawCode: string | null | undefined): boolean {
  const code = (rawCode ?? '').trim().toUpperCase();

  if (!/^[A-Z]{3}$/.test(code)) {
    return false;
  }

  const supportedCurrencies = getSupportedCurrencySet();

  if (supportedCurrencies) {
    return supportedCurrencies.has(code);
  }

  try {
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
    }).format(0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Keeps only valid ISO 4217 currency codes, falling back to EUR.
 */
export function normalizeCurrencyCode(rawCode: string | null | undefined): string {
  const code = (rawCode ?? '').trim().toUpperCase();
  return isValidCurrencyCode(code) ? code : DEFAULT_CURRENCY_CODE;
}

function normalizeOptionalText(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function normalizeImagePath(value: string | null | undefined): string | null {
  const trimmed = value?.trim();

  if (!trimmed || trimmed.includes('\\')) {
    return null;
  }

  const segments = trimmed.split('/').filter((segment) => segment.length > 0);

  if (
    segments.length === 0 ||
    segments.some((segment) => segment === '.' || segment === '..')
  ) {
    return null;
  }

  return segments.join('/');
}

/**
 * Turns a stored phone number into a wa.me link. Only characters commonly used
 * in phone numbers are accepted, and the digits are never invented or padded.
 */
export function buildWhatsAppUrl(rawNumber: string | null | undefined): string | null {
  const digits = normalizePhoneNumber(rawNumber);
  return digits ? `https://wa.me/${digits}` : null;
}

/**
 * Accepts only absolute HTTPS URLs without embedded credentials. Values such
 * as javascript:, data:, or plain http: are rejected and omitted from the UI.
 */
export function sanitizeHttpsUrl(rawUrl: string | null | undefined): string | null {
  const trimmed = rawUrl?.trim();

  if (!trimmed) {
    return null;
  }

  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (
    parsed.protocol !== 'https:' ||
    !parsed.hostname ||
    parsed.username ||
    parsed.password
  ) {
    return null;
  }

  return parsed.toString();
}

/**
 * Applies storefront defaults to a possibly missing store_profile row and
 * normalizes optional contact, image, and currency values.
 */
export function normalizeStoreProfile(
  profile: StoreProfile | null,
): StorefrontProfile {
  const storeName = normalizeOptionalText(profile?.storeName) ?? DEFAULT_STORE_NAME;
  const heroTitle = normalizeOptionalText(profile?.heroTitle);
  const heroDescription = normalizeOptionalText(profile?.heroDescription);
  const whatsappUrl = buildWhatsAppUrl(profile?.whatsappNumber);
  const instagramUrl = sanitizeHttpsUrl(profile?.instagramUrl);
  const facebookUrl = sanitizeHttpsUrl(profile?.facebookUrl);

  return {
    storeName,
    logoPath: normalizeImagePath(profile?.logoPath),
    heroTitle,
    heroDescription,
    heroImagePath: normalizeImagePath(profile?.heroImagePath),
    whatsappUrl,
    instagramUrl,
    facebookUrl,
    currencyCode: normalizeCurrencyCode(profile?.currencyCode),
    hasContactLinks: Boolean(whatsappUrl || instagramUrl || facebookUrl),
  };
}

const CURRENCY_FORMATTERS = new Map<string, Intl.NumberFormat>();

function getCurrencyFormatter(
  currencyCode: string,
  locale: Locale,
): Intl.NumberFormat {
  const key = `${locale}:${currencyCode}`;
  const existing = CURRENCY_FORMATTERS.get(key);

  if (existing) {
    return existing;
  }

  const formatter = new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency: currencyCode,
  });
  CURRENCY_FORMATTERS.set(key, formatter);
  return formatter;
}

/**
 * Formats a canonical decimal price using the store profile's ISO 4217
 * currency. Falls back to EUR if the configured currency is not valid.
 * A null price means "price on request" and is never rendered as zero.
 */
export function formatProductPrice(
  price: string | null,
  currencyCode: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (price === null) {
    return getDictionary(locale).storefront.product.priceOnRequest;
  }

  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return price;
  }

  const currency = normalizeCurrencyCode(currencyCode);

  try {
    return getCurrencyFormatter(currency, locale).format(amount);
  } catch {
    return getCurrencyFormatter(DEFAULT_CURRENCY_CODE, locale).format(amount);
  }
}
