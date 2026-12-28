'use client';

import { useEffect } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import { AlertIcon, RefreshIcon } from '@/presentation/components/admin/icons';
import { useDocumentLocale } from '@/presentation/i18n/client';

interface MainCategoriesErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function MainCategoriesError({
  error,
  reset,
}: MainCategoriesErrorProps) {
  const locale = useDocumentLocale();
  const t = getDictionary(locale).admin;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-600">
          {t.errors.catalogEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          {t.errors.mainCategoriesTitle}
        </h1>
      </div>

      <section
        role="alert"
        className="rounded-2xl border border-red-200 bg-white px-6 py-14 text-center shadow-sm shadow-stone-200/60"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-inset ring-red-100">
          <AlertIcon className="size-5" />
        </div>
        <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
          {t.errors.mainCategoriesHeading}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
          {t.errors.mainCategoriesDescription}
        </p>
        {error.digest ? (
          <p className="mt-2 text-xs text-slate-400">
            {t.common.reference} <bdi>{error.digest}</bdi>
          </p>
        ) : null}
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <RefreshIcon className="size-4" />
          {t.common.tryAgain}
        </button>
      </section>
    </div>
  );
}
