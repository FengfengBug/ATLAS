import { expect, test } from '@playwright/test';
import { ROUTE_MANIFEST } from '../src/app/routeManifest';

function concretePath(path: string): string {
  if (path === '*') return '/__not-found__';
  return path.replace(/:([A-Za-z0-9]+)/g, (_match, name: string) => `sample-${name.toLowerCase()}`);
}

const P0_PATHS = ROUTE_MANIFEST.map((route) => concretePath(route.path));

test.describe('三视口响应式走查：48 条 P0 路由壳', () => {
  test('所有 P0 路由均有可访问主内容与标题，且无横向溢出', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    for (const path of P0_PATHS) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      const main = page.getByRole('main');
      await expect(main, `路由 ${path} 应有 main 地标`).toBeVisible();
      await expect(page.locator('h1').first(), `路由 ${path} 应有 h1`).toBeVisible();

      const layout = await page.evaluate(() => {
        const root = document.documentElement;
        const body = document.body;
        const overflowingElements = Array.from(document.querySelectorAll<HTMLElement>('body *'))
          .filter((element) => {
            const style = window.getComputedStyle(element);
            if (style.display === 'none' || style.visibility === 'hidden' || style.position === 'fixed') {
              return false;
            }

            // 横向标签条等容器允许在自身内部滚动；其子元素越出视口不等于页面横向溢出。
            let ancestor = element.parentElement;
            while (ancestor && ancestor !== document.body) {
              const ancestorOverflowX = window.getComputedStyle(ancestor).overflowX;
              if (ancestorOverflowX === 'auto' || ancestorOverflowX === 'scroll' || ancestorOverflowX === 'hidden' || ancestorOverflowX === 'clip') {
                return false;
              }
              ancestor = ancestor.parentElement;
            }

            if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
              return false;
            }
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.right > root.clientWidth + 2;
          })
          .slice(0, 5)
          .map((element) => `${element.tagName.toLowerCase()}.${element.className}`);

        return {
          docScrollWidth: root.scrollWidth,
          bodyScrollWidth: body.scrollWidth,
          clientWidth: root.clientWidth,
          overflowingElements,
        };
      });

      expect(layout.docScrollWidth, `路由 ${path} 不得横向溢出（doc）`).toBeLessThanOrEqual(layout.clientWidth + 1);
      expect(layout.bodyScrollWidth, `路由 ${path} 不得横向溢出（body）`).toBeLessThanOrEqual(layout.clientWidth + 1);
      expect(layout.overflowingElements, `路由 ${path} 存在越界元素`).toEqual([]);
    }

    expect(pageErrors).toEqual([]);
  });
});
