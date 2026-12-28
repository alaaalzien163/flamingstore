'use client';

import { useActionState, useState } from 'react';
import { useI18n } from '@/presentation/i18n/client';
import { loginAdminAction } from '@/presentation/actions/admin-auth-actions';
import type { LoginFormState } from '@/presentation/actions/login-form-state';
import { AlertIcon, ArrowRightIcon } from './icons';

const INITIAL_STATE: LoginFormState = { status: 'idle' };

const INPUT_CLASS_NAME = 'admin-login-field';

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
          className="flex items-start gap-3 rounded-xl border border-[#d7917b]/35 bg-[#a13326]/20 px-4 py-3 text-sm leading-6 text-[#f3d5cf]"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-[#e2a091]" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <div>
        <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-brand-offwhite/85">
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
          <p id="admin-email-error" className="mt-2 text-sm text-[#e2a091]">
            {emailError}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 block text-sm font-medium text-brand-offwhite/85"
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
            className="absolute inset-y-0 end-0 rounded-e-xl px-4 text-xs font-semibold uppercase tracking-wide text-brand-sand/65 transition hover:text-brand-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-sand"
          >
            {showPassword ? copy.hide : copy.show}
          </button>
        </div>
        {passwordError ? (
          <p id="admin-password-error" className="mt-2 text-sm text-[#e2a091]">
            {passwordError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="admin-login-submit"
      >
        {pending ? (
          <>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-brand-ink/25 border-t-brand-ink"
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
