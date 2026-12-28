import Image from 'next/image';

interface BrandMarkProps {
  readonly className?: string;
  readonly priority?: boolean;
}

export function BrandMark({
  className = 'h-11 w-24',
  priority = false,
}: BrandMarkProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-sand/20 bg-brand-ink shadow-lg shadow-black/25 ${className}`}
    >
      <Image
        src="/logo.PNG"
        alt=""
        fill
        sizes="144px"
        priority={priority}
        className="object-contain object-center p-1"
      />
    </span>
  );
}
