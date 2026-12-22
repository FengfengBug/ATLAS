import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

interface Shot {
  slug: string;
  path: string;
  heading: RegExp;
  readyText?: string;
  openSearch?: boolean;
}

const SHOTS: Shot[] = [
  { slug: '01-atlas-home', path: '/', heading: /读懂地球/, readyText: 'Scene dock preview' },
  { slug: '02-roam-home', path: '/roam', heading: /城市，是可以被阅读的尺度/ },
  { slug: '03-museum-overview', path: '/museum', heading: /进入展馆之前/ },
  { slug: '04-chronicle-home', path: '/chronicle', heading: /时间不止是刻度/ },
  { slug: '05-sources', path: '/sources', heading: /每一条数据/ },
  { slug: '06-about', path: '/about', heading: /仍在搭建/, readyText: '前后端骨架联通状态' },
  { slug: '07-search-page', path: '/search?q=展馆', heading: /把想看的世界/ },
  { slug: '08-admin-console', path: '/admin', heading: /运营与治理/ },
  { slug: '09-not-found', path: '/no-such-page', heading: /这一页还没有被画进图集/ },
  { slug: '10-search-overlay', path: '/', heading: /读懂地球/, openSearch: true },
];

const evidenceRoot = path.resolve(process.cwd(), '..', 'docs', 'evidence', 'task-1.8', 'visual');

test.describe('三视口视觉走查截图', () => {
  for (const shot of SHOTS) {
    test(`${shot.slug} 截图`, async ({ page }, testInfo) => {
      const projectName = testInfo.project.name;
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(shot.path, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { level: 1 }).filter({ hasText: shot.heading })).toBeVisible();

      if (shot.readyText) {
        await expect(page.getByRole('main')).toContainText(shot.readyText);
      }

      if (shot.openSearch) {
        await page.locator('button[aria-label^="打开壳层搜索"]:visible').first().click();
        const dialog = page.getByRole('dialog', { name: '壳层搜索' });
        await expect(dialog).toBeVisible();
        await dialog.getByRole('searchbox').fill('展馆');
        await expect(dialog.locator('a[href="/museum"]')).toBeVisible();
      }

      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await page.waitForTimeout(300);

      const dir = path.join(evidenceRoot, projectName);
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, `${shot.slug}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 82, fullPage: false });

      expect(fs.existsSync(file)).toBe(true);
    });
  }
});
