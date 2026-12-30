import type { Metadata } from 'next';
import Link from 'next/link';
import {
  hasActiveProductFilters,
  hasProductSearchOrFilters,
  parseProductListQuery,
  type ProductListSort,
} from '@/application/products/list-query';
import type { AdminDictionary } from '@/i18n/dictionaries/admin';
import { formatNumber, interpolate } from '@/i18n/format';
import { unstable_rethrow } from 'next/navigation';
import { getListProductsUseCase } from '@/infrastructure/container';
import { classifySupabaseError } from '@/infrastructure/supabase/query-error';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';
import {
  MainCategoriesIcon,
  PlusIcon,
  ProductsIcon,
  SearchIcon,
  SubcategoriesIcon,
} from '@/presentation/components/admin/icons';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import {
  ProductList,
  type ProductListItem,
} from '@/presentation/components/admin/products/product-list';
import {
  ProductListFilters,
  type ProductFilterMainCategoryOption,
  type ProductFilterSubcategoryOption,
} from '@/presentation/components/admin/products/product-list-filters';
import { ProductLoadError } from '@/presentation/components/admin/products/product-load-error';
import {
  getProductNotice,
  ProductNotice,
} from '@/presentation/components/admin/products/product-notice';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';
import { getStorefrontProfile } from '@/presentation/server/storefront';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.productsTitle,
    description: t.admin.metadata.productsDescription,
  };
}

export const instant = false;

interface ProductsPageProps {
  readonly searchParams: Promise<{
    readonly q?: string | string[];
    readonly mainCategoryId?: string | string[];
    readonly subcategoryId?: string | string[];
    readonly status?: string | string[];
    readonly sort?: string | string[];
    readonly notice?: string | string[];
  }>;
}

const PRIMARY_BUTTON_CLASS =
  'admin-button-primary px-4';

const SECONDARY_BUTTON_CLASS =
  'admin-button-secondary px-4';

function describeProductSort(
  sort: ProductListSort,
  copy: AdminDictionary['products'],
): string {
  switch (sort) {
    case 'sort_order_asc':
      return copy.sortedSortAsc;
    case 'sort_order_desc':
      return copy.sortedSortDesc;
    case 'price_asc':
      return copy.sortedPriceAsc;
    case 'price_desc':
      return copy.sortedPriceDesc;
  }
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await requireAdminSession();
  const { locale, t } = await getI18n();
  const copy = t.admin.products;

  const params = await searchParams;
  const query = parseProductListQuery(params);
  const notice = getProductNotice(params.notice, locale);

  const listUseCase = await getListProductsUseCase();
  const loaded = await Promise.all([
    listUseCase.execute(query),
    getStorefrontProfile(),
  ]).then(
    ([list, storefrontProfile]) =>
      ({ ok: true as const, list, storefrontProfile }),
    (error: unknown) => {
      unstable_rethrow(error);

      const failure = classifySupabaseError(error);

      if (failure.category === 'unknown') {
        throw error;
      }

      // The repository has already logged the structured Supabase error.
      // Keep this message short, static, and free of credentials or user data.
      console.error(
        `Admin products page data load failed (category=${failure.category}${
          failure.code ? `, code=${failure.code}` : ''
        }${failure.status !== null ? `, status=${failure.status}` : ''})`,
      );

      return { ok: false as const, category: failure.category };
    },
  );

  if (!loaded.ok) {
    return <ProductLoadError locale={locale} category={loaded.category} />;
  }

  const {
    list: { items: products, mainCategories, subcategories },
    storefrontProfile,
  } = loaded;

  const items: ProductListItem[] = products.map((product) => ({
    id: product.id,
    name: product.name,
    imageUrl: getPublicStorageImageUrl(product.imagePath),
    price: product.price,
    subcategoryName: product.subcategoryName,
    subcategoryIsActive: product.subcategoryIsActive,
    mainCategoryName: product.mainCategoryName,
    mainCategoryIsActive: product.mainCategoryIsActive,
    isActive: product.isActive,
    sortOrder: product.sortOrder,
    createdAt: product.createdAt,
  }));

  const mainCategoryOptions: ProductFilterMainCategoryOption[] =
    mainCategories.map((category) => ({
      id: category.id,
      name: category.name,
      isActive: category.isActive,
    }));

  const subcategoryOptions: ProductFilterSubcategoryOption[] = subcategories.map(
    (subcategory) => ({
      id: subcategory.id,
      mainCategoryId: subcategory.mainCategoryId,
      name: subcategory.name,
      isActive: subcategory.isActive,
    }),
  );

  const filtersActive = hasActiveProductFilters(query);
  const hasFilterCriteria = hasProductSearchOrFilters(query);
  const hasMainCategories = mainCategories.length > 0;
  const hasSubcategories = subcategories.length > 0;
  const formResetKey = `${query.search}|${query.mainCategoryId}|${query.subcategoryId}|${query.status}|${query.sort}`;

  const count = formatNumber(items.length, locale);
  const countLabel = hasFilterCriteria
    ? interpolate(items.length === 1 ? copy.resultOne : copy.resultMany, { count })
    : interpolate(items.length === 1 ? copy.countOne : copy.countMany, { count });

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <Link href="/admin/products/new" className={PRIMARY_BUTTON_CLASS}>
            <PlusIcon className="size-4" />
            {copy.newButton}
          </Link>
        }
      />

      <ProductNotice notice={notice} />

      <section aria-label={copy.sectionAria} className="space-y-5">
        <div className="rounded-2xl border border-admin-border-soft bg-admin-surface p-4 shadow-sm shadow-black/5 sm:p-5">
          <ProductListFilters
            key={formResetKey}
            mainCategories={mainCategoryOptions}
            subcategories={subcategoryOptions}
            query={query}
            hasActiveFilters={filtersActive}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-admin-border-soft pt-4">
            <p role="status" className="text-sm text-admin-muted">
              {countLabel}
            </p>
            <p className="text-xs text-admin-subtle">
              {describeProductSort(query.sort, copy)}
            </p>
          </div>
        </div>

        {items.length > 0 ? (
          <ProductList
            items={items}
            locale={locale}
            currencyCode={storefrontProfile.currencyCode}
          />
        ) : hasFilterCriteria ? (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-admin-surface-soft text-admin-muted">
              <SearchIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.noFoundTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
              {copy.noFoundDescription}
            </p>
            <Link href="/admin/products" className={`mt-6 ${SECONDARY_BUTTON_CLASS}`}>
              {copy.clearAllFilters}
            </Link>
          </div>
        ) : !hasMainCategories ? (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
              <MainCategoriesIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.createMainCategoryTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
              {copy.createMainCategoryDescription}
            </p>
            <Link
              href="/admin/main-categories/new"
              className={`mt-6 ${PRIMARY_BUTTON_CLASS}`}
            >
              <PlusIcon className="size-4" />
              {copy.createMainCategoryButton}
            </Link>
          </div>
        ) : !hasSubcategories ? (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
              <SubcategoriesIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.createSubcategoryTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
              {copy.createSubcategoryDescription}
            </p>
            <Link
              href="/admin/subcategories/new"
              className={`mt-6 ${PRIMARY_BUTTON_CLASS}`}
            >
              <PlusIcon className="size-4" />
              {copy.createSubcategoryButton}
            </Link>
          </div>
        ) : (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
              <ProductsIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
              {copy.emptyDescription}
            </p>
            <Link href="/admin/products/new" className={`mt-6 ${PRIMARY_BUTTON_CLASS}`}>
              <PlusIcon className="size-4" />
              {copy.createButton}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
