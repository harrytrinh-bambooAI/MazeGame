import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { validateLevel } from './validate';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const content = getContent();
const REGIONS = ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'] as const;

function fight(region: string, cls: 'guardian' | 'ranger' | 'mage', seed: string, diff?: 'hard' | 'very_hard') {
  const r = content.regionById.get(region)!;
  const lvl = r.levelRange![1];
  const level = diff ? resolveLevel(content, `boss:${region}|d=${diff}`, lvl).level : bossArena(region, lvl)!.level;
  // Đồ tham chiếu (Docs/balance/BALANCE.md §3b): Tốt đúng cấp cho boss thường; Hiếm cho biến thể Khó/Rất khó (dành cho người đã có đồ tốt hơn).
  const heroStats = referenceHeroStats(content, cls, lvl, diff ? 'rare' : 'uncommon');
  const w = new World(level, content, { seed, heroStats });
  w.hero.skills = skillsFor(content, cls, lvl);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') {
    w.hero.weapon = 'wand';
    w.hero.hasShield = true;
  }
  const bot = new Bot(w);
  let done = false;
  let downs = 0;
  const phases: number[] = [];
  const tele: number[] = [];
  let defeatedDiff: string | undefined;
  for (let i = 0; i < 60 * 60 * (diff ? 16 : 10) && !done; i++) {
    w.step(bot.input());
    for (const e of w.drainEvents()) {
      if (e.type === 'exitReached') done = true;
      if (e.type === 'bossDefeated') defeatedDiff = e.difficulty;
      if (e.type === 'heroDown') downs++;
      if (e.type === 'bossPhase') phases.push(e.phase);
      if (e.type === 'telegraph' && e.uid < 0) tele.push(e.durationMs); // đòn boss (quái gọi thêm theo luật quái vùng)
    }
  }
  return { w, done, downs, phases, tele, defeatedDiff };
}

describe.each(REGIONS)('boss vùng %s', (region) => {
  it('phòng hợp lệ, có boss của vùng', () => {
    const a = bossArena(region, content.regionById.get(region)!.levelRange![1])!;
    expect(validateLevel(a.level).errors).toEqual([]);
    expect(a.level.spawns.some((s) => s.kind === 'boss')).toBe(true);
  });

  it.each(['guardian', 'ranger', 'mage'] as const)('bot %s thắng, đủ giai đoạn, đòn báo trước ≥ 0,8 s', (cls) => {
    const r = fight(region, cls, `s-${cls}`);
    console.log(`${region}/${cls}: ${(r.w.time / 60000).toFixed(1)} phút, bị hạ ${r.downs}`);
    expect(r.done).toBe(true);
    expect(r.downs).toBeLessThanOrEqual(3);
    expect(r.phases.length).toBe(r.w.boss!.spec.phases.length);
    expect(Math.min(...r.tele)).toBeGreaterThanOrEqual(800);
  });
});

describe('đấu trường ký ức (SQ-CANH)', () => {
  it('phòng boss của chuỗi Canh đèn dùng hình vọng: tên riêng, nhịp nhanh hơn, báo trước giữ nguyên', async () => {
    const { resolveLevel } = await import('./resolveLevel');
    const r = resolveLevel(content, 'boss:crystal_mine|s=SQ-CANH-02', 20);
    const w = new World(r.level, content, { seed: 'e', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 20) });
    expect(r.name.startsWith('Đấu trường ký ức')).toBe(true);
    expect(w.boss!.echo).toBe(true);
    expect(w.boss!.displayName).toBe('Hình vọng Cua Xe Khoan');
    const normal = new World(bossArena('crystal_mine', 20)!.level, content, { seed: 'e', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 20) });
    expect(normal.boss!.echo).toBe(false);
  });
});

describe.each(['forest', ...REGIONS])('boss %s · biến thể độ khó cao', (region) => {
  it('id màn `|d=` → tên thanh máu có độ khó, máu/đòn tăng, báo trước không ngắn hơn', () => {
    const lvl = content.regionById.get(region)!.levelRange![1];
    const hs = baseStats(content.classes.get('guardian')!, content.progression, lvl);
    const base = new World(bossArena(region, lvl)!.level, content, { seed: 'd', heroStats: hs }).boss!;
    const r = resolveLevel(content, `boss:${region}|d=very_hard`, lvl);
    const b = new World(r.level, content, { seed: 'd', heroStats: hs }).boss!;
    expect(r.name.endsWith('· Rất khó')).toBe(true);
    expect(b.displayName).toBe(`${base.spec.name} · Rất khó`);
    expect(b.maxHp).toBeGreaterThanOrEqual(base.maxHp);
    expect(b.atk).toBeGreaterThan(base.atk);
    const h = new World(resolveLevel(content, `boss:${region}|d=hard`, lvl).level, content, { seed: 'd', heroStats: hs }).boss!;
    expect(h.displayName).toBe(`${base.spec.name} · Khó`);
  });

  it.each(['hard', 'very_hard'] as const)('%s: bot 3 nghề thắng, báo trước ≥ 0,8 s', (diff) => {
    for (const cls of ['guardian', 'ranger', 'mage'] as const) {
      const r = fight(region, cls, `d-${cls}`, diff);
      console.log(`${region}/${diff}/${cls}: ${(r.w.time / 60000).toFixed(1)} phút, bị hạ ${r.downs}`);
      expect(r.done).toBe(true);
      expect(r.defeatedDiff).toBe(diff);
      expect(r.downs).toBeLessThanOrEqual(diff === 'very_hard' ? 5 : 4);
      expect(Math.min(...r.tele)).toBeGreaterThanOrEqual(800);
    }
  }, 300_000);
});

describe('Lô 1 · nội dung sau game: độ khó boss', () => {
  type Inner = { maxHp: number; level: number; restK: number; difficulty: string; P?: { telegraphMs: number; restMs: number; rainCount: [number, number] }; extraCannon?: number };
  const bossOf = (region: string, diff: 'hard' | 'very_hard' | null, cls: 'guardian' | 'ranger' | 'mage', playerLv = 50) => {
    const level = diff ? resolveLevel(content, `boss:${region}|d=${diff}`, playerLv).level : resolveLevel(content, `boss:${region}`, playerLv).level;
    const w = new World(level, content, { seed: 'pg', heroStats: baseStats(content.classes.get(cls)!, content.progression, playerLv) });
    return w.boss as unknown as Inner;
  };

  it.each(['guardian', 'ranger', 'mage'] as const)(
    'TC-M4X-35-1: Rồng Nhật Thực Rất khó cấp 50 HP +10%%; 4 boss còn lại Khó: thêm đòn, nghỉ ngắn hơn, báo trước giữ nguyên, HP không đổi, cấp trong khoảng vùng (%s)',
    (cls) => {
      const normal = bossOf('sun_moon_castle', null, cls);
      const vh = bossOf('sun_moon_castle', 'very_hard', cls);
      expect(vh.difficulty).toBe('very_hard');
      expect(vh.level).toBe(50);
      expect(vh.maxHp).toBe(Math.round(normal.maxHp * 1.1));
      expect(vh.P!.telegraphMs).toBe(normal.P!.telegraphMs);
      for (const region of ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel']) {
        const r = content.regionById.get(region)!;
        const base = bossOf(region, null, cls);
        const hard = bossOf(region, 'hard', cls);
        expect(hard.difficulty, region).toBe('hard');
        expect(hard.maxHp, `${region} HP`).toBe(base.maxHp);
        expect(hard.level, `${region} cấp`).toBeGreaterThanOrEqual(r.levelRange![0]);
        expect(hard.level).toBeLessThanOrEqual(r.levelRange![1]);
        expect(hard.restK, `${region} nghỉ`).toBeLessThan(base.restK);
        if (hard.P) {
          expect(hard.P.telegraphMs, `${region} báo trước`).toBe(base.P!.telegraphMs);
          expect(hard.P.restMs).toBeLessThan(base.P!.restMs);
          expect(hard.P.rainCount[0], `${region} thêm đòn`).toBeGreaterThan(base.P!.rainCount[0]);
        } else {
          expect(hard.extraCannon, `${region} thêm đòn`).toBeGreaterThan(base.extraCannon ?? 0);
        }
      }
    },
  );

  // Mỗi boss có cờ cơ chế riêng chỉ bật ở Rất khó (thêm đòn so với bản Khó); cấp boss = cấp bản thường (không tăng cấp).
  const VH_MECH: Record<string, (b: Record<string, unknown>) => boolean> = {
    forest: (b) => (b.extraCharges as number) > 0,
    crystal_mine: (b) => b.parkRain === true,
    mist_swamp: (b) => b.crossFollow === true,
    gear_citadel: (b) => b.doubleSweep === true && (b.wallCycle as number) < 6000,
    sun_moon_castle: (b) => b.orbCount === 3 && (b.dayNightMs as number) === 15_000,
  };
  it.each(Object.keys(VH_MECH))(
    'TC-M4X-35-1: boss %s Rất khó (sau game) thêm cơ chế so với Khó, cấp không đổi, báo trước giữ nguyên',
    (region) => {
      const base = bossOf(region, null, 'guardian');
      const hard = bossOf(region, 'hard', 'guardian') as unknown as Record<string, unknown>;
      const vh = bossOf(region, 'very_hard', 'guardian');
      expect(vh.difficulty).toBe('very_hard');
      expect(vh.level, 'cấp giữ như bản thường').toBe(base.level);
      expect(vh.level).toBeLessThanOrEqual(50);
      if (region === 'sun_moon_castle') expect(vh.level).toBe(50);
      expect(VH_MECH[region]!(hard), 'bản Khó chưa có cơ chế Rất khó').toBe(false);
      expect(VH_MECH[region]!(vh as unknown as Record<string, unknown>), 'Rất khó thêm cơ chế').toBe(true);
      expect(vh.restK).toBeLessThan((hard as unknown as Inner).restK);
      if (vh.P) {
        expect(vh.P.telegraphMs).toBe(base.P!.telegraphMs);
        expect(vh.P.rainCount[0]).toBeGreaterThan((hard as unknown as Inner).P!.rainCount[0]);
      }
    },
  );
});
