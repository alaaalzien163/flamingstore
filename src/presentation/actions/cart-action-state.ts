export interface CartProductView {
  readonly productId: string;
  readonly name: string;
  readonly imageUrl: string | null;
  /** Current unit price in integer cents, or null when priced on request. */
  readonly unitPriceCents: number | null;
}

export type LoadCartProductsActionResult =
  | {
      readonly status: 'loaded';
      readonly currencyCode: string;
      readonly products: readonly CartProductView[];
      readonly unavailableProductIds: readonly string[];
    }
  | {
      readonly status: 'invalid-input' | 'error';
      readonly message: string;
    };
