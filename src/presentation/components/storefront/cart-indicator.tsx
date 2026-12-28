'use client';

import Link from 'next/link';
import { formatNumber, interpolate } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { getDictionary } from '@/i18n/dictionary';
import { useCart, useIsHydrated } from './cart-provider';
import { CartIcon } from './storefront-icons';

interface CartIndicatorProps {
  readonly locale?: Locale;
}

export function CartIndicator({ locale = 'ar' }: CartIndicatorProps) {
  const { totalQuantity } = useCart();
  const hydrated = useIsHydrated();
  const t = getDictionary(locale).storefront;
  const formattedCount = formatNumber(totalQuantity, locale);
  const accessibleLabel = hydrated
    ? interpolate(t.header.cartAriaWithCount, { count: formattedCount })
    : t.header.cartAria;

  return (
    <Link
      href="/cart"
      aria-label={accessibleLabel}
      className="sf-button-primary relative rounded-xl px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
    >
      <CartIcon className="size-4 sm:size-[1.05rem]" />
      <span className="hidden sm:inline">{t.header.cart}</span>
      {hydrated && totalQuantity > 0 ? (
        <span
          aria-hidden="true"
          dir="ltr"
          className="absolute -end-1.5 -top-1.5 inline-flex min-w-[1.2rem] items-center justify-center rounded-full border border-sf-accent-light/70 bg-sf-background px-1 text-[0.65rem] font-bold leading-[1.15rem] text-sf-accent-light shadow-[0_4px_10px_rgba(0,0,0,0.4)]"
        >
          {formattedCount}
        </span>
      ) : null}
    </Link>
  );
}
