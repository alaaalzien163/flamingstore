import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { logCategoryFailure } from './logging';
import type { MainCategoryImageStorage } from './ports/main-category-image-storage';
import {
  isValidUuid,
  validateMainCategoryInput,
  type CategoryImageInput,
  type MainCategoryFieldErrors,
} from './validation';

export interface UpdateMainCategoryInput {
  readonly id: string;
  readonly name: string;
  readonly sortOrder: string;
  readonly isActive: boolean;
  readonly image: CategoryImageInput | null;
}

export type OldImageCleanup = 'none' | 'removed' | 'failed';

export type UpdateMainCategoryResult =
  | {
      readonly status: 'updated';
      readonly category: MainCategory;
      readonly oldImageCleanup: OldImageCleanup;
    }
  | { readonly status: 'invalid-input'; readonly fieldErrors: MainCategoryFieldErrors }
  | { readonly status: 'not-found' }
  | { readonly status: 'upload-failed' }
  | { readonly status: 'save-failed' };

export class UpdateMainCategoryUseCase {
  constructor(
    private readonly repository: MainCategoryRepository,
    private readonly imageStorage: MainCategoryImageStorage,
  ) {}

  async execute(
    input: UpdateMainCategoryInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<UpdateMainCategoryResult> {
    const id = input.id.trim();

    if (!isValidUuid(id)) {
      return { status: 'not-found' };
    }

    const validation = validateMainCategoryInput(
      {
        name: input.name,
        sortOrder: input.sortOrder,
        image: input.image,
        imageRequired: false,
      },
      locale,
    );

    if (!validation.valid) {
      return { status: 'invalid-input', fieldErrors: validation.fieldErrors };
    }

    const { name, sortOrder, image } = validation.value;

    let existing: MainCategory | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logCategoryFailure('Failed to load main category for update', error);
      return { status: 'save-failed' };
    }

    if (!existing) {
      return { status: 'not-found' };
    }

    let newImagePath: string | null = null;

    if (image) {
      try {
        newImagePath = await this.imageStorage.uploadMainCategoryImage(image);
      } catch (error) {
        logCategoryFailure('Replacement main category image upload failed', error);
        return { status: 'upload-failed' };
      }
    }

    let updated: MainCategory | null;

    try {
      updated = await this.repository.update(id, {
        name,
        sortOrder,
        isActive: input.isActive,
        ...(newImagePath ? { imagePath: newImagePath } : {}),
      });
    } catch (error) {
      logCategoryFailure('Main category update failed', error);
      await this.removeUploadedReplacement(newImagePath);
      return { status: 'save-failed' };
    }

    if (!updated) {
      await this.removeUploadedReplacement(newImagePath);
      return { status: 'not-found' };
    }

    let oldImageCleanup: OldImageCleanup = 'none';

    // Remove the previous image only after the database update has succeeded.
    if (newImagePath && existing.imagePath) {
      try {
        await this.imageStorage.removeMainCategoryImage(existing.imagePath);
        oldImageCleanup = 'removed';
      } catch (error) {
        logCategoryFailure(
          'Failed to remove previous main category image after update',
          error,
        );
        oldImageCleanup = 'failed';
      }
    }

    return { status: 'updated', category: updated, oldImageCleanup };
  }

  private async removeUploadedReplacement(imagePath: string | null): Promise<void> {
    if (!imagePath) {
      return;
    }

    try {
      await this.imageStorage.removeMainCategoryImage(imagePath);
    } catch (error) {
      logCategoryFailure(
        'Failed to remove replacement main category image after update failure',
        error,
      );
    }
  }
}
