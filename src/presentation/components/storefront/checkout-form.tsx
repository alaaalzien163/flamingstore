'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useActionState,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { summarizeCart } from '@/application/cart/cart-totals';
import { formatCents } from '@/application/order/money';
import {
  MAX_CUSTOMER_ADDRESS_LENGTH,
  MAX_CUSTOMER_NAME_LENGTH,
  MAX_CUSTOMER_NEIGHBORHOOD_LENGTH,
  MAX_CUSTOMER_NOTES_LENGTH,
  MAX_CUSTOMER_PHONE_LENGTH,
} from '@/application/order/validation';
import {
  DELIVERY_AREA_IDS,
  isDeliveryAreaId,
  type DeliveryAreaId,
} from '@/domain/entities/delivery-area';
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { submitWhatsAppOrderAction } from '@/presentation/actions/checkout-actions';
import type { CheckoutFormState } from '@/presentation/actions/checkout-action-state';
import { useCart } from './cart-provider';
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  RefreshIcon,
  WhatsAppIcon,
} from './storefront-icons';
import { useCartProductDetails } from './use-cart-product-details';

const INITIAL_STATE: CheckoutFormState = { status: 'idle' };

const INPUT_CLASS_NAME = 'sf-field';
const LABEL_CLASS_NAME = 'sf-label';
const FIELD_ERROR_CLASS_NAME = 'mt-2 text-sm text-sf-danger';
const PRIMARY_BUTTON_CLASS = 'sf-button-primary w-full px-5 py-3 text-sm';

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

function CheckoutSection({
  children,
  locale,
}: {
  readonly children: ReactNode;
  readonly locale: Locale;
}) {
  const t = getDictionary(locale).storefront.checkout;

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

      <div className="mt-8">{children}</div>
    </div>
  );
}

interface CheckoutFormProps {
  readonly locale?: Locale;
}

export function CheckoutForm({ locale = 'ar' }: CheckoutFormProps) {
  const router = useRouter();
  const { items, hydrated } = useCart();
  const details = useCartProductDetails(items, hydrated, locale);
  const [state, formAction, pending] = useActionState(
    submitWhatsAppOrderAction,
    INITIAL_STATE,
  );
  const copy = getDictionary(locale);
  const t = copy.storefront.checkout;
  const deliveryAreaLabels = copy.messages.deliveryAreas;

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAreaId | ''>('');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const shouldRedirectToCart = hydrated && items.length === 0;

  useEffect(() => {
    if (shouldRedirectToCart) {
      router.replace('/cart');
    }
  }, [shouldRedirectToCart, router]);

  const productsById = useMemo(
    () =>
      new Map(details.products.map((product) => [product.productId, product])),
    [details.products],
  );
  const summary = useMemo(
    () =>
      summarizeCart(items, details.products, details.unavailableProductIds),
    [items, details.products, details.unavailableProductIds],
  );
  const availableLines = summary.lines.filter(
    (line) => line.kind === 'available',
  );
  const checkoutCartJson = useMemo(
    () =>
      JSON.stringify(
        summary.lines.flatMap((line) =>
          line.kind === 'available'
            ? [{ productId: line.productId, quantity: line.quantity }]
            : [],
        ),
      ),
    [summary.lines],
  );
  const allPricedLinesOnRequest =
    summary.availableItemCount > 0 &&
    summary.pricedItemCount === 0 &&
    summary.quoteItemCount > 0;
  const hasMixedPricing =
    summary.pricedItemCount > 0 && summary.quoteItemCount > 0;

  const fieldErrors = state.status === 'error' ? state.fieldErrors : undefined;
  const fullNameError = fieldErrors?.fullName;
  const phoneNumberError = fieldErrors?.phoneNumber;
  const deliveryAreaError = fieldErrors?.deliveryArea;
  const neighborhoodError = fieldErrors?.neighborhood;
  const addressError = fieldErrors?.address;
  const notesError = fieldErrors?.notes;

  const unavailableProducts =
    state.status === 'error' && state.unavailableProductIds
      ? Array.from(new Set(state.unavailableProductIds)).map((productId) => ({
          id: productId,
          name:
            productsById.get(productId)?.name ??
            t.unavailableProductFallback,
        }))
      : [];

  if (!hydrated) {
    return (
      <CheckoutSection locale={locale}>
        <LoadingPanel label={t.loading} />
      </CheckoutSection>
    );
  }

  if (shouldRedirectToCart) {
    return (
      <CheckoutSection locale={locale}>
        <div className="sf-panel-soft px-6 py-12 text-center">
          <p className="text-sm text-sf-text-secondary">
            {t.emptyRedirect}
          </p>
          <Link
            href="/cart"
            className="sf-link mt-4 inline-flex items-center gap-2 text-sm font-semibold"
          >
            {t.goToCart}
            <ArrowLeftIcon className="size-4" />
          </Link>
        </div>
      </CheckoutSection>
    );
  }

  if (details.status === 'idle' || details.status === 'loading') {
    return (
      <CheckoutSection locale={locale}>
        <LoadingPanel label={t.loadingPrices} />
      </CheckoutSection>
    );
  }

  if (details.status === 'error') {
    return (
      <CheckoutSection locale={locale}>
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
              <p
                dir="auto"
                className="mt-1 text-sm leading-7 text-sf-text-secondary"
              >
                {details.message ?? t.errorFallback}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={details.retry}
                  className="inline-flex items-center gap-2 rounded-lg border border-sf-danger/40 bg-sf-background/40 px-3 py-2 text-sm font-semibold text-sf-danger transition-colors hover:bg-sf-danger/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-danger"
                >
                  <RefreshIcon className="size-4" />
                  {t.retry}
                </button>
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-2 rounded-lg border border-sf-border/50 bg-sf-background/40 px-3 py-2 text-sm font-semibold text-sf-text-primary transition-colors hover:bg-sf-surface-accent/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light"
                >
                  {t.backToCart}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </CheckoutSection>
    );
  }

  if (summary.availableItemCount === 0) {
    return (
      <CheckoutSection locale={locale}>
        <div
          role="alert"
          className="rounded-2xl border border-sf-warning/35 bg-sf-warning/10 p-5 text-sm leading-7 text-sf-warning sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertIcon className="mt-0.5 size-5 shrink-0 text-sf-warning" />
            <div>
              <h2 className="text-base font-semibold text-sf-text-primary">
                {t.noAvailableTitle}
              </h2>
              <p className="mt-1 text-sf-text-secondary">
                {t.noAvailableDescription}
              </p>
              <Link
                href="/cart"
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-sf-warning/40 bg-sf-background/40 px-3 py-2 text-sm font-semibold text-sf-warning transition-colors hover:bg-sf-warning/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-warning"
              >
                {t.backToCart}
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </CheckoutSection>
    );
  }

  return (
    <CheckoutSection locale={locale}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="min-w-0 space-y-5">
          {summary.unavailableItemCount > 0 ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sf-warning/35 bg-sf-warning/10 px-4 py-3 text-sm leading-7 text-sf-warning"
            >
              <p>{t.unavailableNotice}</p>
              <Link
                href="/cart"
                className="inline-flex items-center rounded-lg border border-sf-warning/40 bg-sf-background/40 px-3 py-1.5 text-xs font-semibold text-sf-warning transition-colors hover:bg-sf-warning/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-warning"
              >
                {t.reviewCart}
              </Link>
            </div>
          ) : null}

          <form
            action={formAction}
            noValidate
            className="rounded-2xl border border-sf-border/55 bg-sf-surface p-5 shadow-[0_18px_45px_rgba(0,0,0,0.28)] sm:p-6"
          >
            <input type="hidden" name="cartItems" value={checkoutCartJson} />

            {state.status === 'error' ? (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-sf-danger/35 bg-sf-danger/10 px-4 py-3 text-sm leading-7 text-sf-text-secondary"
              >
                <div className="flex items-start gap-3">
                  <AlertIcon className="mt-0.5 size-5 shrink-0 text-sf-danger" />
                  <div className="min-w-0">
                    <p dir="auto">{state.message}</p>
                    {unavailableProducts.length > 0 ? (
                      <div className="mt-2">
                        <p className="font-semibold text-sf-text-primary">
                          {t.unavailableProductsLabel}
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 ps-5">
                          {unavailableProducts.map((product) => (
                            <li
                              key={product.id}
                              dir="auto"
                              className="break-words"
                            >
                              {product.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {!state.fieldErrors ? (
                      <Link
                        href="/cart"
                        className="mt-3 inline-flex items-center gap-1.5 font-semibold text-sf-accent-light underline underline-offset-2 transition-colors hover:text-sf-text-primary"
                      >
                        {state.unavailableProductIds &&
                        state.unavailableProductIds.length > 0
                          ? t.errorBackToCartUnavailable
                          : t.backToCart}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-5">
              <div>
                <label htmlFor="checkout-full-name" className={LABEL_CLASS_NAME}>
                  {t.fullNameLabel}
                </label>
                <input
                  id="checkout-full-name"
                  name="fullName"
                  type="text"
                  required
                  maxLength={MAX_CUSTOMER_NAME_LENGTH}
                  autoComplete="name"
                  disabled={pending}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  aria-invalid={fullNameError ? true : undefined}
                  aria-describedby={
                    fullNameError ? 'checkout-full-name-error' : undefined
                  }
                  placeholder={t.fullNamePlaceholder}
                  className={INPUT_CLASS_NAME}
                />
                {fullNameError ? (
                  <p
                    id="checkout-full-name-error"
                    className={FIELD_ERROR_CLASS_NAME}
                  >
                    {fullNameError}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone-number"
                  className={LABEL_CLASS_NAME}
                >
                  {t.phoneLabel}
                </label>
                <input
                  id="checkout-phone-number"
                  name="phoneNumber"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  required
                  maxLength={MAX_CUSTOMER_PHONE_LENGTH}
                  autoComplete="tel"
                  disabled={pending}
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  aria-invalid={phoneNumberError ? true : undefined}
                  aria-describedby={
                    phoneNumberError
                      ? 'checkout-phone-number-error'
                      : 'checkout-phone-number-hint'
                  }
                  placeholder={t.phonePlaceholder}
                  className={`${INPUT_CLASS_NAME} text-start`}
                />
                {phoneNumberError ? (
                  <p
                    id="checkout-phone-number-error"
                    className={FIELD_ERROR_CLASS_NAME}
                  >
                    {phoneNumberError}
                  </p>
                ) : (
                  <p
                    id="checkout-phone-number-hint"
                    className="mt-2 text-xs leading-5 text-sf-text-secondary/80"
                  >
                    {t.phoneHint}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-delivery-area"
                  className={LABEL_CLASS_NAME}
                >
                  {t.deliveryAreaLabel}
                </label>
                <select
                  id="checkout-delivery-area"
                  name="deliveryArea"
                  required
                  autoComplete="address-level1"
                  disabled={pending}
                  value={deliveryArea}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDeliveryArea(isDeliveryAreaId(value) ? value : '');
                  }}
                  aria-invalid={deliveryAreaError ? true : undefined}
                  aria-describedby={
                    deliveryAreaError
                      ? 'checkout-delivery-area-error'
                      : undefined
                  }
                  className={`${INPUT_CLASS_NAME} cursor-pointer`}
                >
                  <option value="">{t.deliveryAreaPlaceholder}</option>
                  {DELIVERY_AREA_IDS.map((areaId) => (
                    <option key={areaId} value={areaId}>
                      {deliveryAreaLabels[areaId]}
                    </option>
                  ))}
                </select>
                {deliveryAreaError ? (
                  <p
                    id="checkout-delivery-area-error"
                    className={FIELD_ERROR_CLASS_NAME}
                  >
                    {deliveryAreaError}
                  </p>
                ) : null}
              </div>

              {deliveryArea ? (
                <div>
                  <label
                    htmlFor="checkout-neighborhood"
                    className={LABEL_CLASS_NAME}
                  >
                    {t.neighborhoodLabel}
                  </label>
                  <input
                    id="checkout-neighborhood"
                    name="neighborhood"
                    type="text"
                    required
                    maxLength={MAX_CUSTOMER_NEIGHBORHOOD_LENGTH}
                    autoComplete="address-level3"
                    disabled={pending}
                    value={neighborhood}
                    onChange={(event) => setNeighborhood(event.target.value)}
                    aria-invalid={neighborhoodError ? true : undefined}
                    aria-describedby={
                      neighborhoodError
                        ? 'checkout-neighborhood-error'
                        : undefined
                    }
                    placeholder={t.neighborhoodPlaceholder}
                    className={INPUT_CLASS_NAME}
                  />
                  {neighborhoodError ? (
                    <p
                      id="checkout-neighborhood-error"
                      className={FIELD_ERROR_CLASS_NAME}
                    >
                      {neighborhoodError}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div>
                <label htmlFor="checkout-address" className={LABEL_CLASS_NAME}>
                  {t.addressLabel}{' '}
                  <span className="font-normal text-sf-text-secondary">
                    {t.optional}
                  </span>
                </label>
                <textarea
                  id="checkout-address"
                  name="address"
                  rows={2}
                  maxLength={MAX_CUSTOMER_ADDRESS_LENGTH}
                  autoComplete="street-address"
                  disabled={pending}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  aria-invalid={addressError ? true : undefined}
                  aria-describedby={
                    addressError ? 'checkout-address-error' : undefined
                  }
                  placeholder={t.addressPlaceholder}
                  className={INPUT_CLASS_NAME}
                />
                {addressError ? (
                  <p
                    id="checkout-address-error"
                    className={FIELD_ERROR_CLASS_NAME}
                  >
                    {addressError}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="checkout-notes" className={LABEL_CLASS_NAME}>
                  {t.notesLabel}{' '}
                  <span className="font-normal text-sf-text-secondary">
                    {t.optional}
                  </span>
                </label>
                <textarea
                  id="checkout-notes"
                  name="notes"
                  rows={3}
                  maxLength={MAX_CUSTOMER_NOTES_LENGTH}
                  disabled={pending}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  aria-invalid={notesError ? true : undefined}
                  aria-describedby={
                    notesError ? 'checkout-notes-error' : undefined
                  }
                  placeholder={t.notesPlaceholder}
                  className={INPUT_CLASS_NAME}
                />
                {notesError ? (
                  <p
                    id="checkout-notes-error"
                    className={FIELD_ERROR_CLASS_NAME}
                  >
                    {notesError}
                  </p>
                ) : null}
              </div>
            </div>

            {summary.hasPricingError ? (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-sf-danger/35 bg-sf-danger/10 px-4 py-3 text-sm leading-7 text-sf-danger"
              >
                {t.pricingError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={pending || summary.hasPricingError}
              className={`${PRIMARY_BUTTON_CLASS} mt-6 py-3.5 disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {pending ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-brand-ink/30 border-t-brand-ink motion-reduce:animate-none"
                  />
                  {t.submitPending}
                </>
              ) : (
                <>
                  <WhatsAppIcon className="size-4" />
                  {t.submit}
                </>
              )}
            </button>

            <div className="mt-4 rounded-xl border border-sf-border/40 bg-sf-background/45 p-4 text-sm leading-7 text-sf-text-secondary">
              <p className="font-semibold text-sf-text-primary">
                {t.howItWorksTitle}
              </p>
              <ul className="mt-2 list-disc space-y-1 ps-5">
                <li>{t.howItWorks1}</li>
                <li>
                  {t.howItWorks2Prefix}
                  <strong className="font-semibold text-sf-text-primary">
                    {t.howItWorks2Strong}
                  </strong>
                  {t.howItWorks2Suffix}
                </li>
                <li>{t.howItWorks3}</li>
              </ul>
            </div>
          </form>
        </div>

        <aside
          aria-labelledby="checkout-summary-heading"
          className="lg:sticky lg:top-24"
        >
          <div className="rounded-2xl border border-sf-border/55 bg-sf-surface p-5 shadow-[0_18px_45px_rgba(0,0,0,0.28)] sm:p-6">
            <h2
              id="checkout-summary-heading"
              className="text-lg font-semibold tracking-tight text-sf-text-primary"
            >
              {t.summaryTitle}
            </h2>

            <ul role="list" className="mt-4 divide-y divide-sf-border/25">
              {availableLines.map((line) => {
                const product = productsById.get(line.productId);

                if (!product) {
                  return null;
                }

                return (
                  <li key={line.productId} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="break-words font-medium text-sf-text-primary">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs text-sf-text-secondary">
                          {line.unitPriceCents === null ? (
                            <bdi dir="auto">
                              {formatNumber(line.quantity, locale)} ×{' '}
                              {t.priceOnRequest}
                            </bdi>
                          ) : (
                            <bdi dir="ltr">
                              {formatNumber(line.quantity, locale)} ×{' '}
                              {formatCents(
                                line.unitPriceCents,
                                details.currencyCode,
                                'symbol',
                                locale,
                              )}
                            </bdi>
                          )}
                        </p>
                      </div>
                      {line.unitPriceCents === null ? (
                        <p className="shrink-0 text-sm font-semibold text-sf-accent-light">
                          <bdi dir="auto">{t.priceOnRequest}</bdi>
                        </p>
                      ) : (
                        <p className="shrink-0 font-semibold tabular-nums text-sf-text-primary">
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
                  </li>
                );
              })}
            </ul>

            {summary.unavailableItemCount > 0 ? (
              <p className="mt-3 rounded-lg border border-sf-warning/30 bg-sf-warning/10 px-3 py-2 text-xs leading-5 text-sf-warning">
                {t.unavailableExcludedNote}
              </p>
            ) : null}

            <dl className="mt-3 border-t border-sf-border/40 pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sf-text-secondary">
                  {summary.availableItemCount === 1
                    ? t.itemSingular
                    : t.itemPlural}
                </dt>
                <dd className="font-semibold tabular-nums text-sf-text-primary">
                  <bdi>{formatNumber(summary.availableItemCount, locale)}</bdi>
                </dd>
              </div>
              {summary.quoteItemCount > 0 ? (
                <div className="mt-2 flex items-center justify-between gap-4">
                  <dt className="text-sf-text-secondary">
                    {t.onRequestItems}
                  </dt>
                  <dd className="font-semibold tabular-nums text-sf-text-primary">
                    <bdi>{formatNumber(summary.quoteItemCount, locale)}</bdi>
                  </dd>
                </div>
              ) : null}
              <div className="mt-3 flex items-center justify-between gap-4">
                <dt className="font-semibold text-sf-text-primary">
                  {hasMixedPricing ? t.pricedTotal : t.total}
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
              {t.serverNote}
            </p>

            {summary.quoteItemCount > 0 ? (
              <p className="mt-2 rounded-xl border border-sf-border/40 bg-sf-background/45 px-3 py-2 text-xs leading-5 text-sf-text-secondary">
                {t.quoteItemsNote}
              </p>
            ) : null}

            <Link
              href="/cart"
              className="sf-link mt-5 inline-flex items-center gap-2 text-sm font-semibold"
            >
              {t.backToCart}
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </aside>
      </div>
    </CheckoutSection>
  );
}
