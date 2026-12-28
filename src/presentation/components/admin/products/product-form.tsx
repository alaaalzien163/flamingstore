'use client';

import Link from 'next/link';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { MAX_IMAGE_BYTES } from '@/application/shared/validation';
import {
  MAX_PRODUCT_NAME_LENGTH,
  MAX_PRODUCT_PRICE_DISPLAY,
} from '@/application/products/validation';
import { interpolate } from '@/i18n/format';
import { useI18n } from '@/presentation/i18n/client';
import type { ProductFormState } from '@/presentation/actions/product-action-state';
import {
  createProductAction,
  updateProductAction,
} from '@/presentation/actions/product-actions';
import { AlertIcon, ArrowRightIcon, ImageIcon } from '../icons';

const INITIAL_STATE: ProductFormState = { status: 'idle' };
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const INPUT_CLASS_NAME =
  'block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 aria-invalid:border-red-500 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-slate-500';

export interface ProductMainCategoryOption {
  readonly id: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface ProductSubcategoryOption {
  readonly id: string;
  readonly mainCategoryId: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface EditableProduct {
  readonly id: string;
  readonly mainCategoryId: string;
  readonly subcategoryId: string;
  readonly name: string;
  readonly price: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly imageUrl: string | null;
}

interface ProductFormProps {
  readonly mode: 'create' | 'edit';
  readonly mainCategories: readonly ProductMainCategoryOption[];
  readonly subcategories: readonly ProductSubcategoryOption[];
  readonly product?: EditableProduct;
  readonly cancelHref: string;
}

export function ProductForm({
  mode,
  mainCategories,
  subcategories,
  product,
  cancelHref,
}: ProductFormProps) {
  const { t } = useI18n();
  const copy = t.admin.products.form;
  const common = t.admin.common;
  const isEdit = mode === 'edit';
  const action = isEdit ? updateProductAction : createProductAction;
  const [state, dispatch, pending] = useActionState(action, INITIAL_STATE);

  const [mainCategoryId, setMainCategoryId] = useState(
    product?.mainCategoryId ?? '',
  );
  const [subcategoryId, setSubcategoryId] = useState(
    product?.subcategoryId ?? '',
  );
  const [name, setName] = useState(product?.name ?? '');
  const [price, setPrice] = useState(product?.price ?? '');
  const [sortOrder, setSortOrder] = useState(
    product ? String(product.sortOrder) : '0',
  );
  const [isActive, setIsActive] = useState(
    product ? product.isActive : true,
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [clientImageError, setClientImageError] = useState<string | null>(null);
  const [imageTouched, setImageTouched] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const fieldErrors = state.status === 'error' ? state.fieldErrors : undefined;
  const mainCategoryError = fieldErrors?.mainCategoryId;
  const subcategoryError = fieldErrors?.subcategoryId;
  const nameError = fieldErrors?.name;
  const priceError = fieldErrors?.price;
  const sortOrderError = fieldErrors?.sortOrder;
  const imageError =
    clientImageError ?? (imageTouched ? undefined : fieldErrors?.image);

  const selectedMainCategory =
    mainCategories.find((category) => category.id === mainCategoryId) ?? null;
  const availableSubcategories = mainCategoryId
    ? subcategories.filter(
        (subcategory) => subcategory.mainCategoryId === mainCategoryId,
      )
    : [];
  const selectedSubcategory =
    availableSubcategories.find(
      (subcategory) => subcategory.id === subcategoryId,
    ) ?? null;

  const selectedMainCategoryInactive =
    selectedMainCategory !== null && !selectedMainCategory.isActive;
  const selectedSubcategoryInactive =
    selectedSubcategory !== null && !selectedSubcategory.isActive;
  const showInactiveWarning =
    selectedMainCategoryInactive || selectedSubcategoryInactive;

  const mainCategoryDescribedBy = [
    'product-main-category-help',
    selectedMainCategoryInactive ? 'product-inactive-warning' : null,
    mainCategoryError ? 'product-main-category-error' : null,
  ]
    .filter(Boolean)
    .join(' ');

  const subcategoryDescribedBy = [
    'product-subcategory-help',
    showInactiveWarning ? 'product-inactive-warning' : null,
    subcategoryError ? 'product-subcategory-error' : null,
  ]
    .filter(Boolean)
    .join(' ');

  const priceDescribedBy = priceError
    ? 'product-price-help product-price-error'
    : 'product-price-help';
  const sortOrderDescribedBy = sortOrderError
    ? 'product-sort-order-help product-sort-order-error'
    : 'product-sort-order-help';
  const imageDescribedBy = imageError
    ? 'product-image-help product-image-error'
    : 'product-image-help';

  const mainCategoryStatus = (isActive: boolean) =>
    isActive ? common.active : common.inactive;

  function handleMainCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    setMainCategoryId(event.target.value);
    setSubcategoryId('');
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    setImageTouched(true);
    setClientImageError(null);

    if (!file) {
      setPreviewUrl(null);
      setSelectedFileName(null);
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      setClientImageError(t.messages.images.unsupportedType);
      setPreviewUrl(null);
      setSelectedFileName(null);
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setClientImageError(t.messages.images.tooLarge);
      setPreviewUrl(null);
      setSelectedFileName(null);
      event.target.value = '';
      return;
    }

    setSelectedFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearSelectedImage() {
    setPreviewUrl(null);
    setSelectedFileName(null);
    setClientImageError(null);
    setImageTouched(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending) {
      return;
    }

    if (!isEdit && !previewUrl) {
      setClientImageError(t.messages.product.imageRequired);
      return;
    }

    setImageTouched(false);
    const formData = new FormData(event.currentTarget);

    // The form uses onSubmit instead of a form action so controlled fields and
    // the selected file preview survive validation errors. useActionState's
    // dispatch must run inside a transition for pending state to update.
    startTransition(() => {
      dispatch(formData);
    });
  }

  const hasNewImage = previewUrl !== null;
  const existingImageUrl = isEdit ? product?.imageUrl ?? null : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {state.status === 'error' && state.message ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-red-600" />
          <p>{state.message}</p>
        </div>
      ) : null}

      {isEdit ? <input type="hidden" name="id" value={product?.id ?? ''} /> : null}

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm shadow-stone-200/60 sm:p-7">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">
            {copy.detailsEyebrow}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isEdit ? copy.editDescription : copy.createDescription}
          </p>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="product-main-category"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {copy.mainCategoryLabel} <span className="text-orange-600">*</span>
            </label>
            <select
              id="product-main-category"
              name="mainCategoryId"
              required
              value={mainCategoryId}
              onChange={handleMainCategoryChange}
              aria-invalid={mainCategoryError ? true : undefined}
              aria-describedby={mainCategoryDescribedBy}
              className={`${INPUT_CLASS_NAME} cursor-pointer`}
            >
              <option value="" disabled>
                {copy.selectMainCategory}
              </option>
              {mainCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {interpolate(copy.optionStatus, {
                    name: category.name,
                    status: mainCategoryStatus(category.isActive),
                  })}
                </option>
              ))}
            </select>
            <p
              id="product-main-category-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {selectedMainCategory
                ? interpolate(copy.mainCategoryHelpSelected, {
                    name: selectedMainCategory.name,
                    status: mainCategoryStatus(selectedMainCategory.isActive),
                  })
                : copy.mainCategoryHelpDefault}
            </p>
            {mainCategoryError ? (
              <p
                id="product-main-category-error"
                className="mt-2 text-sm text-red-600"
              >
                {mainCategoryError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="product-subcategory"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {copy.subcategoryLabel} <span className="text-orange-600">*</span>
            </label>
            <select
              id="product-subcategory"
              name="subcategoryId"
              required
              value={subcategoryId}
              disabled={!mainCategoryId || availableSubcategories.length === 0}
              onChange={(event) => setSubcategoryId(event.target.value)}
              aria-invalid={subcategoryError ? true : undefined}
              aria-describedby={subcategoryDescribedBy}
              className={`${INPUT_CLASS_NAME} cursor-pointer`}
            >
              <option value="" disabled>
                {!mainCategoryId
                  ? copy.selectMainCategoryFirst
                  : availableSubcategories.length === 0
                    ? copy.noSubcategoriesAvailable
                    : copy.selectSubcategory}
              </option>
              {availableSubcategories.map((subcategory) => (
                <option key={subcategory.id} value={subcategory.id}>
                  {interpolate(copy.optionStatus, {
                    name: subcategory.name,
                    status: mainCategoryStatus(subcategory.isActive),
                  })}
                </option>
              ))}
            </select>
            <p
              id="product-subcategory-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {!mainCategoryId ? (
                copy.subcategoryHelpSelectMain
              ) : availableSubcategories.length === 0 ? (
                <>
                  {copy.subcategoryHelpNoneBefore}
                  <Link
                    href="/admin/subcategories/new"
                    className="font-semibold text-orange-700 underline underline-offset-2 hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                  >
                    {copy.subcategoryHelpNoneLink}
                  </Link>
                  {copy.subcategoryHelpNoneAfter}
                </>
              ) : selectedMainCategory && selectedSubcategory ? (
                interpolate(copy.parentContext, {
                  main: selectedMainCategory.name,
                  sub: selectedSubcategory.name,
                })
              ) : (
                interpolate(copy.subcategoryHelpShowing, {
                  name: selectedMainCategory?.name ?? '',
                })
              )}
            </p>
            {subcategoryError ? (
              <p
                id="product-subcategory-error"
                className="mt-2 text-sm text-red-600"
              >
                {subcategoryError}
              </p>
            ) : null}
          </div>

          {showInactiveWarning ? (
            <div
              id="product-inactive-warning"
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900 sm:col-span-2"
            >
              <AlertIcon className="mt-0.5 size-4 shrink-0 text-amber-600" />
              <div className="space-y-1">
                {selectedMainCategoryInactive ? (
                  <p>{copy.mainCategoryInactiveWarning}</p>
                ) : null}
                {selectedSubcategoryInactive ? (
                  <p>{copy.subcategoryInactiveWarning}</p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="sm:col-span-2">
            <label
              htmlFor="product-name"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {copy.nameLabel} <span className="text-orange-600">*</span>
            </label>
            <input
              id="product-name"
              name="name"
              type="text"
              required
              maxLength={MAX_PRODUCT_NAME_LENGTH}
              autoComplete="off"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? 'product-name-error' : undefined}
              placeholder={copy.namePlaceholder}
              className={INPUT_CLASS_NAME}
            />
            {nameError ? (
              <p id="product-name-error" className="mt-2 text-sm text-red-600">
                {nameError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="product-price"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {copy.priceLabel} <span className="text-orange-600">*</span>
            </label>
            <div className="relative">
              <input
                id="product-price"
                name="price"
                type="text"
                inputMode="decimal"
                required
                autoComplete="off"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                aria-invalid={priceError ? true : undefined}
                aria-describedby={priceDescribedBy}
                placeholder={copy.pricePlaceholder}
                dir="ltr"
                className={`${INPUT_CLASS_NAME} pe-32 text-start`}
              />
              <span className="pointer-events-none absolute inset-y-0 end-3.5 flex items-center text-xs font-medium text-slate-500">
                {copy.priceCurrencySuffix}
              </span>
            </div>
            <p
              id="product-price-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {interpolate(copy.priceHelp, { max: MAX_PRODUCT_PRICE_DISPLAY })}
            </p>
            {priceError ? (
              <p id="product-price-error" className="mt-2 text-sm text-red-600">
                {priceError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="product-sort-order"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {common.sortOrder}
            </label>
            <input
              id="product-sort-order"
              name="sortOrder"
              type="number"
              step={1}
              inputMode="numeric"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              aria-invalid={sortOrderError ? true : undefined}
              aria-describedby={sortOrderDescribedBy}
              className={INPUT_CLASS_NAME}
            />
            <p
              id="product-sort-order-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {common.sortOrderHelp}
            </p>
            {sortOrderError ? (
              <p
                id="product-sort-order-error"
                className="mt-2 text-sm text-red-600"
              >
                {sortOrderError}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <span className="mb-2 block text-sm font-semibold text-slate-900">
              {common.status}
            </span>
            <label
              htmlFor="product-active"
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3"
            >
              <input
                id="product-active"
                name="isActive"
                type="checkbox"
                value="true"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 rounded border-stone-300 accent-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              />
              <span>
                <span className="block text-sm font-medium text-slate-900">
                  {isActive ? common.active : common.inactive}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                  {copy.statusHelp}
                </span>
              </span>
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm shadow-stone-200/60 sm:p-7">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">
            {copy.imageEyebrow}
          </p>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-950">
            {isEdit ? copy.imageEditTitle : copy.imageCreateTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {copy.imageDescription}
          </p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start">
          <div>
            <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
              {hasNewImage && previewUrl ? (
                // Local blob preview; next/image cannot optimize object URLs.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt={copy.previewSelectedAlt}
                  className="h-full w-full object-cover"
                />
              ) : existingImageUrl ? (
                // Public Supabase Storage object; keep this as a plain img for admin previews.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={existingImageUrl}
                  alt={interpolate(copy.previewCurrentAlt, {
                    name: product?.name ?? copy.previewCurrentFallbackName,
                  })}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 text-center text-slate-400">
                  <ImageIcon className="size-8" />
                  <span className="text-xs font-medium">
                    {isEdit ? copy.noImageStored : copy.noImageSelected}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              {hasNewImage && selectedFileName ? (
                <>
                  <span className="font-medium text-slate-700">
                    {common.newImagePreview}{' '}
                    <span className="font-normal">{selectedFileName}</span>
                  </span>
                  <button
                    type="button"
                    onClick={clearSelectedImage}
                    className="font-semibold text-orange-700 underline underline-offset-2 hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                  >
                    {isEdit && existingImageUrl
                      ? common.keepCurrentImage
                      : common.removeSelection}
                  </button>
                </>
              ) : existingImageUrl && isEdit ? (
                <span>{common.currentImageReplace}</span>
              ) : (
                <span>{common.chooseImageFromDevice}</span>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="product-image"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {copy.imageLabel}{' '}
              {isEdit ? (
                <span className="font-normal text-slate-500">{common.optional}</span>
              ) : (
                <span className="text-orange-600">*</span>
              )}
            </label>
            <input
              ref={fileInputRef}
              id="product-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              aria-invalid={imageError ? true : undefined}
              aria-describedby={imageDescribedBy}
              className="block w-full cursor-pointer rounded-xl border border-stone-300 bg-white text-sm text-slate-600 shadow-sm outline-none file:me-4 file:cursor-pointer file:border-0 file:border-e file:border-solid file:border-stone-200 file:bg-stone-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-stone-100 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 aria-invalid:border-red-500"
            />
            <p
              id="product-image-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {common.imageHelp}{' '}
              {isEdit ? common.imageHelpEdit : common.imageHelpCreate}
            </p>
            {imageError ? (
              <p id="product-image-error" className="mt-2 text-sm text-red-600">
                {imageError}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={cancelHref}
          className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          {common.cancel}
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/15 transition hover:from-orange-400 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-slate-950/25 border-t-slate-950"
              />
              {isEdit ? common.savingChanges : copy.creatingButton}
            </>
          ) : (
            <>
              {isEdit ? common.saveChanges : copy.createButton}
              <ArrowRightIcon className="size-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
