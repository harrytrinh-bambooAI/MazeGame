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

/** Màn nhỏ (điện thoại ngang ≤ 500px cao, hoặc hẹp ≤ 760px): bảng DOM chuyển sang bố cục 1 cột + tấm chi tiết (D6).
 *  Trùng với khối CSS "Điện thoại ngang (D6)" trong styles.css. */
export const COMPACT_MQ = '(max-height: 500px), (max-width: 760px)';

function useMedia(query: string): boolean {
  const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null;
  const [on, setOn] = useState(() => mq?.matches ?? false);
  useEffect(() => {
    if (!mq) return;
    const f = () => setOn(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  return on;
}

export function useCompact(): boolean {
  return useMedia(COMPACT_MQ);
}

/** Điện thoại nằm ngang (cao ≤ 500px, rộng ≥ 600px): Balo/Cửa hàng/Xưởng dùng bố cục hai–ba cột, chi tiết luôn hiện bên phải,
 *  ít chữ, nhóm bằng biểu tượng. Trùng khối CSS "Điện thoại ngang" thứ hai trong styles.css. */
export const PHONE_LAND_MQ = '(max-height: 500px) and (min-width: 600px)';

export function usePhoneLand(): boolean {
  return useMedia(PHONE_LAND_MQ);
}
