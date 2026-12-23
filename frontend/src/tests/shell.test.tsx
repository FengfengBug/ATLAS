import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ROUTES_BY_ID } from '../app/routeManifest';
import { renderApp } from './renderApp';

const FORBIDDEN_LINK_PREFIXES = [
  '/reset-password',
  '/me/settings',
  '/collections/',
  '/u/',
  '/create',
  '/me/subscriptions',
  '/me/notifications',
  '/chronicle/topics',
  '/admin/content',
  '/admin/users',
  '/admin/operations',
  '/admin/sources',
];

describe('AppShell 与导航壳层', () => {
  it('根路径即 ATLAS 地球画布，并呈现桌面/移动端导航与跳过链接', async () => {
    renderApp(['/']);

    const heading = await screen.findByRole('heading', { level: 1, name: /读懂地球/ });
    expect(heading).toBeInTheDocument();
    expect(document.title).toBe('ATLAS 地球画布 · ATLAS');

    const skip = screen.getByRole('link', { name: '跳到主要内容' });
    expect(skip).toHaveAttribute('href', '#main-content');

    const rail = screen.getByRole('complementary', { name: 'ATLAS 世界导航' });
    const earthLink = within(rail).getByRole('link', { name: /^ATLAS 地球 —/ });
    expect(earthLink).toHaveAttribute('aria-current', 'page');

    const mobileNav = screen.getByRole('navigation', { name: '移动端世界导航' });
    expect(within(mobileNav).getAllByRole('link')).toHaveLength(5);
    expect(within(mobileNav).getByRole('link', { name: /^ATLAS 地球 —/ })).toHaveAttribute('aria-current', 'page');

    expect(screen.getByTestId('globe-preview')).toHaveAttribute('data-atlas-globe', 'true');
    expect(screen.getByTestId('webgl-status')).toHaveTextContent('WebGL 2 不可用');
    expect(screen.getByRole('group', { name: '场景控制壳层预览' })).toBeInTheDocument();
  });

  it('点击世界导航会切换路由、标题、激活态，并把焦点移到主内容', async () => {
    const user = userEvent.setup();
    const { router } = renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const rail = screen.getByRole('complementary', { name: 'ATLAS 世界导航' });
    await user.click(within(rail).getByRole('link', { name: /ROAM 城市/ }));

    await screen.findByRole('heading', { level: 1, name: /城市，是可以被阅读的尺度/ });
    expect(router.state.location.pathname).toBe('/roam');
    expect(document.title).toBe('城市探索入口 · ATLAS');
    expect(within(rail).getByRole('link', { name: /^ROAM 城市 —/ })).toHaveAttribute('aria-current', 'page');
    expect(within(rail).getByRole('link', { name: /^ATLAS 地球 —/ })).not.toHaveAttribute('aria-current');

    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
  });

  it('移动端底部世界栏可进入展馆，并保持五项结构', async () => {
    const user = userEvent.setup();
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const mobileNav = screen.getByRole('navigation', { name: '移动端世界导航' });
    await user.click(within(mobileNav).getByRole('link', { name: /MUSEUM 展馆/ }));

    await screen.findByRole('heading', { level: 1, name: /进入展馆之前/ });
    expect(within(mobileNav).getByRole('link', { name: /^MUSEUM 展馆 —/ })).toHaveAttribute('aria-current', 'page');
  });

  it('公开世界页面不暴露 P2 或 P1 未交付入口', async () => {
    for (const path of ['/', '/roam', '/museum', '/chronicle']) {
      const { unmount } = renderApp([path]);
      await screen.findByRole('heading', { level: 1 });
      const hrefs = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).map((a) => a.getAttribute('href') ?? '');
      for (const href of hrefs) {
        for (const forbidden of FORBIDDEN_LINK_PREFIXES) {
          expect(href.startsWith(forbidden), `${path} 暴露了 ${href}`).toBe(false);
        }
      }
      unmount();
    }
  });

  it('404 页面区分未知路径并可从主区域打开搜索浮层', async () => {
    const user = userEvent.setup();
    renderApp(['/this-route-does-not-exist']);

    await screen.findByRole('heading', { level: 1, name: /这一页还没有被画进图集/ });
    const main = screen.getByRole('main');
    expect(within(main).getAllByText('404').length).toBeGreaterThan(0);

    await user.click(within(main).getByRole('button', { name: /打开壳层搜索/ }));
    expect(await screen.findByRole('dialog', { name: '壳层搜索' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '壳层搜索' })).not.toBeInTheDocument());
  });

  it('403 与 500 拥有独立文案，且 500 不泄漏堆栈', async () => {
    const first = renderApp(['/403']);
    await screen.findByRole('heading', { level: 1, name: /这扇门需要另一把钥匙/ });
    first.unmount();

    const { container } = renderApp(['/500']);
    await screen.findByRole('heading', { level: 1, name: /页面在绘制途中暂时停笔/ });
    expect(container.querySelector('pre')).toBeNull();
    expect(container.textContent).not.toMatch(/Error:|at Object\.|componentStack/i);
  });

  it('管理后台使用独立壳层，不包含公众世界栏', async () => {
    const user = userEvent.setup();
    renderApp(['/admin']);

    await screen.findByRole('heading', { level: 1, name: /运营与治理/ });
    expect(screen.queryByRole('complementary', { name: 'ATLAS 世界导航' })).toBeNull();
    expect(screen.queryByRole('navigation', { name: '移动端世界导航' })).toBeNull();
    expect(screen.getAllByRole('link', { name: /返回公众站/ })[0]).toHaveAttribute('href', '/');

    const adminNav = screen.getByRole('navigation', { name: '后台分区' });
    await user.click(within(adminNav).getByRole('link', { name: '内容审核' }));
    await screen.findByRole('heading', { level: 1, name: '内容审核' });
    expect(document.title).toContain('ATLAS 管理后台');
    expect(within(adminNav).getByRole('link', { name: '内容审核' })).toHaveAttribute('aria-current', 'page');

    await user.click(within(adminNav).getByRole('link', { name: '审计日志' }));
    await screen.findByRole('heading', { level: 1, name: '审计日志' });
  });

  it('音乐展馆是诚实的 Coming Soon 页面，不含播放器或上传入口', async () => {
    const { container } = renderApp(['/museum/music']);

    await screen.findByRole('heading', { level: 1, name: /音乐展馆，\s*即将开放/ });
    expect(screen.getByTestId('music-coming-soon')).toBeInTheDocument();
    expect(container.querySelector('audio')).toBeNull();
    expect(container.querySelector('video')).toBeNull();
    expect(screen.queryByRole('button', { name: /播放|试听|上传|下载|收藏/ })).toBeNull();
    expect(screen.getByText(/当前明确不包含/)).toBeInTheDocument();
    expect(screen.getByText(/无播放功能/)).toBeInTheDocument();
  });

  it('受保护页面与登录入口只展示壳层边界，并校验返回路径', async () => {
    const me = renderApp(['/me']);
    await screen.findByRole('heading', { level: 1, name: '我的图集' });
    expect(screen.getByRole('link', { name: '前往登录入口' })).toHaveAttribute('href', '/login?returnTo=%2Fme');
    me.unmount();

    const login = renderApp(['/login?returnTo=%2Fme']);
    await screen.findByRole('heading', { level: 1, name: '欢迎回到图集。' });
    expect(screen.getByText('/me', { selector: 'strong' })).toBeInTheDocument();
    expect(screen.getByText(/不包含可用表单/)).toBeInTheDocument();
    login.unmount();

    renderApp(['/register?returnTo=//evil.example']);
    await screen.findByRole('heading', { level: 1, name: '从一张自己的图集开始。' });
    expect(screen.queryByText(/evil\.example/)).toBeNull();
    expect(screen.getByText('/me', { selector: 'strong' })).toBeInTheDocument();
  });

  it('未单独定制的 P0 路由使用统一占位壳层并标明受保护状态', async () => {
    const route = ROUTES_BY_ID.get('G10');
    expect(route).toBeDefined();
    renderApp(['/me/collections']);

    await screen.findByRole('heading', { level: 1, name: route!.pageName });
    expect(screen.getAllByText('G10').length).toBeGreaterThan(0);
    expect(screen.getByText(/未来需要「需要登录」/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /这里现在有什么/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /返回地球画布/ })).toBeInTheDocument();
  });
});
