import { useRef, type PointerEvent } from 'react';
import styles from './GlobePreview.module.css';

interface GlobePreviewProps {
  className?: string;
}

/**
 * ATLAS 地球的静态几何降级预览。
 * 只使用内联 SVG 经纬网与轨道线，不依赖 WebGL，也不包含任何伪造的地理数据点。
 * Task 2.7 起作为 MapLibre 三维地球加载中/不可用时的等价 DOM 视图。
 */
export function GlobePreview({ className }: GlobePreviewProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const node = wrapRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.setProperty('--tilt-y', `${(x * 5.2).toFixed(2)}deg`);
    node.style.setProperty('--tilt-x', `${(-y * 4.2).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const node = wrapRef.current;
    if (!node) return;
    node.style.setProperty('--tilt-x', '0deg');
    node.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div
      ref={wrapRef}
      className={[styles.wrap, className].filter(Boolean).join(' ')}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-testid="globe-static-preview"
    >
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.tilt}>
        <svg
          className={styles.svg}
          viewBox="0 0 600 600"
          role="img"
          aria-label="ATLAS 静态几何球体预览：经纬网与轨道线，仅作三维地球不可用时的降级示意，不代表实时地图或真实数据分布"
        >
          <defs>
            <radialGradient id="atlas-sphere" cx="36%" cy="30%" r="78%">
              <stop offset="0%" stopColor="var(--globe-stop-1)" />
              <stop offset="34%" stopColor="var(--globe-stop-2)" />
              <stop offset="70%" stopColor="var(--globe-stop-3)" />
              <stop offset="100%" stopColor="var(--globe-stop-4)" />
            </radialGradient>
            <radialGradient id="atlas-shade" cx="72%" cy="78%" r="72%">
              <stop offset="0%" stopColor="var(--globe-shadow)" stopOpacity="0.78" />
              <stop offset="52%" stopColor="var(--globe-shadow)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--globe-shadow)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="atlas-rim" x1="80" y1="90" x2="520" y2="520" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--globe-highlight)" stopOpacity="0.92" />
              <stop offset="42%" stopColor="var(--ochre-400)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--ochre-400)" stopOpacity="0.12" />
            </linearGradient>
            <clipPath id="atlas-globe-clip">
              <circle cx="300" cy="300" r="220" />
            </clipPath>
            <filter id="atlas-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="20" />
            </filter>
          </defs>

          {/* Soft outer atmosphere (static) */}
          <circle cx="300" cy="300" r="224" fill="var(--ochre-400)" opacity="0.2" filter="url(#atlas-blur)" />

          {/* Orbital study lines */}
          <g fill="none" stroke="var(--ochre-300)">
            <ellipse cx="300" cy="300" rx="284" ry="86" transform="rotate(-19 300 300)" opacity="0.3" strokeWidth="1" strokeDasharray="2 8" />
            <ellipse cx="300" cy="300" rx="252" ry="62" transform="rotate(27 300 300)" opacity="0.18" strokeWidth="1" />
            <circle cx="521" cy="220" r="2.4" fill="var(--ochre-300)" opacity="0.72" stroke="none" />
          </g>

          {/* Sphere body */}
          <circle cx="300" cy="300" r="220" fill="url(#atlas-sphere)" />
          <circle cx="300" cy="300" r="220" fill="url(#atlas-shade)" />

          {/* Graticule clipped to sphere */}
          <g clipPath="url(#atlas-globe-clip)" fill="none" stroke="var(--text-on-dark)">
            <g transform="rotate(-18 300 300)" opacity="0.42" strokeWidth="0.9">
              <ellipse cx="300" cy="300" rx="36" ry="220" opacity="0.5" />
              <ellipse cx="300" cy="300" rx="88" ry="220" opacity="0.48" />
              <ellipse cx="300" cy="300" rx="138" ry="220" opacity="0.46" />
              <ellipse cx="300" cy="300" rx="184" ry="220" opacity="0.44" />
              <path d="M 300 80 V 520" opacity="0.5" />
            </g>

            <g opacity="0.36" strokeWidth="0.9">
              <path d="M 46 190 Q 300 252 554 190" />
              <path d="M 46 248 Q 300 304 554 248" />
              <path d="M 46 302 Q 300 350 554 302" />
              <path d="M 46 356 Q 300 396 554 356" />
              <path d="M 46 412 Q 300 444 554 412" />
            </g>

            <g transform="rotate(-18 300 300)" fill="none" stroke="var(--ochre-300)">
              <ellipse cx="300" cy="300" rx="220" ry="220" opacity="0.6" strokeWidth="1" />
              <ellipse cx="300" cy="300" rx="138" ry="220" opacity="0.55" strokeWidth="0.9" />
              <ellipse cx="300" cy="300" rx="220" ry="56" opacity="0.48" strokeWidth="1" />
            </g>

            {/* Terminator wash */}
            <path d="M 300 80 C 455 140 540 330 430 478 C 500 330 440 180 300 80 Z" fill="var(--globe-night)" opacity="0.42" stroke="none" />
          </g>

          {/* Rim highlight */}
          <circle cx="300" cy="300" r="220" fill="none" stroke="url(#atlas-rim)" strokeWidth="1.5" />
          <path d="M 112 214 A 220 220 0 0 1 326 83" fill="none" stroke="var(--paper-50)" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 459 394 A 220 220 0 0 0 497 316" fill="none" stroke="var(--ochre-300)" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />

          {/* Small registration marks */}
          <g fill="none" stroke="var(--ochre-300)" opacity="0.58" strokeWidth="1">
            <path d="M 300 48 v 16 M 292 56 h 16" />
            <path d="M 300 536 v 16 M 292 544 h 16" />
            <path d="M 48 300 h 16 M 56 292 v 16" />
            <path d="M 536 300 h 16 M 544 292 v 16" />
          </g>
        </svg>
      </div>

      <svg className={styles.cross} viewBox="0 0 18 18" aria-hidden="true">
        <path d="M9 1v16M1 9h16" stroke="currentColor" strokeWidth="1" />
        <circle cx="9" cy="9" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
}
