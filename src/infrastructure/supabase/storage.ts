import { randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  CategoryImageUpload,
  MainCategoryImageStorage,
} from '@/application/main-categories/ports/main-category-image-storage';
import type { SubcategoryImageStorage } from '@/application/subcategories/ports/subcategory-image-storage';
import type { ProductImageStorage } from '@/application/products/ports/product-image-storage';
import type { StoreProfileImageStorage } from '@/application/store-profile/ports/store-profile-image-storage';
import type { ValidatedImage } from '@/application/shared/validation';
import { getSupabasePublicEnv } from '@/infrastructure/config/env';
import type { Database } from './database.types';

export const STORAGE_IMAGE_BUCKET = 'flamingstore-images';
export const MAIN_CATEGORY_IMAGE_PREFIX = 'main-categories';
export const SUBCATEGORY_IMAGE_PREFIX = 'subcategories';
export const PRODUCT_IMAGE_PREFIX = 'products';
export const STORE_IMAGE_PREFIX = 'store';
export const STORE_LOGO_FILE_PREFIX = 'logo-';
export const STORE_HERO_IMAGE_FILE_PREFIX = 'hero-';

const SAFE_FILE_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const UUID_FILE_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp)$/i;

interface SafePathOptions {
  readonly fileNamePrefix?: string;
  readonly requireUuidFileName?: boolean;
}

function isSafeImagePath(
  path: string,
  folder: string,
  options: SafePathOptions = {},
): boolean {
  const prefix = `${folder}/`;

  if (!path.startsWith(prefix)) {
    return false;
  }

  const fileName = path.slice(prefix.length);

  if (
    fileName.length === 0 ||
    fileName.includes('/') ||
    fileName.includes('..')
  ) {
    return false;
  }

  if (options.fileNamePrefix) {
    if (!fileName.startsWith(options.fileNamePrefix)) {
      return false;
    }

    if (options.requireUuidFileName) {
      return UUID_FILE_NAME_PATTERN.test(
        fileName.slice(options.fileNamePrefix.length),
      );
    }
  }

  return SAFE_FILE_NAME_PATTERN.test(fileName);
}

/**
 * Builds the public URL for an image stored in the public Supabase Storage
 * bucket. Only the object path is stored in the database.
 */
export function getPublicStorageImageUrl(
  imagePath: string | null | undefined,
): string | null {
  if (!imagePath) {
    return null;
  }

  const { supabaseUrl } = getSupabasePublicEnv();
  const encodedPath = imagePath
    .split('/')
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_IMAGE_BUCKET}/${encodedPath}`;
}

interface SafeStorageErrorDetails {
  readonly name: string | null;
  readonly message: string | null;
  readonly code: string | null;
  readonly status: number | null;
}

function describeStorageError(error: unknown): SafeStorageErrorDetails {
  if (typeof error !== 'object' || error === null) {
    return {
      name: null,
      message: typeof error === 'string' ? error : null,
      code: null,
      status: null,
    };
  }

  const record = error as Record<string, unknown>;
  const text = (value: unknown): string | null =>
    typeof value === 'string' && value.trim().length > 0 ? value : null;
  const numberOrNull = (value: unknown): number | null =>
    typeof value === 'number' && Number.isFinite(value) ? value : null;

  return {
    name: text(record.name),
    message: text(record.message) ?? text(record.error),
    code: text(record.code),
    status: numberOrNull(record.status) ?? numberOrNull(record.statusCode),
  };
}

function logStorageFailure(
  operation: 'upload' | 'remove',
  error: unknown,
): SafeStorageErrorDetails {
  const details = describeStorageError(error);

  console.error(
    `Supabase Storage ${operation} failed`,
    JSON.stringify({
      source: 'supabase-storage',
      operation,
      bucket: STORAGE_IMAGE_BUCKET,
      error: details,
    }),
  );

  return details;
}

function formatStorageFailure(
  operation: 'upload' | 'remove',
  details: SafeStorageErrorDetails,
): string {
  const status =
    details.status !== null ? `status ${details.status}` : 'unknown status';
  const code = details.code ? `, code ${details.code}` : '';
  return `Supabase Storage ${operation} failed (${status}${code})`;
}

async function uploadImageObject(
  supabase: SupabaseClient<Database>,
  folder: string,
  input: ValidatedImage | CategoryImageUpload,
  fileNamePrefix = '',
): Promise<string> {
  // The object path is generated on the server from a random UUID and the
  // extension derived from the validated MIME type.
  const objectPath = `${folder}/${fileNamePrefix}${randomUUID()}.${input.extension}`;
  const { data, error } = await supabase.storage
    .from(STORAGE_IMAGE_BUCKET)
    .upload(objectPath, input.bytes, {
      contentType: input.contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    const details = logStorageFailure('upload', error);
    throw new Error(formatStorageFailure('upload', details));
  }

  return data.path;
}

async function removeImageObject(
  supabase: SupabaseClient<Database>,
  folder: string,
  path: string,
  options: SafePathOptions = {},
): Promise<void> {
  if (!isSafeImagePath(path, folder, options)) {
    const scope = options.fileNamePrefix
      ? `${folder}/${options.fileNamePrefix}*`
      : folder;
    throw new Error(`Refusing to remove an image outside the ${scope} path.`);
  }

  const { error } = await supabase.storage
    .from(STORAGE_IMAGE_BUCKET)
    .remove([path]);

  if (error) {
    const details = logStorageFailure('remove', error);
    throw new Error(formatStorageFailure('remove', details));
  }
}

export class SupabaseMainCategoryImageStorage implements MainCategoryImageStorage {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async uploadMainCategoryImage(input: CategoryImageUpload): Promise<string> {
    return uploadImageObject(this.supabase, MAIN_CATEGORY_IMAGE_PREFIX, input);
  }

  async removeMainCategoryImage(path: string): Promise<void> {
    await removeImageObject(this.supabase, MAIN_CATEGORY_IMAGE_PREFIX, path);
  }
}

export class SupabaseSubcategoryImageStorage implements SubcategoryImageStorage {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async uploadSubcategoryImage(input: ValidatedImage): Promise<string> {
    return uploadImageObject(this.supabase, SUBCATEGORY_IMAGE_PREFIX, input);
  }

  async removeSubcategoryImage(path: string): Promise<void> {
    await removeImageObject(this.supabase, SUBCATEGORY_IMAGE_PREFIX, path);
  }
}

export class SupabaseProductImageStorage implements ProductImageStorage {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async uploadProductImage(input: ValidatedImage): Promise<string> {
    return uploadImageObject(this.supabase, PRODUCT_IMAGE_PREFIX, input);
  }

  async removeProductImage(path: string): Promise<void> {
    await removeImageObject(this.supabase, PRODUCT_IMAGE_PREFIX, path);
  }
}

export class SupabaseStoreProfileImageStorage
  implements StoreProfileImageStorage
{
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async uploadStoreLogo(input: ValidatedImage): Promise<string> {
    return uploadImageObject(
      this.supabase,
      STORE_IMAGE_PREFIX,
      input,
      STORE_LOGO_FILE_PREFIX,
    );
  }

  async removeStoreLogo(path: string): Promise<void> {
    await removeImageObject(this.supabase, STORE_IMAGE_PREFIX, path, {
      fileNamePrefix: STORE_LOGO_FILE_PREFIX,
      requireUuidFileName: true,
    });
  }

  async uploadStoreHeroImage(input: ValidatedImage): Promise<string> {
    return uploadImageObject(
      this.supabase,
      STORE_IMAGE_PREFIX,
      input,
      STORE_HERO_IMAGE_FILE_PREFIX,
    );
  }

  async removeStoreHeroImage(path: string): Promise<void> {
    await removeImageObject(this.supabase, STORE_IMAGE_PREFIX, path, {
      fileNamePrefix: STORE_HERO_IMAGE_FILE_PREFIX,
      requireUuidFileName: true,
    });
  }
}
