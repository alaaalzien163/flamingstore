import {
  MAX_ENTITY_NAME_LENGTH,
  isValidUuid,
  parseSortOrder,
  validateImageInput,
  type ImageValidationFailureReason,
  type RawImageInput,
  type ValidatedImage,
} from '@/application/shared/validation';
import { interpolate } from '@/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';

export { isValidUuid };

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
    'mainCategoryId' | 'subcategoryId' | 'name' | 'price' | 'image' | 'sortOrder',
    string
  >
>;

export type ProductImageInput = RawImageInput;

export interface ValidatedProductFields {
  readonly mainCategoryId: string;
  readonly subcategoryId: string;
  readonly name: string;
  readonly description: string | null;
  readonly price: string | null;
  readonly sortOrder: number;
  readonly image: ValidatedImage | null;
}

export type ValidateProductFieldsResult =
  | { readonly valid: true; readonly value: ValidatedProductFields }
  | { readonly valid: false; readonly fieldErrors: ProductFieldErrors };

export type ProductPriceValidationResult =
  | { readonly valid: true; readonly value: string | null }
  | { readonly valid: false; readonly error: string };

function getImageErrorMessage(
  reason: ImageValidationFailureReason,
  locale: Locale,
): string {
  const messages = getMessages(locale);

  switch (reason) {
    case 'missing':
      return messages.product.imageRequired;
    case 'too-large':
      return messages.images.tooLarge;
    case 'unsupported-type':
      return messages.images.unsupportedType;
    case 'invalid-content':
      return messages.images.invalidContent;
  }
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

  const imageResult = validateImageInput(input.image, {
    required: input.imageRequired,
  });
  let image: ValidatedImage | null = null;

  if (imageResult.valid) {
    image = imageResult.image;
  } else {
    fieldErrors.image = getImageErrorMessage(imageResult.reason, locale);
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
      image,
    },
  };
}
