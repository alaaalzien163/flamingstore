import type { Metadata } from 'next';
import { CartPageContent } from '@/presentation/components/storefront/cart-page-content';
import { getI18n } from '@/presentation/i18n/server';

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.storefront.metadata.cartTitle,
    description: t.storefront.metadata.cartDescription,
  };
}

export default async function CartPage() {
  const { locale } = await getI18n();
  return <CartPageContent locale={locale} />;
}
