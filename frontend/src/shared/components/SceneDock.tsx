import type { ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './SceneDock.module.css';

interface SceneDockProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function SceneDock({ label, children, className }: SceneDockProps) {
  return (
    <div
      className={[styles.dock, 'glassSurface', className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  );
}

interface SceneDockItemProps {
  icon: ReactNode;
  label: string;
  children?: ReactNode;
  ariaLabel?: string;
}

export function SceneDockItem({ icon, label, children, ariaLabel }: SceneDockItemProps) {
  return (
    <div className={styles.item} aria-label={ariaLabel}>
      {icon}
      <span>{label}</span>
      {children}
    </div>
  );
}

interface SceneDockLinkProps {
  to: string;
  icon: ReactNode;
  children: ReactNode;
  trailing?: ReactNode;
}

export function SceneDockLink({ to, icon, children, trailing }: SceneDockLinkProps) {
  return (
    <Link to={to} className={styles.link}>
      {icon}
      <span>{children}</span>
      {trailing}
    </Link>
  );
}

export function SceneDockDivider() {
  return <span className={styles.divider} aria-hidden="true" />;
}
