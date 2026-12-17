import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Provides Escape-key dismissal, body scroll locking, and focus trapping/restoration
 * for accessible modals and drawers.
 */
export function useAccessibleModal(isOpen, containerRef, onClose) {
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const page = document.getElementById('menu-page');
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const container = containerRef.current;
    const getFocusable = () => Array.from(container?.querySelectorAll(FOCUSABLE_SELECTOR) ?? [])
      .filter((element) => element.getClientRects().length > 0);
    const initialFocus = container?.querySelector('[data-initial-focus]') ||
      getFocusable()[0] || container;
    initialFocus?.focus({ preventScroll: true });
    if (page) page.inert = true;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }

      if (event.key === 'Tab' && container) {
        const focusable = getFocusable();
        if (focusable.length === 0) {
          event.preventDefault();
          container.focus();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (page) page.inert = false;
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [isOpen, containerRef]);
}
