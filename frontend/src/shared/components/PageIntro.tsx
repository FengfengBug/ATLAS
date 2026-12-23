import type { ReactNode } from 'react';
import styles from './PageIntro.module.css';

interface PageIntroProps {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  titleId?: string;
}

export function PageIntro({ eyebrow, title, lede, aside, titleId = 'page-title' }: PageIntroProps) {
  return (
    <header className={styles.intro} data-reveal>
      <div className={styles.main}>
        <p className="eyebrow">{eyebrow}</p>
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        {lede ? <p className={styles.lede}>{lede}</p> : null}
      </div>
      {aside ? <div className={styles.aside}>{aside}</div> : null}
    </header>
  );
}
