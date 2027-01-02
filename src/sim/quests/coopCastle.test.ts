// TECH-103 N11 · US-103-NHIEM-VU-DOI-3-VUNG · «Gương Nhật Nguyệt» (AC-103N-2-1, 2-4..2-9, 3-1, 3-2, 3-5) trên màn sinh thật.
import { emptyFrame, mergeSnap, NetMirror, promoteMirror } from '../netSnapshot';
import type { World } from '../world';
import { idle, press } from './coopKit';
import { actions, act, completes, down, finish, mkZone, objs, put, roleOf, safe, stage, step, use } from './coopZoneKit';

const ID = 'coop_castle';
const STEP_MS = 1000 / 60;
const mk = (n: number, seed?: string) => mkZone(ID, n, seed);
const discs = (w: World) => objs(w, 's4');
/** Bật ghế nào đó làm xong ba bước trước (gương, đèn, then) để mở bước hai đĩa. */
function open(w: World) {
  for (let i = 0; i < 60 && stage(w, 's4') && ['s1', 's2', 's3'].some((q) => stage(w, q).progress < stage(w, q).target); i++) act(w);
  expect(w.stageLocked(stage(w, 's4'))).toBe(false);
  expect(stage(w, 's4').progress).toBe(0);
  return w;
}
/** Hai bé gạt: bé `a` đĩa Mặt Trời, chờ `gapMs`, bé `b` đĩa Mặt Trăng. */
function pull(w: World, a: number, b: number, gapMs: number) {
  use(w, a, discs(w)[0]!);
  step(w, gapMs);
  use(w, b, discs(w)[1]!);
  return stage(w, 's4').progress >= 2;
}
const wire = (w: World) => JSON.parse(JSON.stringify(w.netFull()));
/** Đội trưởng (ghế 0) rời: dựng chủ mới từ ảnh mạng như `promoteMirror` + `restoreAbsences`. */
function rehost(host: World, n: number) {
  const guest = mk(n);
  const mirror = new NetMirror(guest);
  const frame = mergeSnap(emptyFrame(), wire(host));
  mirror.apply(frame, null, 0, STEP_MS);
  const w = promoteMirror(mirror, frame, [], 'k309', null);
  w.removeSeat(0);
  w.restoreAbsences();
  w.drainEvents();
  return w;
}

describe('Gương Nhật Nguyệt · chơi 1–6 bé', () => {
  it('2 bé: đèn chỉ bé Thắp Đèn, then chỉ bé Giữ Cửa; gương ai cũng xoay (AC-103N-2-1)', () => {
    const w = mk(2);
    expect([roleOf(w, 0), roleOf(w, 1)]).toEqual(['light', 'hold_door']);
    const [lamp] = objs(w, 's2');
    const [bar] = objs(w, 's3');
    use(w, 1, lamp!);
    use(w, 0, bar!);
    expect([w.questDone.has(lamp!.id), w.questDone.has(bar!.id)]).toEqual([false, false]);
    use(w, 0, lamp!);
    use(w, 1, bar!);
    expect([w.questDone.has(lamp!.id), w.questDone.has(bar!.id)]).toEqual([true, true]);
    const [m0, m1] = objs(w, 's1');
    for (const [seat, m] of [[0, m0!], [1, m1!]] as const) {
      const before = stage(w, 's1').vals?.[m.id] ?? Number(m.data!['start']);
      use(w, seat, m);
      expect(stage(w, 's1').vals![m.id]).toBe((before + 1) % 4);
    }
  });

  it('hai đĩa chỉ mở sau đủ gương, đèn, then; gương tối đa 3 lượt là đúng, đúng rồi thì giữ (AC-103N-2-4)', () => {
    const w = mk(2);
    expect(pull(w, 0, 1, 300)).toBe(false);
    expect(discs(w).some((d) => w.questDone.has(d.id))).toBe(false);
    for (const m of objs(w, 's1')) {
      let k = 0;
      while (!w.questDone.has(m.id) && k < 4) (use(w, k % 2, m), k++);
      expect(k).toBeGreaterThanOrEqual(1);
      expect(k).toBeLessThanOrEqual(3);
      const at = stage(w, 's1').vals![m.id];
      use(w, 0, m);
      expect(stage(w, 's1').vals![m.id]).toBe(at);
    }
    for (const s of objs(w, 's2')) use(w, 0, s);
    expect(w.stageLocked(stage(w, 's4'))).toBe(true);
    use(w, 1, objs(w, 's3')[0]!);
    expect(w.stageLocked(stage(w, 's4'))).toBe(false);
  });

  for (const n of [1, 2, 3, 4, 5, 6])
    it(`${n} bé: vai xen kẽ theo ghế, đủ vật, xong được, một tín hiệu (AC-103N-2-6, 2-7, 2-8)`, () => {
      for (const seed of ['abc12345', 'k309-a', 'k309-b', 'k309-c']) {
        const w = mk(n, seed);
        expect(['s1', 's2', 's3', 's4'].map((q) => objs(w, q).length)).toEqual([3, 3, 1, 2]);
        expect(w.heroes.map((_, i) => roleOf(w, i))).toEqual(n < 2 ? [null] : w.heroes.map((_, i) => (i % 2 ? 'hold_door' : 'light')));
        expect(finish(w), `${seed}`).toBe(true);
        step(w);
        expect(completes(w)).toBe(1);
      }
    });
});

describe('Gương Nhật Nguyệt · hai đĩa trong 1,5 giây (AC-103N-2-5)', () => {
  it('hai bé BẤT KỲ trong đội 3–6 bé, cả cùng vai', () => {
    for (const n of [3, 4, 5, 6]) {
      const ready = open(mk(n));
      const saved = wire(ready);
      for (let a = 0; a < n; a++)
        for (let b = 0; b < n; b++) {
          if (a === b) continue;
          const w = mk(n);
          new NetMirror(w).apply(mergeSnap(emptyFrame(), saved), null, 0, STEP_MS);
          expect(pull(w, a, b, 300), `${n} bé: ${a} + ${b}`).toBe(true);
          w.step(idle(n));
          expect(completes(w)).toBe(1);
        }
    }
  });

  it('bấm cùng một lúc cũng được', () => {
    const w = open(mk(3));
    put(w, 1, discs(w)[0]!);
    put(w, 2, discs(w)[1]!);
    safe(w);
    w.step(press(3, 1, 2));
    expect(stage(w, 's4').progress).toBe(2);
  });

  it('hai bé gạt CÙNG một đĩa không được xong; một bé chuyển sang đĩa kia thì xong', () => {
    for (const disc of [0, 1]) {
      const w = open(mk(3));
      const [same, other] = [discs(w)[disc]!, discs(w)[1 - disc]!];
      use(w, 0, same);
      use(w, 1, same);
      expect([stage(w, 's4').progress, discs(w).some((d) => w.questDone.has(d.id))]).toEqual([1, false]);
      put(w, 0, same);
      put(w, 2, same);
      safe(w);
      w.step(press(3, 0, 2));
      expect(discs(w).some((d) => w.questDone.has(d.id))).toBe(false);
      use(w, 1, other);
      expect(discs(w).every((d) => w.questDone.has(d.id))).toBe(true);
      w.step(idle(3));
      expect(completes(w)).toBe(1);
    }
  });

  it('đĩa kia gạt quá 1,5 s sau: chưa xong', () => {
    const w = open(mk(2));
    expect(pull(w, 0, 1, 1700)).toBe(false);
    expect(stage(w, 's4').progress).toBe(1);
  });

  it('một bé gạt hai đĩa liên tiếp không tính; quá 1,5 s thì gạt lại được, không phạt', () => {
    const w = open(mk(2));
    expect(pull(w, 0, 0, 200)).toBe(false);
    step(w, 1700);
    expect(pull(w, 0, 1, 1600)).toBe(false);
    expect(discs(w).some((d) => w.questDone.has(d.id))).toBe(false);
    expect(pull(w, 1, 0, 1200)).toBe(true);
    expect(discs(w).every((d) => w.questDone.has(d.id))).toBe(true);
  });

  it('3 bé, một bé vắng: vẫn cần hai bé cùng gạt (AC-103N-3-2)', () => {
    const w = open(mk(3));
    w.removeSeat(2);
    step(w, 5100);
    expect(stage(w, 's4').vals?.['solo'] ?? 0).toBe(0);
    expect(pull(w, 0, 0, 200)).toBe(false);
    step(w, 1700);
    expect(pull(w, 0, 1, 300)).toBe(true);
  });
});

describe('Gương Nhật Nguyệt · ma trận bước × bạn rớt (AC-103N-3-1)', () => {
  it('2 bé, rớt ở mọi mốc (kể cả gương đang xoay dở), ghế nào rớt cũng vậy: bé còn lại làm xong, một tín hiệu', () => {
    const total = actions(ID, 2);
    expect(total).toBeGreaterThanOrEqual(8); // ≥ 3 lượt gương + 3 đèn + 1 then + 1 lượt hai đĩa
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

  it('rớt khi đang gạt dở một đĩa: sau 5 s bé còn lại gạt lần lượt', () => {
    for (const gone of [0, 1]) {
      const w = open(mk(2));
      use(w, gone, discs(w)[0]!);
      w.removeSeat(gone);
      step(w, 5100);
      expect([stage(w, 's4').vals?.['solo'], stage(w, 's4').progress]).toEqual([1, 0]);
      for (const d of discs(w)) use(w, 1 - gone, d);
      expect(stage(w, 's4').progress).toBe(2);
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

describe('Gương Nhật Nguyệt · đổi đội trưởng (AC-103N-3-5)', () => {
  it('đang gạt dở: dấu gạt được bỏ, một bé gạt tiếp chưa đủ, hai bé gạt lại thì xong, một tín hiệu', () => {
    const host = open(mk(3));
    use(host, 1, discs(host)[0]!);
    const w = rehost(host, 3);
    expect(Object.keys(stage(w, 's4').vals ?? {})).toEqual([]);
    use(w, 2, discs(w)[1]!);
    expect(discs(w).some((d) => w.questDone.has(d.id))).toBe(false);
    step(w, 1700);
    expect(pull(w, 1, 2, 300)).toBe(true);
    w.step(idle(3));
    expect(completes(w)).toBe(1);
  });

  it('đang gạt dở đĩa Mặt Trăng: chủ mới bỏ dấu, cùng đĩa vẫn không xong, khác đĩa thì xong', () => {
    const host = open(mk(3));
    use(host, 2, discs(host)[1]!);
    const w = rehost(host, 3);
    use(w, 1, discs(w)[0]!);
    expect(discs(w).some((d) => w.questDone.has(d.id))).toBe(false);
    use(w, 2, discs(w)[0]!);
    expect(discs(w).some((d) => w.questDone.has(d.id))).toBe(false);
    use(w, 2, discs(w)[1]!);
    expect(discs(w).every((d) => w.questDone.has(d.id))).toBe(true);
  });

  it('nấc gương đang xoay dở và vật đã bật giữ nguyên', () => {
    const host = mk(3);
    for (let i = 0; i < 2; i++) act(host);
    const [m] = objs(host, 's1').filter((x) => !host.questDone.has(x.id));
    const w = rehost(host, 3);
    expect(stage(w, 's1').vals).toEqual(stage(host, 's1').vals);
    expect([...w.questDone].sort()).toEqual([...host.questDone].sort());
    expect(w.quests.map((q) => q.progress)).toEqual(host.quests.map((q) => q.progress));
    expect(m).toBeDefined();
    for (let i = 0; i < 60 && w.quests.some((q) => q.progress < q.target) && act(w); i++);
    step(w);
    expect(completes(w)).toBe(1);
  });

  it('bước đã hạ một người giữ nguyên dạng đó; bảng đã xong không báo thưởng lần hai', () => {
    const host = open(mk(2));
    host.removeSeat(1);
    step(host, 5100);
    const solo = rehost(host, 2);
    expect(stage(solo, 's4').vals).toEqual({ solo: 1 });

    const done = mk(3);
    finish(done);
    step(done);
    const w = rehost(done, 3);
    step(w, 6000);
    expect(completes(w)).toBe(0);
  });
});

describe('Gương Nhật Nguyệt · ngã (AC-103N-2-9)', () => {
  it('một bé rồi cả đội ngã: gương đã đúng, nấc đang xoay, vật đã bật giữ nguyên; làm tiếp xong', () => {
    const w = mk(2);
    for (let i = 0; i < 5; i++) act(w);
    const keep = () => [[...w.questDone].sort(), w.quests.map((q) => [q.progress, q.vals])];
    const before = JSON.stringify(keep());
    for (const who of [[0], [0, 1]]) {
      for (const i of who) down(w, i);
      step(w, 1000);
      expect(w.heroes.every((h) => w.isUp(h))).toBe(true);
      expect(JSON.stringify(keep())).toBe(before);
    }
    expect(finish(w)).toBe(true);
  });
});
