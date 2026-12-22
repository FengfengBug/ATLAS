import type { SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  size?: number;
};

function base({ size = 20, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  };
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <ellipse cx="12" cy="12" rx="3.6" ry="8.5" />
      <path d="M3.5 12h17M5.2 7.6h13.6M5.2 16.4h13.6" />
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5 4.5-1.9Z" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MuseumIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3.5 9.2 12 4l8.5 5.2M5 9.8h14M6.2 9.8v7.4M10 9.8v7.4M14 9.8v7.4M17.8 9.8v7.4M4 17.6h16M3 20.2h18" />
    </svg>
  );
}

export function TimelineIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3.5 16.5c3.4-5.6 8-7.2 17-4.7" />
      <path d="M4 19.5h16" opacity="0.55" />
      <circle cx="7.2" cy="13.6" r="1.4" />
      <circle cx="13" cy="11.7" r="1.4" />
      <circle cx="18.4" cy="11.8" r="1.4" />
      <path d="M7.2 13.6V7M13 11.7V5.4M18.4 11.8V7.6" opacity="0.6" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="8.2" r="3.3" />
      <path d="M5.2 19.5c.8-3.7 3.2-5.6 6.8-5.6s6 1.9 6.8 5.6" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.6 15.6 4.2 4.2" />
    </svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function SourceIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 4.5h10.5L19 8v11.5H5V4.5Z" />
      <path d="M15.2 4.5V8.2H19M8 12h8M8 15.2h5.5" />
    </svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.5 18.8 6v5.4c0 4.3-2.5 7.2-6.8 9.1-4.3-1.9-6.8-4.8-6.8-9.1V6L12 3.5Z" />
      <path d="m8.9 11.8 2.2 2.2 4-4.2" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="5" y="10.2" width="14" height="9.8" rx="2.2" />
      <path d="M8.2 10.2V7.8a3.8 3.8 0 0 1 7.6 0v2.4M12 14.2v2.4" />
    </svg>
  );
}

export function MapIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m3.8 6.4 5.4-2 5.6 2 5.4-2v13.2l-5.4 2-5.6-2-5.4 2V6.4Z" />
      <path d="M9.2 4.4v13.2M14.8 6.4v13.2" opacity="0.65" />
    </svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 5.2c2.8-.8 5.4-.4 8 1v13c-2.6-1.4-5.2-1.8-8-1V5.2ZM20 5.2c-2.8-.8-5.4-.4-8 1v13c2.6-1.4 5.2-1.8 8-1V5.2Z" />
    </svg>
  );
}

export function FilmIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="M7.5 6v12M16.5 6v12M3.5 10h4M3.5 14h4M16.5 10h4M16.5 14h4" />
    </svg>
  );
}

export function MusicIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 17.6V6.4l9-2v11.2" />
      <ellipse cx="6.6" cy="17.8" rx="2.4" ry="1.9" />
      <ellipse cx="15.6" cy="15.8" rx="2.4" ry="1.9" />
    </svg>
  );
}

export function BuildingIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 20h16M5.5 20V8.2L12 4l6.5 4.2V20M9 11.2h1.2M13.8 11.2H15M9 14.6h1.2M13.8 14.6H15M10.5 20v-2.8h3V20" />
    </svg>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m12 4.2 8 4.2-8 4.2-8-4.2 8-4.2Z" />
      <path d="m4.8 12 7.2 3.8 7.2-3.8M4.8 15.6 12 19.4l7.2-3.8" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.4v5l3.2 1.9" />
    </svg>
  );
}

export function KeyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="8.2" cy="15.8" r="3.4" />
      <path d="m10.8 13.2 8-8M15.4 8.6l2.2 2.2M18 6l1.8 1.8" />
    </svg>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M19.2 8.2V4.6m0 0h-3.6m3.6 0-2.8 2.8a7 7 0 1 0 1.5 7" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m5 12.6 4.4 4.4L19 7.4" />
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m4 11 8-6.6 8 6.6M6 9.6V19h12V9.6M10 19v-5h4v5" />
    </svg>
  );
}
