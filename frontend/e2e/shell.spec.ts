import { expect, test } from '@playwright/test';

test.describe('ATLAS 壳层关键路径', () => {
  test('根路径即地球画布：主标题、静态预览、状态与无横向溢出', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();
    await expect(page.getByTestId('globe-preview')).toBeVisible();
    await expect(page.getByTestId('webgl-status')).toContainText(/WebGL 2 (可用|不可用)/);
    await expect(page.getByRole('group', { name: '场景控制壳层预览' })).toContainText('待接入');

    const overflow = await page.evaluate(() => ({
      docWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    }));
    expect(overflow.docWidth).toBeLessThanOrEqual(overflow.viewportWidth + 1);
    expect(pageErrors).toEqual([]);
  });

  test('首焦「跳到主要内容」，快捷键打开搜索、过滤、跳转并关闭', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // 第一次 Tab 聚焦跳过链接。
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: '跳到主要内容' })).toBeFocused();

    // Ctrl/⌘ + K 打开浮层并聚焦输入框。
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    const dialogInput = dialog.getByRole('searchbox', { name: /搜索壳层页面/ });
    await expect(dialogInput).toBeFocused();

    await dialogInput.fill('展馆');
    await expect(dialog.locator('a[href="/museum"]')).toBeVisible();
    await dialog.locator('a[href="/museum"]').click();
    await expect(page).toHaveURL(/\/museum$/);
    await expect(page.getByRole('heading', { level: 1, name: /进入展馆之前/ })).toBeVisible();
    await expect(dialog).toHaveCount(0);
  });

  test('Esc 关闭搜索浮层并把焦点还原到触发按钮', async ({ page }) => {
    await page.goto('/');
    const trigger = page.locator('button[aria-label^="打开壳层搜索"]:visible').first();
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('searchbox')).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('搜索 Enter 前往 /search?q=… 并保留查询词', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await dialog.getByRole('searchbox').fill('城市');
    await dialog.getByRole('searchbox').press('Enter');

    await expect(page).toHaveURL(/\/search\?q=/);
    await expect(page.getByRole('heading', { level: 1, name: /把想看的世界/ })).toBeVisible();
    await expect(dialog).toHaveCount(0);
    const mainSearch = page.getByRole('main').getByRole('searchbox', { name: /搜索壳层页面/ });
    await expect(mainSearch).toHaveValue('城市');
    await expect(page.getByRole('main')).toContainText('城市探索入口');
  });

  test('受保护页面只展示边界，登录与注册不提供虚假表单', async ({ page }) => {
    await page.goto('/me');
    await expect(page.getByRole('heading', { level: 1, name: '我的图集' })).toBeVisible();
    const returnLink = page.getByRole('link', { name: '前往登录入口' });
    await expect(returnLink).toHaveAttribute('href', '/login?returnTo=%2Fme');

    await page.goto('/login?returnTo=%2Fme');
    await expect(page.getByRole('heading', { level: 1, name: '欢迎回到图集。' })).toBeVisible();
    await expect(page.locator('input, textarea, select')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /登录|提交|注册/ })).toHaveCount(0);
    await expect(page.locator('strong', { hasText: '/me' })).toBeVisible();

    await page.goto('/login?returnTo=//evil.example');
    await expect(page.locator('strong', { hasText: '/me' })).toBeVisible();
    await expect(page.getByRole('main')).not.toContainText('evil.example');
  });

  test('音乐展馆保持 Coming Soon，不含播放器、试听或上传', async ({ page }) => {
    await page.goto('/museum/music');
    await expect(page.getByRole('heading', { level: 1, name: /音乐展馆，\s*即将开放/ })).toBeVisible();
    await expect(page.getByTestId('music-coming-soon')).toContainText(/Coming Soon/i);
    await expect(page.locator('audio, video')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /播放|试听|上传|下载|收藏/ })).toHaveCount(0);
  });

  test('403 / 404 / 500 文案分离、不暴露堆栈，P2 路由不开放', async ({ page }) => {
    await page.goto('/no-such-page');
    await expect(page.getByRole('heading', { level: 1, name: /这一页还没有被画进图集/ })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('404');
    await expect(page.getByRole('main')).not.toContainText(/at .*\.(tsx|ts|java):\d+/);

    await page.goto('/403');
    await expect(page.getByRole('heading', { level: 1, name: /这扇门需要另一把钥匙/ })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('403');

    await page.goto('/500');
    await expect(page.getByRole('heading', { level: 1, name: /页面在绘制途中暂时停笔/ })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('500');

    // P2 入口不应可访问，而是落入 404。
    await page.goto('/create');
    await expect(page.getByRole('heading', { level: 1, name: /这一页还没有被画进图集/ })).toBeVisible();
    await page.goto('/me/settings');
    await expect(page.getByRole('heading', { level: 1, name: /这一页还没有被画进图集/ })).toBeVisible();
  });

  test('独立管理后台壳层展示权限边界与无数据空态', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { level: 1, name: /运营与治理/ })).toBeVisible();
    await expect(page.getByRole('banner')).toContainText('后台壳层预览');
    await expect(page.getByRole('main')).toContainText('权限系统待接入');
    await expect(page.getByRole('link', { name: /返回公众站/ }).first()).toHaveAttribute('href', '/');

    await page.goto('/admin/moderation');
    await expect(page.getByRole('heading', { level: 1, name: '内容审核' })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('审核队列尚未接入');
    await expect(page.getByRole('button', { name: /^(通过|驳回)/ })).toHaveCount(0);

    await page.goto('/admin/audit');
    await expect(page.getByRole('heading', { level: 1, name: '审计日志' })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('日志查询尚未接入');
  });

  test('关于页展示壳层边界与后端骨架探测状态', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: /仍在搭建/ })).toBeVisible();
    await expect(page.getByTestId('backend-health')).toContainText(/后端骨架在线|未检测到后端骨架/, { timeout: 10_000 });
    await expect(page.getByRole('main')).toContainText('不包含城市');
  });

  test('数据与来源页定义四种状态且不伪造来源台账', async ({ page }) => {
    await page.goto('/sources');
    await expect(page.getByRole('heading', { level: 1, name: /每一条数据/ })).toBeVisible();
    for (const status of ['实时', '延迟', '历史', 'Demo']) {
      await expect(page.getByRole('main')).toContainText(status);
    }
    await expect(page.getByRole('main')).toContainText(/尚无公开来源条目|尚未接入/);
  });

  test('减少动态效果偏好下仍可完成搜索与导航', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('searchbox').fill('时间轴');
    await dialog.getByRole('searchbox').press('Enter');
    await expect(page).toHaveURL(/\/search\?q=/);
    await expect(dialog).toHaveCount(0);
  });
});
