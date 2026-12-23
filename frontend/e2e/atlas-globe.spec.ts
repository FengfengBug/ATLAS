import { expect, test, type Page } from '@playwright/test';

interface GlobeSnapshot {
  dataset: Record<string, string | undefined>;
  status: string;
  readout: string;
  lightFieldMode: string | null;
  lightFieldReason: string | null;
  lightFieldCanvasCount: number;
  rootCanvasCount: number;
  canvasCount: number;
  canvasRole: string | null;
  canvasLabel: string | null;
  controlCount: number;
  horizontalOverflow: number;
  resources: string[];
  presets: Array<{ label: string; height: number; disabled: boolean; pressed: string | null }>;
  hasStaticPreview: boolean;
  hasRetryButton: boolean;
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

async function installCanvasWatch(page: Page) {
  await page.addInitScript(() => {
    const watch = { max: 0 };
    (window as unknown as { __atlasCanvasWatch: { max: number } }).__atlasCanvasWatch = watch;
    window.setInterval(() => {
      watch.max = Math.max(watch.max, document.querySelectorAll('canvas').length);
    }, 8);
  });
}

async function readMaxCanvases(page: Page): Promise<number> {
  return page.evaluate(
    () => (window as unknown as { __atlasCanvasWatch?: { max: number } }).__atlasCanvasWatch?.max ?? -1,
  );
}

async function openHome(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();
}

async function waitGlobeLive(page: Page) {
  await expect(page.locator('[data-atlas-globe="true"]')).toHaveAttribute('data-globe-phase', 'live', {
    timeout: 15_000,
  });
}

async function readGlobe(page: Page): Promise<GlobeSnapshot | null> {
  return page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('[data-atlas-globe="true"]');
    if (!root) return null;
    const field = document.querySelector<HTMLElement>('[data-testid="light-field"]');
    const canvas = root.querySelector<HTMLCanvasElement>('canvas');
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button'));
    const resources = performance
      .getEntriesByType('resource')
      .map((entry) => entry.name);
    return {
      dataset: { ...root.dataset },
      status: document.querySelector('[data-testid="globe-status"]')?.textContent?.trim() ?? '',
      readout: document.querySelector('[data-testid="globe-readout"]')?.textContent?.trim() ?? '',
      lightFieldMode: field?.getAttribute('data-light-field-mode') ?? null,
      lightFieldReason: field?.getAttribute('data-light-field-reason') ?? null,
      lightFieldCanvasCount: field ? field.querySelectorAll('canvas').length : 0,
      rootCanvasCount: root.querySelectorAll('canvas').length,
      canvasCount: document.querySelectorAll('canvas').length,
      canvasRole: canvas?.getAttribute('role') ?? null,
      canvasLabel: canvas?.getAttribute('aria-label') ?? null,
      controlCount: document.querySelectorAll('.maplibregl-ctrl').length,
      horizontalOverflow: document.documentElement.scrollWidth - window.innerWidth,
      resources,
      presets: Array.from(root.querySelectorAll<HTMLButtonElement>('[aria-label^="切换到"]')).map((button) => ({
        label: button.getAttribute('aria-label') ?? '',
        height: button.getBoundingClientRect().height,
        disabled: button.disabled,
        pressed: button.getAttribute('aria-pressed'),
      })),
      hasStaticPreview: Boolean(root.querySelector('[data-testid="globe-static-preview"]')),
      hasRetryButton: buttons.some((button) => button.textContent?.includes('重试三维地球')),
    };
  });
}

function expectedQualityForProject(projectName: string): 'high' | 'balanced' | 'lite' {
  if (projectName.startsWith('desktop')) return 'high';
  if (projectName.startsWith('tablet')) return 'balanced';
  return 'lite';
}

const PIXEL_RATIO_CAPS = { high: '2', balanced: '1.5', lite: '1.25' } as const;

test.describe('Task 2.7 ATLAS 三维地球视觉原型', () => {
  test('三维地球进入 live：单 WebGL 上下文、光场让位、本地底图与三视口质量档位', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await installCanvasWatch(page);
    await openHome(page);
    await waitGlobeLive(page);
    await page.waitForTimeout(350);

    const root = page.locator('[data-atlas-globe="true"]');
    await expect(root).toHaveAttribute('data-globe-mode', 'live');
    await expect(root).not.toHaveAttribute('data-globe-reason', /.+/);
    const snapshot = await readGlobe(page);
    expect(snapshot).not.toBeNull();
    if (!snapshot) return;

    const expectedQuality = expectedQualityForProject(testInfo.project.name);
    expect(snapshot.dataset.globeQuality).toBe(expectedQuality);
    expect(snapshot.dataset.globePrCap).toBe(PIXEL_RATIO_CAPS[expectedQuality]);
    expect(snapshot.dataset.globeMotion).toBe('full');
    expect(snapshot.dataset.globeGraticule).toBe('on');
    expect(snapshot.dataset.globeView).toBe('asia');
    expect(snapshot.dataset.globeCenter).toBe('104.00,24.00');
    expect(snapshot.dataset.globeZoom).toBe('1.35');
    expect(snapshot.status).toBe('MapLibre GL 6.23 · Natural Earth 1:110m · 非实时事件数据');
    expect(snapshot.readout).toBe('104.00°E · 24.00°N · Z 1.35');

    expect(snapshot.lightFieldMode).toBe('static');
    expect(snapshot.lightFieldReason).toBe('globe-active');
    expect(snapshot.lightFieldCanvasCount).toBe(0);
    expect(snapshot.rootCanvasCount).toBe(1);
    expect(snapshot.canvasCount).toBe(1);
    expect(snapshot.canvasRole).toBe('region');
    expect(snapshot.canvasLabel).toContain('三维地球交互原型');
    expect(snapshot.controlCount).toBe(0);
    expect(snapshot.hasStaticPreview).toBe(false);
    expect(snapshot.hasRetryButton).toBe(false);
    expect(snapshot.horizontalOverflow).toBeLessThanOrEqual(1);
    expect(await readMaxCanvases(page)).toBeLessThanOrEqual(1);

    expect(snapshot.resources.some((url) => /AtlasGlobeCanvas-.*\.js/.test(url))).toBe(true);
    expect(snapshot.resources.some((url) => /maplibre-gl-worker-.*\.mjs/.test(url))).toBe(true);
    expect(
      snapshot.resources.some(
        (url) => /^https?:\/\//.test(url) && !url.startsWith('http://127.0.0.1:4173'),
      ),
    ).toBe(false);

    expect(snapshot.presets).toHaveLength(4);
    for (const preset of snapshot.presets) {
      expect(preset.height).toBeGreaterThanOrEqual(44);
      expect(preset.disabled).toBe(false);
    }
    expect(snapshot.presets.find((preset) => preset.pressed === 'true')?.label).toBe('切换到亚洲视角');
    await expect(page.getByText(/底图：Natural Earth 1:110m（Public Domain）/)).toBeVisible();
    await expect(page.getByText('光场原型 · 三维地球活动时静态让位')).toBeVisible();
    await expect(page.getByTestId('webgl-status')).toHaveText('WebGL 2 可用 · MapLibre 三维地球原型');
    expect(errors).toEqual([]);
  });

  test('镜头预设、缩放、经纬网、拖拽、键盘与重置驱动相机读出', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '指针拖拽与键盘相机在桌面项目验证');
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await openHome(page);
    await waitGlobeLive(page);
    const root = page.locator('[data-atlas-globe="true"]');
    const readout = page.getByTestId('globe-readout');

    await page.getByRole('button', { name: '切换到美洲视角' }).click();
    await expect(root).toHaveAttribute('data-globe-view', 'americas');
    await expect(root).toHaveAttribute('data-globe-center', '-82.00,8.00', { timeout: 3_000 });
    await expect(root).toHaveAttribute('data-globe-zoom', '1.35');
    await expect(readout).toHaveText('82.00°W · 8.00°N · Z 1.35');

    await page.getByRole('button', { name: '放大地球' }).click();
    await expect(root).toHaveAttribute('data-globe-view', 'custom');
    await expect(root).toHaveAttribute('data-globe-zoom', '1.90', { timeout: 2_000 });
    await expect(readout).toContainText('Z 1.90');

    const graticule = page.getByRole('button', { name: '切换经纬网' });
    await expect(graticule).toHaveAttribute('aria-pressed', 'true');
    await graticule.click();
    await expect(graticule).toHaveAttribute('aria-pressed', 'false');
    await expect(root).toHaveAttribute('data-globe-graticule', 'off');
    await graticule.focus();
    await page.keyboard.press('Space');
    await expect(graticule).toHaveAttribute('aria-pressed', 'true');
    await expect(root).toHaveAttribute('data-globe-graticule', 'on');

    const beforeDrag = await root.getAttribute('data-globe-center');
    const host = page.locator('[data-globe-canvas-host]');
    const box = await host.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 140, box.y + box.height / 2 + 30, { steps: 14 });
    await page.mouse.up();
    await expect(root).not.toHaveAttribute('data-globe-center', beforeDrag ?? '', { timeout: 3_000 });
    await expect(root).toHaveAttribute('data-globe-view', 'custom');

    await page.getByRole('button', { name: '重置地球视角' }).click();
    await expect(root).toHaveAttribute('data-globe-view', 'asia');
    await expect(root).toHaveAttribute('data-globe-center', '104.00,24.00', { timeout: 3_000 });
    await expect(root).toHaveAttribute('data-globe-zoom', '1.35');
    await expect(readout).toHaveText('104.00°E · 24.00°N · Z 1.35');

    const canvas = page.locator('.maplibregl-canvas');
    await canvas.focus();
    await expect(canvas).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(root).not.toHaveAttribute('data-globe-center', '104.00,24.00', { timeout: 3_000 });
    await expect(root).toHaveAttribute('data-globe-view', 'custom');
    expect(errors).toEqual([]);
  });

  test('三维地球不劫持原生页面滚动，滚轮滚动时相机缩放保持不变', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '桌面视口验证滚轮与文档滚动');
    await page.setViewportSize({ width: 1440, height: 620 });
    await openHome(page);
    await waitGlobeLive(page);
    const root = page.locator('[data-atlas-globe="true"]');
    const box = await page.locator('[data-globe-canvas-host]').boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;
    const zoomBefore = await root.getAttribute('data-globe-zoom');
    await page.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height / 2, 240));
    await page.mouse.wheel(0, 220);
    await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(40);
    await page.waitForTimeout(300);
    expect(await root.getAttribute('data-globe-zoom')).toBe(zoomBefore);
  });

  test('WebGL 2 不可用时等价静态降级，且不请求 MapLibre 动态块', async ({ page }) => {
    await disableWebGL2(page);
    await openHome(page);
    const root = page.locator('[data-atlas-globe="true"]');
    await expect(root).toHaveAttribute('data-globe-phase', 'fallback');
    await expect(root).toHaveAttribute('data-globe-mode', 'fallback');
    await expect(root).toHaveAttribute('data-globe-reason', 'no-webgl2');
    await expect(page.getByTestId('globe-static-preview')).toBeVisible();
    await expect(page.getByTestId('globe-status')).toHaveText('WebGL 2 不可用 · 已切换为静态几何预览');
    await expect(page.getByTestId('webgl-status')).toContainText('WebGL 2 不可用');

    const snapshot = await readGlobe(page);
    expect(snapshot).not.toBeNull();
    if (!snapshot) return;
    expect(snapshot.rootCanvasCount).toBe(0);
    expect(snapshot.lightFieldReason).not.toBe('globe-active');
    expect(snapshot.lightFieldCanvasCount).toBeLessThanOrEqual(1);
    expect(snapshot.canvasCount).toBe(snapshot.lightFieldCanvasCount);
    expect(snapshot.resources.some((url) => /AtlasGlobeCanvas|maplibre/i.test(url))).toBe(false);
    expect(snapshot.hasStaticPreview).toBe(true);
    expect(snapshot.hasRetryButton).toBe(true);
    expect(snapshot.horizontalOverflow).toBeLessThanOrEqual(1);
    expect(snapshot.presets).toHaveLength(4);
    for (const preset of snapshot.presets) {
      expect(preset.disabled).toBe(true);
    }
    await expect(page.getByRole('button', { name: '放大地球' })).toBeDisabled();
    await expect(page.getByRole('link', { name: /进入城市探索/ })).toBeVisible();

    await page.getByRole('button', { name: '重试三维地球' }).click();
    await expect(root).toHaveAttribute('data-globe-phase', 'fallback');
    await expect(root).toHaveAttribute('data-globe-reason', 'no-webgl2');
    expect(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((entry) => /AtlasGlobeCanvas|maplibre/i.test(entry.name)),
      ),
    ).toBe(false);
    await expect(root.locator('canvas')).toHaveCount(0);
  });

  test('WebGL 上下文丢失后切回等价静态视图并可重试恢复单上下文', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '上下文恢复流程在桌面项目验证');
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await openHome(page);
    await waitGlobeLive(page);
    const root = page.locator('[data-atlas-globe="true"]');

    await page
      .locator('[data-globe-canvas-host] canvas')
      .evaluate((node) => node.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
    await expect(root).toHaveAttribute('data-globe-phase', 'fallback');
    await expect(root).toHaveAttribute('data-globe-reason', 'context-lost');
    await expect(page.getByTestId('globe-static-preview')).toBeVisible();
    await expect(page.getByTestId('globe-status')).toHaveText('WebGL 上下文丢失 · 已切换为静态几何预览');
    await expect(root.locator('canvas')).toHaveCount(0);
    await expect(page.getByTestId('light-field')).not.toHaveAttribute('data-light-field-reason', 'globe-active');
    await expect.poll(() => page.locator('canvas').count()).toBeLessThanOrEqual(1);
    await expect(page.getByRole('button', { name: '重试三维地球' })).toBeVisible();

    await page.getByRole('button', { name: '重试三维地球' }).click();
    await waitGlobeLive(page);
    await expect(page.locator('.maplibregl-canvas')).toHaveCount(1);
    await expect(page.getByTestId('light-field')).toHaveAttribute('data-light-field-reason', 'globe-active');
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.getByTestId('globe-status')).toContainText('MapLibre GL 6.23');
    expect(errors).toEqual([]);
  });

  test('prefers-reduced-motion 下镜头切换无过渡动画且保持单上下文', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), 'reduced-motion 相机路径在桌面项目验证');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await installCanvasWatch(page);
    await openHome(page);
    await waitGlobeLive(page);
    const root = page.locator('[data-atlas-globe="true"]');
    await expect(root).toHaveAttribute('data-globe-motion', 'reduced');
    // 无障碍偏好优先于「地球占用」：光场仍为静态，但原因如实标注 reduced-motion。
    await expect(page.getByTestId('light-field')).toHaveAttribute('data-light-field-reason', 'reduced-motion');

    await page.getByRole('button', { name: '切换到欧洲与非洲视角' }).click();
    await expect(root).toHaveAttribute('data-globe-center', '20.00,12.00', { timeout: 350 });
    await expect(root).toHaveAttribute('data-globe-zoom', '1.35');
    await expect(page.getByTestId('globe-readout')).toHaveText('20.00°E · 12.00°N · Z 1.35');
    expect(await page.locator('canvas').count()).toBe(1);
    expect(await readMaxCanvases(page)).toBeLessThanOrEqual(1);
  });

  test('低端设备信号在桌面降为 lite 档并限制像素比', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '设备信号注入在桌面项目验证');
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, get: () => 2 });
    });
    await openHome(page);
    await waitGlobeLive(page);
    const root = page.locator('[data-atlas-globe="true"]');
    await expect(root).toHaveAttribute('data-globe-quality', 'lite');
    await expect(root).toHaveAttribute('data-globe-pr-cap', '1.25');
    const ratio = Number(await root.getAttribute('data-globe-pixel-ratio'));
    expect(ratio).toBeLessThanOrEqual(1.25);
  });
});