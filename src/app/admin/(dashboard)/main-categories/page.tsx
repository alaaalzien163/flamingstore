import type { Metadata } from 'next';
import Link from 'next/link';
import { MAX_SEARCH_LENGTH } from '@/application/main-categories/validation';
import { formatNumber, interpolate } from '@/i18n/format';
import { getListMainCategoriesUseCase } from '@/infrastructure/container';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';
import {
  ImageIcon,
  PlusIcon,
  SearchIcon,
} from '@/presentation/components/admin/icons';
import {
  MainCategoryList,
  type MainCategoryListItem,
} from '@/presentation/components/admin/main-categories/main-category-list';
import {
  getMainCategoryNotice,
  MainCategoryNotice,
} from '@/presentation/components/admin/main-categories/main-category-notice';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.mainCategoriesTitle,
    description: t.admin.metadata.mainCategoriesDescription,
  };
}

export const instant = false;

interface MainCategoriesPageProps {
  readonly searchParams: Promise<{
    readonly q?: string | string[];
    readonly notice?: string | string[];
  }>;
}

function readSearchQuery(value: string | string[] | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().slice(0, MAX_SEARCH_LENGTH);
}

const PRIMARY_BUTTON_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/15 transition hover:from-orange-400 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2';

export default async function MainCategoriesPage({
  searchParams,
}: MainCategoriesPageProps) {
  await requireAdminSession();
  const { locale, t } = await getI18n();
  const copy = t.admin.mainCategories;

  const params = await searchParams;
  const query = readSearchQuery(params.q);
  const notice = getMainCategoryNotice(params.notice, locale);

  const listUseCase = await getListMainCategoriesUseCase();
  const categories = await listUseCase.execute({ search: query || undefined });

  const items: MainCategoryListItem[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    imageUrl: getPublicStorageImageUrl(category.imagePath),
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    createdAt: category.createdAt,
  }));

  const count = formatNumber(items.length, locale);
  const countLabel = query
    ? interpolate(items.length === 1 ? copy.matchOne : copy.matchMany, {
        count,
        query,
      })
    : interpolate(items.length === 1 ? copy.countOne : copy.countMany, {
        count,
      });

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <Link href="/admin/main-categories/new" className={PRIMARY_BUTTON_CLASS}>
            <PlusIcon className="size-4" />
            {copy.newButton}
          </Link>
        }
      />

      <MainCategoryNotice notice={notice} />

      <section aria-label={copy.sectionAria} className="space-y-5">
        <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm shadow-stone-200/60 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <form
            method="get"
            action="/admin/main-categories"
            role="search"
            className="flex w-full min-w-0 flex-col gap-2 sm:max-w-xl sm:flex-row sm:items-center"
          >
            <div className="relative min-w-0 flex-1">
              <label htmlFor="category-search" className="sr-only">
                {copy.searchLabel}
              </label>
              <SearchIcon
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              />
              <input
                id="category-search"
                name="q"
                type="search"
                defaultValue={query}
                maxLength={MAX_SEARCH_LENGTH}
                placeholder={copy.searchPlaceholder}
                className="block w-full rounded-xl border border-stone-300 bg-white py-2.5 ps-9 pe-3 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                <SearchIcon className="size-4" />
                {copy.searchButton}
              </button>
              {query ? (
                <Link
                  href="/admin/main-categories"
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-stone-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                >
                  {copy.clear}
                </Link>
              ) : null}
            </div>
          </form>

          <p role="status" className="shrink-0 text-sm text-slate-500">
            {countLabel}
          </p>
        </div>

        {items.length > 0 ? (
          <MainCategoryList items={items} locale={locale} />
        ) : query ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-stone-100 text-slate-500">
              <SearchIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
              {copy.noFoundTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              {interpolate(copy.noFoundDescription, { query })}
            </p>
            <Link
              href="/admin/main-categories"
              className="mt-6 inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
            >
              {copy.clearSearch}
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100">
              <ImageIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              {copy.emptyDescription}
            </p>
            <Link href="/admin/main-categories/new" className={`mt-6 ${PRIMARY_BUTTON_CLASS}`}>
              <PlusIcon className="size-4" />
              {copy.createButton}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
