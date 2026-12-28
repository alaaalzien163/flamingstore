'use server';

import { validateProductIds } from '@/application/cart/cart';
import { DEFAULT_CURRENCY_CODE } from '@/application/storefront/store-profile';
import { getLoadCartProductsUseCase } from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import {
  getStorefrontProfile,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';
import { getMessages } from '@/i18n/messages';
import type { LoadCartProductsActionResult } from './cart-action-state';

/**
 * Loads current active product details for a bounded list of product IDs from
 * the cart stored in the browser. Only IDs are sent by the client; names,
 * prices, images, and availability come from the server.
 */
export async function loadCartProductsAction(
  productIds: string[],
): Promise<LoadCartProductsActionResult> {
  const locale = await getLocale();
  const messages = getMessages(locale).actions;
  const validated = validateProductIds(productIds, locale);

  if (!validated.valid) {
    return { status: 'invalid-input', message: validated.message };
  }

  if (validated.productIds.length === 0) {
    return {
      status: 'loaded',
      currencyCode: DEFAULT_CURRENCY_CODE,
      products: [],
      unavailableProductIds: [],
    };
  }

  try {
    const [useCase, profile] = await Promise.all([
      getLoadCartProductsUseCase(),
      getStorefrontProfile(),
    ]);
    const result = await useCase.execute(
      {
        productIds: validated.productIds,
      },
      locale,
    );

    if (result.status === 'invalid-input') {
      return { status: 'invalid-input', message: result.message };
    }

    return {
      status: 'loaded',
      currencyCode: profile.currencyCode,
      products: result.products.map((product) => ({
        productId: product.productId,
        name: product.name,
        imageUrl: resolveStorefrontImageUrl(product.imagePath),
        unitPriceCents: product.unitPriceCents,
      })),
      unavailableProductIds: result.unavailableProductIds,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Load cart products action failed: ${message}`);
    return { status: 'error', message: messages.cart.loadFailed };
  }
}
