import type { MainCategory } from '@/domain/entities/main-category';
import type { Product } from '@/domain/entities/product';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import {
  getProductListSortSpec,
  normalizeProductListQuery,
  type ProductListQuery,
} from './list-query';

export interface ProductWithHierarchy extends Product {
  readonly subcategoryName: string;
  readonly subcategoryIsActive: boolean;
  readonly mainCategoryId: string;
  readonly mainCategoryName: string;
  readonly mainCategoryIsActive: boolean;
}

export interface ListProductsResult {
  readonly items: ProductWithHierarchy[];
  readonly mainCategories: MainCategory[];
  readonly subcategories: Subcategory[];
}

export class ListProductsUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly subcategoryRepository: SubcategoryRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
  ) {}

  async execute(
    input?: Partial<ProductListQuery>,
  ): Promise<ListProductsResult> {
    const query = normalizeProductListQuery({
      search: input?.search,
      mainCategoryId: input?.mainCategoryId,
      subcategoryId: input?.subcategoryId,
      status: input?.status,
      sort: input?.sort,
    });

    // Three bounded queries total: both catalog tables plus the product list.
    // Parent names and filter options are joined in memory (no N+1 queries).
    const [mainCategories, subcategories] = await Promise.all([
      this.mainCategoryRepository.findAll(),
      this.subcategoryRepository.findAll({ status: 'all', sort: 'asc' }),
    ]);

    // Resolve the main category and subcategory filters against the loaded
    // subcategories; when both are supplied the intersection is used.
    let scopedSubcategoryIds: string[] | undefined;

    if (query.mainCategoryId || query.subcategoryId) {
      scopedSubcategoryIds = subcategories
        .filter(
          (subcategory) =>
            (!query.mainCategoryId ||
              subcategory.mainCategoryId === query.mainCategoryId) &&
            (!query.subcategoryId || subcategory.id === query.subcategoryId),
        )
        .map((subcategory) => subcategory.id);
    }

    const { sortBy, sortDirection } = getProductListSortSpec(query.sort);

    const products =
      scopedSubcategoryIds && scopedSubcategoryIds.length === 0
        ? []
        : await this.productRepository.findAll({
            ...(query.search ? { search: query.search } : {}),
            ...(scopedSubcategoryIds
              ? { subcategoryIds: scopedSubcategoryIds }
              : {}),
            status: query.status,
            sortBy,
            sortDirection,
          });

    const mainCategoriesById = new Map(
      mainCategories.map((category) => [category.id, category]),
    );
    const subcategoriesById = new Map(
      subcategories.map((subcategory) => [subcategory.id, subcategory]),
    );

    const items: ProductWithHierarchy[] = products.map((product) => {
      const subcategory = subcategoriesById.get(product.subcategoryId);
      const mainCategory = subcategory
        ? mainCategoriesById.get(subcategory.mainCategoryId)
        : undefined;

      return {
        ...product,
        subcategoryName: subcategory?.name ?? 'Unknown subcategory',
        subcategoryIsActive: subcategory?.isActive ?? false,
        mainCategoryId: subcategory?.mainCategoryId ?? '',
        mainCategoryName: mainCategory?.name ?? 'Unknown main category',
        mainCategoryIsActive: mainCategory?.isActive ?? false,
      };
    });

    return { items, mainCategories, subcategories };
  }
}
