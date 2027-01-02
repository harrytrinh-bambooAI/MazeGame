// US-103H: hàng huy hiệu vai ở màn thắng nhiệm vụ đội — mỗi bé một ô, chỉ hình + tên vai; chạm thì đọc tên vai. Không điểm, không hạng, không lưu.
import { useEffect } from 'preact/hooks';
import { loadAtlasFrames } from '@/assets/iconFrames';
import { speech } from '@/app/speech';
import { portraitFrame } from '@/domain/character/look';
import { ROLE_MARKS, type RoleBadge } from '@/party/roleBadge';
import { Icon } from './icons';
import { SeatNo, seatStyle } from './seatNo';

export function RoleRow({ badges }: { badges: readonly RoleBadge[] }) {
  useEffect(() => void loadAtlasFrames(['props_quest']), []);
  const size = badges.length <= 3 ? 56 : 44;
  return (
    <div class="vic-roles" data-testid="vic-roles" role="list" style={{ '--n': badges.length }}>
      {badges.map((b) => (
        <span key={b.seat} class="vic-role-cell" role="listitem">
          <button
            type="button"
            class={`vic-role${b.me ? ' me' : ''}`}
            data-nav
            data-testid={`vic-role-${b.seat}`}
            data-role={b.role}
            data-no={b.no}
            style={seatStyle(b.no)}
            aria-label={`Bạn số ${b.no + 1}: ${b.label}`}
            onClick={() => speech.volume > 0 && speech.speak(b.label)}
          >
            <span class="vic-role-pic">
              <span class="vic-role-face">
                <Icon atlas="icons_portraits" frame={portraitFrame(b.cls, b.g, b.lk)} size={28} />
                <SeatNo seat={b.no} />
              </span>
              <Icon atlas="props_quest" frame={ROLE_MARKS[b.role as keyof typeof ROLE_MARKS].frame} size={size} />
            </span>
            <b class="vic-role-name">{b.label}</b>
          </button>
        </span>
      ))}
    </div>
  );
}
