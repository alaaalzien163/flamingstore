import Link from 'next/link';
import { StorefrontImage } from './storefront-image';

interface CatalogCardProps {
  readonly href: string;
  readonly name: string;
  readonly imageUrl: string | null;
  readonly alt: string;
}

/**
 * Category / subcategory storefront card: intentionally shows only the
 * category image and name.
 */
export function CatalogCard({ href, name, imageUrl, alt }: CatalogCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sf-gold-border/55 bg-gradient-to-b from-sf-surface-secondary to-sf-surface shadow-[0_18px_45px_rgba(0,0,0,0.28)] transition duration-300 hover:-translate-y-1 hover:border-sf-gold-light/65 hover:shadow-[0_24px_55px_rgba(0,0,0,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-sf-background motion-reduce:transform-none motion-reduce:transition-none"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-sf-surface">
        <StorefrontImage
          src={imageUrl}
          alt={alt}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          imageClassName="object-cover transition duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transform-none motion-reduce:transition-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-sf-background/75 via-sf-background/5 to-transparent"
        />
      </div>
      <div className="flex flex-1 items-center justify-between gap-3 px-5 py-4">
        <h3 className="break-words text-base font-semibold tracking-tight text-sf-text-primary transition-colors group-hover:text-sf-gold-light sm:text-lg">
          {name}
        </h3>
        <span
          aria-hidden="true"
          className="h-px w-5 shrink-0 bg-sf-gold-border/80 transition-all duration-300 group-hover:w-8 group-hover:bg-sf-gold-light motion-reduce:transition-none"
        />
      </div>
    </Link>
  );
}
