import { normalizePhoneNumber } from '@/application/shared/phone';
import {
  MAX_IMAGE_BYTES,
  validateImageInput,
  type ImageValidationFailureReason,
  type RawImageInput,
  type ValidatedImage,
} from '@/application/shared/validation';
import { isValidCurrencyCode } from '@/application/storefront/store-profile';
import { interpolate } from '@/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';

export const MAX_STORE_NAME_LENGTH = 100;
export const MAX_HERO_TITLE_LENGTH = 150;
export const MAX_HERO_DESCRIPTION_LENGTH = 600;
export const MAX_STORE_IMAGE_BYTES = MAX_IMAGE_BYTES;

export type StoreProfileFieldErrors = Partial<
  Record<
    | 'storeName'
    | 'logo'
    | 'heroTitle'
    | 'heroDescription'
    | 'heroImage'
    | 'whatsappNumber'
    | 'instagramUrl'
    | 'facebookUrl'
    | 'currencyCode',
    string
  >
>;

export type StoreProfileImageInput = RawImageInput;

export interface ValidateStoreProfileInput {
  readonly storeName: string;
  readonly logo: StoreProfileImageInput | null;
  readonly removeLogo: boolean;
  readonly heroTitle: string;
  readonly heroDescription: string;
  readonly heroImage: StoreProfileImageInput | null;
  readonly removeHeroImage: boolean;
  readonly whatsappNumber: string;
  readonly instagramUrl: string;
  readonly facebookUrl: string;
  readonly currencyCode: string;
}

export interface ValidatedStoreProfileFields {
  readonly storeName: string;
  readonly logo: ValidatedImage | null;
  readonly removeLogo: boolean;
  readonly heroTitle: string | null;
  readonly heroDescription: string | null;
  readonly heroImage: ValidatedImage | null;
  readonly removeHeroImage: boolean;
  readonly whatsappNumber: string | null;
  readonly instagramUrl: string | null;
  readonly facebookUrl: string | null;
  readonly currencyCode: string;
}

export type ValidateStoreProfileResult =
  | { readonly valid: true; readonly value: ValidatedStoreProfileFields }
  | { readonly valid: false; readonly fieldErrors: StoreProfileFieldErrors };

function getImageErrorMessage(
  reason: ImageValidationFailureReason,
  locale: Locale,
): string {
  const messages = getMessages(locale);

  switch (reason) {
    case 'missing':
      return messages.storeProfile.imageRequired;
    case 'too-large':
      return messages.images.tooLarge;
    case 'unsupported-type':
      return messages.images.unsupportedType;
    case 'invalid-content':
      return messages.images.invalidContent;
  }
}

type OptionalHttpsUrlResult =
  | { readonly valid: true; readonly value: string | null }
  | { readonly valid: false; readonly error: string };

function validateOptionalHttpsUrl(
  rawValue: string,
  linkLabel: string,
  locale: Locale,
): OptionalHttpsUrlResult {
  const trimmed = rawValue.trim();
  const messages = getMessages(locale);

  if (!trimmed) {
    return { valid: true, value: null };
  }

  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: interpolate(messages.storeProfile.urlComplete, {
        link: linkLabel,
      }),
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: messages.storeProfile.urlHttpsOnly,
    };
  }

  if (!parsed.hostname || !/^https:\/\//i.test(trimmed)) {
    return {
      valid: false,
      error: interpolate(messages.storeProfile.urlAbsoluteHttps, {
        link: linkLabel,
      }),
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: messages.storeProfile.urlNoCredentials,
    };
  }

  return { valid: true, value: parsed.toString() };
}

/**
 * Formats a stored WhatsApp number for the admin form as a readable
 * international value. Invalid stored content is returned as-is so the admin
 * can correct it; no missing digits are ever invented or substituted.
 */
export function formatWhatsAppNumberForForm(
  rawNumber: string | null | undefined,
): string {
  const trimmed = rawNumber?.trim() ?? '';

  if (!trimmed) {
    return '';
  }

  const normalized = normalizePhoneNumber(trimmed);
  return normalized ? `+${normalized}` : trimmed;
}

export function validateStoreProfileInput(
  input: ValidateStoreProfileInput,
  locale: Locale = DEFAULT_LOCALE,
): ValidateStoreProfileResult {
  const fieldErrors: StoreProfileFieldErrors = {};
  const messages = getMessages(locale);

  const storeName = input.storeName.trim();

  if (!storeName) {
    fieldErrors.storeName = messages.storeProfile.storeNameRequired;
  } else if (storeName.length > MAX_STORE_NAME_LENGTH) {
    fieldErrors.storeName = interpolate(messages.storeProfile.storeNameTooLong, {
      max: MAX_STORE_NAME_LENGTH,
    });
  }

  const trimmedHeroTitle = input.heroTitle.trim();
  let heroTitle: string | null = null;

  if (trimmedHeroTitle) {
    if (trimmedHeroTitle.length > MAX_HERO_TITLE_LENGTH) {
      fieldErrors.heroTitle = interpolate(
        messages.storeProfile.heroTitleTooLong,
        { max: MAX_HERO_TITLE_LENGTH },
      );
    } else {
      heroTitle = trimmedHeroTitle;
    }
  }

  const trimmedHeroDescription = input.heroDescription.trim();
  let heroDescription: string | null = null;

  if (trimmedHeroDescription) {
    if (trimmedHeroDescription.length > MAX_HERO_DESCRIPTION_LENGTH) {
      fieldErrors.heroDescription = interpolate(
        messages.storeProfile.heroDescriptionTooLong,
        { max: MAX_HERO_DESCRIPTION_LENGTH },
      );
    } else {
      heroDescription = trimmedHeroDescription;
    }
  }

  const logoResult = validateImageInput(input.logo, { required: false });
  let logo: ValidatedImage | null = null;

  if (logoResult.valid) {
    logo = logoResult.image;
  } else {
    fieldErrors.logo = getImageErrorMessage(logoResult.reason, locale);
  }

  const heroImageResult = validateImageInput(input.heroImage, {
    required: false,
  });
  let heroImage: ValidatedImage | null = null;

  if (heroImageResult.valid) {
    heroImage = heroImageResult.image;
  } else {
    fieldErrors.heroImage = getImageErrorMessage(heroImageResult.reason, locale);
  }

  const rawWhatsAppNumber = input.whatsappNumber.trim();
  let whatsappNumber: string | null = null;

  if (rawWhatsAppNumber) {
    const normalized = normalizePhoneNumber(rawWhatsAppNumber);

    if (!normalized) {
      fieldErrors.whatsappNumber = messages.storeProfile.whatsappInvalid;
    } else {
      whatsappNumber = normalized;
    }
  }

  const instagramResult = validateOptionalHttpsUrl(
    input.instagramUrl,
    'Instagram',
    locale,
  );
  let instagramUrl: string | null = null;

  if (instagramResult.valid) {
    instagramUrl = instagramResult.value;
  } else {
    fieldErrors.instagramUrl = instagramResult.error;
  }

  const facebookResult = validateOptionalHttpsUrl(
    input.facebookUrl,
    'Facebook',
    locale,
  );
  let facebookUrl: string | null = null;

  if (facebookResult.valid) {
    facebookUrl = facebookResult.value;
  } else {
    fieldErrors.facebookUrl = facebookResult.error;
  }

  const currencyCode = input.currencyCode.trim().toUpperCase();

  if (!isValidCurrencyCode(currencyCode)) {
    fieldErrors.currencyCode = messages.storeProfile.currencyInvalid;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors };
  }

  return {
    valid: true,
    value: {
      storeName,
      logo,
      removeLogo: logo ? false : input.removeLogo,
      heroTitle,
      heroDescription,
      heroImage,
      removeHeroImage: heroImage ? false : input.removeHeroImage,
      whatsappNumber,
      instagramUrl,
      facebookUrl,
      currencyCode,
    },
  };
}
