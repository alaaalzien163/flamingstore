import { getDictionary } from '@/i18n/dictionary';
import { formatDate, formatNumber, interpolate } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { ImageIcon } from '../icons';
import { CategoryRowActions } from './category-row-actions';

export interface MainCategoryListItem {
  readonly id: string;
  readonly name: string;
  readonly imageUrl: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: string;
}

function formatCreatedAt(
  value: string,
  locale: Locale,
  fallback: string,
): string {
  return (
    formatDate(value, locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }) || fallback
  );
}

function CategoryThumbnail({
  imageUrl,
  alt,
}: {
  readonly imageUrl: string | null;
  readonly alt: string;
}) {
  return (
    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
      {imageUrl ? (
        // Admin thumbnail from the public Supabase Storage object.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <ImageIcon className="size-5 text-slate-400" />
      )}
    </div>
  );
}

function StatusBadge({
  isActive,
  activeLabel,
  inactiveLabel,
}: {
  readonly isActive: boolean;
  readonly activeLabel: string;
  readonly inactiveLabel: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        isActive
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
          : 'bg-stone-100 text-slate-600 ring-stone-200'
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}
      />
      {isActive ? activeLabel : inactiveLabel}
    </span>
  );
}

interface MainCategoryListProps {
  readonly items: readonly MainCategoryListItem[];
  readonly locale: Locale;
}

export function MainCategoryList({ items, locale }: MainCategoryListProps) {
  const t = getDictionary(locale).admin;
  const copy = t.mainCategories.list;
  const common = t.common;
  const activeLabel = common.active;
  const inactiveLabel = common.inactive;

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm shadow-stone-200/60 xl:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200">
            <thead className="bg-stone-50">
              <tr>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                >
                  {copy.image}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                >
                  {copy.category}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                >
                  {copy.status}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                >
                  {copy.sortOrder}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                >
                  {copy.created}
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                >
                  {copy.actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {items.map((item) => (
                <tr key={item.id} className="align-top transition-colors hover:bg-stone-50/70">
                  <td className="px-5 py-4">
                    <CategoryThumbnail
                      imageUrl={item.imageUrl}
                      alt={interpolate(copy.imageAlt, { name: item.name })}
                    />
                  </td>
                  <td className="px-4 py-4">
                    <p className="max-w-[14rem] break-words text-sm font-semibold text-slate-950">
                      {item.name}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge
                      isActive={item.isActive}
                      activeLabel={activeLabel}
                      inactiveLabel={inactiveLabel}
                    />
                  </td>
                  <td className="px-4 py-4 text-sm tabular-nums text-slate-600">
                    <bdi>{formatNumber(item.sortOrder, locale)}</bdi>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    <time dateTime={item.createdAt}>
                      {formatCreatedAt(item.createdAt, locale, common.unknown)}
                    </time>
                  </td>
                  <td className="px-5 py-4">
                    <CategoryRowActions
                      categoryId={item.id}
                      categoryName={item.name}
                      isActive={item.isActive}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="grid gap-4 xl:hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm shadow-stone-200/60 sm:p-5"
          >
            <div className="flex items-start gap-4">
              <CategoryThumbnail
                imageUrl={item.imageUrl}
                alt={interpolate(copy.imageAlt, { name: item.name })}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="break-words text-base font-semibold text-slate-950">
                    {item.name}
                  </h2>
                  <StatusBadge
                    isActive={item.isActive}
                    activeLabel={activeLabel}
                    inactiveLabel={inactiveLabel}
                  />
                </div>
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <dt className="font-medium text-slate-500">{copy.sortOrder}</dt>
                    <dd className="font-semibold tabular-nums text-slate-700">
                      <bdi>{formatNumber(item.sortOrder, locale)}</bdi>
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="font-medium text-slate-500">{copy.created}</dt>
                    <dd className="text-slate-700">
                      <time dateTime={item.createdAt}>
                        {formatCreatedAt(item.createdAt, locale, common.unknown)}
                      </time>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="mt-4 border-t border-stone-100 pt-4">
              <CategoryRowActions
                categoryId={item.id}
                categoryName={item.name}
                isActive={item.isActive}
                layout="card"
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
