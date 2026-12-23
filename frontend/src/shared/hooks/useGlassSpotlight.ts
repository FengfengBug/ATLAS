import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

function canUseGlassSpotlight() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return false;
  return true;
}

/**
 * Pointer-following specular light for glass control surfaces.
 * Updates CSS custom properties through requestAnimationFrame only;
 * no React state, no touch/coarse-pointer work, and respects reduced motion/transparency.
 */
export function useGlassSpotlight<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);
  const frameRef = useRef<number | null>(null);
  const pointRef = useRef<{ x: number; y: number } | null>(null);

  const flush = useCallback(() => {
    frameRef.current = null;
    const node = ref.current;
    const point = pointRef.current;
    if (!node || !point) return;
    node.style.setProperty('--glass-spot-x', `${point.x.toFixed(1)}px`);
    node.style.setProperty('--glass-spot-y', `${point.y.toFixed(1)}px`);
    node.style.setProperty('--glass-spot-opacity', '1');
  }, []);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<T>) => {
      if (event.pointerType === 'touch' || !canUseGlassSpotlight()) return;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (frameRef.current === null) {
        frameRef.current = window.requestAnimationFrame(flush);
      }
    },
    [flush],
  );

  const handlePointerEnd = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    pointRef.current = null;
    ref.current?.style.setProperty('--glass-spot-opacity', '0');
  }, []);

  useEffect(
    () => () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    },
    [],
  );

  return {
    ref,
    spotlightProps: {
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
    },
  };
}
