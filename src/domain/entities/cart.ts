/**
 * A cart entry stores only the product reference and desired quantity.
 * Prices, names, and totals are always loaded from the server.
 */
export interface CartItem {
  readonly productId: string;
  readonly quantity: number;
}
