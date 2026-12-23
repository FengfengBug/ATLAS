import type { GlobeCamera, GlobeQuality, GlobeQualitySignals, GlobeView } from './atlasGlobeTypes';

export const GLOBE_MIN_ZOOM = 0.7;
export const GLOBE_MAX_ZOOM = 4.4;
export const GLOBE_ZOOM_STEP = 0.55;

export const GLOBE_VIEWS: readonly GlobeView[] = [
  {
    id: 'asia',
    label: '亚洲',
    center: [104, 24],
    zoom: 1.35,
    description: '东亚、南亚与东南亚视角',
  },
  {
    id: 'europe-africa',
    label: '欧洲与非洲',
    center: [20, 12],
    zoom: 1.35,
    description: '欧洲、地中海与非洲视角',
  },
  {
    id: 'americas',
    label: '美洲',
    center: [-82, 8],
    zoom: 1.35,
    description: '北美与南美视角',
  },
  {
    id: 'global',
    label: '全球',
    center: [12, 14],
    zoom: 0.95,
    description: '整球概览视角',
  },
];

export const GLOBE_DEFAULT_VIEW = GLOBE_VIEWS[0];

export const GLOBE_PIXEL_RATIO_CAPS: Record<GlobeQuality, number> = {
  high: 2,
  balanced: 1.5,
  lite: 1.25,
};

export const GLOBE_FRAME_BUDGET_MS = 28;
export const GLOBE_FRAME_SAMPLE_SIZE = 16;

/**
 * 自动画质档位：先看设备信号，再看输入与视口。
 * 低端/省流/窄屏落到 lite，平板或中端设备落到 balanced，其余 high。
 */
export function resolveGlobeQuality(signals: GlobeQualitySignals): GlobeQuality {
  const width = signals.viewportWidth ?? 1440;
  if (
    signals.saveData ||
    (signals.deviceMemory !== undefined && signals.deviceMemory <= 2) ||
    (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency <= 2) ||
    width < 600
  ) {
    return 'lite';
  }
  if (
    signals.coarsePointer ||
    (signals.deviceMemory !== undefined && signals.deviceMemory <= 4) ||
    (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency <= 4) ||
    width < 1024
  ) {
    return 'balanced';
  }
  return 'high';
}

export function resolveGlobePixelRatio(dpr: number, quality: GlobeQuality): number {
  const safeDpr = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  const capped = Math.min(safeDpr, GLOBE_PIXEL_RATIO_CAPS[quality]);
  return Number(Math.max(1, capped).toFixed(2));
}

export function degradeGlobeQuality(quality: GlobeQuality): GlobeQuality {
  if (quality === 'high') return 'balanced';
  if (quality === 'balanced') return 'lite';
  return 'lite';
}

export function isGlobeFrameBudgetExceeded(
  frameDurations: readonly number[],
  thresholdMs: number = GLOBE_FRAME_BUDGET_MS,
): boolean {
  if (frameDurations.length < GLOBE_FRAME_SAMPLE_SIZE) return false;
  const total = frameDurations.reduce((sum, duration) => sum + duration, 0);
  return total / frameDurations.length > thresholdMs;
}

export function clampGlobeZoom(zoom: number): number {
  return Math.min(GLOBE_MAX_ZOOM, Math.max(GLOBE_MIN_ZOOM, zoom));
}

export function formatGlobeCoordinate([longitude, latitude]: [number, number]): string {
  const lng = Number.isFinite(longitude) ? longitude : 0;
  const lat = Number.isFinite(latitude) ? latitude : 0;
  const lngHemisphere = lng < 0 ? 'W' : 'E';
  const latHemisphere = lat < 0 ? 'S' : 'N';
  return `${Math.abs(lng).toFixed(2)}°${lngHemisphere} · ${Math.abs(lat).toFixed(2)}°${latHemisphere}`;
}

export function readGlobeCameraAttributes(camera: GlobeCamera): {
  center: string;
  zoom: string;
  readout: string;
} {
  const center = `${camera.center[0].toFixed(2)},${camera.center[1].toFixed(2)}`;
  const zoom = camera.zoom.toFixed(2);
  return {
    center,
    zoom,
    readout: `${formatGlobeCoordinate(camera.center)} · Z ${zoom}`,
  };
}

export function readGlobeQualitySignals(): GlobeQualitySignals {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return {};
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    saveData: Boolean(nav.connection?.saveData),
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    coarsePointer:
      typeof window.matchMedia === 'function' ? window.matchMedia('(pointer: coarse)').matches : false,
    viewportWidth: window.innerWidth,
  };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}