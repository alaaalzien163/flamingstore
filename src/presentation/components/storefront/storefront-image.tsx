'use client';

import Image from 'next/image';
import { useState } from 'react';
import { FlameIcon, ImagePlaceholderIcon } from './storefront-icons';

export type StorefrontImageVariant = 'default' | 'logo' | 'hero';

interface StorefrontImageProps {
  readonly src: string | null;
  readonly alt: string;
  readonly sizes: string;
  readonly eager?: boolean;
  readonly highPriority?: boolean;
  readonly variant?: StorefrontImageVariant;
  readonly imageClassName?: string;
}

const SUPABASE_IMAGE_PATH_PREFIX =
  '/storage/v1/object/public/flamingstore-images/';

let cachedSupabaseOrigin: string | null | undefined;

function getSupabaseOrigin(): string | null {
  if (cachedSupabaseOrigin !== undefined) {
    return cachedSupabaseOrigin;
  }

  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();

  if (!rawUrl) {
    cachedSupabaseOrigin = null;
    return cachedSupabaseOrigin;
  }

  try {
    const url = new URL(rawUrl);
    cachedSupabaseOrigin =
      url.protocol === 'https:' || url.protocol === 'http:'
        ? url.origin
        : null;
  } catch {
    cachedSupabaseOrigin = null;
  }

  return cachedSupabaseOrigin;
}

/**
 * True only for images in the configured Supabase Storage public bucket.
 * These are served directly from Supabase instead of through Next.js's
 * /_next/image optimizer, whose server-side upstream fetch can time out for
 * Storage responses. Any other image keeps normal Next.js optimization.
 */
export function isSupabaseStorageImageUrl(src: string): boolean {
  const supabaseOrigin = getSupabaseOrigin();

  if (!supabaseOrigin) {
    return false;
  }

  try {
    const url = new URL(src);
    return (
      url.origin === supabaseOrigin &&
      url.pathname.startsWith(SUPABASE_IMAGE_PATH_PREFIX)
    );
  } catch {
    return false;
  }
}

const FALLBACK_CLASSES: Readonly<Record<StorefrontImageVariant, string>> = {
  default:
    'bg-gradient-to-br from-sf-surface-secondary via-sf-surface to-sf-background text-sf-gold-border',
  logo: 'bg-gradient-to-br from-sf-surface-accent via-sf-surface-secondary to-sf-background text-sf-gold-light',
  hero: 'bg-gradient-to-br from-sf-background via-sf-surface to-sf-surface-accent text-sf-gold',
};

/**
 * Renders a public Storage image with responsive Next.js optimization and a
 * graceful fallback when the path is missing or the image fails to load.
 * Supabase Storage public-bucket URLs are rendered with `unoptimized` so the
 * browser fetches them directly from Supabase instead of through Next.js's
 * image optimizer, whose upstream fetch can time out. The parent element
 * supplies the aspect ratio and relative positioning so images never cause
 * layout shift.
 */
export function StorefrontImage({
  src,
  alt,
  sizes,
  eager = false,
  highPriority = false,
  variant = 'default',
  imageClassName = 'object-cover',
}: StorefrontImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const usableSrc = src && failedSrc !== src ? src : null;

  if (!usableSrc) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={`flex size-full items-center justify-center ${FALLBACK_CLASSES[variant]}`}
      >
        {variant === 'default' ? (
          <ImagePlaceholderIcon className="size-9 sm:size-10" />
        ) : (
          <FlameIcon
            className={
              variant === 'logo' ? 'size-3/5' : 'size-16 opacity-80 sm:size-20'
            }
          />
        )}
      </span>
    );
  }

  return (
    <Image
      src={usableSrc}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={isSupabaseStorageImageUrl(usableSrc)}
      loading={eager || highPriority ? 'eager' : 'lazy'}
      fetchPriority={highPriority ? 'high' : undefined}
      onError={() => setFailedSrc(usableSrc)}
      className={imageClassName}
    />
  );
}
