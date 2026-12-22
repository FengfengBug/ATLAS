import type { ReactNode } from 'react';
import { StatusChip, type StatusTone } from './StatusChip';
import styles from './EmptyStatePanel.module.css';

interface EmptyStatePanelProps {
  index?: string;
  statusTone: StatusTone;
  statusLabel: string;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  note?: ReactNode;
}

export function EmptyStatePanel({
  index = '00',
  statusTone,
  statusLabel,
  title,
  children,
  actions,
  note,
}: EmptyStatePanelProps) {
  return (
    <section className={styles.panel} data-index={index} aria-label={title}>
      <div className={styles.head}>
        <StatusChip tone={statusTone}>{statusLabel}</StatusChip>
        <h2 className={styles.title}>{title}</h2>
      </div>
      <div className={styles.body}>{children}</div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
      {note ? <p className={styles.note}>{note}</p> : null}
    </section>
  );
}
