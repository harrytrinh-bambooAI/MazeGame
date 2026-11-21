import { getContent, type ClassId } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { baseStats } from '@/domain/character/stats';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import type { HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { NO_INPUT, type HeroInput, type SimEvent } from './types';
import { World } from './world';

const content = getContent();

function hero(rows: string[], classId: ClassId, weapon: HeroWeapon, level = 5, shield = false) {
  const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: 's', heroStats: baseStats(content.classes.get(classId)!, content.progression, level) });
  w.hero.weapon = weapon;
  w.hero.hasShield = shield;
  w.hero.skills = skillsFor(content, classId, level);
  w.step(NO_INPUT); // điểm an toàn đầu màn
  w.drainEvents();
  return w;
}
function run(w: World, n: number, input: HeroInput | ((i: number) => HeroInput)) {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(typeof input === 'function' ? input(i) : input);
    ev.push(...w.drainEvents());
  }
  return ev;
}

describe('đánh xa', () => {
  it('cung bắn trúng quái ở xa (ngắm hỗ trợ), đạn không xuyên tường', () => {
    const w = hero(['###########', '#.........#', '#.P.....W.#', '#.........#', '###########'], 'ranger', 'bow');
    w.enemies[0]!.cooldownUntil = 1e9;
    w.hero.setFacing(1, 0.3);
    const ev = run(w, 60, (i) => ({ ...NO_INPUT, attack: i === 0 }));
    expect(ev.some((e) => e.type === 'heroShot')).toBe(true);
    expect(ev.some((e) => e.type === 'enemyHit')).toBe(true);
    const w2 = hero(['###########', '#....#....#', '#.P..#..W.#', '#....#....#', '###########'], 'ranger', 'bow');
    w2.hero.setFacing(1, 0);
    const ev2 = run(w2, 60, (i) => ({ ...NO_INPUT, attack: i === 0 }));
    expect(ev2.some((e) => e.type === 'enemyHit')).toBe(false);
  });

  it('gậy phép, súng, quyền trượng đều bắn được', () => {
    for (const [cls, weapon] of [['mage', 'wand'], ['ranger', 'gun'], ['mage', 'scepter']] as const) {
      const w = hero(['#########', '#.P...W.#', '#########'], cls, weapon);
      w.enemies[0]!.cooldownUntil = 1e9;
      w.hero.setFacing(1, 0);
      expect(run(w, 60, (i) => ({ ...NO_INPUT, attack: i === 0 })).some((e) => e.type === 'enemyHit'), weapon).toBe(true);
    }
  });
});

describe('kỹ năng K', () => {
  it('cấp 2 chưa có K → báo khóa; cấp 3 dùng được, trừ mana, có hồi chiêu', () => {
    const w = hero(['#########', '#.P...W.#', '#########'], 'mage', 'wand', 2);
    expect(run(w, 2, { ...NO_INPUT, skill: 'K' }).some((e) => e.type === 'skillFail')).toBe(true);
    const w3 = hero(['#########', '#.P...W.#', '#########'], 'mage', 'wand', 3);
    const mana0 = w3.hero.mana;
    const ev = run(w3, 3, (i) => ({ ...NO_INPUT, skill: i === 0 ? 'K' : null }));
    expect(ev.some((e) => e.type === 'skillCast')).toBe(true);
    expect(w3.hero.mana).toBeLessThan(mana0);
    run(w3, 40, NO_INPUT);
    expect(run(w3, 2, { ...NO_INPUT, skill: 'K' }).some((e) => e.type === 'skillFail' && e.reason === 'cooldown')).toBe(true);
  });

  it('Tia Lửa nổ vùng trúng nhiều quái đứng sát nhau', () => {
    const w = hero(['##########', '#.P....WW#', '##########'], 'mage', 'wand', 3);
    for (const e of w.enemies) e.freezeUntil = 1e9;
    w.hero.setFacing(1, 0);
    const ev = run(w, 90, (i) => ({ ...NO_INPUT, skill: i === 0 ? 'K' : null }));
    const hitUids = new Set(ev.filter((e) => e.type === 'enemyHit').map((e) => (e as { uid: number }).uid));
    expect(hitUids.size).toBe(2);
  });

  it('Khiên Sao chặn đòn phía trước', () => {
    const w = hero(['#########', '#.P..W..#', '#########'], 'guardian', 'sword', 3, true);
    w.hero.setFacing(1, 0);
    run(w, 2, (i) => ({ ...NO_INPUT, skill: i === 0 ? 'K' : null }));
    run(w, 20, NO_INPUT);
    const hp = w.hero.hp;
    w.damageHero(30, { x: w.hero.pos.x + 64, y: w.hero.pos.y }, 300);
    expect(w.hero.hp).toBe(hp);
  });

  it('cầm khiên tự đỡ đòn trực diện (ít sát thương hơn), đòn sau lưng thì không', () => {
    const w = hero(['#########', '#.P.....#', '#########'], 'guardian', 'sword', 5, true);
    w.hero.setFacing(1, 0);
    const hp0 = w.hero.hp;
    w.damageHero(40, { x: w.hero.pos.x + 64, y: w.hero.pos.y }, 300);
    const front = hp0 - w.hero.hp;
    const w2 = hero(['#########', '#.P.....#', '#########'], 'guardian', 'sword', 5, true);
    w2.hero.setFacing(1, 0);
    w2.damageHero(40, { x: w2.hero.pos.x - 64, y: w2.hero.pos.y }, 300);
    const back = hp0 - w2.hero.hp;
    expect(front).toBeLessThan(back);
  });
});

describe('3 nghề đều qua được mê cung Rừng (bot)', () => {
  for (const [cls, weapon, shield] of [['guardian', 'sword', true], ['ranger', 'bow', false], ['mage', 'wand', true]] as const) {
    it(`${cls}`, () => {
      let downs = 0;
      const times: number[] = [];
      for (let i = 0; i < 8; i++) {
        const g = generateMaze({ id: 'c', regionId: 'forest', seed: `cls-${i}`, level: 2, params: REGION_MAZE_PARAMS.forest! });
        const w = new World(g.level, content, { seed: `x${i}`, heroStats: referenceHeroStats(content, cls, 2, 'common') });
        w.hero.weapon = weapon;
        w.hero.hasShield = shield;
        const bot = new Bot(w);
        let done = false;
        for (let t = 0; t < 60 * 60 * 10 && !done; t++) {
          w.step(bot.input());
          for (const e of w.drainEvents()) {
            if (e.type === 'exitReached') done = true;
            if (e.type === 'heroDown') downs++;
          }
        }
        expect(done, `${cls} seed ${i}`).toBe(true);
        times.push(w.time / 60000);
      }
      console.log(`${cls}: TB ${(times.reduce((a, b) => a + b) / times.length).toFixed(1)} phút, bị hạ ${downs}/8 màn`);
      expect(downs).toBeLessThanOrEqual(4);
    });
  }
});

describe('pet', () => {
  for (const kind of content.pets.pets.map((p) => p.id)) {
    it(`${kind}: bám theo qua mê cung, cộng vùng sáng, báo bí mật`, () => {
      const g = generateMaze({ id: 'p', regionId: 'forest', seed: `pet-${kind}`, level: 2, params: REGION_MAZE_PARAMS.forest! });
      const w = new World(g.level, content, { seed: 'x', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 10), petId: kind });
      w.hero.weapon = 'sword';
      const bot = new Bot(w);
      let maxGap = 0;
      const seen = new Set<string>();
      let done = false;
      for (let t = 0; t < 60 * 60 * 8 && !done; t++) {
        w.step(bot.input());
        for (const e of w.drainEvents()) {
          seen.add(e.type);
          if (e.type === 'exitReached') done = true;
        }
        maxGap = Math.max(maxGap, Math.hypot(w.pet!.pos.x - w.hero.pos.x, w.pet!.pos.y - w.hero.pos.y));
      }
      expect(done).toBe(true);
      expect(maxGap / 64).toBeLessThan(7.5); // không bao giờ lạc xa (dịch chuyển bắt kịp)
      expect(seen.has('petAlert')).toBe(true);
    });
  }
});
