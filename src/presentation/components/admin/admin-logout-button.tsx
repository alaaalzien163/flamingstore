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
        className="inline-flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-300 transition hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogoutIcon className="size-5" />
      </button>
    );
  }

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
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
