import {
  SubcategoryNameConflictError,
  SubcategoryParentNotFoundError,
} from '@/domain/errors/subcategory-errors';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import {
  removeSubcategoryImageIfPresent,
  type ImageCleanupResult,
} from './image-cleanup';
import { logSubcategoryFailure } from './logging';
import type { SubcategoryImageStorage } from './ports/subcategory-image-storage';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import {
  isValidUuid,
  validateSubcategoryInput,
  type SubcategoryFieldErrors,
  type SubcategoryImageInput,
} from './validation';

export interface UpdateSubcategoryInput {
  readonly id: string;
  readonly mainCategoryId: string;
  readonly name: string;
  readonly sortOrder: string;
  readonly isActive: boolean;
  readonly image: SubcategoryImageInput | null;
}

export type UpdateSubcategoryResult =
  | {
      readonly status: 'updated';
      readonly subcategory: Subcategory;
      readonly oldImageCleanup: ImageCleanupResult;
    }
  | {
      readonly status: 'invalid-input';
      readonly fieldErrors: SubcategoryFieldErrors;
      readonly imageCleanup: ImageCleanupResult;
    }
  | { readonly status: 'not-found'; readonly imageCleanup: ImageCleanupResult }
  | { readonly status: 'upload-failed' }
  | { readonly status: 'save-failed'; readonly imageCleanup: ImageCleanupResult };

export class UpdateSubcategoryUseCase {
  constructor(
    private readonly repository: SubcategoryRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
    private readonly imageStorage: SubcategoryImageStorage,
  ) {}

  async execute(
    input: UpdateSubcategoryInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<UpdateSubcategoryResult> {
    const messages = getMessages(locale);
    const rawId = input.id.trim();

    if (!isValidUuid(rawId)) {
      return { status: 'not-found', imageCleanup: 'none' };
    }

    const id = rawId.toLowerCase();

    const validation = validateSubcategoryInput(
      {
        mainCategoryId: input.mainCategoryId,
        name: input.name,
        sortOrder: input.sortOrder,
        image: input.image,
        imageRequired: false,
      },
      locale,
    );

    if (!validation.valid) {
      return {
        status: 'invalid-input',
        fieldErrors: validation.fieldErrors,
        imageCleanup: 'none',
      };
    }

    const { mainCategoryId, name, sortOrder, image } = validation.value;

    let existing: Subcategory | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logSubcategoryFailure('Failed to load subcategory for update', error);
      return { status: 'save-failed', imageCleanup: 'none' };
    }

    if (!existing) {
      return { status: 'not-found', imageCleanup: 'none' };
    }

    try {
      const parent = await this.mainCategoryRepository.findById(mainCategoryId);

      if (!parent) {
        return {
          status: 'invalid-input',
          fieldErrors: { mainCategoryId: messages.subcategory.parentMissing },
          imageCleanup: 'none',
        };
      }
    } catch (error) {
      logSubcategoryFailure(
        'Failed to verify main category for subcategory update',
        error,
      );
      return { status: 'save-failed', imageCleanup: 'none' };
    }

    let newImagePath: string | null = null;

    if (image) {
      try {
        newImagePath = await this.imageStorage.uploadSubcategoryImage(image);
      } catch (error) {
        logSubcategoryFailure('Replacement subcategory image upload failed', error);
        return { status: 'upload-failed' };
      }
    }

    let updated: Subcategory | null;

    try {
      updated = await this.repository.update(id, {
        mainCategoryId,
        name,
        sortOrder,
        isActive: input.isActive,
        ...(newImagePath ? { imagePath: newImagePath } : {}),
      });
    } catch (error) {
      let fieldErrors: SubcategoryFieldErrors | null = null;

      if (error instanceof SubcategoryNameConflictError) {
        fieldErrors = { name: messages.subcategory.nameConflict };
      } else if (error instanceof SubcategoryParentNotFoundError) {
        fieldErrors = { mainCategoryId: messages.subcategory.parentMissing };
      } else {
        logSubcategoryFailure('Subcategory update failed', error);
      }

      // The database row still points at the old image. Remove only the newly
      // uploaded replacement when the update does not succeed.
      const imageCleanup = await removeSubcategoryImageIfPresent(
        this.imageStorage,
        newImagePath,
        'Failed to remove replacement subcategory image after update failure',
      );

      if (fieldErrors) {
        return { status: 'invalid-input', fieldErrors, imageCleanup };
      }

      return { status: 'save-failed', imageCleanup };
    }

    if (!updated) {
      const imageCleanup = await removeSubcategoryImageIfPresent(
        this.imageStorage,
        newImagePath,
        'Failed to remove replacement subcategory image after subcategory disappeared',
      );

      return { status: 'not-found', imageCleanup };
    }

    let oldImageCleanup: ImageCleanupResult = 'none';

    // Remove the previous image only after the database update has succeeded.
    if (newImagePath && existing.imagePath) {
      oldImageCleanup = await removeSubcategoryImageIfPresent(
        this.imageStorage,
        existing.imagePath,
        'Failed to remove previous subcategory image after update',
      );
    }

    return { status: 'updated', subcategory: updated, oldImageCleanup };
  }
}
