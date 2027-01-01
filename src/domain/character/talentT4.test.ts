// S97-20 C7 · AC-097G-5-2, 5-4, 5-7, 7-5, 7-6, 7-8, 9-4 (TECH-GIAP-T4-097 §10.2, PD-674 / 680 / 682): T4 tự mở khi Lối đạt T3 theo nút VÀ xong TL-<nghề>-40; t4Live tắt kẹp T3.
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { storyFlag } from '../story/story';
import { talentSkillsOf } from './classKit';
import { talentFlag, talentLaneTier, talentSpend, talentOwned, talentTreeOf } from './talents';

const make = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
const on = make(true);
const off = make(false);
type F = Record<string, true>;
const tl = (c: ClassId, ...marks: number[]): F => Object.fromEntries(marks.map((m) => [storyFlag(`TL-${c}-${m}`), true as const]));
const own = (c: ClassId, ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag(c, i), true as const]));
const laneNodes = (c: ClassId, laneId: string) => talentTreeOf(on, c)!.branches.find((b) => b.laneId === laneId)!.nodes.filter((n) => !n.auto && n.tier > 0).map((n) => n.id);
const LANES = (['guardian', 'mage', 'ranger'] as const).flatMap((c) => talentTreeOf(on, c)!.branches.filter((b) => b.laneId).map((b) => [c, b.laneId!] as const));
const t4Ids = (c: ClassId, f: F, content = on) => talentSkillsOf(content, c, f).map((s) => s.id).filter((i) => i.endsWith('_t4'));

describe('T4 tự mở (t4Live bật / tắt)', () => {
  it('có đúng 6 Lối', () => expect(LANES).toHaveLength(6));

  it.each(LANES)('%s · %s: T3 theo nút + TL-40 → T4, chiêu lớn vào kho; tắt → T3, không chiêu', (c, lane) => {
    const f = { ...tl(c, 10, 20, 30, 40), ...own(c, laneNodes(c, lane)) };
    expect(talentLaneTier(on, c, lane, f)).toBe(4);
    expect(t4Ids(c, f)).toEqual([`tal_${lane}_t4`]);
    expect(talentLaneTier(off, c, lane, f)).toBe(3);
    expect(t4Ids(c, f, off)).toEqual([]);
  });

  it.each(LANES)('%s · %s: ca âm (thiếu nút T3 / thiếu TL-40 / cờ T4 cũ không TL-40) không lên T4', (c, lane) => {
    const nodes = laneNodes(c, lane);
    const all = own(c, nodes);
    const few = { ...tl(c, 10, 20, 30, 40), ...own(c, nodes.slice(0, 1)) };
    // 1 nút giá ≥ 2 cũng đạt T3 theo nút (luật sẵn có); nút đầu giá 1 thì trần T2.
    const first = talentTreeOf(on, c)!.branches.flatMap((b) => b.nodes).find((n) => n.id === nodes[0])!;
    expect(talentLaneTier(on, c, lane, few)).toBe(first.cost >= 2 ? 4 : 2);
    expect(talentLaneTier(on, c, lane, { ...tl(c, 10, 20, 30), ...all })).toBe(3);
    expect(talentLaneTier(on, c, lane, { ...tl(c, 10, 20, 30), ...all, ...own(c, [`${lane}.t4`]) })).toBe(3);
    expect(t4Ids(c, { ...tl(c, 10, 20, 30), ...all, ...own(c, [`${lane}.t4`]) })).toEqual([]);
    expect(talentLaneTier(on, c, lane, { ...tl(c, 10, 40), ...all })).toBeLessThan(4);
  });

  it('T4 không tốn điểm: nút T4 giá 0, điểm đã tiêu không đổi giữa tắt / bật', () => {
    const f = { ...tl('guardian', 10, 20, 30, 40), ...own('guardian', laneNodes('guardian', 'khien_day_len')) };
    const tree = talentTreeOf(on, 'guardian')!;
    const spend = (content: typeof on) => talentSpend(content, tree, talentOwned(content, 'guardian', f), 40, f);
    expect(spend(on).spent).toBe(spend(off).spent);
    expect(spend(on).left).toBe(spend(off).left);
    expect(spend(on).nodes.find((n) => n.id === 'khien_day_len.t4')).toMatchObject({ cost: 0, state: 'prev' });
  });

  it.each(['assassin', 'alchemist'] as const)('%s (chưa có Lối cỗ máy): bật / tắt giống nhau (AC-097G-7-5 / 7-6)', (c) => {
    const tree = talentTreeOf(on, c)!;
    const f = { ...tl(c, 10, 20, 30, 40), ...own(c, tree.branches.flatMap((b) => b.nodes.map((n) => n.id))) };
    expect(tree.branches.flatMap((b) => b.nodes).filter((n) => n.tier === 4)).toEqual([]);
    expect(talentSkillsOf(on, c, f)).toEqual(talentSkillsOf(off, c, f));
  });
});
