import { expect, test, type Page } from '@playwright/test';

interface MotionSnapshot {
  mode: string | undefined;
  ready: string | undefined;
  scrollState: string | undefined;
  progress: number;
  damped: number;
  velocity: number;
  scrollY: number;
  routeView: string | null;
  routeAnimation: string;
  progressTransform: string;
}

async function readMotion(page: Page): Promise<MotionSnapshot> {
  return page.evaluate(() => {
    const html = document.documentElement;
    const route = document.querySelector<HTMLElement>('[data-route-view]');
    const bar = document.querySelector<HTMLElement>('[data-testid="scroll-progress"]');
    return {
      mode: html.dataset.motionMode,
      ready: html.dataset.motionReady,
      scrollState: html.dataset.scrollState,
      progress: Number(html.style.getPropertyValue('--scroll-progress') || 0),
      damped: Number(html.style.getPropertyValue('--scroll-damped') || 0),
      velocity: Number(html.style.getPropertyValue('--scroll-velocity') || 0),
      scrollY: window.scrollY,
      routeView: route?.getAttribute('data-route-view') ?? null,
      routeAnimation: route ? getComputedStyle(route).animationName : '',
      progressTransform: bar ? getComputedStyle(bar).transform : '',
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
      const filter = (style.getPropertyValue('backdrop-filter') || style.getPropertyValue('-webkit-backdrop-filter')).trim();
      return filter !== '' && filter !== 'none' && !/^blur\(0(?:px|rem|em)\)/.test(filter);
    }).length;
  });
}

test.describe('Task 2.6 滚动、视差与动效编排契约', () => {
  test('动效运行时按能力分级，且不新增玻璃模糊层', async ({ page }, testInfo) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();

    const expectedMode = testInfo.project.name.startsWith('desktop') ? 'full' : 'lite';
    await expect.poll(async () => (await readMotion(page)).mode).toBe(expectedMode);
    const snapshot = await readMotion(page);
    expect(snapshot.ready).toBe('true');
    expect(snapshot.scrollState).toBe('idle');
    expect(snapshot.progress).toBe(0);
    expect(snapshot.damped).toBe(0);
    await expect(page.locator('[data-motion-root="true"]')).toHaveCount(1);
    await expect(page.getByTestId('scroll-progress')).toHaveCount(1);
    expect(await countActiveBlurLayers(page)).toBe(2);
  });

  test('原生滚动同步进度条、揭示下屏内容并最终阻尼收敛到目标', async ({ page }, testInfo) => {
    await page.goto('/museum');
    await expect(page.getByRole('heading', { level: 1, name: /进入展馆之前/ })).toBeVisible();

    const revealCount = await page.locator('[data-reveal]').count();
    expect(revealCount).toBeGreaterThan(0);
    for (let index = 0; index < revealCount; index += 1) {
      await page
        .locator('[data-reveal]')
        .nth(index)
        .evaluate((element) => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
      await page.waitForTimeout(140);
    }

    await page.evaluate(() => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    });

    await expect.poll(async () => (await readMotion(page)).progress).toBeGreaterThan(0.95);
    await expect
      .poll(async () => {
        const motion = await readMotion(page);
        return Math.abs(motion.damped - motion.progress);
      })
      .toBeLessThan(0.002);
    await expect.poll(async () => (await readMotion(page)).scrollState).toBe('idle');

    const snapshot = await readMotion(page);
    expect(snapshot.scrollY).toBeGreaterThan(200);
    expect(snapshot.velocity).toBe(0);
    if (testInfo.project.name.startsWith('desktop')) {
      const scaleX = snapshot.progressTransform.match(/^matrix\(([^,]+)/);
      expect(scaleX).not.toBeNull();
      expect(Number(scaleX?.[1] ?? 0)).toBeGreaterThan(0.95);
    }

    await expect
      .poll(async () =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll('[data-reveal]')).every(
            (node) => node.getAttribute('data-reveal-state') === 'visible',
          ),
        ),
      )
      .toBe(true);
  });

  test('桌面精细指针：视差层按滚动位置更新且最多 12 个节点', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '视差只在桌面 full 模式启用');

    await page.goto('/museum');
    await expect(page.getByRole('heading', { level: 1, name: /进入展馆之前/ })).toBeVisible();

    const layerCount = await page.locator('[data-parallax], [data-parallax-scene]').count();
    expect(layerCount).toBeGreaterThan(0);
    expect(layerCount).toBeLessThanOrEqual(12);

    const during = await page.evaluate(async () => {
      window.scrollTo({ top: document.documentElement.scrollHeight * 0.45, behavior: 'instant' });
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const root = document.documentElement;
      return {
        state: root.dataset.scrollState,
        progress: Number(root.style.getPropertyValue('--scroll-progress')),
        damped: Number(root.style.getPropertyValue('--scroll-damped')),
      };
    });
    expect(during.state).toBe('scrolling');
    expect(during.progress).toBeGreaterThan(0.2);
    expect(during.damped).toBeLessThan(during.progress);

    await expect.poll(async () => (await readMotion(page)).scrollState).toBe('idle');

    const parallax = await page.locator('svg[data-parallax="art"]').first().evaluate((element) => {
      const style = window.getComputedStyle(element);
      return {
        progress: element.style.getPropertyValue('--parallax-progress'),
        translate: style.translate,
      };
    });
    expect(parallax.progress).toMatch(/^-?\d\.\d{3}$/);
    expect(Math.abs(Number(parallax.progress))).toBeLessThanOrEqual(1);
    expect(parallax.translate).not.toBe('none');
    expect(parallax.translate).toMatch(/px/);
  });

  test('prefers-reduced-motion：瞬时显示、无过渡无位移，搜索与进度保持可用', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/museum');
    await expect(page.getByRole('heading', { level: 1, name: /进入展馆之前/ })).toBeVisible();
    await expect.poll(async () => (await readMotion(page)).mode).toBe('reduced');

    const reducedState = await page.evaluate(() => {
      const reveals = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
      const route = document.querySelector<HTMLElement>('[data-route-view]');
      const art = document.querySelector<HTMLElement>('svg[data-parallax="art"]');
      return {
        allVisible: reveals.every((node) => node.getAttribute('data-reveal-state') === 'visible'),
        revealAnimations: reveals.map((node) => getComputedStyle(node).animationName),
        revealOpacities: reveals.map((node) => getComputedStyle(node).opacity),
        routeAnimation: route ? getComputedStyle(route).animationName : '',
        artTranslate: art ? getComputedStyle(art).translate : '',
      };
    });
    expect(reducedState.allVisible).toBe(true);
    expect(reducedState.revealAnimations.every((name) => name === 'none')).toBe(true);
    expect(reducedState.revealOpacities.every((value) => value === '1')).toBe(true);
    expect(reducedState.routeAnimation).toBe('none');
    expect(reducedState.artTranslate === '' || reducedState.artTranslate === 'none').toBe(true);

    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect.poll(async () => (await readMotion(page)).progress).toBeGreaterThan(0.95);
    const settled = await readMotion(page);
    expect(settled.damped).toBe(settled.progress);
    expect(settled.scrollState).toBe('idle');
    expect(settled.routeAnimation).toBe('none');

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();
    const fieldState = await page.evaluate(() => {
      const field = document.querySelector<HTMLElement>('[data-testid="light-field"]');
      return {
        mode: field?.getAttribute('data-light-field-mode'),
        reason: field?.getAttribute('data-light-field-reason'),
      };
    });
    expect(fieldState.mode).toBe('static');
    expect(fieldState.reason).toBe('reduced-motion');

    await page.locator('button[aria-label^="打开壳层搜索"]:visible').first().click();
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('searchbox').fill('展馆');
    await expect(dialog.locator('a[href="/museum"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('路由切换：新视图获得独立进入动画、更新路由键并复位原生滚动', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /读懂地球/ })).toBeVisible();
    await expect.poll(async () => (await readMotion(page)).routeView).toBe('/');
    expect((await readMotion(page)).routeAnimation).toBe('atlas-page-enter');

    await page.evaluate(() => window.scrollTo({ top: 160, behavior: 'instant' }));
    await page.locator('a[href="/museum"]:visible').first().click();
    await expect(page.getByRole('heading', { level: 1, name: /进入展馆之前/ })).toBeVisible();
    await expect.poll(async () => (await readMotion(page)).routeView).toBe('/museum');
    const after = await readMotion(page);
    expect(after.routeAnimation).toBe('atlas-page-enter');
    await expect.poll(async () => (await readMotion(page)).scrollY).toBe(0);
    await expect(page.locator('[data-route-view="/"]')).toHaveCount(0);
  });

  test('桌面：键盘滚动与搜索浮层内部滚动保持原生，不被动效运行时拦截', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('desktop'), '键盘滚动交互只在桌面项目验证');

    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: /仍在搭建/ })).toBeVisible();
    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.press('PageDown');
    await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);

    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: '壳层搜索' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('searchbox')).toBeFocused();
    await expect(dialog.getByRole('status')).toContainText('显示');
    const scrollResult = await page.evaluate(() => {
      const results = document.getElementById('shell-search-results');
      if (!results) return { count: 0, top: 0, windowBefore: 0, windowAfter: 0 };
      const windowBefore = window.scrollY;
      results.scrollTop = 180;
      return {
        count: results.scrollHeight,
        top: results.scrollTop,
        windowBefore,
        windowAfter: window.scrollY,
      };
    });
    expect(scrollResult.count).toBeGreaterThan(scrollResult.top);
    expect(scrollResult.top).toBeGreaterThan(0);
    expect(scrollResult.windowAfter).toBe(scrollResult.windowBefore);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });
});