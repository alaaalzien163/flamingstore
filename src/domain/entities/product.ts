export interface Product {
  readonly id: string;
  readonly subcategoryId: string;
  readonly name: string;
  /**
   * Canonical decimal string with two decimal places, matching NUMERIC(12,2),
   * or null when the product is priced on request. Prices are validated and
   * stored without floating-point arithmetic; null is never treated as zero.
   */
  readonly price: string | null;
  readonly imagePath: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface NewProduct {
  readonly subcategoryId: string;
  readonly name: string;
  readonly price: string | null;
  readonly imagePath: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface ProductChanges {
  readonly subcategoryId?: string;
  readonly name?: string;
  /** A null value explicitly clears the stored price to SQL NULL. */
  readonly price?: string | null;
  readonly imagePath?: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}
