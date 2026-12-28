import { addCents, multiplyCentsByQuantity } from '@/application/order/money';
import type { CartItem } from '@/domain/entities/cart';

export interface PricedCartProduct {
  readonly productId: string;
  readonly unitPriceCents: number;
}

export interface AvailableCartLine {
  readonly kind: 'available';
  readonly productId: string;
  readonly quantity: number;
  readonly unitPriceCents: number;
  /** Null when the line exceeds the supported NUMERIC(12,2) range. */
  readonly lineSubtotalCents: number | null;
}

export interface UnavailableCartLine {
  readonly kind: 'unavailable';
  readonly productId: string;
  readonly quantity: number;
}

export type CartLine = AvailableCartLine | UnavailableCartLine;

export interface CartTotals {
  readonly lines: readonly CartLine[];
  readonly availableItemCount: number;
  readonly unavailableItemCount: number;
  readonly subtotalCents: number;
  readonly hasPricingError: boolean;
}

/**
 * Combines client-side cart quantities with server-loaded product prices using
 * integer-cent arithmetic. Missing or explicitly unavailable products are
 * separated so they can be marked unavailable and excluded from checkout.
 */
export function summarizeCart(
  items: readonly CartItem[],
  products: readonly PricedCartProduct[],
  unavailableProductIds: readonly string[],
): CartTotals {
  const productById = new Map(
    products.map((product) => [product.productId, product]),
  );
  const unavailableIds = new Set(unavailableProductIds);
  const lines: CartLine[] = [];
  let availableItemCount = 0;
  let unavailableItemCount = 0;
  let subtotalCents = 0;
  let hasPricingError = false;

  for (const item of items) {
    const product = productById.get(item.productId);

    if (!product || unavailableIds.has(item.productId)) {
      lines.push({
        kind: 'unavailable',
        productId: item.productId,
        quantity: item.quantity,
      });
      unavailableItemCount += item.quantity;
      continue;
    }

    const lineSubtotalCents = multiplyCentsByQuantity(
      product.unitPriceCents,
      item.quantity,
    );

    if (lineSubtotalCents === null) {
      hasPricingError = true;
    } else {
      const nextSubtotal = addCents(subtotalCents, lineSubtotalCents);

      if (nextSubtotal === null) {
        hasPricingError = true;
      } else {
        subtotalCents = nextSubtotal;
      }
    }

    availableItemCount += item.quantity;
    lines.push({
      kind: 'available',
      productId: item.productId,
      quantity: item.quantity,
      unitPriceCents: product.unitPriceCents,
      lineSubtotalCents,
    });
  }

  return {
    lines,
    availableItemCount,
    unavailableItemCount,
    subtotalCents,
    hasPricingError,
  };
}
