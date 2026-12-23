import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { renderApp } from './renderApp';
import { Button, ButtonAnchor, ButtonLink } from '../shared/components/Button';
import { ContextBreadcrumb } from '../shared/components/ContextBreadcrumb';
import { IconButton } from '../shared/components/IconButton';
import { Kbd } from '../shared/components/Kbd';
import { ModuleTabs, type ModuleTabItem } from '../shared/components/ModuleTabs';
import { SceneDock, SceneDockDivider, SceneDockItem, SceneDockLink } from '../shared/components/SceneDock';
import { StatusChip } from '../shared/components/StatusChip';
import { ArrowLeftIcon, SearchIcon } from '../shared/components/Icons';

function renderWithRouter(element: ReactNode, initialEntries: string[] = ['/']) {
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries });
  return render(<RouterProvider router={router} />);
}

describe('基础交互组件', () => {
  it('Button 默认 type=button，loading 时禁用并标记 aria-busy', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button onClick={onClick} variant="primary">
        重新加载
      </Button>,
    );

    const button = screen.getByRole('button', { name: '重新加载' });
    expect(button).toHaveAttribute('type', 'button');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} variant="primary" loading>
        重新加载
      </Button>,
    );
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ButtonLink 与 ButtonAnchor 保持链接语义', () => {
    renderWithRouter(
      <>
        <ButtonLink to="/target" variant="accent">
          前往目标
        </ButtonLink>
        <ButtonAnchor href="/fallback" variant="ghost">
          备用入口
        </ButtonAnchor>
      </>,
    );

    expect(screen.getByRole('link', { name: '前往目标' })).toHaveAttribute('href', '/target');
    expect(screen.getByRole('link', { name: '备用入口' })).toHaveAttribute('href', '/fallback');
  });

  it('IconButton 使用 label 提供可访问名称，Kbd 保持键盘语义', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <IconButton label="打开搜索" onClick={onClick}>
          <SearchIcon />
        </IconButton>
        <Kbd size="sm">Esc</Kbd>
      </>,
    );

    const button = screen.getByRole('button', { name: '打开搜索' });
    expect(button).toHaveAttribute('type', 'button');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Esc').tagName).toBe('KBD');
  });
});

describe('导航组件', () => {
  it('ContextBreadcrumb 在不超过 4 级时完整显示，并标记当前页', () => {
    const items = [
      { label: 'ATLAS 地球', to: '/' },
      { label: 'ROAM 城市', to: '/roam' },
      { label: '城市', to: '/roam/cities' },
      { label: '武汉', to: '/roam/cities/wuhan' },
    ];
    renderWithRouter(<ContextBreadcrumb items={items} />);

    const nav = screen.getByRole('navigation', { name: '面包屑' });
    expect(within(nav).getAllByRole('link')).toHaveLength(3);
    expect(within(nav).getByText('武汉')).toHaveAttribute('aria-current', 'page');
    expect(within(nav).queryByRole('button', { name: '展开完整面包屑' })).toBeNull();
  });

  it('ContextBreadcrumb 超过 4 级时折叠中间层级，并可按按钮展开', async () => {
    const user = userEvent.setup();
    const items = [
      { label: '第一层', to: '/' },
      { label: '第二层', to: '/two' },
      { label: '第三层', to: '/three' },
      { label: '第四层', to: '/four' },
      { label: '第五层', to: '/five' },
      { label: '第六层', to: '/six' },
    ];
    renderWithRouter(<ContextBreadcrumb items={items} />);

    expect(screen.getByRole('link', { name: '第一层' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '第五层' })).toBeInTheDocument();
    expect(screen.getByText('第六层')).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByText('第二层')).toBeNull();
    expect(screen.queryByText('第四层')).toBeNull();

    await user.click(screen.getByRole('button', { name: '展开完整面包屑' }));
    expect(screen.getByRole('link', { name: '第二层' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '第四层' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '展开完整面包屑' })).toBeNull();
  });

  it('ModuleTabs 最多显示 5 项，支持禁用项与当前激活态', () => {
    const items: ModuleTabItem[] = [
      { to: '/tab-1', label: '第一项', index: '01' },
      { to: '/tab-2', label: '第二项', index: '02', badge: '新' },
      { to: '/tab-3', label: '第三项', index: '03', disabled: true },
      { to: '/tab-4', label: '第四项', index: '04' },
      { to: '/tab-5', label: '第五项', index: '05' },
      { to: '/tab-6', label: '第六项', index: '06' },
    ];
    renderWithRouter(<ModuleTabs items={items} label="Module Sections" ariaLabel="模块分区" />, ['/tab-2']);

    const nav = screen.getByRole('navigation', { name: '模块分区' });
    expect(within(nav).getAllByRole('link')).toHaveLength(4);
    expect(within(nav).queryByText('第六项')).toBeNull();
    expect(within(nav).getByRole('link', { name: /第二项/ })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByText('第三项').closest('[aria-disabled="true"]')).not.toBeNull();
    expect(within(nav).getByText('· 新')).toBeInTheDocument();
  });

  it('SceneDock 保持分组语义、状态说明与来源链接', () => {
    renderWithRouter(
      <SceneDock label="场景控制壳层预览">
        <SceneDockItem icon={<SearchIcon />} label="图层" ariaLabel="图层：待接入">
          <StatusChip tone="pending">待接入</StatusChip>
        </SceneDockItem>
        <SceneDockDivider />
        <SceneDockLink to="/sources" icon={<SearchIcon />} trailing={<ArrowLeftIcon />}>
          图例与来源
        </SceneDockLink>
      </SceneDock>,
    );

    const group = screen.getByRole('group', { name: '场景控制壳层预览' });
    expect(group).toHaveAttribute('data-glass-tone', 'light');
    expect(within(group).getByLabelText('图层：待接入')).toHaveTextContent('待接入');
    expect(within(group).getByRole('link', { name: '图例与来源' })).toHaveAttribute('href', '/sources');
  });

  it('SceneDock 支持深色玻璃材质并保持分组语义', () => {
    renderWithRouter(
      <SceneDock label="深色场景控制" tone="dark">
        <SceneDockItem icon={<SearchIcon />} label="图层">
          <StatusChip tone="pending" onDark>
            待接入
          </StatusChip>
        </SceneDockItem>
      </SceneDock>,
    );

    const group = screen.getByRole('group', { name: '深色场景控制' });
    expect(group).toHaveAttribute('data-glass-tone', 'dark');
    expect(group).toHaveClass('glassSurface');
    expect(within(group).getByText('待接入')).toBeInTheDocument();
  });

  it('搜索浮层打开时在壳层标记挂起底层玻璃，并给浮层独立玻璃层标记', async () => {
    const user = userEvent.setup();
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const shell = document.querySelector('[data-world="atlas"]');
    expect(shell).not.toHaveAttribute('data-search-open');

    await user.click(screen.getAllByRole('button', { name: /打开壳层搜索/ })[0]);
    const dialog = await screen.findByRole('dialog', { name: '壳层搜索' });
    expect(dialog).toHaveClass('glassSurface', 'glassOverlay');
    await waitFor(() => expect(shell).toHaveAttribute('data-search-open', 'true'));

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '壳层搜索' })).not.toBeInTheDocument());
    await waitFor(() => expect(shell).not.toHaveAttribute('data-search-open'));
  });

  it('移动端顶栏在子页面提供回到当前世界首页的返回链接', async () => {
    renderApp(['/museum/real']);
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getByRole('link', { name: '返回MUSEUM 展馆首页' })).toHaveAttribute('href', '/museum');
  });
});
