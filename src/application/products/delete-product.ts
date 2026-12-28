import type { Product } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import {
  removeProductImageIfPresent,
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

    let existing: Product | null;

    try {
      existing = await this.repository.findById(id);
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
      // The Storage image is intentionally untouched when database deletion
      // fails.
      logProductFailure('Product deletion failed', error);
      return { status: 'unavailable' };
    }

    if (!deleted) {
      return { status: 'not-found' };
    }

    // Remove the Storage object only after the database row is gone.
    const imageCleanup = await removeProductImageIfPresent(
      this.imageStorage,
      existing.imagePath,
      'Failed to remove product image after deletion',
    );

    return { status: 'deleted', imageCleanup };
  }
}
