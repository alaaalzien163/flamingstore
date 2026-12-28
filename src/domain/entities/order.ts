export interface CustomerCheckoutInfo {
  readonly fullName: string;
  readonly phoneNumber: string;
  readonly city: string;
  readonly address: string | null;
  readonly notes: string | null;
}

export interface ValidatedOrderLine {
  readonly productId: string;
  readonly productName: string;
  readonly quantity: number;
  /** Unit price in integer cents, read from the current database price. */
  readonly unitPriceCents: number;
  /** Line subtotal in integer cents (unit price × quantity). */
  readonly lineSubtotalCents: number;
}

export interface ValidatedWhatsAppOrder {
  readonly storeName: string;
  readonly currencyCode: string;
  readonly customer: CustomerCheckoutInfo;
  readonly lines: readonly ValidatedOrderLine[];
  readonly totalQuantity: number;
  readonly totalCents: number;
  readonly message: string;
  readonly whatsappUrl: string;
}
