export type MotionMode = 'full' | 'lite' | 'reduced';

/** Exponential damping rate (1/s) used for decorative scroll progress. */
export const MOTION_DAMPING_RATE = 11;
/** Clamp long frame gaps (tab restore, debugger pause) so damping never jumps violently. */
export const MOTION_MAX_FRAME_DELTA_MS = 50;
/** High-refresh displays are capped at 60 visual updates per second. */
export const MOTION_FRAME_INTERVAL_MS = 1000 / 60;
/** Below this normalized delta, the damping loop snaps and stops (no idle rAF). */
export const MOTION_SETTLE_EPSILON = 0.0008;
/** Hard cap on scroll-linked decorative nodes updated per frame. */
export const MOTION_MAX_PARALLAX_NODES = 12;
/** Below this width, or on coarse pointers, scroll-linked parallax is disabled. */
export const MOTION_BREAKPOINT_PX = 900;
/** Bound for the diagnostic --scroll-velocity value (normalized progress per second). */
export const MOTION_VELOCITY_CLAMP = 2;

export interface MotionEnvironmentInput {
  prefersReducedMotion: boolean;
  coarsePointer: boolean;
  viewportWidth: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Decide how much motion the current environment can safely receive.
 * 1. prefers-reduced-motion always wins -> no motion at all.
 * 2. coarse pointers or narrow viewports -> lite (no damping loop, no parallax).
 * 3. desktop fine pointer -> full (damped decorative progress + parallax).
 */
export function resolveMotionMode({ prefersReducedMotion, coarsePointer, viewportWidth }: MotionEnvironmentInput): MotionMode {
  if (prefersReducedMotion) return 'reduced';
  if (coarsePointer || viewportWidth < MOTION_BREAKPOINT_PX) return 'lite';
  return 'full';
}

/** Normalized document scroll progress in [0, 1]; non-scrollable pages stay at 0. */
export function normalizeScrollProgress(scrollY: number, scrollHeight: number, viewportHeight: number): number {
  const maxScroll = Math.max(0, scrollHeight - viewportHeight);
  if (maxScroll <= 0) return 0;
  return clamp(scrollY / maxScroll, 0, 1);
}

/**
 * Frame-rate independent exponential damping.
 * Moves `current` toward `target` without overshooting; dt is clamped by the caller.
 */
export function dampScroll(current: number, target: number, deltaMs: number, rate = MOTION_DAMPING_RATE): number {
  if (!Number.isFinite(current) || !Number.isFinite(target)) return 0;
  if (deltaMs <= 0) return current;
  const clampedDt = Math.min(deltaMs, MOTION_MAX_FRAME_DELTA_MS);
  const alpha = 1 - Math.exp((-rate * clampedDt) / 1000);
  return current + (target - current) * alpha;
}

/** Normalized signed velocity in progress-units per second, clamped for CSS output. */
export function scrollVelocity(previous: number, next: number, deltaMs: number): number {
  if (deltaMs <= 0) return 0;
  const seconds = Math.max(deltaMs / 1000, 0.001);
  const raw = (next - previous) / seconds;
  const scaled = raw * 0.5;
  return Number(clamp(scaled, -MOTION_VELOCITY_CLAMP, MOTION_VELOCITY_CLAMP).toFixed(3));
}

/**
 * Map an element's viewport position to a normalized parallax factor in [-1, 1].
 * -1 when its top edge touches the viewport bottom, 0 when centered, +1 when it leaves the top.
 */
export function computeParallaxProgress(top: number, height: number, viewportHeight: number): number {
  if (viewportHeight <= 0 || height <= 0) return 0;
  const raw = (viewportHeight - top) / (viewportHeight + height);
  return clamp(raw * 2 - 1, -1, 1);
}