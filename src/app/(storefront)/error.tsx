'use client';

import { StorefrontRouteError } from '@/presentation/components/storefront/route-error';

interface StorefrontErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function StorefrontError({
  error,
  reset,
}: StorefrontErrorProps) {
  return <StorefrontRouteError scope="store" error={error} reset={reset} />;
}
