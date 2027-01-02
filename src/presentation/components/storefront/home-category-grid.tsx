import { interpolate } from '@/i18n/format';
import { getI18n } from '@/presentation/i18n/server';
import {
  getStorefrontMainCategories,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';
import { CatalogCard } from './catalog-card';
import { EmptyState } from './empty-state';
import { CategoryGridSkeleton } from './skeletons';

export async function HomeCategoryGrid() {
  const [{ t }, categories] = await Promise.all([
    getI18n(),
    getStorefrontMainCategories(),
  ]);

  if (categories.length === 0) {
    return (
      <EmptyState
        title={t.storefront.home.emptyTitle}
        description={t.storefront.home.emptyDescription}
      />
    );
  }

  return (
    <ul
      role="list"
      className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7"
    >
      {categories.map((category) => (
        <li key={category.id} className="min-w-0">
          <CatalogCard
            href={`/categories/${category.id}`}
            name={category.name}
            imageUrl={resolveStorefrontImageUrl(category.imagePath)}
            alt={interpolate(t.storefront.home.categoryImageAlt, {
              name: category.name,
            })}
          />
        </li>
      ))}
    </ul>
  );
}

export function HomeCategoryGridFallback() {
  return <CategoryGridSkeleton />;
}
