import { isValidUuid } from '@/application/shared/validation';
import { interpolate } from '@/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import type { CartItem } from '@/domain/entities/cart';

export const MIN_CART_QUANTITY = 1;
export const MAX_CART_QUANTITY = 99;
export const MAX_CART_UNIQUE_ITEMS = 20;

export type CartValidationResult =
  | { readonly valid: true; readonly items: CartItem[] }
  | { readonly valid: false; readonly message: string };

export type ProductIdsValidationResult =
  | { readonly valid: true; readonly productIds: string[] }
  | { readonly valid: false; readonly message: string };

export type AddItemOutcome =
  | 'added'
  | 'incremented'
  | 'limit-reached'
  | 'max-quantity'
  | 'invalid-product';

function normalizeProductId(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const productId = value.trim().toLowerCase();
  return isValidUuid(productId) ? productId : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Normalizes persisted localStorage cart data. Malformed entries are dropped,
 * duplicate product IDs are merged, quantities are limited to 1–99, and the
 * number of unique products is capped at 20. This never stores or trusts
 * prices.
 */
export function normalizeStoredCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const merged: CartItem[] = [];

  for (const entry of raw) {
    if (!isRecord(entry)) {
      continue;
    }

    const productId = normalizeProductId(entry.productId);

    if (!productId) {
      continue;
    }

    const rawQuantity = entry.quantity;

    if (
      typeof rawQuantity !== 'number' ||
      !Number.isFinite(rawQuantity) ||
      rawQuantity < MIN_CART_QUANTITY
    ) {
      continue;
    }

    const quantity = Math.min(
      MAX_CART_QUANTITY,
      Math.max(MIN_CART_QUANTITY, Math.trunc(rawQuantity)),
    );
    const existingIndex = merged.findIndex(
      (item) => item.productId === productId,
    );

    if (existingIndex >= 0) {
      const existing = merged[existingIndex];
      merged[existingIndex] = {
        productId,
        quantity: Math.min(MAX_CART_QUANTITY, existing.quantity + quantity),
      };
      continue;
    }

    if (merged.length >= MAX_CART_UNIQUE_ITEMS) {
      continue;
    }

    merged.push({ productId, quantity });
  }

  return merged;
}

/**
 * Strict validation for cart data submitted to server operations. Unlike
 * localStorage normalization, malformed entries, duplicates, and
 * out-of-range quantities are rejected instead of repaired.
 */
export function validateSubmittedCart(
  raw: unknown,
  options: { readonly allowEmpty?: boolean; readonly locale?: Locale } = {},
): CartValidationResult {
  const messages = getMessages(options.locale ?? DEFAULT_LOCALE);

  if (!Array.isArray(raw)) {
    return { valid: false, message: messages.cart.unreadable };
  }

  if (raw.length === 0) {
    if (options.allowEmpty) {
      return { valid: true, items: [] };
    }

    return { valid: false, message: messages.cart.empty };
  }

  if (raw.length > MAX_CART_UNIQUE_ITEMS) {
    return {
      valid: false,
      message: interpolate(messages.cart.tooManyProducts, {
        max: MAX_CART_UNIQUE_ITEMS,
      }),
    };
  }

  const items: CartItem[] = [];
  const seenProductIds = new Set<string>();

  for (const entry of raw) {
    if (!isRecord(entry)) {
      return { valid: false, message: messages.cart.invalidItem };
    }

    const productId = normalizeProductId(entry.productId);

    if (!productId) {
      return { valid: false, message: messages.cart.invalidProductReference };
    }

    if (seenProductIds.has(productId)) {
      return { valid: false, message: messages.cart.duplicateProducts };
    }

    const quantity = entry.quantity;

    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < MIN_CART_QUANTITY ||
      quantity > MAX_CART_QUANTITY
    ) {
      return {
        valid: false,
        message: interpolate(messages.cart.quantityRange, {
          min: MIN_CART_QUANTITY,
          max: MAX_CART_QUANTITY,
        }),
      };
    }

    seenProductIds.add(productId);
    items.push({ productId, quantity });
  }

  return { valid: true, items };
}

/**
 * Validates a capped list of product IDs used for server-side cart product
 * lookups. Duplicate or malformed IDs are rejected.
 */
export function validateProductIds(
  raw: unknown,
  locale: Locale = DEFAULT_LOCALE,
): ProductIdsValidationResult {
  const messages = getMessages(locale);

  if (!Array.isArray(raw)) {
    return { valid: false, message: messages.cart.productListUnreadable };
  }

  if (raw.length > MAX_CART_UNIQUE_ITEMS) {
    return {
      valid: false,
      message: interpolate(messages.cart.productListTooMany, {
        max: MAX_CART_UNIQUE_ITEMS,
      }),
    };
  }

  const productIds: string[] = [];
  const seenProductIds = new Set<string>();

  for (const entry of raw) {
    const productId = normalizeProductId(entry);

    if (!productId) {
      return { valid: false, message: messages.cart.productListInvalidReference };
    }

    if (seenProductIds.has(productId)) {
      return { valid: false, message: messages.cart.productListDuplicate };
    }

    seenProductIds.add(productId);
    productIds.push(productId);
  }

  return { valid: true, productIds };
}

export interface AddItemResult {
  readonly items: CartItem[];
  readonly outcome: AddItemOutcome;
}

/**
 * Adds a product to the cart or increments its quantity, respecting the
 * 1–99 quantity range and 20 unique product limit.
 */
export function addItemToCart(
  items: readonly CartItem[],
  rawProductId: string,
  rawQuantity = 1,
): AddItemResult {
  const productId = normalizeProductId(rawProductId);

  if (!productId) {
    return { items: [...items], outcome: 'invalid-product' };
  }

  const quantityToAdd = Number.isInteger(rawQuantity)
    ? Math.max(MIN_CART_QUANTITY, Math.min(MAX_CART_QUANTITY, rawQuantity))
    : MIN_CART_QUANTITY;
  const existing = items.find((item) => item.productId === productId);

  if (existing) {
    const nextQuantity = Math.min(
      MAX_CART_QUANTITY,
      existing.quantity + quantityToAdd,
    );

    if (nextQuantity === existing.quantity) {
      return { items: [...items], outcome: 'max-quantity' };
    }

    return {
      items: items.map((item) =>
        item.productId === productId
          ? { productId, quantity: nextQuantity }
          : item,
      ),
      outcome: 'incremented',
    };
  }

  if (items.length >= MAX_CART_UNIQUE_ITEMS) {
    return { items: [...items], outcome: 'limit-reached' };
  }

  return {
    items: [...items, { productId, quantity: quantityToAdd }],
    outcome: 'added',
  };
}

/**
 * Sets an existing cart item's quantity to an integer within 1–99. Invalid
 * input leaves the cart unchanged.
 */
export function setCartItemQuantity(
  items: readonly CartItem[],
  rawProductId: string,
  quantity: number,
): CartItem[] {
  const productId = normalizeProductId(rawProductId);

  if (
    !productId ||
    !Number.isInteger(quantity) ||
    quantity < MIN_CART_QUANTITY ||
    quantity > MAX_CART_QUANTITY ||
    !items.some((item) => item.productId === productId)
  ) {
    return [...items];
  }

  return items.map((item) =>
    item.productId === productId ? { productId, quantity } : item,
  );
}

export function removeCartItem(
  items: readonly CartItem[],
  rawProductId: string,
): CartItem[] {
  const productId = normalizeProductId(rawProductId);

  if (!productId) {
    return [...items];
  }

  return items.filter((item) => item.productId !== productId);
}

export function getTotalCartQuantity(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}
