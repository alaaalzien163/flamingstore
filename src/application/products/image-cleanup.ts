import type { Product, ProductImage } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import { logProductFailure } from './logging';
import type { ProductImageStorage } from './ports/product-image-storage';

export type ProductImageCleanupResult = 'none' | 'removed' | 'failed';

export function combineProductImageCleanup(
  results: readonly ProductImageCleanupResult[],
): ProductImageCleanupResult {
  if (results.includes('failed')) {
    return 'failed';
  }

  if (results.includes('removed')) {
    return 'removed';
  }

  return 'none';
}

/**
 * Removes a newly uploaded product image from Supabase Storage and reports the
 * outcome. Used only for files that were never committed to the database.
 */
export async function removeProductImageIfPresent(
  imageStorage: ProductImageStorage,
  imagePath: string | null,
  failureContext: string,
): Promise<ProductImageCleanupResult> {
  if (!imagePath) {
    return 'none';
  }

  try {
    await imageStorage.removeProductImage(imagePath);
    return 'removed';
  } catch (error) {
    logProductFailure(failureContext, error);
    return 'failed';
  }
}

export async function removeProductImagesIfPresent(
  imageStorage: ProductImageStorage,
  imagePaths: readonly string[],
  failureContext: string,
): Promise<ProductImageCleanupResult> {
  const uniquePaths = [...new Set(imagePaths.filter(Boolean))];

  if (uniquePaths.length === 0) {
    return 'none';
  }

  const results: ProductImageCleanupResult[] = [];

  for (const path of uniquePaths) {
    results.push(
      await removeProductImageIfPresent(imageStorage, path, failureContext),
    );
  }

  return combineProductImageCleanup(results);
}

/**
 * Deletes a product image only after checking that no product or gallery row
 * still references its Storage path. Reference-check failures are treated as a
 * cleanup failure so the object is kept rather than deleted unsafely.
 */
export async function removeUnreferencedProductImage(
  repository: ProductRepository,
  imageStorage: ProductImageStorage,
  imagePath: string | null,
  failureContext: string,
): Promise<ProductImageCleanupResult> {
  if (!imagePath) {
    return 'none';
  }

  let referenced: boolean;

  try {
    referenced = await repository.isImagePathReferenced(imagePath);
  } catch (error) {
    logProductFailure(`${failureContext} (reference check failed)`, error);
    return 'failed';
  }

  if (referenced) {
    return 'none';
  }

  return removeProductImageIfPresent(imageStorage, imagePath, failureContext);
}

export async function removeUnreferencedProductImages(
  repository: ProductRepository,
  imageStorage: ProductImageStorage,
  imagePaths: readonly string[],
  failureContext: string,
): Promise<ProductImageCleanupResult> {
  const uniquePaths = [...new Set(imagePaths.filter(Boolean))];

  if (uniquePaths.length === 0) {
    return 'none';
  }

  const results: ProductImageCleanupResult[] = [];

  for (const path of uniquePaths) {
    results.push(
      await removeUnreferencedProductImage(
        repository,
        imageStorage,
        path,
        failureContext,
      ),
    );
  }

  return combineProductImageCleanup(results);
}

/**
 * Legacy product images stored only in products.image_path are exposed as a
 * synthetic primary gallery item until the migration has populated the table.
 */
export function getEffectiveProductImages(
  product: Product,
  images: readonly ProductImage[],
): readonly ProductImage[] {
  if (images.length > 0) {
    return images;
  }

  if (!product.imagePath) {
    return [];
  }

  return [
    {
      id: `legacy-${product.id}`,
      productId: product.id,
      storagePath: product.imagePath,
      displayOrder: 0,
      isPrimary: true,
    },
  ];
}
