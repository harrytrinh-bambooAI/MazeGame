// US-091-7 (AC-7-4, 7-6, 7-7, 7-8, 7-9, 7-11, FC-7-10), US-091-8 (AC-8-1 phần cờ, 8-2 phần luật, 8-5), US-091-9 (AC-9-2..9-8), US-091-10 (AC-10-3, 10-4, 10-5, 10-7).
import { buildContent, RAW_CONTENT, type Content } from '@/content';
import { engineParamsAt, masteryAfterRun, masteryFlag, masteryFlagsToAdd, masteryStars } from './mastery';
import { storyFlag } from '../story/story';
import { talentBuyCheck, talentFlag, talentLaneOf, talentOwned, talentPendingRitual, talentQuestsFor, talentRespecFlags, talentRespecPlace, talentSpend, talentTreeOf, talentUnlockReady } from './talents';
import { legacyTalents } from '@/content/legacyTalents';

const on = buildContent({ ...RAW_CONTENT, talents: { ...(legacyTalents() as object), live: true, t4Live: true } });
const t4off = buildContent({ ...RAW_CONTENT, talents: { ...(legacyTalents() as object), live: true, t4Live: false } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(legacyTalents() as object), live: false } });
type F = Record<string, true>;
const L = 'khien_day_len';
const B = 'giao_xuyen_nay';
const done = (...lv: number[]): F => Object.fromEntries(lv.map((x) => [storyFlag(`TL-guardian-${x}`), true as const]));
const own = (...t: number[]): F => Object.fromEntries(t.map((x) => [talentFlag('guardian', `${L}.t${x}`), true as const]));
const ownB = (...t: number[]): F => Object.fromEntries(t.map((x) => [talentFlag('guardian', `${B}.t${x}`), true as const]));
const buy = (c: Content, id: string, level: number, flags: F) => talentBuyCheck(c, 'guardian', id, level, flags);

describe('talentBuyCheck / talentSpend', () => {
  it('cờ TALENT_LIVE tắt → từ chối mua', () => {
    expect(buy(off, `${L}.t1`, 40, done(10))).toEqual({ ok: false, reason: 'live' });
  });

  it('AC-091-7-4 · mỗi tầng cần tầng trước cùng Lối', () => {
    const f = done(10, 20, 30, 40);
    for (const t of [2, 3, 4]) expect(buy(on, `${L}.t${t}`, 40, f)).toEqual({ ok: false, reason: 'prev' });
    expect(buy(on, `${L}.t1`, 40, f).ok).toBe(true);
    expect(buy(on, `${L}.t3`, 40, { ...f, ...own(1) })).toEqual({ ok: false, reason: 'prev' });
  });

  it('AC-091-7-6 · cấp 9 hoặc chưa xong Thử Gan: từ chối, 🔒 (level) trước 📜 (quest)', () => {
    expect(buy(on, `${L}.t1`, 9, done(10))).toEqual({ ok: false, reason: 'level' });
    expect(buy(on, `${L}.t1`, 10, {})).toEqual({ ok: false, reason: 'quest' });
    expect(buy(on, `${L}.t1`, 9, {})).toEqual({ ok: false, reason: 'level' });
    expect(buy(on, `${L}.t1`, 10, done(10)).ok).toBe(true);
  });

  it('AC-091-7-7 · T4 mở sớm cấp 35 khi ⭐ = 4 + xong Thử Lòng', () => {
    const base: F = { ...own(1, 2, 3), ...done(10, 20, 30, 40) };
    const star = (n: number): F => ({ [masteryFlag('guardian', L, n)]: true });
    const noLoong: F = { ...own(1, 2, 3), ...done(10, 20, 30) };
    // (cấp, ⭐, xong Thử Lòng, mua được?) — T1..T3 giá 3 điểm nên còn 5 ≥ 3
    const table: [number, number, F, boolean][] = [
      [35, 4, base, true],
      [34, 4, base, false],
      [35, 3, base, false],
      [35, 4, noLoong, false],
      [40, 0, base, true],
    ];
    for (const [lv, st, f, ok] of table) expect(buy(on, `${L}.t4`, lv, { ...f, ...(st ? star(st) : {}) }).ok).toBe(ok);
  });

  it('AC-091-7-8 · mua cùng một nút hai lần bị từ chối, điểm không trừ thêm', () => {
    const f = { ...own(1), ...done(10) };
    expect(buy(on, `${L}.t1`, 10, f)).toEqual({ ok: false, reason: 'owned' });
    expect(talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', f), 10, f).left).toBe(7);
  });

  it('AC-091-7-11 · đã mua T1-T4 của một Lối: còn 2 điểm; Lối kia chỉ mua được T1, T2 (luật một Lối trọn, US-092-4)', () => {
    const f = { ...own(1, 2, 3, 4), ...done(10, 20, 30, 40) };
    const s = talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', f), 40, f);
    expect([s.spent, s.left]).toEqual([6, 2]);
    expect(s.nodes.filter((n) => n.id.startsWith(`${L}.t`) && n.state === 'open')).toEqual([]); // nút lớn T0-T4; nút nhỏ rẽ T2 (0.9.3) chưa có luật khoá ở domain (E2-1)
    const other = s.nodes.filter((n) => n.id.startsWith(`${B}.`));
    expect(other.filter((n) => n.state === 'open').map((n) => n.id)).toEqual([`${B}.t1`]);
    expect(other.find((n) => n.id === `${B}.t3`)?.state).toBe('prev');
  });

  it('AC-092-4-1 · Lối A trọn (6) rồi Lối B: T1 + T2 được (8), T3 từ chối (9 > 8)', () => {
    const f: F = { ...own(1, 2, 3, 4), ...done(10, 20, 30, 40) };
    const g = { ...f, ...ownB(1, 2) };
    expect(buy(on, `${B}.t1`, 40, f).ok).toBe(true);
    expect(buy(on, `${B}.t2`, 40, { ...f, ...ownB(1) }).ok).toBe(true);
    expect(talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', g), 40, g).left).toBe(0);
    expect(buy(on, `${B}.t3`, 40, g)).toEqual({ ok: false, reason: 'points' });
  });

  it('AC-092-4-2 · T1-T3 của cả hai Lối (6) rồi T4 của A hoặc B: từ chối (6 + 3 > 8)', () => {
    const f: F = { ...own(1, 2, 3), ...ownB(1, 2, 3), ...done(10, 20, 30, 40) };
    expect(buy(on, `${L}.t4`, 40, f)).toEqual({ ok: false, reason: 'points' });
    expect(buy(on, `${B}.t4`, 40, f)).toEqual({ ok: false, reason: 'points' });
  });

  it('AC-092-4-3 · t4Live tắt: T1-T3 cả hai Lối tiêu 6, còn 2, T4 khoá ở cả hai Lối', () => {
    const f: F = { ...own(1, 2, 3), ...ownB(1, 2, 3), ...done(10, 20, 30, 40) };
    const s = talentSpend(t4off, talentTreeOf(t4off, 'guardian')!, talentOwned(t4off, 'guardian', f), 40, f);
    expect([s.spent, s.left]).toEqual([6, 2]);
    for (const id of [`${L}.t4`, `${B}.t4`]) {
      expect(s.nodes.find((n) => n.id === id)?.state).toBe('level');
      expect(buy(t4off, id, 40, f)).toEqual({ ok: false, reason: 'level' });
    }
  });

  it('AC-092-4-4 · luật cổng Lối B giống Lối A (cấp 🔒 trước, rồi Thử Luyện 📜)', () => {
    for (const lane of [L, B]) {
      expect(buy(on, `${lane}.t1`, 9, done(10))).toEqual({ ok: false, reason: 'level' });
      expect(buy(on, `${lane}.t1`, 10, {})).toEqual({ ok: false, reason: 'quest' });
      expect(buy(on, `${lane}.t1`, 10, done(10)).ok).toBe(true);
    }
  });

  it('AC-092-4-5 · mua T1 Lối B khi chưa mua gì ở Lối A: được; T2 Lối B khi chưa T1 Lối B: từ chối (prev)', () => {
    expect(buy(on, `${B}.t1`, 10, done(10)).ok).toBe(true);
    expect(buy(on, `${B}.t2`, 20, done(10, 20))).toEqual({ ok: false, reason: 'prev' });
    expect(buy(on, `${B}.t2`, 20, { ...done(10, 20), ...ownB(1) }).ok).toBe(true);
  });

  it('AC-092-4-6 · save 0.9.1 (cờ một Lối): Lối cũ vẫn đang chọn, Lối 2 chưa mua, điểm giữ', () => {
    const f: F = { ...own(1, 2), ...done(10, 20) };
    expect(talentLaneOf(on, 'guardian', f)).toBe(L);
    const s = talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', f), 20, f);
    expect([s.spent, s.left]).toEqual([2, 6]);
    expect(s.nodes.filter((n) => n.id.startsWith(`${B}.`) && n.state === 'owned')).toEqual([]);
  });

  it('T0 không mua bằng talent.buy: Lối đang chọn đổi bằng talent.pick (US-092-5)', () => {
    expect(buy(on, `${B}.t0`, 40, {})).toEqual({ ok: false, reason: 'prev' });
    expect(buy(on, `${L}.t0`, 40, {})).toEqual({ ok: false, reason: 'owned' });
  });

  it('AC-091-7-9 · nút nhỏ của Lối (dữ liệu thử): giá 1; cần tầng trước; đã có hiệu lực (E2-2a) nên mua được', () => {
    const raw = structuredClone(legacyTalents()) as { live: boolean; trees: { classId: string; branches: { nodes: Record<string, unknown>[] }[] }[] };
    raw.live = true;
    const g = raw.trees.find((t) => t.classId === 'guardian')!.branches[0]!;
    // R2: mỗi Lối chỉ 1 nút nhỏ → nút thử loại trừ đối xứng với hai nút nhỏ có sẵn.
    const others = g.nodes.filter((n) => n['kind'] === 'minor');
    for (const o of others) o['excludes'] = [...((o['excludes'] as string[] | undefined) ?? []), `${L}.m1`];
    g.nodes.push({ id: `${L}.m1`, tier: 1, kind: 'minor', cost: 1, requires: [`${L}.t1`], gate: { level: 10 }, excludes: others.map((o) => o['id']) });
    const c = buildContent({ ...RAW_CONTENT, talents: raw });
    expect(buy(c, `${L}.m1`, 10, done(10))).toEqual({ ok: false, reason: 'prev' });
    expect(buy(c, `${L}.m1`, 10, { ...own(1), ...done(10) })).toEqual({ ok: true, node: expect.objectContaining({ id: `${L}.m1`, cost: 1 }) });
    expect(talentSpend(c, talentTreeOf(c, 'guardian')!, new Set([`${L}.t0`, `${L}.t1`, `${L}.m1`]), 10, done(10)).spent).toBe(2);
  });

  it('FC-091-7-10 · mọi tổ hợp mua hợp lệ của mỗi nghề tiêu ≤ 8', () => {
    for (const tree of on.talents.trees) {
      const nodes = tree.branches[0]!.nodes;
      for (let mask = 0; mask < 1 << nodes.length; mask++) {
        const set = new Set(nodes.filter((_, i) => mask & (1 << i)).map((n) => n.id));
        if (![...set].every((id) => nodes.find((n) => n.id === id)!.requires.every((r) => set.has(r)))) continue; // không đủ tầng trước
        if (set.has(nodes[0]!.id) !== true) set.add(nodes[0]!.id); // T0 luôn có
        expect(talentSpend(on, tree, set, 40, {}).spent).toBeLessThanOrEqual(on.talents.budget);
      }
    }
  });
});

describe('Lối đã chọn, tẩy, Thử Luyện', () => {
  it('AC-091-8-5 · chưa có cờ T0: Lối mặc định = Lối duy nhất, không ghi cờ', () => {
    const f: F = {};
    for (const [c, lane] of [['guardian', 'khien_day_len'], ['mage', 'set_nhay'], ['ranger', 'dau_chong']] as const) expect(talentLaneOf(on, c, f)).toBe(lane);
    expect(f).toEqual({});
  });

  it('AC-091-8-2 (luật) · tẩy xoá cờ nút giá ≥ 1, giữ T0 và mastery', () => {
    const f: F = { ...own(0, 1, 2), ...done(10), [masteryFlag('guardian', L, 2)]: true, [talentFlag('mage', 'set_nhay.t1')]: true };
    expect(talentRespecFlags(on, 'guardian', f).sort()).toEqual([talentFlag('guardian', `${L}.t1`), talentFlag('guardian', `${L}.t2`)]);
    expect(talentRespecPlace('village')).toBe(true);
    expect(talentRespecPlace('gen:forest:7|s=1')).toBe(false);
    expect(talentRespecPlace('boss:forest')).toBe(false);
  });

  it('AC-091-10-3 · Hộ vệ cấp 10 thấy Thử Gan, chưa thấy Thử Trí; cờ tắt không thấy nhiệm vụ nào', () => {
    expect(talentQuestsFor(on, 'guardian', 10, {}).map((x) => x.quest.id)).toEqual(['TL-guardian-10']);
    expect(talentQuestsFor(off, 'guardian', 40, {})).toEqual([]);
  });

  it('AC-091-10-4 / 10-5 · xong Thử Gan thì mở T1 + HUD nhắc; cấp 10 chưa làm là 📜, cấp 9 là 🔒', () => {
    const t = talentTreeOf(on, 'guardian')!;
    const st = (lv: number, f: F) => talentSpend(on, t, talentOwned(on, 'guardian', f), lv, f).nodes.find((n) => n.id === `${L}.t1`)!.state;
    expect(st(10, {})).toBe('quest');
    expect(st(9, {})).toBe('level');
    expect(talentUnlockReady(on, 'guardian', `${L}.t1`, 10, {})).toBe(false);
    expect(talentPendingRitual(on, 'guardian', 10, {})).toBe('Thử Gan · Hộ vệ');
    expect(talentPendingRitual(off, 'guardian', 10, {})).toBeNull();
    expect(talentUnlockReady(on, 'guardian', `${L}.t1`, 10, done(10))).toBe(true);
    expect(talentPendingRitual(on, 'guardian', 10, done(10))).toBeNull();
    expect(st(10, done(10))).toBe('open');
  });

  it('AC-091-10-7 · nhiệm vụ đã xong: tầng đã mở giữ nguyên, không mở lại', () => {
    const f = { ...own(1), ...done(10) };
    expect(talentQuestsFor(on, 'guardian', 10, f)[0]!.status).toBe('done');
    expect(talentOwned(on, 'guardian', f).has(`${L}.t1`)).toBe(true);
  });
});

describe('Độ Thuần Thục ⭐', () => {
  it('AC-091-9-2 · mỗi Lối có ⭐ riêng', () => {
    const f: F = { [masteryFlag('guardian', L, 2)]: true };
    expect(masteryStars(f, 'guardian', L)).toBe(2);
    expect(masteryStars(f, 'mage', 'set_nhay')).toBe(0);
  });

  it('AC-091-9-3 · đếm khổng lồ: tăng ≤ masteryCapPerRun, tổng ≤ 5', () => {
    const cap = on.engines.lanes.find((l) => l.id === L)!.mastery.capPerRun;
    expect(masteryAfterRun(on, L, 100_000, 0)).toBe(cap);
    expect(masteryAfterRun(on, L, 100_000, 4)).toBe(Math.min(5, 4 + cap));
    expect(masteryAfterRun(on, L, 100_000, 5)).toBe(5);
    expect(masteryAfterRun(on, L, 0, 3)).toBe(3);
  });

  it('AC-091-9-5 / 9-6 · đọc = mức lớn nhất; 2 → 3 ghi cờ mức 3, cờ thấp giữ', () => {
    const f: F = { [masteryFlag('ranger', 'dau_chong', 1)]: true, [masteryFlag('ranger', 'dau_chong', 2)]: true };
    expect(masteryFlagsToAdd(f, 'ranger', 'dau_chong', 3)).toEqual(['mastery:ranger:dau_chong:3']);
    const g = { ...f, 'mastery:ranger:dau_chong:3': true as const };
    expect(masteryStars(g, 'ranger', 'dau_chong')).toBe(3);
    expect(masteryFlagsToAdd(g, 'ranger', 'dau_chong', 2)).toEqual([]);
    expect(talentRespecFlags(on, 'ranger', g)).toEqual([]);
  });

  it('AC-091-9-7 · perStar tăng quy mô đúng dữ liệu; hệ số sát thương không đổi', () => {
    for (const l of on.engines.lanes) {
      for (let tier = 0; tier < 5; tier++) {
        const base: Record<string, number> = l.tiers[tier]!.params;
        for (let s = 0; s <= 5; s++) {
          const p = engineParamsAt(on, l.id, tier, s);
          for (const k of Object.keys(base)) expect(p[k]).toBeCloseTo(base[k]! + ((l.mastery.perStar as Record<string, number>)[k] ?? 0) * s, 9);
          expect(p.growMul ?? base.growMul).toBe(base.growMul);
          expect(p.burstMul ?? base.burstMul).toBe(base.burstMul);
        }
      }
    }
  });

  it('FC-091-9-8 · mastery không có phép giảm sao', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('./mastery.ts', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    expect(src).not.toMatch(/(stars?|current|best)\s*(-=|--)|Math\.min\(\s*current/);
    for (const c of [0, 1, 50, 1e6]) for (const cur of [0, 2, 5]) expect(masteryAfterRun(on, L, c, cur)).toBeGreaterThanOrEqual(cur);
  });
});

describe('khoá T4 riêng t4Live=false (B-K-251229-332, sửa PD-500)', () => {
  it('dữ liệu thật: TALENT_LIVE bật, t4Live tắt', () => {
    const t = legacyTalents() as { live: boolean; t4Live: boolean };
    expect([t.live, t.t4Live]).toEqual([true, false]);
  });

  it('không mua được T4 dù đủ cấp, đủ Thử Lòng, đủ T1-T3, đủ điểm; T1-T3 vẫn mua được', () => {
    const f: F = { ...own(1, 2, 3), ...done(10, 20, 30, 40) };
    expect(buy(t4off, `${L}.t4`, 40, f)).toEqual({ ok: false, reason: 'level' });
    expect(buy(on, `${L}.t4`, 40, f).ok).toBe(true);
    expect(buy(t4off, `${L}.t1`, 40, done(10)).ok).toBe(true);
    expect(buy(t4off, `${L}.t3`, 40, { ...own(1, 2), ...done(10, 20, 30) }).ok).toBe(true);
  });

  it('không mở sớm T4 ở cấp 35 dù ⭐ ≥ 4', () => {
    const f: F = { ...own(1, 2, 3), ...done(10, 20, 30, 40), [masteryFlag('guardian', L, 4)]: true };
    expect(buy(on, `${L}.t4`, 35, f).ok).toBe(true);
    expect(buy(t4off, `${L}.t4`, 35, f)).toEqual({ ok: false, reason: 'level' });
  });

  it('talentSpend: nút T4 ở trạng thái khoá (level), T4 đã có từ save cũ vẫn là owned', () => {
    const f: F = { ...own(1, 2, 3), ...done(10, 20, 30, 40) };
    const st = (c: Content, fl: F) => talentSpend(c, talentTreeOf(c, 'guardian')!, talentOwned(c, 'guardian', fl), 40, fl).nodes.find((n) => n.id === `${L}.t4`)!.state;
    expect(st(t4off, f)).toBe('level');
    expect(st(t4off, { ...f, ...own(4) })).toBe('owned');
  });
});
