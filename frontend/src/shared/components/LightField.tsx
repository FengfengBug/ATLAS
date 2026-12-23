import { useEffect, useRef, useState } from 'react';
import { detectWebGLSupport } from '../hooks/useWebGLSupport';
import { mountLightField } from '../light/lightFieldEngine';
import { LIGHT_FIELD_FRAME_CAP } from '../light/lightFieldShader';
import styles from './LightField.module.css';

type LightFieldMode = 'shader' | 'static';
export type LightFieldStaticReason =
  | 'no-webgl'
  | 'reduced-motion'
  | 'reduced-transparency'
  | 'shader-error'
  | 'context-lost'
  | 'globe-active';

type LightFieldCapability =
  | { mode: 'shader'; reason?: undefined }
  | { mode: 'static'; reason: LightFieldStaticReason };

function prefers(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(query).matches;
}

function detectLightFieldCapability(): LightFieldCapability {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { mode: 'static', reason: 'no-webgl' };
  }
  if (prefers('(prefers-reduced-motion: reduce)')) {
    return { mode: 'static', reason: 'reduced-motion' };
  }
  if (prefers('(prefers-reduced-transparency: reduce)')) {
    return { mode: 'static', reason: 'reduced-transparency' };
  }
  if (!detectWebGLSupport()) {
    return { mode: 'static', reason: 'no-webgl' };
  }
  return { mode: 'shader' };
}

interface LightFieldProps {
  className?: string;
  /**
   * Task 2.7: 当 ATLAS 首页的 MapLibre 三维地球占用 WebGL 上下文（加载或存活）时暂停光场画布，
   * 保持 ADR-0011「同一页面任何时刻最多一套 WebGL 上下文」；降级时恢复。
   */
  suspended?: boolean;
}

function StaticLightField({
  className,
  reason,
}: {
  className?: string;
  reason: LightFieldStaticReason;
}) {
  return (
    <div
      className={[styles.field, className].filter(Boolean).join(' ')}
      data-testid="light-field"
      data-light-field-mode="static"
      data-light-field-reason={reason}
      aria-hidden="true"
    >
      <div className={styles.staticField} data-light-static={reason} />
      <div className={styles.veil} data-light-veil="true" />
    </div>
  );
}

/**
 * 仅在光场确实持有 WebGL 通道时挂载；suspended 时不探测、不创建 canvas。
 */
function ActiveLightField({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [capability, setCapability] = useState<LightFieldCapability>(() => detectLightFieldCapability());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const queries = [
      window.matchMedia('(prefers-reduced-motion: reduce)'),
      window.matchMedia('(prefers-reduced-transparency: reduce)'),
    ];
    const update = () => setCapability(detectLightFieldCapability());
    for (const query of queries) query.addEventListener?.('change', update);
    return () => {
      for (const query of queries) query.removeEventListener?.('change', update);
    };
  }, []);

  useEffect(() => {
    if (capability.mode !== 'shader') return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;

    const cleanup = mountLightField({
      canvas,
      root,
      onContextLost: () => setCapability({ mode: 'static', reason: 'context-lost' }),
    });
    if (!cleanup) {
      setCapability({ mode: 'static', reason: 'shader-error' });
      return undefined;
    }
    return cleanup;
  }, [capability.mode]);

  const mode: LightFieldMode = capability.mode;
  return (
    <div
      ref={rootRef}
      className={[styles.field, className].filter(Boolean).join(' ')}
      data-testid="light-field"
      data-light-field-mode={mode}
      data-light-field-reason={mode === 'static' ? capability.reason : undefined}
      data-light-frame-cap={mode === 'shader' ? String(LIGHT_FIELD_FRAME_CAP) : undefined}
      aria-hidden="true"
    >
      {mode === 'shader' ? (
        <canvas ref={canvasRef} className={styles.canvas} data-light-canvas="true" />
      ) : (
        <div className={styles.staticField} data-light-static={capability.reason} />
      )}
      <div className={styles.veil} data-light-veil="true" />
    </div>
  );
}

/**
 * Task 2.5 dynamic light field prototype for the immersive ATLAS home stage.
 *
 * - WebGL shader atmosphere (30 fps cap, <= 360k backing pixels) when available
 * - Static CSS mineral fallback for no WebGL, reduced motion, reduced transparency or globe-active
 * - suspended 时不探测 WebGL、不创建 canvas，避免与 MapLibre 三维地球并发上下文
 * - Readability veil keeps every dark-stage text token at WCAG 2.2 AA or better
 * - Pure decoration: aria-hidden, pointer-events none, never a glass/blur layer
 */
export function LightField({ className, suspended = false }: LightFieldProps) {
  if (suspended) {
    // 用户偏好优先于「地球占用」：减少动态效果/透明度时仍如实标注无障碍降级原因。
    const reason: LightFieldStaticReason = prefers('(prefers-reduced-motion: reduce)')
      ? 'reduced-motion'
      : prefers('(prefers-reduced-transparency: reduce)')
        ? 'reduced-transparency'
        : 'globe-active';
    return <StaticLightField className={className} reason={reason} />;
  }
  return <ActiveLightField className={className} />;
}