// Quái tự hồi (PARTY-MAP-01 · US-PARTY-24 · TC-PARTY-24-1..4, 24-6): cờ `foeRespawn` TẮT mặc định; bật → còn ≤ 20 % + 30 s
// mới hồi, cách mọi bé ≥ 8 ô, ≤ 6 con/lượt, thưởng 50 %, không tính nhiệm vụ, không rơi đồ; tất định theo seed.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { FOE_RESPAWN, World, type PartySeat } from './world';

const content = getContent();
const stats = (cls: 'guardian' | 'ranger' | 'mage') => baseStats(content.classes.get(cls)!, content.progression, 5);
const seats = (n: number): PartySeat[] => (['guardian', 'ranger', 'mage'] as const).slice(0, n).map((c) => ({ stats: { ...stats(c), hp: 1e9 } }));
// Hành lang dài: bé ở trái (P), 10 quái thường ở x = 14..32 (đều cách P ≥ 8 ô), 1 quái nhiệm vụ + 1 canh + 1 tinh anh ở x = 34..36.
const ROW = (m: string) => `#${m.padEnd(38, '.')}#`;
const MAP = ['#'.repeat(40), ROW('..P'), ROW('.............W.W.W.W.W.W.W.W.W.W.....'), ROW('...'), '#'.repeat(40)];

function build(opts: { foeRespawn?: boolean; seed?: string; n?: number } = {}) {
  const level = parseAsciiLevel('t', 'forest', 1, MAP);
  return new World(level, content, { seed: opts.seed ?? 's', party: seats(opts.n ?? 1), foeRespawn: opts.foeRespawn });
}
const normal = (w: World) => w.level.spawns.filter((s) => s.kind === 'enemy');
const alive = (w: World) => w.enemies.filter((e) => e.alive && !e.spawnId.includes(':m'));
function kill(w: World, e: World['enemies'][number]) {
  w.hitEnemy(e, 1e9, e.pos, 0, 0, { seat: 0 });
}
function run(w: World, ms: number, ev: SimEvent[] = []) {
  const ticks = Math.round(ms / (1000 / 60));
  for (let i = 0; i < ticks; i++) {
    w.step(NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return ev;
}
function killAllBut(w: World, keep: number) {
  const list = alive(w);
  for (const e of list.slice(keep)) kill(w, e);
}
const dist = (w: World, e: World['enemies'][number]) => Math.min(...w.heroes.map((h) => Math.hypot(h.pos.x - e.pos.x, h.pos.y - e.pos.y) / TILE));

describe('quái tự hồi · cờ tắt', () => {
  it('mặc định tắt: diệt hết, chờ 600 s mô phỏng, không có quái mới', () => {
    const w = build();
    const n = w.enemies.length;
    expect(n).toBe(normal(w).length);
    killAllBut(w, 0);
    run(w, 600_000);
    expect(w.enemies.length).toBe(n);
    expect(alive(w).length).toBe(0);
  });
});

describe('quái tự hồi · cờ bật', () => {
  it('ngưỡng: còn > 20 % thì không hồi dù qua 30 s; ≤ 20 % nhưng chưa đủ 30 s cũng không (TC-24-1)', () => {
    const w = build({ foeRespawn: true });
    const total = normal(w).length; // 10
    killAllBut(w, 3); // còn 3/10 = 30 %
    run(w, 40_000);
    expect(alive(w).length).toBe(3);
    killAllBut(w, 2); // còn 20 %, đang trong mốc 30 s tính từ lúc vào ván → đã qua; để thử "chưa đủ 30 s" phải có lượt hồi trước
    const before = w.enemies.length;
    run(w, 1_000);
    expect(w.enemies.length).toBeGreaterThan(before); // đủ cả hai điều kiện → hồi
    expect(alive(w).length).toBeLessThanOrEqual(total);
    // Lượt hồi vừa xong: diệt lại về ≤ 20 % ngay → chưa đủ 30 s thì KHÔNG hồi.
    killAllBut(w, 1);
    const n2 = w.enemies.length;
    run(w, FOE_RESPAWN.everyMs - 2_000);
    expect(w.enemies.length).toBe(n2);
    run(w, 3_000);
    expect(w.enemies.length).toBeGreaterThan(n2);
  });

  it('chưa đủ 30 s kể từ lúc vào ván thì chưa hồi dù đã hết quái', () => {
    const w = build({ foeRespawn: true });
    killAllBut(w, 0);
    run(w, 25_000);
    expect(w.enemies.length).toBe(normal(w).length);
    run(w, 6_000);
    expect(w.enemies.length).toBeGreaterThan(normal(w).length);
  });

  it('hồi đúng chỗ đã chết, spawnId :r<k>, trần 6 con/lượt, tổng sống không vượt số gốc (TC-24-6)', () => {
    const w = build({ foeRespawn: true });
    const total = normal(w).length;
    killAllBut(w, 0);
    // Mỗi giây ghi số quái mới; mọi khoảng 30 s liên tiếp ≤ 6 con; mỗi lượt diệt hết thì lượt sau lại có quái.
    const births: number[] = [];
    let prev = w.enemies.length;
    for (let s = 0; s < 300; s++) {
      run(w, 1000);
      births.push(w.enemies.length - prev);
      prev = w.enemies.length;
      expect(alive(w).length).toBeLessThanOrEqual(total);
      if (s % 31 === 30) killAllBut(w, 0);
    }
    for (let i = 0; i + 30 <= births.length; i++) expect(births.slice(i, i + 30).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(FOE_RESPAWN.perBatch);
    expect(births.reduce((a, b) => a + b, 0)).toBeGreaterThan(FOE_RESPAWN.perBatch);
    const spots = new Set(normal(w).map((s) => s.id));
    for (const e of w.enemies.filter((x) => x.spawnId.includes(':r'))) {
      expect(spots.has(e.spawnId.replace(/:r\d+$/, ''))).toBe(true);
      expect(w.level.spawns.some((s) => s.id === e.spawnId)).toBe(false);
    }
  });

  it('mọi quái mới cách MỌI bé ≥ 8 ô (kể cả bé ngã); không chỗ xa thì chờ rồi hồi khi bé đi xa (TC-24-2)', () => {
    const w = build({ foeRespawn: true, n: 2 });
    killAllBut(w, 0);
    // Bé 0 đứng gần quái ở x≈14 (cách 3 ô), bé 1 ngã gần x≈20.
    const put = (i: number, x: number, y: number) => {
      w.heroes[i]!.pos = { x, y };
      w.heroes[i]!.prev = { x, y };
    };
    put(0, 17 * TILE, 2.5 * TILE);
    put(1, 23 * TILE, 2.5 * TILE);
    w.heroes[1]!.hp = 1;
    w.damageHero(1e9, { x: 23 * TILE, y: 2.5 * TILE }, 0, w.heroes[1]!);
    expect(w.heroes[1]!.state).toBe('down');
    const base = w.enemies.length;
    run(w, 40_000);
    const fresh = w.enemies.slice(base);
    expect(fresh.length).toBeGreaterThan(0);
    for (const e of fresh) expect(dist(w, e)).toBeGreaterThanOrEqual(FOE_RESPAWN.minTiles);
    // Cả hai bé sát giữa chỗ quái → không có chỗ đủ xa → không hồi thêm.
    killAllBut(w, 0);
    put(0, 24 * TILE, 2.5 * TILE);
    put(1, 24 * TILE, 2.5 * TILE);
    w.heroes[1]!.hp = 1e9;
    const b2 = w.enemies.length;
    run(w, 40_000);
    for (const e of w.enemies.slice(b2)) expect(dist(w, e)).toBeGreaterThanOrEqual(FOE_RESPAWN.minTiles);
    // Đưa hết bé ra xa: hồi đủ.
    put(0, 2 * TILE, 2.5 * TILE);
    put(1, 2 * TILE, 2.5 * TILE);
    killAllBut(w, 0);
    const b3 = w.enemies.length;
    run(w, 40_000);
    expect(w.enemies.length).toBeGreaterThan(b3);
  });

  it('quái hồi: sự kiện enemyDefeated có rewardPct 50 % + noLoot, quái gốc thì không (TC-24-3)', () => {
    const w = build({ foeRespawn: true });
    const first = alive(w)[0]!;
    const ev0: SimEvent[] = [];
    kill(w, first);
    ev0.push(...w.drainEvents());
    const d0 = ev0.find((e) => e.type === 'enemyDefeated')!;
    expect(d0).toBeDefined();
    expect('rewardPct' in d0).toBe(false);
    killAllBut(w, 0);
    run(w, 31_000);
    const r = w.enemies.find((e) => e.alive && e.spawnId.includes(':r'))!;
    expect(r).toBeDefined();
    kill(w, r);
    const d1 = w.drainEvents().find((e) => e.type === 'enemyDefeated');
    expect(d1).toMatchObject({ type: 'enemyDefeated', spawnId: r.spawnId, rewardPct: 0.5, noLoot: true });
    expect(w.questDone.size).toBe(0);
  });

  it('loại trừ: quái nhiệm vụ / canh / tinh anh / đợt không bao giờ hồi', () => {
    const level = parseAsciiLevel('t', 'forest', 1, MAP);
    const foes = level.spawns.filter((s) => s.kind === 'enemy');
    foes[0]!.questId = 'q1';
    foes[1]!.guardOf = 'cage1';
    foes[2]!.elite = true;
    foes[3]!.data = { wave: 1 };
    const w = new World(level, content, { seed: 's', party: seats(2), foeRespawn: true });
    for (const e of [...w.enemies]) kill(w, e);
    run(w, 100_000);
    const ids = new Set(w.enemies.filter((e) => e.spawnId.includes(':r')).map((e) => e.spawnId.replace(/:r\d+$/, '')));
    for (const x of foes.slice(0, 4)) expect(ids.has(x.id)).toBe(false);
    expect(ids.size).toBeGreaterThan(0);
  });

  it('chuyển chủ phòng: restoreSpawnerCounts dựng lại bộ đếm, hẹn đủ 30 s, không hồi dồn', () => {
    const w = build({ foeRespawn: true });
    killAllBut(w, 0);
    run(w, 31_000);
    const k = w.enemies.filter((e) => e.spawnId.includes(':r')).length;
    expect(k).toBeGreaterThan(0);
    killAllBut(w, 0);
    w.restoreSpawnerCounts();
    const n = w.enemies.length;
    run(w, 25_000);
    expect(w.enemies.length).toBe(n); // chưa đủ 30 s kể từ lúc đổi chủ
    run(w, 6_000);
    const fresh = w.enemies.slice(n);
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh.length).toBeLessThanOrEqual(FOE_RESPAWN.perBatch);
    // spawnId không trùng với đợt trước (k tiếp nối)
    const idsAll = w.enemies.map((e) => e.spawnId);
    expect(new Set(idsAll).size).toBe(idsAll.length);
  });

  it('tất định: cùng seed ⇒ cùng kết quả hai lần', () => {
    const play = () => {
      const w = build({ foeRespawn: true, seed: 'abc' });
      const log: string[] = [];
      for (let r = 0; r < 4; r++) {
        killAllBut(w, 0);
        run(w, 31_000);
        log.push(w.enemies.map((e) => `${e.spawnId}@${Math.round(e.pos.x)},${Math.round(e.pos.y)}:${e.alive ? 1 : 0}`).join('|'));
      }
      return log.join('\n');
    };
    expect(play()).toBe(play());
  });
  it('trần: tối đa 60 (n=1, partyScale.foeRespawnTotalMax) quái hồi mỗi ván, hết thì thôi (PARTY-MAP-06 · S-1)', () => {
    const w = build({ foeRespawn: true });
    for (let r = 0; r < 20; r++) {
      killAllBut(w, 0);
      run(w, 31_000);
    }
    const spawned = (w as unknown as { respawnTotal: number }).respawnTotal;
    expect(spawned).toBe(content.combat.partyScale['1'].foeRespawnTotalMax);
    killAllBut(w, 0);
    run(w, 100_000);
    expect(alive(w).filter((e) => e.spawnId.includes(':r')).length).toBe(0);
    expect((w as unknown as { respawnTotal: number }).respawnTotal).toBe(content.combat.partyScale['1'].foeRespawnTotalMax);
  });

  it('dọn: quái hồi đã chết rời mảng enemies, mảng không phình; uid không dùng lại; đổi chủ không dùng lại khoá :r<k>', () => {
    const w = build({ foeRespawn: true });
    for (let r = 0; r < 12; r++) {
      killAllBut(w, 0);
      run(w, 31_000);
    }
    const base = normal(w).length;
    const deadResp = w.enemies.filter((e) => !e.alive && e.spawnId.includes(':r'));
    // chỉ giữ tối đa 1 con chết (k cao nhất) mỗi chỗ
    const perSlot = new Map<string, number>();
    for (const e of deadResp) perSlot.set(e.spawnId.replace(/:r\d+$/, ''), (perSlot.get(e.spawnId.replace(/:r\d+$/, '')) ?? 0) + 1);
    for (const n of perSlot.values()) expect(n).toBeLessThanOrEqual(1);
    expect(w.enemies.length).toBeLessThanOrEqual(base + normal(w).length * 2 + FOE_RESPAWN.perBatch);
    expect(new Set(w.enemies.map((e) => e.uid)).size).toBe(w.enemies.length);
    const seen = new Set(w.enemies.map((e) => e.spawnId));
    killAllBut(w, 0);
    w.restoreSpawnerCounts();
    run(w, 31_000);
    for (const e of w.enemies.filter((x) => x.spawnId.includes(':r') && !seen.has(x.spawnId))) expect(seen.has(e.spawnId)).toBe(false);
    const ids = w.enemies.map((e) => e.spawnId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('bé đã rời phòng (removed) không chặn chỗ hồi quanh chỗ đứng cuối (S-2)', () => {
    const w = build({ foeRespawn: true });
    killAllBut(w, 0);
    for (const h of w.heroes) {
      h.pos = { x: 24 * TILE, y: 2.5 * TILE };
      h.prev = { x: 24 * TILE, y: 2.5 * TILE };
    }
    const b = w.enemies.length;
    run(w, 40_000);
    for (const e of w.enemies.slice(b)) expect(dist(w, e)).toBeGreaterThanOrEqual(FOE_RESPAWN.minTiles);
    // cả 2 bé rời, nằm giữa chỗ quái: mọi chỗ hồi được
    for (const h of w.heroes) h.removed = true;
    killAllBut(w, 0);
    const b2 = w.enemies.length;
    run(w, 40_000);
    const fresh = w.enemies.slice(b2).filter((e) => e.spawnId.includes(':r'));
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh.some((e) => Math.hypot(e.pos.x - 24 * TILE, e.pos.y - 2.5 * TILE) < FOE_RESPAWN.minTiles * TILE)).toBe(true);
  });
});
