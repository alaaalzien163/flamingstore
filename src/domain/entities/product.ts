export const MAX_PRODUCT_IMAGE_COUNT = 4;

export interface Product {
  readonly id: string;
  readonly subcategoryId: string;
  readonly name: string;
  readonly description: string | null;
  /**
   * Canonical decimal string with two decimal places, matching NUMERIC(12,2),
   * or null when the product is priced on request. Prices are validated and
   * stored without floating-point arithmetic; null is never treated as zero.
   */
  readonly price: string | null;
  /**
   * Storage path of the product's primary image. Listings, cart, and checkout
   * use this field so they do not need to load the full gallery.
   */
  readonly imagePath: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ProductImage {
  readonly id: string;
  readonly productId: string;
  readonly storagePath: string;
  readonly displayOrder: number;
  readonly isPrimary: boolean;
}

export interface ProductDetails extends Product {
  readonly images: readonly ProductImage[];
}

export interface NewProductImage {
  readonly storagePath: string;
  readonly displayOrder: number;
  readonly isPrimary: boolean;
}

export interface ProductImageWrite extends NewProductImage {
  /** Existing product_images id when this image is retained during an update. */
  readonly id?: string;
}

export interface NewProduct {
  readonly subcategoryId: string;
  readonly name: string;
  readonly description: string | null;
  readonly price: string | null;
  readonly images: readonly NewProductImage[];
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface ProductChanges {
  readonly subcategoryId?: string;
  readonly name?: string;
  /** A null value explicitly clears the stored description to SQL NULL. */
  readonly description?: string | null;
  /** A null value explicitly clears the stored price to SQL NULL. */
  readonly price?: string | null;
  /**
   * Full ordered gallery for the product. The primary image path is mirrored
   * to products.image_path by the repository. Omit to leave images untouched.
   */
  readonly images?: readonly ProductImageWrite[];
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}
