import { BreadcrumbsSkeleton } from '@/presentation/components/storefront/skeletons';
import { getI18n } from '@/presentation/i18n/server';

export default async function ProductLoading() {
  const { t } = await getI18n();

  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <span className="sr-only">{t.storefront.loading.product}</span>
      <BreadcrumbsSkeleton />
      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
        <div
          aria-hidden="true"
          className="aspect-square w-full animate-pulse rounded-3xl border border-sf-border/45 bg-sf-surface-accent/45 motion-reduce:animate-none"
        />
        <div
          aria-hidden="true"
          className="space-y-4 rounded-3xl border border-sf-border/45 bg-sf-surface p-6 sm:p-8"
        >
          <div className="h-4 w-24 animate-pulse rounded-full bg-sf-surface-accent/55 motion-reduce:animate-none" />
          <div className="h-10 w-2/3 animate-pulse rounded-2xl bg-sf-surface-accent/55 motion-reduce:animate-none" />
          <div className="h-8 w-40 animate-pulse rounded-full bg-sf-surface-accent/55 motion-reduce:animate-none" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-sf-surface-accent/40 motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
