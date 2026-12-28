import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatProductPrice } from '@/application/storefront/store-profile';
import { interpolate } from '@/i18n/format';
import { AddToCartButton } from '@/presentation/components/storefront/add-to-cart-button';
import { Breadcrumbs } from '@/presentation/components/storefront/breadcrumbs';
import { StorefrontImage } from '@/presentation/components/storefront/storefront-image';
import { getI18n } from '@/presentation/i18n/server';
import {
  getStorefrontProduct,
  getStorefrontProfile,
  resolveStorefrontImageUrl,
} from '@/presentation/server/storefront';

export const instant = false;

interface ProductPageProps {
  readonly params: Promise<{ readonly productId: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { productId } = await params;
  const [{ t }, details] = await Promise.all([
    getI18n(),
    getStorefrontProduct(productId),
  ]);

  if (!details) {
    return {
      title: t.storefront.metadata.productMissingTitle,
      robots: { index: false, follow: false },
    };
  }

  const profile = await getStorefrontProfile();
  const description = details.product.description?.trim();

  return {
    title: { absolute: `${details.product.name} | ${profile.storeName}` },
    description:
      description ||
      interpolate(t.storefront.metadata.productDescription, {
        product: details.product.name,
        store: profile.storeName,
      }),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { productId } = await params;
  const [{ locale, t }, details] = await Promise.all([
    getI18n(),
    getStorefrontProduct(productId),
  ]);

  if (!details) {
    notFound();
  }

  const profile = await getStorefrontProfile();
  const copy = t.storefront;
  const { product, subcategory, mainCategory } = details;
  const description = product.description?.trim() ?? '';
  const imageUrl = resolveStorefrontImageUrl(product.imagePath);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Breadcrumbs
        locale={locale}
        items={[
          { label: copy.header.navHome, href: '/' },
          { label: mainCategory.name, href: `/categories/${mainCategory.id}` },
          { label: subcategory.name, href: `/subcategories/${subcategory.id}` },
          { label: product.name },
        ]}
      />

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-sf-border/55 bg-gradient-to-b from-sf-surface-secondary to-sf-surface shadow-[0_18px_45px_rgba(0,0,0,0.28)]">
          <StorefrontImage
            src={imageUrl}
            alt={interpolate(copy.product.imageAlt, { name: product.name })}
            sizes="(min-width: 1024px) 560px, 100vw"
            eager
            highPriority
            imageClassName="object-cover"
          />
        </div>

        <div className="flex flex-col rounded-3xl border border-sf-border/55 bg-gradient-to-b from-sf-surface-secondary to-sf-surface p-6 shadow-[0_18px_45px_rgba(0,0,0,0.28)] sm:p-8">
          <p className="sf-eyebrow flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={`/categories/${mainCategory.id}`}
              className="sf-link rounded-md font-semibold"
            >
              {mainCategory.name}
            </Link>
            <span aria-hidden="true" className="text-sf-border">
              /
            </span>
            <Link
              href={`/subcategories/${subcategory.id}`}
              className="sf-link rounded-md font-semibold"
            >
              {subcategory.name}
            </Link>
          </p>

          <h1 className="sf-heading-display mt-3 break-words text-3xl sm:text-4xl">
            {product.name}
          </h1>

          <p
            className={`mt-5 text-2xl font-bold text-sf-accent-light ${
              product.price === null ? '' : 'tabular-nums'
            }`}
          >
            <bdi dir={product.price === null ? 'auto' : 'ltr'}>
              {formatProductPrice(product.price, profile.currencyCode, locale)}
            </bdi>
          </p>

          <div className="mt-7">
            <AddToCartButton
              productId={product.id}
              productName={product.name}
              locale={locale}
            />
          </div>

          {description ? (
            <section
              aria-labelledby="product-description-heading"
              className="mt-7 border-t border-sf-border/45 pt-6"
            >
              <h2
                id="product-description-heading"
                className="text-lg font-semibold tracking-tight text-sf-text-primary"
              >
                {copy.product.descriptionHeading}
              </h2>
              <p className="mt-3 whitespace-pre-line break-words text-base leading-8 text-sf-text-secondary">
                {description}
              </p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
