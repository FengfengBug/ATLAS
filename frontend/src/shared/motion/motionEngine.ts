import {
  MOTION_FRAME_INTERVAL_MS,
  MOTION_MAX_FRAME_DELTA_MS,
  MOTION_MAX_PARALLAX_NODES,
  MOTION_SETTLE_EPSILON,
  computeParallaxProgress,
  dampScroll,
  normalizeScrollProgress,
  resolveMotionMode,
  scrollVelocity,
  type MotionMode,
} from './motionPolicy';

interface MotionSystemOptions {
  /** Shell root that hosts reveal and parallax nodes. */
  root: HTMLElement;
  onChange?: (mode: MotionMode) => void;
}

const REVEAL_SELECTOR = '[data-reveal]';
const PARALLAX_SELECTOR = '[data-parallax], [data-parallax-scene]';

function readViewportWidth(): number {
  return window.innerWidth || document.documentElement.clientWidth || 0;
}

function readMode(reducedQuery: MediaQueryList, coarseQuery: MediaQueryList): MotionMode {
  return resolveMotionMode({
    prefersReducedMotion: reducedQuery.matches,
    coarsePointer: coarseQuery.matches,
    viewportWidth: readViewportWidth(),
  });
}

/**
 * Single app-level scroll/reveal orchestration runtime.
 *
 * Guarantees:
 * - Never calls preventDefault and never changes native scroll position.
 * - Full mode: one 60fps-capped rAF loop only while scroll is active or damping settles.
 * - Lite mode (coarse pointer / narrow viewport): no rAF loop, no parallax; raw progress only.
 * - Reduced mode: no rAF loop, no parallax, no reveal hiding; all content immediately visible.
 */
export function mountMotionSystem({ root, onChange }: MotionSystemOptions): () => void {
  const html = document.documentElement;
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarseQuery = window.matchMedia('(pointer: coarse)');
  let destroyed = false;
  let mode: MotionMode = readMode(reducedQuery, coarseQuery);
  let targetProgress = normalizeScrollProgress(window.scrollY, html.scrollHeight, window.innerHeight);
  let dampedProgress = targetProgress;
  let rafId: number | null = null;
  let lastFrameTime = 0;
  let parallaxNodes: HTMLElement[] = [];
  let revealObserver: IntersectionObserver | null = null;
  let mutationObserver: MutationObserver | null = null;
  let refreshQueued = false;

  const setRootVar = (name: string, value: string) => {
    if (html.style.getPropertyValue(name) !== value) html.style.setProperty(name, value);
  };

  const applyRootValues = (progress: number, damped: number, velocity: number) => {
    setRootVar('--scroll-progress', progress.toFixed(4));
    setRootVar('--scroll-damped', damped.toFixed(4));
    setRootVar('--scroll-velocity', velocity.toFixed(3));
  };

  const cancelFrame = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTime = 0;
  };

  const markAllRevealsVisible = () => {
    root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((node) => {
      node.setAttribute('data-reveal-state', 'visible');
    });
  };

  const stopRevealObserver = () => {
    revealObserver?.disconnect();
    revealObserver = null;
  };

  const scanRevealNodes = () => {
    const nodes = Array.from(root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)).filter(
      (node) => node.getAttribute('data-reveal-state') !== 'visible',
    );
    if (nodes.length === 0) return;
    if (mode === 'reduced' || typeof IntersectionObserver !== 'function') {
      nodes.forEach((node) => node.setAttribute('data-reveal-state', 'visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.setAttribute('data-reveal-state', 'visible');
            revealObserver?.unobserve(entry.target);
          }
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
      );
    }
    nodes.forEach((node) => {
      if (node.getAttribute('data-reveal-state') !== 'pending') node.setAttribute('data-reveal-state', 'pending');
      revealObserver?.observe(node);
    });
  };

  const clearParallax = () => {
    for (const node of parallaxNodes) node.style.removeProperty('--parallax-progress');
  };

  const updateParallax = () => {
    if (mode !== 'full') return;
    const viewportHeight = window.innerHeight || 1;
    for (const node of parallaxNodes) {
      const rect = node.getBoundingClientRect();
      const value = computeParallaxProgress(rect.top, rect.height, viewportHeight).toFixed(3);
      if (node.style.getPropertyValue('--parallax-progress') !== value) {
        node.style.setProperty('--parallax-progress', value);
      }
    }
  };

  const refreshParallaxNodes = () => {
    parallaxNodes = Array.from(root.querySelectorAll<HTMLElement>(PARALLAX_SELECTOR)).slice(0, MOTION_MAX_PARALLAX_NODES);
    if (mode === 'full') updateParallax();
    else clearParallax();
  };

  const scheduleRefresh = () => {
    if (refreshQueued || destroyed) return;
    refreshQueued = true;
    queueMicrotask(() => {
      refreshQueued = false;
      if (destroyed) return;
      scanRevealNodes();
      refreshParallaxNodes();
    });
  };

  const tick = (now: number) => {
    rafId = null;
    if (destroyed || mode !== 'full') return;

    if (lastFrameTime > 0 && now - lastFrameTime < MOTION_FRAME_INTERVAL_MS - 1) {
      rafId = window.requestAnimationFrame(tick);
      return;
    }

    const deltaMs = lastFrameTime > 0 ? Math.min(now - lastFrameTime, MOTION_MAX_FRAME_DELTA_MS) : MOTION_FRAME_INTERVAL_MS;
    lastFrameTime = now;
    const previous = dampedProgress;
    dampedProgress = dampScroll(previous, targetProgress, deltaMs);
    const velocity = scrollVelocity(previous, dampedProgress, deltaMs);
    applyRootValues(targetProgress, dampedProgress, velocity);
    updateParallax();

    if (Math.abs(targetProgress - dampedProgress) > MOTION_SETTLE_EPSILON) {
      rafId = window.requestAnimationFrame(tick);
      return;
    }

    dampedProgress = targetProgress;
    lastFrameTime = 0;
    applyRootValues(targetProgress, dampedProgress, 0);
    html.dataset.scrollState = 'idle';
  };

  const onScroll = () => {
    targetProgress = normalizeScrollProgress(window.scrollY, html.scrollHeight, window.innerHeight);
    if (mode !== 'full') {
      dampedProgress = targetProgress;
      applyRootValues(targetProgress, targetProgress, 0);
      return;
    }
    html.dataset.scrollState = 'scrolling';
    if (rafId === null) {
      lastFrameTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onResize = () => {
    const nextMode = readMode(reducedQuery, coarseQuery);
    if (nextMode !== mode) {
      applyMode(nextMode);
      return;
    }
    targetProgress = normalizeScrollProgress(window.scrollY, html.scrollHeight, window.innerHeight);
    if (mode === 'full') {
      updateParallax();
      if (Math.abs(targetProgress - dampedProgress) > MOTION_SETTLE_EPSILON && rafId === null) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    } else {
      dampedProgress = targetProgress;
      applyRootValues(targetProgress, targetProgress, 0);
    }
  };

  const applyMode = (nextMode: MotionMode) => {
    mode = nextMode;
    html.dataset.motionMode = mode;
    html.dataset.motionReady = 'true';
    targetProgress = normalizeScrollProgress(window.scrollY, html.scrollHeight, window.innerHeight);

    if (mode === 'full') {
      dampedProgress = targetProgress;
      applyRootValues(targetProgress, targetProgress, 0);
      html.dataset.scrollState = 'idle';
      scanRevealNodes();
      refreshParallaxNodes();
    } else {
      cancelFrame();
      html.dataset.scrollState = 'idle';
      dampedProgress = targetProgress;
      applyRootValues(targetProgress, targetProgress, 0);
      clearParallax();
      if (mode === 'reduced') {
        stopRevealObserver();
        markAllRevealsVisible();
      } else {
        scanRevealNodes();
      }
    }
    onChange?.(mode);
  };

  mutationObserver = new MutationObserver(scheduleRefresh);
  mutationObserver.observe(root, { childList: true, subtree: true });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  reducedQuery.addEventListener?.('change', onResize);
  coarseQuery.addEventListener?.('change', onResize);

  applyMode(mode);
  scanRevealNodes();
  refreshParallaxNodes();

  return () => {
    destroyed = true;
    cancelFrame();
    stopRevealObserver();
    mutationObserver?.disconnect();
    mutationObserver = null;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    reducedQuery.removeEventListener?.('change', onResize);
    coarseQuery.removeEventListener?.('change', onResize);
    root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((node) => node.removeAttribute('data-reveal-state'));
    root.querySelectorAll<HTMLElement>(PARALLAX_SELECTOR).forEach((node) => node.style.removeProperty('--parallax-progress'));
    html.style.removeProperty('--scroll-progress');
    html.style.removeProperty('--scroll-damped');
    html.style.removeProperty('--scroll-velocity');
    delete html.dataset.motionMode;
    delete html.dataset.motionReady;
    delete html.dataset.scrollState;
  };
}