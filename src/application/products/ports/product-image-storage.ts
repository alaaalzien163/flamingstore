import type { ValidatedImage } from '@/application/shared/validation';

/**
 * Storage port for product images. Infrastructure decides the object path
 * under the configured folder and never accepts a client-provided path.
 */
export interface ProductImageStorage {
  uploadProductImage(input: ValidatedImage): Promise<string>;
  removeProductImage(path: string): Promise<void>;
}
