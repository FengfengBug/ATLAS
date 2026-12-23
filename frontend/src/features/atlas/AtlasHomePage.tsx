import { useState } from 'react';
import { useWebGL2Support } from '../../shared/hooks/useWebGLSupport';
import { LightField } from '../../shared/components/LightField';
import { SceneDock, SceneDockDivider, SceneDockItem, SceneDockLink } from '../../shared/components/SceneDock';
import { StatusChip } from '../../shared/components/StatusChip';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClockIcon,
  LayersIcon,
  SourceIcon,
} from '../../shared/components/Icons';
import { AtlasGlobe } from './AtlasGlobe';
import styles from './AtlasHomePage.module.css';
import { ButtonLink } from '../../shared/components/Button';

export function AtlasHomePage() {
  const webgl2Supported = useWebGL2Support();
  // 首帧即让光场让位：WebGL 2 可用时三维地球会立刻进入加载并占用唯一 WebGL 上下文。
  const [globeActive, setGlobeActive] = useState(webgl2Supported);

  const renderingStatus = webgl2Supported
    ? 'WebGL 2 可用 · MapLibre 三维地球原型'
    : 'WebGL 2 不可用 · 已按静态降级路径呈现';

  return (
    <div className={styles.stage} data-parallax-scene="orbit">
      <LightField suspended={globeActive} />
      <span className={styles.cornerMark} aria-hidden="true">
        N 00°00′ / E 00°00′ · SHELL 0.1
      </span>

      <div className={styles.stageInner}>
        <section className={styles.hero} aria-labelledby="atlas-home-title">
          <p className="eyebrow eyebrow--dark" data-reveal>
            ATLAS · A LIVING ATLAS OF EARTH &amp; CULTURE
          </p>
          <h1 id="atlas-home-title" className={styles.title} data-reveal data-reveal-order="1">
            在时空之间，
            <br />
            <span className={styles.titleAccent}>读懂地球。</span>
          </h1>
          <p className={styles.lede} data-reveal data-reveal-order="2">
            ATLAS 把地球的自然图层、城市漫游、真实与虚拟展馆、文明编年放进同一张可检索、可追溯的图集。根路径就是地球画布本身——不设营销首页，也不拿虚构内容填满第一屏。
          </p>

          <div className={styles.actions} data-reveal data-reveal-order="3">
            <ButtonLink to="/roam" variant="accent">
              进入城市探索
              <ArrowRightIcon size={16} />
            </ButtonLink>
            <ButtonLink to="/about" variant="ghostDark">
              了解当前壳层
            </ButtonLink>
          </div>

          <dl className={styles.facts} data-reveal data-reveal-order="4">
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
            <div>
              <dt>Light field / 光场</dt>
              <dd>
                {webgl2Supported
                  ? globeActive
                    ? '光场原型 · 三维地球活动时静态让位'
                    : '光场原型 · 已在地球降级后恢复'
                  : 'Shader 光场原型 · 可静态降级'}
              </dd>
            </div>
          </dl>
        </section>

        <div className={styles.globeColumn} data-reveal data-reveal-order="2">
          <div className={styles.globeParallax} data-parallax="near">
            <AtlasGlobe onActiveChange={setGlobeActive} />
          </div>
        </div>
      </div>

      <div className={styles.dockWrap} data-reveal data-reveal-order="5">
        <SceneDock label="场景控制壳层预览" tone="dark">
          <SceneDockItem icon={<LayersIcon size={17} />} label="图层" ariaLabel="图层：待接入">
            <StatusChip tone="pending" onDark>待接入</StatusChip>
          </SceneDockItem>
          <SceneDockDivider />
          <SceneDockItem icon={<ClockIcon size={17} />} label="时间轴" ariaLabel="时间轴：待接入">
            <StatusChip tone="pending" onDark>待接入</StatusChip>
          </SceneDockItem>
          <SceneDockDivider />
          <SceneDockLink
            to="/sources"
            icon={<SourceIcon size={17} />}
            trailing={<ArrowUpRightIcon size={14} />}
          >
            图例与来源
          </SceneDockLink>
        </SceneDock>
        <p className={styles.dockNote}>Scene dock preview · 场景控件尚未连接实时图层</p>
      </div>
    </div>
  );
}
