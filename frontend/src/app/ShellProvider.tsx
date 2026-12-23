import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ShellContext } from './shellContext';

export function ShellProvider({ children }: { children: ReactNode }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const setFocusMode = useCallback((active: boolean) => setIsFocusMode(active), []);

  const value = useMemo(
    () => ({ isSearchOpen, openSearch, closeSearch, isFocusMode, setFocusMode }),
    [isSearchOpen, openSearch, closeSearch, isFocusMode, setFocusMode],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}