import { Link } from 'react-router';
import { EmptyStatePanel } from '../../shared/components/EmptyStatePanel';
import { PageFooter } from '../../shared/components/PageFooter';
import { StatusChip } from '../../shared/components/StatusChip';
import styles from '../../shared/styles/editorial.module.css';

function TemporalStudy() {
  return (
    <svg
      className={styles.artSvg}
      viewBox="0 0 420 340"
      role="img"
      aria-label="时间尺度壳层视觉研究：抽象时间弧线、刻度与节点，不含真实年代或历史数据"
    >
      <defs>
        <pattern id="chronicle-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="currentColor" strokeOpacity="0.11" strokeWidth="0.8" />
        </pattern>
        <clipPath id="chronicle-clip">
          <rect x="10" y="10" width="400" height="320" rx="12" />
        </clipPath>
      </defs>

      <g clipPath="url(#chronicle-clip)">
        <rect x="10" y="10" width="400" height="320" fill="url(#chronicle-grid)" />

        <g fill="none" stroke="var(--world-accent)" strokeOpacity="0.35" strokeWidth="1">
          <path d="M 30 318 A 330 330 0 0 1 360 30" />
          <path d="M 70 318 A 290 290 0 0 1 380 44" strokeOpacity="0.2" />
          <path d="M 110 318 A 250 250 0 0 1 396 74" strokeOpacity="0.14" />
        </g>

        <path
          d="M 24 250 C 116 246 138 152 224 158 C 300 164 330 96 398 70"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        <g stroke="currentColor" strokeWidth="1" opacity="0.55">
          <path d="M 82 244 v -10 M 126 228 v -12 M 172 196 v -13 M 220 160 v -13 M 268 146 v -12 M 316 114 v -12 M 360 84 v -11" />
        </g>

        <g fill="var(--paper-25)" stroke="currentColor" strokeWidth="1.8">
          <circle cx="126" cy="228" r="6" />
          <circle cx="220" cy="160" r="6" />
          <circle cx="316" cy="114" r="6" />
        </g>

        <g fill="none" stroke="var(--world-accent)" strokeWidth="1.2" strokeDasharray="2 6">
          <path d="M 126 228 V 304 M 220 160 V 304 M 316 114 V 304" />
        </g>

        <g fill="var(--ochre-500)" opacity="0.8">
          <circle cx="126" cy="304" r="3.5" />
          <circle cx="220" cy="304" r="3.5" />
          <circle cx="316" cy="304" r="3.5" />
        </g>

        <path d="M 36 304 H 386" stroke="currentColor" strokeWidth="1" opacity="0.45" />

        <g fill="var(--world-deep)" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="2" opacity="0.72">
          <text x="122" y="324">A</text>
          <text x="216" y="324">B</text>
          <text x="312" y="324">C</text>
        </g>
      </g>

      <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55">
        <path d="M 384 40 v 18 M 375 49 h 18" />
      </g>
    </svg>
  );
}

export function ChroniclePage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heroGrid}>
          <div className={styles.heroText}>
            <p className="eyebrow">WORLD 04 · CHRONICLE / 文明编年</p>
            <h1 id="page-title" className={styles.heroTitle}>
              时间不止是刻度，是文明彼此照亮的方式。
            </h1>
            <p className={styles.heroLede}>
              CHRONICLE 将用可核验的来源串联时期、文明、事件与人物，并保留它们的出处与关联。当前只建立路由与编辑式壳层：没有历史内容数据时，不编造年代、人物或故事。
            </p>
            <div className={styles.heroActions}>
              <Link to="/" className="btn btn--ghost">
                回到地球画布
              </Link>
              <Link to="/sources" className="btn btn--ghost">
                查看数据与来源
              </Link>
            </div>
          </div>

          <div className={styles.artPanel}>
            <TemporalStudy />
            <div className={styles.artCaption}>
              <span>FIG. 04 / Temporal Workbench</span>
              <span>壳层视觉研究 · 无真实年代数据</span>
            </div>
          </div>
        </header>

        <section aria-labelledby="chronicle-work-title">
          <div className={styles.sectionHead}>
            <h2 id="chronicle-work-title">编年工作的三个支点</h2>
            <span>Waiting for Task 7.1 – 7.6</span>
          </div>

          <div className={styles.grid3}>
            <article className={styles.plainCard}>
              <span className={styles.indexLabel}>01 / PERIODS</span>
              <StatusChip tone="pending">待接入</StatusChip>
              <h3 style={{ marginTop: 14 }}>文明与时期</h3>
              <p>现代区域与历史区域严格区分，时期与文明以来源记录为边界，不把推测写成事实。</p>
            </article>

            <article className={styles.plainCard}>
              <span className={styles.indexLabel}>02 / ENTITIES</span>
              <StatusChip tone="pending">待接入</StatusChip>
              <h3 style={{ marginTop: 14 }}>事件与人物</h3>
              <p>事件详情与人物页只展示可核验的条目，并明确标注材料年代、历史记录与 Demo 的差异。</p>
            </article>

            <article className={styles.plainCard}>
              <span className={styles.indexLabel}>03 / EVIDENCE</span>
              <StatusChip tone="pending">待接入</StatusChip>
              <h3 style={{ marginTop: 14 }}>关联与证据</h3>
              <p>编年不是孤立时间线：每个关联都回答「依据是什么、来自哪里、何时被记录」。</p>
            </article>
          </div>
        </section>

        <section style={{ marginTop: 'clamp(28px, 4vw, 44px)' }} aria-label="CHRONICLE 当前空态">
          <EmptyStatePanel
            index="04"
            statusTone="pending"
            statusLabel="历史内容待接入"
            title="尚无编年内容，时间线暂时保持留白"
            actions={
              <>
                <Link to="/" className="btn btn--primary">
                  回到地球画布
                </Link>
                <Link to="/about" className="btn btn--ghost">
                  了解当前壳层
                </Link>
              </>
            }
            note="历史内容将在 Task 7.1–7.6 基于可核验来源导入，当前不展示虚构条目。"
          >
            <p>
              CHRONICLE 的 P0 路由壳（编年入口、事件、人物与文明详情）已经注册。后续接入后，这里将出现可筛选的时间尺度、文明谱系与可追溯的来源注记；在数据进入之前，留白本身就是对内容诚实的一部分。
            </p>
          </EmptyStatePanel>
        </section>

        <PageFooter />
      </div>
    </div>
  );
}
