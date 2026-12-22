import { Link, NavLink, useLocation } from 'react-router';
import { BrandMark } from '../../shared/components/BrandMark';
import { SearchIcon, UserIcon } from '../../shared/components/Icons';
import { resolveRouteContext, WORLD_NAV } from '../../app/shellNav';
import { useShell } from '../../app/shellContext';
import styles from './MobileBars.module.css';

export function MobileTopBar() {
  const location = useLocation();
  const { openSearch } = useShell();
  const { route } = resolveRouteContext(location.pathname);

  return (
    <header className={`${styles.top} glassSurface`}>
      <Link to="/" className={styles.topBrand} aria-label="ATLAS 首页">
        <BrandMark size={26} tone="dark" />
        <span className={styles.topWord} aria-hidden="true">
          ATLAS
        </span>
      </Link>
      <span className={styles.topPage} aria-current="page">
        {route?.pageName ?? '未找到页面'}
      </span>
      <button type="button" className={styles.topSearch} onClick={openSearch} aria-label="打开壳层搜索">
        <SearchIcon size={19} />
      </button>
    </header>
  );
}

export function MobileWorldBar() {
  return (
    <nav className={`${styles.bottomNav} glassSurface`} aria-label="移动端世界导航">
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
