import Link from 'next/link';
import { formatProductPrice } from '@/application/storefront/store-profile';
import type { Product } from '@/domain/entities/product';
import { interpolate } from '@/i18n/format';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { AddToCartButton } from './add-to-cart-button';
import { StorefrontImage } from './storefront-image';

interface ProductCardProps {
  readonly product: Product;
  readonly currencyCode: string;
  readonly imageUrl: string | null;
  readonly locale: Locale;
}

/**
 * Public product card: shows the product image, name, formatted price, and an
 * Add to Cart action. Only active products rendered by storefront pages reach
 * this card.
 */
export function ProductCard({
  product,
  currencyCode,
  imageUrl,
  locale,
}: ProductCardProps) {
  const t = getDictionary(locale).storefront;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-sf-border/55 bg-gradient-to-b from-sf-surface-secondary to-sf-surface shadow-[0_18px_45px_rgba(0,0,0,0.28)] transition duration-300 hover:-translate-y-1 hover:border-sf-accent-light/60 hover:shadow-[0_24px_55px_rgba(0,0,0,0.4)] motion-reduce:transform-none motion-reduce:transition-none">
      <div className="relative aspect-square w-full overflow-hidden bg-sf-surface">
        <StorefrontImage
          src={imageUrl}
          alt={interpolate(t.subcategories.productImageAlt, {
            name: product.name,
          })}
          sizes="(min-width: 1024px) 360px, 50vw"
          imageClassName="object-cover transition duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-sf-background/55 via-transparent to-transparent"
        />
        <Link
          href={`/products/${product.id}`}
          aria-label={interpolate(t.product.viewDetailsAria, {
            name: product.name,
          })}
          className="absolute inset-0 rounded-t-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sf-accent-light"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 py-3 sm:gap-3 sm:px-5 sm:py-5">
        <h3 className="min-w-0 break-words text-sm font-semibold leading-5 tracking-tight text-sf-text-primary sm:text-base sm:leading-7">
          <Link
            href={`/products/${product.id}`}
            className="rounded-md transition hover:text-sf-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent-light focus-visible:ring-offset-2 focus-visible:ring-offset-sf-surface"
          >
            {product.name}
          </Link>
        </h3>
        <p
          className={`mt-auto min-w-0 break-words text-base font-bold leading-tight text-sf-accent-light sm:text-lg ${
            product.price === null ? '' : 'tabular-nums'
          }`}
        >
          <bdi dir={product.price === null ? 'auto' : 'ltr'}>
            {formatProductPrice(product.price, currencyCode, locale)}
          </bdi>
        </p>
        <AddToCartButton
          productId={product.id}
          productName={product.name}
          locale={locale}
        />
      </div>
    </article>
  );
}
