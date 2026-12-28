'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/presentation/i18n/client';
import {
  ADMIN_NAV_ITEMS,
  type AdminNavIcon,
  type AdminNavItem,
} from '@/presentation/config/admin-navigation';
import {
  AdminsIcon,
  DashboardIcon,
  MainCategoriesIcon,
  ProductsIcon,
  StoreProfileIcon,
  SubcategoriesIcon,
  type IconProps,
} from './icons';

interface AdminNavigationProps {
  readonly variant?: 'sidebar' | 'mobile';
}

function NavIcon({ name, ...props }: IconProps & { readonly name: AdminNavIcon }) {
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

function isActiveRoute(pathname: string, item: AdminNavItem): boolean {
  if (item.href === '/admin') {
    return pathname === '/admin';
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function MobileNavigation({ pathname }: { readonly pathname: string }) {
  const { t } = useI18n();

  return (
    <nav aria-label={t.admin.shell.sectionsAria} className="overflow-x-auto">
      <ul className="flex min-w-max gap-2 px-4 pb-3">
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = isActiveRoute(pathname, item);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sand ${
                  active
                    ? 'bg-brand-sand text-brand-ink shadow-sm shadow-black/25'
                    : 'bg-brand-offwhite/[0.07] text-brand-offwhite/75 hover:bg-brand-offwhite/[0.12] hover:text-brand-offwhite'
                }`}
              >
                <NavIcon name={item.icon} className="size-4" />
                {t.admin.nav[item.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AdminNavigation({ variant = 'sidebar' }: AdminNavigationProps) {
  const pathname = usePathname();
  const { t } = useI18n();

  if (variant === 'mobile') {
    return <MobileNavigation pathname={pathname} />;
  }

  return (
    <nav aria-label={t.admin.shell.sectionsAria} className="px-3">
      <ul className="space-y-1">
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = isActiveRoute(pathname, item);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sand ${
                  active
                    ? 'bg-brand-offwhite/[0.09] text-brand-offwhite ring-1 ring-inset ring-brand-sand/20'
                    : 'text-brand-offwhite/65 hover:bg-brand-offwhite/[0.06] hover:text-brand-offwhite'
                }`}
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    active
                      ? 'bg-brand-sand text-brand-ink shadow-sm shadow-black/25'
                      : 'bg-brand-offwhite/[0.05] text-brand-sand/60 group-hover:bg-brand-offwhite/[0.09] group-hover:text-brand-sand'
                  }`}
                >
                  <NavIcon name={item.icon} className="size-5" />
                </span>
                <span>{t.admin.nav[item.key]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
