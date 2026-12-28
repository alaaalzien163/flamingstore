import { formatProductPrice } from '@/application/storefront/store-profile';
import { getDictionary } from '@/i18n/dictionary';
import { formatDate, formatNumber, interpolate } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { AlertIcon, ImageIcon } from '../icons';
import { ProductRowActions } from './product-row-actions';

export interface ProductListItem {
  readonly id: string;
  readonly name: string;
  readonly imageUrl: string | null;
  readonly price: string | null;
  readonly subcategoryName: string;
  readonly subcategoryIsActive: boolean;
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

function ProductThumbnail({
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

function InactiveBadge({ label }: { readonly label: string }) {
  return (
    <span className="admin-badge admin-badge-warning">
      <AlertIcon className="size-3" />
      {label}
    </span>
  );
}

interface ProductListProps {
  readonly items: readonly ProductListItem[];
  readonly locale: Locale;
  readonly currencyCode: string;
}

export function ProductList({ items, locale, currencyCode }: ProductListProps) {
  const t = getDictionary(locale).admin;
  const copy = t.products.list;
  const common = t.common;
  const activeLabel = common.active;
  const inactiveLabel = common.inactive;
  const storeCurrencyLabel = common.storeCurrency;

  function formatPrice(price: string | null): string {
    return formatProductPrice(price, currencyCode, locale);
  }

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
                  {copy.product}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
                >
                  {copy.price}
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
                  className="px-5 py-3.5 text-start text-[11px] font-semibold uppercase tracking-[0.14em] text-admin-muted"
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
                    <ProductThumbnail
                      imageUrl={item.imageUrl}
                      alt={interpolate(copy.imageAlt, { name: item.name })}
                    />
                  </td>
                  <td className="px-4 py-4">
                    <p className="max-w-[12rem] break-words text-sm font-semibold text-admin-ink">
                      {item.name}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p
                      className={`whitespace-nowrap text-sm font-semibold text-admin-ink ${
                        item.price === null ? '' : 'tabular-nums'
                      }`}
                    >
                      <bdi dir={item.price === null ? 'auto' : 'ltr'}>
                        {formatPrice(item.price)}
                      </bdi>
                    </p>
                    {item.price === null ? null : (
                      <p className="mt-0.5 text-[11px] text-admin-subtle">
                        {storeCurrencyLabel}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="min-w-0 space-y-1">
                      <p className="max-w-[12rem] break-words text-sm font-medium text-admin-ink">
                        {item.subcategoryName}
                      </p>
                      <p className="max-w-[12rem] break-words text-xs text-admin-muted">
                        {interpolate(copy.inCategory, { name: item.mainCategoryName })}
                      </p>
                      {!item.mainCategoryIsActive || !item.subcategoryIsActive ? (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {!item.subcategoryIsActive ? (
                            <InactiveBadge label={copy.inactiveSubcategory} />
                          ) : null}
                          {!item.mainCategoryIsActive ? (
                            <InactiveBadge label={copy.inactiveMainCategory} />
                          ) : null}
                        </div>
                      ) : null}
                    </div>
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
                    <ProductRowActions
                      productId={item.id}
                      productName={item.name}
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
              <ProductThumbnail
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

                <p
                  className={`mt-1.5 text-sm font-semibold text-admin-ink ${
                    item.price === null ? '' : 'tabular-nums'
                  }`}
                >
                  <bdi dir={item.price === null ? 'auto' : 'ltr'}>
                    {formatPrice(item.price)}
                  </bdi>
                  {item.price === null ? null : (
                    <>
                      {' '}
                      <span className="text-xs font-normal text-admin-muted">
                        {storeCurrencyLabel}
                      </span>
                    </>
                  )}
                </p>

                <dl className="mt-3 grid gap-x-6 gap-y-2 text-xs text-admin-muted sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="font-medium text-admin-muted">
                      {copy.mainCategoryLabel}
                    </dt>
                    <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 break-words font-semibold text-[#374331]">
                      <span>{item.mainCategoryName}</span>
                      {!item.mainCategoryIsActive ? (
                        <InactiveBadge label={copy.inactiveMainCategory} />
                      ) : null}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-medium text-admin-muted">
                      {copy.subcategoryLabel}
                    </dt>
                    <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 break-words font-semibold text-[#374331]">
                      <span>{item.subcategoryName}</span>
                      {!item.subcategoryIsActive ? (
                        <InactiveBadge label={copy.inactiveSubcategory} />
                      ) : null}
                    </dd>
                  </div>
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
              <ProductRowActions
                productId={item.id}
                productName={item.name}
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
