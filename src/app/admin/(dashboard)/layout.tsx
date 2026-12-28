import type { ReactNode } from 'react';
import { I18nProvider } from '@/presentation/i18n/client';
import { getI18n } from '@/presentation/i18n/server';
import { AdminShell } from '@/presentation/components/admin/admin-shell';
import { requireAdminSession } from '@/presentation/server/require-admin';

// Admin layout reads the session and admin_users on every request, so it opts
// out of instant-navigation validation and blocks until authorization passes.
export const instant = false;

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const [{ locale }, session] = await Promise.all([
    getI18n(),
    requireAdminSession(),
  ]);

  return (
    <I18nProvider locale={locale}>
      <AdminShell session={session} locale={locale}>
        {children}
      </AdminShell>
    </I18nProvider>
  );
}
