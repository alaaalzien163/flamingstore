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
  MAX_PRODUCT_IMAGE_COUNT,
  MAX_PRODUCT_NAME_LENGTH,
} from '@/application/products/validation';
import { formatNumber, interpolate } from '@/i18n/format';
import { useI18n } from '@/presentation/i18n/client';
import type { ProductFormState } from '@/presentation/actions/product-action-state';
import {
  createProductAction,
  updateProductAction,
} from '@/presentation/actions/product-actions';
import { AlertIcon, ArrowRightIcon, ImageIcon, TrashIcon } from '../icons';

const INITIAL_STATE: ProductFormState = { status: 'idle' };
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const INPUT_CLASS_NAME = 'admin-field';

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

export interface EditableProductImage {
  readonly id: string;
  readonly url: string | null;
  readonly isPrimary: boolean;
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
  readonly images: readonly EditableProductImage[];
}

interface ExistingImageItem {
  readonly kind: 'existing';
  readonly id: string;
  readonly url: string | null;
}

interface NewImageItem {
  readonly kind: 'new';
  readonly key: string;
  readonly file: File;
  readonly previewUrl: string;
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
  const { t, locale } = useI18n();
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
  const [existingImages, setExistingImages] = useState<ExistingImageItem[]>(
    () =>
      (product?.images ?? []).map((image) => ({
        kind: 'existing' as const,
        id: image.id,
        url: image.url,
      })),
  );
  const [newImages, setNewImages] = useState<NewImageItem[]>([]);
  const [primaryRef, setPrimaryRef] = useState<string | null>(() => {
    if (!product || product.images.length === 0) {
      return null;
    }

    const primaryImage =
      product.images.find((image) => image.isPrimary) ?? product.images[0];
    return `e:${primaryImage.id}`;
  });
  const [clientImageError, setClientImageError] = useState<string | null>(null);
  const [imageTouched, setImageTouched] = useState(false);
  const newImagesRef = useRef<NewImageItem[]>([]);
  const nextImageKeyRef = useRef(0);

  useEffect(() => {
    newImagesRef.current = newImages;
  }, [newImages]);

  useEffect(() => {
    return () => {
      for (const item of newImagesRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const fieldErrors = state.status === 'error' ? state.fieldErrors : undefined;
  const mainCategoryError = fieldErrors?.mainCategoryId;
  const subcategoryError = fieldErrors?.subcategoryId;
  const nameError = fieldErrors?.name;
  const priceError = fieldErrors?.price;
  const sortOrderError = fieldErrors?.sortOrder;
  const imageError =
    clientImageError ??
    (imageTouched
      ? undefined
      : fieldErrors?.images ?? fieldErrors?.image);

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

  const priceDescribedBy = priceError ? 'product-price-error' : undefined;
  const sortOrderDescribedBy = sortOrderError
    ? 'product-sort-order-help product-sort-order-error'
    : 'product-sort-order-help';
  const imageDescribedBy = imageError
    ? 'product-images-help product-images-error'
    : 'product-images-help';

  const mainCategoryStatus = (isActive: boolean) =>
    isActive ? common.active : common.inactive;

  let resolvedPrimaryRef: string | null = null;

  if (primaryRef?.startsWith('e:')) {
    const id = primaryRef.slice(2);

    if (existingImages.some((image) => image.id === id)) {
      resolvedPrimaryRef = primaryRef;
    }
  } else if (primaryRef?.startsWith('n:')) {
    const key = primaryRef.slice(2);

    if (newImages.some((image) => image.key === key)) {
      resolvedPrimaryRef = primaryRef;
    }
  }

  if (!resolvedPrimaryRef) {
    const firstExisting = existingImages[0];
    const firstNew = newImages[0];

    if (firstExisting) {
      resolvedPrimaryRef = `e:${firstExisting.id}`;
    } else if (firstNew) {
      resolvedPrimaryRef = `n:${firstNew.key}`;
    }
  }

  const layoutTokens = [
    ...existingImages.map((image) => `existing:${image.id}`),
    ...newImages.map((_, index) => `new:${index}`),
  ];
  let primaryToken: string | null = null;

  if (resolvedPrimaryRef?.startsWith('e:')) {
    primaryToken = `existing:${resolvedPrimaryRef.slice(2)}`;
  } else if (resolvedPrimaryRef?.startsWith('n:')) {
    const index = newImages.findIndex(
      (image) => image.key === resolvedPrimaryRef.slice(2),
    );

    if (index >= 0) {
      primaryToken = `new:${index}`;
    }
  }

  const totalImageCount = existingImages.length + newImages.length;
  const imagesAtLimit = totalImageCount >= MAX_PRODUCT_IMAGE_COUNT;

  function handleMainCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    setMainCategoryId(event.target.value);
    setSubcategoryId('');
  }

  function createNewKey(): string {
    nextImageKeyRef.current += 1;
    return `new-${nextImageKeyRef.current}`;
  }

  function handleFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = '';
    setImageTouched(true);
    setClientImageError(null);

    if (files.length === 0) {
      return;
    }

    const currentCount = existingImages.length + newImages.length;

    if (
      currentCount >= MAX_PRODUCT_IMAGE_COUNT ||
      files.length > MAX_PRODUCT_IMAGE_COUNT - currentCount
    ) {
      setClientImageError(
        interpolate(t.messages.images.tooMany, {
          max: MAX_PRODUCT_IMAGE_COUNT,
        }),
      );
      return;
    }

    const accepted: NewImageItem[] = [];
    const rejectAccepted = (message: string) => {
      for (const item of accepted) {
        URL.revokeObjectURL(item.previewUrl);
      }

      setClientImageError(message);
    };

    for (const file of files) {
      if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
        rejectAccepted(t.messages.images.unsupportedType);
        return;
      }

      if (file.size === 0) {
        rejectAccepted(t.messages.images.invalidContent);
        return;
      }

      if (file.size > MAX_IMAGE_BYTES) {
        rejectAccepted(t.messages.images.tooLarge);
        return;
      }

      const duplicate = [...newImages, ...accepted].some(
        (item) =>
          item.file.name === file.name &&
          item.file.size === file.size &&
          item.file.lastModified === file.lastModified,
      );

      if (duplicate) {
        rejectAccepted(t.messages.images.duplicate);
        return;
      }

      accepted.push({
        kind: 'new',
        key: createNewKey(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setNewImages((previous) => [...previous, ...accepted]);

    if (!resolvedPrimaryRef && accepted[0]) {
      setPrimaryRef(`n:${accepted[0].key}`);
    }
  }

  function handleRemoveExisting(id: string) {
    const nextExisting = existingImages.filter((image) => image.id !== id);
    setExistingImages(nextExisting);
    setImageTouched(true);
    setClientImageError(null);

    if (resolvedPrimaryRef === `e:${id}`) {
      const nextExistingPrimary = nextExisting[0];
      const nextNewPrimary = newImages[0];

      if (nextExistingPrimary) {
        setPrimaryRef(`e:${nextExistingPrimary.id}`);
      } else if (nextNewPrimary) {
        setPrimaryRef(`n:${nextNewPrimary.key}`);
      } else {
        setPrimaryRef(null);
      }
    }
  }

  function handleRemoveNew(key: string) {
    const target = newImages.find((image) => image.key === key);

    if (target) {
      URL.revokeObjectURL(target.previewUrl);
    }

    const nextNew = newImages.filter((image) => image.key !== key);
    setNewImages(nextNew);
    setImageTouched(true);
    setClientImageError(null);

    if (resolvedPrimaryRef === `n:${key}`) {
      const nextExistingPrimary = existingImages[0];
      const nextNewPrimary = nextNew[0];

      if (nextExistingPrimary) {
        setPrimaryRef(`e:${nextExistingPrimary.id}`);
      } else if (nextNewPrimary) {
        setPrimaryRef(`n:${nextNewPrimary.key}`);
      } else {
        setPrimaryRef(null);
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending) {
      return;
    }

    if (!isEdit && totalImageCount === 0) {
      setClientImageError(t.messages.product.imageRequired);
      return;
    }

    if (totalImageCount > MAX_PRODUCT_IMAGE_COUNT) {
      setClientImageError(
        interpolate(t.messages.images.tooMany, {
          max: MAX_PRODUCT_IMAGE_COUNT,
        }),
      );
      return;
    }

    if (totalImageCount > 0 && !primaryToken) {
      setClientImageError(t.messages.images.primaryInvalid);
      return;
    }

    setImageTouched(false);
    setClientImageError(null);
    const formData = new FormData(event.currentTarget);

    // Append only the images still kept in state so removing a new selection
    // before saving is reflected in the multipart request.
    formData.delete('images');

    for (const item of newImages) {
      formData.append('images', item.file, item.file.name);
    }

    formData.set('imageLayout', JSON.stringify(layoutTokens));

    if (primaryToken) {
      formData.set('primaryImage', primaryToken);
    } else {
      formData.delete('primaryImage');
    }

    // The form uses onSubmit instead of a form action so controlled fields and
    // image previews survive validation errors. useActionState's dispatch must
    // run inside a transition for pending state to update.
    startTransition(() => {
      dispatch(formData);
    });
  }

  function renderImageCard({
    cardKey,
    refValue,
    token,
    src,
    alt,
    index,
    isNew,
    onRemove,
  }: {
    readonly cardKey: string;
    readonly refValue: string;
    readonly token: string;
    readonly src: string | null;
    readonly alt: string;
    readonly index: number;
    readonly isNew: boolean;
    readonly onRemove: () => void;
  }) {
    const isPrimary = resolvedPrimaryRef === refValue;

    return (
      <div
        key={cardKey}
        className={`relative overflow-hidden rounded-2xl border bg-admin-surface-soft shadow-sm shadow-black/5 transition ${
          isPrimary
            ? 'border-brand-olive ring-2 ring-brand-olive/25'
            : 'border-admin-border-soft'
        }`}
      >
        <div className="relative aspect-square w-full overflow-hidden bg-admin-surface-soft">
          {src ? (
            // Admin previews may be local blob URLs or public Supabase Storage objects.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-admin-subtle">
              <ImageIcon className="size-8" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-2 top-2 flex flex-wrap gap-1.5 pe-10">
            {isPrimary ? (
              <span className="rounded-full bg-brand-olive px-2 py-0.5 text-[0.6875rem] font-semibold text-white shadow-sm">
                {copy.primaryImageBadge}
              </span>
            ) : null}
            {isNew ? (
              <span className="rounded-full border border-admin-border-soft bg-admin-surface px-2 py-0.5 text-[0.6875rem] font-semibold text-admin-ink shadow-sm">
                {copy.newImageBadge}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onRemove}
            disabled={pending}
            aria-label={interpolate(copy.removeImageAria, { index: index + 1 })}
            className="absolute end-2 top-2 inline-flex size-8 items-center justify-center rounded-full border border-admin-border-soft bg-admin-surface/95 text-admin-muted shadow-sm transition hover:border-[#c96b5c] hover:text-[#a13326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <TrashIcon className="size-4" />
          </button>
        </div>

        <div className="space-y-2 p-3">
          <p className="truncate text-xs text-admin-muted" title={alt}>
            {alt}
          </p>
          <label className="flex min-h-9 cursor-pointer items-center gap-2 text-xs font-semibold leading-5 text-admin-ink">
            <input
              type="radio"
              name="primaryImage"
              value={token}
              checked={isPrimary}
              onChange={() => setPrimaryRef(refValue)}
              disabled={pending}
              aria-label={interpolate(copy.primaryImageAria, {
                index: index + 1,
              })}
              className="size-4 shrink-0 rounded-full border-admin-border accent-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
            />
            <span>{isPrimary ? copy.primaryImageBadge : copy.setPrimaryImage}</span>
          </label>
        </div>
      </div>
    );
  }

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
          <p className="mt-3 text-sm leading-6 text-admin-muted">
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
        </div>

        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm font-semibold text-admin-ink">
              {interpolate(copy.imageCount, {
                count: formatNumber(totalImageCount, locale),
                max: formatNumber(MAX_PRODUCT_IMAGE_COUNT, locale),
              })}
            </p>
            {imagesAtLimit ? (
              <p role="status" className="text-xs font-medium text-[#8a6a3d]">
                {copy.imageLimitReached}
              </p>
            ) : null}
          </div>

          {totalImageCount > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {existingImages.map((image, index) =>
                renderImageCard({
                  cardKey: `existing:${image.id}`,
                  refValue: `e:${image.id}`,
                  token: `existing:${image.id}`,
                  src: image.url,
                  alt: interpolate(copy.previewCurrentAlt, {
                    name: product?.name ?? copy.previewCurrentFallbackName,
                  }),
                  index,
                  isNew: false,
                  onRemove: () => handleRemoveExisting(image.id),
                }),
              )}
              {newImages.map((image, index) => {
                const overallIndex = existingImages.length + index;

                return renderImageCard({
                  cardKey: `new:${image.key}`,
                  refValue: `n:${image.key}`,
                  token: `new:${index}`,
                  src: image.previewUrl,
                  alt: interpolate(copy.previewNewAlt, {
                    index: overallIndex + 1,
                  }),
                  index: overallIndex,
                  isNew: true,
                  onRemove: () => handleRemoveNew(image.key),
                });
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-admin-border-soft bg-admin-surface-soft px-4 py-8 text-center text-admin-subtle">
              <ImageIcon className="size-8" />
              <p className="text-xs font-medium">
                {isEdit ? copy.noImageStored : copy.noImageSelected}
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="product-images"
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
              id="product-images"
              name="images"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFilesSelected}
              disabled={imagesAtLimit || pending}
              aria-invalid={imageError ? true : undefined}
              aria-describedby={imageDescribedBy}
              className="admin-file-field"
            />
            <p id="product-images-help" className="admin-help">
              {copy.imagesHelp}{' '}
              {isEdit ? copy.imagesHelpEdit : copy.chooseImagesFromDevice}
            </p>
            {imageError ? (
              <p id="product-images-error" className="admin-error">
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
