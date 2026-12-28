'use client';

import { StorefrontRouteError } from '@/presentation/components/storefront/route-error';

interface SubcategoryErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function SubcategoryError({
  error,
  reset,
}: SubcategoryErrorProps) {
  return <StorefrontRouteError scope="subcategory" error={error} reset={reset} />;
}
