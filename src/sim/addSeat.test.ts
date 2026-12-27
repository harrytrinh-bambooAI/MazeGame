// World.addSeat (K-251227-222, PARTY-VILLAGE-MIDJOIN §3 2A): bạn vào giữa ván.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from './level';
import { TILE } from './grid';
import { partyScaleRow } from './party';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World, type PartySeat } from './world';

const content = getContent();
const stats = (cls: 'guardian' | 'ranger' | 'mage', lv = 5) => baseStats(content.classes.get(cls)!, content.progression, lv);
const BIG = ['#############', '#...........#', '#...........#', '#.....P.....#', '#...........#', '#...........#', '#############'];
const mk = (seats: PartySeat[]) => new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', party: seats });
const G: PartySeat = { stats: stats('guardian') };
const R: PartySeat = { stats: stats('ranger'), petId: 'fox' };
const M: PartySeat = { stats: stats('mage') };
const run = (w: World, n: number) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(w.heroes.map(() => NO_INPUT));
    ev.push(...w.drainEvents());
  }
  return ev;
};

describe('World.addSeat', () => {
  it('T1: 2 chỗ + addSeat → 3 anh hùng, partyN 3, đứng gần dấu an toàn chỗ 0, phát seatBack, pet theo chủ, thang đổi theo bảng 3', () => {
    const w = mk([G, R]);
    const i = w.addSeat({ ...M, petId: 'drone' });
    const ev = w.drainEvents();
    expect(i).toBe(2);
    expect(w.heroes).toHaveLength(3);
    expect(w.partyN).toBe(3);
    expect(w.heroes[2]!.seat).toBe(2);
    expect(Math.hypot(w.heroes[2]!.pos.x - w.heroes[0]!.checkpoint.x, w.heroes[2]!.pos.y - w.heroes[0]!.checkpoint.y)).toBeLessThan(TILE);
    expect(ev).toContainEqual({ type: 'seatBack', seat: 2 });
    expect(w.pets.map((p) => p.ownerSeat)).toEqual([1, 2]);
    expect(w.scale).toBe(partyScaleRow(content.combat, 3));
    expect(w.targetPool.map((h) => h.seat)).toContain(2);
    expect(w.heroes[2]!.iframesUntil).toBeGreaterThan(w.time);
  });

  it('không đổi trạng thái người đang chơi (vị trí, máu, trạng thái, bất tử) và không cho vượt 3 chỗ', () => {
    const w = mk([G, R]);
    run(w, 30);
    w.heroes[1]!.hp = 7;
    const before = w.heroes.map((h) => JSON.stringify({ pos: h.pos, hp: h.hp, maxHp: h.maxHp, st: h.state, ifr: h.iframesUntil, keys: h.keys, removed: h.removed }));
    w.addSeat(M);
    const after = w.heroes.slice(0, 2).map((h) => JSON.stringify({ pos: h.pos, hp: h.hp, maxHp: h.maxHp, st: h.state, ifr: h.iframesUntil, keys: h.keys, removed: h.removed }));
    expect(after).toEqual(before);
    expect(() => w.addSeat(M)).toThrow(/đủ 3 chỗ/);
    run(w, 60); // chạy tiếp không sập
    expect(w.heroes).toHaveLength(3);
  });

  it('T2: 1 chỗ đang ngã (luật 1 người: hồi sinh theo respawnMs) + addSeat → luật đội: nằm chờ cứu/tự dậy, không respawn kiểu 1 người', () => {
    const w = mk([G]);
    const h = w.heroes[0]!;
    h.hp = 1;
    w.damageHero(1e9, { x: h.pos.x + 10, y: h.pos.y }, 0, h);
    expect(h.state).toBe('down');
    w.addSeat(R);
    expect(w.partyN).toBe(2);
    run(w, 5);
    expect(h.state).toBe('down'); // đội ≥ 2: không tự hồi sinh theo respawnMs của 1 người
    const ev = run(w, Math.ceil((w.scale.downedMs + 500) / STEP_MS));
    expect(h.state).not.toBe('down'); // hết downedMs thì tự dậy theo luật đội
    expect(ev.some((e) => e.type === 'partyWipe')).toBe(false); // còn bạn đứng → không phải cả đội ngã
  });

  it('1→2 chỗ: quái sinh sau theo thang mới, quái đang sống giữ hệ số cũ (Q2)', () => {
    const w = mk([G]);
    const s1 = w.scale;
    w.addSeat(R);
    expect(w.scale).not.toBe(s1);
    expect(w.scale).toBe(partyScaleRow(content.combat, 2));
  });

  it('bằng dựng sẵn: World 1 chỗ + addSeat cùng thang/creep như World dựng 2 chỗ từ đầu', () => {
    const a = mk([G]);
    a.addSeat(R);
    const b = mk([G, R]);
    expect(a.partyN).toBe(b.partyN);
    expect(a.scale).toBe(b.scale);
    expect(a.heroes[1]!.maxHp).toBe(b.heroes[1]!.maxHp);
  });
});
