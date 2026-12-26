// Hướng dẫn chơi cùng cho trẻ: 4 bước, tranh icon trước, một câu ngắn mỗi bước. Tự hiện lần đầu mở sảnh, mở lại bằng nút ❓.
import { useState } from 'preact/hooks';
import { CloseX } from './closeX';
import { useKeyboardNav } from './hooks';
import { CoopIcon } from './icons';
import { LAN_ENABLED } from '@/net/session';

const SEEN_KEY = 'mca.partyGuide.seen';

export function partyGuideSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return true; // không lưu được thì đừng làm phiền mỗi lần
  }
}
export function markPartyGuideSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* bỏ qua */
  }
}

interface Step {
  icons: string[];
  text: string;
  label: string;
  /** Chỉ đúng khi chơi LAN (ẩn khi LAN_ENABLED=false, LAN-HIDE-01). */
  lanOnly?: boolean;
}
export const PARTY_STEPS: readonly Step[] = [
  { icons: ['🗺️', '➜', 'coop'], text: 'Chọn bản đồ, bấm Chơi cùng', label: 'Chọn bản đồ rồi bấm Chơi cùng' },
  { icons: ['➕', '🏠', '🔑'], text: 'Tạo phòng — phòng có mã 4 số', label: 'Tạo phòng. Phòng có mã bốn số' },
  { icons: ['📶', '👀', '👆'], text: 'Bạn cùng Wi-Fi thấy phòng. Chạm để vào', label: 'Bạn cùng Wi-Fi thấy phòng. Chạm vào phòng để vào', lanOnly: true },
  { icons: ['🔑', '1234', '✔'], text: 'Hoặc gõ mã 4 số của phòng', label: 'Hoặc gõ mã bốn số của phòng' },
  { icons: ['✔', '✔', '🚀'], text: 'Ai cũng bấm ✔. Chủ phòng bấm 🚀', label: 'Mọi người bấm dấu tích. Chủ phòng bấm tên lửa để bắt đầu' },
];

export function PartyGuide({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const steps = LAN_ENABLED ? PARTY_STEPS : PARTY_STEPS.filter((x) => !x.lanOnly);
  const st = steps[i]!;
  const last = i === steps.length - 1;
  const done = () => {
    markPartyGuideSeen();
    onClose();
  };
  const nav = useKeyboardNav(done); // Esc / ○ = bỏ qua (UI-DLG-01)
  return (
    <div ref={nav} class="pg-back" data-testid="party-guide" role="dialog" aria-label="Hướng dẫn chơi cùng">
      <div class="pg-card">
        <CloseX onClose={done} label="Bỏ qua" testid="party-guide-skip" />
        <div class="pg-art" role="img" aria-label={st.label}>
          {st.icons.map((ic, k) => (
            <span key={k} class={`pg-ic${ic.length > 2 && /^\d+$/.test(ic) ? ' num' : ''}`}>
              {ic === 'coop' ? <CoopIcon size={56} /> : ic}
            </span>
          ))}
        </div>
        <div class="pg-text" data-testid="party-guide-text">
          {st.text}
        </div>
        <div class="pg-dots" aria-hidden="true">
          {steps.map((_, k) => (
            <i key={k} class={k === i ? 'on' : ''} />
          ))}
        </div>
        <div class="pg-nav">
          <button class="lb-btn small" data-testid="party-guide-back" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Trước">
            ◀
          </button>
          <button class="lb-btn big primary" data-testid="party-guide-next" onClick={() => (last ? done() : setI(i + 1))} aria-label={last ? 'Đã hiểu' : 'Tiếp'}>
            {last ? '✔' : '▶'}
          </button>
        </div>
      </div>
    </div>
  );
}
