import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, screen } from '@testing-library/react';
import { detectWebGLSupport, useWebGLSupport } from '../shared/hooks/useWebGLSupport';
import { renderApp } from './renderApp';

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

  it('useWebGLSupport 反映检测结果', () => {
    getContextMock.mockReturnValue(null);
    expect(renderHook(() => useWebGLSupport()).result.current).toBe(false);

    getContextMock.mockReturnValue({});
    expect(renderHook(() => useWebGLSupport()).result.current).toBe(true);
  });

  it('没有 WebGL 时首页仍完整渲染静态几何预览并给出降级提示', async () => {
    getContextMock.mockReturnValue(null);
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    expect(screen.getByTestId('globe-preview')).toBeInTheDocument();
    expect(screen.getByTestId('webgl-status')).toHaveTextContent('WebGL 不可用 · 已按静态降级路径呈现');
    expect(screen.getByText(/非实时地图 · 仅静态球体几何预览/)).toBeInTheDocument();
  });

  it('WebGL 可用时仍使用静态几何预览，并标明可用状态', async () => {
    getContextMock.mockReturnValue({});
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    expect(screen.getByTestId('globe-preview')).toBeInTheDocument();
    expect(screen.getByTestId('webgl-status')).toHaveTextContent('WebGL 可用 · 当前仍为静态几何预览');
  });
});
