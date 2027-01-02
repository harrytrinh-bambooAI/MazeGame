// TECH-103 N10 · «Tường Đổi Chỗ» (AC-103N-2-1, 2-3, 2-6..2-9, 3-1, 3-4 ở lõi) trên màn sinh thật.
import { mergeSnap, NetMirror, emptyFrame, promoteMirror } from '../netSnapshot';
import { Tile, TILE } from '../grid';
import type { World } from '../world';
import { actions, act, completes, down, finish, mkZone, objs, roleOf, stage, step, use } from './coopZoneKit';

const ID = 'coop_citadel';
const STEP_MS = 1000 / 60;
const mk = (n: number, seed?: string) => mkZone(ID, n, seed);
type Wall = { tx: number; ty: number; closed: boolean; anchored?: boolean };
const walls = (w: World) => (w.mechs.find((m) => m.id === 'gear')!.inst as unknown as { walls: Wall[] }).walls;
const near = (w: World, anchors = objs(w, 's1')) => walls(w).filter((c) => anchors.some((a) => Math.hypot(a.tx - c.tx, a.ty - c.ty) * TILE <= 5 * TILE));
/** Chạy qua trọn một chu kỳ 8 s, trả số lần thấy tường trong `list` đóng. */
function closedSeen(w: World, list: () => Wall[]) {
  let seen = 0;
  for (let i = 0; i < 9 * 60; i++) {
    w.heroes.forEach((h) => (h.iframesUntil = w.time + 1000));
    step(w);
    seen += list().filter((c) => c.closed || w.grid.get(c.tx, c.ty) === Tile.Wall).length;
  }
  return seen;
}
/** Hạt giống có tường đổi chỗ quanh điểm neo (không thì bài không đo gì). */
const SEED = ['abc12345', 'k309-a', 'k309-b', 'k309-c', 'k309-d', 'k309-e'].find((s) => near(mk(2, s)).length > 0)!;

describe('Tường Đổi Chỗ · chơi 1–6 bé', () => {
  it('2 bé: then chỉ bé Giữ Cửa, mốc chỉ bé Dẫn Đường; neo ai cũng bật (AC-103N-2-1)', () => {
    const w = mk(2);
    expect([roleOf(w, 0), roleOf(w, 1)]).toEqual(['hold_door', 'guide']);
    for (const [i, s] of objs(w, 's1').entries()) use(w, i, s);
    expect(stage(w, 's1').progress).toBe(2);
    const [bar] = objs(w, 's2');
    const [room] = objs(w, 's3');
    use(w, 1, bar!);
    use(w, 0, room!);
    expect([w.questDone.has(bar!.id), w.questDone.has(room!.id)]).toEqual([false, false]);
    use(w, 0, bar!);
    use(w, 1, room!);
    expect([stage(w, 's2').progress, stage(w, 's3').progress]).toEqual([1, 1]);
  });

  it('ba mốc phòng chỉ dùng được sau đủ hai neo (AC-103N-2-3)', () => {
    const w = mk(2);
    const [a, b] = objs(w, 's1');
    const [room] = objs(w, 's3');
    use(w, 1, room!);
    use(w, 0, a!);
    use(w, 1, room!);
    expect(w.questDone.has(room!.id)).toBe(false);
    use(w, 0, b!);
    use(w, 1, room!);
    expect(w.questDone.has(room!.id)).toBe(true);
  });

  it('tường quanh điểm neo đứng yên mở; chưa neo thì còn đổi chỗ (AC-103N-2-3)', () => {
    const w = mk(2, SEED);
    expect(closedSeen(w, () => near(w))).toBeGreaterThan(0);
    for (const s of objs(w, 's1')) use(w, 0, s);
    step(w, 100);
    expect(near(w).every((c) => c.anchored)).toBe(true);
    expect(closedSeen(w, () => near(w))).toBe(0);
  });

  for (const n of [1, 2, 3, 4, 5, 6])
    it(`${n} bé: vai xen kẽ theo ghế, đủ vật, xong được, một tín hiệu (AC-103N-2-6, 2-7, 2-8)`, () => {
      for (const seed of ['abc12345', 'k309-a', 'k309-b', 'k309-c']) {
        const w = mk(n, seed);
        expect(['s1', 's2', 's3'].map((q) => objs(w, q).length)).toEqual([2, 1, 3]);
        expect(w.heroes.map((_, i) => roleOf(w, i))).toEqual(n < 2 ? [null] : w.heroes.map((_, i) => (i % 2 ? 'guide' : 'hold_door')));
        expect(finish(w), `${seed}`).toBe(true);
        step(w);
        expect(completes(w)).toBe(1);
      }
    });
});

describe('Tường Đổi Chỗ · ma trận bước × bạn rớt (AC-103N-3-1)', () => {
  it('2 bé, rớt ở mọi mốc, ghế nào rớt cũng vậy: bé còn lại làm xong, một tín hiệu', () => {
    const total = actions(ID, 2);
    expect(total).toBe(6); // 2 neo + 1 then + 3 mốc
    for (let k = 0; k < total; k++)
      for (const gone of [0, 1]) {
        const w = mk(2);
        for (let i = 0; i < k; i++) expect(act(w)).toBe(true);
        w.removeSeat(gone);
        step(w, 5100);
        expect(finish(w), `sau ${k} việc, rớt ghế ${gone}`).toBe(true);
        step(w);
        expect(completes(w)).toBe(1);
      }
  });

  it('3 bé, bé duy nhất của vai thứ hai rớt ở mọi mốc: hai bé còn lại làm xong (ghế lẻ)', () => {
    for (let k = 0; k < actions(ID, 3); k++) {
      const w = mk(3);
      for (let i = 0; i < k; i++) expect(act(w)).toBe(true);
      w.removeSeat(1);
      step(w, 5100);
      expect(finish(w), `sau ${k} việc`).toBe(true);
      step(w);
      expect(completes(w)).toBe(1);
    }
  });

  it('3 và 6 bé: còn một bé cũng làm xong', () => {
    for (const n of [3, 6]) {
      const w = mk(n);
      act(w);
      for (let s = 1; s < n; s++) w.removeSeat(s);
      step(w, 5100);
      expect(finish(w)).toBe(true);
    }
  });
});

describe('Tường Đổi Chỗ · ngã (AC-103N-2-9)', () => {
  it('một bé rồi cả đội ngã: neo và vật đã bật giữ nguyên, tường vẫn đứng yên, làm tiếp xong', () => {
    const w = mk(2, SEED);
    for (let i = 0; i < 3; i++) act(w);
    const keep = () => [[...w.questDone].sort(), w.quests.map((q) => q.progress), near(w, objs(w, 's1').filter((s) => w.questDone.has(s.id))).map((c) => c.anchored)];
    const before = keep();
    for (const who of [[0], [0, 1]]) {
      for (const i of who) down(w, i);
      step(w, 1000);
      expect(w.heroes.every((h) => w.isUp(h))).toBe(true);
      expect(keep()).toEqual(before);
    }
    expect(finish(w)).toBe(true);
  });
});

describe('Tường Đổi Chỗ · máy vào sau (AC-103N-3-4, phần lõi)', () => {
  const wire = (w: World) => JSON.parse(JSON.stringify(w.netFull()));
  /** Máy vào sau khi neo đã bật và tường đã qua thêm nhiều chu kỳ. */
  function late() {
    const host = mk(2, SEED);
    step(host, 5500); // đang giữa pha đóng: có tường đóng ở chỗ sẽ neo
    for (const s of objs(host, 's1')) use(host, 0, s);
    step(host, 13_000);
    const guest = mk(2, SEED);
    step(guest, 5500); // máy khách dựng màn lệch giờ: tường của nó đang đóng trước khi nhận ảnh
    const mirror = new NetMirror(guest);
    const frame = mergeSnap(emptyFrame(), wire(host));
    mirror.apply(frame, null, 0, STEP_MS);
    return { host, guest, mirror, frame };
  }

  it('thấy đúng neo đã xong, tường quanh neo mở, ô sàn như máy chủ', () => {
    const { host, guest } = late();
    expect(objs(guest, 's1').every((s) => guest.questDone.has(s.id))).toBe(true);
    expect(walls(host).some((c) => c.anchored)).toBe(true);
    expect(walls(guest).map((c) => [!!c.anchored, c.closed])).toEqual(walls(host).map((c) => [!!c.anchored, c.closed]));
    expect([...guest.grid.tiles]).toEqual([...host.grid.tiles]);
    expect(near(guest).every((c) => !c.closed && guest.grid.get(c.tx, c.ty) === Tile.Floor)).toBe(true);
  });

  it('máy vào sau lên làm chủ: tường đã neo vẫn đứng yên qua cả chu kỳ', () => {
    const { mirror, frame } = late();
    const w = promoteMirror(mirror, frame, [], 'k309', null);
    w.restoreAbsences();
    expect(closedSeen(w, () => near(w))).toBe(0);
    expect(finish(w)).toBe(true);
  });
});
