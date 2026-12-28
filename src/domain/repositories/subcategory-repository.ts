import type {
  NewSubcategory,
  Subcategory,
  SubcategoryChanges,
} from '@/domain/entities/subcategory';

export type SubcategoryStatusFilter = 'all' | 'active' | 'inactive';
export type SubcategorySortDirection = 'asc' | 'desc';

export interface SubcategoryListFilters {
  readonly search?: string;
  readonly mainCategoryId?: string;
  readonly status: SubcategoryStatusFilter;
  readonly sort: SubcategorySortDirection;
}

/**
 * Repository port for managing FlamingStore subcategories.
 */
export interface SubcategoryRepository {
  findAll(filters: SubcategoryListFilters): Promise<Subcategory[]>;
  /** Public listing: only active subcategories of a parent, by sort_order. */
  findActiveByMainCategoryId(mainCategoryId: string): Promise<Subcategory[]>;
  /**
   * Public batch lookup: only active subcategories matching a bounded list of
   * IDs, filtering is_active explicitly.
   */
  findActiveByIds(ids: readonly string[]): Promise<Subcategory[]>;
  findById(id: string): Promise<Subcategory | null>;
  /** Public lookup: returns null when the row is missing or inactive. */
  findActiveById(id: string): Promise<Subcategory | null>;
  create(input: NewSubcategory): Promise<Subcategory>;
  update(id: string, changes: SubcategoryChanges): Promise<Subcategory | null>;
  /**
   * Returns false when no row matched; throws SubcategoryInUseError on a
   * product foreign-key restriction.
   */
  delete(id: string): Promise<boolean>;
  /** Counts every product linked to the subcategory, including inactive products. */
  countProducts(subcategoryId: string): Promise<number>;
}
