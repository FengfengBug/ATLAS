import { NavLink } from 'react-router';
import styles from './MuseumTabs.module.css';

const MUSEUM_TABS = [
  { to: '/museum/real', label: '真实场馆', index: '01', badge: '' },
  { to: '/museum/virtual', label: '虚拟展馆', index: '02', badge: '用户策展' },
  { to: '/museum/film', label: '影视展馆', index: '03', badge: '' },
  { to: '/museum/music', label: '音乐展馆', index: '04', badge: 'Coming Soon' },
];

export function MuseumTabs() {
  return (
    <div className={styles.tabsWrap}>
      <span className={styles.label}>Museum Sections</span>
      <nav className={styles.tabs} aria-label="展馆分区">
        {MUSEUM_TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              [styles.tab, isActive ? styles.tabActive : ''].filter(Boolean).join(' ')
            }
          >
            <span className={styles.tabIndex} aria-hidden="true">
              {tab.index}
            </span>
            <span>{tab.label}</span>
            {tab.badge ? <span className={styles.tabBadge}>· {tab.badge}</span> : null}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
