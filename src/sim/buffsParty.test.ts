// E2-7 (K-251230-464, DEVREADY-093-D2 AC-E2-7-7 / TC X-3): vật bổ trợ trong tổ 2–3 bé — host quyết, buff chỉ áp cho bé nhặt.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { BUFF_IDS } from './buffs';
import { parseAsciiLevel } from './level';
import { NetEncoder } from './netSnapshot';
import { NO_INPUT, type HeroInput } from './types';
import { World, type PartySeat } from './world';

const content = getContent();
const CLS = ['guardian', 'ranger', 'mage'] as const;
const ROWS = ['###########', '#.........#', '#.P.......#', '#.........#', '#.........#', '#.........#', '###########'];
const BOSS_ROWS = ['###########', '#.........#', '#.P.......#', '#.........#', '#....G....#', '#.........#', '###########'];
const seats = (n: number): PartySeat[] => CLS.slice(0, n).map((c) => ({ stats: baseStats(content.classes.get(c)!, content.progression, 5) }));
const mk = (n: number, rows = ROWS, seed = 'bp') =>
  new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed, party: seats(n), buffDrops: true });
const put = (w: World, seat: number, x: number, y: number) => {
  const h = w.heroes[seat]!;
  h.pos = { x, y };
  h.prev = { x, y };
};
const idle = (n: number): HeroInput[] => Array.from({ length: n }, () => ({ ...NO_INPUT }));
const fakeKill = (w: World, i: number) => (w as unknown as { maybeDropBuff(e: unknown): void }).maybeDropBuff({ spawnId: `enemy${i}`, pos: { x: 100, y: 100 } });
const active = (w: World, seat: number) => BUFF_IDS.filter((id) => w.heroes[seat]!.buffOn(id, w.time));

describe('E2-7 buff trong tổ đội (AC-E2-7-7, X-3)', () => {
  it.each([2, 3])('tổ %i bé: một bé nhặt → chỉ bé đó có buff, vật mất cho cả nhóm, đúng 1 sự kiện buffTaken', (n) => {
    const w = mk(n);
    for (let i = 0; i < n; i++) put(w, i, 100 + i * 150, 250);
    w.step(idle(n));
    w.drainEvents();
    w.buffDrops.push({ id: 1, kind: 'speed', x: w.heroes[1]!.pos.x, y: w.heroes[1]!.pos.y });
    w.step(idle(n));
    expect(w.buffDrops.length).toBe(0);
    for (let i = 0; i < n; i++) expect(active(w, i)).toEqual(i === 1 ? ['speed'] : []);
    const taken = w.drainEvents().filter((e) => e.type === 'buffTaken');
    expect(taken.length).toBe(1);
    expect(taken[0]).toMatchObject({ kind: 'speed', seat: 1 });
  });

  it('hai bé cùng đứng trong tầm nhặt: vẫn chỉ một bé được, một sự kiện', () => {
    const w = mk(2);
    put(w, 0, 300, 250);
    put(w, 1, 300, 250);
    w.step(idle(2));
    w.drainEvents();
    w.buffDrops.push({ id: 1, kind: 'damage', x: 300, y: 250 });
    w.step(idle(2));
    expect(w.heroes.filter((h) => h.buffOn('damage', w.time)).length).toBe(1);
    expect(w.drainEvents().filter((e) => e.type === 'buffTaken').length).toBe(1);
  });

  it('ảnh mạng: bản ghi từng bé chỉ chứa hạn buff của bé đó (host quyết, khách chỉ nhận)', () => {
    const w = mk(3);
    w.applyBuff(w.heroes[0]!, 'speed');
    w.applyBuff(w.heroes[2]!, 'lantern');
    const heroes = (new NetEncoder(w).full().h ?? {}) as Record<string, { bf?: number[] }>;
    const recs = Object.values(heroes);
    expect(recs.length).toBe(3);
    const on = (r: { bf?: number[] }) => (r.bf ?? []).map((u, i) => (u > 0 ? BUFF_IDS[i] : null)).filter(Boolean);
    expect(on(recs[0]!)).toEqual(['speed']);
    expect(on(recs[1]!)).toEqual([]);
    expect(on(recs[2]!)).toEqual(['lantern']);
  });

  it('zero-trust: input của bé không mang được buff (trường lạ bị bỏ qua)', () => {
    const w = mk(3);
    const bad = { ...NO_INPUT, buffUntil: { invincible: 1e12 }, buff: 'invincible', bf: [1e12] } as unknown as HeroInput;
    for (let i = 0; i < 5; i++) w.step([bad, bad, bad]);
    for (let i = 0; i < 3; i++) expect(active(w, i)).toEqual([]);
  });

  it('X-3 ván boss tổ 3 bé: ≥ 4 buff chia cho 3 bé, mỗi bé giữ buff của mình, không rơi Vô địch / Hồi chiêu ngay', () => {
    const w = mk(3, BOSS_ROWS, 'x3');
    expect(w.boss).toBeTruthy();
    for (let i = 0; i < 200; i++) fakeKill(w, i);
    const kinds = new Set(w.buffDrops.map((d) => d.kind));
    expect(kinds.has('invincible')).toBe(false);
    expect(kinds.has('cdReset')).toBe(false);
    const got = [...kinds].filter((k) => k !== 'cdReset');
    expect(got.length).toBeGreaterThanOrEqual(4);
    got.forEach((k, i) => w.applyBuff(w.heroes[i % 3]!, k));
    const per = [0, 1, 2].map((i) => active(w, i));
    expect(per.flat().length).toBe(got.length);
    expect(new Set(per.flat()).size).toBe(got.length);
  });
});
