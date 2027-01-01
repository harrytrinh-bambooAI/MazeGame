// Thẻ Đội (US-PARTY-19, FEATURES-VIRAL §3k): 3 bé chơi chung (chân dung theo nghề/giới, tên tự chọn hoặc 🙈) + số liệu ván bằng biểu tượng.
// Mở từ sảnh (chưa có số liệu) và màn thắng ván chung. Không dữ liệu cá nhân, không nhập liệu. Vừa 667×375 không cuộn.
import { portraitFrame } from '@/domain/character/look';
import type { TeamCardData, TeamSeatStats } from '@/party/teamCard';
import { useEffect, useState } from 'preact/hooks';
import { useKeyboardNav } from './hooks';
import { CoopIcon, Icon } from './icons';
import './teamCard.css';

const SEAT_CSS = ['#2DE2FF', '#FF7AB8', '#B8FF3C'] as const;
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
  return (
    <div class="tc-back" data-testid="team-card" role="dialog" aria-label="Thẻ Đội" ref={ref}>
      <div class="tc-card">
        <div class="tc-head" aria-hidden="true">
          <CoopIcon size={28} /> <span class="tc-title">Đội</span>
        </div>
        <div class="tc-heroes">
          {data.heroes.map((h) => (
            <div class="tc-hero" key={h.seat} data-testid={`team-hero-${h.seat}`} style={{ borderColor: SEAT_CSS[h.seat % 3] }}>
              <Icon atlas="icons_portraits" frame={portraitFrame(h.cls, h.g, h.lk)} size={56} />
              <b class="tc-name">{h.n ?? '🙈'}</b>
              <span class="tc-cls" aria-label={`Cấp ${h.lv}`}>
                {h.cls === 'alchemist' || h.cls === 'beastmaster' ? 'Lv' : (CLASS_GLYPH[h.cls] ?? '⭐')} {h.lv}
              </span>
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
          ))}
        </div>
        <button class="tc-ok" data-nav data-autofocus data-testid="team-card-close" onClick={onClose} aria-label="Đóng">
          ✔
        </button>
      </div>
    </div>
  );
}
