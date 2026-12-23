import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, screen } from '@testing-library/react';
import {
  detectWebGL2Support,
  detectWebGLSupport,
  useWebGLSupport,
} from '../shared/hooks/useWebGLSupport';
import { renderApp } from './renderApp';

vi.mock('../features/atlas/AtlasGlobeCanvas', () => ({
  default: () => <div data-testid="atlas-globe-canvas-stub" />,
}));

let getContextMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  getContextMock = vi.fn(() => null);
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value: getContextMock,
  });
});

describe('WebGL 能力检测与降级', () => {
  it('检测到上下文时返回 true，缺少上下文或抛错时返回 false', () => {
    getContextMock.mockReturnValue({});
    expect(detectWebGLSupport()).toBe(true);
    expect(getContextMock).toHaveBeenCalledWith('webgl2');

    getContextMock.mockReturnValue(null);
    expect(detectWebGLSupport()).toBe(false);

    getContextMock.mockImplementation(() => {
      throw new Error('webgl blocked');
    });
    expect(detectWebGLSupport()).toBe(false);
  });

  it('WebGL 2 检测只接受 webgl2，不把 WebGL 1 当成可用', () => {
    getContextMock.mockImplementation((type: string) => (type === 'webgl' ? {} : null));
    expect(detectWebGLSupport()).toBe(true);
    expect(detectWebGL2Support()).toBe(false);

    getContextMock.mockImplementation((type: string) => (type === 'webgl2' ? {} : null));
    expect(detectWebGL2Support()).toBe(true);

    getContextMock.mockImplementation(() => {
      throw new Error('webgl blocked');
    });
    expect(detectWebGL2Support()).toBe(false);
  });

  it('useWebGLSupport 反映检测结果', () => {
    getContextMock.mockReturnValue(null);
    expect(renderHook(() => useWebGLSupport()).result.current).toBe(false);

    getContextMock.mockReturnValue({});
    expect(renderHook(() => useWebGLSupport()).result.current).toBe(true);
  });

  it('没有 WebGL 2 时首页完整渲染静态几何预览并给出降级提示', async () => {
    getContextMock.mockReturnValue(null);
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const globe = screen.getByTestId('globe-preview');
    expect(globe).toHaveAttribute('data-globe-phase', 'fallback');
    expect(globe).toHaveAttribute('data-globe-reason', 'no-webgl2');
    expect(screen.getByTestId('globe-static-preview')).toBeInTheDocument();
    expect(screen.getByTestId('webgl-status')).toHaveTextContent('WebGL 2 不可用 · 已按静态降级路径呈现');
    expect(screen.getByTestId('globe-status')).toHaveTextContent('WebGL 2 不可用 · 已切换为静态几何预览');
    expect(screen.queryByTestId('atlas-globe-canvas-stub')).toBeNull();
  });

  it('WebGL 2 可用时进入 MapLibre 懒加载路径，并标明可用状态', async () => {
    getContextMock.mockImplementation((type: string) => (type === 'webgl2' ? {} : null));
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    expect(screen.getByTestId('globe-preview')).toHaveAttribute('data-globe-phase', 'loading');
    expect(screen.getByTestId('webgl-status')).toHaveTextContent('WebGL 2 可用 · MapLibre 三维地球原型');
    expect(await screen.findByTestId('atlas-globe-canvas-stub')).toBeInTheDocument();
  });
});