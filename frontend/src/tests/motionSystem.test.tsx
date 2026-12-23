import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import { mountMotionSystem } from '../shared/motion/motionEngine';
import {
  MOTION_BREAKPOINT_PX,
  computeParallaxProgress,
  dampScroll,
  normalizeScrollProgress,
  resolveMotionMode,
  scrollVelocity,
} from '../shared/motion/motionPolicy';
import { renderApp } from './renderApp';

function mockMedia(matches: (query: string) => boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: matches(query),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function setScrollMetrics(scrollY: number, scrollHeight = 2400, viewportHeight = 800) {
  Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: scrollY });
  Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: viewportHeight });
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1440 });
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: scrollHeight });
}

function installFrameQueue() {
  let nextId = 0;
  const queue = new Map<number, FrameRequestCallback>();
  const requestSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    nextId += 1;
    queue.set(nextId, callback);
    return nextId;
  });
  const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    queue.delete(id);
  });
  const flush = (now: number) => {
    const callbacks = [...queue.entries()];
    queue.clear();
    for (const [, callback] of callbacks) callback(now);
  };
  return { queue, requestSpy, cancelSpy, flush };
}

beforeEach(() => {
  setScrollMetrics(0);
});

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('data-motion-mode');
  document.documentElement.removeAttribute('data-motion-ready');
  document.documentElement.removeAttribute('data-scroll-state');
  document.documentElement.style.removeProperty('--scroll-progress');
  document.documentElement.style.removeProperty('--scroll-damped');
  document.documentElement.style.removeProperty('--scroll-velocity');
});

describe('Task 2.6 动效策略纯函数', () => {
  it('模式判定：reduced 优先，其次粗指针/窄屏降为 lite，桌面精细指针为 full', () => {
    expect(resolveMotionMode({ prefersReducedMotion: true, coarsePointer: false, viewportWidth: 1440 })).toBe('reduced');
    expect(resolveMotionMode({ prefersReducedMotion: true, coarsePointer: true, viewportWidth: 390 })).toBe('reduced');
    expect(resolveMotionMode({ prefersReducedMotion: false, coarsePointer: true, viewportWidth: 1440 })).toBe('lite');
    expect(
      resolveMotionMode({ prefersReducedMotion: false, coarsePointer: false, viewportWidth: MOTION_BREAKPOINT_PX - 1 }),
    ).toBe('lite');
    expect(
      resolveMotionMode({ prefersReducedMotion: false, coarsePointer: false, viewportWidth: MOTION_BREAKPOINT_PX }),
    ).toBe('full');
  });

  it('滚动进度归一化：不可滚动页面为 0 且始终夹在 [0, 1]', () => {
    expect(normalizeScrollProgress(0, 900, 900)).toBe(0);
    expect(normalizeScrollProgress(500, 800, 800)).toBe(0);
    expect(normalizeScrollProgress(-50, 2400, 800)).toBe(0);
    expect(normalizeScrollProgress(800, 2400, 800)).toBe(0.5);
    expect(normalizeScrollProgress(5000, 2400, 800)).toBe(1);
  });

  it('阻尼函数单调逼近目标且不过冲，长帧被截断', () => {
    let value = 0;
    for (let index = 0; index < 200; index += 1) {
      const previous = value;
      value = dampScroll(value, 0.8, 16.67);
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeLessThanOrEqual(0.8);
    }
    expect(value).toBeCloseTo(0.8, 5);
    expect(dampScroll(0.2, 0.8, 0)).toBe(0.2);
    expect(dampScroll(0, 1, 5000)).toBeCloseTo(dampScroll(0, 1, 50), 10);
    expect(scrollVelocity(0.5, 0.5, 16)).toBe(0);
    expect(Math.abs(scrollVelocity(0, 1, 10))).toBeLessThanOrEqual(2);
  });

  it('视差函数在进入、居中、离开时映射为 -1 / 0 / +1 并夹紧', () => {
    expect(computeParallaxProgress(800, 300, 800)).toBe(-1);
    expect(computeParallaxProgress(250, 300, 800)).toBeCloseTo(0, 5);
    expect(computeParallaxProgress(-300, 300, 800)).toBe(1);
    expect(computeParallaxProgress(1200, 300, 800)).toBe(-1);
    expect(computeParallaxProgress(0, 0, 800)).toBe(0);
  });
});

describe('Task 2.6 滚动与揭示运行时', () => {
  it('full 模式：rAF 阻尼收敛后停止、写入根变量与视差变量，并回到 idle', () => {
    const frames = installFrameQueue();
    const root = document.createElement('div');
    const layer = document.createElement('div');
    layer.setAttribute('data-parallax', 'near');
    layer.getBoundingClientRect = () =>
      ({ top: 500, height: 200, width: 300, left: 0, right: 300, bottom: 700, x: 0, y: 500, toJSON: () => ({}) }) as DOMRect;
    const reveal = document.createElement('div');
    reveal.setAttribute('data-reveal', '');
    root.append(layer, reveal);
    document.body.append(root);

    const cleanup = mountMotionSystem({ root });
    expect(document.documentElement.dataset.motionMode).toBe('full');
    expect(document.documentElement.dataset.motionReady).toBe('true');
    expect(reveal.getAttribute('data-reveal-state')).toBe('visible');
    expect(layer.style.getPropertyValue('--parallax-progress')).toBe('-0.400');

    window.scrollY = 1200;
    window.dispatchEvent(new Event('scroll'));
    expect(document.documentElement.dataset.scrollState).toBe('scrolling');
    expect(frames.requestSpy).toHaveBeenCalled();
    frames.flush(100);
    const firstDamped = Number(document.documentElement.style.getPropertyValue('--scroll-damped'));
    expect(firstDamped).toBeGreaterThan(0);
    expect(firstDamped).toBeLessThan(0.75);

    let now = 100;
    for (let index = 0; index < 160 && frames.queue.size > 0; index += 1) {
      now += 17;
      frames.flush(now);
    }
    expect(frames.queue.size).toBe(0);
    expect(document.documentElement.dataset.scrollState).toBe('idle');
    expect(document.documentElement.style.getPropertyValue('--scroll-progress')).toBe('0.7500');
    expect(document.documentElement.style.getPropertyValue('--scroll-damped')).toBe('0.7500');
    expect(document.documentElement.style.getPropertyValue('--scroll-velocity')).toBe('0.000');

    cleanup();
    expect(document.documentElement.dataset.motionMode).toBeUndefined();
    expect(reveal.hasAttribute('data-reveal-state')).toBe(false);
    expect(layer.style.getPropertyValue('--parallax-progress')).toBe('');
    root.remove();
  });

  it('lite 模式：不启动 rAF、不写视差，仅被动同步原始进度', () => {
    mockMedia((query) => query.includes('pointer: coarse'));
    const frames = installFrameQueue();
    const root = document.createElement('div');
    const layer = document.createElement('div');
    layer.setAttribute('data-parallax', 'art');
    root.append(layer);
    document.body.append(root);

    const cleanup = mountMotionSystem({ root });
    expect(document.documentElement.dataset.motionMode).toBe('lite');
    window.scrollY = 1200;
    window.dispatchEvent(new Event('scroll'));
    expect(frames.requestSpy).not.toHaveBeenCalled();
    expect(document.documentElement.style.getPropertyValue('--scroll-progress')).toBe('0.7500');
    expect(document.documentElement.style.getPropertyValue('--scroll-damped')).toBe('0.7500');
    expect(layer.style.getPropertyValue('--parallax-progress')).toBe('');
    cleanup();
    root.remove();
  });

  it('reduced 模式：不启动 rAF、不隐藏揭示内容、不写视差；滚动仍更新进度', () => {
    mockMedia((query) => query.includes('prefers-reduced-motion'));
    const frames = installFrameQueue();
    const root = document.createElement('div');
    const layer = document.createElement('div');
    layer.setAttribute('data-parallax', 'near');
    const reveal = document.createElement('div');
    reveal.setAttribute('data-reveal', '');
    root.append(layer, reveal);
    document.body.append(root);

    const cleanup = mountMotionSystem({ root });
    expect(document.documentElement.dataset.motionMode).toBe('reduced');
    expect(reveal.getAttribute('data-reveal-state')).toBe('visible');
    window.scrollY = 600;
    window.dispatchEvent(new Event('scroll'));
    expect(frames.requestSpy).not.toHaveBeenCalled();
    expect(document.documentElement.dataset.scrollState).toBe('idle');
    expect(document.documentElement.style.getPropertyValue('--scroll-progress')).toBe('0.3750');
    expect(document.documentElement.style.getPropertyValue('--scroll-damped')).toBe('0.3750');
    expect(layer.style.getPropertyValue('--parallax-progress')).toBe('');
    cleanup();
    root.remove();
  });
});

describe('Task 2.6 AppShell 集成', () => {
  it('应用壳层标记动效运行时、路由视图与滚动进度元素，切换路由后更新视图键', async () => {
    const { router } = renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });
    expect(document.documentElement.dataset.motionMode).toBe('full');
    expect(document.documentElement.dataset.motionReady).toBe('true');
    expect(document.querySelector('[data-motion-root="true"]')).toBeTruthy();
    expect(document.querySelector('[data-route-view="/"]')).toBeTruthy();
    expect(screen.getByTestId('scroll-progress')).toBeInTheDocument();
    const heroReveal = document.querySelector('[data-testid="globe-preview"]')?.closest('[data-reveal]');
    expect(heroReveal?.getAttribute('data-reveal-state')).toBe('visible');

    await act(async () => {
      await router.navigate('/museum');
    });
    await screen.findByRole('heading', { level: 1, name: /进入展馆之前/ });
    await waitFor(() => expect(document.querySelector('[data-route-view="/museum"]')).toBeTruthy());
    expect(document.querySelector('[data-route-view="/"]')).toBeNull();
    await waitFor(() => {
      const gates = Array.from(document.querySelectorAll<HTMLElement>('a[data-reveal]'));
      expect(gates.length).toBe(4);
      expect(gates.every((gate) => gate.getAttribute('data-reveal-state') === 'visible')).toBe(true);
    });
  });
});