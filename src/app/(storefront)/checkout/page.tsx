import type { Metadata } from 'next';
import { CheckoutForm } from '@/presentation/components/storefront/checkout-form';
import { getI18n } from '@/presentation/i18n/server';

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.storefront.metadata.checkoutTitle,
    description: t.storefront.metadata.checkoutDescription,
  };
}

export default async function CheckoutPage() {
  const { locale } = await getI18n();
  return <CheckoutForm locale={locale} />;
}
