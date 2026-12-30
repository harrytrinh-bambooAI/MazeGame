// MONSTER-MECHANICS (K-251227-214): đòn chí tử, pha vô địch, hồi máu ngoài trận — chỉ khi ván bật creepLive (golden/bot cũ không đổi).
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { Enemy } from './enemy';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const LR = content.combat.liveRules;
const W = 25;
const H = 13;
const ROWS = Array.from({ length: H }, (_, y) => (y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : '.')).join('') + '#'));
const room = (live: boolean) => {
  const stats = referenceHeroStats(content, 'guardian', 23, undefined, undefined, true);
  return new World(parseAsciiLevel('t', 'forest', 3, ROWS), content, { seed: 'lr', heroStats: stats, heroKit: kitCombat(content, 'guardian', 23), classKit: true, creepLive: live });
};
const run = (w: World, ms: number, inp = NO_INPUT) => {
  const evs: any[] = [];
  for (let t = 0; t < ms; t += STEP_MS) {
    w.step(inp);
    evs.push(...w.drainEvents());
  }
  return evs;
};

describe('hồi máu ngoài trận (creepLive)', () => {
  it('trúng đòn: không hồi trong regenIdleMs, sau đó 0,5%/s; cờ tắt: 1%/s mọi lúc', () => {
    const w = room(true);
    w.enemies.length = 0;
    w.hero.pos = { x: w.hero.pos.x + 500, y: w.hero.pos.y }; // rời điểm xuất phát (điểm an toàn hồi đầy)
    w.hero.hp = Math.round(w.hero.maxHp * 0.5);
    w.hero.lastCombatAt = w.time;
    const hp0 = w.hero.hp;
    run(w, LR.regenIdleMs - 500);
    expect(w.hero.hp).toBe(hp0);
    run(w, 500 + 10000);
    const gain = (w.hero.hp - hp0) / w.hero.maxHp;
    expect(gain).toBeGreaterThan(0.004 * 10 * 0.8);
    expect(gain).toBeLessThan(0.0055 * 10 * 1.1);
    const off = room(false);
    off.enemies.length = 0;
    off.hero.pos = { x: off.hero.pos.x + 500, y: off.hero.pos.y };
    off.hero.hp = Math.round(off.hero.maxHp * 0.5);
    run(off, 5000);
    expect((off.hero.hp - Math.round(off.hero.maxHp * 0.5)) / off.hero.maxHp).toBeGreaterThan(0.04);
  });
});

describe('đòn chí tử', () => {
  const arena = () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 'b', heroStats: referenceHeroStats(content, 'guardian', 10, undefined, undefined, true), classKit: true, creepLive: true });
    return w;
  };
  it('boss: trạng thái đòn chí tử có báo trước ≥ lethalMs và hạ ngay mọi chặn (khiên, bất tử, giáp)', () => {
    const w = arena();
    const b = w.boss!;
    b.set('telegraph_cannon', w.time, 800);
    expect(b.stateUntil - b.stateSince).toBeGreaterThanOrEqual(LR.lethalMs);
    expect(b.lethalNow).toBe(true);
    b.set('slam', w.time, 800);
    expect(b.lethalNow).toBe(false);
    b.lethalReadyAt = 0;
    b.set('telegraph_cannon', w.time, 800);
    const h = w.hero;
    h.gearShield = 500;
    h.gearShieldUntil = w.time + 5000;
    h.iframesUntil = w.time + 5000;
    h.hasShield = true;
    (w as unknown as { bossTurn: boolean }).bossTurn = true;
    w.damageHero(1, b.pos, 0, h);
    expect(h.hp).toBe(0);
    expect(h.state).toBe('down');
    expect(w.drainEvents().some((e) => e.type === 'heroHurt' && e.lethal)).toBe(true);
  });
  it('boss: cờ tắt không có chí tử, đổi pha không kéo dài; cờ bật boss dày máu / đau hơn', () => {
    const off = new World(bossArena('forest', 10)!.level, content, { seed: 'b', heroStats: referenceHeroStats(content, 'guardian', 10), classKit: true });
    const on = arena();
    off.boss!.set('telegraph_cannon', 0, 800);
    expect(off.boss!.lethalNow).toBe(false);
    expect(on.boss!.maxHp).toBe(Math.round(off.boss!.maxHp * LR.bossHp));
    expect(on.boss!.atk).toBeGreaterThanOrEqual(Math.round(off.boss!.atk * LR.bossAtk)); // 0.7.11: sàn 1,5× quái mạnh nhất có thể nâng thêm
  });
  it('tinh anh: Đòn Đỏ báo vòng đỏ rồi hạ ai đứng trong vòng; ai ra khỏi vòng thì sống', () => {
    for (const dodge of [false, true]) {
      const w = room(true);
      w.enemies.length = 0;
      const def = [...content.enemies.values()].find((d) => d.regionId === 'forest' && d.atk.perLevel > 0)!;
      const e = new Enemy(900, 'el', def, 10, { x: w.hero.pos.x + 70, y: w.hero.pos.y }, true);
      e.applyParty(w.scale, w.creep);
      e.cooldownUntil = 1e9; // chỉ đo Đòn Đỏ, không đòn thường
      e.hp = e.maxHp = 1e9;
      w.enemies.push(e);
      e.aggro = true;
      e.nextLethalAt = w.time + 100;
      let warned = false;
      let hurt = false;
      for (let t = 0; t < 8000 && !hurt; t += STEP_MS) {
        if (dodge && e.lethalAt > 0) w.hero.pos = { x: e.pos.x - LR.eliteLethalRadius * 3, y: e.pos.y };
        w.step(NO_INPUT);
        for (const ev of w.drainEvents()) {
          if (ev.type === 'telegraph' && ev.lethal) {
            warned = true;
            expect(ev.durationMs).toBeGreaterThanOrEqual(LR.eliteLethalMs);
          }
          if (ev.type === 'heroHurt' && ev.lethal) hurt = true;
        }
      }
      expect(warned).toBe(true);
      expect(hurt).toBe(!dodge);
    }
  });
  it('tinh anh: khiên tạm bất tử ở 66% máu, đòn bị chặn, hết giờ lại nhận đòn', () => {
    const w = room(true);
    w.enemies.length = 0;
    const def = [...content.enemies.values()].find((d) => d.regionId === 'forest' && d.atk.perLevel > 0)!;
    const e = new Enemy(901, 'el2', def, 10, { x: w.hero.pos.x + 800, y: w.hero.pos.y }, true);
    e.applyParty(w.scale, w.creep);
    w.enemies.push(e);
    e.hp = Math.floor(e.maxHp * 0.6);
    run(w, 200);
    expect(e.invulUntil).toBeGreaterThan(w.time);
    const hp = e.hp;
    w.hitEnemy(e, 1e6, w.hero.pos, 0, 0);
    expect(e.hp).toBe(hp);
    run(w, LR.eliteShieldMs + 200);
    w.hitEnemy(e, 10, w.hero.pos, 0, 0);
    expect(e.hp).toBeLessThan(hp);
  });
});

describe('0.7.9 phần 2: bảng đòn, trần boss, lộ lõi, chí tử cuối pha', () => {
  it('quái 💨 công ×heavyMul và báo trước theo bảng; cờ tắt giữ nguyên', () => {
    const on = room(true);
    const off = room(false);
    for (const id of ['golem_dam', 'moss_wolf']) {
      const def = content.enemies.get(id)!;
      const mk = (w: World) => {
        const e = new Enemy(1, id, def, 10, { x: 100, y: 100 });
        e.applyParty(w.scale, w.creep);
        return e;
      };
      const a = mk(on);
      const b = mk(off);
      expect(a.teleMs).toBe(LR.telegraphMs[id]);
      expect(b.teleMs).toBe(def.attack.telegraphMs);
      if (LR.heavyEnemies.includes(id)) expect(a.atk).toBeGreaterThanOrEqual(Math.round(b.atk * LR.heavyMul * content.combat.creepLiveScale.atk * 0.99));
    }
  });
  it('trần đòn boss ở vùng bossHitCap theo liveRules.bossHitPct', () => {
    const w = new World(bossArena('mist_swamp', 30)!.level, content, { seed: 'c', heroStats: referenceHeroStats(content, 'guardian', 30, undefined, undefined, true), classKit: true, creepLive: true });
    const h = w.hero;
    h.hasShield = false;
    (w as unknown as { bossTurn: boolean }).bossTurn = true;
    w.boss!.set('slam', w.time, 100);
    w.damageHero(1e9, w.boss!.pos, 0, h);
    expect(h.maxHp - h.hp).toBe(Math.floor(h.maxHp * LR.bossHitPct));
  });
  it('đổi pha: cuối pha vô địch có vòng chí tử (hạ ai đứng gần), rồi lộ lõi nhận ×exposedDamageMul', () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 'd', heroStats: referenceHeroStats(content, 'guardian', 10, undefined, undefined, true), classKit: true, creepLive: true });
    const b = w.boss!;
    b.hp = b.maxHp;
    w.hero.pos = { x: b.pos.x + 40, y: b.pos.y };
    w.drainEvents();
    b.set('phase_change', w.time, 3000);
    let warned = false;
    let down = false;
    for (let t = 0; t < 3300 && !down; t += STEP_MS) {
      w.step(NO_INPUT);
      for (const e of w.drainEvents()) {
        if (e.type === 'telegraph' && e.lethal) warned = true;
        if (e.type === 'heroDown') down = true;
      }
    }
    expect(warned).toBe(true);
    expect(down).toBe(true);
    expect(b.liveExposedUntil).toBeGreaterThan(w.time);
    const before = b.hp;
    b.state = 'idle';
    b.takeHit(w, 100, 0);
    const hit = before - b.hp;
    b.liveExposedUntil = 0;
    const before2 = b.hp;
    b.takeHit(w, 100, 0);
    expect(hit).toBeGreaterThan(before2 - b.hp);
  });
});

describe('hồi chiêu đòn chí tử (K-220)', () => {
  it('đòn chí tử thứ hai trong thời gian hồi chỉ là đòn mạnh (không chí tử); hết hồi thì chí tử lại', () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 'cd', heroStats: referenceHeroStats(content, 'guardian', 10, undefined, undefined, true), classKit: true, creepLive: true });
    const b = w.boss!;
    b.set('telegraph_cannon', 1000, 800);
    expect(b.lethalNow).toBe(true);
    expect(b.lethalReadyAt).toBe(1000 + Math.max(800, LR.lethalMs) + LR.lethalCdMs);
    b.set('telegraph_cannon', 1000 + 3000, 800);
    expect(b.lethalNow).toBe(false);
    b.set('telegraph_cannon', b.lethalReadyAt + 1, 800);
    expect(b.lethalNow).toBe(true);
  });
});
