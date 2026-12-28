'use client';

import { StorefrontRouteError } from '@/presentation/components/storefront/route-error';

interface ProductErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function ProductError({ error, reset }: ProductErrorProps) {
  return <StorefrontRouteError scope="product" error={error} reset={reset} />;
}
