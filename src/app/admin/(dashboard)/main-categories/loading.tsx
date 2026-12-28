'use client';

import { getDictionary } from '@/i18n/dictionary';
import { useDocumentLocale } from '@/presentation/i18n/client';

export default function MainCategoriesLoading() {
  const locale = useDocumentLocale();
  const t = getDictionary(locale).admin;

  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t.loading.mainCategories}</span>

      <div className="animate-pulse space-y-3">
        <div className="h-3 w-20 rounded-full bg-admin-border-soft" />
        <div className="h-10 w-64 rounded-xl bg-admin-border-soft" />
        <div className="h-4 w-full max-w-xl rounded-full bg-admin-border-soft" />
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-admin-border-soft bg-admin-surface p-5 shadow-sm shadow-black/5 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-11 w-full max-w-md animate-pulse rounded-xl bg-admin-surface-soft" />
        <div className="h-4 w-24 animate-pulse rounded-full bg-admin-surface-soft" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-admin-border-soft bg-admin-surface shadow-sm shadow-black/5">
        <div className="h-11 border-b border-admin-border-soft bg-admin-surface-soft" />
        <div className="divide-y divide-admin-border-soft">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex animate-pulse items-center gap-4 px-5 py-4"
            >
              <div className="size-14 shrink-0 rounded-xl bg-admin-surface-soft" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-1/3 rounded-full bg-admin-surface-soft" />
                <div className="h-3 w-1/5 rounded-full bg-admin-surface-soft" />
              </div>
              <div className="hidden h-8 w-32 rounded-lg bg-admin-surface-soft sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
