import Link from 'next/link';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { ChevronLeftIcon } from './storefront-icons';

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

interface BreadcrumbsProps {
  readonly items: readonly BreadcrumbItem[];
  readonly locale?: Locale;
}

export function Breadcrumbs({ items, locale = 'ar' }: BreadcrumbsProps) {
  const t = getDictionary(locale).storefront;

  return (
    <nav aria-label={t.a11y.breadcrumbs}>
      <ol
        role="list"
        className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-sf-text-secondary"
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.href ?? 'current'}-${item.label}`}
              className="flex min-w-0 items-center gap-1.5"
            >
              {index > 0 ? (
                <ChevronLeftIcon className="size-3.5 shrink-0 text-sf-gold-border" />
              ) : null}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="break-words font-semibold text-sf-text-primary"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="rounded-md transition-colors hover:text-sf-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-sf-background"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
