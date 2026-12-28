import type { Metadata } from 'next';
import type { AdminUser } from '@/domain/entities/admin-user';
import { isSupabaseServiceRoleConfigured } from '@/infrastructure/config/env';
import { getListAdminUsersUseCase } from '@/infrastructure/container';
import { formatNumber, interpolate } from '@/i18n/format';
import { getIntlLocale, type Locale } from '@/i18n/locales';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import { AdminAccountForm } from '@/presentation/components/admin/admins/admin-account-form';
import { AlertIcon, CheckCircleIcon } from '@/presentation/components/admin/icons';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.admin.metadata.adminsTitle,
    description: t.admin.metadata.adminsDescription,
  };
}

interface AdminsPageProps {
  readonly searchParams: Promise<{
    readonly notice?: string | string[];
  }>;
}

function formatCreatedAt(value: string, locale: Locale): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    dateStyle: 'medium',
  }).format(date);
}

export default async function AdminsPage({ searchParams }: AdminsPageProps) {
  const [session, { locale, t }, params] = await Promise.all([
    requireAdminSession(),
    getI18n(),
    searchParams,
  ]);
  const copy = t.admin.admins;
  const configured = isSupabaseServiceRoleConfigured();
  const showCreatedNotice = params.notice === 'created';

  let admins: readonly AdminUser[] | null = null;

  try {
    const listUseCase = await getListAdminUsersUseCase();
    admins = await listUseCase.execute();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Unable to list admin users: ${message}`);
  }

  const countLabel =
    admins !== null
      ? interpolate(copy.listCount, {
          count: formatNumber(admins.length, locale),
        })
      : null;

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      {showCreatedNotice ? (
        <div role="status" className="admin-notice admin-notice-success">
          <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-brand-olive" />
          <p>{copy.noticeCreated}</p>
        </div>
      ) : null}

      {configured ? (
        <AdminAccountForm />
      ) : (
        <section
          role="status"
          className="rounded-2xl border border-[#e0d0ac] bg-[#f7f0df] p-5 text-sm leading-6 text-[#5f4a2e] sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertIcon className="mt-0.5 size-5 shrink-0 text-[#8a6a3d]" />
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-admin-ink">
                {copy.notConfiguredTitle}
              </h2>
              <p className="mt-1">{copy.notConfiguredDescription}</p>
              <p className="mt-3 text-xs font-semibold">
                {copy.configEnvLabel}{' '}
                <code
                  dir="ltr"
                  className="rounded bg-admin-surface px-1.5 py-0.5 font-mono text-[11px] text-admin-ink"
                >
                  SUPABASE_SERVICE_ROLE_KEY
                </code>
              </p>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="admin-list-heading" className="admin-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2
            id="admin-list-heading"
            className="text-lg font-semibold tracking-tight text-admin-ink"
          >
            {copy.listTitle}
          </h2>
          {countLabel ? (
            <p className="text-sm text-admin-muted">{countLabel}</p>
          ) : null}
        </div>

        {admins === null ? (
          <p role="alert" className="mt-4 text-sm text-[#a13326]">
            {copy.listLoadFailed}
          </p>
        ) : admins.length === 0 ? (
          <p className="mt-4 text-sm text-admin-muted">{copy.listEmpty}</p>
        ) : (
          <ul className="mt-5 divide-y divide-admin-border-soft border-t border-admin-border-soft">
            {admins.map((admin) => {
              const isCurrent = admin.userId === session.userId;

              return (
                <li
                  key={admin.userId}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-admin-ink">
                      <bdi dir="ltr" className="break-all font-mono text-xs">
                        {admin.userId}
                      </bdi>
                      {isCurrent ? (
                        <span className="rounded-full bg-brand-olive/10 px-2 py-0.5 text-[11px] font-semibold text-brand-olive ring-1 ring-inset ring-brand-olive/20">
                          {copy.currentAdminBadge}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <p className="text-xs text-admin-muted">
                    {copy.adminSince}{' '}
                    <bdi>{formatCreatedAt(admin.createdAt, locale)}</bdi>
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
