// US-102 / K-260101-84 M1: hàng thẻ chọn trò. Dữ liệu chỉ từ `content.modes` (modes.json); cờ tắt lọc ngay tại đây (AC-102A-4-7).
// Không tự đọc câu, không giữ lựa chọn: người gọi giữ `value`, phần đọc nằm ở `modeHow.tsx`.
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { ModeDef } from '@/content';
import { SOON_MODE } from '@/domain/lockLines';
import { appModes } from '@/party/modes';
import { lockAttrs } from './lockNote';
import './modePicker.css';

/** PD-912: tối đa 5 thẻ một trang. */
export const MODE_PAGE = 5;

/** Thẻ đang chọn trong các thẻ đang hiện: đúng `value`; không còn hiện thì 🌀, không có 🌀 thì thẻ đầu. */
export const pickedMode = (shown: readonly ModeDef[], value: string | null): ModeDef | undefined => shown.find((m) => m.id === value) ?? shown.find((m) => m.id === 'free') ?? shown[0];

/** Hình trong `ui/modes/` (hoặc `ui/regions/`): icon cỡ to trên nền sọc nằm sẵn phía sau, hình chưa tải hay lỗi thì bé vẫn thấy icon (AC-102A-2-5). */
export function ModePic({ art, icon, dir = 'modes' }: { art: string; icon: string; dir?: 'modes' | 'regions' }) {
  return (
    <span class="mp-pic" aria-hidden="true">
      <span class="mp-ph">{icon}</span>
      <img key={art} src={`ui/${dir}/${art}.webp`} alt="" draggable={false} onError={(e) => (e.currentTarget.style.display = 'none')} />
    </span>
  );
}

/** "2–3" hoặc "1". */
export const seatText = (m: ModeDef) => (m.min === m.max ? `${m.min}` : `${m.min}–${m.max}`);

export interface ModePickerProps {
  modes: readonly ModeDef[];
  /** Cờ app đang bật trên máy (xem `appModes`). */
  on: Parameters<typeof appModes>[1];
  value: string | null;
  /** US-103-PHAN-KHOA: trò chưa mở (`soonModes`) — thẻ khoá đứng sau, bấm nghe câu hẹn, không bao giờ được chọn. */
  soon?: readonly (ModeDef & { lockLine?: string })[] | undefined;
  onPick: (m: ModeDef) => void;
  /** Đang đếm 3-2-1 hoặc đang trong ván: thẻ xám + 🔒, chạm không đổi. */
  locked?: boolean;
  /** Số bé đang trong phòng: đông hơn số bé tối đa thì nhãn đổi cam + ⏳, thẻ vẫn chọn được (PD-895). */
  party?: number;
  /** Phần giữa (ba hình cách chơi). */
  children?: ComponentChildren;
  /** Hai đầu hàng nút dưới (✖ / 🔓 🔒 / ✔); ◀ ▶ nằm giữa nên thẻ không nhỏ đi. */
  footStart?: ComponentChildren;
  footEnd?: ComponentChildren;
}

export function ModePicker({ modes, on, value, onPick, locked, party = 0, children, footStart, footEnd, soon = [] }: ModePickerProps) {
  const shown = appModes(modes, on);
  const cards = [...shown, ...soon.filter((m) => !shown.some((x) => x.id === m.id))];
  const picked = pickedMode(shown, value);
  const at = Math.max(0, shown.findIndex((m) => m === picked));
  const pages = Math.max(1, Math.ceil(cards.length / MODE_PAGE));
  const [page, setPage] = useState(() => Math.floor(at / MODE_PAGE));
  // Lựa chọn đổi từ ngoài (vd trò bị ẩn) thì đứng ở trang có thẻ đó.
  useEffect(() => setPage(Math.floor(at / MODE_PAGE)), [picked?.id]);
  const p = Math.min(page, pages - 1);
  // aria-disabled chứ không disabled: nút đang đứng mà bị disabled thì rơi focus, bàn phím / tay cầm kẹt.
  const arrow = (dir: -1 | 1, testid: string, icon: string, label: string) => {
    const off = p + dir < 0 || p + dir >= pages;
    return (
      <button type="button" data-nav class="lb-btn small" data-testid={testid} aria-label={label} aria-disabled={off} onClick={() => !off && setPage(p + dir)}>
        {icon}
      </button>
    );
  };
  return (
    <div class="mp">
      <div class="mp-cards" role="radiogroup" aria-label="Chọn cách chơi" style={{ '--n': Math.min(cards.length, MODE_PAGE) }}>
        {cards.slice(p * MODE_PAGE, (p + 1) * MODE_PAGE).map((m) => !shown.includes(m) ? (
          <button key={m.id} type="button" data-nav role="radio" class="mp-card is-locked" data-testid={`mode-card-${m.id}`} aria-label={`${m.name}, chưa mở`} aria-checked={false} {...lockAttrs(soon.find((x) => x.id === m.id)?.lockLine ?? SOON_MODE)}>
            <ModePic art={m.card} icon={m.icon} />
            <span class="mp-n">👤 {seatText(m)}</span>
            <span class="mp-lb">
              <i aria-hidden="true">{m.icon}</i>
              {m.name}
            </span>
            <i class="mp-badge lock">🔒</i>
          </button>
        ) : (
          <button
            key={m.id}
            type="button"
            data-nav
            role="radio"
            class={`mp-card${m === picked ? ' on' : ''}${locked ? ' locked' : ''}`}
            data-testid={`mode-card-${m.id}`}
            aria-label={m.name}
            aria-checked={m === picked}
            aria-disabled={locked}
            onClick={() => !locked && onPick(m)}
          >
            <ModePic art={m.card} icon={m.icon} />
            <span class={`mp-n${party > m.max ? ' over' : ''}`}>👤 {seatText(m)}{party > m.max && ' ⏳'}</span>
            <span class="mp-lb">
              <i aria-hidden="true">{m.icon}</i>
              {m.name}
            </span>
            {locked ? <i class="mp-badge lock">🔒</i> : m === picked && <i class="mp-badge">✓</i>}
          </button>
        ))}
      </div>
      <div class="mp-mid">{children}</div>
      <div class="mp-foot">
        <div class="mp-side">{footStart}</div>
        {pages > 1 && (
          <div class="mp-pager">
            {arrow(-1, 'mode-page-prev', '◀', 'Trước')}
            <span class="mp-dots" role="img" aria-label={`Trang ${p + 1} trên ${pages}`}>
              {Array.from({ length: pages }, (_, i) => (i === p ? '●' : '○')).join('')}
            </span>
            {arrow(1, 'mode-page-next', '▶', 'Sau')}
          </div>
        )}
        <div class="mp-side end">{footEnd}</div>
      </div>
    </div>
  );
}
