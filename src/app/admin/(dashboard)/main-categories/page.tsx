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
  'admin-button-primary px-4';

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
        <div className="flex flex-col gap-4 rounded-2xl border border-admin-border-soft bg-admin-surface p-4 shadow-sm shadow-black/5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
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
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-admin-subtle"
              />
              <input
                id="category-search"
                name="q"
                type="search"
                defaultValue={query}
                maxLength={MAX_SEARCH_LENGTH}
                placeholder={copy.searchPlaceholder}
                className="admin-field ps-9 pe-3"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="admin-button-primary px-4"
              >
                <SearchIcon className="size-4" />
                {copy.searchButton}
              </button>
              {query ? (
                <Link
                  href="/admin/main-categories"
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-admin-muted transition hover:bg-admin-surface-soft hover:text-admin-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
                >
                  {copy.clear}
                </Link>
              ) : null}
            </div>
          </form>

          <p role="status" className="shrink-0 text-sm text-admin-muted">
            {countLabel}
          </p>
        </div>

        {items.length > 0 ? (
          <MainCategoryList items={items} locale={locale} />
        ) : query ? (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-admin-surface-soft text-admin-muted">
              <SearchIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.noFoundTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
              {interpolate(copy.noFoundDescription, { query })}
            </p>
            <Link
              href="/admin/main-categories"
              className="admin-button-secondary mt-6 px-4"
            >
              {copy.clearSearch}
            </Link>
          </div>
        ) : (
          <div className="admin-card border-dashed px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
              <ImageIcon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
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
