'use client';

import { StorefrontRouteError } from '@/presentation/components/storefront/route-error';

interface CategoryErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function CategoryError({ error, reset }: CategoryErrorProps) {
  return <StorefrontRouteError scope="category" error={error} reset={reset} />;
}
