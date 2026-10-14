import { useEffect, useRef, useState } from 'preact/hooks';
import type { Store } from '@/app/store';

export function useStore<T extends object, R>(store: Store<T>, select: (s: T) => R): R {
  const [value, setValue] = useState(() => select(store.get()));
  const sel = useRef(select);
  sel.current = select;
  useEffect(() => store.subscribe((s) => setValue(() => sel.current(s))), [store]);
  return value;
}

/**
 * Điều hướng bàn phím trong một khung (CORE-01): ↑↓←→ chuyển giữa các phần tử [data-nav],
 * Enter/Space bấm (mặc định của nút), Esc gọi onBack. Tự focus phần tử đầu khi mở.
 */
export function useKeyboardNav(onBack?: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = () => [...root.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')];
    const first = root.querySelector<HTMLElement>('[data-autofocus]') ?? items()[0];
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onBack) {
        e.preventDefault();
        onBack();
        return;
      }
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      const list = items();
      if (!list.length) return;
      e.preventDefault();
      const i = list.indexOf(document.activeElement as HTMLElement);
      list[(i + dir + list.length) % list.length]!.focus();
    };
    root.addEventListener('keydown', onKey);
    return () => root.removeEventListener('keydown', onKey);
  }, [onBack]);
  return ref;
}
