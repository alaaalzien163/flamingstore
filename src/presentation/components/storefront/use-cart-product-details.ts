'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CartItem } from '@/domain/entities/cart';
import { getDictionary } from '@/i18n/dictionary';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { loadCartProductsAction } from '@/presentation/actions/cart-actions';
import type {
  CartProductView,
  LoadCartProductsActionResult,
} from '@/presentation/actions/cart-action-state';

const EMPTY_PRODUCTS: readonly CartProductView[] = [];
const EMPTY_PRODUCT_IDS: readonly string[] = [];

interface StoredResult {
  readonly requestKey: string;
  readonly result: LoadCartProductsActionResult;
}

export interface CartProductDetailsState {
  readonly status: 'idle' | 'loading' | 'loaded' | 'error';
  readonly currencyCode: string | null;
  readonly products: readonly CartProductView[];
  readonly unavailableProductIds: readonly string[];
  readonly message: string | null;
  readonly retry: () => void;
}

/**
 * Requests current server-side product details for the product IDs in the
 * client cart. Quantities are intentionally excluded from the request key so
 * changing a quantity does not trigger another product lookup.
 */
export function useCartProductDetails(
  items: readonly CartItem[],
  hydrated: boolean,
  locale: Locale = DEFAULT_LOCALE,
): CartProductDetailsState {
  const fallbackLoadError =
    getDictionary(locale).messages.actions.cart.loadFailed;
  const productIdsKey = useMemo(
    () =>
      items
        .map((item) => item.productId)
        .sort()
        .join(','),
    [items],
  );
  const [attempt, setAttempt] = useState(0);
  const [stored, setStored] = useState<StoredResult | null>(null);
  const requestKey = `${productIdsKey}#${attempt}`;

  useEffect(() => {
    if (!hydrated || productIdsKey.length === 0) {
      return;
    }

    let cancelled = false;
    const productIds = productIdsKey.split(',');

    void loadCartProductsAction(productIds)
      .then((result) => {
        if (!cancelled) {
          setStored({ requestKey, result });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStored({
            requestKey,
            result: { status: 'error', message: fallbackLoadError },
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, productIdsKey, requestKey, fallbackLoadError]);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  if (!hydrated || productIdsKey.length === 0) {
    return {
      status: 'idle',
      currencyCode: null,
      products: EMPTY_PRODUCTS,
      unavailableProductIds: EMPTY_PRODUCT_IDS,
      message: null,
      retry,
    };
  }

  if (!stored || stored.requestKey !== requestKey) {
    return {
      status: 'loading',
      currencyCode: null,
      products: EMPTY_PRODUCTS,
      unavailableProductIds: EMPTY_PRODUCT_IDS,
      message: null,
      retry,
    };
  }

  if (stored.result.status !== 'loaded') {
    return {
      status: 'error',
      currencyCode: null,
      products: EMPTY_PRODUCTS,
      unavailableProductIds: EMPTY_PRODUCT_IDS,
      message: stored.result.message,
      retry,
    };
  }

  return {
    status: 'loaded',
    currencyCode: stored.result.currencyCode,
    products: stored.result.products,
    unavailableProductIds: stored.result.unavailableProductIds,
    message: null,
    retry,
  };
}
