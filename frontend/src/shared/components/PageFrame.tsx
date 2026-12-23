import type { ReactNode } from 'react';
import editorial from '../styles/editorial.module.css';

interface PageFrameProps {
  children: ReactNode;
  className?: string;
}

export function PageFrame({ children, className }: PageFrameProps) {
  return (
    <div className={editorial.page}>
      <div className={[editorial.container, className].filter(Boolean).join(' ')}>{children}</div>
    </div>
  );
}
