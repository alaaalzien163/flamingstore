import { DEFAULT_LOCALE, getIntlLocale, type Locale } from './locales';

export function formatNumber(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(getIntlLocale(locale), options).format(value);
}

export function formatDate(
  value: Date | string | number,
  locale: Locale = DEFAULT_LOCALE,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(getIntlLocale(locale), options).format(date);
}

export function formatList(
  values: readonly string[],
  locale: Locale = DEFAULT_LOCALE,
  options?: Intl.ListFormatOptions,
): string {
  return new Intl.ListFormat(getIntlLocale(locale), {
    style: 'long',
    type: 'conjunction',
    ...options,
  }).format(values);
}

export function interpolate(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}
