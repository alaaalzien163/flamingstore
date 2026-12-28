import type { SVGProps } from 'react';

export type StorefrontIconProps = SVGProps<SVGSVGElement>;

function strokeIconProps(props: StorefrontIconProps) {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  };
}

function directionalIconProps(props: StorefrontIconProps): StorefrontIconProps {
  return {
    ...props,
    className: ['sf-directional-icon', props.className].filter(Boolean).join(' '),
  };
}

export function ArrowRightIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(directionalIconProps(props))}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function ArrowLeftIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(directionalIconProps(props))}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </svg>
  );
}

export function ChevronLeftIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(directionalIconProps(props))}>
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}

export function ImagePlaceholderIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 15-4.5-4.5L7 20" />
    </svg>
  );
}

export function FlameIcon(props: StorefrontIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M12.6 2.7c.4 2.6-.5 4.2-1.9 5.7-1.3 1.4-2.7 3-2.7 5.5a6 6 0 0 0 12 0c0-2.2-1.1-3.9-2.4-5.5.1 1.2-.3 2.2-1 3 .1-3-.9-6.3-4-8.7Z" />
      <path
        d="M9.6 14.4c0 1.5 1.1 2.7 2.6 2.7 1.2 0 2.2-.7 2.6-1.8.1 1.9-1.2 3.6-3 3.8-1.9.2-3.5-1.1-3.7-3-.1-1.2.4-2.3 1.3-3-.1.5 0 1 .2 1.3Z"
        opacity="0.55"
      />
    </svg>
  );
}

export function WhatsAppIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1.4-4.5a8.5 8.5 0 1 1 15.6-4.4Z" />
      <path d="M9 8.8c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.1.2-.2.4 0 .7.4.7 1 1.3 1.8 1.7.3.2.5.1.7-.1l.6-.5c.2-.2.4-.2.7-.1l1.6.7c.3.1.5.3.5.6v.5c0 .3-.1.6-.5.9-.5.4-1.2.5-2 .4-1.2-.2-2.5-.9-3.6-1.9-1.1-1-1.9-2.2-2.2-3.4-.2-.8-.1-1.5.2-2Z" />
    </svg>
  );
}

export function InstagramIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="M14.5 21v-7.5H17l.5-3h-3V8.7c0-.9.3-1.5 1.6-1.5H17.6V4.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H9v3h2.5V21" />
    </svg>
  );
}

export function ExternalLinkIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function AlertIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

export function RefreshIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M6.1 8.5A7 7 0 0 1 19 12" />
      <path d="M17.9 15.5A7 7 0 0 1 5 12" />
    </svg>
  );
}

export function CartIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
      <path d="M3 4h2.2l2.3 11.1a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
    </svg>
  );
}

export function PlusIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function MinusIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function TrashIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="M4 7h16" />
      <path d="M9 7V4.5h6V7" />
      <path d="M6.5 7 7.4 19a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4L17.5 7" />
      <path d="M10 11v5.5" />
      <path d="M14 11v5.5" />
    </svg>
  );
}

export function CheckIcon(props: StorefrontIconProps) {
  return (
    <svg {...strokeIconProps(props)}>
      <path d="m5 12.5 4.2 4.2L19 7" />
    </svg>
  );
}
