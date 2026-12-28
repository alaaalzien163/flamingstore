import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import { logCategoryFailure } from './logging';
import type { MainCategoryImageStorage } from './ports/main-category-image-storage';
import {
  validateMainCategoryInput,
  type CategoryImageInput,
  type MainCategoryFieldErrors,
} from './validation';

export interface CreateMainCategoryInput {
  readonly name: string;
  readonly sortOrder: string;
  readonly isActive: boolean;
  readonly image: CategoryImageInput | null;
}

export type CreateMainCategoryResult =
  | { readonly status: 'created'; readonly category: MainCategory }
  | { readonly status: 'invalid-input'; readonly fieldErrors: MainCategoryFieldErrors }
  | { readonly status: 'upload-failed' }
  | { readonly status: 'save-failed' };

export class CreateMainCategoryUseCase {
  constructor(
    private readonly repository: MainCategoryRepository,
    private readonly imageStorage: MainCategoryImageStorage,
  ) {}

  async execute(
    input: CreateMainCategoryInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<CreateMainCategoryResult> {
    const validation = validateMainCategoryInput(
      {
        name: input.name,
        sortOrder: input.sortOrder,
        image: input.image,
        imageRequired: true,
      },
      locale,
    );

    if (!validation.valid) {
      return { status: 'invalid-input', fieldErrors: validation.fieldErrors };
    }

    const { name, sortOrder, image } = validation.value;

    if (!image) {
      return {
        status: 'invalid-input',
        fieldErrors: {
          image: getMessages(locale).mainCategory.imageRequired,
        },
      };
    }

    let imagePath: string;

    try {
      imagePath = await this.imageStorage.uploadMainCategoryImage(image);
    } catch (error) {
      logCategoryFailure('Main category image upload failed', error);
      return { status: 'upload-failed' };
    }

    try {
      const category = await this.repository.create({
        name,
        imagePath,
        sortOrder,
        isActive: input.isActive,
      });

      return { status: 'created', category };
    } catch (error) {
      logCategoryFailure('Main category insert failed', error);

      try {
        await this.imageStorage.removeMainCategoryImage(imagePath);
      } catch (cleanupError) {
        logCategoryFailure(
          'Failed to remove uploaded main category image after insert failure',
          cleanupError,
        );
      }

      return { status: 'save-failed' };
    }
  }
}
