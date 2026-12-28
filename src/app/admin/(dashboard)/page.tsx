import Link from 'next/link';
import { getI18n } from '@/presentation/i18n/server';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import {
  ArrowRightIcon,
  LayersIcon,
  LockIcon,
  ShieldCheckIcon,
  type IconProps,
} from '@/presentation/components/admin/icons';
import { ADMIN_NAV_ITEMS, type AdminNavIcon } from '@/presentation/config/admin-navigation';
import {
  AdminsIcon,
  DashboardIcon,
  MainCategoriesIcon,
  ProductsIcon,
  StoreProfileIcon,
  SubcategoriesIcon,
} from '@/presentation/components/admin/icons';
import { requireAdminSession } from '@/presentation/server/require-admin';

export const instant = false;

function ModuleIcon({ name, ...props }: IconProps & { readonly name: AdminNavIcon }) {
  switch (name) {
    case 'dashboard':
      return <DashboardIcon {...props} />;
    case 'mainCategories':
      return <MainCategoriesIcon {...props} />;
    case 'subcategories':
      return <SubcategoriesIcon {...props} />;
    case 'products':
      return <ProductsIcon {...props} />;
    case 'storeProfile':
      return <StoreProfileIcon {...props} />;
    case 'admins':
      return <AdminsIcon {...props} />;
  }
}

const FOUNDATION_ICONS = [ShieldCheckIcon, LockIcon, LayersIcon] as const;
const FOUNDATION_KEYS = ['access', 'sessions', 'modules'] as const;

const MODULES = ADMIN_NAV_ITEMS.filter((item) => item.href !== '/admin');

export default async function AdminDashboardPage() {
  const [, { t }] = await Promise.all([
    requireAdminSession(),
    getI18n(),
  ]);
  const copy = t.admin.dashboard;

  const foundationCards = FOUNDATION_KEYS.map((key, index) => {
    const icon = FOUNDATION_ICONS[index];
    const title =
      key === 'access'
        ? copy.foundationAccessTitle
        : key === 'sessions'
          ? copy.foundationSessionsTitle
          : copy.foundationModulesTitle;
    const description =
      key === 'access'
        ? copy.foundationAccessDescription
        : key === 'sessions'
          ? copy.foundationSessionsDescription
          : copy.foundationModulesDescription;
    return { key, title, description, icon };
  });

  return (
    <div className="space-y-10">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <section aria-labelledby="foundation-heading">
        <h2 id="foundation-heading" className="sr-only">
          {copy.foundationSr}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {foundationCards.map((card) => {
            const CardIcon = card.icon;

            return (
              <article
                key={card.key}
                className="admin-card p-5"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
                  <CardIcon className="size-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-admin-ink">{card.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-admin-muted">{card.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="modules-heading">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-olive">
              {copy.modulesEyebrow}
            </p>
            <h2 id="modules-heading" className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
              {copy.modulesTitle}
            </h2>
          </div>
          <p className="text-sm text-admin-muted">{copy.modulesDescription}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MODULES.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="admin-card group flex flex-col p-6 transition hover:border-brand-sand hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-forest text-brand-sand ring-1 ring-inset ring-brand-sand/20">
                  <ModuleIcon name={item.icon} className="size-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-admin-subtle transition group-hover:text-brand-olive">
                  {copy.openModule}
                  <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-admin-ink">
                {t.admin.nav[item.key]}
              </h3>
              <p className="mt-2 text-sm leading-6 text-admin-muted">
                {t.admin.navDescriptions[item.key]}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
