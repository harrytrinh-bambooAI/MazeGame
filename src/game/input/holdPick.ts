// K-260101-363: phím / nút tay cầm của ô vật phẩm. Nhả sớm = dùng; giữ đủ lâu = mở bảng, ← → chọn, nhả là chốt.
export const ITEM_HOLD_MS = 500;

export interface HoldPickHandlers {
  tap: () => void;
  open: () => void;
  move: (dir: -1 | 1) => void;
  commit: () => void;
  cancel: () => void;
}

export function holdPick(h: HoldPickHandlers, ms = ITEM_HOLD_MS) {
  let state: 'idle' | 'down' | 'open' = 'idle';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const reset = () => {
    clearTimeout(timer);
    const was = state;
    state = 'idle';
    return was;
  };
  return {
    down() {
      if (state !== 'idle') return;
      state = 'down';
      timer = setTimeout(() => {
        state = 'open';
        h.open();
      }, ms);
    },
    up() {
      const was = reset();
      if (was === 'down') h.tap();
      else if (was === 'open') h.commit();
    },
    move(dir: -1 | 1) {
      if (state === 'open') h.move(dir);
    },
    /** Tạm dừng, mở Balo, bé ngã… — bỏ, không dùng, không đổi lựa chọn. */
    cancel() {
      if (reset() === 'open') h.cancel();
    },
    get open() {
      return state === 'open';
    },
  };
}
