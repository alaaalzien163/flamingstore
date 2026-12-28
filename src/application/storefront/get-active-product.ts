import { isValidUuid } from '@/application/shared/validation';
import type { MainCategory } from '@/domain/entities/main-category';
import type { Product } from '@/domain/entities/product';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';

export interface ActiveProductDetails {
  readonly product: Product;
  readonly subcategory: Subcategory;
  readonly mainCategory: MainCategory;
}

/**
 * Public product details lookup. A product is reachable only while it, its
 * subcategory, and its main category are all active, matching the storefront
 * listing and cart availability rules.
 */
export class GetActiveProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly subcategoryRepository: SubcategoryRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
  ) {}

  async execute(input: {
    readonly id: string;
  }): Promise<ActiveProductDetails | null> {
    const id = input.id.trim().toLowerCase();

    if (!isValidUuid(id)) {
      return null;
    }

    const products = await this.productRepository.findActiveByIds([id]);
    const product = products.find(
      (candidate) => candidate.id.toLowerCase() === id,
    );

    if (!product) {
      return null;
    }

    const subcategory = await this.subcategoryRepository.findActiveById(
      product.subcategoryId,
    );

    if (!subcategory) {
      return null;
    }

    const mainCategory = await this.mainCategoryRepository.findActiveById(
      subcategory.mainCategoryId,
    );

    if (!mainCategory) {
      return null;
    }

    return { product, subcategory, mainCategory };
  }
}
