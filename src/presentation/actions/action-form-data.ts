import type { RawImageInput } from '@/application/shared/validation';

export function readFormField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

export async function readImageFile(
  formData: FormData,
  fieldName = 'image',
): Promise<RawImageInput | null> {
  const value = formData.get(fieldName);

  // Accept only a real multipart File input. Client-provided storage paths or
  // text values under the same field name are ignored.
  if (
    typeof File === 'undefined' ||
    !(value instanceof File) ||
    value.size === 0
  ) {
    return null;
  }

  const bytes = new Uint8Array(await value.arrayBuffer());

  if (bytes.byteLength === 0) {
    return null;
  }

  return {
    bytes,
    declaredMimeType: value.type,
  };
}
