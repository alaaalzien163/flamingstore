import { validateProductIds } from '@/application/cart/cart';
import { resolveActiveProducts } from '@/application/cart/resolve-active-products';
import { parsePriceToCents } from '@/application/order/money';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';

export interface CartProductDetails {
  readonly productId: string;
  readonly name: string;
  readonly imagePath: string | null;
  /** Null when the active product is priced on request (SQL NULL price). */
  readonly unitPriceCents: number | null;
}

export type LoadCartProductsResult =
  | {
      readonly status: 'loaded';
      readonly products: readonly CartProductDetails[];
      readonly unavailableProductIds: readonly string[];
    }
  | { readonly status: 'invalid-input'; readonly message: string };

/**
 * Server-side read operation for the cart: loads current active products for
 * the supplied product IDs. Quantities remain client-side cart state; prices
 * are always read fresh from the database when order validation runs. Active
 * products with a NULL price are returned as price-on-request lines. Products
 * with missing, inactive, or malformed non-null price data are reported as
 * unavailable so the customer can remove them instead of blocking the cart.
 */
export class LoadCartProductsUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly subcategoryRepository: SubcategoryRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
  ) {}

  async execute(
    input: {
      readonly productIds: unknown;
    },
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LoadCartProductsResult> {
    const validatedIds = validateProductIds(input.productIds, locale);

    if (!validatedIds.valid) {
      return { status: 'invalid-input', message: validatedIds.message };
    }

    if (validatedIds.productIds.length === 0) {
      return { status: 'loaded', products: [], unavailableProductIds: [] };
    }

    const lookup = await resolveActiveProducts(
      validatedIds.productIds,
      this.productRepository,
      this.subcategoryRepository,
      this.mainCategoryRepository,
    );
    const unavailableProductIds = [...lookup.unavailableProductIds];
    const products: CartProductDetails[] = [];

    for (const productId of validatedIds.productIds) {
      const product = lookup.availableProducts.get(productId);

      if (!product) {
        continue;
      }

      let unitPriceCents: number | null = null;

      if (product.price !== null) {
        unitPriceCents = parsePriceToCents(product.price);

        if (unitPriceCents === null) {
          unavailableProductIds.push(productId);
          continue;
        }
      }

      products.push({
        productId: product.id.toLowerCase(),
        name: product.name,
        imagePath: product.imagePath,
        unitPriceCents,
      });
    }

    return {
      status: 'loaded',
      products,
      unavailableProductIds,
    };
  }
}
