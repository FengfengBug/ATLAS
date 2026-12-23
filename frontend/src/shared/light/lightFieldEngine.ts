import { subscribeLightFieldInput } from './lightFieldBus';
import {
  LIGHT_FIELD_FRAGMENT_SHADER,
  LIGHT_FIELD_FRAME_CAP,
  LIGHT_FIELD_FRAME_INTERVAL_MS,
  LIGHT_FIELD_MAX_DPR,
  LIGHT_FIELD_MAX_PIXELS,
  LIGHT_FIELD_VERTEX_SHADER,
} from './lightFieldShader';

type RGB = [number, number, number];

export interface LightFieldEngineOptions {
  canvas: HTMLCanvasElement;
  root: HTMLElement;
  onContextLost?: () => void;
}

export interface LightFieldBufferSize {
  width: number;
  height: number;
  scale: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Soft field does not need native resolution: keep the backing buffer under a
 * pixel budget and cap DPR so large/retina screens do not multiply fragment work.
 */
export function computeLightFieldBufferSize(cssWidth: number, cssHeight: number, dpr: number): LightFieldBufferSize {
  const safeWidth = Math.max(1, Math.round(cssWidth));
  const safeHeight = Math.max(1, Math.round(cssHeight));
  const area = safeWidth * safeHeight;
  const pixelScale = Math.sqrt(LIGHT_FIELD_MAX_PIXELS / area);
  const scale = Math.max(0.1, Math.min(LIGHT_FIELD_MAX_DPR, dpr || 1, pixelScale));
  let width = Math.max(1, Math.floor(safeWidth * scale));
  let height = Math.max(1, Math.floor(safeHeight * scale));
  while (width * height > LIGHT_FIELD_MAX_PIXELS) {
    if (width >= height) width -= 1;
    else height -= 1;
  }
  return {
    width,
    height,
    scale: Number(scale.toFixed(3)),
  };
}

function parseHexColor(value: string): RGB | null {
  const match = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return null;
  let hex = match[1];
  if (hex.length === 3) {
    hex = [...hex].map((character) => character + character).join('');
  }
  return [
    Number.parseInt(hex.slice(0, 2), 16) / 255,
    Number.parseInt(hex.slice(2, 4), 16) / 255,
    Number.parseInt(hex.slice(4, 6), 16) / 255,
  ];
}

function readPalette(): { ink: RGB; cool: RGB; warm: RGB; strata: RGB } | null {
  const styles = getComputedStyle(document.documentElement);
  const read = (token: string) => parseHexColor(styles.getPropertyValue(token));
  const ink = read('--light-field-ink');
  const cool = read('--light-field-cool');
  const warm = read('--light-field-warm');
  const strata = read('--light-field-strata');
  if (!ink || !cool || !warm || !strata) return null;
  return { ink, cool, warm, strata };
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, LIGHT_FIELD_VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, LIGHT_FIELD_FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

/**
 * Mounts the WebGL light field loop. Returns null when the environment cannot
 * provide a valid WebGL context/program/palette; the caller then renders the
 * static CSS fallback instead of throwing.
 */
export function mountLightField({ canvas, root, onContextLost }: LightFieldEngineOptions): (() => void) | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    }) as WebGLRenderingContext | null;
  } catch {
    gl = null;
  }
  if (!gl || typeof gl.createShader !== 'function' || typeof gl.createBuffer !== 'function') return null;

  const palette = readPalette();
  if (!palette) return null;

  const program = createProgram(gl);
  if (!program) return null;

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const positionLocation = gl.getAttribLocation(program, 'a_position');
  if (positionLocation >= 0) {
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
  }
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);

  const uniforms = {
    resolution: gl.getUniformLocation(program, 'u_resolution'),
    time: gl.getUniformLocation(program, 'u_time'),
    pointer: gl.getUniformLocation(program, 'u_pointer'),
    speed: gl.getUniformLocation(program, 'u_speed'),
    scroll: gl.getUniformLocation(program, 'u_scroll'),
    input: gl.getUniformLocation(program, 'u_input'),
    ink: gl.getUniformLocation(program, 'u_ink'),
    cool: gl.getUniformLocation(program, 'u_cool'),
    warm: gl.getUniformLocation(program, 'u_warm'),
    strata: gl.getUniformLocation(program, 'u_strata'),
  };

  gl.uniform3f(uniforms.ink, palette.ink[0], palette.ink[1], palette.ink[2]);
  gl.uniform3f(uniforms.cool, palette.cool[0], palette.cool[1], palette.cool[2]);
  gl.uniform3f(uniforms.warm, palette.warm[0], palette.warm[1], palette.warm[2]);
  gl.uniform3f(uniforms.strata, palette.strata[0], palette.strata[1], palette.strata[2]);

  let rafId: number | null = null;
  let isVisible = true;
  let lastDraw = 0;
  let lastTick = 0;
  let elapsed = 0;
  let disposed = false;

  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetSpeed = 0;
  let speed = 0;
  let lastPointerX: number | null = null;
  let lastPointerY: number | null = null;
  let lastPointerTime = 0;
  let lastPointerMoveAt = -1e9;
  let targetSpeedPx = 0;

  let scrollTarget = 0;
  let scrollCurrent = 0;
  let scrollTelemetryBase = 0;
  let lastScrollAt = -1e9;

  let inputTarget = 0;
  let inputCurrent = 0;

  let lastTelemetryAt = -1e9;
  let bufferWidth = 0;
  let bufferHeight = 0;

  const setTelemetry = (signal: string) => {
    root.style.setProperty('--light-pointer-x', pointerX.toFixed(3));
    root.style.setProperty('--light-pointer-y', pointerY.toFixed(3));
    root.style.setProperty('--light-pointer-speed', speed.toFixed(3));
    root.style.setProperty('--light-scroll', scrollCurrent.toFixed(3));
    root.style.setProperty('--light-input', inputCurrent.toFixed(3));
    root.dataset.lightSignal = signal;
  };

  const resize = () => {
    if (!gl) return;
    const rect = root.getBoundingClientRect();
    const size = computeLightFieldBufferSize(
      rect.width || canvas.clientWidth || 1280,
      rect.height || canvas.clientHeight || 720,
      window.devicePixelRatio || 1,
    );
    if (size.width === bufferWidth && size.height === bufferHeight) return;
    bufferWidth = size.width;
    bufferHeight = size.height;
    canvas.width = size.width;
    canvas.height = size.height;
  };

  const renderFrame = (now: number) => {
    if (!gl) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, elapsed);
    gl.uniform2f(uniforms.pointer, pointerX, pointerY);
    gl.uniform1f(uniforms.speed, speed);
    gl.uniform1f(uniforms.scroll, scrollCurrent);
    gl.uniform1f(uniforms.input, inputCurrent);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (now - lastTelemetryAt >= 100) {
      lastTelemetryAt = now;
      let signal = 'idle';
      if (inputCurrent > 0.03) {
        signal = 'input';
      } else if (now - lastScrollAt < 450 && Math.abs(scrollCurrent - scrollTelemetryBase) > 0.002) {
        signal = 'scroll';
        scrollTelemetryBase = scrollCurrent;
      } else if (speed > 0.03 || now - lastPointerMoveAt < 320) {
        signal = 'pointer';
      }
      setTelemetry(signal);
    }
  };

  const step = (now: number) => {
    const dt = lastTick === 0 ? LIGHT_FIELD_FRAME_INTERVAL_MS : Math.min(80, now - lastTick);
    lastTick = now;
    elapsed += dt / 1000;

    pointerX += (targetPointerX - pointerX) * (1 - Math.exp(-dt / 140));
    pointerY += (targetPointerY - pointerY) * (1 - Math.exp(-dt / 140));
    targetSpeed = Math.max(0, targetSpeed * Math.exp(-dt / 190));
    speed += (targetSpeed - speed) * (1 - Math.exp(-dt / 90));
    scrollCurrent += (scrollTarget - scrollCurrent) * (1 - Math.exp(-dt / 160));
    inputCurrent += (inputTarget - inputCurrent) * (1 - Math.exp(-dt / 70));
    inputTarget *= Math.exp(-dt / 280);

    renderFrame(now);
  };

  const frame = (now: number) => {
    rafId = null;
    if (disposed || !isVisible || document.hidden) return;
    if (lastDraw !== 0 && now - lastDraw < LIGHT_FIELD_FRAME_INTERVAL_MS - 1) {
      rafId = window.requestAnimationFrame(frame);
      return;
    }
    lastDraw = now;
    step(now);
    rafId = window.requestAnimationFrame(frame);
  };

  const start = () => {
    if (disposed || rafId !== null || !isVisible || document.hidden) return;
    lastTick = 0;
    rafId = window.requestAnimationFrame(frame);
  };

  const stop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const handlePointerUp = () => {
    targetSpeedPx = 0;
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const rect = root.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const inside =
      event.clientX >= rect.left - 120 &&
      event.clientX <= rect.right + 120 &&
      event.clientY >= rect.top - 120 &&
      event.clientY <= rect.bottom + 120;
    if (!inside) {
      targetPointerX = 0;
      targetPointerY = 0;
      targetSpeed = 0;
      targetSpeedPx = 0;
      lastPointerX = null;
      return;
    }

    const x = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 1.2, -0.65, 0.65);
    const y = clamp((0.5 - (event.clientY - rect.top) / rect.height) * 1.0, -0.55, 0.55);
    const now = performance.now();
    if (lastPointerX !== null && lastPointerY !== null) {
      const deltaTime = Math.max(8, now - lastPointerTime);
      const distance = Math.hypot(event.clientX - lastPointerX, event.clientY - lastPointerY);
      targetSpeedPx = Math.min(1, distance / deltaTime / 1.4);
      targetSpeed = Math.max(targetSpeed, targetSpeedPx);
    }
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    lastPointerTime = now;
    lastPointerMoveAt = now;
    targetPointerX = x;
    targetPointerY = y;
  };

  const resetPointer = () => {
    targetPointerX = 0;
    targetPointerY = 0;
    targetSpeed = 0;
    targetSpeedPx = 0;
    lastPointerX = null;
    lastPointerY = null;
  };

  const updateScroll = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    scrollTarget = clamp(window.scrollY / maxScroll, 0, 1);
    lastScrollAt = performance.now();
  };

  const handleResize = () => {
    resize();
    updateScroll();
  };

  const handleVisibility = () => {
    if (document.hidden) stop();
    else start();
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    stop();
    if (disposed) return;
    onContextLost?.();
  };

  const unsubscribeInput = subscribeLightFieldInput((detail) => {
    inputTarget = Math.max(inputTarget, clamp(0.55 + detail.length * 0.02, 0.55, 0.9));
  });

  const observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            isVisible = entry.isIntersecting;
            if (isVisible) start();
            else stop();
          },
          { threshold: 0.01 },
        )
      : null;

  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(handleResize) : null;

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerup', handlePointerUp, { passive: true });
  window.addEventListener('blur', resetPointer);
  document.documentElement.addEventListener('pointerleave', resetPointer);
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  observer?.observe(root);
  resizeObserver?.observe(root);

  resize();
  updateScroll();
  scrollCurrent = scrollTarget;
  scrollTelemetryBase = scrollCurrent;
  renderFrame(0);
  setTelemetry('idle');
  start();

  return () => {
    disposed = true;
    stop();
    unsubscribeInput();
    observer?.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
    window.removeEventListener('blur', resetPointer);
    document.documentElement.removeEventListener('pointerleave', resetPointer);
    window.removeEventListener('scroll', updateScroll);
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibility);
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    if (gl) {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }
    root.style.removeProperty('--light-pointer-x');
    root.style.removeProperty('--light-pointer-y');
    root.style.removeProperty('--light-pointer-speed');
    root.style.removeProperty('--light-scroll');
    root.style.removeProperty('--light-input');
    delete root.dataset.lightSignal;
  };
}

export { LIGHT_FIELD_FRAME_CAP };