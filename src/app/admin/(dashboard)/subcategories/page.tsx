import type { Metadata } from 'next';
import Link from 'next/link';
import { MAX_SEARCH_LENGTH } from '@/application/shared/validation';
import {
  hasActiveSubcategoryFilters,
  hasSearchOrFilters,
  parseSubcategoryListQuery,
} from '@/application/subcategories/list-query';
import { formatNumber, interpolate } from '@/i18n/format';
import { getListSubcategoriesUseCase } from '@/infrastructure/container';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';
import {
  MainCategoriesIcon,
  PlusIcon,
  SearchIcon,
  SubcategoriesIcon,
} from '@/presentation/components/admin/icons';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import {
  SubcategoryList,
  type SubcategoryListItem,
} from '@/presentation/components/admin/subcategories/subcategory-list';
import {
  getSubcategoryNotice,
  SubcategoryNotice,
} from '@/presentation/components/admin/subcategories/subcategory-notice';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.subcategoriesTitle,
    description: t.admin.metadata.subcategoriesDescription,
  };
}

export const instant = false;

interface SubcategoriesPageProps {
  readonly searchParams: Promise<{
    readonly q?: string | string[];
    readonly mainCategoryId?: string | string[];
    readonly status?: string | string[];
    readonly sort?: string | string[];
    readonly notice?: string | string[];
  }>;
}

const PRIMARY_BUTTON_CLASS =
  'admin-button-primary px-4';

const SECONDARY_BUTTON_CLASS =
  'admin-button-secondary px-4';

const FILTER_LABEL_CLASS =
  'mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-admin-muted';

const SELECT_CLASS_NAME =
  'admin-field cursor-pointer';

export default async function SubcategoriesPage({
  searchParams,
}: SubcategoriesPageProps) {
  await requireAdminSession();
  const { locale, t } = await getI18n();
  const copy = t.admin.subcategories;
  const common = t.admin.common;

  const params = await searchParams;
  const query = parseSubcategoryListQuery(params);
  const notice = getSubcategoryNotice(params.notice, locale);

  const listUseCase = await getListSubcategoriesUseCase();
  const { items: subcategories, mainCategories } = await listUseCase.execute(query);

  const items: SubcategoryListItem[] = subcategories.map((subcategory) => ({
    id: subcategory.id,
    name: subcategory.name,
    imageUrl: getPublicStorageImageUrl(subcategory.imagePath),
    mainCategoryId: subcategory.mainCategoryId,
    mainCategoryName: subcategory.mainCategoryName,
    mainCategoryIsActive: subcategory.mainCategoryIsActive,
    isActive: subcategory.isActive,
    sortOrder: subcategory.sortOrder,
    createdAt: subcategory.createdAt,
  }));

  const filtersActive = hasActiveSubcategoryFilters(query);
  const hasFilterCriteria = hasSearchOrFilters(query);
  const hasMainCategories = mainCategories.length > 0;
  const formResetKey = `${query.search}|${query.mainCategoryId}|${query.status}|${query.sort}`;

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
          <Link href="/admin/subcategories/new" className={PRIMARY_BUTTON_CLASS}>
            <PlusIcon className="size-4" />
            {copy.newButton}
          </Link>
        }
      />

      <SubcategoryNotice notice={notice} />

      <section aria-label={copy.sectionAria} className="space-y-5">
        <div className="rounded-2xl border border-admin-border-soft bg-admin-surface p-4 shadow-sm shadow-black/5 sm:p-5">
          <form
            key={formResetKey}
            method="get"
            action="/admin/subcategories"
            role="search"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)_auto] xl:items-end"
          >
            <div className="sm:col-span-2 xl:col-span-1">
              <label htmlFor="subcategory-search" className={FILTER_LABEL_CLASS}>
                {copy.searchLabel}
              </label>
              <div className="relative">
                <SearchIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-admin-subtle"
                />
                <input
                  id="subcategory-search"
                  name="q"
                  type="search"
                  defaultValue={query.search}
                  maxLength={MAX_SEARCH_LENGTH}
                  placeholder={copy.searchPlaceholder}
                  className="admin-field ps-9 pe-3"
                />
              </div>
            </div>

            <div>
              <label htmlFor="subcategory-filter-category" className={FILTER_LABEL_CLASS}>
                {copy.mainCategoryFilterLabel}
              </label>
              <select
                id="subcategory-filter-category"
                name="mainCategoryId"
                defaultValue={query.mainCategoryId}
                className={SELECT_CLASS_NAME}
              >
                <option value="">{copy.allMainCategories}</option>
                {mainCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                    {category.isActive ? '' : common.inactiveSuffix}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="subcategory-filter-status" className={FILTER_LABEL_CLASS}>
                {copy.statusLabel}
              </label>
              <select
                id="subcategory-filter-status"
                name="status"
                defaultValue={query.status}
                className={SELECT_CLASS_NAME}
              >
                <option value="all">{copy.allStatuses}</option>
                <option value="active">{common.active}</option>
                <option value="inactive">{common.inactive}</option>
              </select>
            </div>

            <div>
              <label htmlFor="subcategory-filter-sort" className={FILTER_LABEL_CLASS}>
                {copy.sortLabel}
              </label>
              <select
                id="subcategory-filter-sort"
                name="sort"
                defaultValue={query.sort}
                className={SELECT_CLASS_NAME}
              >
                <option value="asc">{copy.sortAsc}</option>
                <option value="desc">{copy.sortDesc}</option>
              </select>
            </div>

            <div className="flex items-center gap-2 sm:col-span-2 xl:col-span-1 xl:justify-end">
              <button
                type="submit"
                className="admin-button-primary px-4"
              >
                <SearchIcon className="size-4" />
                {copy.apply}
              </button>
              {filtersActive ? (
                <Link
                  href="/admin/subcategories"
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-admin-muted transition hover:bg-admin-surface-soft hover:text-admin-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
                >
                  {copy.clearAll}
                </Link>
              ) : null}
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-admin-border-soft pt-4">
            <p role="status" className="text-sm text-admin-muted">
              {countLabel}
            </p>
            <p className="text-xs text-admin-subtle">
              {query.sort === 'desc' ? copy.sortedDesc : copy.sortedAsc}
            </p>
          </div>
        </div>

        {items.length > 0 ? (
          <SubcategoryList items={items} locale={locale} />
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
            <Link href="/admin/subcategories" className={`mt-6 ${SECONDARY_BUTTON_CLASS}`}>
              {copy.clearAllFilters}
            </Link>
          </div>
        ) : !hasMainCategories ? (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
              <MainCategoriesIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.createFirstTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
              {copy.createFirstDescription}
            </p>
            <Link href="/admin/main-categories/new" className={`mt-6 ${PRIMARY_BUTTON_CLASS}`}>
              <PlusIcon className="size-4" />
              {copy.createMainCategoryButton}
            </Link>
          </div>
        ) : (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
              <SubcategoriesIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
              {copy.emptyDescription}
            </p>
            <Link href="/admin/subcategories/new" className={`mt-6 ${PRIMARY_BUTTON_CLASS}`}>
              <PlusIcon className="size-4" />
              {copy.createButton}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
