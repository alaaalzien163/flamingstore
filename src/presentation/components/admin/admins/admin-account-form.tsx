'use client';

import { useActionState } from 'react';
import { useI18n } from '@/presentation/i18n/client';
import { createAdminAccountAction } from '@/presentation/actions/admin-account-actions';
import type { AdminAccountFormState } from '@/presentation/actions/admin-account-action-state';
import { AlertIcon } from '../icons';

const INITIAL_STATE: AdminAccountFormState = { status: 'idle' };

export function AdminAccountForm() {
  const { t } = useI18n();
  const copy = t.admin.admins;
  const [state, formAction, pending] = useActionState(
    createAdminAccountAction,
    INITIAL_STATE,
  );
  const emailError = state.status === 'error' ? state.fieldErrors?.email : undefined;
  const passwordError =
    state.status === 'error' ? state.fieldErrors?.password : undefined;

  return (
    <form
      action={formAction}
      noValidate
      className="rounded-2xl border border-admin-border-soft bg-admin-surface p-5 shadow-sm shadow-black/5 sm:p-7"
    >
      <div className="max-w-2xl">
        <h2 className="text-lg font-semibold tracking-tight text-admin-ink">
          {copy.formTitle}
        </h2>
        <p className="mt-2 text-sm leading-6 text-admin-muted">
          {copy.formDescription}
        </p>
      </div>

      {state.status === 'error' && state.message ? (
        <div role="alert" className="admin-notice admin-notice-error mt-5">
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-[#a13326]" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="admin-account-email"
            className="mb-2 block text-sm font-semibold text-admin-ink"
          >
            {copy.emailLabel} <span className="text-brand-olive">*</span>
          </label>
          <input
            id="admin-account-email"
            name="email"
            type="email"
            dir="ltr"
            required
            autoComplete="off"
            disabled={pending}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? 'admin-account-email-error' : undefined}
            placeholder={copy.emailPlaceholder}
            className="admin-field text-start"
          />
          {emailError ? (
            <p id="admin-account-email-error" className="admin-error">
              {emailError}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="admin-account-password"
            className="mb-2 block text-sm font-semibold text-admin-ink"
          >
            {copy.passwordLabel} <span className="text-brand-olive">*</span>
          </label>
          <input
            id="admin-account-password"
            name="password"
            type="password"
            dir="ltr"
            required
            minLength={8}
            autoComplete="new-password"
            disabled={pending}
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={
              passwordError
                ? 'admin-account-password-error admin-account-password-help'
                : 'admin-account-password-help'
            }
            placeholder={copy.passwordPlaceholder}
            className="admin-field text-start"
          />
          <p id="admin-account-password-help" className="admin-help">
            {copy.passwordHelp}
          </p>
          {passwordError ? (
            <p id="admin-account-password-error" className="admin-error">
              {passwordError}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center rounded-xl bg-brand-forest px-5 py-2.5 text-sm font-semibold text-brand-sand shadow-sm transition hover:bg-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? copy.submitting : copy.submit}
        </button>
      </div>
    </form>
  );
}
