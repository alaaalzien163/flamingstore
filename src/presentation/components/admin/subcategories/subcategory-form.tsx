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
import { MAX_SUBCATEGORY_NAME_LENGTH } from '@/application/subcategories/validation';
import { interpolate } from '@/i18n/format';
import { useI18n } from '@/presentation/i18n/client';
import type { SubcategoryFormState } from '@/presentation/actions/subcategory-action-state';
import {
  createSubcategoryAction,
  updateSubcategoryAction,
} from '@/presentation/actions/subcategory-actions';
import { AlertIcon, ArrowRightIcon, ImageIcon } from '../icons';

const INITIAL_STATE: SubcategoryFormState = { status: 'idle' };
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const INPUT_CLASS_NAME =
  'block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 aria-invalid:border-red-500';

export interface SubcategoryMainCategoryOption {
  readonly id: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface EditableSubcategory {
  readonly id: string;
  readonly mainCategoryId: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly imageUrl: string | null;
}

interface SubcategoryFormProps {
  readonly mode: 'create' | 'edit';
  readonly mainCategories: readonly SubcategoryMainCategoryOption[];
  readonly subcategory?: EditableSubcategory;
  readonly cancelHref: string;
}

export function SubcategoryForm({
  mode,
  mainCategories,
  subcategory,
  cancelHref,
}: SubcategoryFormProps) {
  const { t } = useI18n();
  const copy = t.admin.subcategories.form;
  const common = t.admin.common;
  const isEdit = mode === 'edit';
  const action = isEdit ? updateSubcategoryAction : createSubcategoryAction;
  const [state, dispatch, pending] = useActionState(action, INITIAL_STATE);

  const [mainCategoryId, setMainCategoryId] = useState(
    subcategory?.mainCategoryId ?? '',
  );
  const [name, setName] = useState(subcategory?.name ?? '');
  const [sortOrder, setSortOrder] = useState(
    subcategory ? String(subcategory.sortOrder) : '0',
  );
  const [isActive, setIsActive] = useState(
    subcategory ? subcategory.isActive : true,
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [clientImageError, setClientImageError] = useState<string | null>(null);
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
  const nameError = fieldErrors?.name;
  const sortOrderError = fieldErrors?.sortOrder;
  const imageError = clientImageError ?? fieldErrors?.image;

  const selectedParent =
    mainCategories.find((category) => category.id === mainCategoryId) ?? null;
  const selectedParentInactive =
    selectedParent !== null && !selectedParent.isActive;

  const parentDescribedBy = [
    'subcategory-parent-help',
    selectedParentInactive ? 'subcategory-parent-inactive-note' : null,
    mainCategoryError ? 'subcategory-parent-error' : null,
  ]
    .filter(Boolean)
    .join(' ');

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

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
      setClientImageError(t.messages.subcategory.imageRequired);
      return;
    }

    const formData = new FormData(event.currentTarget);

    // The form uses onSubmit instead of a form action so controlled fields and
    // the selected file preview survive validation errors. useActionState's
    // dispatch must run inside a transition for pending state to update.
    startTransition(() => {
      dispatch(formData);
    });
  }

  const imageDescribedBy = imageError
    ? 'subcategory-image-help subcategory-image-error'
    : 'subcategory-image-help';
  const hasNewImage = previewUrl !== null;
  const existingImageUrl = isEdit ? subcategory?.imageUrl ?? null : null;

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

      {isEdit ? <input type="hidden" name="id" value={subcategory?.id ?? ''} /> : null}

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
          <div className="sm:col-span-2">
            <label
              htmlFor="subcategory-main-category"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {copy.parentLabel} <span className="text-orange-600">*</span>
            </label>
            <select
              id="subcategory-main-category"
              name="mainCategoryId"
              required
              value={mainCategoryId}
              onChange={(event) => setMainCategoryId(event.target.value)}
              aria-invalid={mainCategoryError ? true : undefined}
              aria-describedby={parentDescribedBy}
              className={`${INPUT_CLASS_NAME} cursor-pointer`}
            >
              <option value="" disabled>
                {copy.selectParent}
              </option>
              {mainCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {interpolate(copy.parentOption, {
                    name: category.name,
                    status: category.isActive ? common.active : common.inactive,
                  })}
                </option>
              ))}
            </select>
            <p
              id="subcategory-parent-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {copy.parentHelp}
            </p>

            {selectedParentInactive ? (
              <div
                id="subcategory-parent-inactive-note"
                role="status"
                className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900"
              >
                <AlertIcon className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <p>{copy.parentInactiveNote}</p>
              </div>
            ) : null}

            {mainCategoryError ? (
              <p id="subcategory-parent-error" className="mt-2 text-sm text-red-600">
                {mainCategoryError}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="subcategory-name"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {copy.nameLabel} <span className="text-orange-600">*</span>
            </label>
            <input
              id="subcategory-name"
              name="name"
              type="text"
              required
              maxLength={MAX_SUBCATEGORY_NAME_LENGTH}
              autoComplete="off"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? 'subcategory-name-error' : undefined}
              placeholder={copy.namePlaceholder}
              className={INPUT_CLASS_NAME}
            />
            {nameError ? (
              <p id="subcategory-name-error" className="mt-2 text-sm text-red-600">
                {nameError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="subcategory-sort-order"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              {common.sortOrder}
            </label>
            <input
              id="subcategory-sort-order"
              name="sortOrder"
              type="number"
              step={1}
              inputMode="numeric"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              aria-invalid={sortOrderError ? true : undefined}
              aria-describedby={
                sortOrderError
                  ? 'subcategory-sort-order-help subcategory-sort-order-error'
                  : 'subcategory-sort-order-help'
              }
              className={INPUT_CLASS_NAME}
            />
            <p
              id="subcategory-sort-order-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {common.sortOrderHelp}
            </p>
            {sortOrderError ? (
              <p
                id="subcategory-sort-order-error"
                className="mt-2 text-sm text-red-600"
              >
                {sortOrderError}
              </p>
            ) : null}
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-slate-900">
              {common.status}
            </span>
            <label
              htmlFor="subcategory-active"
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3"
            >
              <input
                id="subcategory-active"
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
                    name: subcategory?.name ?? copy.previewCurrentFallbackName,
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
              htmlFor="subcategory-image"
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
              id="subcategory-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              aria-invalid={imageError ? true : undefined}
              aria-describedby={imageDescribedBy}
              className="block w-full cursor-pointer rounded-xl border border-stone-300 bg-white text-sm text-slate-600 shadow-sm outline-none file:me-4 file:cursor-pointer file:border-0 file:border-e file:border-solid file:border-stone-200 file:bg-stone-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-stone-100 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 aria-invalid:border-red-500"
            />
            <p
              id="subcategory-image-help"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {common.imageHelp}{' '}
              {isEdit ? common.imageHelpEdit : common.imageHelpCreate}
            </p>
            {imageError ? (
              <p id="subcategory-image-error" className="mt-2 text-sm text-red-600">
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
