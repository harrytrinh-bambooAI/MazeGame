// Góc phụ huynh: thời gian chơi mỗi ngày (nhật ký cục bộ), nhắc nghỉ, câu hỏi cổng. Hàm thuần — đồng hồ/rng do ngoài đưa vào.

/** Nhật ký phút chơi theo ngày (khóa YYYY-MM-DD theo giờ máy) → ms. Chỉ giữ 14 ngày gần nhất. */
export type PlayLog = Record<string, number>;

export const dayKey = (t: number): string => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function addPlay(log: PlayLog | undefined, now: number, ms: number): PlayLog {
  const out: PlayLog = { ...(log ?? {}) };
  if (ms > 0) out[dayKey(now)] = (out[dayKey(now)] ?? 0) + ms;
  const keep = Object.keys(out).sort().slice(-14);
  return Object.fromEntries(keep.map((k) => [k, out[k]!]));
}

/** 7 ngày gần nhất (cũ → mới, ngày cuối là hôm nay): ms mỗi ngày. */
export function lastDays(log: PlayLog | undefined, now: number, n = 7): { day: string; ms: number; weekday: number }[] {
  const out: { day: string; ms: number; weekday: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const k = dayKey(d.getTime());
    out.push({ day: k, ms: log?.[k] ?? 0, weekday: d.getDay() });
  }
  return out;
}

export const minutesOf = (ms: number) => Math.round(ms / 60_000);

/**
 * Nhắc nghỉ: đếm thời gian đang chơi (ms); nghỉ lâu hơn `resetAfterMs` thì đếm lại. Tới giờ → `due` bật tới khi `ack()`.
 * Không tự chặn gì — giao diện chỉ hiện hoạt hình và mời "Về làng" ở điểm an toàn kế tiếp.
 */
export class BreakReminder {
  private played = 0;
  private idle = 0;
  due = false;

  constructor(private resetAfterMs = 5 * 60_000) {}

  /** `dt` ms trôi qua; `playing` = đang trong màn chơi (không tính làng khi `inVillage`). */
  tick(dt: number, state: { playing: boolean; inVillage?: boolean; limitMin: number }): boolean {
    if (state.limitMin <= 0) {
      this.due = false;
      this.played = 0;
      return false;
    }
    if (state.playing && !state.inVillage) {
      this.played += dt;
      this.idle = 0;
    } else if (state.inVillage) {
      // Ở làng = đang nghỉ: đếm lại từ đầu.
      this.played = 0;
      this.idle = 0;
    } else if ((this.idle += dt) > this.resetAfterMs) this.played = 0;
    if (!this.due && this.played >= state.limitMin * 60_000) {
      this.due = true;
      this.played = 0;
      return true;
    }
    return false;
  }

  /** Bé đã xem/chọn (về làng hoặc chơi tiếp) → tắt nhắc, đếm lại. */
  ack() {
    this.due = false;
    this.played = 0;
    this.idle = 0;
  }
}

export interface GateQuestion {
  text: string;
  answer: number;
}

/** Câu hỏi cổng: nhân (3–9) hoặc cộng hai chữ số — người lớn trả lời ngay, bé 5 tuổi khó. `rand` ∈ [0,1). */
export function gateQuestion(rand: () => number): GateQuestion {
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  if (rand() < 0.5) {
    const a = int(3, 9);
    const b = int(4, 9);
    return { text: `${a} × ${b}`, answer: a * b };
  }
  const a = int(13, 38);
  const b = int(14, 39);
  return { text: `${a} + ${b}`, answer: a + b };
}
