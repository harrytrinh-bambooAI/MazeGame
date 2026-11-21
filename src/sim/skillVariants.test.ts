// Sách biến thể (Docs/product/PROPOSAL-SACH.md): 6 dạng thứ hai của gói I/II + tham số Ấn chung (stunMs, healPct).
import { getContent, type ClassId, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type HeroInput, type SimEvent } from './types';
import { World } from './world';

const content = getContent();
const sk = (id: string, extra: Record<string, number> = {}): SkillDef => {
  const s = content.skills.get(id);
  if (!s) throw new Error(`thiếu kỹ năng ${id}`);
  return { ...s, params: { ...s.params, ...extra } };
};

function mk(rows: string[], cls: ClassId, skills: Partial<Record<SkillDef['key'], SkillDef>>) {
  const w = new World(parseAsciiLevel('v', 'forest', 1, rows), content, { seed: 'v', heroStats: { ...baseStats(content.classes.get(cls)!, content.progression, 50), hp: 99999, mana: 9999 } });
  w.hero.skills = skills;
  w.hero.mana = 9999;
  w.step(NO_INPUT);
  w.drainEvents();
  for (const e of w.enemies) {
    e.hp = e.maxHp = 1e6;
    e.cooldownUntil = 1e9; // không tự ra đòn
  }
  return w;
}
function run(w: World, n: number, input: HeroInput | ((i: number) => HeroInput) = NO_INPUT) {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(typeof input === 'function' ? input(i) : input);
    ev.push(...w.drainEvents());
  }
  return ev;
}
const cast = (w: World, key: 'K' | 'L', frames = 40) => run(w, frames, (i) => ({ ...NO_INPUT, skill: i === 0 ? key : null }));

describe('biến thể kỹ năng', () => {
  it('dữ liệu: 6 biến thể cùng nghề/phím/mốc với dạng gốc; skillsFor không tự lấy biến thể', () => {
    const vs = [...content.skills.values()].filter((s) => s.variantOf);
    expect(vs.map((s) => s.id).sort()).toEqual(['fireball_1_v', 'ice_ring_2_v', 'leaf_arrow_1_v', 'star_shield_1_v', 'thunder_step_2_v', 'vine_trap_2_v']);
    for (const v of vs) {
      const base = content.skills.get(v.variantOf!)!;
      expect([v.classId, v.key, v.unlock]).toEqual([base.classId, base.key, base.unlock]);
    }
  });

  it('Khiên Neo: chặn đạn quái bay qua khiên', () => {
    const rows = ['#############', '#...........#', '#.P.....B...#', '#...........#', '#############'];
    // Đối chứng: không khiên thì đạn trúng.
    const w0 = mk(rows, 'guardian', {});
    const b0 = w0.enemies[0]!;
    b0.freezeUntil = 1e9;
    const hp0 = w0.hero.hp;
    w0.fireProjectile(b0, { x: -1, y: 0 });
    run(w0, 120);
    expect(w0.hero.hp).toBeLessThan(hp0);

    const w = mk(rows, 'guardian', { K: sk('star_shield_1_v') });
    w.hero.setFacing(1, 0);
    const ev = cast(w, 'K', 30);
    expect(ev.some((e) => e.type === 'barrierOn')).toBe(true);
    expect(w.barriers).toHaveLength(1);
    const b = w.enemies[0]!;
    b.freezeUntil = 1e9;
    const hp = w.hero.hp;
    w.fireProjectile(b, { x: -1, y: 0 });
    const ev2 = run(w, 120);
    expect(w.hero.hp).toBe(hp);
    expect(ev2.some((e) => e.type === 'barrierBlock')).toBe(true);
    expect(ev2.some((e) => e.type === 'heroShot')).toBe(false); // không phản đòn
    run(w, 60 * 4);
    expect(w.barriers).toHaveLength(0); // hết 4 s
  });

  it('Sấm Rền: không lao, choáng quái quanh 1,5 ô', () => {
    const w = mk(['###########', '#.........#', '#...WPW...#', '#.........#', '###########'], 'guardian', { L: sk('thunder_step_2_v') });
    const x0 = w.hero.pos.x;
    const ev = cast(w, 'L', 15);
    expect(Math.abs(w.hero.pos.x - x0)).toBeLessThan(4);
    expect(ev.filter((e) => e.type === 'enemyStunned')).toHaveLength(2);
    for (const e of w.enemies) expect(e.freezeUntil).toBeGreaterThan(w.time + 700);
  });

  it('Tên Chẻ Ba: 3 mũi hình quạt, mỗi mũi ~60% Tên Xuyên Lá', () => {
    const w = mk(['#############', '#...........#', '#.P.........#', '#...........#', '#############'], 'ranger', { K: sk('leaf_arrow_1_v') });
    w.hero.setFacing(1, 0);
    w.step({ ...NO_INPUT, skill: 'K' });
    let ev: SimEvent[] = [];
    for (let i = 0; i < 30 && w.heroShots.length === 0; i++) ev = ev.concat(run(w, 1));
    expect(ev.filter((e) => e.type === 'heroShot')).toHaveLength(3);
    const angles = w.heroShots.map((s) => (Math.atan2(s.vel.y, s.vel.x) * 180) / Math.PI).sort((a, b) => a - b);
    expect(angles[0]).toBeCloseTo(-15, 0);
    expect(angles[1]).toBeCloseTo(0, 0);
    expect(angles[2]).toBeCloseTo(15, 0);
    expect(w.heroShots[0]!.damage).toBe(Math.round(w.hero.atk * 1.56));
  });

  it('Dây Trói: chỉ trói quái đầu tiên chạm, rồi bẫy mất', () => {
    const w = mk(['#############', '#...........#', '#.P.......W.#', '#.........W.#', '#############'], 'ranger', { L: sk('vine_trap_2_v') });
    w.hero.setFacing(1, 0);
    cast(w, 'L', 20);
    expect(w.roots).toHaveLength(1);
    const z = w.roots[0]!;
    const [a, b] = w.enemies;
    a!.pos = { x: z.x + 6, y: z.y };
    a!.prev = { ...a!.pos };
    b!.pos = { x: z.x - 30, y: z.y + 20 };
    b!.prev = { ...b!.pos };
    const ev = run(w, 1);
    expect(ev.filter((e) => e.type === 'enemyStunned')).toHaveLength(1);
    expect(w.roots).toHaveLength(0);
    const rooted = w.enemies.filter((e) => e.freezeUntil > w.time + 1800);
    expect(rooted).toHaveLength(1);
  });

  it('Dây Trói: hết 6 s không ai chạm thì bẫy tự mất', () => {
    const w = mk(['#############', '#...........#', '#.P.........#', '#...........#', '#############'], 'ranger', { L: sk('vine_trap_2_v') });
    w.hero.setFacing(1, 0);
    cast(w, 'L', 20);
    expect(w.roots).toHaveLength(1);
    const ev = run(w, 60 * 6);
    expect(w.roots).toHaveLength(0);
    expect(ev.some((e) => e.type === 'rootOff' && !e.hit)).toBe(true);
  });

  it('Lửa Nảy: nảy qua ít nhất 3 quái khác nhau, mỗi lần nảy 70%', () => {
    const w = mk(['#################', '#...............#', '#.P...W.W.W.W...#', '#...............#', '#################'], 'mage', { K: sk('fireball_1_v') });
    w.hero.setFacing(1, 0);
    const ev = cast(w, 'K', 180);
    const hit = new Set(ev.flatMap((e) => (e.type === 'enemyHit' ? [e.uid] : [])));
    expect(hit.size).toBeGreaterThanOrEqual(3);
    expect(ev.filter((e) => e.type === 'skillBounce').length).toBeGreaterThanOrEqual(2);
    expect(ev.filter((e) => e.type === 'skillBounce').length).toBeLessThanOrEqual(3);
  });

  it('Tường Băng: quái không đi qua, đạn quái bị chặn, anh hùng đi xuyên', () => {
    const rows = ['#############', '#...........#', '#.P....W....#', '#...........#', '#############'];
    const w = mk(rows, 'mage', { L: sk('ice_ring_2_v') });
    w.hero.setFacing(1, 0);
    cast(w, 'L', 20);
    expect(w.barriers).toHaveLength(1);
    const bar = w.barriers[0]!;
    expect(bar.blocksMove).toBe(true);
    const wallX = bar.a.x;
    expect(Math.abs(bar.b.x - wallX)).toBeLessThan(1); // tường dọc (vuông góc hướng nhìn +x)
    expect(Math.hypot(bar.b.x - bar.a.x, bar.b.y - bar.a.y)).toBeGreaterThan(64 * 2.5);
    const wolf = w.enemies[0]!;
    wolf.aggro = true;
    let minX = Infinity;
    for (let i = 0; i < 60 * 3; i++) {
      w.step(NO_INPUT);
      minX = Math.min(minX, wolf.pos.x);
    }
    expect(minX).toBeGreaterThanOrEqual(wallX + wolf.radius);
    expect(minX).toBeLessThan(wallX + wolf.radius + 24); // quái đã áp sát tường (thật sự bị chặn)
    // Đạn quái bị tường chặn.
    w.drainEvents();
    w.hero.iframesUntil = 0;
    const hp = w.hero.hp;
    wolf.freezeUntil = 1e9;
    w.fireProjectile(wolf, { x: -1, y: 0 });
    const ev = run(w, 40);
    expect(ev.some((e) => e.type === 'barrierBlock')).toBe(true);
    expect(w.hero.hp).toBe(hp);

    // Anh hùng đi xuyên tường băng (màn không quái).
    const w2 = mk(['#############', '#...........#', '#.P.........#', '#...........#', '#############'], 'mage', { L: sk('ice_ring_2_v') });
    w2.hero.setFacing(1, 0);
    cast(w2, 'L', 20);
    const x2 = w2.barriers[0]!.a.x;
    run(w2, 90, { ...NO_INPUT, mx: 1 });
    expect(w2.hero.pos.x).toBeGreaterThan(x2 + 64);
    expect(w2.grid.isSolid(4, 2)).toBe(false); // không sửa ô lưới
  });
});

describe('Ấn trên kỹ năng gốc', () => {
  it('Cầu Lửa + stunMs/healPct: quái trúng bị choáng, anh hùng hồi % máu', () => {
    const w = mk(['###########', '#.........#', '#.P...W...#', '#.........#', '###########'], 'mage', { K: sk('fireball_1', { stunMs: 500, healPct: 0.05 }) });
    w.hero.setFacing(1, 0);
    w.hero.iframesUntil = 1e9;
    w.hero.hp = Math.round(w.hero.maxHp / 2);
    const hp = w.hero.hp;
    const ev = cast(w, 'K', 60);
    expect(ev.some((e) => e.type === 'enemyHit')).toBe(true);
    const st = ev.find((e) => e.type === 'enemyStunned');
    expect(st && st.type === 'enemyStunned' && st.ms).toBe(500);
    expect(ev.filter((e) => e.type === 'heroHeal')).toHaveLength(1);
    expect(w.hero.hp).toBe(hp + Math.round(w.hero.maxHp * 0.05));
  });

  it('healPct tối đa 1 lần/giây dù trúng nhiều quái cùng lúc', () => {
    const w = mk(['#############', '#...........#', '#...........#', '#.P....WWW..#', '#...........#', '#...........#', '#############'], 'ranger', { K: sk('leaf_arrow_1', { healPct: 0.05 }) });
    w.hero.setFacing(1, 0);
    w.hero.iframesUntil = 1e9;
    w.hero.hp = 100;
    const ev = cast(w, 'K', 60);
    expect(new Set(ev.flatMap((e) => (e.type === 'enemyHit' ? [e.uid] : []))).size).toBeGreaterThanOrEqual(2);
    expect(ev.filter((e) => e.type === 'heroHeal')).toHaveLength(1);
  });

  it('không có Ấn thì không choáng thêm / không hồi', () => {
    const w = mk(['###########', '#.........#', '#.P...W...#', '#.........#', '###########'], 'mage', { K: sk('fireball_1') });
    w.hero.setFacing(1, 0);
    w.hero.iframesUntil = 1e9;
    w.hero.hp = 100;
    const ev = cast(w, 'K', 60);
    expect(ev.some((e) => e.type === 'enemyHit')).toBe(true);
    expect(ev.some((e) => e.type === 'enemyStunned' || e.type === 'heroHeal')).toBe(false);
  });
});
