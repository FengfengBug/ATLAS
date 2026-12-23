import { Link, NavLink, useLocation } from 'react-router';
import { BrandMark } from '../../shared/components/BrandMark';
import { IconButton } from '../../shared/components/IconButton';
import { ArrowLeftIcon, SearchIcon, UserIcon } from '../../shared/components/Icons';
import { getWorldHome, resolveRouteContext, WORLD_NAV } from '../../app/shellNav';
import { useShell } from '../../app/shellContext';
import styles from './MobileBars.module.css';

export function MobileTopBar() {
  const location = useLocation();
  const { openSearch } = useShell();
  const { route, world, worldName } = resolveRouteContext(location.pathname);
  const worldHome = getWorldHome(world);
  const canGoBack = Boolean(route) && location.pathname !== worldHome;

  return (
    <header className={`${styles.top} glassSurface`} data-glass-tone="light" data-shell-region="mobile-top">
      {canGoBack ? (
        <Link to={worldHome} className={styles.topBack} aria-label={`返回${worldName}首页`}>
          <ArrowLeftIcon size={19} />
        </Link>
      ) : (
        <Link to="/" className={styles.topBrand} aria-label="ATLAS 首页">
          <BrandMark size={26} tone="dark" />
          <span className={styles.topWord} aria-hidden="true">
            ATLAS
          </span>
        </Link>
      )}
      <span className={styles.topPage} aria-current="page">
        {route?.pageName ?? '未找到页面'}
      </span>
      <IconButton label="打开壳层搜索" variant="plain" onClick={openSearch} className={styles.topAction}>
        <SearchIcon size={19} />
      </IconButton>
    </header>
  );
}

export function MobileWorldBar() {
  return (
    <nav
      className={`${styles.bottomNav} glassSurface`}
      aria-label="移动端世界导航"
      data-glass-tone="light"
      data-shell-region="mobile-bar"
    >
      {WORLD_NAV.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.key}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              [styles.bottomItem, isActive ? styles.bottomItemActive : ''].filter(Boolean).join(' ')
            }
            aria-label={`${item.label} — ${item.description}`}
          >
            <Icon size={20} />
            <span>{item.shortLabel}</span>
          </NavLink>
        );
      })}
      <NavLink
        to="/me"
        className={({ isActive }) =>
          [styles.bottomItem, isActive ? styles.bottomItemActive : ''].filter(Boolean).join(' ')
        }
        aria-label="我的图集"
      >
        <UserIcon size={20} />
        <span>我的</span>
      </NavLink>
    </nav>
  );
}
