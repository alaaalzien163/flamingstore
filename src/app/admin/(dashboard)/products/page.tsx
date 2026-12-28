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
import { getListProductsUseCase } from '@/infrastructure/container';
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
  'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/15 transition hover:from-orange-400 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2';

const SECONDARY_BUTTON_CLASS =
  'inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';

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
  const [{ items: products, mainCategories, subcategories }, storefrontProfile] =
    await Promise.all([listUseCase.execute(query), getStorefrontProfile()]);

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
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm shadow-stone-200/60 sm:p-5">
          <ProductListFilters
            key={formResetKey}
            mainCategories={mainCategoryOptions}
            subcategories={subcategoryOptions}
            query={query}
            hasActiveFilters={filtersActive}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4">
            <p role="status" className="text-sm text-slate-500">
              {countLabel}
            </p>
            <p className="text-xs text-slate-400">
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
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-stone-100 text-slate-500">
              <SearchIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
              {copy.noFoundTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              {copy.noFoundDescription}
            </p>
            <Link href="/admin/products" className={`mt-6 ${SECONDARY_BUTTON_CLASS}`}>
              {copy.clearAllFilters}
            </Link>
          </div>
        ) : !hasMainCategories ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100">
              <MainCategoriesIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
              {copy.createMainCategoryTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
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
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100">
              <SubcategoriesIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
              {copy.createSubcategoryTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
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
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100">
              <ProductsIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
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
