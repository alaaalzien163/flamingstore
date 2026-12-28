import { getI18n } from '@/presentation/i18n/server';

export async function StorefrontSkipLink() {
  const { t } = await getI18n();

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-sf-accent-light focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-brand-ink focus:shadow-lg focus:outline-none"
    >
      {t.storefront.a11y.skipToContent}
    </a>
  );
}
