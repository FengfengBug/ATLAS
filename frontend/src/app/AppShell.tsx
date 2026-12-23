import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { ContextBar } from '../features/shell/ContextBar';
import { MobileTopBar, MobileWorldBar } from '../features/shell/MobileBars';
import { SearchOverlay } from '../features/shell/SearchOverlay';
import { WorldRail } from '../features/shell/WorldRail';
import { PageLoading } from '../shared/components/PageLoading';
import { mountMotionSystem } from '../shared/motion/motionEngine';
import { resolveRouteContext } from './shellNav';
import { useShell } from './shellContext';
import styles from './AppShell.module.css';

export function AppShell() {
  const location = useLocation();
  const { openSearch, isSearchOpen, isFocusMode } = useShell();
  const routeContext = resolveRouteContext(location.pathname);
  const pageName = routeContext.route?.pageName ?? '未找到页面';
  const shellRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const firstRenderRef = useRef(true);

  useLayoutEffect(() => {
    const root = shellRef.current;
    if (!root) return undefined;
    return mountMotionSystem({ root });
  }, []);

  useEffect(() => {
    document.title = `${pageName} · ATLAS`;
  }, [pageName]);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return undefined;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const timer = window.setTimeout(() => {
      mainRef.current?.focus({ preventScroll: true });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [openSearch]);

  return (
    <div
      ref={shellRef}
      className={styles.shell}
      data-world={routeContext.world}
      data-motion-root="true"
      data-search-open={isSearchOpen ? 'true' : undefined}
      data-focus-mode={isFocusMode ? 'true' : undefined}
    >
      <a
        className="skipLink"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus({ preventScroll: true });
          mainRef.current?.scrollIntoView({ block: 'start' });
        }}
      >
        跳到主要内容
      </a>

      <WorldRail />
      <ContextBar />
      <MobileTopBar />

      <div className={styles.frame}>
        <main id="main-content" ref={mainRef} tabIndex={-1} className={styles.main}>
          <div key={location.pathname} className={styles.routeView} data-route-view={location.pathname}>
            <Suspense fallback={<PageLoading />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      <MobileWorldBar />
      <SearchOverlay />
    </div>
  );
}
