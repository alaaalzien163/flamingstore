import {
  MAX_ENTITY_NAME_LENGTH,
  isValidUuid,
  parseSortOrder,
  validateImageInput,
  type ImageValidationFailureReason,
  type RawImageInput,
  type ValidatedImage,
} from '@/application/shared/validation';
import {
  MAX_PRODUCT_IMAGE_COUNT,
  type ProductImage,
} from '@/domain/entities/product';
import { interpolate } from '@/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';

export { isValidUuid, MAX_PRODUCT_IMAGE_COUNT };

export const MAX_PRODUCT_NAME_LENGTH = MAX_ENTITY_NAME_LENGTH;
export const MAX_PRODUCT_PRICE_DISPLAY = '9,999,999,999.99';

export function getProductNameConflictMessage(
  locale: Locale = DEFAULT_LOCALE,
): string {
  return getMessages(locale).product.nameConflict;
}

export function getProductMainCategoryMissingMessage(
  locale: Locale = DEFAULT_LOCALE,
): string {
  return getMessages(locale).product.mainCategoryMissing;
}

export function getProductSubcategoryMissingMessage(
  locale: Locale = DEFAULT_LOCALE,
): string {
  return getMessages(locale).product.subcategoryMissing;
}

export function getProductSubcategoryMismatchMessage(
  locale: Locale = DEFAULT_LOCALE,
): string {
  return getMessages(locale).product.subcategoryMismatch;
}

export type ProductFieldErrors = Partial<
  Record<
    | 'mainCategoryId'
    | 'subcategoryId'
    | 'name'
    | 'price'
    | 'image'
    | 'images'
    | 'sortOrder',
    string
  >
>;

export type ProductImageInput = RawImageInput;

export interface ProductImageTargetExisting {
  readonly kind: 'existing';
  readonly id: string;
}

export interface ProductImageTargetNew {
  readonly kind: 'new';
  readonly uploadIndex: number;
}

export type ProductImageTarget =
  | ProductImageTargetExisting
  | ProductImageTargetNew;

export interface ValidatedProductFields {
  readonly mainCategoryId: string;
  readonly subcategoryId: string;
  readonly name: string;
  readonly description: string | null;
  readonly price: string | null;
  readonly sortOrder: number;
}

export interface ValidatedProductInputFields extends ValidatedProductFields {
  readonly image: ValidatedImage | null;
}

export type ValidateProductFieldsResult =
  | { readonly valid: true; readonly value: ValidatedProductFields }
  | { readonly valid: false; readonly fieldErrors: ProductFieldErrors };

export type ValidateProductInputResult =
  | { readonly valid: true; readonly value: ValidatedProductInputFields }
  | { readonly valid: false; readonly fieldErrors: ProductFieldErrors };

export type ValidateProductImageUploadsResult =
  | { readonly valid: true; readonly images: readonly ValidatedImage[] }
  | { readonly valid: false; readonly error: string };

export interface ProductImagePlanItem {
  readonly kind: 'existing' | 'new';
  readonly existingImage?: ProductImage;
  readonly uploadIndex?: number;
  readonly displayOrder: number;
  readonly isPrimary: boolean;
}

export type ResolveProductImageLayoutResult =
  | { readonly valid: true; readonly items: readonly ProductImagePlanItem[] }
  | { readonly valid: false; readonly error: string };

export type ProductPriceValidationResult =
  | { readonly valid: true; readonly value: string | null }
  | { readonly valid: false; readonly error: string };

function getImageErrorMessage(
  reason: ImageValidationFailureReason,
  locale: Locale,
  missingMessage: string,
): string {
  const messages = getMessages(locale);

  switch (reason) {
    case 'missing':
      return missingMessage;
    case 'too-large':
      return messages.images.tooLarge;
    case 'unsupported-type':
      return messages.images.unsupportedType;
    case 'invalid-content':
      return messages.images.invalidContent;
  }
}

function areBytesEqual(first: Uint8Array, second: Uint8Array): boolean {
  if (first.byteLength !== second.byteLength) {
    return false;
  }

  for (let index = 0; index < first.byteLength; index += 1) {
    if (first[index] !== second[index]) {
      return false;
    }
  }

  return true;
}

function targetKey(target: ProductImageTarget): string {
  return target.kind === 'existing'
    ? `existing:${target.id}`
    : `new:${target.uploadIndex}`;
}

const MAX_PRICE_INTEGER_DIGITS = 10;
const NUMERIC_PRICE_PATTERN = /^(?:\d+(?:\.\d*)?|\.\d+)$/;
const NEGATIVE_PRICE_PATTERN = /^-(?:\d+(?:\.\d*)?|\.\d+)$/;

/**
 * Validates and normalizes a price as a decimal string for NUMERIC(12,2).
 * All work uses string operations; no floating-point arithmetic is involved.
 * An empty or whitespace-only value is valid and normalized to null, which is
 * stored as SQL NULL and displayed as "price on request". Non-empty values are
 * non-negative with exactly two decimal places.
 */
export function parseProductPrice(
  rawValue: string,
  locale: Locale = DEFAULT_LOCALE,
): ProductPriceValidationResult {
  const rawPrice = rawValue.trim();
  const messages = getMessages(locale);

  if (!rawPrice) {
    return { valid: true, value: null };
  }

  if (NEGATIVE_PRICE_PATTERN.test(rawPrice)) {
    return { valid: false, error: messages.product.priceNegative };
  }

  if (!NUMERIC_PRICE_PATTERN.test(rawPrice)) {
    return {
      valid: false,
      error: messages.product.priceInvalid,
    };
  }

  const [rawIntegerPart = '', rawFractionPart = ''] = rawPrice.split('.');

  if (rawFractionPart.length > 2) {
    return { valid: false, error: messages.product.priceTooManyDecimals };
  }

  const integerPart = (rawIntegerPart || '0').replace(/^0+(?=\d)/, '');

  if (integerPart.length > MAX_PRICE_INTEGER_DIGITS) {
    return {
      valid: false,
      error: interpolate(messages.product.priceTooLarge, {
        max: MAX_PRODUCT_PRICE_DISPLAY,
      }),
    };
  }

  const fractionPart = rawFractionPart.padEnd(2, '0');

  return { valid: true, value: `${integerPart}.${fractionPart}` };
}

/**
 * Validates the non-image product fields shared by create and update flows.
 */
export function validateProductFields(
  input: {
    readonly mainCategoryId: string;
    readonly subcategoryId: string;
    readonly name: string;
    readonly description: string;
    readonly price: string;
    readonly sortOrder: string;
  },
  locale: Locale = DEFAULT_LOCALE,
): ValidateProductFieldsResult {
  const fieldErrors: ProductFieldErrors = {};
  const messages = getMessages(locale);

  const rawMainCategoryId = input.mainCategoryId.trim();
  let mainCategoryId = '';

  if (!rawMainCategoryId) {
    fieldErrors.mainCategoryId = messages.product.mainCategoryRequired;
  } else if (!isValidUuid(rawMainCategoryId)) {
    fieldErrors.mainCategoryId = messages.product.mainCategoryInvalid;
  } else {
    mainCategoryId = rawMainCategoryId.toLowerCase();
  }

  const rawSubcategoryId = input.subcategoryId.trim();
  let subcategoryId = '';

  if (!rawSubcategoryId) {
    fieldErrors.subcategoryId = messages.product.subcategoryRequired;
  } else if (!isValidUuid(rawSubcategoryId)) {
    fieldErrors.subcategoryId = messages.product.subcategoryInvalid;
  } else {
    subcategoryId = rawSubcategoryId.toLowerCase();
  }

  const name = input.name.trim();

  if (!name) {
    fieldErrors.name = messages.product.nameRequired;
  } else if (name.length > MAX_PRODUCT_NAME_LENGTH) {
    fieldErrors.name = interpolate(messages.product.nameTooLong, {
      max: MAX_PRODUCT_NAME_LENGTH,
    });
  }

  // Optional long-form text: preserve the author's line breaks and internal
  // spacing, trim outer whitespace, and store blank input as SQL NULL.
  const description = input.description.trim() || null;

  const priceResult = parseProductPrice(input.price, locale);
  let price: string | null = null;

  if (priceResult.valid) {
    price = priceResult.value;
  } else {
    fieldErrors.price = priceResult.error;
  }

  const sortResult = parseSortOrder(input.sortOrder, locale);
  let sortOrder = 0;

  if (sortResult.valid) {
    sortOrder = sortResult.value;
  } else {
    fieldErrors.sortOrder = sortResult.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors };
  }

  return {
    valid: true,
    value: {
      mainCategoryId,
      subcategoryId,
      name,
      description,
      price,
      sortOrder,
    },
  };
}

/**
 * Validates every new product image upload: count, size, declared MIME type,
 * actual magic bytes, and duplicate content within the submitted batch.
 */
export function validateProductImageUploads(
  inputs: readonly (ProductImageInput | null)[] | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): ValidateProductImageUploadsResult {
  const messages = getMessages(locale);
  const uploads = inputs ?? [];

  if (uploads.length > MAX_PRODUCT_IMAGE_COUNT) {
    return {
      valid: false,
      error: interpolate(messages.images.tooMany, {
        max: MAX_PRODUCT_IMAGE_COUNT,
      }),
    };
  }

  const validatedImages: ValidatedImage[] = [];

  for (const upload of uploads) {
    const result = validateImageInput(upload, { required: true });
    const validatedImage = result.valid ? result.image : null;

    if (!validatedImage) {
      const reason = result.valid ? 'missing' : result.reason;
      return {
        valid: false,
        error: getImageErrorMessage(reason, locale, messages.product.imageRequired),
      };
    }

    if (
      validatedImages.some((existing) =>
        areBytesEqual(existing.bytes, validatedImage.bytes),
      )
    ) {
      return { valid: false, error: messages.images.duplicate };
    }

    validatedImages.push(validatedImage);
  }

  return { valid: true, images: validatedImages };
}

/**
 * Resolves the requested gallery layout against existing database images and
 * newly uploaded files. Every uploaded file must be used exactly once, and
 * every existing token must refer to an image owned by this product.
 */
export function resolveProductImageLayout(
  input: {
    readonly existingImages: readonly ProductImage[];
    readonly uploadCount: number;
    readonly layout?: readonly ProductImageTarget[] | null;
    readonly primary?: ProductImageTarget | null;
    readonly allowEmpty: boolean;
  },
  locale: Locale = DEFAULT_LOCALE,
): ResolveProductImageLayoutResult {
  const messages = getMessages(locale);
  const existingById = new Map(
    input.existingImages.map((image) => [image.id, image]),
  );
  const defaultLayout: ProductImageTarget[] = [
    ...input.existingImages.map(
      (image): ProductImageTarget => ({ kind: 'existing', id: image.id }),
    ),
    ...Array.from({ length: input.uploadCount }, (_, uploadIndex) => ({
      kind: 'new' as const,
      uploadIndex,
    })),
  ];
  const layout = input.layout ?? defaultLayout;

  if (layout.length > MAX_PRODUCT_IMAGE_COUNT) {
    return {
      valid: false,
      error: interpolate(messages.images.tooMany, {
        max: MAX_PRODUCT_IMAGE_COUNT,
      }),
    };
  }

  if (layout.length === 0) {
    if (input.allowEmpty) {
      return { valid: true, items: [] };
    }

    return { valid: false, error: messages.product.imageRequired };
  }

  const usedKeys = new Set<string>();
  const usedExistingIds = new Set<string>();
  const usedUploadIndexes = new Set<number>();
  const resolvedTargets: Array<{
    readonly target: ProductImageTarget;
    readonly existingImage?: ProductImage;
  }> = [];

  for (const target of layout) {
    const key = targetKey(target);

    if (usedKeys.has(key)) {
      return { valid: false, error: messages.images.invalidSelection };
    }

    if (target.kind === 'existing') {
      const existingImage = existingById.get(target.id);

      if (!existingImage) {
        return { valid: false, error: messages.images.invalidSelection };
      }

      usedExistingIds.add(target.id);
      resolvedTargets.push({ target, existingImage });
    } else {
      if (
        !Number.isInteger(target.uploadIndex) ||
        target.uploadIndex < 0 ||
        target.uploadIndex >= input.uploadCount
      ) {
        return { valid: false, error: messages.images.invalidSelection };
      }

      usedUploadIndexes.add(target.uploadIndex);
      resolvedTargets.push({ target });
    }

    usedKeys.add(key);
  }

  if (usedUploadIndexes.size !== input.uploadCount) {
    return { valid: false, error: messages.images.invalidSelection };
  }

  const primaryTarget = input.primary ?? layout[0];

  if (!primaryTarget) {
    return { valid: false, error: messages.images.primaryInvalid };
  }

  const primaryKey = targetKey(primaryTarget);

  if (!usedKeys.has(primaryKey)) {
    return { valid: false, error: messages.images.primaryInvalid };
  }

  // Keep the unused-set check explicit so future layout defaults cannot
  // silently retain duplicate existing ids.
  if (usedExistingIds.size !== resolvedTargets.filter((item) => item.target.kind === 'existing').length) {
    return { valid: false, error: messages.images.invalidSelection };
  }

  return {
    valid: true,
    items: resolvedTargets.map((item, displayOrder) => ({
      kind: item.target.kind,
      ...(item.existingImage ? { existingImage: item.existingImage } : {}),
      ...(item.target.kind === 'new'
        ? { uploadIndex: item.target.uploadIndex }
        : {}),
      displayOrder,
      isPrimary: targetKey(item.target) === primaryKey,
    })),
  };
}

/**
 * Legacy single-image validation helper retained for compatibility with
 * existing callers and category/subcategory patterns.
 */
export function validateProductInput(
  input: {
    readonly mainCategoryId: string;
    readonly subcategoryId: string;
    readonly name: string;
    readonly description: string;
    readonly price: string;
    readonly sortOrder: string;
    readonly image: ProductImageInput | null;
    readonly imageRequired: boolean;
  },
  locale: Locale = DEFAULT_LOCALE,
): ValidateProductInputResult {
  const baseResult = validateProductFields(input, locale);
  const fieldErrors: ProductFieldErrors = baseResult.valid
    ? {}
    : { ...baseResult.fieldErrors };
  const messages = getMessages(locale);
  const imageResult = validateImageInput(input.image, {
    required: input.imageRequired,
  });
  let image: ValidatedImage | null = null;

  if (imageResult.valid) {
    image = imageResult.image;
  } else {
    fieldErrors.image = getImageErrorMessage(
      imageResult.reason,
      locale,
      messages.product.imageRequired,
    );
  }

  if (!baseResult.valid || Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors };
  }

  return {
    valid: true,
    value: {
      ...baseResult.value,
      image,
    },
  };
}
