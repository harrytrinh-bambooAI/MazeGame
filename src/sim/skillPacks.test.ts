import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { characterStats } from '@/domain/items/equipment';
import { World } from './world';

const content = getContent();
const mk = (cls: 'guardian' | 'ranger' | 'mage', level: number) => {
  const g = generateMaze({ id: 'sp', regionId: 'forest', seed: 'sp-1', level: 8, params: REGION_MAZE_PARAMS.forest! });
  const w = new World(g.level, content, { seed: 's', heroStats: { ...baseStats(content.classes.get(cls)!, content.progression, level), mana: 9999, hp: 99999 } });
  w.hero.skills = skillsFor(content, cls, level);
  w.hero.mana = 9999;
  return w;
};
const NO = { mx: 0, my: 0, attack: false, interact: false };
const cast = (w: World, key: 'K' | 'L' | 'SPACE') => {
  w.step({ ...NO, skill: key });
  for (let i = 0; i < 120; i++) w.step(NO);
};

describe('gói kỹ năng 20 / 40 / 50', () => {
  it('mở đúng mốc: gói I thay K ở cấp 20, L ở 40, Space ở 50 (không có gói thứ tư)', () => {
    for (const cls of ['guardian', 'ranger', 'mage'] as const) {
      expect(Object.keys(skillsFor(content, cls, 19))).toEqual(['K']);
      expect(skillsFor(content, cls, 19).K!.unlock).toBe('skill_k_intro');
      expect(skillsFor(content, cls, 20).K!.unlock).toBe('pack_1');
      expect(Object.keys(skillsFor(content, cls, 39)).sort()).toEqual(['K']);
      expect(Object.keys(skillsFor(content, cls, 40)).sort()).toEqual(['K', 'L']);
      expect(Object.keys(skillsFor(content, cls, 50)).sort()).toEqual(['K', 'L', 'SPACE']);
    }
  });

  it('Khiên Sao gói I: đỡ đòn phía trước rồi bắn trả', () => {
    const w = mk('guardian', 20);
    cast(w, 'K');
    w.drainEvents();
    w.hero.setFacing(1, 0);
    const hp = w.hero.hp;
    w.damageHero(50, { x: w.hero.pos.x + 100, y: w.hero.pos.y }, 100);
    const ev = w.drainEvents().map((e) => e.type);
    expect(w.hero.hp).toBe(hp);
    expect(ev).toContain('heroBlock');
    expect(ev).toContain('heroShot'); // phản công
  });

  it('Hộ Thần Ánh Sáng (Space): đỡ đòn từ mọi phía', () => {
    const w = mk('guardian', 50);
    cast(w, 'SPACE');
    w.drainEvents();
    w.hero.setFacing(1, 0);
    const hp = w.hero.hp;
    w.damageHero(50, { x: w.hero.pos.x - 100, y: w.hero.pos.y }, 100); // từ phía sau
    expect(w.hero.hp).toBe(hp);
  });

  it('Bước Chân Sấm: lao ra xa nhưng không xuyên tường', () => {
    const w = mk('guardian', 40);
    const g = w.grid;
    const h = w.hero;
    // Đặt vào chỗ có hướng +x trống ≥ 4 ô.
    let p = null as { x: number; y: number } | null;
    for (let y = 1; y < g.h - 1 && !p; y++) for (let x = 1; x < g.w - 6 && !p; x++) if ([0, 1, 2, 3, 4, 5].every((d) => !g.isSolid(x + d, y)) && g.isSolid(x + 6, y)) p = { x, y };
    expect(p).not.toBeNull();
    h.pos = { x: p!.x * 64 + 32, y: p!.y * 64 + 32 };
    h.setFacing(1, 0);
    const x0 = h.pos.x;
    cast(w, 'L');
    expect(h.pos.x - x0).toBeGreaterThan(64 * 2);
    expect(g.isSolid(Math.floor(h.pos.x / 64), p!.y)).toBe(false);
  });

  it.each([['ranger', 'Bẫy Dây Leo'], ['mage', 'Vòng Băng']] as const)('%s · %s: quái trong vùng đi chậm, hết hạn thì trở lại', (cls, _name) => {
    const w = mk(cls, 40);
    w.hero.setFacing(1, 0);
    cast(w, 'L');
    expect(w.slowZones.length).toBe(1);
    const z = w.slowZones[0]!;
    expect(w.slowAt({ x: z.x, y: z.y })).toBeLessThan(1);
    expect(w.slowAt({ x: z.x + 1000, y: z.y })).toBe(1);
    for (let i = 0; i < 60 * 6; i++) w.step(NO);
    expect(w.slowAt({ x: z.x, y: z.y })).toBe(1);
    expect(w.slowZones.length).toBe(0);
  });

  it.each(['ranger', 'mage'] as const)('%s · gói III: ba đợt đòn gây sát thương lên quái trong vùng', (cls) => {
    const w = mk(cls, 50);
    w.hero.setFacing(1, 0);
    const e = w.enemies.find((x) => x.alive)!;
    // Đặt quái ngay giữa vùng rơi.
    const skill = w.hero.skills.SPACE!;
    const ahead = Number(skill.params['aheadTiles']) * 64;
    e.pos = { x: w.hero.pos.x + ahead, y: w.hero.pos.y };
    e.hp = e.maxHp = 1e6;
    w.step({ ...NO, skill: 'SPACE' });
    const ev: string[] = [];
    for (let i = 0; i < 120; i++) {
      w.step(NO);
      for (const x of w.drainEvents()) ev.push(x.type);
    }
    expect(ev.filter((t) => t === 'strike')).toHaveLength(3);
    expect(e.hp).toBeLessThan(e.maxHp);
  });

  it('Tên Xuyên Lá gói I xuyên nhiều quái; Cầu Lửa nổ vùng', () => {
    expect(skillsFor(content, 'ranger', 20).K!.params['pierce']).toBeGreaterThan(5);
    expect(skillsFor(content, 'mage', 20).K!.params['aoeRadius']).toBeGreaterThan(72);
  });

  it('Mưa Sao/Bão Sáng trúng boss', () => {
    const a = bossArena('mist_swamp', 30)!; // boss không chui đất / không có khiên phía trước ở GĐ1
    const w = new World(a.level, content, { seed: 'b', heroStats: { ...baseStats(content.classes.get('mage')!, content.progression, 50), hp: 99999, mana: 9999 } });
    w.hero.skills = skillsFor(content, 'mage', 50);
    const b = w.boss!;
    b.set('idle', 0);
    w.hero.pos = { x: b.pos.x - 3.2 * 64, y: b.pos.y };
    w.hero.setFacing(1, 0);
    const hp = b.hp;
    w.step({ ...NO, skill: 'SPACE' });
    for (let i = 0; i < 90; i++) w.step(NO);
    expect(b.hp).toBeLessThan(hp);
  });

  it('nội tại: mở theo gói, cộng dồn, không đổi trước cấp mở', () => {
    const at = (cls: 'guardian' | 'ranger' | 'mage', level: number) => characterStats(content, { classId: cls, level, equipment: {} }, new Map());
    const base = (cls: 'guardian' | 'ranger' | 'mage', level: number) => baseStats(content.classes.get(cls)!, content.progression, level);
    expect(at('guardian', 19).hp).toBe(base('guardian', 19).hp);
    expect(at('guardian', 20).hp).toBe(Math.round(base('guardian', 20).hp * 1.1));
    expect(at('mage', 20).mana).toBe(Math.round(base('mage', 20).mana * 1.15));
    expect(at('guardian', 50).hp).toBeGreaterThan(Math.round(base('guardian', 50).hp * 1.1)); // gói I + III cộng dồn
    for (const cls of ['guardian', 'ranger', 'mage'] as const) expect(at(cls, 50).speed).toBeLessThanOrEqual(content.classes.get(cls)!.baseSpeed * content.progression.speedMaxMultiplier + 1e-9);
  });
});
