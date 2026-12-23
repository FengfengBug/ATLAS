import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { detectWebGL2Support } from '../../shared/hooks/useWebGLSupport';
import { GlobePreview } from './GlobePreview';
import {
  formatGlobeCoordinate,
  GLOBE_DEFAULT_VIEW,
  GLOBE_PIXEL_RATIO_CAPS,
  GLOBE_VIEWS,
  GLOBE_ZOOM_STEP,
  prefersReducedMotion,
  readGlobeCameraAttributes,
  readGlobeQualitySignals,
  resolveGlobePixelRatio,
  resolveGlobeQuality,
} from './globeQuality';
import type {
  AtlasGlobeApi,
  GlobeCamera,
  GlobeFailureReason,
  GlobePhase,
  GlobeQuality,
  GlobeView,
} from './atlasGlobeTypes';
import styles from './AtlasGlobe.module.css';

const LazyGlobeCanvas = lazy(() => import('./AtlasGlobeCanvas'));

const FALLBACK_COPY: Record<GlobeFailureReason, string> = {
  'no-webgl2': 'WebGL 2 不可用 · 已切换为静态几何预览',
  'load-error': '三维地球模块加载失败 · 已切换为静态几何预览',
  'init-error': '三维地球初始化失败 · 已切换为静态几何预览',
  'style-error': '三维地球底图初始化失败 · 已切换为静态几何预览',
  'context-lost': 'WebGL 上下文丢失 · 已切换为静态几何预览',
};

class GlobeCanvasBoundary extends Component<
  { children: ReactNode; onError: (reason: GlobeFailureReason) => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError('load-error');
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface AtlasGlobeProps {
  /** 三维地球占用 WebGL 上下文（加载或 live）时为 true，降级为静态预览时为 false。 */
  onActiveChange?: (active: boolean) => void;
}

export function AtlasGlobe({ onActiveChange }: AtlasGlobeProps) {
  const [webgl2Supported] = useState(() => detectWebGL2Support());
  const [phase, setPhase] = useState<GlobePhase>(() => (webgl2Supported ? 'loading' : 'fallback'));
  const [reason, setReason] = useState<GlobeFailureReason | undefined>(() =>
    webgl2Supported ? undefined : 'no-webgl2',
  );
  const [retryKey, setRetryKey] = useState(0);
  const [quality, setQuality] = useState<GlobeQuality>(() =>
    resolveGlobeQuality(readGlobeQualitySignals()),
  );
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());
  const [graticuleVisible, setGraticuleVisible] = useState(true);
  const [activeViewId, setActiveViewId] = useState<string | null>(GLOBE_DEFAULT_VIEW.id);
  const [pixelRatio, setPixelRatio] = useState<number>(() =>
    resolveGlobePixelRatio(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, quality),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const apiRef = useRef<AtlasGlobeApi | null>(null);
  const graticuleRef = useRef(graticuleVisible);
  const initialReadout = `${formatGlobeCoordinate(GLOBE_DEFAULT_VIEW.center)} · Z ${GLOBE_DEFAULT_VIEW.zoom.toFixed(2)}`;

  useEffect(() => {
    graticuleRef.current = graticuleVisible;
  }, [graticuleVisible]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    onActiveChange?.(phase !== 'fallback');
    return () => {
      onActiveChange?.(false);
    };
  }, [phase, onActiveChange]);

  const handleCamera = useCallback((camera: GlobeCamera) => {
    const attributes = readGlobeCameraAttributes(camera);
    const root = rootRef.current;
    if (root) {
      root.dataset.globeCenter = attributes.center;
      root.dataset.globeZoom = attributes.zoom;
    }
    if (readoutRef.current) {
      readoutRef.current.textContent = attributes.readout;
    }
  }, []);

  const handleReady = useCallback((api: AtlasGlobeApi, ratio: number) => {
    apiRef.current = api;
    api.setGraticuleVisible(graticuleRef.current);
    setPixelRatio(ratio);
    setReason(undefined);
    setPhase('live');
  }, []);

  const handleError = useCallback((failure: GlobeFailureReason) => {
    apiRef.current = null;
    setReason(failure);
    setPhase('fallback');
  }, []);

  const handleQualityChange = useCallback((next: GlobeQuality) => {
    setQuality(next);
    setPixelRatio(resolveGlobePixelRatio(window.devicePixelRatio || 1, next));
  }, []);

  const handleSelectView = (view: GlobeView) => {
    setActiveViewId(view.id);
    apiRef.current?.setView(view, true);
  };

  const handleZoom = (delta: number) => {
    setActiveViewId(null);
    apiRef.current?.zoomBy(delta, true);
  };

  const handleReset = () => {
    setActiveViewId(GLOBE_DEFAULT_VIEW.id);
    apiRef.current?.setView(GLOBE_DEFAULT_VIEW, true);
  };

  const handleToggleGraticule = () => {
    setGraticuleVisible((current) => {
      const next = !current;
      apiRef.current?.setGraticuleVisible(next);
      return next;
    });
  };

  const handleRetry = () => {
    apiRef.current = null;
    const supported = detectWebGL2Support();
    if (!supported) {
      setReason('no-webgl2');
      setPhase('fallback');
      return;
    }
    const nextQuality = resolveGlobeQuality(readGlobeQualitySignals());
    setQuality(nextQuality);
    setPixelRatio(resolveGlobePixelRatio(window.devicePixelRatio || 1, nextQuality));
    setActiveViewId(GLOBE_DEFAULT_VIEW.id);
    setReason(undefined);
    setRetryKey((key) => key + 1);
    setPhase('loading');
  };

  const live = phase === 'live';
  const statusText = live
    ? 'MapLibre GL 6.23 · Natural Earth 1:110m · 非实时事件数据'
    : phase === 'loading'
      ? '正在加载三维地球原型…'
      : FALLBACK_COPY[reason ?? 'init-error'];

  return (
    <div
      ref={rootRef}
      className={styles.globe}
      data-testid="globe-preview"
      data-atlas-globe="true"
      data-globe-phase={phase}
      data-globe-mode={live ? 'live' : phase === 'loading' ? 'loading' : 'fallback'}
      data-globe-reason={phase === 'fallback' ? reason : undefined}
      data-globe-quality={quality}
      data-globe-pixel-ratio={pixelRatio}
      data-globe-motion={reducedMotion ? 'reduced' : 'full'}
      data-globe-graticule={graticuleVisible ? 'on' : 'off'}
      data-globe-view={activeViewId ?? 'custom'}
      data-globe-pr-cap={GLOBE_PIXEL_RATIO_CAPS[quality]}
    >
      <div
        className={styles.viewport}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest('[data-globe-canvas-host]')) {
            setActiveViewId(null);
          }
        }}
        onKeyDown={(event) => {
          const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_'];
          if (
            keys.includes(event.key) &&
            (event.target as HTMLElement).closest('[data-globe-canvas-host]')
          ) {
            setActiveViewId(null);
          }
        }}
      >
        {!live && <GlobePreview className={styles.staticPreview} />}
        {webgl2Supported && phase !== 'fallback' && (
          <GlobeCanvasBoundary onError={handleError}>
            <Suspense fallback={null}>
              <LazyGlobeCanvas
                key={retryKey}
                quality={quality}
                reducedMotion={reducedMotion}
                graticuleVisible={graticuleVisible}
                onReady={handleReady}
                onError={handleError}
                onCamera={handleCamera}
                onQualityChange={handleQualityChange}
              />
            </Suspense>
          </GlobeCanvasBoundary>
        )}
        <span className={styles.globeLight} aria-hidden="true" />
        <span className={styles.globeFrame} aria-hidden="true" />
        <div className={styles.cornerCaption} aria-hidden="true">
          <strong>FIG. 01</strong>
          <span>{live ? 'MapLibre globe' : 'Geometry study'}</span>
        </div>
        <span ref={readoutRef} className={styles.readout} data-testid="globe-readout">
          {initialReadout}
        </span>
        {phase === 'loading' && (
          <span className={styles.loadingBadge} data-testid="globe-loading">
            加载三维地球…
          </span>
        )}
      </div>

      <div
        className={styles.controls}
        data-globe-controls="true"
        role="group"
        aria-label="ATLAS 三维地球交互控制"
      >
        <div className={styles.viewRow} role="group" aria-label="地球镜头视角预设">
          {GLOBE_VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              className={styles.viewButton}
              aria-pressed={activeViewId === view.id}
              aria-label={`切换到${view.label}视角`}
              disabled={!live}
              onClick={() => handleSelectView(view)}
            >
              {view.label}
            </button>
          ))}
        </div>
        <div className={styles.actionRow}>
          <button
            type="button"
            className={styles.actionButton}
            aria-label="缩小地球"
            disabled={!live}
            onClick={() => handleZoom(-GLOBE_ZOOM_STEP)}
          >
            −
          </button>
          <button
            type="button"
            className={styles.actionButton}
            aria-label="放大地球"
            disabled={!live}
            onClick={() => handleZoom(GLOBE_ZOOM_STEP)}
          >
            +
          </button>
          <button
            type="button"
            className={styles.actionButton}
            aria-label="重置地球视角"
            disabled={!live}
            onClick={handleReset}
          >
            重置
          </button>
          <button
            type="button"
            className={styles.actionButton}
            aria-label="切换经纬网"
            aria-pressed={graticuleVisible}
            disabled={!live}
            onClick={handleToggleGraticule}
          >
            经纬网
          </button>
          {phase === 'fallback' && (
            <button
              type="button"
              className={[styles.actionButton, styles.retryButton].filter(Boolean).join(' ')}
              onClick={handleRetry}
            >
              重试三维地球
            </button>
          )}
        </div>
      </div>

      <p className={styles.statusLine} data-testid="globe-status" role="status" aria-live="polite">
        {statusText}
      </p>
      <p className={styles.credit}>
        底图：Natural Earth 1:110m（Public Domain） · 渲染：MapLibre GL JS 6.23 · 不含实时事件数据
      </p>
    </div>
  );
}