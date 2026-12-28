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
  isValidUuid,
  validateProductInput,
  type ProductFieldErrors,
  type ProductImageInput,
} from './validation';
import { verifyProductHierarchySelection } from './verify-selection';

export interface UpdateProductInput {
  readonly id: string;
  readonly mainCategoryId: string;
  readonly subcategoryId: string;
  readonly name: string;
  readonly description: string;
  readonly price: string;
  readonly sortOrder: string;
  readonly isActive: boolean;
  readonly image: ProductImageInput | null;
}

export type UpdateProductResult =
  | {
      readonly status: 'updated';
      readonly product: Product;
      readonly oldImageCleanup: ProductImageCleanupResult;
    }
  | {
      readonly status: 'invalid-input';
      readonly fieldErrors: ProductFieldErrors;
      readonly imageCleanup: ProductImageCleanupResult;
    }
  | { readonly status: 'not-found'; readonly imageCleanup: ProductImageCleanupResult }
  | { readonly status: 'upload-failed' }
  | {
      readonly status: 'save-failed';
      readonly imageCleanup: ProductImageCleanupResult;
    };

export class UpdateProductUseCase {
  constructor(
    private readonly repository: ProductRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
    private readonly subcategoryRepository: SubcategoryRepository,
    private readonly imageStorage: ProductImageStorage,
  ) {}

  async execute(
    input: UpdateProductInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<UpdateProductResult> {
    const messages = getMessages(locale);
    const rawId = input.id.trim();

    if (!isValidUuid(rawId)) {
      return { status: 'not-found', imageCleanup: 'none' };
    }

    const id = rawId.toLowerCase();

    const validation = validateProductInput(
      {
        mainCategoryId: input.mainCategoryId,
        subcategoryId: input.subcategoryId,
        name: input.name,
        description: input.description,
        price: input.price,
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

    const {
      mainCategoryId,
      subcategoryId,
      name,
      description,
      price,
      sortOrder,
      image,
    } = validation.value;

    let existing: Product | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logProductFailure('Failed to load product for update', error);
      return { status: 'save-failed', imageCleanup: 'none' };
    }

    if (!existing) {
      return { status: 'not-found', imageCleanup: 'none' };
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
        'Failed to verify catalog selection for product update',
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

    let newImagePath: string | null = null;

    if (image) {
      try {
        newImagePath = await this.imageStorage.uploadProductImage(image);
      } catch (error) {
        logProductFailure('Replacement product image upload failed', error);
        return { status: 'upload-failed' };
      }
    }

    let updated: Product | null;

    try {
      updated = await this.repository.update(id, {
        subcategoryId,
        name,
        description,
        price,
        sortOrder,
        isActive: input.isActive,
        ...(newImagePath ? { imagePath: newImagePath } : {}),
      });
    } catch (error) {
      let fieldErrors: ProductFieldErrors | null = null;

      if (error instanceof ProductNameConflictError) {
        fieldErrors = { name: messages.product.nameConflict };
      } else if (error instanceof ProductSubcategoryNotFoundError) {
        fieldErrors = { subcategoryId: messages.product.subcategoryMissing };
      } else {
        logProductFailure('Product update failed', error);
      }

      // The database row still points at the old image. Remove only the newly
      // uploaded replacement when the update does not succeed.
      const imageCleanup = await removeProductImageIfPresent(
        this.imageStorage,
        newImagePath,
        'Failed to remove replacement product image after update failure',
      );

      if (fieldErrors) {
        return { status: 'invalid-input', fieldErrors, imageCleanup };
      }

      return { status: 'save-failed', imageCleanup };
    }

    if (!updated) {
      const imageCleanup = await removeProductImageIfPresent(
        this.imageStorage,
        newImagePath,
        'Failed to remove replacement product image after product disappeared',
      );

      return { status: 'not-found', imageCleanup };
    }

    let oldImageCleanup: ProductImageCleanupResult = 'none';

    // Remove the previous image only after the database update has succeeded.
    if (newImagePath && existing.imagePath) {
      oldImageCleanup = await removeProductImageIfPresent(
        this.imageStorage,
        existing.imagePath,
        'Failed to remove previous product image after update',
      );
    }

    return { status: 'updated', product: updated, oldImageCleanup };
  }
}
