'use client';

import Link from 'next/link';
import { getDictionary } from '@/i18n/dictionary';
import { useDocumentLocale } from '@/presentation/i18n/client';
import { ArrowLeftIcon } from '@/presentation/components/storefront/storefront-icons';

export default function StorefrontNotFound() {
  const locale = useDocumentLocale();
  const t = getDictionary(locale).storefront.notFound;

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6 lg:py-32">
      <p className="sf-eyebrow">404</p>
      <h1 className="sf-heading-display mt-3 text-3xl sm:text-4xl">
        {t.title}
      </h1>
      <p className="mt-3 max-w-md text-base leading-8 text-sf-text-secondary">
        {t.description}
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="sf-button-primary px-5 py-3 text-sm">
          {t.backHome}
          <ArrowLeftIcon className="size-4" />
        </Link>
        <Link href="/#categories" className="sf-button-outline px-5 py-3 text-sm">
          {t.browseCategories}
        </Link>
      </div>
    </section>
  );
}
