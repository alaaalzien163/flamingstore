import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { interpolate } from '@/i18n/format';
import { Breadcrumbs } from '@/presentation/components/storefront/breadcrumbs';
import { CatalogCard } from '@/presentation/components/storefront/catalog-card';
import { EmptyState } from '@/presentation/components/storefront/empty-state';
import { getI18n } from '@/presentation/i18n/server';
import {
  getStorefrontMainCategory,
  getStorefrontProfile,
  getStorefrontSubcategories,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';

export const instant = false;

interface CategoryPageProps {
  readonly params: Promise<{ readonly categoryId: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categoryId } = await params;
  const [{ t }, category] = await Promise.all([
    getI18n(),
    getStorefrontMainCategory(categoryId),
  ]);

  if (!category) {
    return {
      title: t.storefront.metadata.categoryMissingTitle,
      robots: { index: false, follow: false },
    };
  }

  const profile = await getStorefrontProfile();

  return {
    title: { absolute: `${category.name} | ${profile.storeName}` },
    description: interpolate(t.storefront.metadata.categoryDescription, {
      category: category.name,
      store: profile.storeName,
    }),
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { categoryId } = await params;
  const [{ locale, t }, category] = await Promise.all([
    getI18n(),
    getStorefrontMainCategory(categoryId),
  ]);

  if (!category) {
    notFound();
  }

  const subcategories = await getStorefrontSubcategories(category.id);
  const copy = t.storefront;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        locale={locale}
        items={[
          { label: copy.header.navHome, href: '/' },
          { label: category.name },
        ]}
      />

      <header className="camo-pattern camo-page-header mt-7 max-w-3xl rounded-3xl border border-brand-sand/25 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-8">
        <p className="sf-eyebrow">{copy.categories.eyebrow}</p>
        <h1 className="sf-heading-display mt-3 break-words text-3xl sm:text-4xl lg:text-5xl">
          {category.name}
        </h1>
        <p className="mt-4 text-base leading-8 text-sf-text-secondary">
          {interpolate(copy.categories.description, { name: category.name })}
        </p>
      </header>

      <section
        aria-labelledby="subcategories-heading"
        className="mt-10 lg:mt-12"
      >
        <div className="flex items-center gap-4">
          <h2
            id="subcategories-heading"
            className="shrink-0 text-xl font-semibold tracking-tight text-sf-text-primary sm:text-2xl"
          >
            {copy.categories.subcategoriesHeading}
          </h2>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-sf-border/60 to-transparent ltr:bg-gradient-to-r"
          />
        </div>

        <div className="mt-6">
          {subcategories.length === 0 ? (
            <EmptyState
              title={copy.categories.emptyTitle}
              description={interpolate(copy.categories.emptyDescription, {
                name: category.name,
              })}
            />
          ) : (
            <ul
              role="list"
              className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7"
            >
              {subcategories.map((subcategory) => (
                <li key={subcategory.id} className="min-w-0">
                  <CatalogCard
                    href={`/subcategories/${subcategory.id}`}
                    name={subcategory.name}
                    imageUrl={resolveStorefrontImageUrl(subcategory.imagePath)}
                    alt={interpolate(copy.categories.subcategoryImageAlt, {
                      name: subcategory.name,
                    })}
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
