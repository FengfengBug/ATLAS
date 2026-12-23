import { useEffect, useRef } from 'react';
import { useShell } from '../../../app/shellContext';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * 沉浸层通用行为：折叠公共壳层、锁定页面滚动、Escape 退出、焦点陷阱与退出后焦点归还。
 * 只在 active 为 true 时生效，退出或卸载时恢复原状。
 */
export function useImmersiveDialog(active: boolean, onExit: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const onExitRef = useRef(onExit);
  const { setFocusMode } = useShell();

  useEffect(() => {
    onExitRef.current = onExit;
  }, [onExit]);

  useEffect(() => {
    if (!active) return undefined;
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    triggerRef.current = previousFocus;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setFocusMode(true);

    const focusTimer = window.setTimeout(() => {
      dialog?.focus({ preventScroll: true });
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onExitRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true',
      );
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;
      if (event.shiftKey) {
        if (current === first || current === dialog || !dialog.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !dialog.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      setFocusMode(false);
      const restoreTarget = triggerRef.current;
      if (restoreTarget && document.contains(restoreTarget)) {
        window.setTimeout(() => restoreTarget.focus({ preventScroll: true }), 0);
      }
    };
  }, [active, setFocusMode]);

  return dialogRef;
}