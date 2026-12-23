import { expect, test, type Page } from '@playwright/test';

interface LightFieldSnapshot {
  mode: string | null;
  reason: string | null;
  frameCap: string | null;
  signal: string | null;
  ariaHidden: string | null;
  pointerEvents: string;
  opacity: string;
  hasCanvas: boolean;
  hasStatic: boolean;
  hasVeil: boolean;
  canvasBuffer: { width: number; height: number } | null;
  vars: {
    x: string;
    y: string;
    speed: string;
    scroll: string;
    input: string;
  };
  webglSupported: boolean;
}

async function readLightField(page: Page): Promise<LightFieldSnapshot | null> {
  return page.evaluate(() => {
    const field = document.querySelector<HTMLElement>('[data-testid="light-field"]');
    if (!field) return null;
    const canvas = field.querySelector<HTMLCanvasElement>('canvas');
    const canvasStyle = canvas ? window.getComputedStyle(canvas) : null;
    const fieldStyle = window.getComputedStyle(field);
    const probe = document.createElement('canvas');
    return {
      mode: field.getAttribute('data-light-field-mode'),
      reason: field.getAttribute('data-light-field-reason'),
      frameCap: field.getAttribute('data-light-frame-cap'),
      signal: field.getAttribute('data-light-signal'),
      ariaHidden: field.getAttribute('aria-hidden'),
      pointerEvents: fieldStyle.pointerEvents,
      opacity: canvasStyle?.opacity ?? '',
      hasCanvas: Boolean(canvas),
      hasStatic: Boolean(field.querySelector('[data-light-static]')),
      hasVeil: Boolean(field.querySelector('[data-light-veil]')),
      canvasBuffer: canvas ? { width: canvas.width, height: canvas.height } : null,
      vars: {
        x: field.style.getPropertyValue('--light-pointer-x'),
        y: field.style.getPropertyValue('--light-pointer-y'),
        speed: field.style.getPropertyValue('--light-pointer-speed'),
        scroll: field.style.getPropertyValue('--light-scroll'),
        input: field.style.getPropertyValue('--light-input'),
      },
      webglSupported: Boolean(probe.getContext('webgl') || probe.getContext('experimental-webgl')),
    };
  });
}

async function countActiveBlurLayers(page: Page): Promise<number> {
  return page.evaluate(() => {
    return Array.from(document.querySelectorAll<HTMLElement>('.glassSurface')).filter((element) => {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const visible =
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        rect.width > 0 &&
        rect.height > 0 &&
        element.getClientRects().length > 0;
      if (!visible) return false;
      const filter = style.getPropertyValue('backdrop-filter') || style.getPropertyValue('-webkit-backdrop-filter');
      const trimmed = filter.trim();
      return trimmed !== '' && trimmed !== 'none' && !/^blur\(0(?:px|rem|em)\)/.test(trimmed);
    }).length;
  });
}

async function disableWebGL2(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function patched(this: HTMLCanvasElement, type: unknown, ...args: unknown[]) {
      if (typeof type === 'string' && type.toLowerCase() === 'webgl2') return null;
      return (original as (...params: unknown[]) => RenderingContext | null).call(this, type, ...args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
}

async function openHome(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();
  await expect(page.getByTestId('light-field')).toBeAttached();
}

test.describe('Task 2.5 动态背景与光场交互原型', () => {
  test('WebGL 光场：单画布、30fps 上限、像素预算与玻璃层数不回归', async ({ page }) => {
    await disableWebGL2(page);
    await openHome(page);
    const field = await readLightField(page);
    expect(field).not.toBeNull();
    if (!field) return;

    expect(field.ariaHidden).toBe('true');
    expect(field.pointerEvents).toBe('none');
    expect(field.hasVeil).toBe(true);
    expect(field.canvasBuffer).not.toBeNull();
    if (field.canvasBuffer) {
      expect(field.canvasBuffer.width * field.canvasBuffer.height).toBeLessThanOrEqual(360_000);
      expect(field.canvasBuffer.width).toBeGreaterThan(0);
      expect(field.canvasBuffer.height).toBeGreaterThan(0);
    }
    expect(parseFloat(field.opacity)).toBeLessThanOrEqual(0.82);

    if (field.webglSupported) {
      expect(field.mode).toBe('shader');
      expect(field.reason).toBeNull();
      expect(field.frameCap).toBe('30');
      expect(field.hasCanvas).toBe(true);
      expect(field.hasStatic).toBe(false);
      await expect(page.getByTestId('light-field').locator('canvas')).toHaveCount(1);
    } else {
      expect(field.mode).toBe('static');
      expect(field.reason).toBe('no-webgl');
      expect(field.frameCap).toBeNull();
    }

    expect(await countActiveBlurLayers(page)).toBe(2);
  });

  test('无 WebGL 时降级为静态光场且首页内容、搜索与玻璃层数保持完整', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function patched(this: HTMLCanvasElement, type: unknown, ...args: unknown[]) {
        if (typeof type === 'string' && type.toLowerCase().includes('webgl')) return null;
        return (original as (...params: unknown[]) => RenderingContext | null).call(this, type, ...args);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await openHome(page);
    const field = await readLightField(page);
    expect(field).not.toBeNull();
    if (!field) return;

    expect(field.webglSupported).toBe(false);
    expect(field.mode).toBe('static');
    expect(field.reason).toBe('no-webgl');
    expect(field.hasCanvas).toBe(false);
    expect(field.hasStatic).toBe(true);
    expect(field.hasVeil).toBe(true);
    expect(field.frameCap).toBeNull();

    await expect(page.getByRole('link', { name: /进入城市探索/ })).toBeVisible();
    await expect(page.getByRole('group', { name: '场景控制壳层预览' })).toBeVisible();

    await page.locator('button[aria-label^="打开壳层搜索"]:visible').first().click();
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('searchbox').fill('长江');
    await expect(dialog.getByRole('searchbox')).toHaveValue('长江');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    expect(await countActiveBlurLayers(page)).toBe(2);
  });

  test('prefers-reduced-motion 下进入静态光场且不创建画布', async ({ page }) => {
    await disableWebGL2(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openHome(page);
    const field = await readLightField(page);
    expect(field).not.toBeNull();
    if (!field) return;

    expect(field.mode).toBe('static');
    expect(field.reason).toBe('reduced-motion');
    expect(field.hasCanvas).toBe(false);
    expect(field.hasStatic).toBe(true);
    expect(field.hasVeil).toBe(true);
    expect(field.frameCap).toBeNull();
    await expect(page.getByTestId('light-field').locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /进入城市探索/ })).toBeVisible();
  });

  test('prefers-reduced-transparency 下进入静态光场并保留不透明遮罩', async ({ page }) => {
    await disableWebGL2(page);
    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
    });

    await openHome(page);
    const reduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-transparency: reduce)').matches);
    expect(reduced).toBe(true);

    const field = await readLightField(page);
    expect(field).not.toBeNull();
    if (!field) return;

    expect(field.mode).toBe('static');
    expect(field.reason).toBe('reduced-transparency');
    expect(field.hasCanvas).toBe(false);
    expect(field.hasStatic).toBe(true);
    expect(field.hasVeil).toBe(true);
  });

  test('指针移动驱动视差与速度信号，滚动驱动垂直相位并在停止后回落', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '精细指针只在桌面项目测试');

    await disableWebGL2(page);
    await openHome(page);
    const initial = await readLightField(page);
    expect(initial?.mode).toBe('shader');

    await page.mouse.move(320, 320);
    for (let index = 0; index < 14; index += 1) {
      await page.mouse.move(360 + index * 34, 320 + Math.sin(index / 2) * 36);
      await page.waitForTimeout(16);
    }
    await expect.poll(async () => (await readLightField(page))?.signal).toBe('pointer');
    await expect
      .poll(async () => Number((await readLightField(page))?.vars.speed ?? '0'))
      .toBeGreaterThan(0.05);
    const active = await readLightField(page);
    expect(Math.abs(Number(active?.vars.y ?? '0')) + Math.abs(Number(active?.vars.x ?? '0'))).toBeGreaterThan(0.01);

    await expect
      .poll(async () => Number((await readLightField(page))?.vars.speed ?? '1'), { timeout: 4_000 })
      .toBeLessThan(0.05);
    await expect.poll(async () => (await readLightField(page))?.signal, { timeout: 4_000 }).toBe('idle');

    await page.setViewportSize({ width: 1440, height: 620 });
    await page.waitForTimeout(250);
    const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(maxScroll).toBeGreaterThan(80);
    await page.evaluate(() => window.scrollTo(0, 120));
    await expect
      .poll(async () => Number((await readLightField(page))?.vars.scroll ?? '0'))
      .toBeGreaterThan(0.05);
    await expect.poll(async () => (await readLightField(page))?.signal).toBe('scroll');
  });

  test('搜索输入触发光场脉冲并随时间衰减', async ({ page }) => {
    await disableWebGL2(page);
    await openHome(page);
    const field = await readLightField(page);
    if (field?.mode !== 'shader') {
      test.skip(true, '当前环境未启用 WebGL 光场');
      return;
    }

    await page.locator('button[aria-label^="打开壳层搜索"]:visible').first().click();
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    const searchbox = dialog.getByRole('searchbox');
    await searchbox.fill('mineral atlas');

    await expect
      .poll(async () => Number((await readLightField(page))?.vars.input ?? '0'))
      .toBeGreaterThan(0.3);
    await expect.poll(async () => (await readLightField(page))?.signal).toBe('input');

    await searchbox.fill('');
    await expect
      .poll(async () => Number((await readLightField(page))?.vars.input ?? '1'), { timeout: 4_000 })
      .toBeLessThan(0.08);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });
});
