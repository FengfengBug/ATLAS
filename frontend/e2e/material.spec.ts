import { expect, test, type Page } from '@playwright/test';

interface GlassInfo {
  tone: string | null;
  overlay: boolean;
  visible: boolean;
  backdropFilter: string;
  background: string;
  beforeDisplay: string;
  afterDisplay: string;
}

async function auditGlass(page: Page): Promise<GlassInfo[]> {
  return page.evaluate(() => {
    return Array.from(document.querySelectorAll<HTMLElement>('.glassSurface')).map((element) => {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const before = window.getComputedStyle(element, '::before');
      const after = window.getComputedStyle(element, '::after');
      const visible =
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        rect.width > 0 &&
        rect.height > 0 &&
        element.getClientRects().length > 0;
      return {
        tone: element.getAttribute('data-glass-tone'),
        overlay: element.classList.contains('glassOverlay'),
        visible,
        backdropFilter: style.getPropertyValue('backdrop-filter') || style.getPropertyValue('-webkit-backdrop-filter'),
        background: style.backgroundColor,
        beforeDisplay: before.display,
        afterDisplay: after.display,
      };
    });
  });
}

function activeBlurLayers(layers: GlassInfo[]) {
  return layers.filter((layer) => {
    if (!layer.visible) return false;
    const filter = layer.backdropFilter.trim();
    return filter !== '' && filter !== 'none' && !/^blur\(0(?:px|rem|em)\)/.test(filter);
  });
}

function parseAlpha(color: string): number {
  const match = color.match(/rgba?\(([^)]+)\)/);
  if (!match) return 1;
  const parts = match[1].split(',').map((part) => Number(part.trim()));
  return parts.length >= 4 ? parts[3] : 1;
}

test.describe('Task 2.4 Liquid Glass 材质契约', () => {
  test('玻璃层数预算：静止态 ≤2，打开搜索时只保留浮层 1 层', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();

    const resting = await auditGlass(page);
    const restingBlur = activeBlurLayers(resting);
    expect(restingBlur.length).toBe(2);
    expect(restingBlur.every((layer) => layer.backdropFilter.includes('blur(18px)'))).toBe(true);
    expect(restingBlur.every((layer) => layer.backdropFilter.includes('saturate(1.38)'))).toBe(true);
    expect(resting.some((layer) => layer.tone === 'dark' && layer.visible)).toBe(true);

    await page.locator('button[aria-label^="打开壳层搜索"]:visible').first().click();
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();

    const shell = page.locator('[data-world="atlas"]').first();
    await expect(shell).toHaveAttribute('data-search-open', 'true');
    const withSearch = await auditGlass(page);
    const searchBlur = activeBlurLayers(withSearch);
    expect(searchBlur.length).toBe(1);
    expect(searchBlur[0].overlay).toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(shell).not.toHaveAttribute('data-search-open');
    expect(activeBlurLayers(await auditGlass(page)).length).toBe(2);
  });

  test('代表性路由的可见玻璃模糊层数不超过 2', async ({ page }) => {
    for (const path of ['/', '/roam', '/museum', '/sources']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      const layers = await auditGlass(page);
      expect(activeBlurLayers(layers).length, `${path} 玻璃层数超限`).toBeLessThanOrEqual(2);
    }
  });

  test('指针聚光通过 CSS 变量更新并在离开时淡出', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '精细指针只在桌面项目测试');

    await page.goto('/');
    const dock = page.getByRole('group', { name: '场景控制壳层预览' });
    await expect(dock).toBeVisible();
    const box = await dock.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;

    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
    await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.5, { steps: 4 });
    await expect.poll(async () => dock.evaluate((element) => element.style.getPropertyValue('--glass-spot-opacity'))).toBe('1');
    const spot = await dock.evaluate((element) => ({
      x: element.style.getPropertyValue('--glass-spot-x'),
      y: element.style.getPropertyValue('--glass-spot-y'),
    }));
    expect(spot.x).toMatch(/^\d+(?:\.\d+)?px$/);
    expect(spot.y).toMatch(/^\d+(?:\.\d+)?px$/);

    await page.mouse.move(8, 8);
    await expect.poll(async () => dock.evaluate((element) => element.style.getPropertyValue('--glass-spot-opacity'))).toBe('0');
  });

  test('prefers-reduced-transparency 降级为不透明纸/墨并关闭模糊与光学伪层', async ({ page }) => {
    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();
    const reduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-transparency: reduce)').matches);
    expect(reduced).toBe(true);

    const layers = await auditGlass(page);
    const visibleLayers = layers.filter((layer) => layer.visible);
    expect(visibleLayers.length).toBeGreaterThan(0);
    for (const layer of visibleLayers) {
      expect(parseAlpha(layer.background), `应回退为不透明底：${layer.background}`).toBe(1);
      expect(layer.backdropFilter.trim() === '' || layer.backdropFilter.trim() === 'none').toBe(true);
      expect(layer.beforeDisplay).toBe('none');
      expect(layer.afterDisplay).toBe('none');
    }
    expect(activeBlurLayers(layers).length).toBe(0);
  });

  test('prefers-reduced-motion 下禁用指针聚光，搜索仍可完成', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '精细指针只在桌面项目测试');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const dock = page.getByRole('group', { name: '场景控制壳层预览' });
    await expect(dock).toBeVisible();
    const box = await dock.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.waitForTimeout(120);
    const opacity = await dock.evaluate((element) => element.style.getPropertyValue('--glass-spot-opacity'));
    expect(opacity === '' || opacity === '0').toBe(true);

    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('searchbox')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });
});
