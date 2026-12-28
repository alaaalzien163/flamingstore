import { logSubcategoryFailure } from './logging';
import type { SubcategoryImageStorage } from './ports/subcategory-image-storage';

export type ImageCleanupResult = 'none' | 'removed' | 'failed';

/**
 * Removes an image from Supabase Storage and reports the outcome. Cleanup
 * failures are logged and returned instead of masking the primary operation.
 */
export async function removeSubcategoryImageIfPresent(
  imageStorage: SubcategoryImageStorage,
  imagePath: string | null,
  failureContext: string,
): Promise<ImageCleanupResult> {
  if (!imagePath) {
    return 'none';
  }

  try {
    await imageStorage.removeSubcategoryImage(imagePath);
    return 'removed';
  } catch (error) {
    logSubcategoryFailure(failureContext, error);
    return 'failed';
  }
}
