import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { Tile, TILE } from './grid';
import { villageLevel, villageNpcs } from './village';
import { MECH_KNIGHT } from './boss/regionBosses';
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

// ── Lô 6 (Docs/qa/AUTOMATION-PLAN.md): đặt pha/máu trực tiếp, gọi thẳng đòn, đo vạch báo trong w.dangers — không chạy bot.
type Pub = { begin(w: World, mv: string, ux: number, uy: number): void; onPhase(w: World, p: number): void };
const pub = (w: World) => w.boss! as unknown as Pub & NonNullable<World['boss']>;
const tc = (tx: number, ty: number) => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
/** Gọi đòn `mv` nhắm vào bé, trả các vạch báo mới (kèm thời lượng ms). */
function cast(w: World, mv: string) {
  const b = pub(w);
  const before = w.dangers.length;
  const dx = w.hero.pos.x - b.pos.x;
  const dy = w.hero.pos.y - b.pos.y;
  const d = Math.hypot(dx, dy) || 1;
  b.begin(w, mv, dx / d, dy / d);
  return w.dangers.slice(before).map((x) => ({ ...x, ms: x.until - w.time }));
}
/** Chạy tới khi đòn đang báo nổ xong (bé giữ nguyên chỗ). */
function fire(w: World) {
  const b = w.boss!;
  for (let i = 0; i < 60 * 3 && b.state.startsWith('telegraph'); i++) w.step(NO);
}

describe('Lô 6 · Hiệp Sĩ Máy — phòng, 3 pha, thanh tẩy', () => {
  it('TC-M4GEAR-15-2 · cửa phòng ngai vàng nhìn thấy từ lối vào; điểm an toàn ngay ngoài cửa', () => {
    const w = world();
    const room = { x0: 1, x1: 19, y0: 1, y1: 11 };
    const doorRow = room.y1 + 1;
    const door = Array.from({ length: 21 }, (_, x) => x).filter((x) => !w.grid.isSolid(x, doorRow));
    expect(door.length).toBeGreaterThanOrEqual(1);
    const safe = w.level.spawns.filter((s) => s.kind === 'safe');
    // Điểm an toàn nằm NGOÀI phòng (dưới hàng cửa), cách ô cửa ≤ 1 ô.
    const near = safe.filter((s) => s.ty > doorRow && s.ty - doorRow <= 1 && door.some((x) => Math.abs(x - s.tx) <= 1));
    expect(near.length).toBeGreaterThanOrEqual(1);
    // Từ chỗ xuất phát và từ điểm an toàn đều nhìn thẳng thấy cửa (lối vào không gấp khúc che cửa).
    const start = w.level.spawns.find((s) => s.kind === 'hero')!;
    const mid = door[Math.floor(door.length / 2)]!;
    for (const s of [start, near[0]!]) expect(w.grid.lineOfSight(tc(s.tx, s.ty).x, tc(s.tx, s.ty).y, tc(mid, doorRow).x, tc(mid, doorRow).y)).toBe(true);
  });

  it('TC-M4GEAR-16-1 · GĐ1: Chém Quét = quạt 120° báo ≥ 0,8 s; Nện Khiên = sóng tròn bán kính 3 ô báo 1,0 s', () => {
    const w = world();
    const b = w.boss!;
    expect(b.phase).toBe(1);
    b.set('recover', 0, 60_000);
    w.hero.pos = { x: b.pos.x, y: b.pos.y + 2 * TILE };
    const sweep = cast(w, 'sweep');
    expect(sweep).toHaveLength(1);
    expect(sweep[0]!.shape).toMatchObject({ type: 'fan', arcDeg: 120 });
    expect(sweep[0]!.ms).toBeGreaterThanOrEqual(800);
    fire(w);
    b.set('recover', w.time, 60_000);
    const slam = cast(w, 'slam');
    expect(slam).toHaveLength(1);
    expect(slam[0]!.shape).toMatchObject({ type: 'circle', radius: 3 * TILE });
    expect(slam[0]!.ms).toBeGreaterThanOrEqual(1000);
  });

  // BUG? PD-410 (an toàn trẻ em): mọi đòn boss báo ≥ 1,0 s; Chém Quét báo max(800, telegraphMs−100) = 900 ms. AC-M4GEAR-16-1 vẫn ghi 0,8 s → cần PO chốt.
  it.fails('TC-M4GEAR-16-1 · BUG? PD-410: Chém Quét báo trước ≥ 1,0 s', () => {
    const w = world();
    w.boss!.set('recover', 0, 60_000);
    w.hero.pos = { x: w.boss!.pos.x, y: w.boss!.pos.y + 2 * TILE };
    expect(cast(w, 'sweep')[0]!.ms).toBeGreaterThanOrEqual(1000);
  });

  it('TC-M4GEAR-17-1 · GĐ2: Pháo Hơi Nước 2 luồng nhắm bé, báo ≥ 1,0 s; cột bánh răng chặn luồng', () => {
    const w = world();
    const b = w.boss!;
    b.phase = 2;
    b.set('recover', 0, 60_000);
    // Bé ở chỗ trống: 2 luồng đều với tới bé → trúng.
    w.hero.pos = tc(10, 10);
    const open = cast(w, 'steam');
    expect(open).toHaveLength(2);
    for (const d of open) {
      expect(d.shape.type).toBe('lane');
      expect(d.ms).toBeGreaterThanOrEqual(1000);
      const s = d.shape as unknown as { from: { x: number; y: number }; dir: { x: number; y: number }; length: number };
      const to = { x: w.hero.pos.x - s.from.x, y: w.hero.pos.y - s.from.y };
      const dist = Math.hypot(to.x, to.y);
      expect((to.x * s.dir.x + to.y * s.dir.y) / dist).toBeGreaterThan(0.999); // nhắm thẳng bé
      expect(s.length).toBeGreaterThanOrEqual(dist);
    }
    let hp = (w.hero.hp = w.hero.maxHp);
    fire(w);
    expect(w.hero.hp).toBeLessThan(hp);
    // Bé nấp sau cột (4,3): luồng dừng ở cột, bé không mất máu.
    b.set('recover', w.time, 60_000);
    for (let i = 0; i < 120; i++) w.step(NO); // hết bất tử sau trúng đòn
    b.set('recover', w.time, 60_000);
    expect(w.grid.isSolid(4, 3)).toBe(true);
    w.hero.pos = tc(2, 2);
    const hidden = cast(w, 'steam');
    for (const d of hidden) {
      const s = d.shape as unknown as { from: { x: number; y: number }; length: number };
      expect(s.length).toBeLessThan(Math.hypot(w.hero.pos.x - s.from.x, w.hero.pos.y - s.from.y) - TILE);
    }
    hp = w.hero.hp = w.hero.maxHp;
    fire(w);
    expect(w.hero.hp).toBe(hp);
  });

  it('TC-M4GEAR-18-1 · GĐ3: Lốc Bánh Răng = vòng quanh thân luôn chừa 2 khe, báo ≥ 1,0 s; đứng trong khe không trúng', () => {
    const w = world();
    const b = w.boss!;
    b.phase = 3;
    const spots = [tc(10, 9), tc(13, 6), tc(7, 6), tc(10, 4), tc(12, 8)];
    for (const p of spots) {
      b.set('recover', w.time, 60_000);
      w.hero.pos = p;
      const ring = cast(w, 'spin');
      expect(ring).toHaveLength(1);
      expect(ring[0]!.ms).toBeGreaterThanOrEqual(1000);
      const s = ring[0]!.shape as unknown as { type: string; from: { x: number; y: number }; radius: number; gap: { dir: { x: number; y: number }; deg: number; count: number } };
      expect(s.type).toBe('ring');
      expect(s.gap.count).toBe(2);
      expect(s.gap.deg).toBeGreaterThan(0);
      // Hai khe đối xứng qua tâm: điểm giữa mỗi khe an toàn, điểm lệch 90° khỏi khe nguy hiểm.
      const r = s.radius * 0.8;
      for (const k of [1, -1]) expect(w.inDanger({ x: s.from.x + s.gap.dir.x * r * k, y: s.from.y + s.gap.dir.y * r * k }, 0)).toBe(false);
      expect(w.inDanger({ x: s.from.x - s.gap.dir.y * r, y: s.from.y + s.gap.dir.x * r }, 0)).toBe(true);
      w.dangers.length = 0;
      b.set('recover', w.time, 60_000);
    }
  });

  it('TC-M4GEAR-19-1 · HP về 0: thanh tẩy Hiệp Sĩ Máy (bossDefeated mech_knight), lối thoát mở', () => {
    const w = world();
    const b = w.boss!;
    const exit = w.exits[0]!;
    // Trước khi thanh tẩy: lối thoát khóa.
    w.hero.pos = { x: exit.tx * TILE + 32, y: (exit.ty + 1) * TILE + 32 };
    w.step({ ...NO, interact: true });
    expect(w.drainEvents().map((e) => e.type)).toContain('exitLocked');
    b.phase = 3;
    b.set('kneel', w.time, 60_000); // lõi lộ
    b.hp = 1;
    w.hero.pos = { x: b.pos.x, y: b.pos.y - 70 };
    for (let i = 0; i < 20 && b.alive; i++) b.takeHit(w, 9_999);
    expect(b.alive).toBe(false);
    for (let i = 0; i < 10; i++) w.step(NO);
    const ev = w.drainEvents();
    expect(ev.find((e) => e.type === 'bossDefeated')).toMatchObject({ bossId: 'mech_knight' });
    w.hero.pos = { x: exit.tx * TILE + 32, y: (exit.ty + 1) * TILE + 32 };
    let reached = false;
    for (let i = 0; i < 60 * 5 && !reached; i++) {
      w.step({ ...NO, interact: true });
      const t = w.drainEvents().map((e) => e.type);
      expect(t).not.toContain('exitLocked');
      reached = t.includes('exitReached');
    }
    expect(reached).toBe(true);
  });
});

describe('Lô 6 · Hiệp Sĩ Máy ở lại làm NPC hộ vệ', () => {
  // S4-b (BUG-L6-02 đã sửa): npcs.json có NPC Hiệp Sĩ hộ vệ cạnh cổng Thành Cổ (requires `boss:mech_knight`).
  it('TC-M4GEAR-19-2 · sau thanh tẩy, làng có NPC hộ vệ Hiệp Sĩ Máy (chỉ khi có cờ boss:mech_knight)', () => {
    const regions = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
    const before = villageNpcs(content, { unlockedRegions: regions, flags: {} }).map((n) => n.id);
    const after = villageNpcs(content, { unlockedRegions: regions, flags: { 'boss:mech_knight': true } });
    const knight = after.filter((n) => !before.includes(n.id) && n.requires === 'boss:mech_knight');
    expect(knight).toHaveLength(1);
    // Đứng cạnh cổng vùng Thành Cổ (hộ vệ cổng), trên ô sàn của làng.
    const lv = villageLevel(content, { unlockedRegions: regions, flags: { 'boss:mech_knight': true } });
    const gate = lv.spawns.find((s) => s.id === 'gate_gear_citadel')!;
    const npc = lv.spawns.find((s) => s.npcId === knight[0]!.id)!;
    expect(Math.hypot(npc.tx - gate.tx, npc.ty - gate.ty)).toBeLessThanOrEqual(2);
    expect(lv.grid.get(npc.tx, npc.ty)).toBe(Tile.Floor);
  });

  it('TC-M4GEAR-19-1 · thanh tẩy xong: Hiệp Sĩ quỳ cắm kiếm (dáng quỳ nhìn xuống), có màu cyan thanh tẩy', () => {
    const w = world();
    const b = w.boss!;
    expect(MECH_KNIGHT.purifyTint).toBeDefined();
    b.hp = 1;
    b.phase = 3;
    b.set('kneel', w.time, 60_000);
    for (let i = 0; i < 20 && b.alive; i++) b.takeHit(w, 9_999);
    expect(b.alive).toBe(false);
    expect(b.clip()).toMatchObject({ name: 'stunned', facing: 'down' });
  });
});
