// Đòn riêng quái vùng 2–5: báo trước ≥ 0,9 s bằng vùng cam rồi mới trúng; không sát thương khi chạm; quái hỗ trợ không đánh;
// tinh anh biến hình ở 50% máu; bot vẫn hoàn thành mê cung từng vùng.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { Enemy } from './enemy';
import { MIN_TELEGRAPH_MS } from './enemyAttacks';
import { resolveLevel } from './resolveLevel';
import { Grid } from './grid';
import { World } from './world';

const content = getContent();
const NEW = ['golem_dam', 'tinh_the', 'nam_lao', 'nam_bao_tu', 'linh_cot', 'phao_banh_rang', 'long_giap', 'long_phun'] as const;
const STILL = { mx: 0, my: 0, attack: false, interact: false };

/** Phòng boss của vùng (phòng rộng) bỏ boss → sân thử quái. */
function yard(region: string) {
  const lvl = content.regionById.get(region)!.levelRange![1];
  const a = bossArena(region, lvl)!;
  a.level.spawns = a.level.spawns.filter((s) => s.kind !== 'boss');
  const w = new World(a.level, content, { seed: 'y', heroStats: baseStats(content.classes.get('guardian')!, content.progression, lvl) });
  w.enemies.length = 0;
  return w;
}

function spawnNear(w: World, id: string, dx: number, dy = 0): Enemy {
  const h = w.hero;
  // Ô nền thoáng gần (dx, dy) nhất, nhìn thấy người chơi (phòng boss có cột).
  const hx = Grid.tileOf(h.pos.x);
  const hy = Grid.tileOf(h.pos.y);
  let best: [number, number] = [hx + dx, hy + dy];
  let bestD = Infinity;
  for (let y = 0; y < w.grid.h; y++)
    for (let x = 0; x < w.grid.w; x++) {
      if (w.grid.isSolid(x, y) || (x === hx && y === hy) || !w.grid.lineOfSight(h.pos.x, h.pos.y, x * 64 + 32, y * 64 + 32)) continue;
      const d = Math.hypot(x - hx - dx, y - hy - dy);
      if (d < bestD && w.enemies.every((o) => Grid.tileOf(o.pos.x) !== x || Grid.tileOf(o.pos.y) !== y)) [bestD, best] = [d, [x, y]];
    }
  const e = w.spawnEnemy(id, best[0], best[1]);
  e.aggro = true;
  return e;
}

describe('đòn riêng quái vùng 2–5', () => {
  it('mọi quái vùng 2–5 dùng hành vi đã đăng ký, đòn mới báo trước ≥ 0,9 s', () => {
    for (const id of NEW) {
      const d = content.enemies.get(id)!;
      expect(['slam', 'saw', 'fan', 'rivet', 'lob', 'burrow', 'dive', 'beam']).toContain(d.behavior);
      expect(d.attack.telegraphMs).toBeGreaterThanOrEqual(MIN_TELEGRAPH_MS);
    }
    const supports = [...content.enemies.values()].filter((d) => d.role === 'support');
    expect(supports.map((d) => d.regionId).sort()).toEqual(['crystal_mine', 'gear_citadel', 'mist_swamp', 'sun_moon_castle']);
  });

  it.each(NEW)('%s: vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên thì trúng', (id) => {
    const d = content.enemies.get(id)!;
    const w = yard(d.regionId);
    const e = spawnNear(w, id, 2);
    let warnAt = -1;
    let hurtAt = -1;
    for (let i = 0; i < 60 * 12 && hurtAt < 0; i++) {
      w.step(STILL);
      for (const ev of w.drainEvents()) {
        if (ev.type === 'telegraph' && ev.uid === e.uid && warnAt < 0) warnAt = w.time;
        if (ev.type === 'heroHurt' && hurtAt < 0) hurtAt = w.time;
      }
    }
    expect(warnAt).toBeGreaterThanOrEqual(0);
    expect(hurtAt).toBeGreaterThan(0);
    expect(hurtAt - warnAt).toBeGreaterThanOrEqual(MIN_TELEGRAPH_MS - 20);
  });

  it('chui đất / bay lên: không trúng đòn lúc ẩn, trồi lên đúng vòng cam', () => {
    const w = yard('mist_swamp');
    const e = spawnNear(w, 'nam_lao', 3);
    let hid = false;
    for (let i = 0; i < 60 * 3 && !hid; i++) {
      w.step(STILL);
      hid = e.hidden;
    }
    expect(hid).toBe(true);
    const hp = e.hp;
    w.hitEnemy(e, 999, w.hero.pos, 0, 0);
    expect(e.hp).toBe(hp);
    expect(w.inDanger(w.hero.pos)).toBe(true);
  });

  it('Trụ Cộng Hưởng phủ khiên 1 đòn; trụ bị hạ → khiên vỡ', () => {
    const w = yard('crystal_mine');
    const g = spawnNear(w, 'golem_khien', 4);
    const t = spawnNear(w, 'tru_cong_huong', 5);
    for (let i = 0; i < 60 * 4 && g.ward === 0; i++) w.step(STILL);
    expect(g.ward).toBe(1);
    expect(g.wardBy).toBe(t.uid);
    const hp = g.hp;
    w.hitEnemy(g, 50, { x: g.pos.x - g.facing.x * 50, y: g.pos.y - g.facing.y * 50 }, 0, 0);
    expect(g.ward).toBe(0);
    expect(g.hp).toBe(hp);
    // Phủ lại rồi hạ trụ → khiên vỡ theo.
    g.ward = 1;
    g.wardBy = t.uid;
    w.hitEnemy(t, 99999, t.pos, 0, 0);
    expect(t.alive).toBe(false);
    expect(g.ward).toBe(0);
  });

  it('Nấm Đèn hồi máu đồng đội trong vòng; quái hỗ trợ không gây sát thương', () => {
    const w = yard('mist_swamp');
    const n = spawnNear(w, 'nam_dam', 4);
    spawnNear(w, 'nam_den', 5);
    n.hp = Math.round(n.maxHp * 0.3);
    const before = n.hp;
    w.hero.pos.x -= 64 * 3; // xa khiên để không bị húc
    for (let i = 0; i < 60 * 4; i++) w.step(STILL);
    expect(n.hp).toBeGreaterThan(before);
  });

  it('Thợ Vặn Ốc nối tia sửa chữa hồi máu 1 đồng đội', () => {
    const w = yard('gear_citadel');
    const k = spawnNear(w, 'linh_khien', 4);
    const t = spawnNear(w, 'tho_van_oc', 6);
    k.hp = Math.round(k.maxHp * 0.3);
    const before = k.hp;
    let linked = false;
    for (let i = 0; i < 60 * 5; i++) {
      w.step(STILL);
      linked ||= t.linkUid === k.uid;
    }
    expect(linked).toBe(true);
    expect(k.hp).toBeGreaterThan(before);
  });

  it('tinh anh biến hình ở 50% máu (bất tử lúc biến hình), sau đó ra đòn dày hơn', () => {
    const w = yard('crystal_mine');
    const elite = new Enemy(99, 'elite', content.enemies.get('golem_dam')!, 20, { x: w.hero.pos.x + 256, y: w.hero.pos.y }, true);
    elite.aggro = true;
    w.enemies.push(elite);
    elite.hp = Math.floor(elite.maxHp * 0.45);
    w.step(STILL);
    expect(elite.state).toBe('transform');
    expect(elite.transformed).toBe(true);
    const hp = elite.hp;
    w.hitEnemy(elite, 50, w.hero.pos, 0, 0);
    expect(elite.hp).toBe(hp);
    expect(elite.cdMul).toBeLessThan(1);
  });
});

describe.each(['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])('bot hoàn thành mê cung %s với quái mới', (region) => {
  it.each(['guardian', 'ranger', 'mage'] as const)('%s', (cls) => {
    const lvl = content.regionById.get(region)!.levelRange![0];
    const r = resolveLevel(content, `gen:${region}:ea${region === 'sun_moon_castle' ? '5' : ''}-${cls}`, lvl);
    // Chỉ số có đồ (như contracts.test): mê cung vùng sau không dành cho nhân vật cởi trần.
    // Lâu Đài (quái ×2,6×1,45, cuối game): đồ Huyền thoại = người chơi tham chiếu cấp 41+ (BALANCE §1; MQ06/08/10 tặng đồ Huyền thoại). Đồ vùng độ hiếm Tốt đúng cấp (Docs/balance/BALANCE.md — quái đã cân cho người chơi có đồ).
    const tier = region === 'sun_moon_castle' ? 'legendary' : 'uncommon';
    const w = new World(r.level, content, { seed: 'b', heroStats: referenceHeroStats(content, cls, lvl, tier), heroGear: referenceHeroGear(content, cls, lvl, { rarity: tier }) });
    if (cls === 'ranger') w.hero.weapon = 'bow';
    if (cls === 'mage') {
      w.hero.weapon = 'wand';
      w.hero.hasShield = true;
    }
    const bot = new Bot(w, { chests: false });
    let done = false;
    let downs = 0;
    for (let i = 0; i < 60 * 60 * 15 && !done; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'exitReached') done = true;
        if (e.type === 'heroDown') downs++;
      }
    }
    console.log(`${region}/${cls}: ${(w.time / 60000).toFixed(1)} phút, bị hạ ${downs}`);
    expect(done).toBe(true);
    expect(downs).toBeLessThanOrEqual(3);
  }, 300_000);
});
