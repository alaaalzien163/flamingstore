import {
  MAX_ENTITY_NAME_LENGTH,
  MAX_IMAGE_BYTES,
  MAX_SEARCH_LENGTH,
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

export { isValidUuid, MAX_SEARCH_LENGTH };

export const MAX_CATEGORY_NAME_LENGTH = MAX_ENTITY_NAME_LENGTH;
export const MAX_CATEGORY_IMAGE_BYTES = MAX_IMAGE_BYTES;

export type MainCategoryFieldErrors = Partial<
  Record<'name' | 'image' | 'sortOrder', string>
>;

export type CategoryImageInput = RawImageInput;
export type ValidatedCategoryImage = ValidatedImage;

export interface ValidatedCategoryFields {
  readonly name: string;
  readonly sortOrder: number;
  readonly image: ValidatedCategoryImage | null;
}

export type ValidateCategoryFieldsResult =
  | { readonly valid: true; readonly value: ValidatedCategoryFields }
  | { readonly valid: false; readonly fieldErrors: MainCategoryFieldErrors };

function getImageErrorMessage(
  reason: ImageValidationFailureReason,
  locale: Locale,
): string {
  const messages = getMessages(locale);

  switch (reason) {
    case 'missing':
      return messages.mainCategory.imageRequired;
    case 'too-large':
      return messages.images.tooLarge;
    case 'unsupported-type':
      return messages.images.unsupportedType;
    case 'invalid-content':
      return messages.images.invalidContent;
  }
}

export function validateMainCategoryInput(
  input: {
    readonly name: string;
    readonly sortOrder: string;
    readonly image: CategoryImageInput | null;
    readonly imageRequired: boolean;
  },
  locale: Locale = DEFAULT_LOCALE,
): ValidateCategoryFieldsResult {
  const fieldErrors: MainCategoryFieldErrors = {};
  const messages = getMessages(locale);

  const name = input.name.trim();

  if (!name) {
    fieldErrors.name = messages.mainCategory.nameRequired;
  } else if (name.length > MAX_CATEGORY_NAME_LENGTH) {
    fieldErrors.name = interpolate(messages.mainCategory.nameTooLong, {
      max: MAX_CATEGORY_NAME_LENGTH,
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
  let image: ValidatedCategoryImage | null = null;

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
    value: { name, sortOrder, image },
  };
}
