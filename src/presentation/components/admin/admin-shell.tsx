import type { ReactNode } from 'react';
import type { AdminSession } from '@/application/auth/admin-auth-service';
import { interpolate } from '@/i18n/format';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { LanguageSwitcher } from '@/presentation/i18n/language-switcher';
import { AdminLogoutButton } from './admin-logout-button';
import { AdminNavigation } from './admin-navigation';
import { BrandMark } from './brand-mark';

interface AdminShellProps {
  readonly session: AdminSession;
  readonly locale: Locale;
  readonly children: ReactNode;
}

export function AdminShell({ session, locale, children }: AdminShellProps) {
  const t = getDictionary(locale).admin;
  const accountLabel = session.email ?? t.shell.administrator;
  const accountDetail = session.email
    ? t.shell.administrator
    : interpolate(t.shell.idFallback, { id: session.userId.slice(0, 8) });
  const initial = accountLabel.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-stone-100">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-72 flex-col border-e border-white/5 bg-slate-950 lg:flex">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3">
            <BrandMark className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-tight text-white">
                FlamingStore
              </p>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-orange-400/90">
                {t.shell.adminConsole}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <LanguageSwitcher />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          <p className="px-6 pb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            {t.shell.workspace}
          </p>
          <AdminNavigation />
        </div>

        <div className="border-t border-white/5 p-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-sm font-semibold text-orange-300 ring-1 ring-inset ring-orange-400/20">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">{accountLabel}</p>
                <p className="truncate text-xs text-slate-500">{accountDetail}</p>
              </div>
            </div>
            <div className="mt-4">
              <AdminLogoutButton />
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:ps-72">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950 text-white lg:hidden">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <BrandMark className="size-9" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight">FlamingStore</p>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-orange-400/90">
                  {t.shell.adminConsole}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <AdminLogoutButton compact />
            </div>
          </div>
          <div className="border-t border-white/10 pt-3">
            <AdminNavigation variant="mobile" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
