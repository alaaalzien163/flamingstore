import type { ValidatedImage } from '@/application/shared/validation';

/**
 * Storage port for subcategory images. Infrastructure decides the object path
 * under the configured folder and never accepts a client-provided path.
 */
export interface SubcategoryImageStorage {
  uploadSubcategoryImage(input: ValidatedImage): Promise<string>;
  removeSubcategoryImage(path: string): Promise<void>;
}
