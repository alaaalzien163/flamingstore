import type {
  MainCategory,
  MainCategoryChanges,
  NewMainCategory,
} from '@/domain/entities/main-category';

/**
 * Repository port for managing FlamingStore main categories.
 */
export interface MainCategoryRepository {
  findAll(search?: string): Promise<MainCategory[]>;
  /** Public storefront listing: only active categories, ordered by sort_order. */
  findAllActive(): Promise<MainCategory[]>;
  findById(id: string): Promise<MainCategory | null>;
  /** Public storefront lookup: returns null when the row is missing or inactive. */
  findActiveById(id: string): Promise<MainCategory | null>;
  /**
   * Public batch lookup: only active main categories matching a bounded list
   * of IDs, filtering is_active explicitly.
   */
  findActiveByIds(ids: readonly string[]): Promise<MainCategory[]>;
  create(input: NewMainCategory): Promise<MainCategory>;
  update(id: string, changes: MainCategoryChanges): Promise<MainCategory | null>;
  /** Returns false when no row matched; throws MainCategoryInUseError on FK restrict. */
  delete(id: string): Promise<boolean>;
  countSubcategories(mainCategoryId: string): Promise<number>;
}
