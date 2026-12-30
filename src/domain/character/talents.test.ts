// US-091-7 (AC-7-4, 7-6, 7-7, 7-8, 7-9, 7-11, FC-7-10), US-091-8 (AC-8-1 phần cờ, 8-2 phần luật, 8-5), US-091-9 (AC-9-2..9-8), US-091-10 (AC-10-3, 10-4, 10-5, 10-7).
import { buildContent, RAW_CONTENT, type Content } from '@/content';
import { engineParamsAt, masteryAfterRun, masteryFlag, masteryFlagsToAdd, masteryStars } from './mastery';
import { storyFlag } from '../story/story';
import { talentBuyCheck, talentFlag, talentLaneOf, talentOwned, talentPendingRitual, talentQuestsFor, talentRespecFlags, talentRespecPlace, talentSpend, talentTreeOf, talentUnlockReady } from './talents';

const on = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const t4off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: false } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
type F = Record<string, true>;
const L = 'khien_day_len';
const done = (...lv: number[]): F => Object.fromEntries(lv.map((x) => [storyFlag(`TL-guardian-${x}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((x) => [talentFlag('guardian', x), true as const]));
const buy = (c: Content, id: string, level: number, flags: F) => talentBuyCheck(c, 'guardian', id, level, flags);

describe('talentBuyCheck / talentSpend', () => {
  it('cờ TALENT_LIVE tắt → từ chối mua', () => {
    expect(buy(off, `${L}.t1`, 40, done(10))).toEqual({ ok: false, reason: 'live' });
  });

  it('AC-091-7-4 · mỗi nút của chuỗi cần nút trước cùng nhánh', () => {
    const f = done(10, 20, 30, 40);
    for (const id of ['loi1.2', 'loi2.2', 'vk1.2', 'vk2.2', 'ht1.2', 'ht2.2']) expect(buy(on, id, 40, f)).toEqual({ ok: false, reason: 'prev' });
    expect(buy(on, 'loi1.1', 40, f).ok).toBe(true);
    expect(buy(on, 'loi1.2', 40, { ...f, ...own('loi1.1') }).ok).toBe(true);
  });

  it('AC-091-7-6 · cấp 9 hoặc chưa xong Thử Gan: từ chối, 🔒 (level) trước 📜 (quest)', () => {
    expect(buy(on, 'loi1.1', 9, done(10))).toEqual({ ok: false, reason: 'level' });
    expect(buy(on, 'loi1.1', 10, {})).toEqual({ ok: false, reason: 'quest' });
    expect(buy(on, 'loi1.1', 9, {})).toEqual({ ok: false, reason: 'level' });
    expect(buy(on, 'loi1.1', 10, done(10)).ok).toBe(true);
  });

  it('AC-091-7-8 · mua cùng một nút hai lần bị từ chối, điểm không trừ thêm', () => {
    const f = { ...own('loi1.1'), ...done(10) };
    expect(buy(on, 'loi1.1', 10, f)).toEqual({ ok: false, reason: 'owned' });
    expect(talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', f), 10, f).left).toBe(1); // 2 điểm − 1 nút giá 1
  });

  it('AC-091-7-11 · đã mua cả chuỗi một Lối (giá 1 + 3 = 4): còn 8 điểm; Lối kia mua được nút đầu, nút sau cần nút đầu', () => {
    const f = { ...own('loi1.1', 'loi1.2'), ...done(10, 20, 30, 40) };
    const s = talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', f), 40, f);
    expect([s.spent, s.left]).toEqual([4, 8]);
    expect(s.nodes.filter((n) => n.id.startsWith('loi1.') && n.state === 'open')).toEqual([]);
    expect(s.nodes.find((n) => n.id === 'loi2.1')?.state).toBe('open');
    expect(s.nodes.find((n) => n.id === 'loi2.2')?.state).toBe('prev');
  });

  it('AC-092-4-1 · hai Lối đều mua được khi đủ điểm (mở hết = 4 + 2 = 6 ≤ 12)', () => {
    const f: F = { ...own('loi1.1', 'loi1.2'), ...done(10, 20, 30, 40) };
    const g = { ...f, ...own('loi2.1', 'loi2.2') };
    expect(buy(on, 'loi2.1', 40, f).ok).toBe(true);
    expect(buy(on, 'loi2.2', 40, { ...f, ...own('loi2.1') }).ok).toBe(true);
    expect(talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', g), 40, g).left).toBe(6);
  });

  it('AC-092-4-2 · hết điểm: tiêu đủ 12 rồi mua thêm bị từ chối (points)', () => {
    const f: F = { ...own('loi1.1', 'loi1.2', 'loi2.1', 'loi2.2', 'vk1.1', 'ht1.1', 'ht2.1', 'ht2.2'), ...done(10, 20, 30, 40) };
    expect(buy(on, 'he1.f0', 40, f)).toEqual({ ok: false, reason: 'points' });
  });

  it('AC-092-4-3 · t4Live tắt: nút T4 của hai Lối khoá (tự mở, không mua được)', () => {
    const f: F = { ...own('loi1.1', 'loi2.1'), ...done(10, 20, 30, 40) };
    for (const id of ['khien_day_len.t4', 'giao_xuyen_nay.t4']) expect(buy(t4off, id, 40, f).ok).toBe(false);
  });

  it('AC-092-4-4 · luật cổng Lối B giống Lối A (cấp 🔒 trước, rồi Thử Luyện 📜)', () => {
    for (const id of ['loi1.1', 'loi2.1']) {
      expect(buy(on, id, 9, done(10))).toEqual({ ok: false, reason: 'level' });
      expect(buy(on, id, 10, {})).toEqual({ ok: false, reason: 'quest' });
      expect(buy(on, id, 10, done(10)).ok).toBe(true);
    }
  });

  it('AC-092-4-5 · mua nút đầu Lối B khi chưa mua gì ở Lối A: được; nút sau khi chưa nút đầu: từ chối (prev)', () => {
    expect(buy(on, 'loi2.1', 10, done(10)).ok).toBe(true);
    expect(buy(on, 'loi2.2', 20, done(10, 20))).toEqual({ ok: false, reason: 'prev' });
    expect(buy(on, 'loi2.2', 20, { ...done(10, 20), ...own('loi2.1') }).ok).toBe(true);
  });

  it('AC-092-4-6 · save 0.9.1 (cờ một Lối): Lối cũ vẫn đang chọn, Lối 2 chưa mua, điểm giữ', () => {
    const f: F = { ...own(`${L}.t1`, `${L}.t2`), ...done(10, 20) };
    expect(talentLaneOf(on, 'guardian', f)).toBe(L);
    const s = talentSpend(on, talentTreeOf(on, 'guardian')!, talentOwned(on, 'guardian', f), 20, f);
    expect([s.spent, s.left]).toEqual([4, 1]); // loi1.1 (1) + loi1.2 (3); earned 5
    expect(s.nodes.filter((n) => n.id.startsWith('loi2.') && n.state === 'owned')).toEqual([]);
  });

  it('T0 không mua bằng talent.buy: Lối đang chọn đổi bằng talent.pick (US-092-5)', () => {
    expect(buy(on, 'giao_xuyen_nay.t0', 40, {})).toEqual({ ok: false, reason: 'prev' });
    expect(buy(on, `${L}.t0`, 40, {})).toEqual({ ok: false, reason: 'owned' });
  });

  it('FC-091-7-10 · mọi tổ hợp mua hợp lệ của mỗi nghề tiêu ≤ 12 (điểm kiếm tối đa)', () => {
    for (const tree of on.talents.trees) {
      const nodes = tree.branches.flatMap((b) => b.nodes).filter((n) => !n.auto && n.tier > 0);
      // Mua nút theo thứ tự ngẫu nhiên có hạt giống cố định, chỉ khi buyCheck cho phép: tổng tiêu không vượt max(earned, spent) = 12.
      let f: F = done(10, 20, 30, 40);
      for (let pass = 0; pass < 3; pass++)
        for (const n of nodes) {
          const r = talentBuyCheck(on, tree.classId, n.id, 40, f);
          if (r.ok) f = { ...f, ...Object.fromEntries([[talentFlag(tree.classId, n.id), true as const]]) };
        }
      const s = talentSpend(on, tree, talentOwned(on, tree.classId, f), 40, f);
      expect(s.spent, tree.classId).toBeLessThanOrEqual(12);
      expect(s.left, tree.classId).toBeGreaterThanOrEqual(0);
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
    const f: F = { ...own(`${L}.t0`, 'loi1.1', 'loi1.2'), ...done(10), [masteryFlag('guardian', L, 2)]: true, [talentFlag('mage', 'set_nhay.t1')]: true };
    expect(talentRespecFlags(on, 'guardian', f).sort()).toEqual([talentFlag('guardian', 'loi1.1'), talentFlag('guardian', 'loi1.2')]);
    expect(talentRespecPlace('village')).toBe(true);
    expect(talentRespecPlace('gen:forest:7|s=1')).toBe(false);
    expect(talentRespecPlace('boss:forest')).toBe(false);
  });

  it('AC-091-10-3 · Hộ vệ cấp 10 thấy Thử Gan, chưa thấy Thử Trí; cờ tắt không thấy nhiệm vụ nào', () => {
    expect(talentQuestsFor(on, 'guardian', 10, {}).map((x) => x.quest.id)).toEqual(['TL-guardian-10']);
    expect(talentQuestsFor(off, 'guardian', 40, {})).toEqual([]);
  });

  it('AC-091-10-4 / 10-5 · xong Thử Gan thì mở nút đầu + HUD nhắc; cấp 10 chưa làm là 📜, cấp 9 là 🔒', () => {
    const t = talentTreeOf(on, 'guardian')!;
    const st = (lv: number, f: F) => talentSpend(on, t, talentOwned(on, 'guardian', f), lv, f).nodes.find((n) => n.id === 'loi1.1')!.state;
    expect(st(10, {})).toBe('quest');
    expect(st(9, {})).toBe('level');
    expect(talentUnlockReady(on, 'guardian', 'loi1.1', 10, {})).toBe(false);
    expect(talentPendingRitual(on, 'guardian', 10, {})).toBe('Thử Gan · Hộ vệ');
    expect(talentPendingRitual(off, 'guardian', 10, {})).toBeNull();
    expect(talentUnlockReady(on, 'guardian', 'loi1.1', 10, done(10))).toBe(true);
    expect(talentPendingRitual(on, 'guardian', 10, done(10))).toBeNull();
    expect(st(10, done(10))).toBe('open');
  });

  it('AC-091-10-7 · nhiệm vụ đã xong: tầng đã mở giữ nguyên, không mở lại', () => {
    const f = { ...own('loi1.1'), ...done(10) };
    expect(talentQuestsFor(on, 'guardian', 10, f)[0]!.status).toBe('done');
    expect(talentOwned(on, 'guardian', f).has('loi1.1')).toBe(true);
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
    const t = RAW_CONTENT.talents as { live: boolean; t4Live: boolean };
    expect([t.live, t.t4Live]).toEqual([true, false]);
  });

  it('nút T4 tự mở không mua được ở cả hai trạng thái t4Live; nút mua thường vẫn mua được', () => {
    const f: F = { ...own('loi1.1', 'loi1.2'), ...done(10, 20, 30, 40) };
    expect(buy(t4off, `${L}.t4`, 40, f).ok).toBe(false);
    expect(buy(on, `${L}.t4`, 40, f).ok).toBe(false);
    expect(buy(t4off, 'loi1.1', 40, done(10)).ok).toBe(true);
  });

  it('talentSpend: nút T4 tự mở ở trạng thái prev (không mua được), T4 đã có từ save cũ vẫn là owned', () => {
    const f: F = { ...own(`${L}.t1`, `${L}.t2`, `${L}.t3`), ...done(10, 20, 30, 40) };
    const st = (c: Content, fl: F) => talentSpend(c, talentTreeOf(c, 'guardian')!, talentOwned(c, 'guardian', fl), 40, fl).nodes.find((n) => n.id === `${L}.t4`)!.state;
    expect(st(t4off, f)).toBe('prev');
    expect(st(t4off, { ...f, ...own(`${L}.t4`) })).toBe('owned');
  });
});
