import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './renderApp';

async function openByShortcut(user: ReturnType<typeof userEvent.setup>) {
  await user.keyboard('{Control>}k{/Control}');
  const dialog = await screen.findByRole('dialog', { name: '壳层搜索' });
  const input = within(dialog).getByRole('searchbox', { name: /搜索壳层页面/ });
  await waitFor(() => expect(input).toHaveFocus());
  return { dialog, input };
}

describe('壳层搜索浮层与 /search', () => {
  it('Ctrl+K 打开搜索、实时过滤壳层索引、点击结果跳转并关闭浮层', async () => {
    const user = userEvent.setup();
    const { router } = renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const { dialog, input } = await openByShortcut(user);
    expect(within(dialog).getByText('显示 18 / 18 个入口')).toBeInTheDocument();

    await user.type(input, '音乐');
    expect(within(dialog).getByRole('link', { name: /音乐展馆/ })).toBeInTheDocument();
    expect(within(dialog).queryByRole('link', { name: /ATLAS 地球画布/ })).toBeNull();

    await user.click(within(dialog).getByRole('link', { name: /音乐展馆/ }));
    await screen.findByRole('heading', { level: 1, name: /音乐展馆，\s*即将开放/ });
    expect(router.state.location.pathname).toBe('/museum/music');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '壳层搜索' })).not.toBeInTheDocument());
  });

  it('Esc 关闭浮层并把焦点还原到打开它的触发按钮', async () => {
    const user = userEvent.setup();
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const trigger = screen.getAllByRole('button', { name: /打开壳层搜索/ })[0];
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog', { name: '壳层搜索' });
    const input = within(dialog).getByRole('searchbox', { name: /搜索壳层页面/ });
    await waitFor(() => expect(input).toHaveFocus());

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '壳层搜索' })).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('在输入框按 Enter 会前往 /search?q=… 并保留查询词', async () => {
    const user = userEvent.setup();
    const { router } = renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const { input } = await openByShortcut(user);
    await user.type(input, '城市{Enter}');

    await waitFor(() => expect(router.state.location.pathname).toBe('/search'));
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('城市');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '壳层搜索' })).not.toBeInTheDocument());

    await screen.findByRole('heading', { level: 1, name: /把想看的世界/ });
    expect(within(screen.getByRole('main')).getByRole('searchbox', { name: /搜索壳层页面/ })).toHaveValue('城市');
    expect(screen.getByText('「城市」尚未进入内容索引')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /城市探索入口/ })).toBeInTheDocument();
  });

  it('Tab 焦点在浮层内部循环，不会逃到背景页面', async () => {
    const user = userEvent.setup();
    renderApp(['/']);
    await screen.findByRole('heading', { level: 1, name: /读懂地球/ });

    const { dialog, input } = await openByShortcut(user);
    const links = within(dialog).getAllByRole('link');
    const lastLink = links[links.length - 1];

    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(lastLink).toHaveFocus();

    await user.keyboard('{Tab}');
    expect(input).toHaveFocus();
  });

  it('/search 支持快捷查询、表单提交与清除查询', async () => {
    const user = userEvent.setup();
    const { router } = renderApp(['/search']);
    await screen.findByRole('heading', { level: 1, name: /把想看的世界/ });

    const quick = screen.getByRole('link', { name: '展馆' });
    expect(quick).toHaveAttribute('href', '/search?q=%E5%B1%95%E9%A6%86');
    await user.click(quick);

    await screen.findByText('「展馆」尚未进入内容索引');
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('展馆');
    expect(screen.getByRole('searchbox', { name: /搜索壳层页面/ })).toHaveValue('展馆');

    await user.click(screen.getByRole('link', { name: '清除查询' }));
    await waitFor(() => expect(router.state.location.search).toBe(''));
    expect(await screen.findByText(/这个搜索壳层现在能做什么/)).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /搜索壳层页面/ })).toHaveValue('');

    const input = screen.getByRole('searchbox', { name: /搜索壳层页面/ });
    await user.type(input, '来源{Enter}');
    await screen.findByText('「来源」尚未进入内容索引');
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('来源');
  });
});
