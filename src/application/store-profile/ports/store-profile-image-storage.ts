import type { ValidatedImage } from '@/application/shared/validation';

/**
 * Storage port for storefront branding images. Logo and hero image paths live
 * under the store folder with asset-specific prefixes so cleanup can only ever
 * remove objects belonging to the requested asset. Infrastructure generates
 * object paths on the server and never accepts client-provided paths.
 */
export interface StoreProfileImageStorage {
  uploadStoreLogo(input: ValidatedImage): Promise<string>;
  removeStoreLogo(path: string): Promise<void>;
  uploadStoreHeroImage(input: ValidatedImage): Promise<string>;
  removeStoreHeroImage(path: string): Promise<void>;
}
