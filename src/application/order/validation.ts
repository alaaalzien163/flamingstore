import { normalizePhoneNumber } from '@/application/shared/phone';
import { interpolate } from '@/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import type { CustomerCheckoutInfo } from '@/domain/entities/order';

export const MAX_CUSTOMER_NAME_LENGTH = 100;
export const MAX_CUSTOMER_CITY_LENGTH = 100;
export const MAX_CUSTOMER_ADDRESS_LENGTH = 250;
export const MAX_CUSTOMER_NOTES_LENGTH = 500;
export const MAX_CUSTOMER_PHONE_LENGTH = 40;

export interface CustomerFieldErrors {
  readonly fullName?: string;
  readonly phoneNumber?: string;
  readonly city?: string;
  readonly address?: string;
  readonly notes?: string;
}

export interface CustomerInfoInput {
  readonly fullName: string;
  readonly phoneNumber: string;
  readonly city: string;
  readonly address: string;
  readonly notes: string;
}

export type CustomerValidationResult =
  | { readonly valid: true; readonly value: CustomerCheckoutInfo }
  | { readonly valid: false; readonly fieldErrors: CustomerFieldErrors };

/**
 * Validates checkout customer information. Required fields are trimmed;
 * optional fields become null when blank. The phone number keeps the entered
 * formatting for the WhatsApp message while being validated as an
 * international number.
 */
export function validateCustomerInfo(
  input: CustomerInfoInput,
  locale: Locale = DEFAULT_LOCALE,
): CustomerValidationResult {
  const fullName = input.fullName.trim();
  const phoneNumber = input.phoneNumber.trim();
  const city = input.city.trim();
  const address = input.address.trim();
  const notes = input.notes.trim();
  const messages = getMessages(locale);
  const fieldErrors: {
    fullName?: string;
    phoneNumber?: string;
    city?: string;
    address?: string;
    notes?: string;
  } = {};

  if (!fullName) {
    fieldErrors.fullName = messages.customer.fullNameRequired;
  } else if (fullName.length > MAX_CUSTOMER_NAME_LENGTH) {
    fieldErrors.fullName = interpolate(messages.customer.fullNameTooLong, {
      max: MAX_CUSTOMER_NAME_LENGTH,
    });
  }

  if (!phoneNumber) {
    fieldErrors.phoneNumber = messages.customer.phoneRequired;
  } else if (phoneNumber.length > MAX_CUSTOMER_PHONE_LENGTH) {
    fieldErrors.phoneNumber = messages.customer.phoneTooLong;
  } else if (!/^[0-9+\s().-]+$/.test(phoneNumber)) {
    fieldErrors.phoneNumber = messages.customer.phoneInvalidFormat;
  } else if (!normalizePhoneNumber(phoneNumber)) {
    fieldErrors.phoneNumber = messages.customer.phoneInvalidInternational;
  }

  if (!city) {
    fieldErrors.city = messages.customer.cityRequired;
  } else if (city.length > MAX_CUSTOMER_CITY_LENGTH) {
    fieldErrors.city = interpolate(messages.customer.cityTooLong, {
      max: MAX_CUSTOMER_CITY_LENGTH,
    });
  }

  if (address.length > MAX_CUSTOMER_ADDRESS_LENGTH) {
    fieldErrors.address = interpolate(messages.customer.addressTooLong, {
      max: MAX_CUSTOMER_ADDRESS_LENGTH,
    });
  }

  if (notes.length > MAX_CUSTOMER_NOTES_LENGTH) {
    fieldErrors.notes = interpolate(messages.customer.notesTooLong, {
      max: MAX_CUSTOMER_NOTES_LENGTH,
    });
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors };
  }

  return {
    valid: true,
    value: {
      fullName,
      phoneNumber,
      city,
      address: address || null,
      notes: notes || null,
    },
  };
}
