import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { CartProvider } from '@/presentation/components/storefront/cart-provider';
import {
  StorefrontFooter,
  StorefrontFooterFallback,
} from '@/presentation/components/storefront/site-footer';
import {
  StorefrontHeader,
  StorefrontHeaderFallback,
} from '@/presentation/components/storefront/site-header';
import { StorefrontSkipLink } from '@/presentation/components/storefront/locale-skip-link';

export default function StorefrontLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return (
    <CartProvider>
      <div className="storefront-root flex min-h-screen flex-col bg-sf-background text-sf-text-primary">
        <Suspense fallback={null}>
          <StorefrontSkipLink />
        </Suspense>

        <Suspense fallback={<StorefrontHeaderFallback />}>
          <StorefrontHeader />
        </Suspense>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-1 flex-col focus:outline-none"
        >
          {children}
        </main>

        <Suspense fallback={<StorefrontFooterFallback />}>
          <StorefrontFooter />
        </Suspense>
      </div>
    </CartProvider>
  );
}
