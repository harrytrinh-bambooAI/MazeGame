import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { Tile, TILE } from './grid';
import { World } from './world';

const content = getContent();
function world(cls: 'guardian' | 'ranger' | 'mage' = 'guardian') {
  const w = new World(bossArena('gear_citadel', 40)!.level, content, { seed: `kn-${cls}`, heroStats: referenceHeroStats(content, cls, 40) });
  w.hero.skills = skillsFor(content, cls, 40);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') w.hero.weapon = 'wand';
  return w;
}
const NO = { mx: 0, my: 0, attack: false, interact: false };

describe('Hiệp Sĩ Máy — khiên, tường đổi chỗ, phòng xoay', () => {
  it('GĐ1: khiên chặn đòn từ phía trước, đánh sau lưng thì trúng', () => {
    const w = world();
    const b = w.boss!;
    b.set('recover', 0, 60_000);
    b.face(0, 1); // nhìn xuống
    const hp = b.hp;
    w.hero.pos = { x: b.pos.x, y: b.pos.y + 70 };
    expect(b.takeHit(w, 500)).toBe(0);
    w.hero.pos = { x: b.pos.x, y: b.pos.y - 70 };
    expect(b.takeHit(w, 500)).toBeGreaterThan(0);
    expect(b.hp).toBeLessThan(hp);
  });

  it('GĐ2: tường đổi chỗ theo chu kỳ, không đóng lên người chơi', () => {
    const w = world();
    const b = w.boss!;
    const a = w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'w');
    const v = w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'v');
    (b as unknown as { onPhase(w: World, p: number): void }).onPhase(w, 2);
    b.phase = 2;
    expect(a.every((s) => w.grid.get(s.tx, s.ty) === Tile.Gate)).toBe(true);
    b.set('recover', w.time, 60_000);
    // Người chơi đứng trên ô B → lần đổi bị hoãn.
    w.hero.pos = { x: (v[0]!.tx + 0.5) * TILE, y: (v[0]!.ty + 0.5) * TILE };
    for (let i = 0; i < 60 * 9; i++) { w.hero.hp = w.hero.maxHp; w.step(NO); }
    expect(v.every((s) => w.grid.get(s.tx, s.ty) === Tile.Floor)).toBe(true);
    w.hero.pos = { x: 10.5 * TILE, y: 11.5 * TILE };
    for (let i = 0; i < 60; i++) { w.hero.hp = w.hero.maxHp; w.step(NO); }
    expect(v.every((s) => w.grid.get(s.tx, s.ty) === Tile.Gate)).toBe(true);
    expect(a.every((s) => w.grid.get(s.tx, s.ty) === Tile.Floor)).toBe(true);
  });

  it('GĐ3: sàn xoay kéo người chơi ở vành ngoài theo chiều kim đồng hồ', () => {
    const w = world();
    const b = w.boss!;
    b.phase = 3;
    b.set('recover', 0, 60_000);
    w.hero.pos = { x: b.home.x + 6 * TILE, y: b.home.y };
    const push = b.heroPush(w, w.hero)!;
    expect(push.y).toBeGreaterThan(0); // bên phải tâm → kéo xuống (chiều kim đồng hồ trên màn hình)
    w.hero.pos = { x: b.home.x + 2 * TILE, y: b.home.y };
    expect(b.heroPush(w, w.hero)).toBeNull();
  });

  it.each(['guardian', 'ranger', 'mage'] as const)('bot %s thắng, có quỳ nạp lõi ở GĐ3', (cls) => {
    const w = world(cls);
    const bot = new Bot(w);
    let kneels = 0;
    let done = false;
    for (let i = 0; i < 60 * 60 * 10 && !done; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'bossStunned' && w.boss!.phase === 3) kneels++;
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(done).toBe(true);
    expect(kneels).toBeGreaterThanOrEqual(1);
  });
});
