'use client';

import { useFormStatus } from 'react-dom';
import { useI18n } from '@/presentation/i18n/client';
import { logoutAdminAction } from '@/presentation/actions/admin-auth-actions';
import { LogoutIcon } from './icons';

function LogoutSubmitButton({ compact }: { readonly compact: boolean }) {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  const label = pending ? t.admin.shell.signingOut : t.admin.shell.signOut;

  if (compact) {
    return (
      <button
        type="submit"
        disabled={pending}
        aria-label={label}
        title={label}
        className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-sand/20 bg-brand-offwhite/[0.07] text-brand-offwhite/80 transition hover:bg-brand-offwhite/[0.14] hover:text-brand-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sand disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogoutIcon className="size-5" />
      </button>
    );
  }

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-sand/20 bg-brand-offwhite/[0.05] px-3 py-2.5 text-sm font-medium text-brand-offwhite/80 transition hover:bg-brand-offwhite/[0.11] hover:text-brand-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sand disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogoutIcon className="size-4" />
      {label}
    </button>
  );
}

export function AdminLogoutButton({ compact = false }: { readonly compact?: boolean }) {
  return (
    <form action={logoutAdminAction}>
      <LogoutSubmitButton compact={compact} />
    </form>
  );
}
