import { FlameIcon } from './storefront-icons';

interface StorefrontBrandMarkProps {
  readonly className?: string;
}

/**
 * Storefront-only brand emblem used when a store logo has not been uploaded.
 * Kept separate from the admin BrandMark so the storefront can use the dark
 * bronze/gold palette without changing admin styling.
 */
export function StorefrontBrandMark({
  className = 'size-10',
}: StorefrontBrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl border border-sf-gold-border/70 bg-gradient-to-br from-sf-surface-accent via-sf-surface-secondary to-sf-background text-sf-gold-light shadow-[0_10px_24px_rgba(0,0,0,0.35)] ${className}`}
    >
      <FlameIcon className="size-[58%]" />
    </span>
  );
}
