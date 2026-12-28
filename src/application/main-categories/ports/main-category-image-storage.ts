export type SupportedCategoryImageMimeType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp';

export type CategoryImageExtension = 'jpg' | 'png' | 'webp';

export interface CategoryImageUpload {
  readonly bytes: Uint8Array;
  readonly contentType: SupportedCategoryImageMimeType;
  readonly extension: CategoryImageExtension;
}

/**
 * Storage port for main category images. Infrastructure decides the object
 * path under the configured folder and never accepts a client-provided path.
 */
export interface MainCategoryImageStorage {
  uploadMainCategoryImage(input: CategoryImageUpload): Promise<string>;
  removeMainCategoryImage(path: string): Promise<void>;
}
