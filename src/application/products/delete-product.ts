import type { ProductDetails } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import {
  removeUnreferencedProductImages,
  type ProductImageCleanupResult,
} from './image-cleanup';
import { logProductFailure } from './logging';
import type { ProductImageStorage } from './ports/product-image-storage';
import { isValidUuid } from './validation';

export type DeleteProductResult =
  | { readonly status: 'deleted'; readonly imageCleanup: ProductImageCleanupResult }
  | { readonly status: 'not-found' }
  | { readonly status: 'unavailable' };

export class DeleteProductUseCase {
  constructor(
    private readonly repository: ProductRepository,
    private readonly imageStorage: ProductImageStorage,
  ) {}

  async execute(input: {
    readonly id: string;
  }): Promise<DeleteProductResult> {
    const rawId = input.id.trim();

    if (!isValidUuid(rawId)) {
      return { status: 'not-found' };
    }

    const id = rawId.toLowerCase();

    let existing: ProductDetails | null;

    try {
      existing = await this.repository.findByIdWithImages(id);
    } catch (error) {
      logProductFailure('Failed to load product for deletion', error);
      return { status: 'unavailable' };
    }

    if (!existing) {
      return { status: 'not-found' };
    }

    let deleted: boolean;

    try {
      deleted = await this.repository.delete(id);
    } catch (error) {
      // Storage images are intentionally untouched when database deletion
      // fails.
      logProductFailure('Product deletion failed', error);
      return { status: 'unavailable' };
    }

    if (!deleted) {
      return { status: 'not-found' };
    }

    const paths = new Set<string>();

    if (existing.imagePath) {
      paths.add(existing.imagePath);
    }

    for (const image of existing.images) {
      paths.add(image.storagePath);
    }

    // Remove Storage objects only after the database row (and cascaded gallery
    // rows) are gone, checking references for every path first.
    const imageCleanup = await removeUnreferencedProductImages(
      this.repository,
      this.imageStorage,
      [...paths],
      'Failed to remove product images after deletion',
    );

    return { status: 'deleted', imageCleanup };
  }
}
