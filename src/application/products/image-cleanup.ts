import { logProductFailure } from './logging';
import type { ProductImageStorage } from './ports/product-image-storage';

export type ProductImageCleanupResult = 'none' | 'removed' | 'failed';

/**
 * Removes a product image from Supabase Storage and reports the outcome.
 * Cleanup failures are logged and returned instead of masking the primary
 * operation.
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
