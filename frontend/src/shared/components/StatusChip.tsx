import styles from './StatusChip.module.css';

export type StatusTone =
  | 'preview'
  | 'pending'
  | 'soon'
  | 'curated'
  | 'live'
  | 'delayed'
  | 'historical'
  | 'demo';

interface StatusChipProps {
  tone: StatusTone;
  children: string;
  onDark?: boolean;
  className?: string;
}

export function StatusChip({ tone, children, onDark = false, className }: StatusChipProps) {
  const classes = [styles.chip, onDark ? styles.onDark : styles[tone], className].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      <span className={styles.dot} aria-hidden="true" />
      {children}
    </span>
  );
}
