import {
  ProductNameConflictError,
  ProductSubcategoryNotFoundError,
} from '@/domain/errors/product-errors';
import type {
  Product,
  ProductImage,
  ProductImageWrite,
} from '@/domain/entities/product';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import {
  getEffectiveProductImages,
  removeProductImagesIfPresent,
  removeUnreferencedProductImages,
  type ProductImageCleanupResult,
} from './image-cleanup';
import { logProductFailure } from './logging';
import type { ProductImageStorage } from './ports/product-image-storage';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import {
  isValidUuid,
  resolveProductImageLayout,
  validateProductFields,
  validateProductImageUploads,
  type ProductFieldErrors,
  type ProductImageInput,
  type ProductImageTarget,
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
  /** New image files, indexed for ProductImageTarget uploadIndex tokens. */
  readonly images: readonly (ProductImageInput | null)[];
  readonly imageLayout?: readonly ProductImageTarget[] | null;
  readonly primaryImage?: ProductImageTarget | null;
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
  | { readonly status: 'upload-failed'; readonly imageCleanup: ProductImageCleanupResult }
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

    if (Object.keys(fieldErrors).length > 0 || !fieldsResult.valid || !uploadsResult.valid) {
      return {
        status: 'invalid-input',
        fieldErrors,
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

    let storedImages: ProductImage[];

    try {
      storedImages = await this.repository.findImagesByProductId(id);
    } catch (error) {
      logProductFailure('Failed to load product images for update', error);
      return { status: 'save-failed', imageCleanup: 'none' };
    }

    const existingImages = getEffectiveProductImages(existing, storedImages);
    const layoutResult = resolveProductImageLayout(
      {
        existingImages,
        uploadCount: uploadsResult.images.length,
        layout: input.imageLayout,
        primary: input.primaryImage,
        allowEmpty: true,
      },
      locale,
    );

    if (!layoutResult.valid) {
      return {
        status: 'invalid-input',
        fieldErrors: { images: layoutResult.error },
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

    const uploadedPaths: string[] = [];

    try {
      for (const image of uploadsResult.images) {
        const path = await this.imageStorage.uploadProductImage(image);
        uploadedPaths.push(path);
      }
    } catch (error) {
      logProductFailure('Product image upload failed during update', error);
      const imageCleanup = await removeProductImagesIfPresent(
        this.imageStorage,
        uploadedPaths,
        'Failed to remove newly uploaded product images after update upload failure',
      );
      return { status: 'upload-failed', imageCleanup };
    }

    const imageWrites: ProductImageWrite[] = [];
    let invalidLayout = false;

    for (const item of layoutResult.items) {
      if (item.kind === 'existing' && item.existingImage) {
        const existingImage = item.existingImage;

        imageWrites.push({
          ...(existingImage.id.startsWith('legacy-')
            ? {}
            : { id: existingImage.id }),
          storagePath: existingImage.storagePath,
          displayOrder: item.displayOrder,
          isPrimary: item.isPrimary,
        });
      } else if (item.kind === 'new' && item.uploadIndex !== undefined) {
        const storagePath = uploadedPaths[item.uploadIndex];

        if (!storagePath) {
          invalidLayout = true;
          break;
        }

        imageWrites.push({
          storagePath,
          displayOrder: item.displayOrder,
          isPrimary: item.isPrimary,
        });
      } else {
        invalidLayout = true;
        break;
      }
    }

    if (invalidLayout || imageWrites.length !== layoutResult.items.length) {
      const imageCleanup = await removeProductImagesIfPresent(
        this.imageStorage,
        uploadedPaths,
        'Failed to remove uploaded product images after invalid gallery layout',
      );
      return {
        status: 'invalid-input',
        fieldErrors: { images: messages.images.invalidSelection },
        imageCleanup,
      };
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
        images: imageWrites,
      });
    } catch (error) {
      let saveFieldErrors: ProductFieldErrors | null = null;

      if (error instanceof ProductNameConflictError) {
        saveFieldErrors = { name: messages.product.nameConflict };
      } else if (error instanceof ProductSubcategoryNotFoundError) {
        saveFieldErrors = {
          subcategoryId: messages.product.subcategoryMissing,
        };
      } else {
        logProductFailure('Product update failed', error);
      }

      const imageCleanup = await removeProductImagesIfPresent(
        this.imageStorage,
        uploadedPaths,
        'Failed to remove newly uploaded product images after update failure',
      );

      if (saveFieldErrors) {
        return { status: 'invalid-input', fieldErrors: saveFieldErrors, imageCleanup };
      }

      return { status: 'save-failed', imageCleanup };
    }

    if (!updated) {
      const imageCleanup = await removeProductImagesIfPresent(
        this.imageStorage,
        uploadedPaths,
        'Failed to remove newly uploaded product images after product disappeared',
      );
      return { status: 'not-found', imageCleanup };
    }

    const keptPaths = new Set(imageWrites.map((image) => image.storagePath));
    const previousPaths = new Set<string>();

    for (const image of existingImages) {
      previousPaths.add(image.storagePath);
    }

    if (existing.imagePath) {
      previousPaths.add(existing.imagePath);
    }

    const removedPaths = [...previousPaths].filter((path) => !keptPaths.has(path));

    // Remove Storage objects only after the database update has succeeded and
    // only for paths that no product or gallery row still references.
    const oldImageCleanup = await removeUnreferencedProductImages(
      this.repository,
      this.imageStorage,
      removedPaths,
      'Failed to remove removed product images after update',
    );

    return { status: 'updated', product: updated, oldImageCleanup };
  }
}
