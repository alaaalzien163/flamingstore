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
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-olive">
          {t.errors.catalogEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-admin-ink sm:text-4xl">
          {t.errors.mainCategoriesTitle}
        </h1>
      </div>

      <section
        role="alert"
        className="admin-card border-[#e8b8ad] px-6 py-14 text-center"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#fbedea] text-[#a13326] ring-1 ring-inset ring-[#f3d5cf]">
          <AlertIcon className="size-5" />
        </div>
        <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
          {t.errors.mainCategoriesHeading}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
          {t.errors.mainCategoriesDescription}
        </p>
        {error.digest ? (
          <p className="mt-2 text-xs text-admin-subtle">
            {t.common.reference} <bdi>{error.digest}</bdi>
          </p>
        ) : null}
        <button
          type="button"
          onClick={reset}
          className="admin-button-primary mt-6 px-4"
        >
          <RefreshIcon className="size-4" />
          {t.common.tryAgain}
        </button>
      </section>
    </div>
  );
}
