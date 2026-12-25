// TC-M4X-11-2 / 11-4 / 11-5 (US-M4X-11, PD-404, PD-407): một luật cho phòng boss —
// cả đội ngã → phòng đặt lại, boss về mốc HP ĐẦU PHA đang đánh (GĐ1 = 100%), bé về điểm vào, không phạt;
// một bé ngã mà đồng đội còn đứng → cứu/hồi sinh tại chỗ, boss GIỮ NGUYÊN máu, phòng không đặt lại.
// Vàng/túi đồ không nằm trong sim (lớp services giữ): ở đây kiểm sim không phát sự kiện mất đồ/vàng và chìa giữ nguyên.
import { getContent, type ClassId } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { TILE } from './grid';
import { REVIVE_CHANNEL_MS } from './party';
import { NO_INPUT, type HeroInput, type SimEvent } from './types';
import { World } from './world';

const content = getContent();
const CLASSES: ClassId[] = ['guardian', 'ranger', 'mage'];
const BOSSES = [
  ['forest', 'Gấu Rêu'],
  ['crystal_mine', 'Cua Xe Khoan'],
  ['mist_swamp', 'Nấm Lò Phản Ứng'],
  ['gear_citadel', 'Hiệp Sĩ Máy'],
  ['sun_moon_castle', 'Rồng Vành Nhật Thực'],
] as const;
const idle: HeroInput = { ...NO_INPUT };
const lvlOf = (region: string) => content.regionById.get(region)!.levelRange![1];

function world(region: string, classes: ClassId[]) {
  const lv = lvlOf(region);
  const level = bossArena(region, lv)!.level;
  return classes.length === 1
    ? new World(level, content, { seed: `wipe-${region}`, heroStats: referenceHeroStats(content, classes[0]!, lv) })
    : new World(level, content, { seed: `wipe-${region}`, party: classes.map((c) => ({ stats: referenceHeroStats(content, c, lv) })) });
}
/** Hạ một bé (đội ≥ 2 có bảo hiểm chặn một đòn khổng lồ → hạ máu còn 1 trước). */
function knock(w: World, h: World['heroes'][number]) {
  h.iframesUntil = 0;
  if (h.state !== 'down') h.hp = Math.min(h.hp, 1);
  w.damageHero(1e9, w.boss!.pos, 0, h);
}
const LOSS = /gold|coin|loot|drop|lose|lost|penalt/i;

/** Cả đội ngã rồi chạy tới khi đặt lại; trả về sự kiện và HP boss ngay lúc bé đứng dậy. */
function wipe(w: World) {
  for (const h of w.heroes) knock(w, h);
  for (const h of w.heroes) expect(h.state).toBe('down');
  const ev: SimEvent[] = [];
  let hpAtRespawn = -1;
  const frames = Math.ceil(content.combat.hero.respawnMs / (1000 / 60)) + 30;
  for (let i = 0; i < frames && hpAtRespawn < 0; i++) {
    w.step(w.heroes.map(() => idle));
    const got = w.drainEvents();
    ev.push(...got);
    if (got.some((e) => e.type === 'heroRespawn')) hpAtRespawn = w.boss!.hp;
  }
  return { ev, hpAtRespawn };
}
/** Đưa bé ra xa điểm vào để kiểm "bé về điểm vào". */
function moveAway(w: World) {
  for (const h of w.heroes) {
    h.pos = { x: w.boss!.pos.x + 2 * TILE, y: w.boss!.pos.y + 2 * TILE };
    h.prev = { ...h.pos };
  }
}

describe('TC-M4X-11-2 · cả đội ngã ở GĐ1 → boss hồi đầy 100%, bé về điểm vào, không phạt (PD-404, PD-407)', () => {
  const cases = BOSSES.flatMap(([r, n]) => CLASSES.map((c) => [n, r, c] as const));
  it.each(cases)('%s (%s) · %s · 1 bé', (_n, region, cls) => {
    const w = world(region, [cls]);
    const b = w.boss!;
    expect(b.phase).toBe(1);
    // Mất ~nửa máu nhưng vẫn ở GĐ1 (trên mốc GĐ2 của boss này).
    const p2 = b.spec.phases[0]!;
    b.hp = Math.round(b.maxHp * (p2 + (1 - p2) / 2));
    moveAway(w);
    const keys = w.hero.keys;
    const { ev, hpAtRespawn } = wipe(w);
    expect(hpAtRespawn).toBe(b.maxHp);
    expect(b.phase).toBe(1);
    expect(w.hero.pos).toEqual(w.hero.checkpoint);
    expect(w.hero.hp).toBe(w.hero.maxHp);
    expect(w.hero.keys).toBe(keys);
    expect(ev.filter((e) => LOSS.test(e.type))).toEqual([]);
  });

  it.each(BOSSES)('%s (%s) · đội 2 bé cùng ngã ở GĐ1 → 100%, cả hai về điểm vào', (_r, _n) => {
    const region = _r;
    const w = world(region, ['guardian', 'ranger']);
    const b = w.boss!;
    const p2 = b.spec.phases[0]!;
    b.hp = Math.round(b.maxHp * (p2 + (1 - p2) / 2));
    moveAway(w);
    const { ev, hpAtRespawn } = wipe(w);
    expect(ev.some((e) => e.type === 'partyWipe')).toBe(true);
    expect(hpAtRespawn).toBe(b.maxHp);
    for (const h of w.heroes) {
      expect(h.pos).toEqual(h.checkpoint);
      expect(h.state).not.toBe('down');
    }
    expect(ev.filter((e) => LOSS.test(e.type))).toEqual([]);
  });
});

describe('TC-M4X-11-4 · cả đội ngã ở GĐ3 → boss về mốc đầu GĐ3 (Rồng 35%, Nấm/Hiệp Sĩ 30%), không về 100% / mốc GĐ2 (PD-407)', () => {
  const CASES = [
    ['sun_moon_castle', 0.35, 0.7],
    ['mist_swamp', 0.3, 0.65],
    ['gear_citadel', 0.3, 0.65],
  ] as const;
  const cases = CASES.flatMap(([r, p3, p2]) => CLASSES.map((c) => [r, p3, p2, c] as const));
  it.each(cases)('%s · mốc GĐ3 %s (không về %s) · %s', (region, p3, p2, cls) => {
    const w = world(region, [cls]);
    const b = w.boss!;
    b.restorePhase(w, 3);
    expect(b.phase).toBe(3);
    b.hp = Math.round(b.maxHp * (p3 - 0.1)); // đã mất thêm máu trong GĐ3
    moveAway(w);
    const keys = w.hero.keys;
    const { ev, hpAtRespawn } = wipe(w);
    expect(b.phase).toBe(3);
    expect(hpAtRespawn).toBe(Math.round(b.maxHp * p3));
    expect(hpAtRespawn).not.toBe(b.maxHp);
    expect(hpAtRespawn).not.toBe(Math.round(b.maxHp * p2));
    expect(w.hero.pos).toEqual(w.hero.checkpoint);
    expect(w.hero.keys).toBe(keys);
    expect(ev.filter((e) => LOSS.test(e.type))).toEqual([]);
  });
});

describe('TC-M4X-11-5 · một bé ngã, đồng đội còn đứng → cứu tại chỗ, boss GIỮ NGUYÊN máu, phòng không đặt lại (PD-407)', () => {
  // Rồng có 3 GĐ → kiểm GĐ1/2/3; nghề: chỗ 0 (người cứu) đổi theo 3 nghề.
  const cases = [1, 2, 3].flatMap((ph) => CLASSES.map((c) => [ph, c] as const));
  it.each(cases)('Rồng GĐ%s · người cứu %s', (phase, cls) => {
    const other: ClassId = cls === 'guardian' ? 'mage' : 'guardian';
    const w = world('sun_moon_castle', [cls, other]);
    const b = w.boss!;
    if (phase > 1) b.restorePhase(w, phase);
    const top = phase === 1 ? 1 : b.spec.phases[phase - 2]!;
    const floor = phase === 3 ? 0 : b.spec.phases[phase - 1]!;
    b.hp = Math.round(b.maxHp * (floor + (top - floor) / 2)); // đã mất máu so với mốc đầu pha, chưa sang pha sau
    const hp0 = b.hp;
    const [up, down] = [w.heroes[0]!, w.heroes[1]!];
    // Hai bé đứng sát nhau, xa điểm vào.
    moveAway(w);
    down.pos = { x: up.pos.x + 30, y: up.pos.y };
    down.prev = { ...down.pos };
    const fell = { ...down.pos };
    knock(w, down);
    expect(down.state).toBe('down');
    const ev: SimEvent[] = [];
    const frames = Math.ceil(REVIVE_CHANNEL_MS / (1000 / 60)) + 10;
    for (let i = 0; i < frames && down.state === 'down'; i++) {
      up.iframesUntil = w.time + 1e6; // bé còn đứng không bị boss hạ giữa chừng
      up.hp = up.maxHp;
      w.step([{ ...idle, revive: true }, idle]);
      ev.push(...w.drainEvents());
    }
    expect(down.state).not.toBe('down');
    expect(ev.find((e) => e.type === 'heroRevived')).toMatchObject({ seat: 1, by: 0 });
    expect(ev.some((e) => e.type === 'partyWipe' || e.type === 'heroRespawn')).toBe(false);
    expect(b.hp).toBe(hp0);
    expect(b.phase).toBe(phase);
    // Hồi sinh tại chỗ: không bị đưa về điểm vào.
    expect(Math.hypot(down.pos.x - fell.x, down.pos.y - fell.y)).toBeLessThan(TILE);
    expect(Math.hypot(down.pos.x - down.checkpoint.x, down.pos.y - down.checkpoint.y)).toBeGreaterThan(TILE);
    expect(ev.filter((e) => LOSS.test(e.type))).toEqual([]);
  });
});
