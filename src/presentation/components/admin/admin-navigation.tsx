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
                className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                  active
                    ? 'bg-orange-400 text-slate-950'
                    : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.1] hover:text-white'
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
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                  active
                    ? 'bg-white/[0.07] text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    active
                      ? 'bg-orange-500 text-white shadow-sm shadow-orange-950/30'
                      : 'bg-white/[0.04] text-slate-400 group-hover:text-slate-200'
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
