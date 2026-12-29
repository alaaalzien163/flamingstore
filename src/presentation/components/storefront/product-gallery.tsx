'use client';

import { useRef, useState } from 'react';
import { interpolate } from '@/i18n/format';
import { getDictionary } from '@/i18n/dictionary';
import { getTextDirection, type Locale } from '@/i18n/locales';
import { StorefrontImage } from './storefront-image';

export interface ProductGalleryImage {
  readonly id: string;
  readonly url: string | null;
  readonly isPrimary: boolean;
}

interface ProductGalleryProps {
  readonly productName: string;
  readonly images: readonly ProductGalleryImage[];
  readonly locale: Locale;
}

function GalleryChevron({
  direction,
  className,
}: {
  readonly direction: 'left' | 'right';
  readonly className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={direction === 'left' ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'} />
    </svg>
  );
}

/**
 * Product detail gallery: one large main image with a vertical thumbnail rail
 * on the inline-start side on desktop (right in Arabic RTL, left in English
 * LTR) and a horizontal thumbnail strip below on mobile. Navigation and swipe
 * direction follow the active reading direction while the image order itself
 * never reverses when the locale changes.
 */
export function ProductGallery({
  productName,
  images,
  locale,
}: ProductGalleryProps) {
  const copy = getDictionary(locale).storefront.product;
  const direction = getTextDirection(locale);
  const isRtl = direction === 'rtl';
  const [activeIndex, setActiveIndex] = useState(() => {
    const primaryIndex = images.findIndex((image) => image.isPrimary);
    return primaryIndex >= 0 ? primaryIndex : 0;
  });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const total = images.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const activeImage = total > 0 ? images[safeIndex] : undefined;
  const hasMultiple = total > 1;
  const activate = (nextIndex: number) => {
    setActiveIndex(((nextIndex % total) + total) % total);
  };
  const step = (delta: number) => {
    activate(safeIndex + delta);
  };
  const activeLabel = activeImage
    ? interpolate(copy.imageAltNumbered, {
        name: productName,
        index: safeIndex + 1,
        total,
      })
    : interpolate(copy.imageAlt, { name: productName });

  const previousIcon = isRtl ? 'right' : 'left';
  const nextIcon = isRtl ? 'left' : 'right';

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (!hasMultiple) {
      return;
    }

    const touch = event.touches[0];

    if (!touch) {
      return;
    }

    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (!start || !hasMultiple) {
      return;
    }

    const touch = event.changedTouches[0];

    if (!touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY)) {
      return;
    }

    // In LTR the next image enters from the right (swipe left); in RTL the
    // next image enters from the left (swipe right), matching reading order.
    const movedToNext = isRtl ? deltaX > 0 : deltaX < 0;
    step(movedToNext ? 1 : -1);
  }

  const mainImage = (
    <div
      className="relative aspect-square w-full min-w-0 flex-1 touch-pan-y select-none overflow-hidden rounded-3xl border border-sf-border/55 bg-gradient-to-b from-sf-surface-secondary to-sf-surface shadow-[0_18px_45px_rgba(0,0,0,0.28)]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onDragStart={(event) => event.preventDefault()}
    >
      <div
        key={activeImage?.id ?? 'fallback'}
        className="sf-gallery-reveal absolute inset-0"
      >
        <StorefrontImage
          src={activeImage?.url ?? null}
          alt={activeLabel}
          sizes="(min-width: 1024px) 620px, 100vw"
          eager
          highPriority
          imageClassName="object-cover"
        />
      </div>

      {hasMultiple ? (
        <>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={copy.previousImageAria}
            className="absolute start-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-sf-border/70 bg-sf-background/75 text-sf-text-primary shadow-lg backdrop-blur-sm transition hover:border-sf-accent hover:bg-sf-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent motion-reduce:transition-none"
          >
            <GalleryChevron direction={previousIcon} className="size-5" />
          </button>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label={copy.nextImageAria}
            className="absolute end-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-sf-border/70 bg-sf-background/75 text-sf-text-primary shadow-lg backdrop-blur-sm transition hover:border-sf-accent hover:bg-sf-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent motion-reduce:transition-none"
          >
            <GalleryChevron direction={nextIcon} className="size-5" />
          </button>

          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <span
              aria-live="polite"
              className="rounded-full border border-sf-border/60 bg-sf-background/75 px-3 py-1 text-xs font-semibold tabular-nums text-sf-text-primary backdrop-blur-sm"
            >
              {interpolate(copy.imageCounter, {
                current: safeIndex + 1,
                total,
              })}
            </span>
          </div>
        </>
      ) : null}
    </div>
  );

  if (!hasMultiple) {
    return (
      <div
        dir={direction}
        role="region"
        aria-label={copy.galleryLabel}
        className="min-w-0"
      >
        {mainImage}
      </div>
    );
  }

  return (
    <div
      dir={direction}
      role="region"
      aria-roledescription="carousel"
      aria-label={copy.galleryLabel}
      className="flex min-w-0 flex-col gap-3 md:flex-row md:items-start md:gap-4"
    >
      <div className="order-2 flex w-full max-w-full items-center gap-2 overflow-x-auto pb-1 md:order-1 md:w-20 md:shrink-0 md:flex-col md:items-stretch md:overflow-visible md:pb-0">
        {images.map((image, index) => {
          const selected = index === safeIndex;

          return (
            <button
              key={image.id}
              type="button"
              onClick={() => activate(index)}
              aria-label={interpolate(copy.showImageAria, {
                index: index + 1,
                total,
                name: productName,
              })}
              aria-pressed={selected}
              className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl border bg-sf-surface transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sf-background motion-reduce:transition-none md:w-full ${
                selected
                  ? 'border-sf-accent opacity-100 shadow-[0_0_0_3px_rgba(196,178,139,0.22)]'
                  : 'border-sf-border/50 opacity-65 hover:border-sf-border hover:opacity-100'
              }`}
            >
              <StorefrontImage
                src={image.url}
                alt={interpolate(copy.imageAltNumbered, {
                  name: productName,
                  index: index + 1,
                  total,
                })}
                sizes="80px"
                imageClassName="object-cover"
              />
            </button>
          );
        })}
      </div>

      <div className="order-1 min-w-0 md:order-2 md:flex-1">{mainImage}</div>
    </div>
  );
}
