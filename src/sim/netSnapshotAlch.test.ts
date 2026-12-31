// S97-18 (C11): `ab` (buff Dược Sĩ trên bé) + `pz` (độc bám quái) + `su` (hạn chậm, 💤) qua ảnh co-op. Chỉ gửi khi còn hạn; hết hạn gửi 0 một lần; máy cũ bỏ qua khoá lạ; ≤ 2 KB.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { buildWorld, type Scenario } from '@/sim/golden/scenarios';
import { NO_INPUT } from '@/sim/types';
import { emptyFrame, mergeSnap, NetMirror, promoteMirror } from '@/sim/netSnapshot';

void getContent();
const SC: Scenario = { id: 'c11', level: 'gen:forest:net1', cls: 'guardian', seed: 'n1', mode: 'bot', ticks: 10, heroLevel: 10, mazeLevel: 10 };
const wire = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const q2 = (v: number) => Math.round(v * 100) / 100;
type Recs = Record<string, Record<string, unknown>>;
const heroRecs = (d: unknown) => (d as { h?: Recs }).h ?? {};
const enemyRecs = (d: unknown) => (d as { e?: Recs }).e ?? {};

describe('S97-18 ab / pz qua ảnh co-op', () => {
  it('nghề cũ: không có khoá ab / pz', () => {
    const host = buildWorld(SC, 3);
    const full = wire(host.netFull());
    for (const r of Object.values(heroRecs(full))) expect('ab' in r).toBe(false);
    for (const r of Object.values(enemyRecs(full))) expect('pz' in r).toBe(false);
  });

  it('ab: [hạn sát thương, tốc độ, giáp, % tốc độ]; mirror nhận hạn; hết hạn gửi 0 một lần', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    const nm = new NetMirror(mirror);
    let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    host.netSnapshot();
    host.netTap = true;
    const t = host.time;
    host.heroes[1]!.addAlchBuff('0:a', 'damage', 0.2, t + 3, t);
    host.heroes[1]!.addAlchBuff('2:b', 'damage', 0.2, t + 5, t);
    host.heroes[1]!.addAlchBuff('0:a', 'def', 0.1, t + 4, t);
    const d = host.netSnapshot();
    expect(heroRecs(d)[1]!['ab']).toEqual([q2(t + 5), 0, q2(t + 4), 0]);
    expect('ab' in (heroRecs(d)[0] ?? {})).toBe(false);
    frame = mergeSnap(frame, wire(d) as never);
    nm.apply(frame, null, 0, frame.t);
    const m1 = mirror.heroes[1]!;
    expect(Math.max(...m1.alchBuff.filter((b) => b.kind === 'damage').map((b) => b.until))).toBeCloseTo(t + 5, 1);
    expect(m1.alchBuff.some((b) => b.kind === 'def' && b.until > t)).toBe(true);
    expect(m1.alchBuff.some((b) => b.kind === 'speed')).toBe(false);
    expect(mirror.heroes[0]!.alchBuff).toHaveLength(0);
    // hết hạn
    host.heroes[1]!.alchBuff = [];
    const d2 = host.netSnapshot();
    expect(heroRecs(d2)[1]!['ab']).toEqual([0, 0, 0, 0]);
    frame = mergeSnap(frame, wire(d2) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(mirror.heroes[1]!.alchBuff).toHaveLength(0);
    expect('ab' in (heroRecs(host.netSnapshot())[1] ?? {})).toBe(false); // không lặp lại
  });

  it('ô thứ tư = tổng % tốc độ còn hạn đã kẹp trần; mirror lấy đúng mức, rác / quá trần bị kẹp (TECH §11.6 A1)', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    const nm = new NetMirror(mirror);
    let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    host.netSnapshot();
    host.netTap = true;
    const t = host.time;
    const feed = (d: unknown) => {
      frame = mergeSnap(frame, wire(d) as never);
      nm.apply(frame, null, 0, frame.t);
      return mirror.heroes[1]!.alchAmt('speed', t);
    };
    host.heroes[1]!.addAlchBuff('0:a', 'speed', 0.25, t + 9, t);
    host.heroes[1]!.addAlchBuff('2:b', 'speed', 0.2, t + 9, t);
    const d = host.netSnapshot();
    expect((heroRecs(d)[1]!['ab'] as number[])[3]).toBe(30);
    expect(feed(d)).toBeCloseTo(0.3, 6);
    const forge = (v: unknown) => ({ ...(d as object), h: { 1: { ...heroRecs(d)[1], ab: [0, q2(t + 9), 0, v] } } });
    expect(feed(forge(15))).toBeCloseTo(0.15, 6);
    expect(feed(forge(999))).toBeCloseTo(0.3, 6);
    expect(feed(forge(-5))).toBe(0);
    expect(feed(forge('x'))).toBe(0);
  });

  it('pz: [lớp, hạn] chỉ khi poisonUntil > time; hết hạn gửi [0,0] một lần', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    const nm = new NetMirror(mirror);
    let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    host.netSnapshot();
    host.netTap = true;
    const e = host.enemies[0]!;
    e.poisonUntil = host.time + 4;
    e.poisonStacks = 3;
    const d = host.netSnapshot();
    expect(enemyRecs(d)[e.uid]!['pz']).toEqual([3, q2(host.time + 4)]);
    frame = mergeSnap(frame, wire(d) as never);
    nm.apply(frame, null, 0, frame.t);
    const me = mirror.enemies[0]!;
    expect(me.poisonStacks).toBe(3);
    expect(me.poisonUntil).toBeCloseTo(e.poisonUntil, 1);
    e.poisonUntil = 0;
    e.poisonStacks = 0;
    const d2 = host.netSnapshot();
    expect(enemyRecs(d2)[e.uid]!['pz']).toEqual([0, 0]);
    frame = mergeSnap(frame, wire(d2) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(me.poisonStacks).toBe(0);
    expect(me.poisonUntil).toBe(0);
    expect('pz' in (enemyRecs(host.netSnapshot())[e.uid] ?? {})).toBe(false);
  });

  it('P4: chuyển quyền chủ phòng khi quái đang độc → xoá độc, 1 bước sim không quá 1 nhịp (không chạy bù từ đầu ván)', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    const nm = new NetMirror(mirror);
    host.netFull();
    host.time = 300_000; // phút thứ 5
    const e = host.enemies[0]!;
    e.poisonUntil = host.time + 4000;
    e.poisonStacks = 3;
    const frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    const w = promoteMirror(nm, frame, [], 'promote', null);
    const me = w.enemies[0]!;
    expect([me.poisonStacks, me.poisonUntil]).toEqual([0, 0]);
    me.hp = me.maxHp = 1e9;
    let ticks = 0;
    const hit = w.hitEnemy.bind(w);
    w.hitEnemy = (...a) => {
      if (a[5]?.dot) ticks++;
      return hit(...a);
    };
    w.applyPoison(me, { stacks: 1, ms: 5000 }, 0, me);
    w.step({ ...NO_INPUT });
    expect(ticks).toBeLessThanOrEqual(1);
  });

  it('máy cũ / ảnh rác: ab, pz sai kiểu không ném lỗi, không buff, không độc', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    host.netFull(); // chốt nền tick 0 trước khi đổi quái
    host.enemies[0]!.poisonUntil = host.time + 4; // để quái này có mặt trong ảnh đầy đủ (quái nguyên như lúc dựng màn bị bỏ)
    const frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    const uid = String(host.enemies[0]!.uid);
    delete (frame.e[uid] as Record<string, unknown>)['pz']; // máy cũ: ảnh không có pz / ab
    delete (frame.h[1] as Record<string, unknown>)['ab'];
    const nm = new NetMirror(mirror);
    expect(() => nm.apply(frame, null, 0, frame.t)).not.toThrow();
    for (const bad of ['x', null, [1], { a: 1 }, ['a', 'b', 'c', 'd']]) {
      (frame.h[1] as Record<string, unknown>)['ab'] = bad;
      (frame.e[uid] as Record<string, unknown>)['pz'] = bad;
      expect(() => nm.apply(frame, null, 0, frame.t)).not.toThrow();
    }
    expect(mirror.heroes[1]!.alchBuff).toHaveLength(0);
    expect(mirror.enemies[0]!.poisonUntil).toBe(0);
  });

  it('ngân sách: 6 bé đủ 3 buff + mọi quái (≤ 60) dính độc → phần ab + pz của ảnh đầy đủ ≤ 2 KB', () => {
    const host = buildWorld(SC, 6);
    const t = host.time;
    for (const h of host.heroes) for (const k of ['damage', 'speed', 'def'] as const) h.addAlchBuff(`${h.seat}:${k}`, k, 0.1, t + 6, t);
    const es = host.enemies.slice(0, 60);
    for (const e of es) {
      e.poisonUntil = t + 5;
      e.poisonStacks = 6;
    }
    const full = wire(host.netFull());
    const ab = JSON.stringify(Object.fromEntries(Object.entries(heroRecs(full)).map(([k, r]) => [k, r['ab']])));
    const pz = JSON.stringify(Object.fromEntries(Object.entries(enemyRecs(full)).filter(([, r]) => 'pz' in r).map(([k, r]) => [k, r['pz']])));
    expect(ab.length + pz.length).toBeLessThanOrEqual(2048);
    expect(pz.length).toBeGreaterThan(0);
  });

  it('su (💤): hạn chậm chỉ khi slowUntil > time; khách nhận hạn, không nhận mức; hết hạn gửi 0 một lần', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    const nm = new NetMirror(mirror);
    let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    host.netSnapshot();
    host.netTap = true;
    const e = host.enemies[0]!;
    e.slowUntil = host.time + 2000;
    e.slowMul = 0.6;
    const d = host.netSnapshot();
    expect(enemyRecs(d)[e.uid]!['su']).toBe(q2(host.time + 2000));
    frame = mergeSnap(frame, wire(d) as never);
    nm.apply(frame, null, 0, frame.t);
    const me = mirror.enemies[0]!;
    expect(me.slowUntil).toBeCloseTo(e.slowUntil, 1);
    expect(me.slowMul).toBe(1);
    e.slowUntil = 0;
    const d2 = host.netSnapshot();
    expect(enemyRecs(d2)[e.uid]!['su']).toBe(0);
    frame = mergeSnap(frame, wire(d2) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(me.slowUntil).toBe(0);
    expect('su' in (enemyRecs(host.netSnapshot())[e.uid] ?? {})).toBe(false);
    // ảnh rác / chuyển quyền chủ phòng
    (frame.e[String(e.uid)] as Record<string, unknown>)['su'] = 'x';
    nm.apply(frame, null, 0, frame.t);
    expect(me.slowUntil).toBe(0);
    (frame.e[String(e.uid)] as Record<string, unknown>)['su'] = frame.t + 2000;
    expect(promoteMirror(nm, frame, [], 'promote', null).enemies[0]!.slowUntil).toBe(0);
  });

  // K-251231-744 U6b: 💤 phải đến từ ảnh thật của chủ phòng cũ rồi mới đổi chủ.
  it('đổi chủ phòng: quái đang 💤 theo ảnh của chủ cũ thì hết 💤 ở chủ mới', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    const nm = new NetMirror(mirror);
    let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    host.netSnapshot();
    host.netTap = true;
    const e = host.enemies[0]!;
    e.slowUntil = host.time + 6000;
    frame = mergeSnap(frame, wire(host.netSnapshot()) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(mirror.enemies[0]!.slowUntil).toBeGreaterThan(frame.t);
    const w = promoteMirror(nm, frame, [], 'promote', null);
    expect(w.enemies[0]!.slowUntil).toBe(0);
    expect(w.drowsyUntil(w.enemies[0]!)).toBe(0);
  });

  it('ván không Dược Sĩ: ảnh đầy đủ + delta giống hệt từng byte bản trước khi thêm su', () => {
    const host = buildWorld(SC, 3);
    host.netTap = true;
    const h = createHash('sha256');
    h.update(JSON.stringify(host.netFull()));
    for (let i = 1; i <= 600; i++) {
      if (i % 20 === 0) for (const e of host.enemies.slice(0, 8)) host.hitEnemy(e, 1, host.heroes[0]!.pos, 50, 40, { seat: 0, stunMs: 200 });
      host.step({ ...NO_INPUT });
      if (i % 3 === 0) h.update(JSON.stringify(host.netSnapshot()));
    }
    h.update(JSON.stringify(host.netFull()));
    expect(h.digest('hex')).toBe('00b0ecb5988d849c7381e66ae836ae07d0cfbdb13df1a90f398e9667dbde5d91');
  });
});
