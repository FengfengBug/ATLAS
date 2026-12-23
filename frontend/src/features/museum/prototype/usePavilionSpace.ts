import { useEffect, useState } from 'react';
import { detectWebGL2Support } from '../../../shared/hooks/useWebGLSupport';

export type PavilionSpaceBlockReason = 'mobile-gallery' | 'reduced-motion' | 'save-data' | 'webgl2';

export interface PavilionSpaceCapability {
  supported: boolean;
  reason: PavilionSpaceBlockReason | null;
  message: string;
}

const BLOCK_MESSAGES: Record<PavilionSpaceBlockReason, string> = {
  'mobile-gallery': '移动端默认保持画廊视图；空间展厅仅在 900px 以上桌面视口开放。',
  'reduced-motion': '检测到系统开启「减少动态效果」，展馆保持静态画廊视图。',
  'save-data': '检测到省流量模式，跳过 3D 空间资源，保留画廊与文字等价视图。',
  webgl2: '当前浏览器未检测到 WebGL 2，展馆保持画廊与文字等价视图，不加载 3D 资源。',
};

export type MuseumSpaceQuality = 'high' | 'balanced' | 'lite';

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

function blocked(reason: PavilionSpaceBlockReason): PavilionSpaceCapability {
  return { supported: false, reason, message: BLOCK_MESSAGES[reason] };
}

function mediaMatches(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(query).matches;
}

/**
 * 空间展厅能力判定顺序：移动端默认画廊 → reduced-motion → 省流量 → WebGL 2。
 * 未通过时不得触发 Three/R3F 动态导入。
 */
export function resolvePavilionSpaceCapability(): PavilionSpaceCapability {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return blocked('webgl2');
  }
  if (mediaMatches('(max-width: 899px)')) return blocked('mobile-gallery');
  if (mediaMatches('(prefers-reduced-motion: reduce)')) return blocked('reduced-motion');
  const navigatorWithHints = window.navigator as NavigatorWithHints;
  if (navigatorWithHints.connection?.saveData) return blocked('save-data');
  if (!detectWebGL2Support()) return blocked('webgl2');
  return { supported: true, reason: null, message: '空间展厅可用：WebGL 2 已就绪。' };
}

export function usePavilionSpaceCapability(): PavilionSpaceCapability {
  const [capability, setCapability] = useState<PavilionSpaceCapability>(() =>
    typeof window === 'undefined'
      ? { supported: false, reason: 'webgl2', message: BLOCK_MESSAGES.webgl2 }
      : resolvePavilionSpaceCapability(),
  );

  useEffect(() => {
    const update = () => setCapability(resolvePavilionSpaceCapability());
    update();

    const queries: MediaQueryList[] = [];
    if (typeof window.matchMedia === 'function') {
      queries.push(window.matchMedia('(max-width: 899px)'), window.matchMedia('(prefers-reduced-motion: reduce)'));
    }
    const onChange = () => update();
    queries.forEach((query) => query.addEventListener?.('change', onChange));
    window.addEventListener('resize', onChange);
    return () => {
      queries.forEach((query) => query.removeEventListener?.('change', onChange));
      window.removeEventListener('resize', onChange);
    };
  }, []);

  return capability;
}

export function resolveMuseumSpaceQuality(): MuseumSpaceQuality {
  if (typeof window === 'undefined') return 'balanced';
  const navigatorWithHints = window.navigator as NavigatorWithHints;
  const saveData = navigatorWithHints.connection?.saveData === true;
  const memory = navigatorWithHints.deviceMemory ?? 8;
  const cores = navigatorWithHints.hardwareConcurrency ?? 8;
  const coarse = mediaMatches('(pointer: coarse)');
  if (saveData || memory <= 2 || cores <= 2) return 'lite';
  if (coarse || memory <= 4 || cores <= 4) return 'balanced';
  return 'high';
}

export function resolvePixelRatioCap(quality: MuseumSpaceQuality): number {
  if (quality === 'high') return 2;
  if (quality === 'balanced') return 1.5;
  return 1;
}