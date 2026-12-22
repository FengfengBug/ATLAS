import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppErrorBoundary } from '../app/AppErrorBoundary';

function Boom(): never {
  throw new Error('secret stack /internal/path');
}

describe('AppErrorBoundary', () => {
  it('捕获渲染错误并展示稳定的 500 壳层，不泄漏错误详情', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { container } = render(
      <AppErrorBoundary>
        <Boom />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole('heading', { level: 1, name: '页面暂时无法显示。' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '重新加载页面' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '回到首页' })).toHaveAttribute('href', '/');
    expect(container.textContent).not.toContain('secret stack');
    expect(container.textContent).not.toContain('/internal/path');
    expect(container.querySelector('pre')).toBeNull();
    expect(consoleSpy).toHaveBeenCalled();
  });
});
