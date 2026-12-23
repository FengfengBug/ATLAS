import type { ReactNode } from 'react';
import styles from './Kbd.module.css';

interface KbdProps {
  children: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

export function Kbd({ children, size = 'md', className }: KbdProps) {
  const classes = [styles.kbd, size === 'sm' ? styles.sm : '', className ?? ''].filter(Boolean).join(' ');
  return <kbd className={classes}>{children}</kbd>;
}
