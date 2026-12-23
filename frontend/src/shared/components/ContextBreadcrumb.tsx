import { useState } from 'react';
import { Link } from 'react-router';
import styles from './ContextBreadcrumb.module.css';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface ContextBreadcrumbProps {
  items: BreadcrumbItem[];
  maxItems?: number;
  ariaLabel?: string;
  className?: string;
}

interface RenderedItem extends BreadcrumbItem {
  originalIndex: number;
}

export function ContextBreadcrumb({
  items,
  maxItems = 4,
  ariaLabel = '面包屑',
  className,
}: ContextBreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);
  const limit = Math.max(3, maxItems);
  const shouldCollapse = !expanded && items.length > limit;

  let visibleItems: RenderedItem[];
  let hasEllipsis = false;

  if (shouldCollapse) {
    const first = items[0];
    const tail = items.slice(-2);
    visibleItems = [
      { ...first, originalIndex: 0 },
      ...tail.map((item, index) => ({ ...item, originalIndex: items.length - 2 + index })),
    ];
    hasEllipsis = true;
  } else {
    visibleItems = items.map((item, index) => ({ ...item, originalIndex: index }));
  }

  const lastIndex = items.length - 1;

  return (
    <nav className={[styles.crumbs, className].filter(Boolean).join(' ')} aria-label={ariaLabel}>
      <ol className={styles.list}>
        {visibleItems.map((item, index) => {
          const isCurrent = item.originalIndex === lastIndex;
          const showSeparator = index > 0;
          const showEllipsisBefore = hasEllipsis && index === 1;

          return (
            <li key={`${item.originalIndex}-${item.label}`} className={styles.item}>
              {showSeparator ? (
                <span className={styles.separator} aria-hidden="true">
                  /
                </span>
              ) : null}
              {showEllipsisBefore ? (
                <>
                  <button
                    type="button"
                    className={styles.more}
                    onClick={() => setExpanded(true)}
                    aria-label="展开完整面包屑"
                    aria-expanded={false}
                  >
                    …
                  </button>
                  <span className={styles.separator} aria-hidden="true">
                    /
                  </span>
                </>
              ) : null}
              {isCurrent ? (
                <span className={styles.current} aria-current="page">
                  {item.label}
                </span>
              ) : item.to ? (
                <Link to={item.to} className={styles.link}>
                  {item.label}
                </Link>
              ) : (
                <span className={styles.plain}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
