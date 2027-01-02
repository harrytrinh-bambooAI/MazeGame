// TC-103-HE-TANG4 (K-260101-444): tắt `t4Live` khi bé đã mở tầng 4 (T-1-8-1) và phòng chủ tắt, khách có tầng 4 (T-1-8-2, PD-692).
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { newCharacter } from '@/domain/character/character';
import { kitLoadoutIds, kitSlotFlag, talentSkillsOf } from '@/domain/character/classKit';
import { talentFlag, talentLaneTier, talentTreeOf } from '@/domain/character/talents';
import { storyFlag } from '@/domain/story/story';
import { buildSummary, enginesForParty, seatFromSummary } from '@/party/summary';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { idle } from '@/sim/engines/testkit';
import { parseAsciiLevel } from '@/sim/level';
import { World } from '@/sim/world';
import { ringModel } from '@/ui/talentModel';

const make = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
const on = make(true);
const off = make(false);
const T4 = 'tal_phep_kich_phep_t4';
const nodes = talentTreeOf(on, 'mage')!.branches.find((b) => b.laneId === 'phep_kich_phep')!.nodes.filter((n) => !n.auto && n.tier > 0).map((n) => n.id);
const flags = Object.fromEntries([...[10, 20, 30, 40].map((m) => storyFlag(`TL-mage-${m}`)), ...[...nodes, 'phep_kich_phep.t0'].map((i) => talentFlag('mage', i)), kitSlotFlag(1, T4)].map((k) => [k, true as const]));

describe('tầng 4 khi tắt công tắc', () => {
  it('TC-103T-1-8-1: tắt → tầng 4 khoá 🔒, bản lưu không mất gì; bật lại thì như cũ', () => {
    const save = { ...flags };
    const look = (c: typeof on) => ({
      tier: talentLaneTier(c, 'mage', 'phep_kich_phep', save),
      ring: ringModel(c, { classId: 'mage', level: 50, flags: save })!.t4?.state,
      has: talentSkillsOf(c, 'mage', save).some((s) => s.id === T4),
      slots: kitLoadoutIds(c, 'mage', 50, save),
    });
    const before = look(on);
    expect([before.tier, before.ring, before.has, before.slots[0]]).toEqual([4, 'owned', true, T4]);
    const locked = look(off);
    expect([locked.tier, locked.ring, locked.has]).toEqual([3, 'soon', false]);
    expect(locked.slots).not.toContain(T4);
    expect(locked.slots.filter(Boolean)).toHaveLength(3); // ô trống được bù, bé vẫn đủ 3 chiêu
    expect(save).toEqual(flags);
    expect(look(on)).toEqual(before);
  });

  it('TC-103T-1-8-2: chủ phòng tắt, khách khai tầng 4 → mọi bé tối đa T3, chơi không lỗi', () => {
    const kid = (c: typeof on) => {
      const rec = newCharacter(c, { name: 'A', classId: 'mage', gender: 'male' }, 'k', 1);
      return buildSummary(c, { ...rec, level: 50, flags: { ...rec.flags, ...flags } }, new Map());
    };
    const guest = kid(on);
    expect(guest.eng?.t).toBe(4);
    const sums = [kid(off), guest];
    const engines = enginesForParty(off, sums, [0, 1], { me: 0, members: [{ seat: 0 }, { seat: 1, f: ['eng'] }] as never })!;
    const t3 = laneOfLoadout(off, { ...guest.eng!, t: 3 });
    expect(t3!.params).toHaveProperty('threshold', 2); // số của tầng 3, không phải tầng 4
    expect(engines.lanes).toEqual([t3, t3]);
    expect(engines.armor).toBeUndefined();
    const w = new World(parseAsciiLevel('t', 'forest', 1, ['########', '#.P....#', '########']), off, { seed: 's', engines, party: sums.map(seatFromSummary) });
    idle(w, 120);
    expect(w.tick).toBe(120);
    // Cùng bản (khách cũng tắt): không gửi chiêu tầng 4 nào.
    expect(Object.values(kid(off).skills).map((s) => s?.id)).not.toContain(T4);
  });
});
