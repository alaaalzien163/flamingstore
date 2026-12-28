interface BrandMarkProps {
  readonly className?: string;
}

export function BrandMark({ className = 'size-10' }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 text-white shadow-lg shadow-orange-950/25 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="size-[62%]"
      >
        <path
          d="M12.6 2.7c.4 2.6-.5 4.2-1.9 5.7-1.3 1.4-2.7 3-2.7 5.5a6 6 0 0 0 12 0c0-2.2-1.1-3.9-2.4-5.5.1 1.2-.3 2.2-1 3 .1-3-.9-6.3-4-8.7Z"
          fill="currentColor"
        />
        <path
          d="M9.6 14.4c0 1.5 1.1 2.7 2.6 2.7 1.2 0 2.2-.7 2.6-1.8.1 1.9-1.2 3.6-3 3.8-1.9.2-3.5-1.1-3.7-3-.1-1.2.4-2.3 1.3-3-.1.5 0 1 .2 1.3Z"
          fill="currentColor"
          opacity="0.55"
        />
      </svg>
    </span>
  );
}
