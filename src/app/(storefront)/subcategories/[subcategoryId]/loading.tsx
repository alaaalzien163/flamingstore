import {
  BreadcrumbsSkeleton,
  PageHeadingSkeleton,
  ProductGridSkeleton,
} from '@/presentation/components/storefront/skeletons';

export default function SubcategoryLoading() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <BreadcrumbsSkeleton />
      <div className="mt-7">
        <PageHeadingSkeleton />
      </div>
      <div className="mt-10 space-y-6">
        <div
          aria-hidden="true"
          className="h-7 w-36 animate-pulse rounded-full bg-sf-surface-accent/55 motion-reduce:animate-none"
        />
        <ProductGridSkeleton />
      </div>
    </div>
  );
}
