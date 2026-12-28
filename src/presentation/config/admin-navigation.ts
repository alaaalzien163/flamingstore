export type AdminNavIcon =
  | 'dashboard'
  | 'mainCategories'
  | 'subcategories'
  | 'products'
  | 'storeProfile'
  | 'admins';

export type AdminNavKey = AdminNavIcon;

export interface AdminNavItem {
  readonly href: string;
  readonly key: AdminNavKey;
  readonly icon: AdminNavIcon;
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    href: '/admin',
    key: 'dashboard',
    icon: 'dashboard',
  },
  {
    href: '/admin/main-categories',
    key: 'mainCategories',
    icon: 'mainCategories',
  },
  {
    href: '/admin/subcategories',
    key: 'subcategories',
    icon: 'subcategories',
  },
  {
    href: '/admin/products',
    key: 'products',
    icon: 'products',
  },
  {
    href: '/admin/store-profile',
    key: 'storeProfile',
    icon: 'storeProfile',
  },
  {
    href: '/admin/admins',
    key: 'admins',
    icon: 'admins',
  },
];
