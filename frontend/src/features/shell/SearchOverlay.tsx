import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useShell } from '../../app/shellContext';
import { filterShellIndex } from '../../app/shellNav';
import { CloseIcon, SearchIcon } from '../../shared/components/Icons';
import { IconButton } from '../../shared/components/IconButton';
import { Kbd } from '../../shared/components/Kbd';
import { useGlassSpotlight } from '../../shared/hooks/useGlassSpotlight';
import { emitLightFieldInput } from '../../shared/light/lightFieldBus';
import styles from './SearchOverlay.module.css';

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useShell();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { ref: panelGlassRef, spotlightProps } = useGlassSpotlight<HTMLDivElement>();
  const setPanelNode = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      panelGlassRef.current = node;
    },
    [panelGlassRef],
  );
  const [query, setQuery] = useState('');
  const [wasOpen, setWasOpen] = useState(isSearchOpen);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // 每次打开时清空上一次的查询词（React 允许的 render 期状态调整，避免 effect 内同步 setState）。
  if (isSearchOpen !== wasOpen) {
    setWasOpen(isSearchOpen);
    if (isSearchOpen && query !== '') {
      setQuery('');
    }
  }

  const results = useMemo(() => filterShellIndex(query), [query]);

  useEffect(() => {
    if (isSearchOpen) {
      lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      return () => {
        window.clearTimeout(focusTimer);
        document.body.style.overflow = previousOverflow;
      };
    }

    const previous = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (previous && document.contains(previous)) {
      const restoreTimer = window.setTimeout(() => previous.focus(), 0);
      return () => window.clearTimeout(restoreTimer);
    }
    return undefined;
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeSearch();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        const inside = panelRef.current.contains(active);

        if (event.shiftKey && (active === first || !inside)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !inside)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    closeSearch();
  };

  return (
    <AnimatePresence>
      {isSearchOpen ? (
        <motion.div
          className={styles.layer}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
        >
          <motion.button
            type="button"
            className={styles.backdrop}
            onClick={closeSearch}
            tabIndex={-1}
            aria-label="关闭搜索浮层"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            ref={setPanelNode}
            {...spotlightProps}
            className={`${styles.panel} glassSurface glassOverlay`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-dialog-title"
            data-glass-tone="light"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -12, scale: reduceMotion ? 1 : 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -8, scale: reduceMotion ? 1 : 0.99 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <h2 id="search-dialog-title" className="srOnly">
              壳层搜索
            </h2>

            <form className={styles.field} onSubmit={handleSubmit} role="search">
              <SearchIcon size={20} className={styles.fieldIcon} />
              <label htmlFor="shell-search-input" className="srOnly">
                搜索壳层页面、世界或路径
              </label>
              <input
                ref={inputRef}
                id="shell-search-input"
                className={styles.input}
                type="search"
                value={query}
                onChange={(event) => {
                  const nextQuery = event.target.value;
                  setQuery(nextQuery);
                  if (nextQuery.length > 0) emitLightFieldInput(nextQuery.length);
                }}
                placeholder="搜索壳层页面、世界或路径…"
                autoComplete="off"
                aria-controls="shell-search-results"
              />
              <IconButton label="关闭搜索" variant="soft" onClick={closeSearch}>
                <CloseIcon size={18} />
              </IconButton>
            </form>

            <div className={styles.resultsHead}>
              <strong>壳层导航索引</strong>
              <span role="status" aria-live="polite">
                显示 {results.length} / {filterShellIndex('').length} 个入口
              </span>
            </div>

            <div id="shell-search-results" className={styles.results}>
              {results.length > 0 ? (
                results.map((entry) => (
                  <Link
                    key={entry.routeId}
                    to={entry.path}
                    className={styles.result}
                    onClick={closeSearch}
                  >
                    <span className={styles.resultGroup}>{entry.group}</span>
                    <span className={styles.resultTitle}>{entry.title}</span>
                    <span className={styles.resultPath}>{entry.path}</span>
                  </Link>
                ))
              ) : (
                <div className={styles.empty}>
                  <strong>没有匹配的壳层入口</strong>
                  可以按世界名、页面名或路径片段查找，或按 Enter 前往搜索页。
                </div>
              )}
            </div>

            <div className={styles.footer}>
              <span className={styles.footerKeys}>
                <span>
                  <Kbd size="sm">Esc</Kbd> 关闭
                </span>
                <span>
                  <Kbd size="sm">Enter</Kbd> 打开搜索页
                </span>
                <span>
                  <Kbd size="sm">Tab</Kbd> 在浮层内移动
                </span>
              </span>
              <span>当前只索引壳层导航，内容搜索尚未接入</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
