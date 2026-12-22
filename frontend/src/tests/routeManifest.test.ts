import { describe, expect, it } from 'vitest';
import { matchRoutes } from 'react-router';
import { routes } from '../app/routes';
import { P0_ROUTE_IDS, ROUTE_MANIFEST, ROUTES_BY_ID, findRouteByPath } from '../app/routeManifest';
import { normalizeWorld, SHELL_INDEX, filterShellIndex } from '../app/shellNav';

const P2_PATHS = [
  '/reset-password',
  '/me/settings',
  '/collections/abc',
  '/u/alice',
  '/create',
  '/me/subscriptions',
  '/me/notifications',
  '/chronicle/topics',
  '/chronicle/topics/abc',
  '/admin/content',
  '/admin/users',
  '/admin/operations',
];

function concretePath(pattern: string): string {
  if (pattern === '/') return '/';
  return pattern.replace(/:[^/]+/g, 'sample-id');
}

describe('P0 路由清单', () => {
  it('恰好注册 48 条 P0 路由且 ID 唯一', () => {
    expect(ROUTE_MANIFEST).toHaveLength(48);
    expect(new Set(P0_ROUTE_IDS).size).toBe(48);
    expect(new Set(ROUTE_MANIFEST.map((route) => route.routeId)).size).toBe(48);
    expect(ROUTE_MANIFEST.map((route) => route.routeId)).toEqual([...P0_ROUTE_IDS]);
  });

  it('路径模式唯一，且不包含 P1/P2 路由', () => {
    const paths = ROUTE_MANIFEST.map((route) => route.path);
    expect(new Set(paths).size).toBe(48);
    expect(ROUTES_BY_ID.has('AD03')).toBe(false);
    for (const entry of ['G07', 'G08', 'G12', 'G16', 'G17', 'G18', 'G19', 'C02', 'C03', 'AD02', 'AD05', 'AD06']) {
      expect(ROUTES_BY_ID.has(entry)).toBe(false);
    }
    for (const path of ['/reset-password', '/create', '/u/alice', '/admin/users', '/chronicle/topics']) {
      expect(findRouteByPath(path)).toBeUndefined();
    }
  });

  it('固定数据：根路径 G01、管理后台 3 条、404 通配 G22', () => {
    const root = ROUTES_BY_ID.get('G01');
    expect(root?.path).toBe('/');
    expect(root?.world).toBe('ATLAS');

    const adminRoutes = ROUTE_MANIFEST.filter((route) => normalizeWorld(route.world) === 'admin');
    expect(adminRoutes.map((route) => route.routeId)).toEqual(['AD01', 'AD04', 'AD07']);
    expect(adminRoutes.map((route) => route.path)).toEqual(['/admin', '/admin/moderation', '/admin/audit']);

    const notFound = ROUTES_BY_ID.get('G22');
    expect(notFound?.path).toBe('*');
    expect(notFound?.pageName).toContain('404');
  });

  it('每条 P0 路由（除通配）都能匹配到非 404 路由，12 条 P2 全部落入 404', () => {
    for (const route of ROUTE_MANIFEST) {
      if (route.path === '*') continue;
      const matches = matchRoutes(routes, concretePath(route.path));
      expect(matches, `${route.routeId} ${route.path}`).not.toBeNull();
      const leaf = matches?.at(-1)?.route;
      expect(leaf?.path, `${route.routeId} ${route.path}`).not.toBe('*');
    }

    for (const path of P2_PATHS) {
      const matches = matchRoutes(routes, path);
      expect(matches?.at(-1)?.route.path, path).toBe('*');
    }
  });

  it('壳层搜索索引只包含 P0 静态入口且过滤生效', () => {
    expect(SHELL_INDEX.length).toBe(18);
    for (const entry of SHELL_INDEX) {
      expect(ROUTES_BY_ID.has(entry.routeId)).toBe(true);
      expect(entry.path).not.toContain(':');
      expect(entry.path.startsWith('/admin')).toBe(false);
    }
    expect(filterShellIndex('展馆').map((entry) => entry.path)).toEqual(
      expect.arrayContaining(['/museum', '/museum/real', '/museum/virtual', '/museum/film', '/museum/music']),
    );
    expect(filterShellIndex('不存在的内容')).toEqual([]);
    expect(filterShellIndex('museum real').map((entry) => entry.path)).toContain('/museum/real');
  });
});
