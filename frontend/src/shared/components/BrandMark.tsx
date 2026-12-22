interface BrandMarkProps {
  size?: number;
  tone?: 'light' | 'dark';
  withWordmark?: boolean;
}

export function BrandMark({ size = 32, tone = 'light', withWordmark = false }: BrandMarkProps) {
  const stroke = tone === 'light' ? '#e3c69c' : '#1f4945';
  const core = tone === 'light' ? '#f5f1e8' : '#0c1718';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        color: tone === 'light' ? '#f1ecdf' : '#0c1718',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="24" cy="24" r="19" stroke={stroke} strokeWidth="1.4" />
        <ellipse cx="24" cy="24" rx="8" ry="19" stroke={stroke} strokeWidth="1.1" opacity="0.72" />
        <path d="M5 24h38M24 5v38" stroke={stroke} strokeWidth="1" opacity="0.5" />
        <path d="M24 12.5 32.5 34h-4.1l-1.6-4.2h-5.6L19.6 34h-4.1L24 12.5Zm0 6.1-1.7 7.4h3.4L24 18.6Z" fill={core} stroke={stroke} strokeWidth="0.8" />
      </svg>
      {withWordmark ? (
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.24em',
            lineHeight: 1,
          }}
        >
          ATLAS
        </span>
      ) : null}
    </span>
  );
}
