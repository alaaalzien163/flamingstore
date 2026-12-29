import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  NewProduct,
  Product,
  ProductChanges,
  ProductDetails,
  ProductImage,
  ProductImageWrite,
} from '@/domain/entities/product';
import {
  ProductNameConflictError,
  ProductSubcategoryNotFoundError,
} from '@/domain/errors/product-errors';
import type {
  ProductListFilters,
  ProductRepository,
} from '@/domain/repositories/product-repository';
import type { Database } from './database.types';
import { escapeLikePattern } from './like-pattern';
import { createSupabaseQueryError } from './query-error';

type ProductRow = Database['public']['Tables']['products']['Row'];
type ProductUpdate = Database['public']['Tables']['products']['Update'];
type ProductImageRow = Database['public']['Tables']['product_images']['Row'];

/**
 * Converts a price returned by PostgREST into the canonical two-decimal
 * string used by the domain. The database column is NUMERIC(12,2), so the
 * value never needs exponent notation; formatting stays string-based.
 */
function toCanonicalPrice(value: number | string | null): string | null {
  if (value === null) {
    return null;
  }

  const raw = typeof value === 'number' ? String(value) : value.trim();
  const match = /^(\d+)(?:\.(\d+))?$/.exec(raw);

  if (!match) {
    return raw;
  }

  const fractionPart = (match[2] ?? '').padEnd(2, '0').slice(0, 2);
  return `${match[1]}.${fractionPart}`;
}

function toDatabasePrice(canonicalPrice: string | null): number | null {
  if (canonicalPrice === null) {
    return null;
  }

  // Validation and normalization happen on decimal strings. The typed
  // Supabase client expects a JSON number for numeric(12,2); converting the
  // canonical string here avoids performing floating-point arithmetic.
  return Number(canonicalPrice);
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    subcategoryId: row.subcategory_id,
    name: row.name,
    description: row.description,
    price: toCanonicalPrice(row.price),
    imagePath: row.image_path,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapProductImage(row: ProductImageRow): ProductImage {
  return {
    id: row.id,
    productId: row.product_id,
    storagePath: row.storage_path,
    displayOrder: row.display_order,
    isPrimary: row.is_primary,
  };
}

function getPrimaryImageWrite(
  images: readonly ProductImageWrite[],
): ProductImageWrite | null {
  return images.find((image) => image.isPrimary) ?? images[0] ?? null;
}

const REPOSITORY = 'SupabaseProductRepository';

function mapWriteError(
  error: { readonly code?: string },
  operation: string,
  query: string,
  message: string,
  status?: number,
): Error {
  if (error.code === '23505') {
    return new ProductNameConflictError();
  }

  if (error.code === '23503') {
    return new ProductSubcategoryNotFoundError();
  }

  return createSupabaseQueryError(
    {
      repository: REPOSITORY,
      operation,
      table: 'products',
      query,
      message,
    },
    error,
    status,
  );
}

function mapImageQueryError(
  error: unknown,
  operation: string,
  query: string,
  message: string,
  status?: number,
): Error {
  return createSupabaseQueryError(
    {
      repository: REPOSITORY,
      operation,
      table: 'product_images',
      query,
      message,
    },
    error,
    status,
  );
}

let missingProductImagesTableWarned = false;

/**
 * Detects the schema-cache error returned when the product_images migration
 * has not been applied yet. Reads then fall back to the legacy single-image
 * products.image_path column so the app stays usable until migrations run.
 */
function isMissingProductImagesTable(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const record = error as { readonly code?: unknown; readonly message?: unknown };
  const code = typeof record.code === 'string' ? record.code : '';
  const message = typeof record.message === 'string' ? record.message : '';

  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    message.includes("Could not find the table 'public.product_images'") ||
    message.includes('relation "public.product_images" does not exist')
  );
}

function warnMissingProductImagesTable(): void {
  if (missingProductImagesTableWarned) {
    return;
  }

  missingProductImagesTableWarned = true;
  console.warn(
    'SupabaseProductRepository: public.product_images is not available; falling back to products.image_path. Apply supabase/migrations/20261229000000_add_product_images.sql to enable multi-image galleries.',
  );
}

function createMissingProductImagesTableError(): Error {
  return new Error(
    'Multiple product images require the public.product_images table. Apply supabase/migrations/20261229000000_add_product_images.sql to enable multi-image galleries.',
  );
}

export class SupabaseProductRepository implements ProductRepository {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async findAll(filters: ProductListFilters): Promise<Product[]> {
    if (filters.subcategoryIds && filters.subcategoryIds.length === 0) {
      return [];
    }

    const ascending = filters.sortDirection === 'asc';
    let query = this.supabase
      .from('products')
      .select('*')
      .order(filters.sortBy, { ascending })
      .order('name', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });

    const trimmedSearch = filters.search?.trim();

    if (trimmedSearch) {
      query = query.ilike('name', `%${escapeLikePattern(trimmedSearch)}%`);
    }

    if (filters.subcategoryIds) {
      query = query.in('subcategory_id', [...filters.subcategoryIds]);
    }

    if (filters.status === 'active') {
      query = query.eq('is_active', true);
    } else if (filters.status === 'inactive') {
      query = query.eq('is_active', false);
    }

    const { data, error, status } = await query;

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findAll',
          table: 'products',
          query:
            'select * from products with optional escaped name, subcategory, status filters ordered by requested column, name, created_at, id',
          message: 'Product list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapProduct);
  }

  async findActiveBySubcategoryId(subcategoryId: string): Promise<Product[]> {
    // Public storefront query: only active products for the requested
    // subcategory, ordered by sort_order. is_active is filtered explicitly
    // rather than relying on RLS.
    const { data, error, status } = await this.supabase
      .from('products')
      .select('*')
      .eq('subcategory_id', subcategoryId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveBySubcategoryId',
          table: 'products',
          query:
            'select * from products where subcategory_id = $1 and is_active = true ordered by sort_order, name, id',
          message: 'Active product list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapProduct);
  }

  async findActiveByIds(ids: readonly string[]): Promise<Product[]> {
    const uniqueIds = [...new Set(ids)];

    if (uniqueIds.length === 0) {
      return [];
    }

    // Public batch query: explicit is_active filter independent of RLS so
    // cart and checkout flows never show inactive products to any session.
    const { data, error, status } = await this.supabase
      .from('products')
      .select('*')
      .in('id', uniqueIds)
      .eq('is_active', true)
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveByIds',
          table: 'products',
          query:
            'select * from products where id in (...) and is_active = true ordered by id',
          message: 'Active product batch lookup failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapProduct);
  }

  async findById(id: string): Promise<Product | null> {
    const { data, error, status } = await this.supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findById',
          table: 'products',
          query: 'select * from products where id = $1',
          message: 'Product lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapProduct(data) : null;
  }

  async findByIdWithImages(id: string): Promise<ProductDetails | null> {
    const [productResult, imagesResult] = await Promise.all([
      this.supabase.from('products').select('*').eq('id', id).maybeSingle(),
      this.supabase
        .from('product_images')
        .select('*')
        .eq('product_id', id)
        .order('display_order', { ascending: true })
        .order('id', { ascending: true }),
    ]);

    if (productResult.error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findByIdWithImages',
          table: 'products',
          query: 'select * from products where id = $1',
          message: 'Product details lookup failed',
        },
        productResult.error,
        productResult.status,
      );
    }

    if (!productResult.data) {
      return null;
    }

    let images: ProductImage[] = [];

    if (imagesResult.error) {
      if (isMissingProductImagesTable(imagesResult.error)) {
        warnMissingProductImagesTable();
      } else {
        throw mapImageQueryError(
          imagesResult.error,
          'findByIdWithImages',
          'select * from product_images where product_id = $1 ordered by display_order, id',
          'Product images lookup failed',
          imagesResult.status,
        );
      }
    } else {
      images = (imagesResult.data ?? []).map(mapProductImage);
    }

    return {
      ...mapProduct(productResult.data),
      images,
    };
  }

  async findImagesByProductId(productId: string): Promise<ProductImage[]> {
    const { data, error, status } = await this.supabase
      .from('product_images')
      .select('*')
      .eq('product_id', productId)
      .order('display_order', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      if (isMissingProductImagesTable(error)) {
        warnMissingProductImagesTable();
        return [];
      }

      throw mapImageQueryError(
        error,
        'findImagesByProductId',
        'select * from product_images where product_id = $1 ordered by display_order, id',
        'Product images lookup failed',
        status,
      );
    }

    return (data ?? []).map(mapProductImage);
  }

  async isImagePathReferenced(storagePath: string): Promise<boolean> {
    const [productReference, imageReference] = await Promise.all([
      this.supabase
        .from('products')
        .select('id')
        .eq('image_path', storagePath)
        .limit(1),
      this.supabase
        .from('product_images')
        .select('id')
        .eq('storage_path', storagePath)
        .limit(1),
    ]);

    if (productReference.error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'isImagePathReferenced',
          table: 'products',
          query: 'select id from products where image_path = $1 limit 1',
          message: 'Product image reference check failed',
        },
        productReference.error,
        productReference.status,
      );
    }

    let imageReferenced = false;

    if (imageReference.error) {
      if (isMissingProductImagesTable(imageReference.error)) {
        warnMissingProductImagesTable();
      } else {
        throw mapImageQueryError(
          imageReference.error,
          'isImagePathReferenced',
          'select id from product_images where storage_path = $1 limit 1',
          'Product image reference check failed',
          imageReference.status,
        );
      }
    } else {
      imageReferenced = (imageReference.data?.length ?? 0) > 0;
    }

    return (
      (productReference.data?.length ?? 0) > 0 || imageReferenced
    );
  }

  async create(input: NewProduct): Promise<Product> {
    const primaryImage = getPrimaryImageWrite(input.images);
    const { data, error, status } = await this.supabase
      .from('products')
      .insert({
        subcategory_id: input.subcategoryId,
        name: input.name,
        description: input.description,
        price: toDatabasePrice(input.price),
        image_path: primaryImage?.storagePath ?? null,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      })
      .select('*')
      .single();

    if (error) {
      throw mapWriteError(
        error,
        'create',
        'insert into products returning *',
        'Product insert failed',
        status,
      );
    }

    if (input.images.length > 0) {
      const { error: imagesError, status: imagesStatus } = await this.supabase
        .from('product_images')
        .insert(
          input.images.map((image) => ({
            product_id: data.id,
            storage_path: image.storagePath,
            display_order: image.displayOrder,
            is_primary: image.isPrimary,
          })),
        );

      if (imagesError) {
        const tableMissing = isMissingProductImagesTable(imagesError);

        // A single image can still live in the legacy products.image_path
        // column until the gallery migration is applied.
        if (tableMissing && input.images.length === 1) {
          warnMissingProductImagesTable();
          return mapProduct(data);
        }

        // The product row was created in this same request; remove it so the
        // failed gallery does not leave a product pointing at uploaded files.
        try {
          const { error: rollbackError } = await this.supabase
            .from('products')
            .delete()
            .eq('id', data.id);

          if (rollbackError) {
            console.error(
              'SupabaseProductRepository.create rollback failed while deleting product row',
              rollbackError.code ?? 'unknown code',
            );
          }
        } catch (rollbackError) {
          console.error(
            'SupabaseProductRepository.create rollback threw while deleting product row',
            rollbackError instanceof Error ? rollbackError.message : 'unknown error',
          );
        }

        if (tableMissing) {
          warnMissingProductImagesTable();
          throw createMissingProductImagesTableError();
        }

        throw mapImageQueryError(
          imagesError,
          'create',
          'insert into product_images (product_id, storage_path, display_order, is_primary)',
          'Product images insert failed',
          imagesStatus,
        );
      }
    }

    return mapProduct(data);
  }

  async update(id: string, changes: ProductChanges): Promise<Product | null> {
    const {
      data: previousProduct,
      error: previousProductError,
      status: previousProductStatus,
    } = await this.supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (previousProductError) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'update',
          table: 'products',
          query: 'select * from products where id = $1',
          message: 'Product lookup before update failed',
        },
        previousProductError,
        previousProductStatus,
      );
    }

    if (!previousProduct) {
      return null;
    }

    const update: ProductUpdate = {};

    if (changes.subcategoryId !== undefined) {
      update.subcategory_id = changes.subcategoryId;
    }

    if (changes.name !== undefined) {
      update.name = changes.name;
    }

    if (changes.description !== undefined) {
      update.description = changes.description;
    }

    if (changes.price !== undefined) {
      update.price = toDatabasePrice(changes.price);
    }

    if (changes.sortOrder !== undefined) {
      update.sort_order = changes.sortOrder;
    }

    if (changes.isActive !== undefined) {
      update.is_active = changes.isActive;
    }

    let desiredImages: readonly ProductImageWrite[] | undefined;
    let previousImages: ProductImageRow[] = [];
    let skipGallerySync = false;

    if (changes.images !== undefined) {
      desiredImages = changes.images;
      const primaryImage = getPrimaryImageWrite(desiredImages);
      update.image_path = primaryImage?.storagePath ?? null;

      const { data: imageRows, error: imagesError, status: imagesStatus } =
        await this.supabase
          .from('product_images')
          .select('*')
          .eq('product_id', id)
          .order('display_order', { ascending: true })
          .order('id', { ascending: true });

      if (imagesError) {
        if (isMissingProductImagesTable(imagesError)) {
          if (desiredImages.length > 1) {
            warnMissingProductImagesTable();
            throw createMissingProductImagesTableError();
          }

          warnMissingProductImagesTable();
          skipGallerySync = true;
        } else {
          throw mapImageQueryError(
            imagesError,
            'update',
            'select * from product_images where product_id = $1',
            'Product images lookup before update failed',
            imagesStatus,
          );
        }
      } else {
        previousImages = imageRows ?? [];
      }
    }

    if (Object.keys(update).length === 0) {
      return mapProduct(previousProduct);
    }

    const { data, error, status } = await this.supabase
      .from('products')
      .update(update)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw mapWriteError(
        error,
        'update',
        'update products set ... where id = $1 returning *',
        'Product update failed',
        status,
      );
    }

    if (!data) {
      return null;
    }

    if (desiredImages !== undefined && !skipGallerySync) {
      try {
        await this.syncProductImages(id, desiredImages, previousImages);
      } catch (galleryError) {
        await this.restoreProductRow(id, previousProduct);
        await this.restoreProductImages(id, previousImages);
        throw galleryError;
      }
    }

    return mapProduct(data);
  }

  async delete(id: string): Promise<boolean> {
    const { data, error, status } = await this.supabase
      .from('products')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'delete',
          table: 'products',
          query: 'delete from products where id = $1 returning id',
          message: 'Product delete failed',
        },
        error,
        status,
      );
    }

    return data !== null;
  }

  /**
   * Synchronizes the normalized gallery rows with the requested full owner
   * layout. Existing row ids are retained, removed rows are deleted, and new
   * storage paths are inserted. The primary flag is cleared before being set
   * so the partial unique primary index is never violated mid-update.
   */
  private async syncProductImages(
    productId: string,
    desiredImages: readonly ProductImageWrite[],
    previousImages: readonly ProductImageRow[],
  ): Promise<void> {
    const existingIds = new Set(previousImages.map((image) => image.id));
    const retainedIds = new Set<string>();

    for (const image of desiredImages) {
      if (image.id !== undefined) {
        if (!existingIds.has(image.id)) {
          throw new Error('Product image does not belong to this product.');
        }

        if (retainedIds.has(image.id)) {
          throw new Error('Duplicate product image id in gallery update.');
        }

        retainedIds.add(image.id);
      }
    }

    const removedIds = previousImages
      .filter((image) => !retainedIds.has(image.id))
      .map((image) => image.id);

    if (removedIds.length > 0) {
      const { error, status } = await this.supabase
        .from('product_images')
        .delete()
        .eq('product_id', productId)
        .in('id', removedIds);

      if (error) {
        throw mapImageQueryError(
          error,
          'update',
          'delete from product_images where product_id = $1 and id in (...)',
          'Removed product images delete failed',
          status,
        );
      }
    }

    const { error: clearPrimaryError, status: clearPrimaryStatus } =
      await this.supabase
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', productId);

    if (clearPrimaryError) {
      throw mapImageQueryError(
        clearPrimaryError,
        'update',
        'update product_images set is_primary = false where product_id = $1',
        'Product image primary reset failed',
        clearPrimaryStatus,
      );
    }

    for (const image of desiredImages) {
      if (image.id === undefined) {
        continue;
      }

      const { error, status } = await this.supabase
        .from('product_images')
        .update({
          storage_path: image.storagePath,
          display_order: image.displayOrder,
          is_primary: false,
        })
        .eq('id', image.id)
        .eq('product_id', productId);

      if (error) {
        throw mapImageQueryError(
          error,
          'update',
          'update product_images set storage_path, display_order, is_primary where id = $1 and product_id = $2',
          'Product image update failed',
          status,
        );
      }
    }

    const newImages = desiredImages.filter((image) => image.id === undefined);

    if (newImages.length > 0) {
      const { error, status } = await this.supabase
        .from('product_images')
        .insert(
          newImages.map((image) => ({
            product_id: productId,
            storage_path: image.storagePath,
            display_order: image.displayOrder,
            is_primary: false,
          })),
        );

      if (error) {
        throw mapImageQueryError(
          error,
          'update',
          'insert into product_images (product_id, storage_path, display_order, is_primary)',
          'New product images insert failed',
          status,
        );
      }
    }

    const primaryImage = getPrimaryImageWrite(desiredImages);

    if (primaryImage) {
      const { error, status } = await this.supabase
        .from('product_images')
        .update({ is_primary: true })
        .eq('product_id', productId)
        .eq('storage_path', primaryImage.storagePath);

      if (error) {
        throw mapImageQueryError(
          error,
          'update',
          'update product_images set is_primary = true where product_id = $1 and storage_path = $2',
          'Primary product image update failed',
          status,
        );
      }
    }
  }

  private async restoreProductRow(
    id: string,
    previousProduct: ProductRow,
  ): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('products')
        .update({
          subcategory_id: previousProduct.subcategory_id,
          name: previousProduct.name,
          description: previousProduct.description,
          price: previousProduct.price,
          image_path: previousProduct.image_path,
          sort_order: previousProduct.sort_order,
          is_active: previousProduct.is_active,
        })
        .eq('id', id);

      if (error) {
        console.error(
          'SupabaseProductRepository.update rollback failed while restoring product row',
          error.code ?? 'unknown code',
        );
      }
    } catch (rollbackError) {
      console.error(
        'SupabaseProductRepository.update rollback threw while restoring product row',
        rollbackError instanceof Error ? rollbackError.message : 'unknown error',
      );
    }
  }

  private async restoreProductImages(
    productId: string,
    previousImages: readonly ProductImageRow[],
  ): Promise<void> {
    try {
      const { error: deleteError } = await this.supabase
        .from('product_images')
        .delete()
        .eq('product_id', productId);

      if (deleteError) {
        console.error(
          'SupabaseProductRepository.update rollback failed while clearing gallery rows',
          deleteError.code ?? 'unknown code',
        );
        return;
      }

      if (previousImages.length === 0) {
        return;
      }

      const { error: insertError } = await this.supabase
        .from('product_images')
        .insert(
          previousImages.map((image) => ({
            id: image.id,
            product_id: image.product_id,
            storage_path: image.storage_path,
            display_order: image.display_order,
            is_primary: image.is_primary,
            created_at: image.created_at,
          })),
        );

      if (insertError) {
        console.error(
          'SupabaseProductRepository.update rollback failed while restoring gallery rows',
          insertError.code ?? 'unknown code',
        );
      }
    } catch (rollbackError) {
      console.error(
        'SupabaseProductRepository.update rollback threw while restoring gallery rows',
        rollbackError instanceof Error ? rollbackError.message : 'unknown error',
      );
    }
  }
}
