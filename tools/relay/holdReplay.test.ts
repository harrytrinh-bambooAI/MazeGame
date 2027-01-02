// K-260101-253 (soát K-251) · 🔁 sau thắng của hai trò giữ đi cùng luật vào ván với 🚀 ở sảnh. `core.mjs` thật + `LanSession` thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { SeatSummary } from '../../src/net/protocol';
import type { LanSession } from '../../src/net/session';
import { holdCaptain, holdReplay } from '../../src/party/nextRound';
import { coreNet } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const RULES = { story: { min: 2, max: 6 }, free: { min: 2, max: 6 }, gate: { min: 1, max: 3 }, lamp: { min: 1, max: 3 } };
const SUM = SeatSummary.parse({ stats: referenceHeroStats(getContent(), 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
type Mode = 'gate' | 'lamp';

const STAGES = getContent().regions.flatMap((r) => (r.levelRange ? [{ id: r.id, from: r.levelRange[0], to: r.levelRange[1] }] : []));

async function rig(mode: Mode, hostLv?: number) {
  const net = coreNet();
  const all: LanSession[] = [];
  /** `modes` = cờ trò của máy đó (rỗng = bản cũ / công tắc tắt). */
  const add = async (modes: Mode[] = ['gate', 'lamp'], lv?: number) => {
    const s = net.make(all.length, { summary: SUM, rules: RULES, modes, holdStages: STAGES, ...(lv ? { hero: { cls: 'guardian', g: 'm' as const, lv } } : {}) });
    let game = 0;
    s.setStarter((party, r) => ({ level: `gen:${r}:mid1`, lv: 5, seed: `v${++game}`, seats: party.map(() => ({ stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })) }));
    if (all.length === 0) s.create();
    else s.join(all[0]!.room.code!);
    await tick();
    all.push(s);
    return s;
  };
  const h = await add(['gate', 'lamp'], hostLv);
  h.setPick('forest', undefined, undefined, undefined, mode);
  await tick();
  const go = async () => (h.go(), await pass(4));
  const win = async (s: LanSession = h) => (s.backToLobby(), await pass(0.2));
  /** Nút 🔁 ở bảng thắng. */
  const again = async (s: LanSession = h) => {
    const r = holdReplay(s, mode);
    await pass(0.2);
    return r;
  };
  return { net, all, h, add, go, win, again };
}

describe.each(['gate', 'lamp'] as const)('🔁 sau thắng · %s', (mode) => {
  it('lỗi 1: bạn máy thiếu trò đang chờ ⏳ ở lại chờ, không bị kéo vào', async () => {
    const m = await rig(mode);
    await m.go();
    const old = await m.add(mode === 'lamp' ? ['gate'] : []);
    expect(old.room).toMatchObject({ phase: 'lobby', waiting: true });
    await m.win();
    expect(await m.again()).toBe('room');
    expect(m.h.room).toMatchObject({ phase: 'started', party: [0] });
    expect(m.h.room.startInfo!.level.startsWith(`hold:${mode}:`)).toBe(true);
    expect(old.room).toMatchObject({ phase: 'lobby', waiting: true });
  });

  it('lỗi 2: bạn chưa mở vùng / chưa đủ cấp không làm 🔁 chết im (trò không đòi mở khoá)', async () => {
    const m = await rig(mode);
    const friend = await m.add();
    await m.go();
    await m.win();
    friend.backToLobby();
    await tick();
    friend.announceElig('forest', false);
    await tick();
    expect(await m.again()).toBe('room');
    expect(m.h.room).toMatchObject({ phase: 'started', party: [0, 1] });
    expect(friend.room.phase).toBe('started');
  });

  it('lỗi 3: một bé chơi một mình bấm 🔁 thì phòng vẫn còn, bạn gõ mã vẫn vào được', async () => {
    const m = await rig(mode);
    await m.go();
    const code = m.h.room.code!;
    const first = m.h.room.startInfo!.seed;
    await m.win();
    expect(await m.again()).toBe('room');
    expect(m.h.room).toMatchObject({ phase: 'started', party: [0], code });
    expect(m.h.room.startInfo!.seed).not.toBe(first);
    const friend = await m.add();
    expect(friend.room).toMatchObject({ code, waiting: true });
    expect(friend.room.error).toBeFalsy();
  });

  it('lỗi 5: chủ phòng rời sau khi thắng, bạn lên đội trưởng bấm 🔁 được', async () => {
    const m = await rig(mode);
    const friend = await m.add();
    await m.go();
    await m.win();
    friend.backToLobby();
    await tick();
    expect(holdCaptain(friend.room, false)).toBe(false);
    expect(await m.again(friend)).toBe('none');
    m.h.leave();
    await pass(0.2);
    expect(holdCaptain(friend.room, false)).toBe(true);
    expect(await m.again(friend)).toBe('room');
    expect(friend.room).toMatchObject({ phase: 'started', party: [1] });
    expect(friend.room.startInfo!.level.startsWith(`hold:${mode}:`)).toBe(true);
  });

  it('lỗi 6: bạn máy thiếu trò nối lại lúc đếm 3-2-1 không huỷ lượt đếm', async () => {
    const m = await rig(mode);
    const old = await m.add(mode === 'lamp' ? ['gate'] : []);
    old.line.down = true;
    m.net.drop(old);
    await pass(0.2);
    expect(m.h.go()).toBe(true);
    await pass(1);
    old.line.down = false;
    old.kick();
    await pass(0.5);
    expect(m.h.room.count?.party).toEqual([0]);
    await pass(5);
    expect(m.h.room).toMatchObject({ phase: 'started', party: [0] });
    expect(old.room).toMatchObject({ phase: 'lobby', waiting: true });
  });
});

describe.each(['gate', 'lamp'] as const)('cấp màn và loại quái theo bé cấp thấp nhất lúc bấm 🚀 (AC-102-2-12, BALANCE 2.3) · %s', (mode) => {
  const stage = (s: LanSession) => [s.room.startInfo!.level.split(':')[2], s.room.startInfo!.lv];

  it('lỗi 4: đội trưởng cấp cao chọn Lâu Đài, bạn cấp 5 → quái Rừng, màn cấp 5; bé vào giữa không đổi; 🔁 chọn lại', async () => {
    const m = await rig(mode, 45);
    const small = await m.add(['gate', 'lamp'], 5);
    m.h.setPick('sun_moon_castle', undefined, undefined, undefined, mode);
    small.setPick('sun_moon_castle', undefined, undefined, undefined, mode);
    await tick();
    await m.go();
    expect(stage(m.h)).toEqual(['forest', 5]);
    expect(small.room.startInfo!.level).toBe(m.h.room.startInfo!.level);
    await m.win();
    small.backToLobby();
    await tick();
    small.leave();
    await pass(0.2);
    expect(await m.again()).toBe('room');
    expect(stage(m.h)).toEqual(['sun_moon_castle', 45]);
  });

  it.each([[15, 'crystal_mine', 15], [10, 'forest', 10], [60, 'sun_moon_castle', 50]] as const)('một bé cấp %i → %s, màn cấp %i', async (lv, region, shown) => {
    const m = await rig(mode, lv);
    await m.go();
    expect(stage(m.h)).toEqual([region, shown]);
  });
});
