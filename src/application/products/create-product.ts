import {
  ProductNameConflictError,
  ProductSubcategoryNotFoundError,
} from '@/domain/errors/product-errors';
import type { NewProductImage, Product } from '@/domain/entities/product';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import {
  removeProductImagesIfPresent,
  type ProductImageCleanupResult,
} from './image-cleanup';
import { logProductFailure } from './logging';
import type { ProductImageStorage } from './ports/product-image-storage';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import {
  resolveProductImageLayout,
  validateProductFields,
  validateProductImageUploads,
  type ProductFieldErrors,
  type ProductImageInput,
  type ProductImageTarget,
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
  /** New image files, indexed for ProductImageTarget uploadIndex tokens. */
  readonly images: readonly (ProductImageInput | null)[];
  readonly imageLayout?: readonly ProductImageTarget[] | null;
  readonly primaryImage?: ProductImageTarget | null;
}

export type CreateProductResult =
  | { readonly status: 'created'; readonly product: Product }
  | {
      readonly status: 'invalid-input';
      readonly fieldErrors: ProductFieldErrors;
      readonly imageCleanup: ProductImageCleanupResult;
    }
  | {
      readonly status: 'upload-failed';
      readonly imageCleanup: ProductImageCleanupResult;
    }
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
    const fieldErrors: ProductFieldErrors = {};

    const fieldsResult = validateProductFields(
      {
        mainCategoryId: input.mainCategoryId,
        subcategoryId: input.subcategoryId,
        name: input.name,
        description: input.description,
        price: input.price,
        sortOrder: input.sortOrder,
      },
      locale,
    );

    if (!fieldsResult.valid) {
      Object.assign(fieldErrors, fieldsResult.fieldErrors);
    }

    const uploadsResult = validateProductImageUploads(input.images, locale);

    if (!uploadsResult.valid) {
      fieldErrors.images = uploadsResult.error;
    }

    const layoutResult = uploadsResult.valid
      ? resolveProductImageLayout(
          {
            existingImages: [],
            uploadCount: uploadsResult.images.length,
            layout: input.imageLayout,
            primary: input.primaryImage,
            allowEmpty: false,
          },
          locale,
        )
      : null;

    if (layoutResult && !layoutResult.valid) {
      fieldErrors.images = layoutResult.error;
    }

    if (Object.keys(fieldErrors).length > 0 || !fieldsResult.valid) {
      return { status: 'invalid-input', fieldErrors, imageCleanup: 'none' };
    }

    if (!uploadsResult.valid || !layoutResult?.valid) {
      return {
        status: 'invalid-input',
        fieldErrors: { images: messages.product.imageRequired },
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
    } = fieldsResult.value;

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

    const uploadedPaths: string[] = [];

    try {
      for (const image of uploadsResult.images) {
        const path = await this.imageStorage.uploadProductImage(image);
        uploadedPaths.push(path);
      }
    } catch (error) {
      logProductFailure('Product image upload failed', error);
      const imageCleanup = await removeProductImagesIfPresent(
        this.imageStorage,
        uploadedPaths,
        'Failed to remove partially uploaded product images after upload failure',
      );
      return { status: 'upload-failed', imageCleanup };
    }

    const images: NewProductImage[] = layoutResult.items.flatMap((item) => {
      if (item.kind !== 'new' || item.uploadIndex === undefined) {
        return [];
      }

      const storagePath = uploadedPaths[item.uploadIndex];

      if (!storagePath) {
        return [];
      }

      return [
        {
          storagePath,
          displayOrder: item.displayOrder,
          isPrimary: item.isPrimary,
        },
      ];
    });

    if (images.length !== uploadedPaths.length || images.length === 0) {
      const imageCleanup = await removeProductImagesIfPresent(
        this.imageStorage,
        uploadedPaths,
        'Failed to remove invalid product image selection uploads',
      );
      return {
        status: 'invalid-input',
        fieldErrors: { images: messages.images.invalidSelection },
        imageCleanup,
      };
    }

    try {
      const product = await this.repository.create({
        subcategoryId,
        name,
        description,
        price,
        images,
        sortOrder,
        isActive: input.isActive,
      });

      return { status: 'created', product };
    } catch (error) {
      let saveFieldErrors: ProductFieldErrors | null = null;

      if (error instanceof ProductNameConflictError) {
        saveFieldErrors = { name: messages.product.nameConflict };
      } else if (error instanceof ProductSubcategoryNotFoundError) {
        saveFieldErrors = {
          subcategoryId: messages.product.subcategoryMissing,
        };
      } else {
        logProductFailure('Product insert failed', error);
      }

      // All newly uploaded images are removed when the product row is not
      // created; report cleanup failures accurately to the admin.
      const imageCleanup = await removeProductImagesIfPresent(
        this.imageStorage,
        uploadedPaths,
        'Failed to remove uploaded product images after insert failure',
      );

      if (saveFieldErrors) {
        return {
          status: 'invalid-input',
          fieldErrors: saveFieldErrors,
          imageCleanup,
        };
      }

      return { status: 'save-failed', imageCleanup };
    }
  }
}
