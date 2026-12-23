/**
 * Lightweight CustomEvent bridge for the Task 2.5 light field prototype.
 *
 * Only the shell search input emits an input pulse today; the prototype keeps
 * the signal decoupled so future Task 2.6 choreography can replace or extend it
 * without coupling the background to a feature module.
 */

export const LIGHT_FIELD_INPUT_EVENT = 'atlas:light-field-input';

export interface LightFieldInputDetail {
  /** Number of characters in the active input, clamped by the emitter. */
  length: number;
}

export function emitLightFieldInput(length: number): void {
  if (typeof window === 'undefined') return;
  const detail: LightFieldInputDetail = { length: Math.max(1, Math.min(120, Math.round(length))) };
  window.dispatchEvent(new CustomEvent<LightFieldInputDetail>(LIGHT_FIELD_INPUT_EVENT, { detail }));
}

export function subscribeLightFieldInput(handler: (detail: LightFieldInputDetail) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<LightFieldInputDetail>).detail;
    handler(detail && typeof detail.length === 'number' ? detail : { length: 1 });
  };
  window.addEventListener(LIGHT_FIELD_INPUT_EVENT, listener);
  return () => window.removeEventListener(LIGHT_FIELD_INPUT_EVENT, listener);
}