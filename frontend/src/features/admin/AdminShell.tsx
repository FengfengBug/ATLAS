import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { BrandMark } from '../../shared/components/BrandMark';
import {
  ArrowUpRightIcon,
  LayersIcon,
  LockIcon,
  ShieldIcon,
  SourceIcon,
} from '../../shared/components/Icons';
import { StatusChip } from '../../shared/components/StatusChip';
import { resolveRouteContext } from '../../app/shellNav';
import styles from './AdminShell.module.css';

const ADMIN_NAV = [
  { to: '/admin', label: '后台概览', icon: LayersIcon, end: true },
  { to: '/admin/moderation', label: '内容审核', icon: ShieldIcon, end: false },
  { to: '/admin/audit', label: '审计日志', icon: SourceIcon, end: false },
];

export function AdminShell() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstRenderRef = useRef(true);
  const { route } = resolveRouteContext(location.pathname);
  const pageName = route?.pageName ?? '管理后台';

  useEffect(() => {
    document.title = `${pageName} · ATLAS 管理后台`;
  }, [pageName]);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return undefined;
    }
    window.scrollTo(0, 0);
    const timer = window.setTimeout(() => mainRef.current?.focus({ preventScroll: true }), 0);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className={styles.admin} data-world="admin">
      <a
        className={`skipLink ${styles.adminSkip}`}
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus({ preventScroll: true });
        }}
      >
        跳到主要内容
      </a>

      <header className={styles.header}>
        <div className={styles.brand}>
          <BrandMark size={28} tone="light" />
          <span className={styles.brandWord}>ATLAS</span>
          <span className={styles.divider} aria-hidden="true" />
          <span className={styles.title}>管理后台</span>
        </div>
        <div className={styles.headerRight}>
          <StatusChip tone="preview" onDark>
            后台壳层预览
          </StatusChip>
          <Link to="/" className={styles.backLink}>
            返回公众站
            <ArrowUpRightIcon size={15} />
          </Link>
        </div>
      </header>

      <div className={styles.body}>
        <aside className={styles.side} aria-label="管理后台导航">
          <p className={styles.sideLabel}>Admin Console / P0</p>
          <nav className={styles.nav} aria-label="后台分区">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    [styles.navItem, isActive ? styles.navItemActive : ''].filter(Boolean).join(' ')
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className={styles.sideNote}>
            <LockIcon size={17} />
            <p>
              仅 ADMIN 可访问。
              <br />
              权限与审计系统尚未接入，当前只展示壳层边界。
            </p>
          </div>
        </aside>

        <main id="main-content" ref={mainRef} tabIndex={-1} className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
