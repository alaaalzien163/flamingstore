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
  'admin-field';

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
  readonly description: string | null;
  readonly price: string | null;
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
  const [description, setDescription] = useState(product?.description ?? '');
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
          className="admin-notice admin-notice-error"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-[#a13326]" />
          <p>{state.message}</p>
        </div>
      ) : null}

      {isEdit ? <input type="hidden" name="id" value={product?.id ?? ''} /> : null}

      <section className="rounded-2xl border border-admin-border-soft bg-admin-surface p-5 shadow-sm shadow-black/5 sm:p-7">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-olive">
            {copy.detailsEyebrow}
          </p>
          <p className="mt-2 text-sm leading-6 text-admin-muted">
            {isEdit ? copy.editDescription : copy.createDescription}
          </p>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="product-main-category"
              className="mb-2 block text-sm font-semibold text-admin-ink"
            >
              {copy.mainCategoryLabel} <span className="text-brand-olive">*</span>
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
              className="admin-help"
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
                className="admin-error"
              >
                {mainCategoryError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="product-subcategory"
              className="mb-2 block text-sm font-semibold text-admin-ink"
            >
              {copy.subcategoryLabel} <span className="text-brand-olive">*</span>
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
              className="admin-help"
            >
              {!mainCategoryId ? (
                copy.subcategoryHelpSelectMain
              ) : availableSubcategories.length === 0 ? (
                <>
                  {copy.subcategoryHelpNoneBefore}
                  <Link
                    href="/admin/subcategories/new"
                    className="font-semibold text-brand-olive underline underline-offset-2 hover:text-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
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
                className="admin-error"
              >
                {subcategoryError}
              </p>
            ) : null}
          </div>

          {showInactiveWarning ? (
            <div
              id="product-inactive-warning"
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#e0d0ac] bg-[#f7f0df] px-3.5 py-3 text-xs leading-5 text-[#5f4a2e] sm:col-span-2"
            >
              <AlertIcon className="mt-0.5 size-4 shrink-0 text-[#8a6a3d]" />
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
              className="mb-2 block text-sm font-semibold text-admin-ink"
            >
              {copy.nameLabel} <span className="text-brand-olive">*</span>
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
              <p id="product-name-error" className="admin-error">
                {nameError}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="product-description"
              className="mb-2 block text-sm font-semibold text-admin-ink"
            >
              {copy.descriptionLabel}{' '}
              <span className="font-normal text-admin-muted">
                {common.optional}
              </span>
            </label>
            <textarea
              id="product-description"
              name="description"
              rows={5}
              autoComplete="off"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              aria-describedby="product-description-help"
              placeholder={copy.descriptionPlaceholder}
              className={`${INPUT_CLASS_NAME} min-h-32 resize-y leading-7`}
            />
            <p id="product-description-help" className="admin-help">
              {copy.descriptionHelp}
            </p>
          </div>

          <div>
            <label
              htmlFor="product-price"
              className="mb-2 block text-sm font-semibold text-admin-ink"
            >
              {copy.priceLabel}{' '}
              <span className="font-normal text-admin-muted">
                {common.optional}
              </span>
            </label>
            <div className="relative">
              <input
                id="product-price"
                name="price"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                aria-invalid={priceError ? true : undefined}
                aria-describedby={priceDescribedBy}
                placeholder={copy.pricePlaceholder}
                dir="ltr"
                className={`${INPUT_CLASS_NAME} pe-32 text-start`}
              />
              <span className="pointer-events-none absolute inset-y-0 end-3.5 flex items-center text-xs font-medium text-admin-muted">
                {copy.priceCurrencySuffix}
              </span>
            </div>
            <p
              id="product-price-help"
              className="admin-help"
            >
              {interpolate(copy.priceHelp, { max: MAX_PRODUCT_PRICE_DISPLAY })}
            </p>
            {priceError ? (
              <p id="product-price-error" className="admin-error">
                {priceError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="product-sort-order"
              className="mb-2 block text-sm font-semibold text-admin-ink"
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
              className="admin-help"
            >
              {common.sortOrderHelp}
            </p>
            {sortOrderError ? (
              <p
                id="product-sort-order-error"
                className="admin-error"
              >
                {sortOrderError}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <span className="mb-2 block text-sm font-semibold text-admin-ink">
              {common.status}
            </span>
            <label
              htmlFor="product-active"
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-admin-border-soft bg-admin-surface-soft px-3.5 py-3"
            >
              <input
                id="product-active"
                name="isActive"
                type="checkbox"
                value="true"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 rounded border-admin-border accent-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
              />
              <span>
                <span className="block text-sm font-medium text-admin-ink">
                  {isActive ? common.active : common.inactive}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-admin-muted">
                  {copy.statusHelp}
                </span>
              </span>
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-admin-border-soft bg-admin-surface p-5 shadow-sm shadow-black/5 sm:p-7">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-olive">
            {copy.imageEyebrow}
          </p>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-admin-ink">
            {isEdit ? copy.imageEditTitle : copy.imageCreateTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-admin-muted">
            {copy.imageDescription}
          </p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start">
          <div>
            <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-admin-border-soft bg-admin-surface-soft">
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
                <div className="flex flex-col items-center gap-2 px-4 text-center text-admin-subtle">
                  <ImageIcon className="size-8" />
                  <span className="text-xs font-medium">
                    {isEdit ? copy.noImageStored : copy.noImageSelected}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-admin-muted">
              {hasNewImage && selectedFileName ? (
                <>
                  <span className="font-medium text-[#374331]">
                    {common.newImagePreview}{' '}
                    <span className="font-normal">{selectedFileName}</span>
                  </span>
                  <button
                    type="button"
                    onClick={clearSelectedImage}
                    className="font-semibold text-brand-olive underline underline-offset-2 hover:text-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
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
              className="mb-2 block text-sm font-semibold text-admin-ink"
            >
              {copy.imageLabel}{' '}
              {isEdit ? (
                <span className="font-normal text-admin-muted">{common.optional}</span>
              ) : (
                <span className="text-brand-olive">*</span>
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
              className="admin-file-field"
            />
            <p
              id="product-image-help"
              className="admin-help"
            >
              {common.imageHelp}{' '}
              {isEdit ? common.imageHelpEdit : common.imageHelpCreate}
            </p>
            {imageError ? (
              <p id="product-image-error" className="admin-error">
                {imageError}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={cancelHref}
          className="admin-button-secondary px-4"
        >
          {common.cancel}
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="admin-button-primary px-5"
        >
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-brand-ink/25 border-t-brand-ink"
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
