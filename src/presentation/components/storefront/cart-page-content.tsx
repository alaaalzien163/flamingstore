'use client';

import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';
import {
  MAX_CART_QUANTITY,
  MIN_CART_QUANTITY,
} from '@/application/cart/cart';
import { summarizeCart } from '@/application/cart/cart-totals';
import { formatCents } from '@/application/order/money';
import { formatNumber, interpolate } from '@/i18n/format';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { useCart } from './cart-provider';
import {
  AlertIcon,
  ArrowLeftIcon,
  CartIcon,
  MinusIcon,
  PlusIcon,
  RefreshIcon,
  TrashIcon,
} from './storefront-icons';
import { StorefrontImage } from './storefront-image';
import { useCartProductDetails } from './use-cart-product-details';

const PRIMARY_BUTTON_CLASS = 'sf-button-primary w-full px-5 py-3 text-sm';
const SECONDARY_BUTTON_CLASS = 'sf-button-outline w-full px-5 py-3 text-sm';
const ICON_BUTTON_CLASS =
  'inline-flex size-8 items-center justify-center rounded-lg text-sf-text-primary transition-colors hover:bg-sf-surface-accent/70 hover:text-sf-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-sf-text-primary';
const REMOVE_BUTTON_CLASS =
  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-sf-text-secondary transition-colors hover:bg-sf-danger/10 hover:text-sf-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-danger';

function LoadingPanel({ label }: { readonly label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="sf-panel-soft flex items-center justify-center gap-3 px-6 py-14 text-sm text-sf-text-secondary"
    >
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-sf-border/60 border-t-sf-accent-light motion-reduce:animate-none"
      />
      <span>{label}</span>
    </div>
  );
}

interface CartPageContentProps {
  readonly locale?: Locale;
}

export function CartPageContent({ locale = 'ar' }: CartPageContentProps) {
  const { items, hydrated, setQuantity, removeItem, clearCart } = useCart();
  const details = useCartProductDetails(items, hydrated, locale);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const copy = getDictionary(locale);
  const t = copy.storefront.cart;

  const productsById = useMemo(
    () =>
      new Map(details.products.map((product) => [product.productId, product])),
    [details.products],
  );
  const summary = useMemo(
    () =>
      summarizeCart(
        items,
        details.products,
        details.unavailableProductIds,
      ),
    [items, details.products, details.unavailableProductIds],
  );

  const unavailableItemsInCart = summary.lines.filter(
    (line) => line.kind === 'unavailable',
  );
  const canCheckout =
    details.status === 'loaded' &&
    summary.availableItemCount > 0 &&
    !summary.hasPricingError;
  const allPricedLinesOnRequest =
    summary.availableItemCount > 0 &&
    summary.pricedItemCount === 0 &&
    summary.quoteItemCount > 0;
  const hasMixedPricing =
    summary.pricedItemCount > 0 && summary.quoteItemCount > 0;

  function handleRemoveUnavailable() {
    for (const line of unavailableItemsInCart) {
      removeItem(line.productId);
    }
  }

  function handleConfirmClear() {
    clearCart();
    setConfirmingClear(false);
  }

  let body: ReactNode;

  if (!hydrated) {
    body = <LoadingPanel label={t.loading} />;
  } else if (items.length === 0) {
    body = (
      <div className="sf-panel mx-auto flex max-w-lg flex-col items-center border-dashed px-6 py-14 text-center">
        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-2xl border border-sf-border/45 bg-sf-surface-accent/55 text-sf-accent-light"
        >
          <CartIcon className="size-6" />
        </span>
        <h2 className="mt-5 text-xl font-semibold tracking-tight text-sf-text-primary">
          {t.emptyTitle}
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-7 text-sf-text-secondary">
          {t.emptyDescription}
        </p>
        <Link
          href="/#categories"
          className="sf-button-primary mt-6 px-5 py-3 text-sm"
        >
          {t.continueShopping}
          <ArrowLeftIcon className="size-4" />
        </Link>
      </div>
    );
  } else if (details.status === 'idle' || details.status === 'loading') {
    body = <LoadingPanel label={t.loadingPrices} />;
  } else if (details.status === 'error') {
    body = (
      <div
        role="alert"
        className="rounded-2xl border border-sf-danger/35 bg-sf-danger/10 p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-sf-danger" />
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-sf-text-primary">
              {t.errorTitle}
            </h2>
            <p className="mt-1 text-sm leading-7 text-sf-text-secondary">
              {details.message ?? t.errorFallback}
            </p>
            <button
              type="button"
              onClick={details.retry}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-sf-danger/40 bg-sf-background/40 px-3 py-2 text-sm font-semibold text-sf-danger transition-colors hover:bg-sf-danger/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-danger"
            >
              <RefreshIcon className="size-4" />
              {t.retry}
            </button>
          </div>
        </div>
      </div>
    );
  } else {
    body = (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="min-w-0 space-y-4">
          {summary.unavailableItemCount > 0 ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sf-warning/35 bg-sf-warning/10 px-4 py-3 text-sm leading-7 text-sf-warning"
            >
              <p>{t.unavailableNotice}</p>
              <button
                type="button"
                onClick={handleRemoveUnavailable}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sf-warning/40 bg-sf-background/40 px-3 py-1.5 text-xs font-semibold text-sf-warning transition-colors hover:bg-sf-warning/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-warning"
              >
                {t.removeUnavailable}
              </button>
            </div>
          ) : null}

          <ul role="list" className="space-y-4">
            {summary.lines.map((line) => {
              if (line.kind === 'unavailable') {
                return (
                  <li
                    key={line.productId}
                    className="rounded-2xl border border-dashed border-sf-warning/35 bg-sf-warning/[0.06] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-sf-warning/30 bg-sf-warning/10 text-sf-warning"
                        >
                          <AlertIcon className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="text-base font-semibold tracking-tight text-sf-text-primary">
                            {t.unavailableItemTitle}
                          </h2>
                          <p className="mt-1 text-sm leading-7 text-sf-text-secondary">
                            {t.unavailableItemDescription}
                          </p>
                          <p className="mt-1 text-xs text-sf-text-secondary/80">
                            {t.quantityInCart}{' '}
                            <bdi className="tabular-nums">
                              {formatNumber(line.quantity, locale)}
                            </bdi>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(line.productId)}
                        aria-label={t.removeUnavailableAria}
                        className={REMOVE_BUTTON_CLASS}
                      >
                        <TrashIcon className="size-4" />
                        {t.remove}
                      </button>
                    </div>
                  </li>
                );
              }

              const product = productsById.get(line.productId);

              if (!product) {
                return null;
              }

              return (
                <li
                  key={line.productId}
                  className="rounded-2xl border border-sf-border/45 bg-sf-surface p-4 shadow-[0_16px_40px_rgba(0,0,0,0.22)] sm:p-5"
                >
                  <div className="flex gap-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-sf-border/40 bg-sf-surface-secondary sm:size-24">
                      <StorefrontImage
                        src={product.imageUrl}
                        alt={interpolate(t.productImageAlt, {
                          name: product.name,
                        })}
                        sizes="96px"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="break-words text-base font-semibold tracking-tight text-sf-text-primary">
                            {product.name}
                          </h2>
                          <p className="mt-1 text-sm text-sf-text-secondary">
                            {t.unitPrice}{' '}
                            {line.unitPriceCents === null ? (
                              <span className="font-medium text-sf-accent-light">
                                <bdi dir="auto">{t.priceOnRequest}</bdi>
                              </span>
                            ) : (
                              <span className="font-medium tabular-nums text-sf-text-primary">
                                <bdi dir="ltr">
                                  {formatCents(
                                    line.unitPriceCents,
                                    details.currencyCode,
                                    'symbol',
                                    locale,
                                  )}
                                </bdi>
                              </span>
                            )}
                          </p>
                        </div>
                        {line.unitPriceCents === null ? (
                          <p className="shrink-0 text-sm font-semibold text-sf-accent-light">
                            <bdi dir="auto">{t.priceOnRequest}</bdi>
                          </p>
                        ) : (
                          <p className="shrink-0 text-base font-semibold tabular-nums text-sf-accent-light">
                            <bdi dir="ltr">
                              {line.lineSubtotalCents === null
                                ? '—'
                                : formatCents(
                                    line.lineSubtotalCents,
                                    details.currencyCode,
                                    'symbol',
                                    locale,
                                  )}
                            </bdi>
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div
                          role="group"
                          aria-label={interpolate(t.quantityGroupAria, {
                            name: product.name,
                          })}
                          className="inline-flex items-center rounded-xl border border-sf-border/45 bg-sf-background/50 p-1"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(line.productId, line.quantity - 1)
                            }
                            disabled={line.quantity <= MIN_CART_QUANTITY}
                            aria-label={interpolate(t.decreaseAria, {
                              name: product.name,
                            })}
                            className={ICON_BUTTON_CLASS}
                          >
                            <MinusIcon className="size-4" />
                          </button>
                          <span
                            aria-live="polite"
                            className="min-w-9 text-center text-sm font-semibold tabular-nums text-sf-text-primary"
                          >
                            {formatNumber(line.quantity, locale)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(line.productId, line.quantity + 1)
                            }
                            disabled={line.quantity >= MAX_CART_QUANTITY}
                            aria-label={interpolate(t.increaseAria, {
                              name: product.name,
                            })}
                            className={ICON_BUTTON_CLASS}
                          >
                            <PlusIcon className="size-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(line.productId)}
                          aria-label={interpolate(t.removeAria, {
                            name: product.name,
                          })}
                          className={REMOVE_BUTTON_CLASS}
                        >
                          <TrashIcon className="size-4" />
                          {t.remove}
                        </button>
                      </div>

                      {line.unitPriceCents !== null &&
                      line.lineSubtotalCents === null ? (
                        <p
                          role="alert"
                          className="text-xs leading-5 text-sf-danger"
                        >
                          {t.lineTooLarge}
                        </p>
                      ) : null}
                      {line.quantity >= MAX_CART_QUANTITY ? (
                        <p className="text-xs leading-5 text-sf-warning">
                          {interpolate(t.maxQuantityReached, {
                            max: formatNumber(MAX_CART_QUANTITY, locale),
                          })}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <aside
          aria-labelledby="cart-summary-heading"
          className="lg:sticky lg:top-24"
        >
          <div className="rounded-2xl border border-sf-border/55 bg-sf-surface p-5 shadow-[0_18px_45px_rgba(0,0,0,0.28)] sm:p-6">
            <h2
              id="cart-summary-heading"
              className="text-lg font-semibold tracking-tight text-sf-text-primary"
            >
              {t.summaryTitle}
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sf-text-secondary">
                  {summary.unavailableItemCount > 0
                    ? t.availableItems
                    : t.items}
                </dt>
                <dd className="font-semibold tabular-nums text-sf-text-primary">
                  <bdi>{formatNumber(summary.availableItemCount, locale)}</bdi>
                </dd>
              </div>
              {summary.unavailableItemCount > 0 ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-sf-text-secondary">
                    {t.unavailableExcluded}
                  </dt>
                  <dd className="font-semibold tabular-nums text-sf-text-primary">
                    <bdi>
                      {formatNumber(summary.unavailableItemCount, locale)}
                    </bdi>
                  </dd>
                </div>
              ) : null}
              {summary.quoteItemCount > 0 ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-sf-text-secondary">
                    {t.onRequestItems}
                  </dt>
                  <dd className="font-semibold tabular-nums text-sf-text-primary">
                    <bdi>{formatNumber(summary.quoteItemCount, locale)}</bdi>
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4 border-t border-sf-border/40 pt-3">
                <dt className="font-semibold text-sf-text-primary">
                  {hasMixedPricing ? t.pricedSubtotal : t.subtotal}
                </dt>
                <dd className="text-lg font-semibold tabular-nums text-sf-accent-light">
                  {summary.hasPricingError ? (
                    <bdi dir="ltr">—</bdi>
                  ) : allPricedLinesOnRequest ? (
                    <bdi dir="auto">{t.priceOnRequest}</bdi>
                  ) : (
                    <bdi dir="ltr">
                      {formatCents(
                        summary.subtotalCents,
                        details.currencyCode,
                        'symbol',
                        locale,
                      )}
                    </bdi>
                  )}
                </dd>
              </div>
            </dl>

            <p className="mt-2 text-xs leading-5 text-sf-text-secondary/85">
              {t.pricingNote}
            </p>

            {summary.quoteItemCount > 0 ? (
              <p className="mt-2 rounded-xl border border-sf-border/40 bg-sf-background/45 px-3 py-2 text-xs leading-5 text-sf-text-secondary">
                {t.quoteItemsNote}
              </p>
            ) : null}

            {summary.hasPricingError ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-sf-danger/35 bg-sf-danger/10 px-3 py-2 text-xs leading-5 text-sf-danger"
              >
                {t.orderTooLarge}
              </p>
            ) : null}

            <div className="mt-5 space-y-3">
              {canCheckout ? (
                <Link href="/checkout" className={PRIMARY_BUTTON_CLASS}>
                  {t.proceedCheckout}
                  <ArrowLeftIcon className="size-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className={`${PRIMARY_BUTTON_CLASS} cursor-not-allowed opacity-50`}
                >
                  {t.proceedCheckout}
                  <ArrowLeftIcon className="size-4" />
                </button>
              )}

              <Link href="/#categories" className={SECONDARY_BUTTON_CLASS}>
                {t.continueShopping}
              </Link>
            </div>

            <div className="mt-5 border-t border-sf-border/40 pt-4">
              {confirmingClear ? (
                <div
                  role="group"
                  aria-label={t.clearConfirmGroup}
                  className="rounded-xl border border-sf-danger/35 bg-sf-danger/10 p-3"
                >
                  <p className="text-sm leading-6 text-sf-text-primary">
                    {t.clearConfirmQuestion}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmClear}
                      className="inline-flex items-center rounded-lg bg-sf-danger px-3 py-1.5 text-xs font-semibold text-brand-ink transition-colors hover:bg-[#e5ab99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-danger focus-visible:ring-offset-2 focus-visible:ring-offset-sf-surface"
                    >
                      {t.clearConfirmYes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingClear(false)}
                      className="inline-flex items-center rounded-lg border border-sf-border/50 bg-sf-background/40 px-3 py-1.5 text-xs font-semibold text-sf-text-primary transition-colors hover:bg-sf-surface-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light"
                    >
                      {copy.common.actions.cancel}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingClear(true)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sf-text-secondary transition-colors hover:bg-sf-danger/10 hover:text-sf-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-danger"
                >
                  <TrashIcon className="size-4" />
                  {t.clearCart}
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <header className="camo-pattern camo-page-header max-w-3xl rounded-3xl border border-brand-sand/25 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-8">
        <p className="sf-eyebrow">{t.eyebrow}</p>
        <h1 className="sf-heading-display mt-3 text-3xl sm:text-4xl lg:text-5xl">
          {t.title}
        </h1>
        <p className="mt-4 text-base leading-8 text-sf-text-secondary">
          {t.description}
        </p>
      </header>

      <div className="mt-8">{body}</div>
    </div>
  );
}
