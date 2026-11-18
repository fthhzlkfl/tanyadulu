import { useEffect, useRef } from 'react';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Accessible dialog behaviour: moves focus into the dialog (to `initialRef` or the first
 * focusable element), keeps Tab inside it, closes on Escape, and returns focus to whatever
 * was focused before it opened.
 */
export function useDialog(onClose, initialRef) {
  const ref = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    const root = ref.current;
    const first = initialRef?.current ?? root?.querySelector(FOCUSABLE);
    first?.focus({ preventScroll: false });

    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab' || !root) return;
      const items = [...root.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled);
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      const inside = root.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === firstEl || !inside)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && (document.activeElement === lastEl || !inside)) { e.preventDefault(); firstEl.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) opener.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}
