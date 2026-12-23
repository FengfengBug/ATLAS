import { createContext, useContext } from 'react';

export interface ShellContextValue {
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  isFocusMode: boolean;
  setFocusMode: (active: boolean) => void;
}

export const ShellContext = createContext<ShellContextValue | undefined>(undefined);

export function useShell(): ShellContextValue {
  const value = useContext(ShellContext);
  if (!value) {
    throw new Error('useShell 必须在 ShellProvider 内使用');
  }
  return value;
}

export function getSearchShortcutLabel(): string {
  if (typeof navigator === 'undefined') return 'Ctrl K';
  const platform = navigator.platform ?? '';
  const userAgent = navigator.userAgent ?? '';
  const isApple = /mac|iphone|ipad|ipod/i.test(`${platform} ${userAgent}`);
  return isApple ? '⌘ K' : 'Ctrl K';
}