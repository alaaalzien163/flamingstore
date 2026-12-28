import { MainCategoryInUseError } from '@/domain/errors/main-category-errors';
import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import { logCategoryFailure } from './logging';
import type { MainCategoryImageStorage } from './ports/main-category-image-storage';
import { isValidUuid } from './validation';

export type DeletedImageCleanup = 'none' | 'removed' | 'failed';

export type DeleteMainCategoryResult =
  | { readonly status: 'deleted'; readonly imageCleanup: DeletedImageCleanup }
  | { readonly status: 'has-subcategories'; readonly subcategoryCount: number | null }
  | { readonly status: 'not-found' }
  | { readonly status: 'unavailable' };

export class DeleteMainCategoryUseCase {
  constructor(
    private readonly repository: MainCategoryRepository,
    private readonly imageStorage: MainCategoryImageStorage,
  ) {}

  async execute(input: { readonly id: string }): Promise<DeleteMainCategoryResult> {
    const id = input.id.trim();

    if (!isValidUuid(id)) {
      return { status: 'not-found' };
    }

    let existing: MainCategory | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logCategoryFailure('Failed to load main category for deletion', error);
      return { status: 'unavailable' };
    }

    if (!existing) {
      return { status: 'not-found' };
    }

    let subcategoryCount: number;

    try {
      subcategoryCount = await this.repository.countSubcategories(id);
    } catch (error) {
      logCategoryFailure('Failed to check main category subcategories', error);
      return { status: 'unavailable' };
    }

    if (subcategoryCount > 0) {
      return { status: 'has-subcategories', subcategoryCount };
    }

    let deleted: boolean;

    try {
      deleted = await this.repository.delete(id);
    } catch (error) {
      if (error instanceof MainCategoryInUseError) {
        // Handles a subcategory inserted after the pre-check and protected by
        // the ON DELETE RESTRICT foreign key.
        return { status: 'has-subcategories', subcategoryCount: null };
      }

      logCategoryFailure('Main category deletion failed', error);
      return { status: 'unavailable' };
    }

    if (!deleted) {
      return { status: 'not-found' };
    }

    let imageCleanup: DeletedImageCleanup = 'none';

    if (existing.imagePath) {
      try {
        await this.imageStorage.removeMainCategoryImage(existing.imagePath);
        imageCleanup = 'removed';
      } catch (error) {
        logCategoryFailure(
          'Failed to remove main category image after deletion',
          error,
        );
        imageCleanup = 'failed';
      }
    }

    return { status: 'deleted', imageCleanup };
  }
}
