import { Link } from 'react-router';
import { EmptyStatePanel } from '../../shared/components/EmptyStatePanel';
import { PageFooter } from '../../shared/components/PageFooter';
import { StatusChip } from '../../shared/components/StatusChip';
import styles from '../../shared/styles/editorial.module.css';

function CityGridStudy() {
  return (
    <svg
      className={styles.artSvg}
      viewBox="0 0 420 340"
      role="img"
      aria-label="城市街网壳层视觉研究：抽象街道、河流与等高线，不代表任何真实城市"
    >
      <defs>
        <pattern id="roam-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.8" />
        </pattern>
        <clipPath id="roam-clip">
          <rect x="10" y="10" width="400" height="320" rx="12" />
        </clipPath>
      </defs>

      <g clipPath="url(#roam-clip)">
        <rect x="10" y="10" width="400" height="320" fill="url(#roam-grid)" />

        {/* River */}
        <path
          d="M -10 262 C 86 214 136 266 212 208 C 286 152 340 176 438 102"
          fill="none"
          stroke="var(--world-accent)"
          strokeOpacity="0.42"
          strokeWidth="34"
          strokeLinecap="round"
        />
        <path
          d="M -10 262 C 86 214 136 266 212 208 C 286 152 340 176 438 102"
          fill="none"
          stroke="var(--paper-50)"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeDasharray="3 9"
        />

        {/* Street blocks */}
        <g transform="rotate(-9 210 170)" fill="rgba(251,249,244,0.58)" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.56">
          <rect x="48" y="70" width="74" height="52" rx="3" />
          <rect x="138" y="64" width="104" height="52" rx="3" />
          <rect x="258" y="74" width="98" height="44" rx="3" />
          <rect x="64" y="146" width="58" height="64" rx="3" />
          <rect x="140" y="146" width="94" height="64" rx="3" />
          <rect x="248" y="136" width="74" height="44" rx="3" />
          <rect x="336" y="132" width="52" height="78" rx="3" />
          <rect x="92" y="228" width="74" height="48" rx="3" />
          <rect x="182" y="228" width="112" height="42" rx="3" />
        </g>

        {/* Contour lines */}
        <g fill="none" stroke="var(--mineral-500)" strokeOpacity="0.38" strokeWidth="1">
          <ellipse cx="352" cy="284" rx="108" ry="62" />
          <ellipse cx="352" cy="284" rx="78" ry="44" />
          <ellipse cx="352" cy="284" rx="48" ry="27" />
        </g>

        {/* Study route */}
        <path
          d="M 74 94 C 126 152 188 128 238 186 C 272 226 318 214 350 176"
          fill="none"
          stroke="var(--ochre-600)"
          strokeWidth="2"
          strokeDasharray="6 7"
          strokeLinecap="round"
        />
        <g fill="var(--paper-25)" stroke="var(--ochre-600)" strokeWidth="1.6">
          <circle cx="74" cy="94" r="5" />
          <circle cx="238" cy="186" r="5" />
          <circle cx="350" cy="176" r="5" />
        </g>
      </g>

      <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6">
        <path d="M 390 42 v 20 M 380 52 h 20" />
        <circle cx="390" cy="52" r="3" />
      </g>
    </svg>
  );
}

export function RoamPage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heroGrid}>
          <div className={styles.heroText}>
            <p className="eyebrow">WORLD 02 · ROAM / 城市探索</p>
            <h1 id="page-title" className={styles.heroTitle}>
              城市，是可以被阅读的尺度。
            </h1>
            <p className={styles.heroLede}>
              ROAM 会把城市拆成可核验的地点、可绘制的路线与可公开的笔记。当前只建立入口壳层：没有城市数据时，这里明确保持空态，而不是先画一座虚构的城市。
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
            <CityGridStudy />
            <div className={styles.artCaption}>
              <span>FIG. 02 / City Grid Study</span>
              <span>壳层视觉研究 · 非真实城市</span>
            </div>
          </div>
        </header>

        <section aria-labelledby="roam-layers-title">
          <div className={styles.sectionHead}>
            <h2 id="roam-layers-title">城市工作的三个层次</h2>
            <span>Waiting for Task 5.1 – 5.4</span>
          </div>

          <div className={styles.grid3}>
            <article className={styles.plainCard}>
              <span className={styles.indexLabel}>01 / DIRECTORY</span>
              <StatusChip tone="pending">待接入</StatusChip>
              <h3 style={{ marginTop: 14 }}>城市与地点目录</h3>
              <p>按区域浏览城市，查看经核验的地点、分类与来源记录。检索与筛选将在真实城市数据接入后开放。</p>
            </article>

            <article className={styles.plainCard}>
              <span className={styles.indexLabel}>02 / MAP CANVAS</span>
              <StatusChip tone="pending">待接入</StatusChip>
              <h3 style={{ marginTop: 14 }}>城市地图与场景</h3>
              <p>地图画布、图层切换与空间定位。渲染能力不可用时，会降级到列表与非 WebGL 呈现，而不是留下白屏。</p>
            </article>

            <article className={styles.plainCard}>
              <span className={styles.indexLabel}>03 / ROUTES &amp; NOTES</span>
              <StatusChip tone="pending">待接入</StatusChip>
              <h3 style={{ marginTop: 14 }}>路线与城市笔记</h3>
              <p>绘制路线、收藏地点、写下公开或私密笔记。登录、权限与内容审核边界尚未接入，因此暂不提供创建入口。</p>
            </article>
          </div>
        </section>

        <section style={{ marginTop: 'clamp(28px, 4vw, 44px)' }} aria-label="ROAM 当前空态">
          <EmptyStatePanel
            index="02"
            statusTone="pending"
            statusLabel="城市数据待接入"
            title="尚无城市数据，因此这里没有可浏览的城市"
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
            note="空态是刻意保留的：Task 5.1–5.4 接入真实来源前，不渲染虚构城市、地点或路线。"
          >
            <p>
              ROAM 的 10 条 P0 路由壳（城市入口、城市画布、地点、路线、笔记及其编辑页）已经注册，但本阶段不包含业务数据、认证或地图渲染。后续接入后，这里会以城市卡片、地点列表和可核验来源替代空态。
            </p>
          </EmptyStatePanel>
        </section>

        <PageFooter />
      </div>
    </div>
  );
}
