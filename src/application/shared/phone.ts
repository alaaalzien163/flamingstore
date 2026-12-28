/**
 * Normalizes an international phone number into digits only.
 *
 * Spaces, plus signs, parentheses, hyphens, and dots are accepted as
 * formatting. A leading "00" international prefix is removed. The result must
 * be 7–15 digits; no digits are invented or padded when the input is invalid.
 */
export function normalizePhoneNumber(
  rawNumber: string | null | undefined,
): string | null {
  const trimmed = rawNumber?.trim();

  if (!trimmed || !/^[0-9+\s().-]+$/.test(trimmed)) {
    return null;
  }

  let digits = trimmed.replace(/\D/g, '');

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  if (digits.length < 7 || digits.length > 15) {
    return null;
  }

  return digits;
}
