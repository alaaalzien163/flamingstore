import type { Metadata } from 'next';
import type { AdminDictionary } from '@/i18n/dictionaries/admin';
import { I18nProvider } from '@/presentation/i18n/client';
import { getI18n } from '@/presentation/i18n/server';
import { LanguageSwitcher } from '@/presentation/i18n/language-switcher';
import { AdminLoginForm } from '@/presentation/components/admin/login-form';
import { BrandMark } from '@/presentation/components/admin/brand-mark';
import { ShieldCheckIcon } from '@/presentation/components/admin/icons';

// This page reads searchParams to show sign-out and error notices.
export const instant = false;

const LOGIN_NOTICE_KEYS = {
  'signed-out': 'signedOut',
  'not-authorized': 'notAuthorized',
  'verification-failed': 'verificationFailed',
  unavailable: 'unavailable',
} as const;

type LoginNoticeReason = keyof typeof LOGIN_NOTICE_KEYS;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.admin.metadata.loginTitle,
    description: t.admin.metadata.loginDescription,
  };
}

interface AdminLoginPageProps {
  readonly searchParams: Promise<{
    readonly reason?: string | string[];
  }>;
}

function getNotice(
  reason: string | string[] | undefined,
  notices: AdminDictionary['login']['notices'],
): string | null {
  if (typeof reason !== 'string' || !(reason in LOGIN_NOTICE_KEYS)) {
    return null;
  }

  const key = LOGIN_NOTICE_KEYS[reason as LoginNoticeReason];
  return notices[key] ?? null;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const [{ reason }, { locale, t }] = await Promise.all([
    searchParams,
    getI18n(),
  ]);
  const notice = getNotice(reason, t.admin.login.notices);

  return (
    <I18nProvider locale={locale}>
      <main className="camo-pattern camo-auth relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 text-brand-offwhite sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(196,178,139,0.16),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(89,107,66,0.34),transparent_56%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:linear-gradient(to_right,#f0efe8_1px,transparent_1px),linear-gradient(to_bottom,#f0efe8_1px,transparent_1px)] [background-size:56px_56px]"
        />

        <div className="absolute end-4 top-4 z-10 sm:end-6 sm:top-6">
          <LanguageSwitcher />
        </div>

        <div className="w-full max-w-5xl">
          <div className="grid overflow-hidden rounded-3xl border border-brand-sand/20 bg-brand-ink/70 shadow-2xl shadow-black/45 backdrop-blur-md lg:grid-cols-[1.05fr_1fr]">
            <section className="camo-pattern camo-auth-panel relative hidden flex-col justify-between overflow-hidden border-e border-brand-sand/15 p-10 lg:flex xl:p-12">
              <div>
                <div className="flex items-center gap-3">
                  <BrandMark className="h-12 w-28" priority />
                  <div>
                    <p className="text-base font-semibold tracking-tight text-brand-offwhite">
                      FlamingStore
                    </p>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-sand/85">
                      {t.admin.shell.adminConsole}
                    </p>
                  </div>
                </div>

                <h2 className="mt-16 max-w-sm text-4xl font-semibold leading-[1.12] tracking-tight text-brand-offwhite">
                  {t.admin.login.sideTitle}
                </h2>
                <p className="mt-5 max-w-sm text-base leading-7 text-brand-offwhite/65">
                  {t.admin.login.sideDescription}
                </p>
              </div>

              <ul className="mt-16 space-y-4 text-sm text-brand-offwhite/80">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-sand/15 text-brand-sand ring-1 ring-inset ring-brand-sand/20">
                    <ShieldCheckIcon className="size-3.5" />
                  </span>
                  {t.admin.login.featureAdminOnly}
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-sand/15 text-brand-sand ring-1 ring-inset ring-brand-sand/20">
                    <ShieldCheckIcon className="size-3.5" />
                  </span>
                  {t.admin.login.featureSessions}
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-sand/15 text-brand-sand ring-1 ring-inset ring-brand-sand/20">
                    <ShieldCheckIcon className="size-3.5" />
                  </span>
                  {t.admin.login.featureBuiltFor}
                </li>
              </ul>
            </section>

            <section className="bg-brand-ink/45 p-7 sm:p-10 xl:p-12">
              <div className="mb-9 flex items-center gap-3 lg:hidden">
                <BrandMark className="h-11 w-24" priority />
                <div>
                  <p className="text-sm font-semibold tracking-tight text-brand-offwhite">
                    FlamingStore
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-sand/85">
                    {t.admin.shell.adminConsole}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-sand">
                  {t.admin.login.restrictedAccess}
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-offwhite">
                  {t.admin.login.title}
                </h1>
                <p className="mt-3 text-sm leading-6 text-brand-offwhite/65">
                  {t.admin.login.subtitle}
                </p>
              </div>

              {notice ? (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-brand-sand/25 bg-brand-sand/10 px-4 py-3 text-sm leading-6 text-brand-offwhite/90"
                >
                  {notice}
                </div>
              ) : null}

              <div className="mt-8">
                <AdminLoginForm />
              </div>

              <p className="mt-8 border-t border-brand-sand/15 pt-6 text-xs leading-5 text-brand-offwhite/50">
                {t.admin.login.footnoteBefore}
                <span dir="ltr" className="font-mono">admin_users</span>
                {t.admin.login.footnoteAfter}
              </p>
            </section>
          </div>

          <p className="mt-6 text-center text-xs text-brand-offwhite/50">
            {t.admin.login.footer}
          </p>
        </div>
      </main>
    </I18nProvider>
  );
}
