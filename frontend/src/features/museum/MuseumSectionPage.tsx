import type { ReactNode } from 'react';
import { EmptyStatePanel } from '../../shared/components/EmptyStatePanel';
import { PageFooter } from '../../shared/components/PageFooter';
import { StatusChip, type StatusTone } from '../../shared/components/StatusChip';
import { MuseumPlate } from './MuseumPlate';
import { MuseumTabs } from './MuseumTabs';
import styles from '../../shared/styles/editorial.module.css';
import { ButtonLink } from '../../shared/components/Button';

interface MuseumSectionPageProps {
  eyebrow: string;
  plate: 'real' | 'virtual' | 'film';
  title: string;
  lede: string;
  badge: { tone: StatusTone; label: string };
  plateCaption: string;
  statusTone: StatusTone;
  statusLabel: string;
  emptyIndex: string;
  emptyTitle: string;
  emptyBody: ReactNode;
  emptyNote: string;
  principles: Array<{ index: string; title: string; body: string }>;
  principlesLabel: string;
  prototypeLink?: { to: string; label: string };
}

export function MuseumSectionPage({
  eyebrow,
  plate,
  title,
  lede,
  badge,
  plateCaption,
  statusTone,
  statusLabel,
  emptyIndex,
  emptyTitle,
  emptyBody,
  emptyNote,
  principles,
  principlesLabel,
  prototypeLink,
}: MuseumSectionPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <MuseumTabs />

        <header className={styles.heroGrid}>
          <div className={styles.heroText}>
            <p className="eyebrow">{eyebrow}</p>
            <h1 id="page-title" className={styles.heroTitle}>
              {title}
            </h1>
            <p className={styles.heroLede}>{lede}</p>
            <div className={styles.heroActions}>
              <StatusChip tone={badge.tone}>{badge.label}</StatusChip>
              <StatusChip tone="pending">P0 壳层</StatusChip>
            </div>
          </div>

          <div className={styles.artPanel}>
            <MuseumPlate variant={plate} />
            <div className={styles.artCaption}>
              <span>{plateCaption}</span>
              <span>壳层视觉研究</span>
            </div>
          </div>
        </header>

        <section className={styles.sectionBlock} aria-label={`${title}当前空态`}>
          <EmptyStatePanel
            index={emptyIndex}
            statusTone={statusTone}
            statusLabel={statusLabel}
            title={emptyTitle}
            actions={
              <>
                {prototypeLink ? (
                  <ButtonLink to={prototypeLink.to} variant="accent" data-testid="museum-prototype-cta">
                    {prototypeLink.label}
                  </ButtonLink>
                ) : null}
                <ButtonLink to="/museum" variant="primary">
                  回到展馆总览
                </ButtonLink>
                <ButtonLink to="/sources" variant="ghost">
                  查看数据与来源
                </ButtonLink>
              </>
            }
            note={emptyNote}
          >
            {emptyBody}
          </EmptyStatePanel>
        </section>

        <section aria-labelledby="museum-principles-title">
          <div className={styles.sectionHead}>
            <h2 id="museum-principles-title">这一展馆如何保持可信</h2>
            <span>{principlesLabel}</span>
          </div>
          <div className={styles.grid3}>
            {principles.map((item) => (
              <article key={item.index} className={styles.plainCard}>
                <span className={styles.indexLabel}>{item.index}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <PageFooter />
      </div>
    </div>
  );
}
