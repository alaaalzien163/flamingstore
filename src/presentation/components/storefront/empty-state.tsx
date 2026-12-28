import { ImagePlaceholderIcon } from './storefront-icons';

interface EmptyStateProps {
  readonly title: string;
  readonly description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sf-gold-border/55 bg-sf-surface/70 px-6 py-14 text-center shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-2xl border border-sf-gold-border/45 bg-sf-surface-accent/55 text-sf-gold-light"
      >
        <ImagePlaceholderIcon className="size-5" />
      </span>
      <h3 className="mt-4 text-lg font-semibold tracking-tight text-sf-text-primary">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-7 text-sf-text-secondary">
        {description}
      </p>
    </div>
  );
}
