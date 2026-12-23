import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './AtlasGlobe.module.css';
import type { FeatureCollection } from 'geojson';
import landData from '../../assets/atlas/natural-earth-land-110m.json';
import {
  clampGlobeZoom,
  degradeGlobeQuality,
  GLOBE_DEFAULT_VIEW,
  GLOBE_FRAME_SAMPLE_SIZE,
  GLOBE_MAX_ZOOM,
  GLOBE_MIN_ZOOM,
  isGlobeFrameBudgetExceeded,
  resolveGlobePixelRatio,
} from './globeQuality';
import { buildAtlasGlobeStyle, GLOBE_GRATICULE_LAYER_IDS, readGlobePalette } from './globeStyle';
import type {
  AtlasGlobeApi,
  GlobeCamera,
  GlobeFailureReason,
  GlobeQuality,
} from './atlasGlobeTypes';

export interface AtlasGlobeCanvasProps {
  quality: GlobeQuality;
  reducedMotion: boolean;
  graticuleVisible: boolean;
  onReady: (api: AtlasGlobeApi, pixelRatio: number) => void;
  onError: (reason: GlobeFailureReason) => void;
  onCamera: (camera: GlobeCamera) => void;
  onQualityChange: (quality: GlobeQuality) => void;
}

const LAND = landData as unknown as FeatureCollection;
const QUALITY_FRAME_WINDOW_MS = 240;

// MapLibre 6 resolves its worker relative to the JS module URL by default;
// Vite emits a hashed chunk, so bind the worker asset explicitly.
setWorkerUrl(workerUrl);

export default function AtlasGlobeCanvas(props: AtlasGlobeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);

  useEffect(() => {
    propsRef.current = props;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const palette = readGlobePalette();
    if (!palette) {
      propsRef.current.onError('style-error');
      return undefined;
    }

    const initialQuality = propsRef.current.quality;
    const initialPixelRatio = resolveGlobePixelRatio(window.devicePixelRatio || 1, initialQuality);
    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container,
        style: buildAtlasGlobeStyle(palette, LAND),
        center: GLOBE_DEFAULT_VIEW.center,
        zoom: GLOBE_DEFAULT_VIEW.zoom,
        minZoom: GLOBE_MIN_ZOOM,
        maxZoom: GLOBE_MAX_ZOOM,
        bearing: 0,
        pitch: 0,
        minPitch: 0,
        maxPitch: 0,
        pixelRatio: initialPixelRatio,
        fadeDuration: propsRef.current.reducedMotion ? 0 : 140,
        interactive: true,
        scrollZoom: false,
        boxZoom: false,
        dragRotate: false,
        touchPitch: false,
        doubleClickZoom: true,
        keyboard: true,
        touchZoomRotate: true,
        renderWorldCopies: true,
        maplibreLogo: false,
        attributionControl: false,
        maxTileCacheSize: initialQuality === 'lite' ? 4 : 12,
        canvasContextAttributes: {
          antialias: initialQuality !== 'lite',
          powerPreference: initialQuality === 'lite' ? 'low-power' : 'high-performance',
          preserveDrawingBuffer: false,
        },
      });
    } catch {
      propsRef.current.onError('init-error');
      return undefined;
    }

    const canvas = map.getCanvas();
    canvas.setAttribute('role', 'region');
    canvas.setAttribute('aria-label', 'ATLAS 三维地球交互原型：拖动旋转地球，使用下方按钮缩放或切换镜头视角；不显示真实事件数据。');
    canvas.dataset.globeCanvas = 'true';

    let disposed = false;
    let ready = false;
    let failureReported = false;
    let currentQuality = initialQuality;
    let lastRenderAt = 0;
    let lastCameraAt = 0;
    const frameSamples: number[] = [];

    const fail = (reason: GlobeFailureReason) => {
      if (disposed || failureReported) return;
      failureReported = true;
      propsRef.current.onError(reason);
    };

    const emitCamera = () => {
      if (disposed) return;
      const center = map.getCenter();
      propsRef.current.onCamera({ center: [center.lng, center.lat], zoom: map.getZoom() });
    };

    const setGraticuleVisible = (visible: boolean) => {
      if (!map.isStyleLoaded()) return;
      for (const layerId of GLOBE_GRATICULE_LAYER_IDS) {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
        }
      }
    };

    const api: AtlasGlobeApi = {
      setView: (view, animate) => {
        const reduced = propsRef.current.reducedMotion;
        map.easeTo({
          center: view.center,
          zoom: clampGlobeZoom(view.zoom),
          bearing: 0,
          pitch: 0,
          duration: animate && !reduced ? 680 : 0,
        });
      },
      zoomBy: (delta, animate) => {
        const reduced = propsRef.current.reducedMotion;
        const center = map.getCenter();
        map.easeTo({
          center: [center.lng, center.lat],
          zoom: clampGlobeZoom(map.getZoom() + delta),
          duration: animate && !reduced ? 260 : 0,
        });
      },
      setGraticuleVisible,
      getCamera: () => {
        const center = map.getCenter();
        return { center: [center.lng, center.lat], zoom: map.getZoom() };
      },
    };

    const handleMove = () => {
      const now = performance.now();
      if (now - lastCameraAt >= 80) {
        lastCameraAt = now;
        emitCamera();
      }
    };

    const handleRender = () => {
      if (disposed) return;
      const now = performance.now();
      if (lastRenderAt > 0 && now - lastRenderAt < QUALITY_FRAME_WINDOW_MS) {
        frameSamples.push(now - lastRenderAt);
        if (frameSamples.length >= GLOBE_FRAME_SAMPLE_SIZE) {
          const exceeded = isGlobeFrameBudgetExceeded(frameSamples);
          frameSamples.length = 0;
          if (exceeded && currentQuality !== 'lite' && !document.hidden) {
            currentQuality = degradeGlobeQuality(currentQuality);
            map.setPixelRatio(resolveGlobePixelRatio(window.devicePixelRatio || 1, currentQuality));
            propsRef.current.onQualityChange(currentQuality);
          }
        }
      }
      lastRenderAt = now;
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      map.stop();
      fail('context-lost');
    };

    const handleVisibility = () => {
      if (document.hidden) {
        map.stop();
        container.dataset.globePaused = 'true';
      } else {
        delete container.dataset.globePaused;
        map.triggerRepaint();
      }
    };

    const visibilityObserver =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              if (!entry.isIntersecting) {
                map.stop();
                container.dataset.globePaused = 'true';
              } else {
                delete container.dataset.globePaused;
                map.triggerRepaint();
              }
            },
            { threshold: 0.01 },
          )
        : null;

    map.on('move', handleMove);
    map.on('moveend', emitCamera);
    map.on('render', handleRender);
    map.on('error', () => {
      if (!ready) fail('style-error');
    });
    map.on('load', () => {
      if (disposed) return;
      map.resize();
      setGraticuleVisible(propsRef.current.graticuleVisible);
      ready = true;
      propsRef.current.onReady(api, initialPixelRatio);
      emitCamera();
    });

    canvas.addEventListener('webglcontextlost', handleContextLost);
    document.addEventListener('visibilitychange', handleVisibility);
    visibilityObserver?.observe(container);

    return () => {
      disposed = true;
      visibilityObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      map.off('move', handleMove);
      map.off('moveend', emitCamera);
      map.off('render', handleRender);
      map.remove();
      delete container.dataset.globePaused;
    };
  }, []);

  return <div ref={containerRef} className={styles.canvasHost} data-globe-canvas-host="true" />;
}