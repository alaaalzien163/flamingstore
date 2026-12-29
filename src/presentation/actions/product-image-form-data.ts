import type { ProductImageTarget } from '@/application/products/validation';

export type ParsedProductImageLayout =
  | { readonly ok: true; readonly layout: readonly ProductImageTarget[] | null }
  | { readonly ok: false };

export type ParsedProductPrimaryImage =
  | { readonly ok: true; readonly primary: ProductImageTarget | null }
  | { readonly ok: false };

function parseTargetToken(token: string): ProductImageTarget | null {
  const separatorIndex = token.indexOf(':');

  if (separatorIndex <= 0) {
    return null;
  }

  const kind = token.slice(0, separatorIndex);
  const value = token.slice(separatorIndex + 1);

  if (!value || value.trim() !== value) {
    return null;
  }

  if (kind === 'existing') {
    if (value === 'new' || value === 'existing') {
      return null;
    }

    return { kind: 'existing', id: value };
  }

  if (kind === 'new') {
    if (!/^(0|[1-9]\d*)$/.test(value)) {
      return null;
    }

    const uploadIndex = Number(value);

    if (!Number.isSafeInteger(uploadIndex)) {
      return null;
    }

    return { kind: 'new', uploadIndex };
  }

  return null;
}

export function readProductImageLayout(
  formData: FormData,
): ParsedProductImageLayout {
  const raw = formData.get('imageLayout');

  if (raw === null) {
    return { ok: true, layout: null };
  }

  if (typeof raw !== 'string') {
    return { ok: false };
  }

  if (raw.trim() === '') {
    return { ok: true, layout: null };
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false };
  }

  if (!Array.isArray(parsed)) {
    return { ok: false };
  }

  const layout: ProductImageTarget[] = [];

  for (const item of parsed) {
    if (typeof item !== 'string') {
      return { ok: false };
    }

    const target = parseTargetToken(item);

    if (!target) {
      return { ok: false };
    }

    layout.push(target);
  }

  return { ok: true, layout };
}

export function readProductPrimaryImage(
  formData: FormData,
): ParsedProductPrimaryImage {
  const raw = formData.get('primaryImage');

  if (raw === null || raw === '') {
    return { ok: true, primary: null };
  }

  if (typeof raw !== 'string') {
    return { ok: false };
  }

  const target = parseTargetToken(raw);

  if (!target) {
    return { ok: false };
  }

  return { ok: true, primary: target };
}
