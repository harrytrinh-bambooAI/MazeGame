// Thẻ Đội (US-PARTY-19, FEATURES-VIRAL §3k): 3 bé chơi chung (chân dung theo nghề/giới, tên tự chọn hoặc 🙈) + số liệu ván bằng biểu tượng.
// Mở từ sảnh (chưa có số liệu) và màn thắng ván chung. Không dữ liệu cá nhân, không nhập liệu. Vừa 667×375 không cuộn.
import { portraitFrame } from '@/domain/character/look';
import type { TeamCardData, TeamSeatStats } from '@/party/teamCard';
import { useEffect, useState } from 'preact/hooks';
import { useKeyboardNav } from './hooks';
import { CoopIcon, Icon } from './icons';
import { SEAT_CSS } from '@/domain/seatColors';
import './teamCard.css';
import { SeatNo, seatStyle } from './seatNo';

const CLASS_GLYPH: Record<string, string> = { guardian: '🛡', ranger: '🏹', mage: '🔮', assassin: '🌙', alchemist: '🧪', beastmaster: '🐾' };
const STAT_ROWS: { k: keyof TeamSeatStats; icon: string; label: string }[] = [
  { k: 'revives', icon: '🙌', label: 'đỡ bạn dậy' },
  { k: 'helps', icon: '🤝', label: 'giúp bạn' },
  { k: 'keys', icon: '🗝', label: 'chìa chung' },
  { k: 'chests', icon: '🧰', label: 'rương' },
  { k: 'defeated', icon: '⚔️', label: 'hạ quái' },
];

export function TeamCardView({ data, stats, onClose }: { data: TeamCardData; stats: boolean; onClose: () => void }) {
  // Nút đã mở thẻ: lấy lúc vẽ lần đầu (trước khi hook bàn phím chuyển focus vào thẻ).
  const [opener] = useState(() => document.activeElement as HTMLElement | null);
  const ref = useKeyboardNav(onClose);
  // Đóng thẻ: trả focus về nút đã mở thẻ (không rơi về <body> — Esc/mũi tên tiếp theo vẫn đi trong màn phía sau).
  useEffect(() => {
    return () => {
      if (opener && opener !== document.body && opener.isConnected) opener.focus();
    };
  }, []);
  // Từ 4 bé được vẽ (kể cả bé đã rời): bố cục hai hàng (PARTY-101-4-6 mục 5). 1–3 bé giữ nguyên.
  const big = data.heroes.length > 3;
  return (
    <div class="tc-back" data-testid="team-card" role="dialog" aria-label="Thẻ Đội" ref={ref}>
      <div class={`tc-card${big ? ` p6${stats ? ' full' : ''}` : ''}`} data-n={big ? data.heroes.length : undefined}>
        <div class="tc-head" aria-hidden="true">
          <CoopIcon size={28} /> <span class="tc-title">Đội</span>
        </div>
        <div class="tc-heroes">
          {[...data.heroes].sort((a, b) => (a.no ?? a.seat) - (b.no ?? b.seat)).map((h) => {
            const no = h.no ?? h.seat;
            const face = <Icon atlas="icons_portraits" frame={portraitFrame(h.cls, h.g, h.lk)} size={big ? 48 : 56} />;
            const cls = (
              <span class="tc-cls" aria-label={`Cấp ${h.lv}`}>
                {h.cls === 'alchemist' || h.cls === 'beastmaster' ? 'Lv' : (CLASS_GLYPH[h.cls] ?? '⭐')} {h.lv}
              </span>
            );
            // Đội về 3 mà còn bé ghế 4–6 (PD-968): giữ màu và số của ghế.
            const numbered = !big && no > 2;
            return (
              <div class={`tc-hero${numbered ? ' numbered' : ''}`} key={h.seat} data-testid={`team-hero-${h.seat}`} style={big || numbered ? { ...seatStyle(no), borderColor: SEAT_CSS[no] } : { borderColor: SEAT_CSS[no] }} aria-label={big ? `Bạn số ${no + 1}, ${h.n ?? 'ẩn tên'}` : undefined} role={big ? 'group' : undefined}>
                {big ? (
                  <span class="tc-face">
                    <span class="vic-face">
                      {face}
                      <SeatNo seat={no} />
                    </span>
                    {cls}
                  </span>
                ) : (
                  <>
                    {numbered && <SeatNo seat={no} />}
                    {face}
                  </>
                )}
                <b class="tc-name">{h.n ?? '🙈'}</b>
                {!big && cls}
                {stats && (
                  <span class="tc-stats">
                    {STAT_ROWS.map((r) => (
                      <span key={r.k} class={`tc-stat${h[r.k] ? '' : ' zero'}`} data-testid={`team-${r.k}-${h.seat}`} aria-label={`${h[r.k]} ${r.label}`} title={r.label}>
                        {r.icon}
                        <b>{h[r.k]}</b>
                      </span>
                    ))}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <button class="tc-ok" data-nav data-autofocus data-testid="team-card-close" onClick={onClose} aria-label="Đóng">
          ✔
        </button>
      </div>
    </div>
  );
}
