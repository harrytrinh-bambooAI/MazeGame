// S97-20 C7 · AC-097G-5-2, 7-5, 7-6, 9-4 (engTrust): tầng 4 vào cỗ máy khi t4Live bật; tắt thì host kẹp T3 kể cả khi khách khai t = 4.
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { talentFlag, talentTreeOf } from '@/domain/character/talents';
import { storyFlag } from '@/domain/story/story';
import { engineLoadoutOf, laneOfLoadout } from './lanes';

const make = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
const on = make(true);
const off = make(false);
const flagsFor = (c: ClassId, ids: string[]): Record<string, true> =>
  Object.fromEntries([...[10, 20, 30, 40].map((m) => storyFlag(`TL-${c}-${m}`)), ...ids.map((i) => talentFlag(c, i))].map((k) => [k, true as const]));

describe('T4 trong cỗ máy', () => {
  it('loadout mang tầng 4 khi bật, 3 khi tắt', () => {
    const ids = talentTreeOf(on, 'mage')!.branches.find((b) => b.laneId === 'phep_kich_phep')!.nodes.filter((n) => !n.auto && n.tier > 0).map((n) => n.id);
    const f = flagsFor('mage', [...ids, 'phep_kich_phep.t0']);
    const mine = engineLoadoutOf(on, 'mage', f)!;
    expect([mine.id, mine.t]).toEqual(['phep_kich_phep', 4]);
    expect(engineLoadoutOf(off, 'mage', f)!.t).toBe(3);
  });

  it('engTrust: khách khai t = 4, host tắt kẹp T3, host bật giữ T4 (AC-097G-9-4)', () => {
    const lane = on.engines.lanes.find((l) => l.id === 'phep_kich_phep')!;
    const claim = { id: 'phep_kich_phep', t: 4, s: 0 };
    expect(laneOfLoadout(on, claim)!.params).toEqual(lane.tiers[4]!.params);
    expect(laneOfLoadout(off, claim)!.params).toEqual(lane.tiers[3]!.params);
  });

  it.each(['assassin', 'alchemist'] as const)('%s (chưa có Lối cỗ máy): bật / tắt giống nhau (AC-097G-7-5 / 7-6)', (c) => {
    const f = flagsFor(c, talentTreeOf(on, c)!.branches.flatMap((b) => b.nodes.map((n) => n.id)));
    expect(engineLoadoutOf(on, c, f)).toEqual(engineLoadoutOf(off, c, f));
  });
});
