// Trạng thái "cập nhật bản mới" của PWA (UPD-01). Thuần logic, không đụng DOM/service worker: offline.ts gọi `reduceUpdate`,
// giao diện đọc `updateStore`. Bản mới chỉ kích hoạt khi bé/phụ huynh bấm 🔄 (không tự tải lại giữa chừng).
import { createStore, type Store } from '@/app/store';

export type UpdateStatus = 'idle' | 'checking' | 'available' | 'latest' | 'error';
export type UpdateEvent = 'checkStart' | 'waiting' | 'noUpdate' | 'failed';

/** `available` là trạng thái "dính": đã có bản chờ thì kiểm lại không được xoá nó. */
export function reduceUpdate(cur: UpdateStatus, ev: UpdateEvent): UpdateStatus {
  if (cur === 'available') return 'available';
  switch (ev) {
    case 'waiting':
      return 'available';
    case 'checkStart':
      return 'checking';
    case 'noUpdate':
      return 'latest';
    case 'failed':
      return 'error';
  }
}

/** Quay lại app (iOS PWA không tự kiểm): chỉ hỏi máy chủ nếu đã quá `minGapMs` từ lần kiểm trước. */
export function shouldCheckOnVisible(now: number, lastCheck: number, minGapMs: number): boolean {
  return now - lastCheck >= minGapMs;
}

/** Màn nào được hiện nút 🔄: màn chính / Hành trình / căn cứ; không hiện khi đang chơi, tạm dừng, boss, sảnh chơi cùng. */
export const UPDATE_CHIP_SCREENS: readonly string[] = ['title', 'journeys', 'base'];
export function canShowUpdateChip(status: UpdateStatus, screen: string, splash: boolean, inParty = false): boolean {
  return status === 'available' && !splash && !inParty && UPDATE_CHIP_SCREENS.includes(screen);
}

/** Nút "Cập nhật" trong Cài đặt: khoá khi Cài đặt mở từ tạm dừng giữa ván hoặc khi đang ở sảnh/phòng chơi cùng (tải lại sẽ rớt phòng). */
export function canApplyUpdateNow(settingsReturn: string, inParty: boolean): boolean {
  return !inParty && settingsReturn !== 'paused' && settingsReturn !== 'playing';
}

export const updateStore: Store<{ status: UpdateStatus }> = createStore<{ status: UpdateStatus }>({ status: 'idle' });
/** Sảnh chơi cùng đang mở (LobbyHost bật/tắt): chặn nút 🔄 vì tải lại sẽ rớt phòng. */
export const partyOpenStore: Store<{ open: boolean }> = createStore<{ open: boolean }>({ open: false });
export const setUpdate = (ev: UpdateEvent): void => updateStore.set((s) => ({ status: reduceUpdate(s.status, ev) }));

/** Móc do offline.ts điền khi service worker đã đăng ký (bản dev không có → "đã mới nhất"). */
export const updateActions: { check: () => Promise<void>; apply: () => void } = {
  check: () => {
    setUpdate('noUpdate');
    return Promise.resolve();
  },
  apply: () => location.reload(),
};

/** UPD-03: nút 🔄 Tải lại luôn có. Đang trong ván (kể cả Cài đặt mở từ ván) hoặc sảnh/phòng chơi cùng → phải hỏi xác nhận trước. */
export function needsReloadConfirm(screen: string, settingsReturn: string, inParty: boolean): boolean {
  const inRun = (s: string) => s === 'playing' || s === 'paused';
  return inParty || inRun(screen) || (screen === 'settings' && inRun(settingsReturn));
}

/** Lưu trước, rồi: có bản mới chờ → kích hoạt như UPD-01 (updateActions.apply tự tải lại), không thì tải lại trang. Lỗi lưu không chặn tải lại. */
export async function reloadNow(save: () => Promise<void> | void, status: UpdateStatus = updateStore.get().status): Promise<void> {
  try {
    await save();
  } catch {
    /* lưu lỗi vẫn cho tải lại: app tự lưu định kỳ */
  }
  if (status === 'available') updateActions.apply();
  else location.reload();
}
