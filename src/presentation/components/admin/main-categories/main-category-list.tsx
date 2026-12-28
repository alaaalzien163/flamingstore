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
    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-admin-border-soft bg-admin-surface-soft">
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
        <ImageIcon className="size-5 text-admin-subtle" />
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
      className={`admin-badge ${isActive ? 'admin-badge-active' : 'admin-badge-inactive'}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${isActive ? 'bg-brand-olive' : 'bg-[#9b9f94]'}`}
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
      <div className="admin-card hidden overflow-hidden xl:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-admin-border-soft">
            <thead className="bg-admin-surface-soft">
              <tr>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.image}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.category}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.status}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.sortOrder}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.created}
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border-soft">
              {items.map((item) => (
                <tr key={item.id} className="align-top transition-colors hover:bg-admin-surface-soft/70">
                  <td className="px-5 py-4">
                    <CategoryThumbnail
                      imageUrl={item.imageUrl}
                      alt={interpolate(copy.imageAlt, { name: item.name })}
                    />
                  </td>
                  <td className="px-4 py-4">
                    <p className="max-w-[14rem] break-words text-sm font-semibold text-admin-ink">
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
                  <td className="px-4 py-4 text-sm tabular-nums text-admin-muted">
                    <bdi>{formatNumber(item.sortOrder, locale)}</bdi>
                  </td>
                  <td className="px-4 py-4 text-sm text-admin-muted">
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
            className="rounded-2xl border border-admin-border-soft bg-admin-surface p-4 shadow-sm shadow-black/5 sm:p-5"
          >
            <div className="flex items-start gap-4">
              <CategoryThumbnail
                imageUrl={item.imageUrl}
                alt={interpolate(copy.imageAlt, { name: item.name })}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="break-words text-base font-semibold text-admin-ink">
                    {item.name}
                  </h2>
                  <StatusBadge
                    isActive={item.isActive}
                    activeLabel={activeLabel}
                    inactiveLabel={inactiveLabel}
                  />
                </div>
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-admin-muted">
                  <div className="flex items-center gap-1.5">
                    <dt className="font-medium text-admin-muted">{copy.sortOrder}</dt>
                    <dd className="font-semibold tabular-nums text-[#374331]">
                      <bdi>{formatNumber(item.sortOrder, locale)}</bdi>
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="font-medium text-admin-muted">{copy.created}</dt>
                    <dd className="text-[#374331]">
                      <time dateTime={item.createdAt}>
                        {formatCreatedAt(item.createdAt, locale, common.unknown)}
                      </time>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="mt-4 border-t border-admin-border-soft pt-4">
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
