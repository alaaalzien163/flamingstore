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
  validateSubcategoryInput,
  type SubcategoryFieldErrors,
  type SubcategoryImageInput,
} from './validation';

export interface CreateSubcategoryInput {
  readonly mainCategoryId: string;
  readonly name: string;
  readonly sortOrder: string;
  readonly isActive: boolean;
  readonly image: SubcategoryImageInput | null;
}

export type CreateSubcategoryResult =
  | { readonly status: 'created'; readonly subcategory: Subcategory }
  | {
      readonly status: 'invalid-input';
      readonly fieldErrors: SubcategoryFieldErrors;
      readonly imageCleanup: ImageCleanupResult;
    }
  | { readonly status: 'upload-failed' }
  | { readonly status: 'save-failed'; readonly imageCleanup: ImageCleanupResult };

export class CreateSubcategoryUseCase {
  constructor(
    private readonly repository: SubcategoryRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
    private readonly imageStorage: SubcategoryImageStorage,
  ) {}

  async execute(
    input: CreateSubcategoryInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<CreateSubcategoryResult> {
    const messages = getMessages(locale);
    const validation = validateSubcategoryInput(
      {
        mainCategoryId: input.mainCategoryId,
        name: input.name,
        sortOrder: input.sortOrder,
        image: input.image,
        imageRequired: true,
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

    if (!image) {
      return {
        status: 'invalid-input',
        fieldErrors: { image: messages.subcategory.imageRequired },
        imageCleanup: 'none',
      };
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
        'Failed to verify main category for subcategory creation',
        error,
      );
      return { status: 'save-failed', imageCleanup: 'none' };
    }

    let imagePath: string;

    try {
      imagePath = await this.imageStorage.uploadSubcategoryImage(image);
    } catch (error) {
      logSubcategoryFailure('Subcategory image upload failed', error);
      return { status: 'upload-failed' };
    }

    try {
      const subcategory = await this.repository.create({
        mainCategoryId,
        name,
        imagePath,
        sortOrder,
        isActive: input.isActive,
      });

      return { status: 'created', subcategory };
    } catch (error) {
      let fieldErrors: SubcategoryFieldErrors | null = null;

      if (error instanceof SubcategoryNameConflictError) {
        fieldErrors = { name: messages.subcategory.nameConflict };
      } else if (error instanceof SubcategoryParentNotFoundError) {
        fieldErrors = { mainCategoryId: messages.subcategory.parentMissing };
      } else {
        logSubcategoryFailure('Subcategory insert failed', error);
      }

      // The image was uploaded before the database insert, so remove it when
      // the insert does not succeed and report cleanup failures accurately.
      const imageCleanup = await removeSubcategoryImageIfPresent(
        this.imageStorage,
        imagePath,
        'Failed to remove uploaded subcategory image after insert failure',
      );

      if (fieldErrors) {
        return { status: 'invalid-input', fieldErrors, imageCleanup };
      }

      return { status: 'save-failed', imageCleanup };
    }
  }
}
