import { SubcategoryInUseError } from '@/domain/errors/subcategory-errors';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import {
  removeSubcategoryImageIfPresent,
  type ImageCleanupResult,
} from './image-cleanup';
import { logSubcategoryFailure } from './logging';
import type { SubcategoryImageStorage } from './ports/subcategory-image-storage';
import { isValidUuid } from './validation';

export type DeleteSubcategoryResult =
  | { readonly status: 'deleted'; readonly imageCleanup: ImageCleanupResult }
  | {
      readonly status: 'has-products';
      readonly productCount: number | null;
    }
  | { readonly status: 'not-found' }
  | { readonly status: 'unavailable' };

export class DeleteSubcategoryUseCase {
  constructor(
    private readonly repository: SubcategoryRepository,
    private readonly imageStorage: SubcategoryImageStorage,
  ) {}

  async execute(input: {
    readonly id: string;
  }): Promise<DeleteSubcategoryResult> {
    const rawId = input.id.trim();

    if (!isValidUuid(rawId)) {
      return { status: 'not-found' };
    }

    const id = rawId.toLowerCase();

    let existing: Subcategory | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logSubcategoryFailure('Failed to load subcategory for deletion', error);
      return { status: 'unavailable' };
    }

    if (!existing) {
      return { status: 'not-found' };
    }

    let productCount: number;

    try {
      // Counts every linked product, including inactive products.
      productCount = await this.repository.countProducts(id);
    } catch (error) {
      logSubcategoryFailure(
        'Failed to check products for subcategory deletion',
        error,
      );
      return { status: 'unavailable' };
    }

    if (productCount > 0) {
      return { status: 'has-products', productCount };
    }

    let deleted: boolean;

    try {
      deleted = await this.repository.delete(id);
    } catch (error) {
      if (error instanceof SubcategoryInUseError) {
        // Handles a product inserted after the pre-check and protected by the
        // ON DELETE RESTRICT foreign key.
        return { status: 'has-products', productCount: null };
      }

      logSubcategoryFailure('Subcategory deletion failed', error);
      return { status: 'unavailable' };
    }

    if (!deleted) {
      return { status: 'not-found' };
    }

    // Remove the Storage object only after the database row is gone.
    const imageCleanup = await removeSubcategoryImageIfPresent(
      this.imageStorage,
      existing.imagePath,
      'Failed to remove subcategory image after deletion',
    );

    return { status: 'deleted', imageCleanup };
  }
}
