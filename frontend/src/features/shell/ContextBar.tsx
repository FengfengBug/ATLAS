import { Link, NavLink, useLocation } from 'react-router';
import { useShell, getSearchShortcutLabel } from '../../app/shellContext';
import { getWorldHome, resolveRouteContext } from '../../app/shellNav';
import { ContextBreadcrumb } from '../../shared/components/ContextBreadcrumb';
import { Kbd } from '../../shared/components/Kbd';
import { SearchIcon } from '../../shared/components/Icons';
import { StatusChip } from '../../shared/components/StatusChip';
import { useGlassSpotlight } from '../../shared/hooks/useGlassSpotlight';
import styles from './ContextBar.module.css';

export function ContextBar() {
  const location = useLocation();
  const { openSearch } = useShell();
  const { route, world, worldName } = resolveRouteContext(location.pathname);
  const pageName = route?.pageName ?? '未找到页面';
  const worldHome = getWorldHome(world);
  const shortcut = getSearchShortcutLabel();
  const { ref, spotlightProps } = useGlassSpotlight<HTMLElement>();

  return (
    <header
      ref={ref}
      {...spotlightProps}
      className={`${styles.bar} glassSurface`}
      data-glass-tone="light"
      data-shell-region="context"
    >
      <div className={styles.left}>
        <span className={styles.worldMark} aria-hidden="true" />
        <ContextBreadcrumb
          items={[
            { label: worldName, to: worldHome },
            { label: pageName },
          ]}
        />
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
          <Kbd size="sm" className={styles.shortcut}>
            {shortcut}
          </Kbd>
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
      <span className={styles.scrollProgress} aria-hidden="true" data-testid="scroll-progress" />
    </header>
  );
}
