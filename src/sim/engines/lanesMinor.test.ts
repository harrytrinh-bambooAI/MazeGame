// E2-2a (K-251230-429) → TRAN-PHAI v1.07: nút nhỏ của Lối cộng vào `LaneParams` CHỈ khi có cờ nút. G1–G6 (EST-093 §8.2 Q-E2-5).
// Ảnh chụp `lanesMinor.fa718cd2.json` và băm G4 lấy ở mã fa718cd2 (trước khi có `applyMinor`), KHÔNG sinh lại.
// Cây vòng tròn: cờ tầng cũ `<Lối>.t1` đọc thành nút đầu chuỗi Lối (`legacy`) nên loadout từ cờ tầng có thêm nút đó; phần cơ sở (không nút nhỏ) so bằng `laneOfLoadout` không `m`.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildContent, RAW_CONTENT, type ClassId, type TalentNode } from '@/content';
import { masteryFlag } from '@/domain/character/mastery';
import { skillsFor } from '@/domain/character/skills';
import { AUX_TILE_PX, talentFlag, talentTreeOf } from '@/domain/character/talents';
import { TILE } from '../grid';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from '../bot';
import { eventsKey, stateKey } from '../golden/scenarios';
import { resolveLevel } from '../resolveLevel';
import { World } from '../world';
import { applyMinor, engineLoadoutOf, engineOptionsFor, laneOfLoadout } from './lanes';
import type { LaneParams } from './types';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
// K-260101-431: tầng 3 Phép Kích Phép nay có `threshold: 2`, ảnh chụp lấy trước đó (không có khoá này) và không được chụp lại.
// Khi so, CHỈ bỏ đúng khoá đó; mọi số khác lấy từ dữ liệu thật. Số thật (2) do chainT3.test.ts khẳng định.
const RAW_OLD_T3 = structuredClone(RAW_CONTENT);
delete (RAW_OLD_T3.engines as { lanes: { id: string; tiers: { params: { threshold?: number } }[] }[] }).lanes.find((l) => l.id === 'phep_kich_phep')!.tiers[3]!.params.threshold;
/** Chỉ dùng ở G1, G2, G4 (chỗ so với ảnh chụp). */
const old = buildContent({ ...RAW_OLD_T3, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const snap = JSON.parse(readFileSync(fileURLToPath(new URL('./lanesMinor.fa718cd2.json', import.meta.url)), 'utf8')) as { loadouts: Record<string, unknown>; lanes: Record<string, unknown> };
const CLASSES: ClassId[] = ['guardian', 'ranger', 'mage'];
const lanesOf = (cls: ClassId) => talentTreeOf(live, cls)!.branches.filter((b) => b.laneId);

/** Cờ: mọi nút lớn của Lối tới tầng `t` (gồm T0) + ⭐ `s` + các nút `extra`. */
function flagsFor(cls: ClassId, laneId: string, t: number, s: number, extra: string[] = []) {
  const f: Record<string, true> = {};
  const b = talentTreeOf(live, cls)!.branches.find((x) => x.laneId === laneId)!;
  for (const n of b.nodes) if (n.tier <= t && n.kind === 'major') f[talentFlag(cls, n.id)] = true;
  if (s > 0) f[masteryFlag(cls, laneId, s)] = true;
  for (const id of extra) f[talentFlag(cls, id)] = true;
  return f;
}
/** Nút có hiệu lực của Lối (nhỏ lẫn lớn, K-535 B1). */
/** Nút có effect phải đi sau các nút `requires` có effect (K-542 L-B): khách gửi `m` đủ chuỗi, nút `id` đứng cuối. */
const preOf = (cls: ClassId, laneId: string, id: string): string[] => {
  const nodes = talentTreeOf(live, cls)!.branches.find((b) => b.laneId === laneId)!.nodes;
  const eff = new Set(nodes.filter((n) => n.effect).map((n) => n.id));
  const out = new Set<string>();
  const walk = (x: string) => nodes.find((n) => n.id === x)!.requires.forEach((r) => (eff.has(r) ? (walk(r), out.add(r)) : walk(r)));
  walk(id);
  return [...out];
};
const effectNodes = (cls: ClassId, laneId: string): TalentNode[] => talentTreeOf(live, cls)!.branches.find((b) => b.laneId === laneId)!.nodes.filter((n) => n.effect);

/** Số thêm sau ảnh chụp: `bossBurstMul` của Phép Kích Phép T3 (PD-699), chỉ có tác dụng khi có Giáp; mọi số khác phải giữ nguyên ảnh chụp. */
const withBoss = <T extends { params: object }>(want: T, laneId: string, t: number): T => (laneId === 'phep_kich_phep' && t === 3 ? { ...want, params: { ...want.params, bossBurstMul: 1.4 } } : want);

describe('G1 · bảng 6 Lối x tầng 0–3 x ⭐ 0–3, không nút nhỏ = ảnh chụp fa718cd2', () => {
  it('engineLoadoutOf toStrictEqual, không có khoá m', () => {
    let n = 0;
    for (const cls of CLASSES)
      for (const b of lanesOf(cls))
        for (let t = 0; t <= 3; t++)
          for (let s = 0; s <= 3; s++) {
            const got = engineLoadoutOf(old, cls, flagsFor(cls, b.laneId!, t, s))!;
            const want = withBoss(snap.loadouts[`${cls}|${b.laneId}|${t}|${s}`] as { params: Record<string, number> }, b.laneId!, t);
            // Cờ tầng t ≥ 1 cho thêm các nút của chuỗi Lối (quy đổi cờ cũ, nhỏ lẫn lớn): chỉ khác ảnh chụp ở khoá `m` + khoá của các nút đó.
            const ids = got.m ? got.m.split(',') : [];
            const nodes = effectNodes(cls, b.laneId!).filter((x) => ids.includes(x.id));
            const expected = ids.length ? { ...want, m: got.m, params: nodes.reduce((p, x) => applyMinor(p, x.effect!), want.params as LaneParams) } : want;
            expect(got, `${cls}|${b.laneId}|${t}|${s}`).toStrictEqual(expected);
            n++;
          }
    expect(n).toBe(96);
  });
});

describe('G2 · laneOfLoadout không m = ảnh chụp fa718cd2', () => {
  it('96 ca toStrictEqual', () => {
    for (const cls of CLASSES) for (const b of lanesOf(cls)) for (let t = 0; t <= 3; t++) for (let s = 0; s <= 3; s++) expect(laneOfLoadout(old, { id: b.laneId!, t, s }), `${b.laneId}|${t}|${s}`).toStrictEqual(withBoss(snap.lanes[`${b.laneId}|${t}|${s}`] as { params: object }, b.laneId!, t));
  });
});

describe('G3 · cờ nút nhánh phụ không chạm params của Lối', () => {
  it('Lối trọn T1–T3 + mọi nút nhánh không Lối = như không có', () => {
    for (const cls of CLASSES) {
      const side = talentTreeOf(live, cls)!.branches.filter((b) => !b.laneId).flatMap((b) => b.nodes.map((n) => n.id));
      expect(side.length).toBeGreaterThan(0);
      for (const b of lanesOf(cls)) expect(engineLoadoutOf(live, cls, flagsFor(cls, b.laneId!, 3, 2, side))).toStrictEqual(engineLoadoutOf(live, cls, flagsFor(cls, b.laneId!, 3, 2)));
    }
  });
});

describe('G4 · ván n=1 Rừng có engines từ save T1–T3, băm = giá trị ghi ở fa718cd2', () => {
  const EXPECT: Record<string, string> = { guardian: 'f41a1760cbcec517:3', mage: 'd4018141579729aa:0', ranger: 'a3aa94f2298f1b3b:3' };
  it.each([['guardian', 'khien_day_len'], ['mage', 'phep_kich_phep'], ['ranger', 'dau_chong']] as [ClassId, string][])('%s', (cls, laneId) => {
    const raw = engineOptionsFor(old, [{ classId: cls, flags: flagsFor(cls, laneId, 3, 0) }])!;
    // Bỏ nút đầu chuỗi do quy đổi cờ tầng cũ: ván này khoá phần cơ sở (tầng T3, không nút nhỏ) như ghi ở fa718cd2.
    const engines = { ...raw, lanes: raw.lanes!.map((l) => ({ ...l!, params: laneOfLoadout(old, { id: laneId, t: 3, s: 0 })!.params })) };
    const level = resolveLevel(old, 'gen:forest:g1', 10, undefined, 1).level;
    const w = new World(level, old, { seed: 'a1', heroStats: referenceHeroStats(old, cls, 10), heroGear: referenceHeroGear(old, cls, 10), petId: null, engines });
    w.heroes[0]!.skills = skillsFor(old, cls, 10);
    const bot = new Bot(w);
    let ev = 2166136261;
    let hits = 0;
    for (let i = 0; i < 1800; i++) {
      w.step(bot.input());
      const e = w.drainEvents();
      hits += e.filter((x) => x.type === 'enemyHit' && (x as { eng?: boolean }).eng).length;
      ev = Math.imul(ev ^ eventsKey(e).length, 16777619) >>> 0;
    }
    expect(createHash('sha256').update(`${stateKey(w)}|${ev}`).digest('hex').slice(0, 16) + ':' + hits).toBe(EXPECT[cls]);
  });
});

describe('E2-2a · ván n=1 Rừng cờ Trấn Phái tắt: có cờ chiêu phụ cũng trùng bit (băm ghi ở 676b1a7a, cha của E2-2a)', () => {
  const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
  const EXPECT: Record<string, string> = { guardian: '2952a89a3ecab716:0', mage: '05209f5ebeb933b7:0', ranger: '6ed7ba705ae18fd5:0' };
  const AUX_NODES: Record<string, string[]> = { guardian: ['he1.f0', 'ht1.1'], mage: ['he1.f0', 'ht2.1'], ranger: ['he1.f0', 'ht1.1'] };
  it.each(CLASSES)('%s', (cls) => {
    const flags = Object.fromEntries(AUX_NODES[cls]!.map((id) => [talentFlag(cls, id), true as const]));
    expect(engineOptionsFor(off, [{ classId: cls, flags }])).toBeNull();
    const level = resolveLevel(off, 'gen:forest:g1', 10, undefined, 1).level;
    const w = new World(level, off, { seed: 'a1', heroStats: referenceHeroStats(off, cls, 10), heroGear: referenceHeroGear(off, cls, 10), petId: null, engines: undefined });
    w.heroes[0]!.skills = skillsFor(off, cls, 10);
    const bot = new Bot(w);
    let ev = 2166136261;
    let hits = 0;
    for (let i = 0; i < 1800; i++) {
      w.step(bot.input());
      const e = w.drainEvents();
      hits += e.filter((x) => x.type === 'enemyHit' && (x as { eng?: boolean }).eng).length;
      ev = Math.imul(ev ^ eventsKey(e).length, 16777619) >>> 0;
    }
    expect(createHash('sha256').update(`${stateKey(w)}|${ev}`).digest('hex').slice(0, 16) + ':' + hits).toBe(EXPECT[cls]);
  });
});

it('E2-2a · AUX_TILE_PX (domain) khớp TILE của sim', () => expect(AUX_TILE_PX).toBe(TILE));

describe('G5 · có nút nhỏ → đúng một khoá đổi, đúng δ, trong trần', () => {
  it('mọi nút có hiệu lực của Lối (nhỏ lẫn lớn) x tầng 2–3 x ⭐ 0–3: đúng một khoá đổi, đúng δ, trong trần (đường host)', () => {
    let changed = 0;
    const perKind = { minor: 0, major: 0 };
    for (const cls of CLASSES)
      for (const b of lanesOf(cls))
        for (const m of effectNodes(cls, b.laneId!))
          for (let t = 2; t <= 3; t++)
            for (let s = 0; s <= 3; s++) {
              const pre = preOf(cls, b.laneId!, m.id);
              const base = laneOfLoadout(live, { id: b.laneId!, t, s, ...(pre.length ? { m: pre.join(',') } : {}) })!.params;
              const got = laneOfLoadout(live, { id: b.laneId!, t, s, m: [...pre, m.id].join(',') })!.params;
              const e = m.effect!;
              const key = e.param as keyof typeof base;
              if (m.tier > t) {
                expect(got, `${m.id} tầng nút ${m.tier} > T${t}`).toStrictEqual(base);
                continue;
              }
              const want = { ...base };
              if (base[key] !== undefined) want[key] = Math.max(['threshold', 'jumps', 'cap'].includes(e.param) ? 1 : -Infinity, base[key]! + e.delta);
              expect(got, `${m.id}|${t}|${s}`).toStrictEqual(want);
              if (base[key] !== undefined) {
                expect(Object.keys(want).filter((k) => want[k as keyof typeof want] !== base[k as keyof typeof base])).toEqual([e.param]);
                expect(Math.abs(got[key]! - base[key]!)).toBeLessThanOrEqual(e.cap + 1e-9);
                changed++;
                perKind[m.kind]++;
              }
            }
    expect(changed).toBeGreaterThan(0);
    expect(perKind.minor).toBeGreaterThan(0);
    expect(perKind.major).toBeGreaterThan(0);
  });

  it('B1 (K-535): nút lớn của Lối có hiệu lực: Kích Phép loi2.1 Pháp sư onKill 0 → 1; Hộ vệ loi1.2 radius +1; Xạ thủ loi1.2 burstMul +0,2', () => {
    const a = (cls: ClassId, lane: string, t: number, m: string) => {
      const pre = preOf(cls, lane, m);
      return [laneOfLoadout(live, { id: lane, t, s: 0, ...(pre.length ? { m: pre.join(',') } : {}) })!.params, laneOfLoadout(live, { id: lane, t, s: 0, m: [...pre, m].join(',') })!.params] as const;
    };
    for (let t = 1; t <= 3; t++) {
      const [b0, b1] = a('mage', 'phep_kich_phep', t, 'loi2.1');
      expect([b0.onKill, b1.onKill], `T${t}`).toEqual([0, 1]);
    }
    const [g0, g1] = a('guardian', 'khien_day_len', 3, 'loi1.2');
    expect(g1.radius).toBeCloseTo(g0.radius! + 1);
    const [r0, r1] = a('ranger', 'dau_chong', 3, 'loi1.2');
    expect(r1.burstMul).toBeCloseTo(r0.burstMul! + 0.2);
    // Tải từ save: cờ nút lớn đã mua → loadout có `m`, số đã áp.
    const l = engineLoadoutOf(live, 'mage', flagsFor('mage', 'phep_kich_phep', 3, 0, ['loi2.1']))!;
    expect(l.m).toBe('loi2.1');
    expect(l.params.onKill).toBe(1);
  });

  it('nhiều nút cùng Lối cộng dồn (Hộ vệ Khiên T3: loi1.1 threshold −1 và loi1.2 radius +1); m nối bằng dấu phẩy', () => {
    const l = engineLoadoutOf(live, 'guardian', flagsFor('guardian', 'khien_day_len', 3, 0, ['loi1.1', 'loi1.2']))!;
    const base = laneOfLoadout(live, { id: 'khien_day_len', t: 3, s: 0 })!.params;
    expect(l.m).toBe('loi1.1,loi1.2');
    expect([l.params.threshold, l.params.radius]).toEqual([Math.max(1, base.threshold! - 1), base.radius! + 1]);
  });

  it('Nổ Sớm (S2, loi1.1 Lối Khiên): threshold −1 thật, sàn 1; Khiên T2 3→2, T3 2→1', () => {
    const f = (t: number) => engineLoadoutOf(live, 'guardian', flagsFor('guardian', 'khien_day_len', t, 0, ['loi1.1']))!.params;
    expect(f(2).threshold).toBe(2);
    expect(f(3).threshold).toBe(1);
  });

  it('khoá vắng thì bỏ qua (S3): threshold −1 ở T3 Lối chuỗi không đổi gì, không NaN', () => {
    const e = { param: 'threshold', delta: -1, cap: 1 };
    expect(applyMinor({ onCast: 1, burstMul: 0.3 }, e)).toStrictEqual({ onCast: 1, burstMul: 0.3 });
    expect(applyMinor({ threshold: 1, burstMul: 1 }, e)).toStrictEqual({ threshold: 1, burstMul: 1 });
    expect(applyMinor({ burstMul: 1 }, { param: 'burstMul', delta: 5, cap: 0.1 })).toStrictEqual({ burstMul: 1.1 });
  });

  it('chơi một mình: engineOptionsFor mang số đã áp nút nhỏ', () => {
    const f = flagsFor('mage', 'set_nhay', 2, 0, ['loi1.1']);
    expect(engineOptionsFor(live, [{ classId: 'mage', flags: f }])!.lanes![0]!.params.jumps).toBe(laneOfLoadout(live, { id: 'set_nhay', t: 2, s: 0 })!.params.jumps! + 1);
  });

  it('cờ nút nhỏ của Lối KIA (đổi Lối) không có hiệu lực', () => {
    const f = flagsFor('mage', 'set_nhay', 2, 0, ['loi2.1']);
    expect(engineLoadoutOf(live, 'mage', f)).toStrictEqual(engineLoadoutOf(live, 'mage', flagsFor('mage', 'set_nhay', 2, 0)));
  });
});

describe('G6 · host kiểm lại m bằng dữ liệu của mình', () => {
  const noM = (id: string, t: number, s: number) => laneOfLoadout(live, { id, t, s });
  it('m lạ / sai Lối / tầng chưa tới / nút không effect → như không có m', () => {
    for (const m of ['', 'zzz.m2a', 'loi2.1', 'loi1.3', 'set_nhay.t2', 'set_nhay.t1', '__proto__', 'tal:mage:loi1.1', ',,']) expect(laneOfLoadout(live, { id: 'set_nhay', t: 2, s: 1, m }), `m="${m}"`).toStrictEqual(noM('set_nhay', 2, 1));
    expect(laneOfLoadout(live, { id: 'set_nhay', t: 0, s: 1, m: 'loi1.1' })).toStrictEqual(noM('set_nhay', 0, 1));
    const side = talentTreeOf(live, 'mage')!.branches.find((b) => !b.laneId)!.nodes[0]!.id;
    expect(laneOfLoadout(live, { id: 'set_nhay', t: 3, s: 0, m: side })).toStrictEqual(noM('set_nhay', 3, 0));
  });
  it('m hợp lệ → host tự áp bằng dữ liệu của mình, khớp loadout bên gửi', () => {
    const f = flagsFor('mage', 'set_nhay', 3, 2, ['loi1.1']);
    const l = engineLoadoutOf(live, 'mage', f)!;
    expect(l.m).toBe('loi1.1,loi1.2,loi1.3'); // cờ tầng t1..t3 → cả chuỗi 3 nút (nhỏ + 2 lớn)
    expect(laneOfLoadout(live, { id: l.id, t: l.t, s: l.s, m: l.m })).toStrictEqual({ kind: l.kind, params: l.params });
    expect(laneOfLoadout(live, { id: l.id, t: l.t, s: l.s, m: `zzz,${l.m},zzz` })).toStrictEqual({ kind: l.kind, params: l.params }); // id lạ trong danh sách bị bỏ, id hợp lệ vẫn áp
    expect(laneOfLoadout(live, { id: l.id, t: l.t, s: l.s, m: l.m })).not.toStrictEqual(noM('set_nhay', 3, 2));
  });
});

describe('K-542 L-B · host kiểm thứ tự chuỗi `m`', () => {
  it('khách gửi loi1.2 (cần loi1.1) mà thiếu loi1.1 → bỏ; đủ chuỗi thì cộng', () => {
    const base = laneOfLoadout(live, { id: 'khien_day_len', t: 3, s: 0 })!.params;
    expect(laneOfLoadout(live, { id: 'khien_day_len', t: 3, s: 0, m: 'loi1.2' })!.params).toStrictEqual(base);
    expect(laneOfLoadout(live, { id: 'khien_day_len', t: 3, s: 0, m: 'loi1.1,loi1.2' })!.params.radius).toBeCloseTo(laneOfLoadout(live, { id: 'khien_day_len', t: 3, s: 0, m: 'loi1.1' })!.params.radius! + 1);
  });
});
