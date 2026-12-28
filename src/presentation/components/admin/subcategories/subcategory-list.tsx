import { getDictionary } from '@/i18n/dictionary';
import { formatDate, formatNumber, interpolate } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { AlertIcon, ImageIcon } from '../icons';
import { SubcategoryRowActions } from './subcategory-row-actions';

export interface SubcategoryListItem {
  readonly id: string;
  readonly name: string;
  readonly imageUrl: string | null;
  readonly mainCategoryId: string;
  readonly mainCategoryName: string;
  readonly mainCategoryIsActive: boolean;
  readonly isActive: boolean;
  readonly sortOrder: number;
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

function SubcategoryThumbnail({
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

function InactiveParentBadge({ label }: { readonly label: string }) {
  return (
    <span className="admin-badge admin-badge-warning">
      <AlertIcon className="size-3" />
      {label}
    </span>
  );
}

function ParentCategory({
  name,
  isActive,
  inactiveLabel,
}: {
  readonly name: string;
  readonly isActive: boolean;
  readonly inactiveLabel: string;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="max-w-[13rem] break-words text-sm font-medium text-[#374331]">
        {name}
      </p>
      {!isActive ? <InactiveParentBadge label={inactiveLabel} /> : null}
    </div>
  );
}

interface SubcategoryListProps {
  readonly items: readonly SubcategoryListItem[];
  readonly locale: Locale;
}

export function SubcategoryList({ items, locale }: SubcategoryListProps) {
  const t = getDictionary(locale).admin;
  const copy = t.subcategories.list;
  const common = t.common;
  const activeLabel = common.active;
  const inactiveLabel = common.inactive;

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-admin-border-soft bg-admin-surface shadow-sm shadow-black/5 2xl:block">
        <div className="overflow-x-auto">
          <table className="min-w-[64rem] w-full divide-y divide-admin-border-soft">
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
                  {copy.subcategory}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.mainCategory}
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
                <tr
                  key={item.id}
                  className="align-top transition-colors hover:bg-admin-surface-soft/70"
                >
                  <td className="px-5 py-4">
                    <SubcategoryThumbnail
                      imageUrl={item.imageUrl}
                      alt={interpolate(copy.imageAlt, { name: item.name })}
                    />
                  </td>
                  <td className="px-4 py-4">
                    <p className="max-w-[13rem] break-words text-sm font-semibold text-admin-ink">
                      {item.name}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <ParentCategory
                      name={item.mainCategoryName}
                      isActive={item.mainCategoryIsActive}
                      inactiveLabel={copy.inactiveParent}
                    />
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
                    <SubcategoryRowActions
                      subcategoryId={item.id}
                      subcategoryName={item.name}
                      isActive={item.isActive}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="grid gap-4 xl:grid-cols-2 2xl:hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-admin-border-soft bg-admin-surface p-4 shadow-sm shadow-black/5 sm:p-5"
          >
            <div className="flex items-start gap-4">
              <SubcategoryThumbnail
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

                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-admin-muted">
                  <span className="font-medium">{copy.mainCategoryLabel}</span>
                  <span className="break-words font-semibold text-[#374331]">
                    {item.mainCategoryName}
                  </span>
                  {!item.mainCategoryIsActive ? (
                    <InactiveParentBadge label={copy.inactiveParent} />
                  ) : null}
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
              <SubcategoryRowActions
                subcategoryId={item.id}
                subcategoryName={item.name}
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
