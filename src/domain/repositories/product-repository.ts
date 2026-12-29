import type {
  NewProduct,
  Product,
  ProductChanges,
  ProductDetails,
  ProductImage,
} from '@/domain/entities/product';

export type ProductStatusFilter = 'all' | 'active' | 'inactive';
export type ProductSortField = 'sort_order' | 'price';
export type ProductSortDirection = 'asc' | 'desc';

export interface ProductListFilters {
  readonly search?: string;
  /**
   * When provided, only products assigned to these subcategory ids match.
   * An empty list must return no products.
   */
  readonly subcategoryIds?: readonly string[];
  readonly status: ProductStatusFilter;
  readonly sortBy: ProductSortField;
  readonly sortDirection: ProductSortDirection;
}

/**
 * Repository port for managing FlamingStore products.
 */
export interface ProductRepository {
  findAll(filters: ProductListFilters): Promise<Product[]>;
  /** Public listing: only active products in a subcategory, by sort_order. */
  findActiveBySubcategoryId(subcategoryId: string): Promise<Product[]>;
  /**
   * Public batch lookup: only active products matching a bounded list of IDs.
   * Explicitly filters is_active so an admin session cannot expose inactive
   * products through storefront and checkout flows.
   */
  findActiveByIds(ids: readonly string[]): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findByIdWithImages(id: string): Promise<ProductDetails | null>;
  findImagesByProductId(productId: string): Promise<ProductImage[]>;
  /** True when any product record still points at this Storage object path. */
  isImagePathReferenced(storagePath: string): Promise<boolean>;
  create(input: NewProduct): Promise<Product>;
  update(id: string, changes: ProductChanges): Promise<Product | null>;
  /** Returns false when no row matched. */
  delete(id: string): Promise<boolean>;
}
