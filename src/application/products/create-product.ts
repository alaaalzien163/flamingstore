import {
  ProductNameConflictError,
  ProductSubcategoryNotFoundError,
} from '@/domain/errors/product-errors';
import type { Product } from '@/domain/entities/product';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import {
  removeProductImageIfPresent,
  type ProductImageCleanupResult,
} from './image-cleanup';
import { logProductFailure } from './logging';
import type { ProductImageStorage } from './ports/product-image-storage';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import {
  validateProductInput,
  type ProductFieldErrors,
  type ProductImageInput,
} from './validation';
import { verifyProductHierarchySelection } from './verify-selection';

export interface CreateProductInput {
  readonly mainCategoryId: string;
  readonly subcategoryId: string;
  readonly name: string;
  readonly description: string;
  readonly price: string;
  readonly sortOrder: string;
  readonly isActive: boolean;
  readonly image: ProductImageInput | null;
}

export type CreateProductResult =
  | { readonly status: 'created'; readonly product: Product }
  | {
      readonly status: 'invalid-input';
      readonly fieldErrors: ProductFieldErrors;
      readonly imageCleanup: ProductImageCleanupResult;
    }
  | { readonly status: 'upload-failed' }
  | {
      readonly status: 'save-failed';
      readonly imageCleanup: ProductImageCleanupResult;
    };

export class CreateProductUseCase {
  constructor(
    private readonly repository: ProductRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
    private readonly subcategoryRepository: SubcategoryRepository,
    private readonly imageStorage: ProductImageStorage,
  ) {}

  async execute(
    input: CreateProductInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<CreateProductResult> {
    const messages = getMessages(locale);
    const validation = validateProductInput(
      {
        mainCategoryId: input.mainCategoryId,
        subcategoryId: input.subcategoryId,
        name: input.name,
        description: input.description,
        price: input.price,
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

    const {
      mainCategoryId,
      subcategoryId,
      name,
      description,
      price,
      sortOrder,
      image,
    } = validation.value;

    if (!image) {
      return {
        status: 'invalid-input',
        fieldErrors: { image: messages.product.imageRequired },
        imageCleanup: 'none',
      };
    }

    let relationshipErrors: ProductFieldErrors;

    try {
      relationshipErrors = await verifyProductHierarchySelection(
        this.mainCategoryRepository,
        this.subcategoryRepository,
        mainCategoryId,
        subcategoryId,
        locale,
      );
    } catch (error) {
      logProductFailure(
        'Failed to verify catalog selection for product creation',
        error,
      );
      return { status: 'save-failed', imageCleanup: 'none' };
    }

    if (Object.keys(relationshipErrors).length > 0) {
      return {
        status: 'invalid-input',
        fieldErrors: relationshipErrors,
        imageCleanup: 'none',
      };
    }

    let imagePath: string;

    try {
      imagePath = await this.imageStorage.uploadProductImage(image);
    } catch (error) {
      logProductFailure('Product image upload failed', error);
      return { status: 'upload-failed' };
    }

    try {
      const product = await this.repository.create({
        subcategoryId,
        name,
        description,
        price,
        imagePath,
        sortOrder,
        isActive: input.isActive,
      });

      return { status: 'created', product };
    } catch (error) {
      let fieldErrors: ProductFieldErrors | null = null;

      if (error instanceof ProductNameConflictError) {
        fieldErrors = { name: messages.product.nameConflict };
      } else if (error instanceof ProductSubcategoryNotFoundError) {
        fieldErrors = { subcategoryId: messages.product.subcategoryMissing };
      } else {
        logProductFailure('Product insert failed', error);
      }

      // The image was uploaded before the database insert, so remove it when
      // the insert does not succeed and report cleanup failures accurately.
      const imageCleanup = await removeProductImageIfPresent(
        this.imageStorage,
        imagePath,
        'Failed to remove uploaded product image after insert failure',
      );

      if (fieldErrors) {
        return { status: 'invalid-input', fieldErrors, imageCleanup };
      }

      return { status: 'save-failed', imageCleanup };
    }
  }
}
