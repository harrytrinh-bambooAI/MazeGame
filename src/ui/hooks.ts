import { useEffect, useRef, useState } from 'preact/hooks';
import { underDrawer } from '@/app/drawerCover';
import type { Store } from '@/app/store';
import { hintText } from '@/domain/input/controlHint';
import { controlMode, onTouchDetected, type TouchSetting } from '@/app/touch';

/** Chế độ điều khiển đang dùng (bàn phím / cảm ứng / tay cầm); cắm hay rút tay cầm thì đổi ngay (IN-49). */
export function useControlMode(setting: TouchSetting | undefined) {
  const [mode, setMode] = useState(() => controlMode(setting));
  useEffect(() => {
    const f = () => setMode(controlMode(setting));
    f();
    return onTouchDetected(f);
  }, [setting]);
  return mode;
}

/** Đổi câu nhắc phím theo cách chơi đang dùng; đổi cách chơi thì vẽ lại (K-260101-422). */
export function useSay(setting: TouchSetting | undefined) {
  const mode = useControlMode(setting);
  return (text: string) => hintText(text, mode);
}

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
export function useKeyboardNav(onBack?: () => void, opts: { tab?: boolean } = {}) {
  const tab = opts.tab ?? true;
  const ref = useRef<HTMLDivElement>(null);
  // Đóng khung → trả focus về chỗ đang đứng trước khi mở (tay cầm/bàn phím quay lại đúng ô cũ). Khai báo TRƯỚC effect focus đầu.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    return () => {
      if (prev && prev !== document.body && prev.isConnected) prev.focus();
    };
  }, []);
  const focused = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    // Bỏ phần tử không hiện (vd nằm trong <details> đang đóng): focus() vào đó không có tác dụng → kẹt phím.
    const items = () => [...root.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')].filter((e) => e.getClientRects().length > 0 && !e.closest('[inert]') && !underDrawer(e));
    // Khung vẽ lại thì effect chạy lại: ô đang chọn trong khung giữ nguyên, chỉ chọn nút đầu khi khung mới hoặc focus đã rơi ra ngoài.
    // Thông báo thẻ khoá đang mở trên khung này: khung vẽ lại không giành tiêu điểm.
    const note = document.activeElement?.closest?.('[data-lock-note]');
    if (focused.current !== root || (!root.contains(document.activeElement) && !note)) (root.querySelector<HTMLElement>('[data-autofocus]') ?? items()[0])?.focus();
    focused.current = root;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onBack) {
        e.preventDefault();
        e.stopPropagation(); // khung lồng nhau (thẻ trong màn): chỉ khung trong cùng đóng
        onBack();
        return;
      }
      // US-UI-08: Tab / Shift+Tab đi vòng trong khung (bàn phím game bắt Tab trên window nên trình duyệt không tự chuyển focus).
      if (e.key === 'Tab' && tab && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const list = items();
        if (!list.length) return;
        e.preventDefault();
        e.stopPropagation();
        const i = list.indexOf(document.activeElement as HTMLElement);
        const step = e.shiftKey ? -1 : 1;
        list[i < 0 ? (step > 0 ? 0 : list.length - 1) : (i + step + list.length) % list.length]!.focus();
        return;
      }
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      const list = items();
      if (!list.length) return;
      e.preventDefault();
      e.stopPropagation();
      const i = list.indexOf(document.activeElement as HTMLElement);
      list[(i + dir + list.length) % list.length]!.focus();
    };
    // Space trên nút trong khung là của nút: không cho lan tới window, nơi cảnh mê cung giữ phím (capture → preventDefault làm nút không bấm được).
    // Trong ván (không đứng trên nút của khung) thì Space vẫn tới game.
    const onSpace = (e: KeyboardEvent) => {
      if (e.key === ' ' && (e.target as HTMLElement).closest('button')) e.stopPropagation();
    };
    root.addEventListener('keydown', onSpace);
    root.addEventListener('keyup', onSpace);
    root.addEventListener('keydown', onKey);
    return () => {
      root.removeEventListener('keydown', onSpace);
      root.removeEventListener('keyup', onSpace);
      root.removeEventListener('keydown', onKey);
    };
  }, [onBack, tab]);
  return ref;
}

/** Màn nhỏ (điện thoại ngang ≤ 500px cao, hoặc hẹp ≤ 760px): bảng DOM chuyển sang bố cục 1 cột + tấm chi tiết (D6).
 *  Trùng với khối CSS "Điện thoại ngang (D6)" trong styles.css. */
export const COMPACT_MQ = 'all'; // D11: mọi khổ dùng bố cục điện thoại ngang (iPad/web phóng theo --ui-z)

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
export const PHONE_LAND_MQ = '(min-width: 600px)'; // D11: không còn điều kiện chiều cao

/** iPad / PC (≥ 860 px, cao > 500): chi tiết món là cột riêng. Điện thoại cỡ lớn dùng tấm như 667 (K-251231-900: cột 190 px không chứa nổi 4 nút một hàng). */
export function useMedia860(): boolean {
  return useMedia('(min-width: 860px) and (min-height: 501px)');
}

export function usePhoneLand(): boolean {
  return useMedia(PHONE_LAND_MQ);
}
