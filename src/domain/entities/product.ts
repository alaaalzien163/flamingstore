export interface Product {
  readonly id: string;
  readonly subcategoryId: string;
  readonly name: string;
  /**
   * Canonical decimal string with two decimal places, matching NUMERIC(12,2).
   * Prices are validated and stored without floating-point arithmetic.
   */
  readonly price: string;
  readonly imagePath: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface NewProduct {
  readonly subcategoryId: string;
  readonly name: string;
  readonly price: string;
  readonly imagePath: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface ProductChanges {
  readonly subcategoryId?: string;
  readonly name?: string;
  readonly price?: string;
  readonly imagePath?: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}
