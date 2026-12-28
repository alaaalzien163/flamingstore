import {
  DEFAULT_CURRENCY_CODE,
  normalizeCurrencyCode,
} from '@/application/storefront/store-profile';
import { DEFAULT_LOCALE, getIntlLocale, type Locale } from '@/i18n/locales';

/**
 * NUMERIC(12,2) allows 10 integer digits and 2 decimal digits. Amounts are
 * represented as integer cents, so the maximum is 999,999,999,999 cents.
 */
export const MAX_NUMERIC_12_2_CENTS = 999_999_999_999;

const MAX_ORDER_TOTAL_CENTS = MAX_NUMERIC_12_2_CENTS;
const MAX_QUANTITY = 99;
const PRICE_PATTERN = /^(\d{1,10})(?:\.(\d{1,2}))?$/;

/**
 * Converts a non-negative decimal price string with at most two decimal
 * places into integer cents without floating-point arithmetic.
 */
export function parsePriceToCents(rawPrice: string): number | null {
  const price = rawPrice.trim();
  const match = PRICE_PATTERN.exec(price);

  if (!match) {
    return null;
  }

  const wholePart = Number(match[1]);
  const fractionPart = Number((match[2] ?? '').padEnd(2, '0'));

  if (!Number.isSafeInteger(wholePart) || !Number.isSafeInteger(fractionPart)) {
    return null;
  }

  const cents = wholePart * 100 + fractionPart;

  if (
    !Number.isSafeInteger(cents) ||
    cents < 0 ||
    cents > MAX_NUMERIC_12_2_CENTS
  ) {
    return null;
  }

  return cents;
}

export function multiplyCentsByQuantity(
  unitPriceCents: number,
  quantity: number,
): number | null {
  if (
    !Number.isSafeInteger(unitPriceCents) ||
    unitPriceCents < 0 ||
    unitPriceCents > MAX_NUMERIC_12_2_CENTS ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return null;
  }

  const lineTotalCents = unitPriceCents * quantity;

  if (
    !Number.isSafeInteger(lineTotalCents) ||
    lineTotalCents > MAX_ORDER_TOTAL_CENTS
  ) {
    return null;
  }

  return lineTotalCents;
}

export function addCents(first: number, second: number): number | null {
  if (
    !Number.isSafeInteger(first) ||
    first < 0 ||
    first > MAX_ORDER_TOTAL_CENTS ||
    !Number.isSafeInteger(second) ||
    second < 0 ||
    second > MAX_ORDER_TOTAL_CENTS
  ) {
    return null;
  }

  const total = first + second;

  if (!Number.isSafeInteger(total) || total > MAX_ORDER_TOTAL_CENTS) {
    return null;
  }

  return total;
}

export type CurrencyDisplay = 'symbol' | 'code';

const FORMATTERS = new Map<string, Intl.NumberFormat>();

function getCurrencyFormatter(
  currencyCode: string,
  display: CurrencyDisplay,
  locale: Locale,
): Intl.NumberFormat {
  const key = `${locale}:${currencyCode}:${display}`;
  const existing = FORMATTERS.get(key);

  if (existing) {
    return existing;
  }

  const formatter = new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency: currencyCode,
    currencyDisplay: display,
  });
  FORMATTERS.set(key, formatter);
  return formatter;
}

/**
 * Formats integer cents using the store's validated ISO 4217 currency code.
 * Falls back to EUR when the configured currency is missing or invalid.
 */
export function formatCents(
  cents: number,
  currencyCode: string | null | undefined,
  display: CurrencyDisplay = 'symbol',
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    return '';
  }

  const currency = normalizeCurrencyCode(currencyCode);

  try {
    return getCurrencyFormatter(currency, display, locale).format(cents / 100);
  } catch {
    return getCurrencyFormatter(DEFAULT_CURRENCY_CODE, display, locale).format(
      cents / 100,
    );
  }
}
