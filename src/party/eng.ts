// Sự kiện `eng` chơi chung (US-091-15, Ben §8.1): host gộp mọi đòn cỗ máy (`enemyHit.eng`) của một bé trong một ảnh thành MỘT sự kiện
// `{ type:'eng', s: ghế, k: loại động cơ, n: tổng đòn, p: ≤ 8 toạ độ (ô lưới) }` nằm trong `ev` của `snap` — không thêm loại tin. Khách chỉ vẽ lại từ sự kiện.
import { TILE } from '@/sim/grid';

export const ENG_MAX_COORDS = 8;

export function foldEngEvents(ev: Record<string, unknown>[], kindOf: (seat: number) => string): Record<string, unknown>[] {
  if (!ev.some((e) => (e['type'] === 'enemyHit' && e['eng']) || e['type'] === 'engRun')) return ev;
  const per = new Map<number, { n: number; a: number; p: number[] }>();
  const out: Record<string, unknown>[] = [];
  for (const e of ev) {
    if (e['type'] === 'engRun') {
      const rs = typeof e['seat'] === 'number' ? e['seat'] : 0;
      const rg = per.get(rs) ?? { n: 0, a: 0, p: [] };
      rg.a++;
      per.set(rs, rg);
      continue;
    }
    if (e['type'] !== 'enemyHit' || !e['eng']) {
      out.push(e);
      continue;
    }
    const seat = typeof e['seat'] === 'number' ? e['seat'] : 0;
    const g = per.get(seat) ?? { n: 0, a: 0, p: [] };
    g.n++;
    const x = Math.floor(Number(e['x']) / TILE);
    const y = Math.floor(Number(e['y']) / TILE);
    let dup = false;
    for (let i = 0; i < g.p.length; i += 2) if (g.p[i] === x && g.p[i + 1] === y) dup = true;
    if (!dup && g.p.length < ENG_MAX_COORDS * 2) g.p.push(x, y);
    per.set(seat, g);
  }
  for (const [s, g] of [...per].sort((a, b) => a[0] - b[0])) out.push({ type: 'eng', s, k: kindOf(s), n: g.n, a: g.a, p: g.p });
  return out;
}
