// E1-6 · save 0.9.2: cờ `tal:<nghề>:<nút>` của 30 nút cũ vẫn hợp lệ trên cây 20 nút, điểm đã tiêu không đổi, không hoàn điểm (AC-E1-6-2 / §6.3; `earned` thuộc E2-1).
import { describe, expect, it } from 'vitest';
import { talentFlag, talentOwned, talentSpend, talentTreeOf } from './talents';
import { legacyContent, legacyTalents } from '@/content/legacyTalents';

const content = legacyContent();

describe('E1-6 · save cũ trên cây mới', () => {
  it('Lối trọn T1-T3 của save 0.9.2: spent 3, left 5, nút đã mua còn đủ; nút mới chưa ai có', () => {
    const flags = Object.fromEntries([1, 2, 3].map((i) => [talentFlag('guardian', `khien_day_len.t${i}`), true as const]));
    const owned = talentOwned(content, 'guardian', flags);
    expect([...owned].sort()).toEqual(['khien_day_len.t0', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.t3']);
    const s = talentSpend(content, talentTreeOf(content, 'guardian')!, owned, 30, flags);
    expect([s.spent, s.left]).toEqual([3, 5]);
  });
  it('khoá cờ vẫn là tal:<nghề>:<nút> (B2: cờ nằm trong CharacterRecord.flags từng bé, không đổi khoá ở E1-6)', () => {
    expect(talentFlag('mage', 'set_nhay.t1')).toBe('tal:mage:set_nhay.t1');
  });
});

// E2-1 · S1 (chặn mua sai khi live) + earned.
import { buildContent, RAW_CONTENT, type Content } from '@/content';
import { talentBuyCheck, talentEarned, talentRespecFlags } from './talents';
import { storyFlag } from '../story/story';
import { talentBuy } from '../commands/talentCommands';

type F = Record<string, true>;
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const raw = legacyTalents() as { trees: { classId: string; branches: { nodes: { id: string; kind?: string; excludes?: string[] }[] }[] }[] };
const withTalents = (patch: object, mut?: (t: typeof raw) => void): Content => {
  const t = structuredClone(legacyTalents()) as typeof raw;
  mut?.(t);
  return buildContent({ ...RAW_CONTENT, talents: { ...t, live: true, ...patch } });
};
const live = withTalents({});
// Nút loại trừ coi như nút lớn để thử riêng luật `excludes`.
const asMajor = withTalents({}, (t) => t.trees.forEach((tr) => tr.branches.forEach((b) => b.nodes.forEach((n) => { if (n.excludes) n.kind = 'major'; }))));
const allDone = (c: string): F => Object.fromEntries([10, 20, 30, 40].map((m) => [storyFlag(`TL-${c}-${m}`), true as const]));
const pairs = CLASSES.flatMap((c) => raw.trees.find((t) => t.classId === c)!.branches.flatMap((b) => b.nodes.filter((n) => n.excludes && n.id < n.excludes[0]!).map((n) => ({ c, a: n.id, b: n.excludes![0]! }))));
const own = (c: string, ...ids: string[]): F => Object.fromEntries(ids.map((i) => [`tal:${c}:${i}`, true as const]));

describe('E2-1 · S1 · lock theo excludes', () => {
  it('có đủ cặp loại trừ của 3 nghề (6 cặp Lối + 3 cặp nhánh phụ)', () => expect(pairs.length).toBe(9));
  it.each(pairs)('$c: $a ⟂ $b — chưa có nút kia thì mua được, có rồi thì lock (hai chiều)', ({ c, a, b }) => {
    const base = { ...allDone(c), ...own(c, ...(a.includes('.m2') ? [a.replace('.m2a', '.t1'), a.replace('.m2a', '.t2')] : [])) };
    // Cặp nhánh phụ (a không có `.m2`) thử riêng ở talentsAux.test; cặp Lối thì mua được khi chưa có nút kia.
    if (a.includes('.m2')) expect(talentBuyCheck(asMajor, c, a, 40, base)).toEqual({ ok: true, node: expect.objectContaining({ id: a }) });
    expect(talentBuyCheck(asMajor, c, b, 40, { ...base, ...own(c, a) })).toEqual({ ok: false, reason: 'lock' });
    expect(talentBuyCheck(asMajor, c, a, 40, { ...base, ...own(c, b) })).toEqual({ ok: false, reason: 'lock' });
  });
  it('lock đứng trước requires: thiếu tầng trước mà nút kia đã có vẫn báo lock', () => {
    expect(talentBuyCheck(asMajor, 'guardian', 'khien_day_len.m2a', 40, { ...allDone('guardian'), ...own('guardian', 'khien_day_len.m2b') })).toEqual({ ok: false, reason: 'lock' });
  });
  it('Tẩy điểm gỡ khoá: cờ nút loại trừ bị xoá → mua lại được', () => {
    const f = { ...allDone('guardian'), ...own('guardian', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.m2b') };
    const removed = talentRespecFlags(asMajor, 'guardian', f);
    expect(removed).toContain('tal:guardian:khien_day_len.m2b');
    const after = Object.fromEntries(Object.entries(f).filter(([k]) => !removed.includes(k))) as F;
    expect(talentBuyCheck(asMajor, 'guardian', 'khien_day_len.m2a', 40, after)).toEqual({ ok: false, reason: 'prev' });
    expect(talentBuyCheck(asMajor, 'guardian', 'khien_day_len.m2a', 40, { ...after, ...own('guardian', 'khien_day_len.t1', 'khien_day_len.t2') }).ok).toBe(true);
  });
});

describe('E2-1 · S1 · nhánh phụ (có hiệu lực từ E2-2a; nút nhỏ của Lối từ E2-2a trước đó)', () => {
  const nodes = CLASSES.flatMap((c) => raw.trees.find((t) => t.classId === c)!.branches.flatMap((b, i) => b.nodes.filter(() => !(live.talents.trees.find((t) => t.classId === c)!.branches[i]!.laneId)).map((n) => ({ c, id: n.id }))));
  it('có nút nhánh phụ để kiểm', () => expect(nodes.length).toBe(18));
  it.each(pairs.filter((p) => p.a.includes('.m2')))('E2-2a · $c · $a mua được khi đủ cấp, Thử Luyện, T1–T2 (nút nhỏ của Lối)', ({ c, a }) => {
    const base = { ...allDone(c), ...own(c, a.replace('.m2a', '.t1'), a.replace('.m2a', '.t2')) };
    expect(talentBuyCheck(live, c, a, 40, base)).toEqual({ ok: true, node: expect.objectContaining({ id: a, kind: 'minor' }) });
    expect(talentBuyCheck(live, c, a, 40, { ...base, ...own(c, a.replace('.m2a', '.m2b')) })).toEqual({ ok: false, reason: 'lock' });
  });
  it.each(nodes)('E2-2a · $c · $id (nhánh phụ) mua được khi đủ điều kiện: nút lớn ngay, nút nhỏ cần nút lớn trước', ({ c, id }) => {
    const isMinor = /\.b[12]$/.test(id);
    if (isMinor) expect(talentBuyCheck(live, c, id, 40, allDone(c))).toEqual({ ok: false, reason: 'prev' });
    const prereq = own(c, ...(isMinor ? [id.replace(/\.b[12]$/, '.a')] : []));
    expect(talentBuyCheck(live, c, id, 40, { ...allDone(c), ...prereq }).ok).toBe(true);
  });
  it('lệnh talent.buy trả LOCKED "Đã chọn nút kia." và không ghi cờ', () => {
    const view = { character: { classId: 'guardian', level: 40, flags: { ...allDone('guardian'), ...own('guardian', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.m2b') } } } as never;
    const r = talentBuy(view, { type: 'talent.buy', nodeId: 'khien_day_len.m2a' } as never, { content: live } as never) as { ok: boolean };
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).toContain('Đã chọn nút kia.');
  });
  it('mua 30 nút cũ y như 0.9.2 (không đổi)', () => {
    expect(talentBuyCheck(live, 'guardian', 'khien_day_len.t1', 10, allDone('guardian')).ok).toBe(true);
  });
});

describe('E2-1 · earned', () => {
  const g = (...m: number[]): F => Object.fromEntries(m.map((x) => [storyFlag(`TL-guardian-${x}`), true as const]));
  const tree = (c: Content) => c.talents.trees.find((t) => t.classId === 'guardian')!;
  const left = (c: Content, f: F) => talentSpend(c, tree(c), talentOwned(c, 'guardian', f), 40, f).left;
  const on = withTalents({ earnLive: true });
  it('talentEarned theo lịch +2 / +3 / +3 / +4 (H-49); theo nghề (nghề khác không tính)', () => {
    expect(talentEarned(live, 'guardian', {})).toBe(0);
    expect(talentEarned(live, 'guardian', g(10, 30))).toBe(5);
    expect(talentEarned(live, 'guardian', allDone('guardian'))).toBe(12);
    expect(talentEarned(live, 'guardian', g(40))).toBe(4);
    expect(talentEarned(live, 'guardian', { ...g(10), 'talrefund:guardian:khien_day_len': true })).toBe(3);
    expect(talentEarned(live, 'mage', g(10, 20))).toBe(0);
  });
  it('trần 12 (AC-E2-5-5): save cũ hoàn 2 điểm ở cấp 40 → 12 (không 14); ở cấp 10 → 2 + 2 = 4', () => {
    const r = { 'talrefund:guardian:khien_day_len': true as const, 'talrefund:guardian:giao_xuyen_nay': true as const };
    expect(talentEarned(live, 'guardian', { ...allDone('guardian'), ...r })).toBe(12);
    expect(talentEarned(live, 'guardian', { ...g(10), ...r })).toBe(4);
    expect(left(on, { ...allDone('guardian'), ...r })).toBe(12);
  });
  it('earnLive tắt (mặc định): ngân sách 8 như nay, mốc không đổi điểm', () => {
    expect(live.talents.earnLive).toBe(false);
    expect(left(live, {})).toBe(8);
    expect(left(live, g(10, 20))).toBe(8);
  });
  it('earnLive bật: left = earned − spent', () => {
    expect(left(on, {})).toBe(0);
    expect(left(on, g(10))).toBe(2);
    expect(left(on, { ...g(10, 20), ...own('guardian', 'khien_day_len.t1') })).toBe(4);
  });
  it('max(earned, spent): save 0.9.2 đã tiêu 3 điểm, chưa có mốc nào → giữ spent, left 0, không âm', () => {
    const f = own('guardian', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.t3');
    expect(left(on, f)).toBe(0);
    expect(talentSpend(on, tree(on), talentOwned(on, 'guardian', f), 40, f).spent).toBe(3);
    expect(talentOwned(on, 'guardian', f).has('khien_day_len.t3')).toBe(true);
  });
  it('mua: còn điểm thì mua được; hết earned thì points (save sửa tay đã tiêu 2 mà mới 1 mốc)', () => {
    const spent2 = own('guardian', 'khien_day_len.t1', 'khien_day_len.t2');
    expect(talentBuyCheck(on, 'guardian', 'giao_xuyen_nay.t1', 20, { ...g(10, 20), ...spent2 }).ok).toBe(true); // earned 5, spent 2
    expect(talentBuyCheck(on, 'guardian', 'giao_xuyen_nay.t1', 20, { ...g(10), ...spent2 })).toEqual({ ok: false, reason: 'points' }); // max(2, 2) − 2 = 0
  });
  it('Tẩy không đụng earned: cờ story giữ, điểm hoàn về earned', () => {
    const f = { ...g(10, 20), ...own('guardian', 'khien_day_len.t1', 'khien_day_len.t2') };
    const removed = talentRespecFlags(on, 'guardian', f);
    const after = Object.fromEntries(Object.entries(f).filter(([k]) => !removed.includes(k))) as F;
    expect(left(on, after)).toBe(5);
  });
  it('cờ tal: theo (bé, nghề): chỉ nghề đó đọc', () => {
    expect(talentOwned(on, 'mage', own('guardian', 'khien_day_len.t1')).has('khien_day_len.t1')).toBe(false);
  });
});
