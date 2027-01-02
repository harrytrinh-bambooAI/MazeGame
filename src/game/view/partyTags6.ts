// Chỗ đặt thẻ tên đội 4–6 (PARTY-101-4-6 mục 2.2), thuần tính toán. x, y = đơn vị thế giới; `c` = đơn vị thế giới trên 1 CSS px.
// Đứng riêng: thẻ trên đầu. Đứng sát (thẻ chạm nhau hoặc che thân bạn): thẻ mình trên đầu, thẻ bạn xuống dưới chân, 2 cột.

/** Cao viên thẻ (CSS px); hàng dưới chân cách nhau `ROW` px. */
export const TAG_H = 17;
const ROW = 19;
const COL_GAP = 3;
/** Giữ kiểu xếp ít nhất chừng này trước khi đổi, để thẻ không nhảy. */
const HOLD_MS = 300;

export interface TagIn {
  seat: number;
  me: boolean;
  x: number;
  y: number;
  down: boolean;
  /** Bề rộng viên thẻ (CSS px). */
  w: number;
}
/** Tâm ngang + đáy thẻ; `low` = đặt dưới chân. */
export interface TagBox {
  seat: number;
  x: number;
  y: number;
  w: number;
  low: boolean;
}
export interface TagFrame {
  /** Trùm đang hiện dòng mách: thẻ của mình cũng xuống chân. */
  tip: boolean;
  /** Vùng trống giữa hai khối HUD (thế giới). */
  zone: { l: number; r: number } | null;
  /** Bề ngang màn (CSS px). */
  cssW: number;
}
interface Group {
  above: number[];
  rows: number[][];
}
type Tags = ReadonlyMap<number, TagIn>;

function build(ts: readonly TagIn[], f: TagFrame): Group {
  if (ts.length === 1) return ts[0]!.me && f.tip ? { above: [], rows: [[ts[0]!.seat]] } : { above: [ts[0]!.seat], rows: [] };
  const me = f.tip ? undefined : ts.find((t) => t.me);
  // Bé đứng thấp hơn lên hàng trên; trong một hàng, ai đứng bên trái thì thẻ bên trái.
  const rest = ts.filter((t) => t !== me).sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: number[][] = [];
  for (let k = 0; k < rest.length; k += 2) rows.push(rest.slice(k, k + 2).sort((a, b) => a.x - b.x || a.seat - b.seat).map((t) => t.seat));
  return { above: me ? [me.seat] : [], rows };
}

function place(g: Group, tags: Tags, c: number, f: TagFrame): TagBox[] {
  const at = (seat: number) => tags.get(seat)!;
  const out: TagBox[] = g.above.map((s) => {
    const t = at(s);
    return { seat: s, x: t.x, y: t.y - (t.down ? 56 : 100) - (t.me ? 8 * c : 0), w: t.w * c, low: false };
  });
  const all = [...g.above, ...g.rows.flat()].map(at);
  const ax = all.reduce((n, t) => n + t.x, 0) / all.length;
  let y = Math.max(...all.map((t) => t.y)) + 34 + (COL_GAP + TAG_H) * c;
  const max = (f.cssW < 700 ? 178 : 260) - COL_GAP;
  const clamp = (b: TagBox) => {
    if (!f.zone) return;
    const q = Math.max(f.zone.l + b.w / 2, Math.min(f.zone.r - b.w / 2, b.x));
    if (Math.abs(q - b.x) <= 30 * c) b.x = q; // lấn HUD nhiều hơn thế thì để yên cạnh bé
  };
  for (const r of g.rows) {
    const [a, b] = r.map(at);
    if (!b) {
      const one = { seat: a!.seat, x: ax, y, w: Math.min(a!.w, max + COL_GAP) * c, low: true };
      clamp(one);
      out.push(one);
    } else {
      // Quá bề ngang một hàng thì thu tên dài hơn trước.
      let wa = a!.w;
      let wb = b.w;
      if (wa + wb > max) [wa, wb] = [Math.min(wa, Math.max(max / 2, max - wb)), Math.min(wb, Math.max(max / 2, max - wa))];
      const W = (wa + wb + COL_GAP) * c;
      const L: TagBox = { seat: a!.seat, x: ax - W / 2 + (wa * c) / 2, y, w: wa * c, low: true };
      const R: TagBox = { seat: b.seat, x: ax + W / 2 - (wb * c) / 2, y, w: wb * c, low: true };
      clamp(L);
      clamp(R);
      R.x = Math.max(R.x, L.x + (L.w + R.w) / 2 + COL_GAP * c);
      out.push(L, R);
    }
    y += ROW * c;
  }
  return out;
}

export function overlapPairs(boxes: readonly TagBox[], c: number): number {
  let n = 0;
  boxes.forEach((a, i) => {
    for (const b of boxes.slice(i + 1)) if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1e-6 && Math.abs(a.y - b.y) < TAG_H * c - 1e-6) n++;
  });
  return n;
}

/** Gom cụm dần tới khi không còn cặp thẻ chạm nhau hay thẻ che thân bạn. */
function arrange(tags: Tags, c: number, f: TagFrame): Group[] {
  let sets = [...tags.values()].map((t) => [t]);
  const laid = (s: readonly TagIn[]) => {
    const g = build(s, f);
    return { g, boxes: place(g, tags, c, f) };
  };
  let cur = sets.map(laid);
  const hit = (a: TagBox, b: TagBox) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 2 * c && Math.abs(a.y - b.y) < (TAG_H + 2) * c;
  const body = (a: TagBox, t: TagIn) => Math.abs(a.x - t.x) < a.w / 2 + 14 * c && a.y > t.y - 96 && a.y - TAG_H * c < t.y + 20;
  const near = (i: number, j: number) =>
    cur[i]!.boxes.some((a) => cur[j]!.boxes.some((b) => hit(a, b))) || cur[i]!.boxes.some((a) => sets[j]!.some((t) => body(a, t))) || cur[j]!.boxes.some((a) => sets[i]!.some((t) => body(a, t)));
  merge: for (;;) {
    for (let i = 0; i < sets.length; i++)
      for (let j = i + 1; j < sets.length; j++)
        if (near(i, j)) {
          const both = [...sets[i]!, ...sets[j]!];
          sets = sets.filter((_, k) => k !== i && k !== j).concat([both]);
          cur = cur.filter((_, k) => k !== i && k !== j).concat(laid(both));
          continue merge;
        }
    break;
  }
  return cur.map((x) => x.g);
}

const signature = (gs: readonly Group[]) => gs.map((g) => `${g.above.join()}|${g.rows.map((r) => r.join()).join(';')}`).sort().join('/');
const seatsOf = (gs: readonly Group[]) => gs.flatMap((g) => [...g.above, ...g.rows.flat()]).sort().join();

export class TagLayout {
  private plan: Group[] = [];
  private since = 0;

  step(list: readonly TagIn[], now: number, c: number, f: TagFrame): TagBox[] {
    const tags: Tags = new Map(list.map((t) => [t.seat, t]));
    const fresh = arrange(tags, c, f);
    const draw = (gs: readonly Group[]) => gs.flatMap((g) => place(g, tags, c, f));
    if (seatsOf(fresh) === seatsOf(this.plan)) {
      if (signature(fresh) === signature(this.plan)) return draw(this.plan);
      // Tách cụm thì chờ đủ 300 ms; kiểu cũ mà đã chồng thẻ thì đổi ngay.
      const held = draw(this.plan);
      if (now - this.since < HOLD_MS && overlapPairs(held, c) === 0) return held;
    }
    this.plan = fresh;
    this.since = now;
    return draw(fresh);
  }
}
