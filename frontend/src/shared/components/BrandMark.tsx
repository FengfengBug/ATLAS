import styles from './BrandMark.module.css';

interface BrandMarkProps {
  size?: number;
  tone?: 'light' | 'dark';
  withWordmark?: boolean;
}

export function BrandMark({ size = 32, tone = 'light', withWordmark = false }: BrandMarkProps) {
  return (
    <span className={styles.root} data-tone={tone}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle className={styles.stroke} cx="24" cy="24" r="19" strokeWidth="1.4" />
        <ellipse className={styles.stroke} cx="24" cy="24" rx="8" ry="19" strokeWidth="1.1" opacity="0.72" />
        <path className={styles.stroke} d="M5 24h38M24 5v38" strokeWidth="1" opacity="0.5" />
        <path
          className={`${styles.stroke} ${styles.core}`}
          d="M24 12.5 32.5 34h-4.1l-1.6-4.2h-5.6L19.6 34h-4.1L24 12.5Zm0 6.1-1.7 7.4h3.4L24 18.6Z"
          strokeWidth="0.8"
        />
      </svg>
      {withWordmark ? <span className={styles.wordmark}>ATLAS</span> : null}
    </span>
  );
}