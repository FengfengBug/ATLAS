import { Link } from 'react-router';
import { useWebGLSupport } from '../../shared/hooks/useWebGLSupport';
import { StatusChip } from '../../shared/components/StatusChip';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClockIcon,
  LayersIcon,
  SourceIcon,
} from '../../shared/components/Icons';
import { GlobePreview } from './GlobePreview';
import styles from './AtlasHomePage.module.css';

export function AtlasHomePage() {
  const webglSupported = useWebGLSupport();

  const renderingStatus = webglSupported
    ? 'WebGL 可用 · 当前仍为静态几何预览'
    : 'WebGL 不可用 · 已按静态降级路径呈现';

  return (
    <div className={styles.stage}>
      <span className={styles.cornerMark} aria-hidden="true">
        N 00°00′ / E 00°00′ · SHELL 0.1
      </span>

      <div className={styles.stageInner}>
        <section className={styles.hero} aria-labelledby="atlas-home-title">
          <p className="eyebrow eyebrow--dark">ATLAS · A LIVING ATLAS OF EARTH &amp; CULTURE</p>
          <h1 id="atlas-home-title" className={styles.title}>
            在时空之间，
            <br />
            <span className={styles.titleAccent}>读懂地球。</span>
          </h1>
          <p className={styles.lede}>
            ATLAS 把地球的自然图层、城市漫游、真实与虚拟展馆、文明编年放进同一张可检索、可追溯的图集。根路径就是地球画布本身——不设营销首页，也不拿虚构内容填满第一屏。
          </p>

          <div className={styles.actions}>
            <Link to="/roam" className="btn btn--accent">
              进入城市探索
              <ArrowRightIcon size={16} />
            </Link>
            <Link to="/about" className="btn btn--ghostDark">
              了解当前壳层
            </Link>
          </div>

          <dl className={styles.facts}>
            <div>
              <dt>Shell / 阶段</dt>
              <dd>Web 应用壳层预览 · 0.1</dd>
            </div>
            <div>
              <dt>Data / 数据</dt>
              <dd>尚未接入 · 不渲染虚构数据</dd>
            </div>
            <div>
              <dt>Renderer / 渲染</dt>
              <dd data-testid="webgl-status">{renderingStatus}</dd>
            </div>
          </dl>
        </section>

        <div className={styles.globeColumn}>
          <GlobePreview />
          <div className={styles.globeCaption}>
            <span>FIG. 01 / Geometry Study</span>
            <span>非实时地图 · 仅静态球体几何预览</span>
          </div>
        </div>
      </div>

      <div className={styles.dockWrap}>
        <div className={`${styles.dock} glassSurface`} role="group" aria-label="场景控制壳层预览">
          <div className={styles.dockItem} aria-label="图层：待接入">
            <LayersIcon size={17} />
            <span>图层</span>
            <StatusChip tone="pending">待接入</StatusChip>
          </div>
          <span className={styles.dockDivider} aria-hidden="true" />
          <div className={styles.dockItem} aria-label="时间轴：待接入">
            <ClockIcon size={17} />
            <span>时间轴</span>
            <StatusChip tone="pending">待接入</StatusChip>
          </div>
          <span className={styles.dockDivider} aria-hidden="true" />
          <Link to="/sources" className={styles.dockLink}>
            <SourceIcon size={17} />
            <span>图例与来源</span>
            <ArrowUpRightIcon size={14} />
          </Link>
        </div>
        <p className={styles.dockNote}>Scene dock preview · 场景控件尚未连接实时图层</p>
      </div>
    </div>
  );
}
