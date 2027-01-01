// GT-4 (TECH-099 §3): Người Gọi Thú đi qua mạng — vũ khí, thú trong ảnh (`bt`), đổi chủ phòng, cỡ tin.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitPool } from '@/domain/character/classKit';
import type { ItemRecord } from '@/domain/records';
import { SeatBase } from '@/net/protocol';
import { TILE } from '@/sim/grid';
import { getSkill } from '@/sim/skills';
import { NO_INPUT } from '@/sim/types';
import type { SkillDef } from '@/content';
import { emptyFrame, mergeSnap, NetEncoder, NetMirror, promoteMirror } from '@/sim/netSnapshot';
import { resolveLevel } from '@/sim/resolveLevel';
import { STEP_MS, World } from '@/sim/world';
import { baseOf, buildSummary, seatFromBase, seatFromSummary, weaponOf } from './summary';

const content = getContent();
const WEAPONS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const beast = (weapon: string) => {
  const items = new Map([['w', { id: 'w', templateId: `guide_${weapon}` } as ItemRecord]]);
  return { char: { classId: 'beastmaster' as const, equipment: { weapon: 'w' } as never }, items };
};
const sumFor = (weapon: string) =>
  buildSummary(content, { id: 'c', name: 'Be', classId: 'beastmaster', gender: 'f', level: 10, petId: null, flags: {}, equipment: beast(weapon).char.equipment } as never, beast(weapon).items);
const LV = 10;
const level = () => resolveLevel(content, 'gen:forest:a', LV, undefined, 3).level;

describe('vũ khí Người Gọi Thú trên dây', () => {
  it.each(WEAPONS)('%s: tóm tắt giữ đúng vũ khí và lọt qua khuôn tin', (weapon) => {
    expect(weaponOf(content, beast(weapon).char, beast(weapon).items).weapon).toBe(weapon);
    const s = sumFor(weapon);
    expect(s.weapon).toBe(weapon);
    expect(SeatBase.parse(baseOf(s)).weapon).toBe(weapon);
  });
  it('Gọi Thú chưa cầm gì: mặc định là Còi', () => {
    expect(weaponOf(content, { classId: 'beastmaster', equipment: {} as never }, new Map()).weapon).toBe('whistle');
  });
  it('ba bé ba vũ khí: máy khách thấy đúng vũ khí của từng bé qua ảnh', () => {
    const sums = WEAPONS.map(sumFor);
    const opts = { seed: 's', classKit: true };
    const host = new World(level(), content, { ...opts, party: sums.map(seatFromSummary) });
    const guest = new World(level(), content, { ...opts, party: sums.map((s) => seatFromBase({ ...baseOf(s), weapon: 'sword' })) });
    const mirror = new NetMirror(guest);
    mirror.apply(mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(host.netFull()))), null, 0, STEP_MS);
    expect(guest.heroes.map((h) => h.weapon)).toEqual([...WEAPONS]);
  });
});

// ---------------------------------------------------------------- thú trong ảnh (`bt`) và đổi chủ phòng

const skill = (params: Record<string, number | string>) => ({ id: 'x', key: 'K', behavior: 'beast_call', castMs: 0, params: { summon: 'bear', durationMs: 5000, radius: 160, aheadTiles: 0, ...params } }) as unknown as SkillDef;
const call = (w: World, seat: number, params: Record<string, number | string> = {}) => getSkill('beast_call').release(w, skill(params), w.heroes[seat]!);
const step = (w: World, n = 1) => {
  for (let i = 0; i < n; i++) {
    w.step(w.heroes.map(() => NO_INPUT));
    w.drainEvents();
  }
};
const wire = <T>(v: T) => JSON.parse(JSON.stringify(v)) as Record<string, unknown>;

function trio() {
  const sums = WEAPONS.map(sumFor);
  const opts = { seed: 's', classKit: true };
  const mk = () => new World(level(), content, { ...opts, party: sums.map(seatFromSummary) });
  const host = mk();
  host.enemies.length = 0;
  const enc = new NetEncoder(host);
  const guest = new World(level(), content, { ...opts, party: sums.map((s) => seatFromBase(baseOf(s))) });
  const mirror = new NetMirror(guest);
  let frame = mergeSnap(emptyFrame(), wire(enc.full())); // như link: ảnh đầy đủ trước, delta sau
  const send = () => {
    const snap = wire(enc.snapshot());
    frame = mergeSnap(frame, snap);
    mirror.apply(frame, null, 0, frame.t);
    return snap;
  };
  return { host, enc, guest, mirror, sums, send, frame: () => frame };
}
const seen = (w: World) => w.beasts.map((b) => [b.id, b.kind, b.form, b.seat, Math.round(b.x), Math.round(b.y), Math.round(b.r)]);

describe('thú trong ảnh trạng thái (bt)', () => {
  it('phòng không gọi thú: không ảnh nào có khoá bt', () => {
    const r = trio();
    for (let i = 0; i < 20; i++) {
      step(r.host, 3);
      expect(r.send()).not.toHaveProperty('bt');
    }
    expect(r.enc.full()).not.toHaveProperty('bt');
  });
  it('máy khách thấy đủ 4 thú đúng loại, dạng, ghế, chỗ; chim theo bé; đứng yên thì không gửi lại', () => {
    const r = trio();
    call(r.host, 0, { summon: 'bird' });
    call(r.host, 0, { aheadTiles: 2 });
    call(r.host, 1, { summon: 'tiger' });
    call(r.host, 2, { summon: 'lifetree', aheadTiles: 1 });
    step(r.host);
    const first = r.send() as { bt: number[][] };
    expect(first.bt).toHaveLength(4);
    expect(first.bt[0]!.slice(4, 6)).toEqual([0, 0]);
    expect(seen(r.guest)).toEqual(seen(r.host));
    r.host.heroes[0]!.pos.x += 40;
    step(r.host);
    expect(r.send()).not.toHaveProperty('bt'); // chim đi theo bé mà danh sách không đổi
    expect(r.guest.beasts[0]!.x).toBe(Math.round(r.host.heroes[0]!.pos.x));
    expect(r.enc.full().bt).toEqual(first.bt); // máy nối lại
  });
  it('thú cuối tan: gửi [] đúng một lần, khách không còn hình; quá hạn thì khách cũng không vẽ', () => {
    const r = trio();
    call(r.host, 0, { durationMs: 1000 });
    step(r.host);
    r.send();
    expect(r.guest.beasts).toHaveLength(1);
    r.mirror.apply(r.frame(), null, 0, r.host.beasts[0]!.until + 1);
    expect(r.guest.beasts).toHaveLength(0);
    step(r.host, Math.ceil(1200 / STEP_MS));
    expect(r.send()).toHaveProperty('bt', []);
    expect(r.guest.beasts).toHaveLength(0);
    step(r.host);
    expect(r.send()).not.toHaveProperty('bt');
  });
  it('tin bt sai dạng bị bỏ, không ném lỗi', () => {
    const r = trio();
    const f = mergeSnap(emptyFrame(), { bt: [[1, 99, 0, 0, 0, 0, 1e9, 10], [2, 1, 0, 9, 0, 0, 1e9, 10], 'x', [1]] });
    expect(() => r.mirror.apply(f, null, 0, 0)).not.toThrow();
    expect(r.guest.beasts).toHaveLength(0);
    expect(mergeSnap(emptyFrame(), { bt: 7 }).bt).toEqual([]);
  });
});

describe('đổi chủ phòng lúc gấu đang đứng', () => {
  it('khách lên làm chủ: 0 thú, quái không bị kéo, hồi chiêu giữ nguyên; ảnh của chủ mới làm thú tan ở máy khác', () => {
    const r = trio();
    const h = r.host.heroes[0]!;
    const e = r.host.spawnEnemy('moss_wolf', Math.floor(h.pos.x / TILE) + 2, Math.floor(h.pos.y / TILE));
    Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
    e.hp = e.maxHp = 1e7;
    h.cooldownUntil.K = 9000;
    h.mana = 7;
    call(r.host, 0, { intervalMs: 500, pull: 200 });
    step(r.host);
    r.send();
    expect(r.guest.beasts).toHaveLength(1);
    const next = promoteMirror(r.mirror, r.frame(), r.sums.map(seatFromSummary), 'host:2', null);
    expect(next.beasts).toHaveLength(0);
    expect(next.heroes[0]!.cooldownUntil.K).toBe(9000);
    expect(next.heroes[0]!.mana).toBe(Math.round(h.mana));
    const foe = next.enemies.find((x) => x.uid === e.uid)!;
    Object.assign(foe, { def: { ...foe.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
    const at = { ...foe.pos };
    step(next, Math.ceil(2000 / STEP_MS));
    expect(foe.pos).toEqual(at);
    // Máy khác đang giữ thú của chủ cũ: ảnh đầy đủ của chủ mới không có `bt` → thú tan.
    const full = wire(new NetEncoder(next, r.mirror.netBase()).full());
    expect(full).not.toHaveProperty('bt');
    expect(mergeSnap(r.frame(), full).bt).toEqual([]);
  });
});

// K-260101-11 (K993 BT-2).
describe('BT-2 · 2 máy khách, thú cây và rừng, đủ 3 dạng (AC-099-2-12)', () => {
  it('chiêu thật của 3 vũ khí: 2 khách thấy đúng loại, dạng, ghế, chỗ, bán kính như chủ; tan cũng tan cả hai', () => {
    const r = trio();
    const guest2 = new World(level(), content, { seed: 's', classKit: true, party: r.sums.map((s) => seatFromBase(baseOf(s))) });
    const mirror2 = new NetMirror(guest2);
    let frame2 = mergeSnap(emptyFrame(), wire(r.enc.full()));
    const both = () => {
      frame2 = mergeSnap(frame2, r.send());
      mirror2.apply(frame2, null, 0, frame2.t);
      expect(seen(r.guest)).toEqual(seen(r.host));
      expect(seen(guest2)).toEqual(seen(r.host));
    };
    const all: string[] = [];
    for (const id of ['thucvat_30', 'thucvat_40']) {
      WEAPONS.forEach((weapon, seat) => {
        const s = kitPool(content, 'beastmaster', 50, weapon).find((x) => x.id === `kit_beastmaster_${id}${seat ? `_${weapon}` : ''}`)!;
        getSkill(s.behavior).release(r.host, s, r.host.heroes[seat]!);
        step(r.host);
        both();
      });
      all.push(...r.guest.beasts.map((b) => `${b.kind}${b.form}@${b.seat}`));
      step(r.host, Math.ceil(6000 / STEP_MS));
      both();
      expect(r.host.beasts).toHaveLength(0);
    }
    expect(all.sort()).toEqual(['grove0@0', 'grove1@1', 'grove2@2', 'treant0@0', 'treant1@1', 'treant2@2']);
  });
});
