import { NavLink } from 'react-router';
import styles from './ModuleTabs.module.css';

export interface ModuleTabItem {
  to: string;
  label: string;
  index?: string;
  badge?: string;
  disabled?: boolean;
}

interface ModuleTabsProps {
  items: ModuleTabItem[];
  ariaLabel: string;
  label?: string;
  maxItems?: number;
  className?: string;
}

const DEFAULT_MAX_ITEMS = 5;

export function ModuleTabs({
  items,
  ariaLabel,
  label,
  maxItems = DEFAULT_MAX_ITEMS,
  className,
}: ModuleTabsProps) {
  const visibleItems = items.slice(0, Math.min(5, Math.max(1, maxItems)));

  return (
    <div className={[styles.tabsWrap, className].filter(Boolean).join(' ')}>
      {label ? <span className={styles.label}>{label}</span> : null}
      <nav className={styles.tabs} aria-label={ariaLabel}>
        {visibleItems.map((tab) => {
          const content = (
            <>
              {tab.index ? (
                <span className={styles.tabIndex} aria-hidden="true">
                  {tab.index}
                </span>
              ) : null}
              <span>{tab.label}</span>
              {tab.badge ? <span className={styles.tabBadge}>· {tab.badge}</span> : null}
            </>
          );

          if (tab.disabled) {
            return (
              <span key={tab.to} className={`${styles.tab} ${styles.tabDisabled}`} aria-disabled="true">
                {content}
              </span>
            );
          }

          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) => [styles.tab, isActive ? styles.tabActive : ''].filter(Boolean).join(' ')}
            >
              {content}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
