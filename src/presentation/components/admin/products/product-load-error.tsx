import Link from 'next/link';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { AlertIcon, RefreshIcon } from '../icons';

export type ProductLoadFailureCategory =
  | 'network'
  | 'auth'
  | 'database'
  | 'unknown';

interface ProductLoadErrorProps {
  readonly locale: Locale;
  readonly category: ProductLoadFailureCategory;
}

function getDescription(
  locale: Locale,
  category: ProductLoadFailureCategory,
): string {
  const copy = getDictionary(locale).admin.errors;

  switch (category) {
    case 'network':
      return copy.productsNetworkDescription;
    case 'auth':
      return copy.productsAuthDescription;
    case 'database':
      return copy.productsDatabaseDescription;
    case 'unknown':
      return copy.productsDescription;
  }
}

export function ProductLoadError({
  locale,
  category,
}: ProductLoadErrorProps) {
  const t = getDictionary(locale).admin;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-olive">
          {t.errors.catalogEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-admin-ink sm:text-4xl">
          {t.errors.productsTitle}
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
          {t.errors.productsHeading}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
          {getDescription(locale, category)}
        </p>
        <Link
          href="/admin/products"
          className="admin-button-primary mt-6 px-4"
        >
          <RefreshIcon className="size-4" />
          {t.common.tryAgain}
        </Link>
      </section>
    </div>
  );
}
