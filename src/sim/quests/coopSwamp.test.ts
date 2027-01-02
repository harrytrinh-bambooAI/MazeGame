// TECH-103 N10 · US-103-NHIEM-VU-DOI-3-VUNG · «Cầu Gãy» (AC-103N-2-1, 2-2, 2-6..2-9, 3-1) trên màn sinh thật.
import { idle } from './coopKit';
import { actions, act, completes, down, finish, mkZone, objs, put, roleOf, safe, stage, step, use } from './coopZoneKit';

const ID = 'coop_swamp';
const mk = (n: number, seed?: string) => mkZone(ID, n, seed);

describe('Cầu Gãy · chơi 1–6 bé', () => {
  it('2 bé: đèn chỉ bé Thắp Đèn, chốt chỉ bé còn lại, cổng quái ai cũng đóng (AC-103N-2-1)', () => {
    const w = mk(2);
    expect([roleOf(w, 0), roleOf(w, 1)]).toEqual(['light', 'guard']);
    const [lamp] = objs(w, 's1');
    const [latch] = objs(w, 's2');
    use(w, 1, lamp!);
    use(w, 0, latch!);
    expect([w.questDone.has(lamp!.id), w.questDone.has(latch!.id)]).toEqual([false, false]);
    use(w, 0, lamp!);
    use(w, 1, latch!);
    use(w, 1, objs(w, 's3')[0]!);
    expect([stage(w, 's1').progress, stage(w, 's2').progress, stage(w, 's3').progress]).toEqual([1, 1, 1]);
  });

  it('ba bước theo thứ tự nào cũng xong, đúng một tín hiệu thưởng (AC-103N-2-2)', () => {
    for (const order of [['s1', 's2', 's3'], ['s1', 's3', 's2'], ['s2', 's1', 's3'], ['s2', 's3', 's1'], ['s3', 's1', 's2'], ['s3', 's2', 's1']]) {
      const w = mk(2);
      for (const [i, q] of order.entries()) {
        expect(completes(w)).toBe(0);
        for (const s of objs(w, q)) use(w, q === 's2' ? 1 : 0, s);
        expect(stage(w, q).progress, `${order.join('')} bước ${i}`).toBe(stage(w, q).target);
      }
      step(w);
      expect(completes(w)).toBe(1);
    }
  });

  it('cổng quái còn mở thì còn sinh quái; đóng rồi thì thôi (AC-103N-2-2)', () => {
    const w = mk(2);
    const [gate] = objs(w, 's3');
    const run = () => {
      for (let i = 0; i < 20 * 60; i++) (put(w, 0, gate!), put(w, 1, gate!), safe(w), w.step(idle(2)));
      return w.enemies.length;
    };
    const start = w.enemies.length;
    const open = run();
    expect(open).toBeGreaterThan(start);
    use(w, 0, objs(w, 's3')[0]!);
    const closed = w.enemies.length;
    expect(run()).toBeLessThanOrEqual(closed);
  });

  for (const n of [1, 2, 3, 4, 5, 6])
    it(`${n} bé: vai xen kẽ theo ghế, đủ vật, xong được, một tín hiệu (AC-103N-2-6, 2-7, 2-8)`, () => {
      for (const seed of ['abc12345', 'k309-a', 'k309-b', 'k309-c']) {
        const w = mk(n, seed);
        expect(['s1', 's2', 's3'].map((q) => objs(w, q).length)).toEqual([3, 1, 1]);
        expect(w.heroes.map((_, i) => roleOf(w, i))).toEqual(n < 2 ? [null] : w.heroes.map((_, i) => (i % 2 ? 'guard' : 'light')));
        expect(finish(w), `${seed}`).toBe(true);
        step(w);
        expect(completes(w)).toBe(1);
      }
    });
});

describe('Cầu Gãy · ma trận bước × bạn rớt (AC-103N-3-1)', () => {
  it('2 bé, rớt ở mọi mốc, ghế nào rớt cũng vậy: bé còn lại làm xong, một tín hiệu', () => {
    const total = actions(ID, 2);
    expect(total).toBe(5); // 3 đèn + 1 chốt + 1 cổng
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

  it('bạn vắng chưa đủ 5 s: bước vai chưa hạ một người', () => {
    const w = mk(2);
    w.removeSeat(1);
    step(w, 3000);
    use(w, 0, objs(w, 's2')[0]!);
    expect(stage(w, 's2').progress).toBe(0);
    step(w, 2200);
    use(w, 0, objs(w, 's2')[0]!);
    expect(stage(w, 's2').progress).toBe(1);
  });
});

describe('Cầu Gãy · ngã (AC-103N-2-9)', () => {
  it('một bé rồi cả đội ngã: vật đã bật giữ nguyên, không thua, làm tiếp xong', () => {
    const w = mk(2);
    for (let i = 0; i < 3; i++) act(w);
    const keep = () => [[...w.questDone].sort(), w.quests.map((q) => q.progress)];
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
