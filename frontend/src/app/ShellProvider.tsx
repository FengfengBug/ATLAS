import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ShellContext } from './shellContext';

export function ShellProvider({ children }: { children: ReactNode }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const value = useMemo(
    () => ({ isSearchOpen, openSearch, closeSearch }),
    [isSearchOpen, openSearch, closeSearch],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}
