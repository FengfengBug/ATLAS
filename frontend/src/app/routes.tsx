import { lazy, type ReactElement } from 'react';
import type { RouteObject } from 'react-router';
import { AppShell } from './AppShell';
import { NotFoundPage, ForbiddenPage, ServerErrorPage } from './ErrorPages';
import { RouteErrorPage } from './RouteErrorPage';
import { ROUTES_BY_ID, ROUTE_MANIFEST, type AtlasRoute } from './routeManifest';
import { normalizeWorld } from './shellNav';
import { AdminShell } from '../features/admin/AdminShell';
import { AdminAuditPage, AdminHomePage, AdminModerationPage } from '../features/admin/AdminPages';
import { RoutePlaceholder } from '../features/system/RoutePlaceholder';

const AtlasHomePage = lazy(() => import('../features/atlas/AtlasHomePage').then((m) => ({ default: m.AtlasHomePage })));
const RoamPage = lazy(() => import('../features/roam/RoamPage').then((m) => ({ default: m.RoamPage })));
const MuseumOverviewPage = lazy(() =>
  import('../features/museum/MuseumOverviewPage').then((m) => ({ default: m.MuseumOverviewPage })),
);
const MuseumRealPage = lazy(() =>
  import('../features/museum/MuseumSections').then((m) => ({ default: m.MuseumRealPage })),
);
const MuseumVirtualPage = lazy(() =>
  import('../features/museum/MuseumSections').then((m) => ({ default: m.MuseumVirtualPage })),
);
const MuseumFilmPage = lazy(() =>
  import('../features/museum/MuseumSections').then((m) => ({ default: m.MuseumFilmPage })),
);
const MusicComingSoonPage = lazy(() =>
  import('../features/museum/MusicComingSoonPage').then((m) => ({ default: m.MusicComingSoonPage })),
);
const MuseumRealGuidePage = lazy(() =>
  import('../features/museum/prototype/MuseumRealGuidePage').then((m) => ({
    default: m.MuseumRealGuidePage,
  })),
);
const MuseumVirtualPavilionPage = lazy(() =>
  import('../features/museum/prototype/VirtualPavilionPage').then((m) => ({
    default: m.MuseumVirtualPavilionPage,
  })),
);
const ChroniclePage = lazy(() =>
  import('../features/chronicle/ChroniclePage').then((m) => ({ default: m.ChroniclePage })),
);
const AboutPage = lazy(() => import('../features/system/AboutPage').then((m) => ({ default: m.AboutPage })));
const SourcesPage = lazy(() => import('../features/system/SourcesPage').then((m) => ({ default: m.SourcesPage })));
const SearchPage = lazy(() => import('../features/system/SearchPage').then((m) => ({ default: m.SearchPage })));
const MePage = lazy(() => import('../features/system/MePage').then((m) => ({ default: m.MePage })));
const LoginPage = lazy(() => import('../features/system/AuthPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('../features/system/AuthPage').then((m) => ({ default: m.RegisterPage })));

const CUSTOM_ELEMENTS: Record<string, ReactElement> = {
  G01: <AtlasHomePage />,
  G02: <SearchPage />,
  G03: <SourcesPage />,
  G04: <AboutPage />,
  G05: <LoginPage />,
  G06: <RegisterPage />,
  G09: <MePage />,
  G20: <ForbiddenPage />,
  G21: <ServerErrorPage />,
  R01: <RoamPage />,
  M01: <MuseumOverviewPage />,
  M02: <MuseumRealPage />,
  M04: <MuseumRealGuidePage />,
  M06: <MuseumVirtualPage />,
  M07: <MuseumVirtualPavilionPage />,
  M09: <MuseumFilmPage />,
  M11: <MusicComingSoonPage />,
  C01: <ChroniclePage />,
};

function elementFor(route: AtlasRoute): ReactElement {
  return CUSTOM_ELEMENTS[route.routeId] ?? <RoutePlaceholder route={route} />;
}

function relativePath(path: string): string {
  return path.replace(/^\//, '');
}

const publicChildren: RouteObject[] = ROUTE_MANIFEST.filter((route) => {
  const world = normalizeWorld(route.world);
  return world !== 'admin' && route.routeId !== 'G01' && route.routeId !== 'G22';
}).map((route) => ({
  path: relativePath(route.path),
  element: elementFor(route),
}));

const rootRoute = ROUTES_BY_ID.get('G01');

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: rootRoute ? elementFor(rootRoute) : <AtlasHomePage /> },
      ...publicChildren,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <AdminHomePage /> },
      { path: 'moderation', element: <AdminModerationPage /> },
      { path: 'audit', element: <AdminAuditPage /> },
    ],
  },
];
