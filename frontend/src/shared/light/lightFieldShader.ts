/**
 * Task 2.5 — ATLAS dynamic light field prototype.
 *
 * Single full-screen quad, GLSL ES 1.00 (WebGL 1). The fragment shader paints a
 * bounded, low-contrast mineral atmosphere: cool mineral ambient from the lower
 * left, warm ochre side light from the upper right, thin drifting strata and a
 * short-lived flare / input ripple driven by interaction signals.
 *
 * Output is clamped to a documented worst-case RGB bound so the readability
 * veil in LightField.module.css can guarantee WCAG 2.2 AA for every dark-stage
 * text token (asserted by design-tokens.test.ts).
 */

export const LIGHT_FIELD_VERTEX_SHADER = `
attribute vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const LIGHT_FIELD_FRAGMENT_SHADER = `
precision mediump float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_speed;
uniform float u_scroll;
uniform float u_input;
uniform vec3 u_ink;
uniform vec3 u_cool;
uniform vec3 u_warm;
uniform vec3 u_strata;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;
  float t = u_time * 0.05;
  vec2 drift = vec2(t * 0.07, -t * 0.04) + u_pointer * vec2(0.12, 0.08);
  float scroll = u_scroll * 0.42;

  float n1 = noise(p * 1.55 + drift + vec2(0.0, scroll * 0.45));
  float n2 = noise(p * 2.7 - drift * 1.3 + vec2(3.1, 1.7 - scroll * 0.3));
  vec2 warp = vec2(n1, n2) - 0.5;

  // Thin mineral strata: low contrast, slow vertical drift, no particle field.
  float strataWave = sin((p.y + scroll + warp.y * 0.26) * 9.0 + n1 * 2.4 + t * 1.1);
  float strata = smoothstep(0.76, 0.98, strataWave);

  // Cool mineral ambient from the lower-left.
  vec2 coolCenter = vec2(-0.58, -0.26 + scroll * 0.12) + u_pointer * vec2(-0.09, -0.05);
  float cool = exp(-dot(p - coolCenter, p - coolCenter) * 1.55) * (0.62 + warp.x * 0.18);

  // Warm ochre side light from the upper-right.
  vec2 warmCenter = vec2(0.64, 0.32 - scroll * 0.16) + u_pointer * vec2(0.13, 0.08);
  float warm = exp(-dot(p - warmCenter, p - warmCenter) * 2.5);

  // Pointer speed creates a bounded flare that decays back to zero.
  vec2 pointerPos = u_pointer * vec2(1.15, 0.85);
  float pointerDistance = length(p - pointerPos);
  float flare = u_speed * smoothstep(0.85, 0.0, pointerDistance) * 0.22;

  // Typing ripple: short-lived concentric pulse around the pointer position.
  float ripple = u_input * (0.5 + 0.5 * sin(pointerDistance * 22.0 - u_time * 3.2))
    * smoothstep(0.9, 0.0, pointerDistance);

  vec3 color = u_ink;
  color += u_cool * cool * (0.42 + u_speed * 0.10);
  color += u_warm * (warm * 0.40 + flare * 0.55 + ripple * 0.16);
  color += u_strata * strata * (0.10 + u_speed * 0.04 + u_input * 0.08);

  // Soft corner vignette.
  vec2 centered = uv - 0.5;
  color *= 1.0 - dot(centered, centered) * 0.5;

  // Deterministic grain, subtle and time-quantized to avoid shimmer.
  float grain = (hash(gl_FragCoord.xy + floor(u_time * 10.0)) - 0.5) * 0.014;
  color += vec3(grain);

  // Worst-case clamp (plus half grain) — tested against the readability veil.
  color = min(color, vec3(0.62, 0.58, 0.46));
  gl_FragColor = vec4(color, 1.0);
}
`;

/** Maximum theoretical shader output including half grain, used by contrast tests. */
export const LIGHT_FIELD_WORST_CASE_RGB = [0.627, 0.587, 0.467] as const;

/** Soft light field does not need full resolution; cap the backing buffer. */
export const LIGHT_FIELD_MAX_PIXELS = 360_000;
export const LIGHT_FIELD_MAX_DPR = 1.25;
/** Background light field is capped at 30 fps to avoid high-frequency redraws. */
export const LIGHT_FIELD_FRAME_CAP = 30;
export const LIGHT_FIELD_FRAME_INTERVAL_MS = 1000 / LIGHT_FIELD_FRAME_CAP;