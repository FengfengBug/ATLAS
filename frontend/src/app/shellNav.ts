import type { ComponentType, SVGProps } from 'react';
import {
  CompassIcon,
  GlobeIcon,
  MuseumIcon,
  TimelineIcon,
} from '../shared/components/Icons';
import { findRouteByPath, ROUTES_BY_ID, type AtlasRoute } from './routeManifest';

export type ShellWorld = 'atlas' | 'roam' | 'museum' | 'chronicle' | 'system' | 'admin';
export type WorldNavKey = 'atlas' | 'roam' | 'museum' | 'chronicle';

export interface WorldNavItem {
  key: WorldNavKey;
  path: string;
  label: string;
  shortLabel: string;
  en: string;
  index: string;
  description: string;
  icon: ComponentType<Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number }>;
}

export const WORLD_NAV: WorldNavItem[] = [
  {
    key: 'atlas',
    path: '/',
    label: 'ATLAS 地球',
    shortLabel: '地球',
    en: 'ATLAS',
    index: '01',
    description: '地球画布与自然图层',
    icon: GlobeIcon,
  },
  {
    key: 'roam',
    path: '/roam',
    label: 'ROAM 城市',
    shortLabel: '城市',
    en: 'ROAM',
    index: '02',
    description: '城市、地点、路线与笔记',
    icon: CompassIcon,
  },
  {
    key: 'museum',
    path: '/museum',
    label: 'MUSEUM 展馆',
    shortLabel: '展馆',
    en: 'MUSEUM',
    index: '03',
    description: '真实、虚拟、影视与音乐展馆',
    icon: MuseumIcon,
  },
  {
    key: 'chronicle',
    path: '/chronicle',
    label: 'CHRONICLE 编年',
    shortLabel: '编年',
    en: 'CHRONICLE',
    index: '04',
    description: '文明、事件与人物',
    icon: TimelineIcon,
  },
];

export const WORLD_NAV_BY_KEY = new Map(WORLD_NAV.map((item) => [item.key, item]));

export function normalizeWorld(rawWorld: string): ShellWorld {
  if (rawWorld === 'ATLAS') return 'atlas';
  if (rawWorld === 'ROAM') return 'roam';
  if (rawWorld.startsWith('MUSEUM')) return 'museum';
  if (rawWorld === 'CHRONICLE') return 'chronicle';
  if (rawWorld === 'Admin') return 'admin';
  return 'system';
}

export function getWorldHome(world: ShellWorld): string {
  switch (world) {
    case 'atlas':
      return '/';
    case 'roam':
      return '/roam';
    case 'museum':
      return '/museum';
    case 'chronicle':
      return '/chronicle';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

export function getWorldDisplayName(world: ShellWorld): string {
  switch (world) {
    case 'atlas':
      return 'ATLAS 地球';
    case 'roam':
      return 'ROAM 城市';
    case 'museum':
      return 'MUSEUM 展馆';
    case 'chronicle':
      return 'CHRONICLE 编年';
    case 'admin':
      return '管理后台';
    default:
      return '工具与事务';
  }
}

export function getWorldShortName(rawWorld: string): string {
  const world = normalizeWorld(rawWorld);
  if (world === 'atlas') return 'ATLAS';
  if (world === 'roam') return 'ROAM';
  if (world === 'museum') return 'MUSEUM';
  if (world === 'chronicle') return 'CHRONICLE';
  if (world === 'admin') return 'ADMIN';
  return 'GLOBAL';
}

export function getWorldSubpathMeta(rawWorld: string): { label: string; en: string } {
  switch (rawWorld) {
    case 'MUSEUM-Real':
      return { label: '真实场馆', en: 'REAL VENUES' };
    case 'MUSEUM-Virtual':
      return { label: '虚拟展馆', en: 'VIRTUAL PAVILIONS' };
    case 'MUSEUM-Film':
      return { label: '影视展馆', en: 'FILM & TV' };
    case 'MUSEUM-Music':
      return { label: '音乐展馆', en: 'MUSIC' };
    case 'Studio':
      return { label: '虚拟策展工作室', en: 'CURATION STUDIO' };
    case 'Global-Personal':
      return { label: '我的图集', en: 'PERSONAL ATLAS' };
    case 'Global-Community':
      return { label: '社区', en: 'COMMUNITY' };
    case 'Auth':
      return { label: '身份入口', en: 'IDENTITY' };
    default:
      return { label: '工具与事务', en: rawWorld.toUpperCase() };
  }
}

export interface RouteContext {
  route: AtlasRoute | undefined;
  world: ShellWorld;
  worldName: string;
  pathname: string;
}

export function resolveRouteContext(pathname: string): RouteContext {
  const route = findRouteByPath(pathname);
  if (!route) {
    return { route: undefined, world: 'system', worldName: '未找到页面', pathname };
  }
  const world = normalizeWorld(route.world);
  return { route, world, worldName: getWorldDisplayName(world), pathname };
}

export function getRouteNavLabel(pathname: string): string {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return '管理后台';
  }
  const route = findRouteByPath(pathname);
  return route?.pageName ?? '未找到页面';
}

export interface ShellIndexEntry {
  routeId: string;
  path: string;
  title: string;
  group: string;
  groupKey: ShellWorld;
}

const SEARCH_INDEX_IDS = [
  'G01',
  'G02',
  'G03',
  'G04',
  'G09',
  'G10',
  'G13',
  'G14',
  'G15',
  'G05',
  'G06',
  'R01',
  'M01',
  'M02',
  'M06',
  'M09',
  'M11',
  'C01',
] as const;

export const SHELL_INDEX: ShellIndexEntry[] = SEARCH_INDEX_IDS.flatMap((routeId) => {
  const route = ROUTES_BY_ID.get(routeId);
  if (!route) return [];
  const world = normalizeWorld(route.world);
  return [
    {
      routeId,
      path: route.path,
      title: route.pageName,
      group: getWorldDisplayName(world),
      groupKey: world,
    },
  ];
});

export function filterShellIndex(query: string): ShellIndexEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return SHELL_INDEX;
  return SHELL_INDEX.filter((entry) => {
    const haystack = `${entry.title} ${entry.path} ${entry.group} ${entry.routeId}`.toLowerCase();
    return normalized
      .split(/\s+/)
      .filter(Boolean)
      .every((token) => haystack.includes(token));
  });
}
