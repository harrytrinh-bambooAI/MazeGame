// Thẻ Đội (US-PARTY-19, FEATURES-VIRAL §3k): 3 bé (nghề + giới + tên tự chọn sẵn có, không dữ liệu cá nhân) + số liệu ván theo chỗ.
// Đếm từ sự kiện sim mà mọi máy đều thấy (host: sim chuẩn; client: sự kiện kèm ảnh mạng) → chỉ đọc, không đổi sim.
import { ROOM_MAX_P6, type HeroProfile } from '@/net/protocol';
import type { SimEvent } from '@/sim/types';

export interface TeamSeatStats {
  /** Số lần đỡ bạn dậy. */
  revives: number;
  /** Số lần cho bạn bình (🤝 Giúp). */
  helps: number;
  /** Chìa nhặt được (chìa dùng chung cả đội). */
  keys: number;
  chests: number;
  defeated: number;
}

export interface TeamCardHero extends TeamSeatStats {
  seat: number;
  /** Màu + số (0–5) cùng nguồn với trong ván; vắng = theo `seat`. */
  no?: number;
  cls: string;
  g: 'm' | 'f';
  lk?: 'bo' | 'sua' | 'kem';
  /** Tên tự chọn; vắng = bé bật 🙈 ẩn tên. */
  n?: string;
  lv: number;
}

export interface TeamCardData {
  heroes: TeamCardHero[];
  totals: TeamSeatStats;
  /** Chỗ phòng theo ghế của ván (`PartyInfo.party`, −1 = đã rời); vắng ở sảnh. */
  party?: number[];
}

const zero = (): TeamSeatStats => ({ revives: 0, helps: 0, keys: 0, chests: 0, defeated: 0 });

const KEYS = Object.keys(zero()) as (keyof TeamSeatStats)[];

export class TeamTally {
  /** Nới theo ghế khi có sự kiện (bé vào giữa ván có ghế mới). */
  private seats: TeamSeatStats[] = [];

  note(ev: SimEvent) {
    const s = (i: number | undefined) => (typeof i === 'number' && i >= 0 && i < ROOM_MAX_P6 ? (this.seats[i] ??= zero()) : undefined);
    switch (ev.type) {
      case 'seatReplaced':
        if (this.seats[ev.seat]) this.seats[ev.seat] = zero(); // bé mới ngồi chỗ cũ không nhận số của bé trước
        return;
      case 'heroRevived': {
        const by = s(ev.by);
        if (by && ev.by !== ev.seat) by.revives++;
        return;
      }
      case 'helpOk': {
        const a = s(ev.from);
        if (a) a.helps++;
        return;
      }
      case 'keyTaken': {
        const a = s(ev.seat);
        if (a) a.keys++;
        return;
      }
      case 'chestOpened': {
        const a = s(ev.seat);
        if (a) a.chests++;
        return;
      }
      case 'enemyDefeated': {
        const a = s(ev.seat);
        if (a) a.defeated++;
        return;
      }
      default:
        return;
    }
  }

  /** Bảng gửi qua mạng: mỗi ghế một hàng, cột theo `KEYS`. */
  dump(): number[][] {
    return Array.from(this.seats, (s) => KEYS.map((k) => s?.[k] ?? 0));
  }

  load(rows: readonly (readonly number[])[]) {
    this.seats = rows.map((r) => Object.assign(zero(), Object.fromEntries(KEYS.map((k, i) => [k, r[i] ?? 0]))));
  }

  stats(seat: number): TeamSeatStats {
    return { ...(this.seats[seat] ?? zero()) };
  }

  card(profiles: readonly (HeroProfile | null)[]): TeamCardData {
    return teamCard(profiles, this.seats);
  }
}

/** Dựng Thẻ Đội từ hồ sơ (sảnh: chưa có số liệu → `stats` vắng = 0). */
export function teamCard(profiles: readonly (HeroProfile | null)[], stats?: readonly TeamSeatStats[]): TeamCardData {
  const totals = zero();
  const heroes: TeamCardHero[] = [];
  profiles.forEach((p, seat) => {
    const st = stats?.[seat] ?? zero();
    for (const k of Object.keys(totals) as (keyof TeamSeatStats)[]) totals[k] += st[k];
    heroes.push({ seat, cls: p?.cls ?? 'guardian', g: p?.g ?? 'm', ...(p?.lk ? { lk: p.lk } : {}), ...(p?.n ? { n: p.n } : {}), lv: p?.lv ?? 1, ...st });
  });
  return { heroes, totals };
}
