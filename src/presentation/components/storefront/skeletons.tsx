'use client';

import { getDictionary } from '@/i18n/dictionary';
import { useDocumentLocale } from '@/presentation/i18n/client';

function SkeletonPulse({ className }: { readonly className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-full bg-sf-surface-accent/55 motion-reduce:animate-none ${className}`}
    />
  );
}

const GRID_CLASS =
  'grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7';

export function CategoryGridSkeleton({ count = 6 }: { readonly count?: number }) {
  const locale = useDocumentLocale();
  const t = getDictionary(locale).storefront.loading;

  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">{t.categories}</span>
      <ul role="list" className={GRID_CLASS}>
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            aria-hidden="true"
            className="min-w-0 overflow-hidden rounded-2xl border border-sf-border/45 bg-sf-surface shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
          >
            <div className="aspect-[4/3] w-full animate-pulse bg-sf-surface-accent/45 motion-reduce:animate-none" />
            <div className="px-3 py-3 sm:px-5 sm:py-4">
              <SkeletonPulse className="h-5 w-2/3" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { readonly count?: number }) {
  const locale = useDocumentLocale();
  const t = getDictionary(locale).storefront.loading;

  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">{t.products}</span>
      <ul role="list" className={GRID_CLASS}>
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            aria-hidden="true"
            className="min-w-0 overflow-hidden rounded-2xl border border-sf-border/45 bg-sf-surface shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
          >
            <div className="aspect-square w-full animate-pulse bg-sf-surface-accent/45 motion-reduce:animate-none" />
            <div className="space-y-2 px-3 py-3 sm:space-y-3 sm:px-5 sm:py-5">
              <SkeletonPulse className="h-5 w-3/4" />
              <SkeletonPulse className="h-4 w-24 max-w-full" />
              <div
                aria-hidden="true"
                className="h-10 w-full animate-pulse rounded-xl bg-sf-surface-accent/40 motion-reduce:animate-none"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BreadcrumbsSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-2">
      <SkeletonPulse className="h-4 w-14" />
      <span className="text-sf-border">/</span>
      <SkeletonPulse className="h-4 w-28" />
    </div>
  );
}

export function PageHeadingSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <SkeletonPulse className="h-3 w-24" />
      <div className="h-10 w-2/3 max-w-md animate-pulse rounded-2xl bg-sf-surface-accent/55 motion-reduce:animate-none" />
      <SkeletonPulse className="h-4 w-full max-w-lg" />
    </div>
  );
}
