'use client';

import {
  startTransition,
  useActionState,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  MAX_HERO_DESCRIPTION_LENGTH,
  MAX_HERO_TITLE_LENGTH,
  MAX_STORE_IMAGE_BYTES,
  MAX_STORE_NAME_LENGTH,
} from '@/application/store-profile/validation';
import { interpolate } from '@/i18n/format';
import { useI18n } from '@/presentation/i18n/client';
import type { StoreProfileFormState } from '@/presentation/actions/store-profile-action-state';
import { updateStoreProfileAction } from '@/presentation/actions/store-profile-actions';
import { AlertIcon, ArrowRightIcon, ImageIcon } from '../icons';

const INITIAL_STATE: StoreProfileFormState = { status: 'idle' };
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const INPUT_CLASS_NAME =
  'block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 aria-invalid:border-red-500';
const LABEL_CLASS_NAME = 'mb-2 block text-sm font-semibold text-slate-900';
const FIELD_ERROR_CLASS_NAME = 'mt-2 text-sm text-red-600';
const HELP_CLASS_NAME = 'mt-2 text-xs leading-5 text-slate-500';
const SECTION_CLASS_NAME =
  'rounded-2xl border border-stone-200 bg-white p-5 shadow-sm shadow-stone-200/60 sm:p-7';
const LINK_BUTTON_CLASS_NAME =
  'font-semibold text-orange-700 underline underline-offset-2 hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
const FILE_INPUT_CLASS_NAME =
  'block w-full cursor-pointer rounded-xl border border-stone-300 bg-white text-sm text-slate-600 shadow-sm outline-none file:me-4 file:cursor-pointer file:border-0 file:border-e file:border-solid file:border-stone-200 file:bg-stone-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-stone-100 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 aria-invalid:border-red-500 disabled:cursor-not-allowed disabled:opacity-60';

export interface EditableStoreProfile {
  readonly storeName: string;
  readonly logoUrl: string | null;
  readonly heroTitle: string;
  readonly heroDescription: string;
  readonly heroImageUrl: string | null;
  readonly whatsappNumber: string;
  readonly instagramUrl: string;
  readonly facebookUrl: string;
  readonly currencyCode: string;
}

export interface StoreCurrencyOption {
  readonly code: string;
  readonly name: string;
}

interface StoreProfileFormProps {
  readonly profile: EditableStoreProfile;
  readonly currencies: readonly StoreCurrencyOption[];
}

function useImagePicker() {
  const { t } = useI18n();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    setTouched(true);
    setClientError(null);

    if (!file) {
      setPreviewUrl(null);
      setSelectedFileName(null);
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      setClientError(t.messages.images.unsupportedType);
      setPreviewUrl(null);
      setSelectedFileName(null);
      event.target.value = '';
      return;
    }

    if (file.size > MAX_STORE_IMAGE_BYTES) {
      setClientError(t.messages.images.tooLarge);
      setPreviewUrl(null);
      setSelectedFileName(null);
      event.target.value = '';
      return;
    }

    setSelectedFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoved(false);
  }

  function clearSelection() {
    setTouched(true);
    setClientError(null);
    setPreviewUrl(null);
    setSelectedFileName(null);
    setInputKey((current) => current + 1);
  }

  function toggleRemoved() {
    setTouched(true);
    setClientError(null);
    setRemoved((current) => !current);
  }

  function markSubmitted() {
    setTouched(false);
  }

  return {
    previewUrl,
    selectedFileName,
    removed,
    clientError,
    touched,
    inputKey,
    handleFileChange,
    clearSelection,
    toggleRemoved,
    markSubmitted,
  };
}

type ImagePickerState = ReturnType<typeof useImagePicker>;

interface StoreImageFieldProps {
  readonly id: string;
  readonly fieldName: string;
  readonly removeFieldName: string;
  readonly label: string;
  readonly imageLabel: string;
  readonly existingUrl: string | null;
  readonly picker: ImagePickerState;
  readonly error?: string;
  readonly disabled: boolean;
  readonly previewFrameClassName: string;
  readonly previewImageClassName: string;
  readonly helpText: string;
}

function StoreImageField({
  id,
  fieldName,
  removeFieldName,
  label,
  imageLabel,
  existingUrl,
  picker,
  error,
  disabled,
  previewFrameClassName,
  previewImageClassName,
  helpText,
}: StoreImageFieldProps) {
  const { t } = useI18n();
  const copy = t.admin.storeProfile.form;
  const common = t.admin.common;
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const describedBy = error ? `${helpId} ${errorId}` : helpId;
  const showNewPreview = picker.previewUrl !== null;
  const showExistingPreview =
    !showNewPreview && existingUrl !== null && !picker.removed;

  return (
    <div>
      <input
        type="hidden"
        name={removeFieldName}
        value={picker.removed && !picker.previewUrl ? 'true' : 'false'}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0">
          <div
            className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 ${previewFrameClassName}`}
          >
            {showNewPreview && picker.previewUrl ? (
              // Local blob preview; next/image cannot optimize object URLs.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={picker.previewUrl}
                alt={interpolate(copy.selectedPreviewAlt, { label: imageLabel })}
                className={`h-full w-full ${previewImageClassName}`}
              />
            ) : showExistingPreview && existingUrl ? (
              // Public Supabase Storage object; keep this as a plain img for admin previews.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={existingUrl}
                alt={interpolate(copy.currentPreviewAlt, { label: imageLabel })}
                className={`h-full w-full ${previewImageClassName}`}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 px-4 text-center text-slate-400">
                <ImageIcon className="size-8" />
                <span className="text-xs font-medium">
                  {interpolate(copy.emptyImage, { label: imageLabel })}
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-start justify-between gap-2 text-xs leading-5 text-slate-500">
            {showNewPreview && picker.selectedFileName ? (
              <>
                <span className="font-medium text-slate-700">
                  {copy.newPreview}{' '}
                  <span className="break-all font-normal">
                    {picker.selectedFileName}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={picker.clearSelection}
                  disabled={disabled}
                  aria-label={
                    existingUrl
                      ? interpolate(copy.keepCurrentAria, { label: imageLabel })
                      : interpolate(copy.clearSelectionAria, { label: imageLabel })
                  }
                  className={LINK_BUTTON_CLASS_NAME}
                >
                  {existingUrl ? copy.keepCurrentImage : copy.clearSelection}
                </button>
              </>
            ) : existingUrl ? (
              <>
                <span>
                  {picker.removed
                    ? copy.currentWillBeRemoved
                    : copy.currentImageReplace}
                </span>
                <button
                  type="button"
                  onClick={picker.toggleRemoved}
                  disabled={disabled}
                  aria-label={
                    picker.removed
                      ? interpolate(copy.keepCurrentAria, { label: imageLabel })
                      : interpolate(copy.removeCurrent, { label: imageLabel })
                  }
                  className={LINK_BUTTON_CLASS_NAME}
                >
                  {picker.removed
                    ? copy.undoRemove
                    : interpolate(copy.removeCurrent, { label: imageLabel })}
                </button>
              </>
            ) : (
              <span>{interpolate(copy.noImageStored, { label: imageLabel })}</span>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <label htmlFor={id} className={LABEL_CLASS_NAME}>
            {label}{' '}
            <span className="font-normal text-slate-500">{common.optional}</span>
          </label>
          <input
            key={picker.inputKey}
            id={id}
            name={fieldName}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={picker.handleFileChange}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={FILE_INPUT_CLASS_NAME}
          />
          <p id={helpId} className={HELP_CLASS_NAME}>
            {helpText}
          </p>
          {error ? (
            <p id={errorId} className={FIELD_ERROR_CLASS_NAME}>
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function StoreProfileForm({
  profile,
  currencies,
}: StoreProfileFormProps) {
  const { t } = useI18n();
  const copy = t.admin.storeProfile.form;
  const common = t.admin.common;
  const [state, dispatch, pending] = useActionState(
    updateStoreProfileAction,
    INITIAL_STATE,
  );

  const [storeName, setStoreName] = useState(profile.storeName);
  const [heroTitle, setHeroTitle] = useState(profile.heroTitle);
  const [heroDescription, setHeroDescription] = useState(
    profile.heroDescription,
  );
  const [whatsappNumber, setWhatsAppNumber] = useState(
    profile.whatsappNumber,
  );
  const [instagramUrl, setInstagramUrl] = useState(profile.instagramUrl);
  const [facebookUrl, setFacebookUrl] = useState(profile.facebookUrl);
  const [currencyCode, setCurrencyCode] = useState(profile.currencyCode);

  const logoPicker = useImagePicker();
  const heroPicker = useImagePicker();

  const fieldErrors = state.status === 'error' ? state.fieldErrors : undefined;
  const storeNameError = fieldErrors?.storeName;
  const heroTitleError = fieldErrors?.heroTitle;
  const heroDescriptionError = fieldErrors?.heroDescription;
  const instagramError = fieldErrors?.instagramUrl;
  const facebookError = fieldErrors?.facebookUrl;
  const whatsappError = fieldErrors?.whatsappNumber;
  const currencyError = fieldErrors?.currencyCode;
  const logoError =
    logoPicker.clientError ??
    (logoPicker.touched ? undefined : fieldErrors?.logo);
  const heroImageError =
    heroPicker.clientError ??
    (heroPicker.touched ? undefined : fieldErrors?.heroImage);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending || logoPicker.clientError || heroPicker.clientError) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    // The form uses onSubmit instead of a form action so controlled fields,
    // selected files, previews, and remove toggles survive validation errors.
    // useActionState's dispatch must run inside a transition for pending state.
    logoPicker.markSubmitted();
    heroPicker.markSubmitted();

    startTransition(() => {
      dispatch(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={pending} className="space-y-8">
      {state.status === 'error' && state.message ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-red-600" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <section aria-labelledby="store-identity-heading" className={SECTION_CLASS_NAME}>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">
            {copy.identityEyebrow}
          </p>
          <h2
            id="store-identity-heading"
            className="mt-2 text-lg font-semibold tracking-tight text-slate-950"
          >
            {copy.identityHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {copy.identityDescription}
          </p>
        </div>

        <div className="mt-7 grid gap-6">
          <div>
            <label htmlFor="store-name" className={LABEL_CLASS_NAME}>
              {copy.storeNameLabel} <span className="text-orange-600">*</span>
            </label>
            <input
              id="store-name"
              name="storeName"
              type="text"
              required
              maxLength={MAX_STORE_NAME_LENGTH}
              autoComplete="organization"
              value={storeName}
              onChange={(event) => setStoreName(event.target.value)}
              aria-invalid={storeNameError ? true : undefined}
              aria-describedby={
                storeNameError ? 'store-name-help store-name-error' : 'store-name-help'
              }
              placeholder="FlamingStore"
              className={INPUT_CLASS_NAME}
            />
            <p id="store-name-help" className={HELP_CLASS_NAME}>
              {interpolate(copy.storeNameHelp, { max: MAX_STORE_NAME_LENGTH })}
            </p>
            {storeNameError ? (
              <p id="store-name-error" className={FIELD_ERROR_CLASS_NAME}>
                {storeNameError}
              </p>
            ) : null}
          </div>

          <StoreImageField
            id="store-logo"
            fieldName="logo"
            removeFieldName="removeLogo"
            label={copy.logoLabel}
            imageLabel={copy.logoImageLabel}
            existingUrl={profile.logoUrl}
            picker={logoPicker}
            error={logoError}
            disabled={pending}
            previewFrameClassName="h-40 w-full max-w-xs"
            previewImageClassName="object-contain p-2"
            helpText={copy.logoHelp}
          />
        </div>
      </section>

      <section aria-labelledby="store-hero-heading" className={SECTION_CLASS_NAME}>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">
            {copy.heroEyebrow}
          </p>
          <h2
            id="store-hero-heading"
            className="mt-2 text-lg font-semibold tracking-tight text-slate-950"
          >
            {copy.heroHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {copy.heroDescription}
          </p>
        </div>

        <div className="mt-7 grid gap-6">
          <div>
            <label htmlFor="store-hero-title" className={LABEL_CLASS_NAME}>
              {copy.heroTitleLabel}{' '}
              <span className="font-normal text-slate-500">{common.optional}</span>
            </label>
            <input
              id="store-hero-title"
              name="heroTitle"
              type="text"
              maxLength={MAX_HERO_TITLE_LENGTH}
              autoComplete="off"
              value={heroTitle}
              onChange={(event) => setHeroTitle(event.target.value)}
              aria-invalid={heroTitleError ? true : undefined}
              aria-describedby={
                heroTitleError
                  ? 'store-hero-title-help store-hero-title-error'
                  : 'store-hero-title-help'
              }
              placeholder={copy.heroTitlePlaceholder}
              className={INPUT_CLASS_NAME}
            />
            <p id="store-hero-title-help" className={HELP_CLASS_NAME}>
              {interpolate(copy.heroTitleHelp, { max: MAX_HERO_TITLE_LENGTH })}
            </p>
            {heroTitleError ? (
              <p id="store-hero-title-error" className={FIELD_ERROR_CLASS_NAME}>
                {heroTitleError}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="store-hero-description" className={LABEL_CLASS_NAME}>
              {copy.heroDescriptionLabel}{' '}
              <span className="font-normal text-slate-500">{common.optional}</span>
            </label>
            <textarea
              id="store-hero-description"
              name="heroDescription"
              rows={4}
              maxLength={MAX_HERO_DESCRIPTION_LENGTH}
              value={heroDescription}
              onChange={(event) => setHeroDescription(event.target.value)}
              aria-invalid={heroDescriptionError ? true : undefined}
              aria-describedby={
                heroDescriptionError
                  ? 'store-hero-description-help store-hero-description-error'
                  : 'store-hero-description-help'
              }
              placeholder={copy.heroDescriptionPlaceholder}
              className={`${INPUT_CLASS_NAME} min-h-28 resize-y`}
            />
            <p id="store-hero-description-help" className={HELP_CLASS_NAME}>
              {interpolate(copy.heroDescriptionHelp, {
                max: MAX_HERO_DESCRIPTION_LENGTH,
              })}
            </p>
            {heroDescriptionError ? (
              <p
                id="store-hero-description-error"
                className={FIELD_ERROR_CLASS_NAME}
              >
                {heroDescriptionError}
              </p>
            ) : null}
          </div>

          <StoreImageField
            id="store-hero-image"
            fieldName="heroImage"
            removeFieldName="removeHeroImage"
            label={copy.heroImageLabel}
            imageLabel={copy.heroImageAltLabel}
            existingUrl={profile.heroImageUrl}
            picker={heroPicker}
            error={heroImageError}
            disabled={pending}
            previewFrameClassName="aspect-video w-full"
            previewImageClassName="object-cover"
            helpText={copy.heroImageHelp}
          />
        </div>
      </section>

      <section aria-labelledby="store-contact-heading" className={SECTION_CLASS_NAME}>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">
            {copy.contactEyebrow}
          </p>
          <h2
            id="store-contact-heading"
            className="mt-2 text-lg font-semibold tracking-tight text-slate-950"
          >
            {copy.contactHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {copy.contactDescription}
          </p>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="store-whatsapp" className={LABEL_CLASS_NAME}>
              {copy.whatsappLabel}
            </label>
            <input
              id="store-whatsapp"
              name="whatsappNumber"
              type="tel"
              inputMode="tel"
              dir="ltr"
              maxLength={40}
              autoComplete="tel"
              value={whatsappNumber}
              onChange={(event) => setWhatsAppNumber(event.target.value)}
              aria-invalid={whatsappError ? true : undefined}
              aria-describedby={
                whatsappError
                  ? 'store-whatsapp-help store-whatsapp-error'
                  : 'store-whatsapp-help'
              }
              placeholder={copy.whatsappPlaceholder}
              className={`${INPUT_CLASS_NAME} text-start`}
            />
            <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50/70 px-4 py-3 text-xs leading-5 text-orange-950">
              <p className="font-semibold">{copy.whatsappNoticeTitle}</p>
              <p className="mt-1">{copy.whatsappNoticeBody}</p>
            </div>
            <p id="store-whatsapp-help" className={HELP_CLASS_NAME}>
              {copy.whatsappHelp}
            </p>
            {whatsappError ? (
              <p id="store-whatsapp-error" className={FIELD_ERROR_CLASS_NAME}>
                {whatsappError}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="store-instagram" className={LABEL_CLASS_NAME}>
              {copy.instagramLabel}{' '}
              <span className="font-normal text-slate-500">{common.optional}</span>
            </label>
            <input
              id="store-instagram"
              name="instagramUrl"
              type="url"
              inputMode="url"
              dir="ltr"
              autoComplete="url"
              value={instagramUrl}
              onChange={(event) => setInstagramUrl(event.target.value)}
              aria-invalid={instagramError ? true : undefined}
              aria-describedby={
                instagramError
                  ? 'store-instagram-help store-instagram-error'
                  : 'store-instagram-help'
              }
              placeholder={copy.instagramPlaceholder}
              className={`${INPUT_CLASS_NAME} text-start`}
            />
            <p id="store-instagram-help" className={HELP_CLASS_NAME}>
              {copy.instagramHelp}
            </p>
            {instagramError ? (
              <p id="store-instagram-error" className={FIELD_ERROR_CLASS_NAME}>
                {instagramError}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="store-facebook" className={LABEL_CLASS_NAME}>
              {copy.facebookLabel}{' '}
              <span className="font-normal text-slate-500">{common.optional}</span>
            </label>
            <input
              id="store-facebook"
              name="facebookUrl"
              type="url"
              inputMode="url"
              dir="ltr"
              autoComplete="url"
              value={facebookUrl}
              onChange={(event) => setFacebookUrl(event.target.value)}
              aria-invalid={facebookError ? true : undefined}
              aria-describedby={
                facebookError
                  ? 'store-facebook-help store-facebook-error'
                  : 'store-facebook-help'
              }
              placeholder={copy.facebookPlaceholder}
              className={`${INPUT_CLASS_NAME} text-start`}
            />
            <p id="store-facebook-help" className={HELP_CLASS_NAME}>
              {copy.facebookHelp}
            </p>
            {facebookError ? (
              <p id="store-facebook-error" className={FIELD_ERROR_CLASS_NAME}>
                {facebookError}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="store-currency-heading" className={SECTION_CLASS_NAME}>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">
            {copy.currencyEyebrow}
          </p>
          <h2
            id="store-currency-heading"
            className="mt-2 text-lg font-semibold tracking-tight text-slate-950"
          >
            {copy.currencyHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {copy.currencyDescription}
          </p>
        </div>

        <div className="mt-7 max-w-md">
          <label htmlFor="store-currency" className={LABEL_CLASS_NAME}>
            {copy.currencyLabel} <span className="text-orange-600">*</span>
          </label>
          <select
            id="store-currency"
            name="currencyCode"
            required
            value={currencyCode}
            onChange={(event) => setCurrencyCode(event.target.value)}
            aria-invalid={currencyError ? true : undefined}
            aria-describedby={
              currencyError
                ? 'store-currency-help store-currency-error'
                : 'store-currency-help'
            }
            className={`${INPUT_CLASS_NAME} cursor-pointer`}
          >
            {currencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code} — {currency.name}
              </option>
            ))}
          </select>
          <p id="store-currency-help" className={HELP_CLASS_NAME}>
            {copy.currencyHelp}
          </p>
          {currencyError ? (
            <p id="store-currency-error" className={FIELD_ERROR_CLASS_NAME}>
              {currencyError}
            </p>
          ) : null}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-slate-500">{copy.footerNote}</p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/15 transition hover:from-orange-400 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-slate-950/25 border-t-slate-950"
              />
              {copy.savingButton}
            </>
          ) : (
            <>
              {copy.saveButton}
              <ArrowRightIcon className="size-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
