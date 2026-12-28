import { unstable_rethrow } from 'next/navigation';
import { cache } from 'react';
import type { ActiveProductDetails } from '@/application/storefront/get-active-product';
import {
  normalizeStoreProfile,
  type StorefrontProfile,
} from '@/application/storefront/store-profile';
import type { MainCategory } from '@/domain/entities/main-category';
import type { Product } from '@/domain/entities/product';
import type { Subcategory } from '@/domain/entities/subcategory';
import {
  getGetActiveMainCategoryUseCase,
  getGetActiveProductUseCase,
  getGetActiveSubcategoryUseCase,
  getGetStoreProfileUseCase,
  getListActiveMainCategoriesUseCase,
  getListActiveProductsBySubcategoryUseCase,
  getListActiveSubcategoriesByParentUseCase,
} from '@/infrastructure/container';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';

/**
 * Request-scoped storefront data loaders. React cache() shares each promise
 * between generateMetadata, layouts, pages, and components in the same
 * request, so every page still performs a bounded set of queries.
 */
export const getStorefrontProfile = cache(
  async (): Promise<StorefrontProfile> => {
    try {
      const useCase = await getGetStoreProfileUseCase();
      return await useCase.execute();
    } catch (error) {
      // Let Next.js handle its own redirect, not-found, and dynamic-rendering
      // interrupts; only turn real failures into safe storefront defaults.
      unstable_rethrow(error);

      // The public storefront should still render with safe defaults if the
      // store_profile row cannot be read (missing row already uses defaults).
      // The repository has already logged structured diagnostic fields; keep
      // this fallback log focused and free of credentials or customer data.
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error(`Storefront profile unavailable: ${message}`);
      return normalizeStoreProfile(null);
    }
  },
);

export const getStorefrontMainCategories = cache(
  async (): Promise<MainCategory[]> => {
    const useCase = await getListActiveMainCategoriesUseCase();
    return useCase.execute();
  },
);

export const getStorefrontMainCategory = cache(
  async (id: string): Promise<MainCategory | null> => {
    const useCase = await getGetActiveMainCategoryUseCase();
    return useCase.execute({ id });
  },
);

export const getStorefrontSubcategories = cache(
  async (mainCategoryId: string): Promise<Subcategory[]> => {
    const useCase = await getListActiveSubcategoriesByParentUseCase();
    return useCase.execute({ mainCategoryId });
  },
);

export const getStorefrontSubcategory = cache(
  async (id: string): Promise<Subcategory | null> => {
    const useCase = await getGetActiveSubcategoryUseCase();
    return useCase.execute({ id });
  },
);

export const getStorefrontProducts = cache(
  async (subcategoryId: string): Promise<Product[]> => {
    const useCase = await getListActiveProductsBySubcategoryUseCase();
    return useCase.execute({ subcategoryId });
  },
);

export const getStorefrontProduct = cache(
  async (productId: string): Promise<ActiveProductDetails | null> => {
    const useCase = await getGetActiveProductUseCase();
    return useCase.execute({ id: productId });
  },
);

/**
 * Resolves a stored object path into a public Supabase Storage URL through
 * the existing helper, rejecting empty or unsafe paths before encoding.
 */
export function resolveStorefrontImageUrl(
  imagePath: string | null | undefined,
): string | null {
  const trimmed = imagePath?.trim();

  if (!trimmed || trimmed.includes('\\')) {
    return null;
  }

  const segments = trimmed.split('/').filter((segment) => segment.length > 0);

  if (
    segments.length === 0 ||
    segments.some(
      (segment) =>
        segment === '.' ||
        segment === '..' ||
        segment.includes('?') ||
        segment.includes('#'),
    )
  ) {
    return null;
  }

  return getPublicStorageImageUrl(segments.join('/'));
}
