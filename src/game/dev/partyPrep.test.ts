import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from '@/sim/level';
import { World } from '@/sim/world';
import { gatherParty, hurtSeat } from './partyPrep';

const content = getContent();
const stats = (cls: 'guardian' | 'ranger' | 'mage') => baseStats(content.classes.get(cls)!, content.progression, 5);
const ROWS = ['#############', '#...........#', '#...........#', '#.....P.....#', '#...........#', '#...........#', '#############'];

function team() {
  return new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 's', party: [{ stats: stats('guardian') }, { stats: stats('ranger') }, { stats: stats('mage') }] });
}

// B16 (lan_party bước Giúp): trước bước Giúp, bạn khác đã bị thương nặng hơn bé bài test chọn (vd Bơ 19/126 ở màn light_maze)
// → Giúp không chỉ định người nhận chọn bạn thiếu máu NHẤT → hồi nhầm Bơ, máu Sữa trên host đứng yên rồi tụt.
describe('partyGather: bước Giúp xác định', () => {
  it('Giúp không chỉ định sau gather + hurt(Sữa) hồi đúng Sữa dù trước đó Bơ thấp máu hơn', () => {
    const w = team();
    w.heroes[0]!.hp = 19; // Bơ bị quái/bẫy đánh từ các bước trước
    w.heroes[2]!.hp = 30; // Kem (người cho) cũng thấp máu
    gatherParty(w);
    hurtSeat(w, 1, 0.6);
    const sua0 = w.heroes[1]!.hp;
    expect(w.applyHelp(w.heroes[2]!, undefined, 0.35)).toBe(true);
    expect(w.heroes[1]!.hp).toBeGreaterThan(sua0);
  });

  it('bước 2: Bơ giúp không chỉ định sau gather + hurt(Kem) hồi đúng Kem dù Sữa vừa được hồi chưa đầy', () => {
    const w = team();
    gatherParty(w);
    hurtSeat(w, 1, 0.6);
    w.applyHelp(w.heroes[2]!, undefined, 0.35);
    w.heroes[1]!.hp -= 8; // trúng thêm một đòn trước bước 2
    gatherParty(w);
    hurtSeat(w, 2, 0.6);
    const kem0 = w.heroes[2]!.hp;
    expect(w.applyHelp(w.heroes[0]!, undefined, 0.35)).toBe(true);
    expect(w.heroes[2]!.hp).toBeGreaterThan(kem0);
  });

  it('gather cho cả đội bất tử ngắn (như tài liệu hook: 3 s) để quái/bẫy không làm nhiễu bước Giúp', () => {
    const w = team();
    gatherParty(w);
    for (const h of w.heroes) expect(h.invulnerable(w.time + 2900)).toBe(true);
  });
});
