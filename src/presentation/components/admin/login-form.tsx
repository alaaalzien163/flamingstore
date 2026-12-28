'use client';

import { useActionState, useState } from 'react';
import { useI18n } from '@/presentation/i18n/client';
import { loginAdminAction } from '@/presentation/actions/admin-auth-actions';
import type { LoginFormState } from '@/presentation/actions/login-form-state';
import { AlertIcon, ArrowRightIcon } from './icons';

const INITIAL_STATE: LoginFormState = { status: 'idle' };

const INPUT_CLASS_NAME =
  'block w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/25 aria-invalid:border-red-400';

export function AdminLoginForm() {
  const { t } = useI18n();
  const copy = t.admin.login;
  const [state, formAction, pending] = useActionState(loginAdminAction, INITIAL_STATE);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const fieldErrors = state.status === 'error' ? state.fieldErrors : undefined;
  const emailError = fieldErrors?.email;
  const passwordError = fieldErrors?.password;

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.status === 'error' && state.message ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-100"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-red-300" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <div>
        <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-slate-200">
          {copy.emailLabel}
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? 'admin-email-error' : undefined}
          placeholder={copy.emailPlaceholder}
          className={`${INPUT_CLASS_NAME} text-start`}
        />
        {emailError ? (
          <p id="admin-email-error" className="mt-2 text-sm text-red-300">
            {emailError}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 block text-sm font-medium text-slate-200"
        >
          {copy.passwordLabel}
        </label>
        <div className="relative">
          <input
            id="admin-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={passwordError ? 'admin-password-error' : undefined}
            placeholder={copy.passwordPlaceholder}
            className={`${INPUT_CLASS_NAME} pe-20`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? copy.hidePassword : copy.showPassword}
            aria-pressed={showPassword}
            className="absolute inset-y-0 end-0 rounded-e-xl px-4 text-xs font-semibold uppercase tracking-wide text-slate-400 transition hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-400"
          >
            {showPassword ? copy.hide : copy.show}
          </button>
        </div>
        {passwordError ? (
          <p id="admin-password-error" className="mt-2 text-sm text-red-300">
            {passwordError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-400 to-amber-400 px-4 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/20 transition hover:from-orange-300 hover:to-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? (
          <>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-slate-950/25 border-t-slate-950"
            />
            {copy.submitting}
          </>
        ) : (
          <>
            {copy.submit}
            <ArrowRightIcon className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}
