import type { MainCategory } from '@/domain/entities/main-category';
import type { Product } from '@/domain/entities/product';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';

export interface ActiveProductLookup {
  /** Active products whose subcategory and main category are also active. */
  readonly availableProducts: ReadonlyMap<string, Product>;
  /** Requested IDs that are missing or have an inactive ancestor. */
  readonly unavailableProductIds: readonly string[];
}

/**
 * Loads active product details for a bounded set of product IDs using at most
 * three batch queries (products, subcategories, main categories). Every query
 * explicitly filters is_active = true, independent of the caller's RLS
 * session, so admin-session visitors cannot order inactive catalog items.
 */
export async function resolveActiveProducts(
  productIds: readonly string[],
  productRepository: ProductRepository,
  subcategoryRepository: SubcategoryRepository,
  mainCategoryRepository: MainCategoryRepository,
): Promise<ActiveProductLookup> {
  if (productIds.length === 0) {
    return { availableProducts: new Map(), unavailableProductIds: [] };
  }

  const products = await productRepository.findActiveByIds(productIds);
  const subcategoryIds = [
    ...new Set(products.map((product) => product.subcategoryId.toLowerCase())),
  ];
  const subcategories = await subcategoryRepository.findActiveByIds(subcategoryIds);
  const mainCategoryIds = [
    ...new Set(
      subcategories.map((subcategory) => subcategory.mainCategoryId.toLowerCase()),
    ),
  ];
  const mainCategories = await mainCategoryRepository.findActiveByIds(
    mainCategoryIds,
  );

  const subcategoryById = new Map<string, Subcategory>(
    subcategories.map((subcategory) => [subcategory.id.toLowerCase(), subcategory]),
  );
  const mainCategoryById = new Map<string, MainCategory>(
    mainCategories.map((category) => [category.id.toLowerCase(), category]),
  );
  const availableProducts = new Map<string, Product>();
  const unavailableProductIds: string[] = [];

  for (const productId of productIds) {
    const normalizedId = productId.toLowerCase();
    const product = products.find(
      (candidate) => candidate.id.toLowerCase() === normalizedId,
    );

    if (!product) {
      unavailableProductIds.push(normalizedId);
      continue;
    }

    const subcategory = subcategoryById.get(product.subcategoryId.toLowerCase());
    const mainCategory = subcategory
      ? mainCategoryById.get(subcategory.mainCategoryId.toLowerCase())
      : undefined;

    if (!subcategory || !mainCategory) {
      unavailableProductIds.push(normalizedId);
      continue;
    }

    availableProducts.set(normalizedId, product);
  }

  return { availableProducts, unavailableProductIds };
}
