'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import { useDocumentLocale } from '@/presentation/i18n/client';
import { AlertIcon, RefreshIcon } from './storefront-icons';

type StorefrontErrorScope = 'store' | 'category' | 'subcategory' | 'product';

interface StorefrontRouteErrorProps {
  readonly scope: StorefrontErrorScope;
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export function StorefrontRouteError({
  scope,
  error,
  reset,
}: StorefrontRouteErrorProps) {
  const locale = useDocumentLocale();
  const t = getDictionary(locale).storefront.error;

  useEffect(() => {
    console.error(error);
  }, [error]);

  const copy =
    scope === 'category'
      ? {
          eyebrow: t.categoryEyebrow,
          title: t.categoryTitle,
          description: t.categoryDescription,
        }
      : scope === 'subcategory'
        ? {
            eyebrow: t.subcategoryEyebrow,
            title: t.subcategoryTitle,
            description: t.subcategoryDescription,
          }
        : scope === 'product'
          ? {
              eyebrow: t.productEyebrow,
              title: t.productTitle,
              description: t.productDescription,
            }
          : {
              eyebrow: t.storeEyebrow,
              title: t.storeTitle,
              description: t.storeDescription,
            };

  return (
    <section
      role="alert"
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:py-28"
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-2xl border border-sf-danger/35 bg-sf-danger/10 text-sf-danger"
      >
        <AlertIcon className="size-5" />
      </span>
      <p className="sf-eyebrow mt-5">{copy.eyebrow}</p>
      <h1 className="sf-heading-display mt-2 text-3xl sm:text-4xl">
        {copy.title}
      </h1>
      <p className="mt-3 max-w-md text-base leading-8 text-sf-text-secondary">
        {copy.description}
      </p>
      {error.digest ? (
        <p className="mt-2 text-xs text-sf-text-secondary/75">
          {t.reference} <bdi dir="ltr">{error.digest}</bdi>
        </p>
      ) : null}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="sf-button-primary px-5 py-2.5 text-sm"
        >
          <RefreshIcon className="size-4" />
          {t.retry}
        </button>
        <Link href="/" className="sf-button-outline px-5 py-2.5 text-sm">
          {t.backHome}
        </Link>
      </div>
    </section>
  );
}
