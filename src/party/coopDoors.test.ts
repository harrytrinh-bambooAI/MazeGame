// TECH-103 3.2 (N1) · Một bảng cờ cho mọi cửa vào ván. Bốn nhiệm vụ mới chưa có dữ liệu: `qmine`/`qswamp` ở đây là dữ liệu của bài.
import { describe, expect, it } from 'vitest';
import { getContent, buildContent, RAW_CONTENT } from '@/content';
import { canJoinMatch, initialRoom, joinCount, matchNeed, pickNeed, type Member, type RoomView } from '@/net/room';
import { peerCodes } from './modes';
import { buildNextStart } from './nextRound';
import { SeatSummary } from '@/net/protocol';
import { referenceHeroStats } from '@/domain/testing/heroes';

const QUESTS = [
  { id: 'coop_forest', region: 'forest', peer: 'coop' },
  { id: 'coop_mine', region: 'mine', peer: 'qmine' },
  { id: 'coop_swamp', region: 'swamp', peer: 'qswamp' },
];
const sum = SeatSummary.parse({ stats: referenceHeroStats(getContent(), 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const m = (seat: number, f: string[]): Member => ({ seat, hero: { cls: 'guardian', g: 'm', lv: 5 }, ready: false, away: false, sum, f });
const ALL = ['coop', 'qmine', 'qswamp'];
const room = (members: Member[], region = 'mine', over: Partial<RoomView> = {}): RoomView => ({ ...initialRoom(), phase: 'lobby', me: 0, host: 0, max: 3, members, picks: { 0: { r: region, m: 'f', md: 'coop' } }, quests: QUESTS, own: ALL, ...over });
const start = (level: string) => ({ level, lv: 5, seed: 's', seats: [] });

describe('bảng cờ', () => {
  it('«màn này cần cờ gì» và «lựa chọn này cần cờ gì» cho cùng đáp án', () => {
    for (const q of QUESTS) {
      expect(matchNeed(room([], q.region), start(`gen:${q.region}:ab|s=${q.id}`))).toBe(q.peer);
      expect(matchNeed(room([]), start(`boss:${q.region}|s=${q.id}|d=hard`))).toBe(q.peer);
      expect(pickNeed(room([], q.region))).toBe(q.peer);
    }
    expect(matchNeed(room([]), start('gen:forest:ab'))).toBeNull();
    expect(matchNeed(room([]), start('gen:forest:ab|s=mq_1'))).toBeNull();
    expect(matchNeed(room([]), start('hold:lamp:forest:ab'))).toBe('lamp');
  });

  it('thiếu một nhiệm vụ trong bản dựng: chỉ vùng đó bị chặn (TC-103N-3-7-2)', () => {
    const v = room([m(0, ALL), m(1, ['coop', 'qmine'])]);
    const can = (q: string) => canJoinMatch({ ...v, startInfo: start(`gen:x:y|s=${q}`) }, 1);
    expect([can('coop_forest'), can('coop_mine'), can('coop_swamp'), can('coop_castle')]).toEqual([true, true, false, false]);
  });

  it('▶ / 🔁: bạn thiếu cờ đứng ngoài; còn một bé đủ cờ thì «chưa được»; máy mình `?coop=0` không dựng được', () => {
    const level = 'gen:mine:ab|s=coop_mine';
    const three = room([m(0, []), m(1, ALL), m(2, ['coop'])]);
    expect(buildNextStart(three, level, 5, 's')?.seats).toHaveLength(2);
    expect(buildNextStart(room([m(0, []), m(1, ['coop'])]), level, 5, 's')).toBeNull();
    expect(buildNextStart({ ...three, own: [] }, level, 5, 's')).toBeNull();
    // Màn thường sau đó: bạn thiếu cờ lại được đi cùng.
    expect(buildNextStart(three, 'gen:mine:cd', 5, 's')?.seats).toHaveLength(3);
  });

  it('nối lại lúc đếm: bé thiếu cờ của vùng đang chọn không vào nhóm', () => {
    const v = room([m(0, []), m(1, ALL), m(2, ['coop'])], 'mine', { count: { r: 'mine', party: [0, 1], at: 0 } });
    expect(joinCount(v, new Set([2]), true)).toBeNull();
    expect(joinCount(room(v.members, 'forest', { count: { r: 'forest', party: [0, 1], at: 0 } }), new Set([2]), true)).toEqual([0, 1, 2]);
  });
});

describe('dữ liệu và cờ trên dây', () => {
  it('`coop` vẫn ở `hello.f`; `peer` của nhiệm vụ mới vào `hello.x` chỉ khi cờ `coop` bật; mỗi nhiệm vụ mới một cờ', () => {
    const { modes, coopQuests } = getContent();
    expect(peerCodes(modes, { coop: true }, coopQuests)).toEqual(['qmine', 'qswamp', 'qcitadel', 'qcastle']);
    expect(peerCodes(modes, { coop: true }, QUESTS)).toEqual(['qmine', 'qswamp']);
    expect(peerCodes(modes, { coop: false }, QUESTS)).toEqual([]);
    expect(coopQuests.map((q) => [q.id, q.peer, q.card])).toEqual([['coop_forest', 'coop', 'coop_card'], ['coop_mine', 'qmine', 'coop_mine_card'], ['coop_swamp', 'qswamp', 'coop_swamp_card'], ['coop_citadel', 'qcitadel', 'coop_citadel_card'], ['coop_castle', 'qcastle', 'coop_castle_card']]);
  });

  it('nạp dữ liệu báo lỗi khi trùng vùng, trùng `peer`, hoặc `peer` dài quá 8 chữ', () => {
    const base = (RAW_CONTENT as unknown as { coopQuests: { quests: Record<string, unknown>[] } }).coopQuests.quests[0]!;
    const load = (second: Record<string, unknown>) => () => buildContent({ ...RAW_CONTENT, coopQuests: { quests: [base, { ...base, id: 'coop_mine', region: 'crystal_mine', peer: 'qmine', ...second }] } } as never);
    expect(load({})).not.toThrow();
    expect(load({ region: base.region })).toThrow(/trùng region/);
    expect(load({ peer: 'coop' })).toThrow(/trùng peer/);
    expect(load({ peer: 'qcitadel9' })).toThrow();
  });
});
