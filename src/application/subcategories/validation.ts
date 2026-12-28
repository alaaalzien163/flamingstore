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

export const MAX_SUBCATEGORY_NAME_LENGTH = MAX_ENTITY_NAME_LENGTH;

export function getSubcategoryNameConflictMessage(
  locale: Locale = DEFAULT_LOCALE,
): string {
  return getMessages(locale).subcategory.nameConflict;
}

export function getSubcategoryParentMissingMessage(
  locale: Locale = DEFAULT_LOCALE,
): string {
  return getMessages(locale).subcategory.parentMissing;
}

export type SubcategoryFieldErrors = Partial<
  Record<'mainCategoryId' | 'name' | 'image' | 'sortOrder', string>
>;

export type SubcategoryImageInput = RawImageInput;

export interface ValidatedSubcategoryFields {
  readonly mainCategoryId: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly image: ValidatedImage | null;
}

export type ValidateSubcategoryFieldsResult =
  | { readonly valid: true; readonly value: ValidatedSubcategoryFields }
  | { readonly valid: false; readonly fieldErrors: SubcategoryFieldErrors };

function getImageErrorMessage(
  reason: ImageValidationFailureReason,
  locale: Locale,
): string {
  const messages = getMessages(locale);

  switch (reason) {
    case 'missing':
      return messages.subcategory.imageRequired;
    case 'too-large':
      return messages.images.tooLarge;
    case 'unsupported-type':
      return messages.images.unsupportedType;
    case 'invalid-content':
      return messages.images.invalidContent;
  }
}

export function validateSubcategoryInput(
  input: {
    readonly mainCategoryId: string;
    readonly name: string;
    readonly sortOrder: string;
    readonly image: SubcategoryImageInput | null;
    readonly imageRequired: boolean;
  },
  locale: Locale = DEFAULT_LOCALE,
): ValidateSubcategoryFieldsResult {
  const fieldErrors: SubcategoryFieldErrors = {};
  const messages = getMessages(locale);

  const rawMainCategoryId = input.mainCategoryId.trim();
  let mainCategoryId = '';

  if (!rawMainCategoryId) {
    fieldErrors.mainCategoryId = messages.subcategory.mainCategoryRequired;
  } else if (!isValidUuid(rawMainCategoryId)) {
    fieldErrors.mainCategoryId = messages.subcategory.mainCategoryInvalid;
  } else {
    mainCategoryId = rawMainCategoryId.toLowerCase();
  }

  const name = input.name.trim();

  if (!name) {
    fieldErrors.name = messages.subcategory.nameRequired;
  } else if (name.length > MAX_SUBCATEGORY_NAME_LENGTH) {
    fieldErrors.name = interpolate(messages.subcategory.nameTooLong, {
      max: MAX_SUBCATEGORY_NAME_LENGTH,
    });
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
    value: { mainCategoryId, name, sortOrder, image },
  };
}
