import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';

export const MAX_ENTITY_NAME_LENGTH = 120;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_SEARCH_LENGTH = 100;

const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SortOrderValidationResult =
  | { readonly valid: true; readonly value: number }
  | { readonly valid: false; readonly error: string };

export function isValidUuid(value: string): boolean {
  return UUID_PATTERN.test(value.trim());
}

export function parseSortOrder(
  rawValue: string,
  locale: Locale = DEFAULT_LOCALE,
): SortOrderValidationResult {
  const rawSortOrder = rawValue.trim();
  const messages = getMessages(locale);

  if (!/^-?\d+$/.test(rawSortOrder)) {
    return { valid: false, error: messages.shared.sortOrderWholeNumber };
  }

  const parsedSortOrder = Number(rawSortOrder);

  if (
    !Number.isSafeInteger(parsedSortOrder) ||
    parsedSortOrder < INT32_MIN ||
    parsedSortOrder > INT32_MAX
  ) {
    return { valid: false, error: messages.shared.sortOrderOutOfRange };
  }

  return { valid: true, value: parsedSortOrder };
}

export type SupportedImageMimeType = 'image/jpeg' | 'image/png' | 'image/webp';
export type ImageExtension = 'jpg' | 'png' | 'webp';

const EXTENSION_BY_MIME: Record<SupportedImageMimeType, ImageExtension> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export interface RawImageInput {
  readonly bytes: Uint8Array;
  readonly declaredMimeType: string;
}

export interface ValidatedImage {
  readonly bytes: Uint8Array;
  readonly contentType: SupportedImageMimeType;
  readonly extension: ImageExtension;
}

export type ImageValidationFailureReason =
  | 'missing'
  | 'too-large'
  | 'unsupported-type'
  | 'invalid-content';

export type ImageValidationResult =
  | { readonly valid: true; readonly image: ValidatedImage | null }
  | { readonly valid: false; readonly reason: ImageValidationFailureReason };

function isSupportedImageMimeType(
  value: string,
): value is SupportedImageMimeType {
  return value === 'image/jpeg' || value === 'image/png' || value === 'image/webp';
}

function detectImageMimeType(
  bytes: Uint8Array,
): SupportedImageMimeType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

/**
 * Validates an image selected through a multipart file input. The declared
 * MIME type must be supported and match the file's magic bytes; the
 * extension is derived only from the validated MIME type.
 */
export function validateImageInput(
  input: RawImageInput | null | undefined,
  options: { readonly required: boolean },
): ImageValidationResult {
  if (!input || input.bytes.byteLength === 0) {
    if (options.required) {
      return { valid: false, reason: 'missing' };
    }

    return { valid: true, image: null };
  }

  if (input.bytes.byteLength > MAX_IMAGE_BYTES) {
    return { valid: false, reason: 'too-large' };
  }

  const declaredMimeType = input.declaredMimeType.trim().toLowerCase();

  if (!isSupportedImageMimeType(declaredMimeType)) {
    return { valid: false, reason: 'unsupported-type' };
  }

  const detectedMimeType = detectImageMimeType(input.bytes);

  if (!detectedMimeType || detectedMimeType !== declaredMimeType) {
    return { valid: false, reason: 'invalid-content' };
  }

  return {
    valid: true,
    image: {
      bytes: input.bytes,
      contentType: detectedMimeType,
      extension: EXTENSION_BY_MIME[detectedMimeType],
    },
  };
}
