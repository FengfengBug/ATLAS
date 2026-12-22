import { Link, NavLink, useLocation } from 'react-router';
import { useShell, getSearchShortcutLabel } from '../../app/shellContext';
import { getWorldHome, resolveRouteContext } from '../../app/shellNav';
import { SearchIcon } from '../../shared/components/Icons';
import { StatusChip } from '../../shared/components/StatusChip';
import styles from './ContextBar.module.css';

export function ContextBar() {
  const location = useLocation();
  const { openSearch } = useShell();
  const { route, world, worldName } = resolveRouteContext(location.pathname);
  const pageName = route?.pageName ?? '未找到页面';
  const worldHome = getWorldHome(world);
  const shortcut = getSearchShortcutLabel();

  return (
    <header className={`${styles.bar} glassSurface`}>
      <div className={styles.left}>
        <span className={styles.worldMark} aria-hidden="true" />
        <nav className={styles.crumbs} aria-label="面包屑">
          <Link to={worldHome}>{worldName}</Link>
          <span className={styles.separator} aria-hidden="true">
            /
          </span>
          <span className={styles.current} aria-current="page">
            {pageName}
          </span>
        </nav>
      </div>

      <div className={styles.right}>
        <span className={styles.statusSlot}>
          <StatusChip tone="preview">界面壳层预览 · 数据未接入</StatusChip>
        </span>
        <button
          type="button"
          className={styles.searchTrigger}
          onClick={openSearch}
          aria-label={`打开壳层搜索（${shortcut}）`}
        >
          <SearchIcon size={16} />
          <span>搜索</span>
          <kbd>{shortcut}</kbd>
        </button>
        <NavLink
          to="/sources"
          className={({ isActive }) => [styles.textLink, isActive ? styles.textLinkActive : ''].filter(Boolean).join(' ')}
        >
          来源
        </NavLink>
        <NavLink
          to="/about"
          className={({ isActive }) => [styles.textLink, isActive ? styles.textLinkActive : ''].filter(Boolean).join(' ')}
        >
          关于
        </NavLink>
        <Link to="/login" className={styles.loginLink}>
          登录
        </Link>
      </div>
    </header>
  );
}
