import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { interpolate } from '@/i18n/format';
import { Breadcrumbs } from '@/presentation/components/storefront/breadcrumbs';
import { EmptyState } from '@/presentation/components/storefront/empty-state';
import { ProductCard } from '@/presentation/components/storefront/product-card';
import { getI18n } from '@/presentation/i18n/server';
import {
  getStorefrontMainCategory,
  getStorefrontProducts,
  getStorefrontProfile,
  getStorefrontSubcategory,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';

export const instant = false;

interface SubcategoryPageProps {
  readonly params: Promise<{ readonly subcategoryId: string }>;
}

export async function generateMetadata({
  params,
}: SubcategoryPageProps): Promise<Metadata> {
  const { subcategoryId } = await params;
  const [{ t }, subcategory] = await Promise.all([
    getI18n(),
    getStorefrontSubcategory(subcategoryId),
  ]);

  if (!subcategory) {
    return {
      title: t.storefront.metadata.subcategoryMissingTitle,
      robots: { index: false, follow: false },
    };
  }

  const [mainCategory, profile] = await Promise.all([
    getStorefrontMainCategory(subcategory.mainCategoryId),
    getStorefrontProfile(),
  ]);

  if (!mainCategory) {
    return {
      title: t.storefront.metadata.subcategoryMissingTitle,
      robots: { index: false, follow: false },
    };
  }

  return {
    title: { absolute: `${subcategory.name} | ${profile.storeName}` },
    description: interpolate(t.storefront.metadata.subcategoryDescription, {
      subcategory: subcategory.name,
      category: mainCategory.name,
      store: profile.storeName,
    }),
  };
}

export default async function SubcategoryPage({
  params,
}: SubcategoryPageProps) {
  const { subcategoryId } = await params;
  const [{ locale, t }, subcategory] = await Promise.all([
    getI18n(),
    getStorefrontSubcategory(subcategoryId),
  ]);

  if (!subcategory) {
    notFound();
  }

  const [mainCategory, products, profile] = await Promise.all([
    getStorefrontMainCategory(subcategory.mainCategoryId),
    getStorefrontProducts(subcategory.id),
    getStorefrontProfile(),
  ]);

  // An active subcategory is only publicly reachable while its parent main
  // category is also active.
  if (!mainCategory) {
    notFound();
  }

  const copy = t.storefront;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        locale={locale}
        items={[
          { label: copy.header.navHome, href: '/' },
          { label: mainCategory.name, href: `/categories/${mainCategory.id}` },
          { label: subcategory.name },
        ]}
      />

      <header className="camo-pattern camo-page-header mt-7 max-w-3xl rounded-3xl border border-brand-sand/25 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-8">
        <p className="sf-eyebrow">
          <Link
            href={`/categories/${mainCategory.id}`}
            className="sf-link rounded-md font-semibold"
          >
            {mainCategory.name}
          </Link>
        </p>
        <h1 className="sf-heading-display mt-3 break-words text-3xl sm:text-4xl lg:text-5xl">
          {subcategory.name}
        </h1>
        <p className="mt-4 text-base leading-8 text-sf-text-secondary">
          {interpolate(copy.subcategories.description, {
            name: subcategory.name,
          })}
        </p>
      </header>

      <section aria-labelledby="products-heading" className="mt-10 lg:mt-12">
        <div className="flex items-center gap-4">
          <h2
            id="products-heading"
            className="shrink-0 text-xl font-semibold tracking-tight text-sf-text-primary sm:text-2xl"
          >
            {copy.subcategories.productsHeading}
          </h2>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-sf-border/60 to-transparent ltr:bg-gradient-to-r"
          />
        </div>

        <div className="mt-6">
          {products.length === 0 ? (
            <EmptyState
              title={copy.subcategories.emptyTitle}
              description={interpolate(copy.subcategories.emptyDescription, {
                name: subcategory.name,
              })}
            />
          ) : (
            <ul
              role="list"
              className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7"
            >
              {products.map((product) => (
                <li key={product.id} className="min-w-0">
                  <ProductCard
                    product={product}
                    currencyCode={profile.currencyCode}
                    imageUrl={resolveStorefrontImageUrl(product.imagePath)}
                    locale={locale}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
