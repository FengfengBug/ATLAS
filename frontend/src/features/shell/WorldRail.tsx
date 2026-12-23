import { Link, NavLink } from 'react-router';
import { BrandMark } from '../../shared/components/BrandMark';
import { KeyIcon, SearchIcon, UserIcon } from '../../shared/components/Icons';
import { WORLD_NAV } from '../../app/shellNav';
import { useShell } from '../../app/shellContext';
import styles from './WorldRail.module.css';

export function WorldRail() {
  const { openSearch } = useShell();

  return (
    <aside className={styles.rail} aria-label="ATLAS 世界导航" data-shell-region="rail">
      <Link to="/" className={styles.brand} aria-label="ATLAS 地球画布首页">
        <BrandMark size={34} tone="light" />
        <span className={styles.brandWord} aria-hidden="true">
          ATLAS
        </span>
      </Link>

      <div className={styles.rule} aria-hidden="true" />

      <nav className={styles.nav} aria-label="主世界">
        {WORLD_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => [styles.item, isActive ? styles.active : ''].filter(Boolean).join(' ')}
              aria-label={`${item.label} — ${item.description}`}
            >
              <span className={styles.index} aria-hidden="true">
                {item.index}
              </span>
              <Icon size={21} />
              <span className={styles.label}>{item.shortLabel}</span>
              <span className={styles.tooltip} aria-hidden="true">
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className={styles.bottom}>
        <button
          type="button"
          className={styles.smallItem}
          onClick={openSearch}
          aria-label="打开壳层搜索"
        >
          <SearchIcon size={18} />
          <span>搜索</span>
        </button>
        <NavLink
          to="/me"
          className={({ isActive }) =>
            [styles.smallItem, isActive ? styles.smallItemActive : ''].filter(Boolean).join(' ')
          }
          aria-label="我的图集"
        >
          <UserIcon size={18} />
          <span>我的</span>
        </NavLink>
        <NavLink
          to="/login"
          className={({ isActive }) =>
            [styles.smallItem, isActive ? styles.smallItemActive : ''].filter(Boolean).join(' ')
          }
          aria-label="登录或注册"
        >
          <KeyIcon size={18} />
          <span>登录</span>
        </NavLink>
      </div>
    </aside>
  );
}
