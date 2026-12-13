import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { Tile, TILE } from './grid';
import { villageLevel } from './village';
import { World } from './world';

const content = getContent();

function world(cls: 'guardian' | 'ranger' | 'mage') {
  const w = new World(bossArena('mist_swamp', 30)!.level, content, { seed: `mush-${cls}`, heroStats: referenceHeroStats(content, cls, 30) });
  w.hero.skills = skillsFor(content, cls, 30);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') w.hero.weapon = 'wand';
  return w;
}

describe('Nấm Lò Phản Ứng — sương + đèn, cầu sập, bùn tím', () => {
  it.each(['guardian', 'ranger', 'mage'] as const)('bot %s thắp 3 đèn, nối 2 cầu rồi thắng', (cls) => {
    const w = world(cls);
    const bot = new Bot(w);
    const fx: Record<string, number> = {};
    let fogRadius = Infinity;
    let done = false;
    for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
      w.step(bot.input());
      if (w.boss!.phase === 2 && w.boss!.tip(w)?.startsWith('Sương')) fogRadius = Math.min(fogRadius, w.visionRadius);
      for (const e of w.drainEvents()) {
        if (e.type === 'bossFx') fx[e.fx] = (fx[e.fx] ?? 0) + 1;
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(done).toBe(true);
    expect(fx.lamp_on).toBe(3);
    expect(fx.fog_clear).toBe(1);
    expect(fx.bridge_fix).toBe(2);
    expect(fogRadius).toBeLessThanOrEqual(5);
  });

  it('nước chặn đường đi nhưng không chặn tầm nhìn', () => {
    const w = world('guardian');
    let pit: [number, number] | null = null;
    for (let y = 0; y < w.grid.h && !pit; y++) for (let x = 0; x < w.grid.w; x++) if (w.grid.get(x, y) === Tile.Pit) { pit = [x, y]; break; }
    expect(pit).not.toBeNull();
    expect(w.grid.isSolid(pit![0], pit![1])).toBe(true);
    expect(w.grid.blocksSight(pit![0], pit![1])).toBe(false);
  });

  it('bùn tím làm người chơi chậm một nửa, tan sau 6 s', () => {
    const w = world('guardian');
    const b = w.boss! as unknown as { mud: { x: number; y: number; r: number; until: number }[] };
    b.mud.push({ x: w.hero.pos.x, y: w.hero.pos.y, r: 60, until: w.time + 6000 });
    expect(w.boss!.heroSpeedMul(w, w.hero.pos)).toBe(0.5);
    expect(w.boss!.heroSpeedMul(w, { x: w.hero.pos.x + 200, y: w.hero.pos.y })).toBe(1);
  });
});

// ---------------------------------------------------------------- Lô 4 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven
// Ca có mã TC-M4SWAMP-xx-y trong tên. Nhảy thẳng tới pha bằng restorePhase (giống bản lưu giữa trận), boss tỉnh bằng set('recover').
type MushPriv = {
  beginCustom(w: World, mv: string, ux: number, uy: number): boolean;
  crossDirs: { x: number; y: number }[];
  waveGap: { x: number; y: number };
  fixed: Set<string>;
  lit: Set<string>;
};
const priv = (w: World) => w.boss! as unknown as MushPriv;
const idle = { mx: 0, my: 0, attack: false, interact: false };
/** Bước n khung, giữ bé đứng yên tại `at` (nếu có) và đầy máu; trả mọi sự kiện. */
function hold(w: World, frames: number, at?: { x: number; y: number }) {
  const out: ReturnType<World['drainEvents']> = [];
  for (let i = 0; i < frames; i++) {
    if (at) w.hero.pos = { ...at };
    w.hero.hp = w.hero.maxHp;
    w.step(idle);
    out.push(...w.drainEvents());
  }
  return out;
}
/** Boss ở pha `phase`, tỉnh, nghỉ dài (không tự ra đòn trong lúc đo). */
function atPhase(phase: number) {
  const w = world('guardian');
  const b = w.boss!;
  b.restorePhase(w, phase);
  b.hp = b.phaseHp(phase);
  b.set('recover', w.time, 600_000);
  w.drainEvents();
  return w;
}
const tc = (s: { tx: number; ty: number }) => ({ x: (s.tx + 0.5) * TILE, y: (s.ty + 0.5) * TILE });
const angle = (d: { x: number; y: number }) => (Math.atan2(d.y, d.x) * 180) / Math.PI;

describe('Nấm Lò Phản Ứng · Lô 4 (TC-M4SWAMP-16..18)', () => {
  it('TC-M4SWAMP-16-1 Lốc Bào Tử GĐ2: 2 dải chéo (4 tia vuông góc), báo trước bằng vệt cam, xoay 45° mỗi lần; vùng sáng trong sương 5 ô', () => {
    const w = atPhase(2);
    const b = w.boss!;
    expect(b.phase).toBe(2);
    expect(b.visionCap(w)).toBe(5);
    hold(w, 2);
    expect(w.visionRadius).toBeLessThanOrEqual(5);
    priv(w).beginCustom(w, 'cross', 1, 0);
    const t1 = w.drainEvents().filter((e) => e.type === 'telegraph');
    const d1 = priv(w).crossDirs.map(angle);
    expect(t1).toHaveLength(4);
    expect(t1.every((e) => e.type === 'telegraph' && e.shape.type === 'lane' && e.durationMs >= 1000)).toBe(true);
    // 4 tia cách nhau 90° = 2 dải chéo xuyên qua boss.
    for (let i = 1; i < 4; i++) expect(((d1[i]! - d1[0]! + 360) % 360)).toBeCloseTo(90 * i, 3);
    priv(w).beginCustom(w, 'cross', 1, 0);
    const d2 = priv(w).crossDirs.map(angle);
    expect(((d2[0]! - d1[0]! + 360) % 360)).toBeCloseTo(45, 3);
  });

  it.fails('TC-M4SWAMP-16-1 BUG? dải Lốc quay liên tục 1 vòng/8 s (code: xoay nhảy 45° mỗi lần ra đòn, hướng đứng yên trong lúc báo)', () => {
    const w = atPhase(2);
    priv(w).beginCustom(w, 'cross', 1, 0);
    const a0 = angle(priv(w).crossDirs[0]!);
    w.boss!.set('telegraph_cross', w.time, 8000); // giữ đòn 2 s rồi đo hướng
    hold(w, 120);
    const a1 = angle(priv(w).crossDirs[0]!);
    // 1 vòng/8 s → 2 s quay 90°.
    expect(((a1 - a0 + 360) % 360)).toBeCloseTo(90, 0);
  });

  it('TC-M4SWAMP-16-2 đứng cạnh đèn 1,0 s thì thắp; đèn đã thắp giữ nguyên; đủ 3 đèn sương tan, cánh kẹt 3,0 s', () => {
    const w = atPhase(2);
    const lamps = w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'l');
    expect(lamps).toHaveLength(3);
    // 0,8 s chưa đủ → chưa thắp.
    let ev = hold(w, 48, tc(lamps[0]!));
    expect(ev.filter((e) => e.type === 'bossFx' && e.fx === 'lamp_on')).toHaveLength(0);
    ev = hold(w, 20, tc(lamps[0]!));
    expect(ev.filter((e) => e.type === 'bossFx' && e.fx === 'lamp_on')).toHaveLength(1);
    // Rời đèn: vẫn thắp.
    hold(w, 60, { x: w.boss!.pos.x, y: w.boss!.pos.y + 3 * TILE });
    expect(priv(w).lit.has(lamps[0]!.id)).toBe(true);
    hold(w, 66, tc(lamps[1]!));
    ev = hold(w, 66, tc(lamps[2]!));
    expect(ev.some((e) => e.type === 'bossFx' && e.fx === 'fog_clear')).toBe(true);
    expect(w.boss!.state).toBe('stuck');
    expect(w.boss!.stateUntil - w.time).toBeGreaterThan(2900);
    expect(w.boss!.stateUntil - w.time).toBeLessThanOrEqual(3000);
    expect(w.boss!.visionCap(w)).toBeNull();
    expect(w.boss!.exposed).toBe(true);
  });

  it('TC-M4SWAMP-17-1 Sóng Bùn GĐ3: 5 lần đều chừa 1 khe (bé đứng ở khe không trúng) và báo trước ≥ 1,0 s', () => {
    const w = atPhase(3);
    const b = w.boss!;
    for (let k = 0; k < 5; k++) {
      priv(w).beginCustom(w, 'wave', 0, 1);
      const t = w.drainEvents().filter((e) => e.type === 'telegraph');
      expect(t).toHaveLength(1);
      const e = t[0]!;
      expect(e.type === 'telegraph' && e.durationMs).toBeGreaterThanOrEqual(1000);
      expect(e.type === 'telegraph' && e.shape.type === 'ring' && e.shape.gap && e.shape.gap.deg).toBeGreaterThan(0);
      // Đứng ở khe, cách boss 4 ô → không mất máu khi sóng nổ; đứng lệch 180° → trúng.
      const g = priv(w).waveGap;
      const safe = { x: b.pos.x + g.x * 4 * TILE, y: b.pos.y + g.y * 4 * TILE };
      w.hero.pos = { ...safe };
      w.hero.hp = w.hero.maxHp;
      b.set('telegraph_wave', w.time, 0);
      const hp0 = w.hero.hp;
      w.step(idle);
      w.drainEvents();
      expect(w.hero.hp).toBe(hp0);
      b.set('recover', w.time, 600_000);
    }
  });

  it('TC-M4SWAMP-17-2 đứng ô lime 2,0 s nối 1 đoạn; nối đủ 2 đoạn → cánh khựng 4,0 s, sát thương lõi ×1,5; cầu đã nối không sập lại (kể cả khi cả đội ngã, boss về mốc 30% — PD-407)', () => {
    const w = atPhase(3);
    const b = w.boss!;
    const bridges = w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'b');
    expect(bridges).toHaveLength(2);
    for (const s of bridges) expect(w.grid.get(s.tx, s.ty)).toBe(Tile.Pit);
    const pad = (s: { tx: number; ty: number }) => tc({ tx: s.tx, ty: s.ty + 1 });
    // 1,8 s chưa đủ.
    let ev = hold(w, 108, pad(bridges[0]!));
    expect(w.grid.get(bridges[0]!.tx, bridges[0]!.ty)).toBe(Tile.Pit);
    ev = hold(w, 18, pad(bridges[0]!));
    expect(ev.filter((e) => e.type === 'bossFx' && e.fx === 'bridge_fix')).toHaveLength(1);
    expect(w.grid.get(bridges[0]!.tx, bridges[0]!.ty)).toBe(Tile.Floor);
    // Cả đội ngã ở GĐ3 → phòng đặt lại, boss về mốc 30%, đoạn đã nối vẫn còn.
    b.hp = Math.round(b.maxHp * 0.2);
    b.reset(w.time);
    expect(b.hp).toBe(Math.round(b.maxHp * 0.3));
    expect(w.grid.get(bridges[0]!.tx, bridges[0]!.ty)).toBe(Tile.Floor);
    b.set('recover', w.time, 600_000);
    ev = hold(w, 126, pad(bridges[1]!));
    expect(ev.some((e) => e.type === 'bossStunned')).toBe(true);
    expect(b.state).toBe('stuck');
    expect(b.stateUntil - w.time).toBeGreaterThan(3900);
    expect(b.stateUntil - w.time).toBeLessThanOrEqual(4000);
    expect(b.exposed).toBe(true);
    expect(b.spec.exposedDamageMul).toBeGreaterThan(1);
    // Đánh lõi khi khựng: sát thương lớn hơn lúc thường.
    const hpA = b.hp;
    const dStuck = b.takeHit(w, 500);
    b.set('recover', w.time, 600_000);
    const dNormal = b.takeHit(w, 500);
    expect(hpA - b.hp).toBe(dStuck + dNormal);
    expect(dStuck).toBeGreaterThan(dNormal);
    // Hết pha: không đoạn nào sập lại.
    hold(w, 60 * 10);
    for (const s of bridges) expect(w.grid.get(s.tx, s.ty)).toBe(Tile.Floor);
  });

  it('TC-M4SWAMP-18-1 thanh tẩy Nấm: lối thoát khóa khi boss còn, hạ về 0 → bossDefeated giant_mushroom, lối thoát mở', () => {
    const w = world('guardian');
    const exit = w.exits[0]!;
    const atExit = { x: (exit.tx + 0.5) * TILE, y: (exit.ty + 0.5) * TILE };
    w.hero.pos = { ...atExit };
    w.step({ ...idle, interact: true });
    expect(w.drainEvents().map((e) => e.type)).toContain('exitLocked');
    const b = w.boss!;
    b.set('recover', w.time, 600_000);
    b.hp = 1;
    b.takeHit(w, 10_000);
    const ev = w.drainEvents();
    const def = ev.find((e) => e.type === 'bossDefeated');
    expect(def && def.type === 'bossDefeated' && def.bossId).toBe('giant_mushroom');
    expect(b.alive).toBe(false);
    w.hero.pos = { ...atExit };
    const after = hold(w, 3, atExit);
    w.step({ ...idle, interact: true });
    expect([...after, ...w.drainEvents()].map((e) => e.type)).toContain('exitReached');
  });

  it.fails('TC-M4SWAMP-18-2 BUG? thanh tẩy xong: cầu tiếp theo tự nối, nấm ở lại làm trạm lọc sương — chưa có trong code (làng không có trạm lọc theo cờ boss:giant_mushroom)', () => {
    const v = villageLevel(content, { unlockedRegions: ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel'], flags: { 'boss:giant_mushroom': true } });
    expect(v.spawns.some((s) => /mushroom|filter|tram_loc/i.test(`${s.id} ${String(s.data?.deco ?? '')}`))).toBe(true);
  });
});
