import { MAX_SEARCH_LENGTH, isValidUuid } from '@/application/shared/validation';
import type { MainCategory } from '@/domain/entities/main-category';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type {
  SubcategoryRepository,
  SubcategorySortDirection,
  SubcategoryStatusFilter,
} from '@/domain/repositories/subcategory-repository';
import type { SubcategoryListQuery } from './list-query';

export interface SubcategoryWithParent extends Subcategory {
  readonly mainCategoryName: string;
  readonly mainCategoryIsActive: boolean;
}

export interface ListSubcategoriesResult {
  readonly items: SubcategoryWithParent[];
  readonly mainCategories: MainCategory[];
}

export class ListSubcategoriesUseCase {
  constructor(
    private readonly subcategoryRepository: SubcategoryRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
  ) {}

  async execute(
    input?: Partial<SubcategoryListQuery>,
  ): Promise<ListSubcategoriesResult> {
    const search = input?.search?.trim().slice(0, MAX_SEARCH_LENGTH) ?? '';

    const rawMainCategoryId = input?.mainCategoryId?.trim().toLowerCase() ?? '';
    const mainCategoryId = isValidUuid(rawMainCategoryId)
      ? rawMainCategoryId
      : '';

    const status: SubcategoryStatusFilter =
      input?.status === 'active' || input?.status === 'inactive'
        ? input.status
        : 'all';

    const sort: SubcategorySortDirection =
      input?.sort === 'desc' ? 'desc' : 'asc';

    // The parent name and filter options come from the main_categories table
    // via the subcategory's main_category_id relationship.
    const [subcategories, mainCategories] = await Promise.all([
      this.subcategoryRepository.findAll({
        ...(search ? { search } : {}),
        ...(mainCategoryId ? { mainCategoryId } : {}),
        status,
        sort,
      }),
      this.mainCategoryRepository.findAll(),
    ]);

    const parentsById = new Map(
      mainCategories.map((category) => [category.id, category]),
    );

    const items: SubcategoryWithParent[] = subcategories.map((subcategory) => {
      const parent = parentsById.get(subcategory.mainCategoryId);

      return {
        ...subcategory,
        mainCategoryName: parent?.name ?? 'Unknown main category',
        mainCategoryIsActive: parent?.isActive ?? false,
      };
    });

    return { items, mainCategories };
  }
}
