import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';
import { LightField } from '../shared/components/LightField';
import { computeLightFieldBufferSize } from '../shared/light/lightFieldEngine';
import {
  LIGHT_FIELD_INPUT_EVENT,
  emitLightFieldInput,
  subscribeLightFieldInput,
  type LightFieldInputDetail,
} from '../shared/light/lightFieldBus';

let getContextMock: ReturnType<typeof vi.fn>;

function mockMatchMedia(matcher: (query: string) => boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: matcher(query),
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

beforeEach(() => {
  getContextMock = vi.fn(() => null);
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value: getContextMock,
  });
});

describe('Task 2.5 动态背景与光场原型', () => {
  it('无 WebGL 时降级为静态 CSS 光场，不创建 canvas', async () => {
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const field = screen.getByTestId('light-field');
    expect(field).toHaveAttribute('aria-hidden', 'true');
    expect(field).toHaveAttribute('data-light-field-mode', 'static');
    expect(field).toHaveAttribute('data-light-field-reason', 'no-webgl');
    expect(field.querySelector('canvas')).toBeNull();
    expect(field.querySelector('[data-light-static="no-webgl"]')).not.toBeNull();
    expect(screen.getByText('Shader 光场原型 · 可静态降级')).toBeInTheDocument();
  });

  it('三维地球占用 WebGL 时（suspended）静态让位并标注 globe-active', () => {
    getContextMock.mockReturnValue({});
    render(<LightField suspended />);
    const field = screen.getByTestId('light-field');
    expect(field).toHaveAttribute('data-light-field-mode', 'static');
    expect(field).toHaveAttribute('data-light-field-reason', 'globe-active');
    expect(field.querySelector('canvas')).toBeNull();
    expect(field.querySelector('[data-light-static="globe-active"]')).not.toBeNull();
    expect(getContextMock).not.toHaveBeenCalled();
  });

  it('suspended 与 reduced-motion 同时成立时保留无障碍降级原因且不探测 WebGL', () => {
    mockMatchMedia((query) => query.includes('prefers-reduced-motion'));
    render(<LightField suspended />);
    const field = screen.getByTestId('light-field');
    expect(field).toHaveAttribute('data-light-field-mode', 'static');
    expect(field).toHaveAttribute('data-light-field-reason', 'reduced-motion');
    expect(field.querySelector('[data-light-static="reduced-motion"]')).not.toBeNull();
    expect(getContextMock).not.toHaveBeenCalled();
  });

  it('suspended 解除后重新探测光场能力并可恢复渲染路径', async () => {
    getContextMock.mockReturnValue({});
    const { rerender } = render(<LightField suspended />);
    expect(getContextMock).not.toHaveBeenCalled();
    rerender(<LightField suspended={false} />);
    const field = screen.getByTestId('light-field');
    await waitFor(() => expect(field).toHaveAttribute('data-light-field-reason', 'shader-error'));
    expect(getContextMock).toHaveBeenCalled();
  });

  it('prefers-reduced-motion 下直接静态降级且不请求 WebGL', () => {
    getContextMock.mockReturnValue({});
    mockMatchMedia((query) => query.includes('prefers-reduced-motion'));

    render(<LightField />);
    const field = screen.getByTestId('light-field');
    expect(field).toHaveAttribute('data-light-field-mode', 'static');
    expect(field).toHaveAttribute('data-light-field-reason', 'reduced-motion');
    expect(field.querySelector('canvas')).toBeNull();
    expect(getContextMock).not.toHaveBeenCalled();
  });

  it('prefers-reduced-transparency 下静态降级', () => {
    getContextMock.mockReturnValue({});
    mockMatchMedia((query) => query.includes('prefers-reduced-transparency'));

    render(<LightField />);
    const field = screen.getByTestId('light-field');
    expect(field).toHaveAttribute('data-light-field-mode', 'static');
    expect(field).toHaveAttribute('data-light-field-reason', 'reduced-transparency');
  });

  it('WebGL 上下文不完整时安全回退为静态光场', async () => {
    getContextMock.mockReturnValue({});
    render(<LightField />);
    const field = screen.getByTestId('light-field');

    await waitFor(() => {
      expect(field).toHaveAttribute('data-light-field-mode', 'static');
    });
    expect(field).toHaveAttribute('data-light-field-reason', 'shader-error');
    expect(field).not.toHaveAttribute('data-light-frame-cap');
    expect(field.querySelector('canvas')).toBeNull();
  });

  it('后备缓冲按像素预算与 DPR 上限计算', () => {
    const desktop = computeLightFieldBufferSize(1440, 900, 1);
    expect(desktop.width * desktop.height).toBeLessThanOrEqual(360_000);
    expect(desktop.width / desktop.height).toBeCloseTo(1440 / 900, 1);

    const retina = computeLightFieldBufferSize(1440, 900, 3);
    expect(retina.width * retina.height).toBeLessThanOrEqual(360_000);
    expect(retina.scale).toBeLessThanOrEqual(1.25);

    const mobile = computeLightFieldBufferSize(390, 1400, 3);
    expect(mobile.width * mobile.height).toBeLessThanOrEqual(360_000);
    expect(mobile.width).toBeLessThan(mobile.height);
    expect(mobile.width).toBeGreaterThanOrEqual(100);
  });

  it('输入信号总线可订阅/取消订阅，搜索输入会触发光场脉冲', async () => {
    const events: LightFieldInputDetail[] = [];
    const unsubscribe = subscribeLightFieldInput((detail) => events.push(detail));
    emitLightFieldInput(12);
    expect(events).toEqual([{ length: 12 }]);
    unsubscribe();
    emitLightFieldInput(3);
    expect(events).toHaveLength(1);

    const listener = vi.fn();
    window.addEventListener(LIGHT_FIELD_INPUT_EVENT, listener);
    const user = userEvent.setup();
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const openButtons = screen.getAllByRole('button', { name: /打开壳层搜索/ });
    await user.click(openButtons[0]);
    const searchbox = await screen.findByRole('searchbox');
    await user.type(searchbox, 'mineral');
    expect(listener).toHaveBeenCalled();
    const lastCall = listener.mock.calls[listener.mock.calls.length - 1][0] as CustomEvent<LightFieldInputDetail>;
    expect(lastCall.detail.length).toBeGreaterThan(0);
    window.removeEventListener(LIGHT_FIELD_INPUT_EVENT, listener);
  });
});
