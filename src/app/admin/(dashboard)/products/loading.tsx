'use client';

import { getDictionary } from '@/i18n/dictionary';
import { useDocumentLocale } from '@/presentation/i18n/client';

export default function ProductsLoading() {
  const locale = useDocumentLocale();
  const t = getDictionary(locale).admin;

  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t.loading.products}</span>

      <div className="animate-pulse space-y-3">
        <div className="h-3 w-20 rounded-full bg-stone-200" />
        <div className="h-10 w-64 rounded-xl bg-stone-200" />
        <div className="h-4 w-full max-w-xl rounded-full bg-stone-200" />
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm shadow-stone-200/60">
        <div className="grid animate-pulse gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-11 rounded-xl bg-stone-100 sm:col-span-2" />
          <div className="h-11 rounded-xl bg-stone-100" />
          <div className="h-11 rounded-xl bg-stone-100" />
          <div className="h-11 rounded-xl bg-stone-100" />
          <div className="h-11 rounded-xl bg-stone-100" />
          <div className="h-11 rounded-xl bg-stone-100 sm:col-span-2" />
        </div>
        <div className="mt-4 flex justify-between border-t border-stone-100 pt-4">
          <div className="h-4 w-24 animate-pulse rounded-full bg-stone-100" />
          <div className="h-4 w-44 animate-pulse rounded-full bg-stone-100" />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm shadow-stone-200/60">
        <div className="h-11 border-b border-stone-200 bg-stone-50" />
        <div className="divide-y divide-stone-100">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex animate-pulse items-center gap-4 px-5 py-4">
              <div className="size-14 shrink-0 rounded-xl bg-stone-100" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-1/3 rounded-full bg-stone-100" />
                <div className="h-3 w-1/4 rounded-full bg-stone-100" />
              </div>
              <div className="hidden h-8 w-40 rounded-lg bg-stone-100 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
