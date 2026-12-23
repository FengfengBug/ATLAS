import { Link } from 'react-router';
import { PageFooter } from '../../shared/components/PageFooter';
import { PageIntro } from '../../shared/components/PageIntro';
import { StatusChip } from '../../shared/components/StatusChip';
import {
  ArrowRightIcon,
  BuildingIcon,
  FilmIcon,
  MuseumIcon,
  MusicIcon,
} from '../../shared/components/Icons';
import styles from './MuseumOverviewPage.module.css';
import {
  REAL_GUIDE_PROTOTYPE_PATH,
  VIRTUAL_PROTOTYPE_PATH,
} from './prototype/museumPrototypeData';

function BuildingArt() {
  return (
    <svg className={styles.gateArt} viewBox="0 0 160 160" fill="none" aria-hidden="true" data-parallax="art">
      <path d="M14 142h132M22 142V56h116v86" stroke="currentColor" strokeWidth="1.4" />
      <path d="M80 22 26 56h108L80 22Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="M36 56v86M58 56v86M80 56v86M102 56v86M124 56v86" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path d="M62 142v-38a18 18 0 0 1 36 0v38" stroke="currentColor" strokeWidth="1.4" />
      <path d="M14 132h132M14 36h132" stroke="currentColor" strokeWidth="1" opacity="0.22" />
      <circle cx="80" cy="44" r="3" fill="currentColor" />
    </svg>
  );
}

function VirtualArt() {
  return (
    <svg className={styles.gateArt} viewBox="0 0 160 160" fill="none" aria-hidden="true" data-parallax="art">
      <g stroke="var(--text-on-dark)" strokeWidth="1.2" opacity="0.72">
        <path d="M80 20 134 50v60l-54 30-54-30V50l54-30Z" />
        <path d="M80 20v60m0 0 54-30M80 80 26 50m54 30v60" opacity="0.55" />
        <path d="M54 35 134 80M26 80l54-30M54 125l54-30M26 110l54 30" opacity="0.33" />
      </g>
      <g stroke="var(--ochre-300)" strokeWidth="1.2">
        <circle cx="80" cy="80" r="12" />
        <circle cx="80" cy="80" r="3" fill="var(--ochre-300)" stroke="none" />
        <path d="M124 30v16M116 38h16" />
      </g>
    </svg>
  );
}

function FilmArt() {
  return (
    <svg className={styles.gateArt} viewBox="0 0 160 160" fill="none" aria-hidden="true" data-parallax="art">
      <g stroke="currentColor" strokeWidth="1.3">
        <rect x="22" y="42" width="116" height="76" rx="6" transform="rotate(-7 80 80)" />
        <path d="M46 37v78M116 27v78" transform="rotate(-7 80 80)" opacity="0.55" />
        <path d="M66 68 94 76 68 92V68Z" opacity="0.8" />
      </g>
      <g fill="currentColor" opacity="0.55">
        <rect x="37" y="52" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="37" y="64" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="37" y="76" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="37" y="88" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="37" y="100" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="118" y="46" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="118" y="58" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="118" y="70" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="118" y="82" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
        <rect x="118" y="94" width="8" height="4" rx="1" transform="rotate(-7 80 80)" />
      </g>
    </svg>
  );
}

function MusicArt() {
  return (
    <svg className={styles.gateArt} viewBox="0 0 160 160" fill="none" aria-hidden="true" data-parallax="art">
      <g stroke="currentColor" strokeWidth="1.3">
        <circle cx="82" cy="80" r="58" opacity="0.62" />
        <circle cx="82" cy="80" r="46" opacity="0.45" />
        <circle cx="82" cy="80" r="34" opacity="0.45" />
        <circle cx="82" cy="80" r="22" opacity="0.6" />
        <circle cx="82" cy="80" r="12" fill="currentColor" opacity="0.82" />
        <path d="M18 80c14-38 22 38 36 0s22 38 36 0 22 38 36 0" strokeWidth="1.5" opacity="0.8" />
      </g>
      <path d="M134 28v18M125 37h18" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
    </svg>
  );
}

export function MuseumOverviewPage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <PageIntro
          eyebrow="WORLD 03 · MUSEUM / 展馆"
          title={
            <>
              进入展馆之前，
              <br />
              先分清每一种真实。
            </>
          }
          lede="真实场馆、虚拟展馆、影视名单与音乐内容有完全不同的来源和可信边界。MUSEUM 用四种清晰的入口把它们分开，不用同一种视觉语气混淆真实与再创作。"
          aside={
            <>
              <span>4 Museum Paths</span>
              <span>真实 / 虚拟 / 影视 / 音乐</span>
              <span>P0 Shell Preview</span>
            </>
          }
        />

        <section className={styles.gates} aria-label="四个展馆入口">
          <Link to="/museum/real" className={`${styles.gate} ${styles.gateReal}`} data-reveal data-reveal-order="1">
            <div className={styles.gateTop}>
              <span className={styles.gateIndex}>
                01 / REAL VENUES
              </span>
              <span className={styles.gateIcon}>
                <BuildingIcon size={21} />
              </span>
            </div>
            <BuildingArt />
            <div className={styles.gateBody}>
              <StatusChip tone="pending">数据待接入</StatusChip>
              <h2 className={styles.gateTitle}>
                真实场馆
              </h2>
              <p className={styles.gateDesc}>
                源自真实机构、可核验的场馆、展览与馆藏作品。每条记录都应能回答：在哪里、来自哪里、是否获得展示授权。
              </p>
              <div className={styles.gateMeta}>
                <span>场馆</span>
                <span>展览</span>
                <span>作品</span>
              </div>
              <span className={styles.gateAction}>
                进入真实场馆
                <ArrowRightIcon size={16} />
              </span>
            </div>
          </Link>

          <Link to="/museum/virtual" className={`${styles.gate} ${styles.gateVirtual}`} data-reveal data-reveal-order="2">
            <div className={styles.gateTop}>
              <span className={styles.gateIndex}>02 / VIRTUAL PAVILIONS</span>
              <span className={styles.gateIcon}>
                <MuseumIcon size={21} />
              </span>
            </div>
            <VirtualArt />
            <div className={styles.gateBody}>
              <StatusChip tone="curated" onDark>
                用户策展 · 虚拟展馆
              </StatusChip>
              <h2 className={styles.gateTitle}>
                虚拟展馆
              </h2>
              <p className={styles.gateDesc}>
                由用户以主题策展的线上展馆。它们不是真实博物馆的替代品，所有页面都会保留醒目的「用户策展」徽标。
              </p>
              <div className={styles.gateMeta}>
                <span>主题策展</span>
                <span>策展说明</span>
                <span>公开作品</span>
              </div>
              <span className={styles.gateAction}>
                进入虚拟展馆
                <ArrowRightIcon size={16} />
              </span>
            </div>
          </Link>

          <Link to="/museum/film" className={`${styles.gate} ${styles.gateFilm}`} data-reveal data-reveal-order="3">
            <div className={styles.gateTop}>
              <span className={styles.gateIndex}>03 / FILM &amp; TV</span>
              <span className={styles.gateIcon}>
                <FilmIcon size={21} />
              </span>
            </div>
            <FilmArt />
            <div className={styles.gateBody}>
              <StatusChip tone="pending">名单待配置</StatusChip>
              <h2 className={styles.gateTitle}>
                影视展馆
              </h2>
              <p className={styles.gateDesc}>
                只由用户维护的影视名单驱动。不抓取热榜、不自动生成片单，也不使用未授权的剧照或海报。
              </p>
              <div className={styles.gateMeta}>
                <span>用户名单</span>
                <span>作品条目</span>
              </div>
              <span className={styles.gateAction}>
                进入影视展馆
                <ArrowRightIcon size={16} />
              </span>
            </div>
          </Link>

          <Link to="/museum/music" className={`${styles.gate} ${styles.gateMusic}`} data-reveal data-reveal-order="4">
            <div className={styles.gateTop}>
              <span className={styles.gateIndex}>04 / MUSIC</span>
              <span className={styles.gateIcon}>
                <MusicIcon size={21} />
              </span>
            </div>
            <MusicArt />
            <div className={styles.gateBody}>
              <StatusChip tone="soon">Coming Soon</StatusChip>
              <h2 className={styles.gateTitle}>
                音乐展馆
              </h2>
              <p className={styles.gateDesc}>
                音乐展馆即将开放。当前只做预告与壳层说明，不提供播放器、曲库、试听或上传入口。
              </p>
              <div className={styles.gateMeta}>
                <span>预告页</span>
                <span>无播放功能</span>
              </div>
              <span className={styles.gateAction}>
                查看开放预告
                <ArrowRightIcon size={16} />
              </span>
            </div>
          </Link>
        </section>

        <div className={styles.footnote} data-reveal data-reveal-order="5">
          <p>
            <strong>当前为 MUSEUM 壳层预览：</strong>四类展馆均无业务数据，空态与徽标规则已经生效。
          </p>
          <Link to="/sources">查看真实 / 虚拟 / Demo 的区分规则 →</Link>
        </div>

        <div
          className={styles.footnote}
          data-testid="museum-prototype-links"
          data-reveal
          data-reveal-order="6"
        >
          <p>
            <strong>Task 2.8 结构原型：</strong>
            <Link to={REAL_GUIDE_PROTOTYPE_PATH}>真实展览导览（结构样张）</Link>
            {' · '}
            <Link to={VIRTUAL_PROTOTYPE_PATH}>虚拟展馆公开体验（结构样张）</Link>
            。两者均不指向真实场馆、真实用户或真实馆藏。
          </p>
        </div>

        <PageFooter />
      </div>
    </div>
  );
}
