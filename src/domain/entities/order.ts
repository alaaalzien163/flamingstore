import type { DeliveryAreaId } from './delivery-area';

export interface CustomerCheckoutInfo {
  readonly fullName: string;
  readonly phoneNumber: string;
  readonly deliveryArea: DeliveryAreaId;
  readonly neighborhood: string;
  readonly address: string | null;
  readonly notes: string | null;
}

export interface ValidatedOrderLine {
  readonly productId: string;
  readonly productName: string;
  readonly quantity: number;
  /**
   * Unit price in integer cents, read from the current database price, or
   * null when the product is priced on request. Null is never treated as zero.
   */
  readonly unitPriceCents: number | null;
  /** Line subtotal in integer cents (unit price × quantity), or null on request. */
  readonly lineSubtotalCents: number | null;
}

export interface ValidatedWhatsAppOrder {
  readonly storeName: string;
  readonly currencyCode: string;
  readonly customer: CustomerCheckoutInfo;
  readonly lines: readonly ValidatedOrderLine[];
  readonly totalQuantity: number;
  /** Sum of priced lines only; quote-on-request lines are never added as zero. */
  readonly totalCents: number;
  readonly message: string;
  readonly whatsappUrl: string;
}
