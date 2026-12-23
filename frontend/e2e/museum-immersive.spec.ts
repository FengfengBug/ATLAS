import { expect, test, type Page } from '@playwright/test';

const REAL_PATH = '/museum/real/venues/prototype-venue/exhibitions/prototype-exhibition';
const VIRTUAL_PATH = '/museum/virtual/prototype-pavilion';

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

function trackHallChunks(page: Page) {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (/VirtualHall3D-.*\.js/.test(request.url())) requests.push(request.url());
  });
  return requests;
}

async function disableWebGL2(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function patched(
      this: HTMLCanvasElement,
      type: unknown,
      ...args: unknown[]
    ) {
      if (typeof type === 'string' && type.toLowerCase() === 'webgl2') return null;
      return (original as (...params: unknown[]) => RenderingContext | null).call(this, type, ...args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
}

async function installSaveData(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      get: () => ({ saveData: true }),
    });
  });
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

async function enterSpace(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
  await page.getByTestId('view-space').click();
  const overlay = page.getByTestId('virtual-space-overlay');
  await expect(overlay).toBeVisible();
  const canvas = page.locator('[data-testid="virtual-hall-3d"] canvas');
  await expect(canvas).toHaveCount(1, { timeout: 15_000 });
  await expect(canvas).toHaveAttribute('role', 'img');
  return overlay;
}

test.describe('Task 2.8 MUSEUM 沉浸展馆原型', () => {
  test('MUSEUM 总览与真实/虚拟空态页提供明确的原型入口', async ({ page }) => {
    await page.goto('/museum');
    const links = page.getByTestId('museum-prototype-links').getByRole('link');
    await expect(links).toHaveCount(2);
    const hrefs = await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href')),
    );
    expect(hrefs).toEqual([REAL_PATH, VIRTUAL_PATH]);

    await page.goto('/museum/real');
    await expect(page.getByTestId('museum-prototype-cta')).toHaveAttribute('href', REAL_PATH);
    await page.goto('/museum/virtual');
    await expect(page.getByTestId('museum-prototype-cta')).toHaveAttribute('href', VIRTUAL_PATH);
  });

  test('真实展览导览原型：章节、图版、文字视图与结构披露', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(REAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('真实展览导览');
    await expect(page.getByText(/结构样张：本页不指向任何真实场馆/)).toBeVisible();

    const chapterNav = page.getByRole('navigation', { name: '导览章节' });
    await expect(chapterNav.getByRole('button')).toHaveCount(3);
    await chapterNav.getByRole('button', { name: /入口：先看见来源/ }).click();
    await expect(page.getByTestId('real-plate-detail')).toContainText('R-01');

    await chapterNav.getByRole('button', { name: /展厅：让作品之间留出距离/ }).click();
    await expect(page).toHaveURL(/chapter=2/);
    await expect(page.getByRole('heading', { level: 3 })).toContainText('展厅：让作品之间留出距离。');
    await expect(page.getByTestId('real-plate-detail')).toContainText('R-03');

    await page.getByRole('button', { name: '查看图版 R-04 作品与题注 说明' }).click();
    await expect(page.getByTestId('real-plate-detail')).toContainText('R-04');
    await expect(page.getByTestId('real-plate-detail')).toContainText('作品与题注');
    await expect(page.getByTestId('real-plate-detail')).toContainText('待 Task 6.1 接入真实数据');

    await page.getByRole('button', { name: '文字视图', exact: true }).click();
    await expect(page).toHaveURL(/view=text/);
    const chapter = page.getByTestId('real-guide-chapter');
    await expect(chapter).toHaveAttribute('data-view', 'text');
    await expect(chapter.getByRole('img')).toHaveCount(0);
    await expect(chapter.getByRole('listitem')).toHaveCount(2);
    await expect(page.getByText('来源与权利，留在导览里。')).toBeVisible();

    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('真实沉浸导览：焦点陷阱、方向键切章、退出按钮与 Esc 归还焦点', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '沉浸层键盘与焦点流程在桌面项目验证');
    const errors = collectErrors(page);
    await page.goto(`${REAL_PATH}?chapter=2&view=text`);
    await expect(page.getByTestId('real-guide-chapter')).toHaveAttribute('data-view', 'text');

    const trigger = page.getByTestId('enter-real-immersive');
    await trigger.click();
    const dialog = page.getByTestId('real-immersive');
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await expect(page.locator('[data-focus-mode="true"]')).toHaveCount(1);
    await expect(page.locator('[data-shell-region="rail"]')).toBeHidden();

    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/chapter=3/);
    await expect(dialog.getByRole('heading', { level: 2 })).toContainText('离场：退出也是导览的一部分。');
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/chapter=2/);

    await page.keyboard.press('Shift+Tab');
    const focusInside = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="real-immersive"]');
      return Boolean(root && document.activeElement && root.contains(document.activeElement));
    });
    expect(focusInside).toBe(true);

    await dialog.getByRole('button', { name: '画廊', exact: true }).click();
    await expect(dialog).toHaveAttribute('data-view', 'gallery');
    await expect(dialog.getByRole('img', { name: /图版 R-03/ })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await expect(page.locator('[data-focus-mode="true"]')).toHaveCount(0);
    await expect(page.locator('[data-shell-region="rail"]')).toBeVisible();

    await trigger.click();
    const secondDialog = page.getByTestId('real-immersive');
    await expect(secondDialog).toBeFocused();
    await page.getByTestId('exit-real-immersive').click();
    await expect(secondDialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('虚拟展馆画廊、四主题、作品面板与文字等价视图', async ({ page }) => {
    const errors = collectErrors(page);
    const chunks = trackHallChunks(page);
    await page.goto(VIRTUAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
    await expect(page.getByTestId('curated-badge')).toContainText('用户策展 · 虚拟展馆');
    await expect(page.getByTestId('virtual-pavilion-page')).toHaveAttribute(
      'data-museum-theme',
      'ink-mineral',
    );
    await expect(page.getByTestId('space-capability-note')).toContainText(/空间展厅(可用|当前不可用)/);
    for (const order of ['01', '02', '03', '04', '05']) {
      await expect(page.getByTestId(`work-card-work-${order}`)).toBeVisible();
    }
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);

    await page.getByTestId('work-card-work-02').click();
    await expect(page).toHaveURL(/work=work-02/);
    const detail = page.getByTestId('virtual-work-detail');
    await expect(detail.getByRole('heading', { level: 3 })).toContainText('盐霜');
    await expect(detail.getByRole('img', { name: /盐霜/ })).toBeVisible();
    await expect(detail).toContainText('权利声明：原创抽象样张');
    await expect(detail).toContainText('ATLAS 原型策展组（非真实用户）');

    await detail.getByRole('button', { name: /下一件/ }).click();
    await expect(page).toHaveURL(/work=work-03/);
    await expect(detail.getByRole('heading', { level: 3 })).toContainText('沉积页');
    await detail.getByRole('button', { name: '关闭作品说明' }).click();
    await expect(detail).toHaveCount(0);
    await expect(page).not.toHaveURL(/work=work-03/);
    await expect(page.getByTestId('work-card-work-03')).toBeFocused();

    await page.getByTestId('theme-plaster').click();
    await expect(page).toHaveURL(/theme=plaster/);
    await expect(page.getByTestId('virtual-pavilion-page')).toHaveAttribute(
      'data-museum-theme',
      'plaster',
    );
    const stageBg = await page
      .getByTestId('virtual-pavilion-page')
      .evaluate((node) => window.getComputedStyle(node).getPropertyValue('--museum-stage-bg').trim());
    expect(stageBg).toBe('#eee8db');

    await page.getByRole('button', { name: '文字', exact: true }).click();
    await expect(page).toHaveURL(/view=text/);
    await expect(page.getByTestId('virtual-pavilion-page')).toHaveAttribute('data-museum-theme', 'plaster');
    for (const order of ['01', '02', '03', '04', '05']) {
      await expect(page.getByTestId(`work-text-work-${order}`)).toBeVisible();
    }
    await page.getByTestId('work-text-work-04').click();
    await expect(page).toHaveURL(/work=work-04/);
    const textDetail = page.getByTestId('virtual-work-detail');
    await expect(textDetail.getByRole('heading', { level: 3 })).toContainText('回声井');
    await expect(textDetail.getByRole('img')).toHaveCount(0);
    await expect(textDetail).toContainText('权利声明');

    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    expect(chunks).toEqual([]);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('空间展厅按需加载：chunk 请求、画布比例、热点、拖拽、键盘、自动巡游与退出', async ({
    page,
  }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), 'Three 空间展厅在桌面项目验证');
    const errors = collectErrors(page);
    const chunks = trackHallChunks(page);
    await page.goto(VIRTUAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
    await expect(page.getByTestId('space-capability-note')).toContainText('空间展厅可用');
    expect(chunks).toHaveLength(0);
    await expect(page.locator('canvas')).toHaveCount(0);

    const overlay = await enterSpace(page);
    await expect(overlay).toBeFocused();
    expect(chunks.length).toBeGreaterThanOrEqual(1);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await expect(page.locator('[data-shell-region="rail"]')).toBeHidden();
    await expect(page.getByRole('button', { name: /在空间中查看第 \d 件作品/ })).toHaveCount(5);

    const geometry = await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="virtual-hall-3d"] canvas');
      const overlayNode = document.querySelector<HTMLElement>('[data-testid="virtual-space-overlay"]');
      if (!canvas || !overlayNode) return null;
      const canvasBox = canvas.getBoundingClientRect();
      const overlayBox = overlayNode.getBoundingClientRect();
      return {
        canvasWidth: canvasBox.width,
        canvasHeight: canvasBox.height,
        overlayHeight: overlayBox.height,
        canvasCount: document.querySelectorAll('canvas').length,
      };
    });
    expect(geometry).not.toBeNull();
    if (geometry) {
      expect(geometry.canvasCount).toBe(1);
      expect(geometry.canvasWidth).toBeGreaterThan(500);
      expect(geometry.canvasHeight).toBeGreaterThan(300);
      expect(geometry.canvasHeight).toBeLessThan(geometry.overlayHeight * 0.92);
    }

    const hotspotOne = page.getByRole('button', { name: /在空间中查看第 1 件作品 潮线/ });
    await hotspotOne.click();
    await expect(page).toHaveURL(/work=work-01/);
    const workPanel = page.getByTestId('space-work-panel');
    await expect(workPanel.getByRole('heading', { level: 3 })).toContainText('潮线');
    await expect(workPanel).toContainText('WORK 01 / 05 · 当前作品');
    await expect(workPanel).toContainText('上传者 · ATLAS 原型策展组（非真实用户）');

    const beforeDrag = await hotspotOne.boundingBox();
    const canvasBox = await page.locator('[data-testid="virtual-hall-3d"] canvas').boundingBox();
    expect(beforeDrag).not.toBeNull();
    expect(canvasBox).not.toBeNull();
    if (!beforeDrag || !canvasBox) return;
    const dragX = canvasBox.x + canvasBox.width / 2;
    const dragY = canvasBox.y + canvasBox.height / 2;
    await page.mouse.move(dragX, dragY);
    await page.mouse.down();
    await page.mouse.move(dragX - 190, dragY + 24, { steps: 12 });
    await page.mouse.up();
    await expect
      .poll(async () => {
        const current = await hotspotOne.boundingBox();
        if (!current) return 0;
        return Math.abs(current.x - beforeDrag.x) + Math.abs(current.y - beforeDrag.y);
      }, { timeout: 4_000 })
      .toBeGreaterThan(8);

    await page.getByTestId('toggle-auto-tour').click();
    const tourButton = page.getByTestId('toggle-auto-tour');
    await expect(tourButton).toHaveAttribute('aria-pressed', 'true');
    await expect(tourButton).toContainText('暂停自动巡游');
    await expect(overlay).toContainText('自动巡游中 · 约每 4.8 秒');
    await expect(page).toHaveURL(/work=work-02/, { timeout: 9_000 });
    await expect(workPanel.getByRole('heading', { level: 3 })).toContainText('盐霜');
    await tourButton.click();
    await expect(tourButton).toHaveAttribute('aria-pressed', 'false');
    await expect(tourButton).toContainText('开始自动巡游');

    const beforeKey = await hotspotOne.boundingBox();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    if (beforeKey) {
      await expect
        .poll(async () => {
          const current = await hotspotOne.boundingBox();
          if (!current) return 0;
          return Math.abs(current.x - beforeKey.x) + Math.abs(current.y - beforeKey.y);
        }, { timeout: 4_000 })
        .toBeGreaterThan(4);
    }

    await page.keyboard.press('Escape');
    await expect(overlay).toHaveCount(0);
    await expect(page.getByTestId('view-space')).toBeFocused();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await expect(page.locator('[data-testid="virtual-hall-3d"]')).toHaveCount(0);
    await expect(page.locator('[data-focus-mode="true"]')).toHaveCount(0);
    await expect(page.getByTestId('work-card-work-02')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('空间展厅上下文丢失后卸载 3D、禁用控制并可重试恢复', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), 'WebGL 上下文恢复流程在桌面项目验证');
    await page.goto(VIRTUAL_PATH);
    const overlay = await enterSpace(page);
    await expect(overlay).toBeFocused();

    const canvas = page.locator('[data-testid="virtual-hall-3d"] canvas');
    await expect(canvas).toHaveAttribute('role', 'img');
    await canvas.evaluate((node) =>
      node.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
    );
    await expect(page.getByTestId('space-context-lost-fallback')).toBeVisible();
    await expect(page.locator('[data-testid="virtual-hall-3d"] canvas')).toHaveCount(0);
    await expect(page.getByTestId('toggle-auto-tour')).toBeDisabled();
    await expect(page.getByRole('button', { name: /↑ 前移/ })).toBeDisabled();
    await expect(page.getByRole('button', { name: '重置视角' })).toBeDisabled();
    await expect(overlay).toBeVisible();

    await page.getByRole('button', { name: /重试空间展厅/ }).click();
    await expect(page.locator('[data-testid="virtual-hall-3d"] canvas')).toHaveCount(1, {
      timeout: 15_000,
    });
    await expect(page.getByTestId('space-context-lost-fallback')).toHaveCount(0);
    await expect(page.getByTestId('toggle-auto-tour')).toBeEnabled();
    await expect(page.getByRole('button', { name: /↑ 前移/ })).toBeEnabled();

    await page.keyboard.press('Escape');
    await expect(overlay).toHaveCount(0);
  });

  test('空间展厅 chunk 加载失败时进入错误边界并可返回画廊', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '动态块加载失败降级在桌面项目验证');
    await page.route(/VirtualHall3D-.*\.js/, (route) => route.abort());
    await page.goto(VIRTUAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
    await page.getByTestId('view-space').click();
    const overlay = page.getByTestId('virtual-space-overlay');
    await expect(overlay).toBeVisible();
    await expect(page.getByTestId('space-error-fallback')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('space-error-fallback')).toContainText('空间展厅加载失败');
    await expect(overlay).toBeVisible();
    await page.getByRole('button', { name: '返回画廊视图' }).click();
    await expect(overlay).toHaveCount(0);
    await expect(page).not.toHaveURL(/view=space/);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await expect(page.getByTestId('work-card-work-01')).toBeVisible();
  });

  test('移动端与平板：空间展厅不请求 3D chunk，仅显示能力说明', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('desktop'), '移动端与平板降级仅在非桌面项目验证');
    const chunks = trackHallChunks(page);
    await page.goto(VIRTUAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
    await expect(page.getByTestId('space-capability-note')).toContainText('空间展厅当前不可用');
    await expect(page.getByTestId('space-capability-note')).toContainText('移动端默认保持画廊视图');
    await page.getByTestId('view-space').click();
    await expect(page.getByTestId('space-blocked-reason')).toContainText('移动端默认保持画廊视图');
    await expect(page.getByTestId('virtual-space-overlay')).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(chunks).toEqual([]);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });

  test('减少动态效果：URL 带 view=space 自动退回画廊且不请求 3D chunk', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), 'reduced-motion 降级在桌面项目验证');
    const chunks = trackHallChunks(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${VIRTUAL_PATH}?view=space`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
    await expect(page.getByTestId('space-capability-note')).toContainText('减少动态效果');
    await expect.poll(() => page.url()).not.toContain('view=space');
    await expect(page.getByTestId('virtual-space-overlay')).toHaveCount(0);
    expect(chunks).toEqual([]);
    await expect(page.locator('canvas')).toHaveCount(0);
  });

  test('省流量模式：空间展厅不请求 3D chunk 并说明原因', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), 'saveData 降级在桌面项目验证');
    const chunks = trackHallChunks(page);
    await installSaveData(page);
    await page.goto(VIRTUAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
    await expect(page.getByTestId('space-capability-note')).toContainText('省流量');
    await page.getByTestId('view-space').click();
    await expect(page.getByTestId('space-blocked-reason')).toContainText('省流量');
    await expect(page.getByTestId('virtual-space-overlay')).toHaveCount(0);
    expect(chunks).toEqual([]);
  });

  test('无 WebGL 2：空间展厅不请求 3D chunk 并说明原因', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), 'WebGL2 降级在桌面项目验证');
    const chunks = trackHallChunks(page);
    await disableWebGL2(page);
    await page.goto(VIRTUAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('潮线之间');
    await expect(page.getByTestId('space-capability-note')).toContainText('WebGL 2');
    await page.getByTestId('view-space').click();
    await expect(page.getByTestId('space-blocked-reason')).toContainText('WebGL 2');
    await expect(page.getByTestId('virtual-space-overlay')).toHaveCount(0);
    expect(chunks).toEqual([]);
    await expect(page.locator('canvas')).toHaveCount(0);
  });
});