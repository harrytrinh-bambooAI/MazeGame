// Lô 7 (Docs/qa/AUTOMATION-PLAN.md) · Rồng Vành Nhật Thực: phòng, 3 pha, thanh tẩy.
// Đặt pha/máu trực tiếp, gọi thẳng đòn, đo vạch báo trong w.dangers — không chạy bot. Ngày/đêm GĐ2 là đồng hồ riêng của trận (onPhase(2)).
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { TILE, type Vec } from './grid';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();
const NO = { mx: 0, my: 0, attack: false, interact: false };
function world(cls: 'guardian' | 'ranger' | 'mage' = 'guardian') {
  const w = new World(bossArena('sun_moon_castle', 50)!.level, content, { seed: `d7-${cls}`, heroStats: referenceHeroStats(content, cls, 50) });
  w.hero.skills = skillsFor(content, cls, 50);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') w.hero.weapon = 'wand';
  return w;
}
type Pub = { begin(w: World, mv: string, ux: number, uy: number): void; onPhase(w: World, p: number): void; beamAngle: number; beamSteps: number };
const pub = (w: World) => w.boss! as unknown as Pub & NonNullable<World['boss']>;
const tc = (tx: number, ty: number): Vec => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
const put = (w: World, p: Vec) => {
  w.hero.pos = { ...p };
  w.hero.prev = { ...p };
};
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
/** Đặt rồng ở pha `p` với máu = mốc đầu pha (PD-407). */
function toPhase(w: World, p: number) {
  const b = pub(w);
  b.phase = p;
  b.hp = b.phaseHp(p);
  b.onPhase(w, p);
  b.set('recover', w.time, 60_000);
}
const CLASSES = ['guardian', 'ranger', 'mage'] as const;

describe('Lô 7 · Rồng Vành Nhật Thực — phòng, 3 pha, thanh tẩy', () => {
  it('TC-M4CASTLE-15-2 · cửa phòng ngai nhìn thấy từ lối vào; điểm an toàn ngay ngoài cửa', () => {
    const w = world();
    const doorRow = 12; // phòng y 1…11
    const door = Array.from({ length: 21 }, (_, x) => x).filter((x) => !w.grid.isSolid(x, doorRow));
    expect(door.length).toBeGreaterThanOrEqual(1);
    const safe = w.level.spawns.filter((s) => s.kind === 'safe');
    const near = safe.filter((s) => s.ty > doorRow && s.ty - doorRow <= 1 && door.some((x) => Math.abs(x - s.tx) <= 1));
    expect(near.length).toBeGreaterThanOrEqual(1);
    const start = w.level.spawns.find((s) => s.kind === 'hero')!;
    const mid = door[Math.floor(door.length / 2)]!;
    for (const s of [start, near[0]!]) expect(w.grid.lineOfSight(tc(s.tx, s.ty).x, tc(s.tx, s.ty).y, tc(mid, doorRow).x, tc(mid, doorRow).y)).toBe(true);
  });

  it('TC-M4CASTLE-16-1 · mốc pha 70% / 35% (PD-407)', () => {
    const b = world().boss!;
    expect(b.spec.phases).toEqual([0.7, 0.35]);
    expect(b.phaseHp(2)).toBe(Math.round(b.maxHp * 0.7));
    expect(b.phaseHp(3)).toBe(Math.round(b.maxHp * 0.35));
  });

  it.each(CLASSES)('TC-M4CASTLE-16-1 · GĐ1 (%s): Hơi Thở Nhật Quang = nón cam trước mặt báo ≥ 1,0 s; trúng ở chỗ trống, cột chặn hơi thở', (cls) => {
    // Chỗ trống: bé 4 ô dưới rồng.
    const open = world(cls);
    const b = pub(open);
    expect(b.phase).toBe(1);
    b.set('recover', 0, 60_000);
    put(open, { x: b.pos.x, y: b.pos.y + 4 * TILE });
    const cone = cast(open, 'breath');
    expect(cone).toHaveLength(1);
    expect(cone[0]!.shape).toMatchObject({ type: 'fan', radius: 5 * TILE });
    const s = cone[0]!.shape as unknown as { dir: Vec };
    expect(s.dir.y).toBeGreaterThan(0.99); // trước mặt, hướng về bé
    expect(cone[0]!.ms).toBeGreaterThanOrEqual(1000);
    let hp = (open.hero.hp = open.hero.maxHp);
    fire(open);
    expect(open.hero.hp).toBeLessThan(hp);
    // Nấp cột (14,4): rồng ở (11,4), bé ở (16,4) — cùng hàng, cột nằm giữa.
    const cover = world(cls);
    const c = pub(cover);
    c.set('recover', 0, 60_000);
    expect(cover.grid.isSolid(14, 4)).toBe(true);
    c.pos = tc(11, 4);
    c.prev = { ...c.pos };
    put(cover, { x: tc(16, 4).x - 0.3 * TILE, y: tc(16, 4).y });
    expect(cast(cover, 'breath')).toHaveLength(1);
    hp = cover.hero.hp = cover.hero.maxHp;
    fire(cover);
    expect(cover.hero.hp).toBe(hp);
  });

  // Đã sửa BUG-L7-01 (trước: it.fails, S5-b): AC-M4CASTLE-16-1 "nón giữ 0,8 s" — sát thương theo thời gian, không chỉ một lần lúc nổ.
  it('TC-M4CASTLE-16-1 · BUG? nón hơi thở giữ 0,8 s (bước vào nón 0,4 s sau lúc phun vẫn trúng)', () => {
    const w = world();
    const b = pub(w);
    b.set('recover', 0, 60_000);
    const inCone = { x: b.pos.x, y: b.pos.y + 4 * TILE };
    put(w, inCone);
    cast(w, 'breath');
    put(w, { x: b.pos.x + 4 * TILE, y: b.pos.y - 2 * TILE }); // né ra ngoài trước khi phun
    fire(w);
    const hp = (w.hero.hp = w.hero.maxHp);
    for (let i = 0; i < 24; i++) w.step(NO); // 0,4 s
    put(w, inCone);
    for (let i = 0; i < 6; i++) w.step(NO);
    expect(w.hero.hp).toBeLessThan(hp);
  });

  it('TC-M4CASTLE-16-1 · nón hơi thở hết cháy sau 0,8 s: bước vào nón 0,9 s sau lúc phun không trúng; cột vẫn chặn lúc nón giữ', () => {
    const w = world();
    const b = pub(w);
    b.set('recover', 0, 60_000);
    const inCone = { x: b.pos.x, y: b.pos.y + 4 * TILE };
    put(w, inCone);
    const cone = cast(w, 'breath');
    // Vùng cam còn thêm 0,8 s sau lúc phun (báo 1,0 s + giữ 0,8 s).
    expect(cone[0]!.ms).toBeGreaterThanOrEqual(1000 + 800 - 1e-6);
    put(w, { x: b.pos.x + 4 * TILE, y: b.pos.y - 2 * TILE });
    fire(w);
    const fx = w.drainEvents().filter((e) => e.type === 'bossFx' && e.fx === 'breath');
    expect(fx).toHaveLength(1);
    const hp = (w.hero.hp = w.hero.maxHp);
    for (let i = 0; i < 54; i++) w.step(NO); // 0,9 s
    put(w, inCone);
    for (let i = 0; i < 6; i++) w.step(NO);
    expect(w.hero.hp).toBe(hp);
    expect(b.state).toBe('open'); // vẫn đang cúi đầu xả nhiệt (2,0 s)
    // Nấp cột trong lúc nón giữ: không trúng.
    const cover = world();
    const c = pub(cover);
    c.set('recover', 0, 60_000);
    c.pos = tc(11, 4);
    c.prev = { ...c.pos };
    const behind = { x: tc(16, 4).x - 0.3 * TILE, y: tc(16, 4).y };
    put(cover, { x: c.pos.x + 4 * TILE, y: c.pos.y + 3 * TILE });
    c.begin(cover, 'breath', 1, 0);
    fire(cover);
    const hp2 = (cover.hero.hp = cover.hero.maxHp);
    put(cover, behind);
    for (let i = 0; i < 30; i++) cover.step(NO);
    expect(cover.hero.hp).toBe(hp2);
  });

  it.each(CLASSES)('TC-M4CASTLE-16-2 · GĐ1 (%s): sau Hơi Thở rồng cúi đầu xả nhiệt 2,0 s (lõi lộ)', (cls) => {
    const w = world(cls);
    const b = pub(w);
    b.set('recover', 0, 60_000);
    put(w, { x: b.pos.x, y: b.pos.y + 4 * TILE });
    cast(w, 'breath');
    fire(w);
    expect(b.state).toBe('open');
    expect(b.exposed).toBe(true);
    expect(b.stateUntil - w.time).toBeGreaterThan(2000 - 40);
    expect(b.stateUntil - w.time).toBeLessThanOrEqual(2000 + 1e-6);
  });

  /** Bé đứng sau lưng rồng (rồng nhìn xuống), gọi Quật Đuôi như vòng lặp đòn (hướng = về phía bé). */
  function tailFromBehind() {
    const w = world();
    const b = pub(w);
    b.set('recover', 0, 60_000);
    b.face(0, 1);
    put(w, { x: b.pos.x, y: b.pos.y - 1.5 * TILE });
    return { w, b, tail: cast(w, 'tail') };
  }

  // Đã sửa BUG-L7-02 (trước: it.fails). AC-M4CASTLE-16-2: Quật Đuôi không bao giờ ra. `PatternBoss.begin()` gọi `face(ux, uy)` (quay về phía bé) TRƯỚC `beginCustom`,
  // nên phép thử "bé ở sau lưng" trong `DragonBoss.beginCustom` luôn sai → đòn đổi thành Hơi Thở (nón 50°, báo 1,0 s).
  it('TC-M4CASTLE-16-2 · BUG? bé sau lưng: Quật Đuôi = vòng cung 140° sau lưng, báo ≥ 0,8 s, trúng bé', () => {
    const { w, tail } = tailFromBehind();
    expect(tail).toHaveLength(1);
    expect(tail[0]!.shape).toMatchObject({ type: 'fan', arcDeg: 140 });
    expect((tail[0]!.shape as unknown as { dir: Vec }).dir.y).toBeLessThan(-0.99);
    expect(tail[0]!.ms).toBeGreaterThanOrEqual(800);
    const hp = (w.hero.hp = w.hero.maxHp);
    fire(w);
    expect(w.hero.hp).toBeLessThan(hp);
  });

  // BUG-L7-03 đóng theo PD-416 (S5-b): sửa AC theo game — Quật Đuôi báo 0,9 s (ngoại lệ luật ≥ 1,0 s, đúng sàn 0,9 s). Trước: it.fails "≥ 1,0 s".
  it('TC-M4CASTLE-16-2 · PD-416: Quật Đuôi báo trước 0,9 s', () => {
    const { tail } = tailFromBehind();
    expect(tail[0]!.shape).toMatchObject({ arcDeg: 140 });
    expect(tail[0]!.ms).toBeCloseTo(900, 6);
  });

  it.each(CLASSES)('TC-M4CASTLE-17-1 · GĐ2 ban ngày (%s): Bổ Nhào 3 điểm, mỗi điểm vòng cam báo 1,0 s; sau lần thứ 3 vuốt cắm sàn 3,0 s', (cls) => {
    const w = world(cls);
    const b = pub(w);
    toPhase(w, 2);
    expect(b.hp).toBe(Math.round(b.maxHp * 0.7));
    expect(b.visionCap(w)).toBeNull(); // đang ngày
    put(w, tc(10, 9));
    w.drainEvents();
    cast(w, 'sky');
    let slams = 0;
    for (let i = 0; i < 60 * 8 && b.state !== 'open'; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step(NO);
      for (const e of w.drainEvents() as SimEvent[]) if (e.type === 'bossSlam') slams++;
    }
    expect(b.state).toBe('open');
    expect(slams).toBe(3);
    expect(b.stateUntil - w.time).toBeGreaterThan(3000 - 40);
    expect(b.stateUntil - w.time).toBeLessThanOrEqual(3000 + 1e-6);
  });

  it('TC-M4CASTLE-17-1 · GĐ2: mỗi lần bổ nhào là vòng tròn 1,4 ô dưới chỗ bé, báo 1,0 s', () => {
    const w = world();
    toPhase(w, 2);
    const b = pub(w);
    put(w, tc(10, 9));
    const seen: { r: number; ms: number }[] = [];
    let dangers = cast(w, 'sky');
    for (let k = 0; k < 3; k++) {
      expect(dangers).toHaveLength(1);
      const s = dangers[0]!.shape as unknown as { type: string; from: Vec; radius: number };
      expect(s.type).toBe('circle');
      expect(Math.hypot(s.from.x - w.hero.pos.x, s.from.y - w.hero.pos.y)).toBeLessThan(1);
      seen.push({ r: s.radius, ms: dangers[0]!.ms });
      const start = w.time;
      for (let i = 0; i < 60 * 3 && b.state === 'telegraph_dive' && w.time - start < 1100; i++) {
        w.hero.hp = w.hero.maxHp;
        const before = w.dangers.slice();
        w.step(NO);
        const fresh = w.dangers.filter((d) => !before.includes(d));
        if (fresh.length) {
          dangers = fresh.map((x) => ({ ...x, ms: x.until - w.time }));
          break;
        }
      }
    }
    expect(seen).toHaveLength(3);
    for (const x of seen) {
      expect(x.r).toBeCloseTo(1.4 * TILE, 6);
      expect(x.ms).toBeCloseTo(1000, 6);
    }
  });

  it.each(CLASSES)('TC-M4CASTLE-18-1 · GĐ3 (%s): 1 tia quay 1 vòng / 10 s; luôn đúng 1 gương "sáng" (gương tia sắp quét)', (cls) => {
    const w = world(cls);
    const b = pub(w);
    toPhase(w, 3);
    expect(b.hp).toBe(Math.round(b.maxHp * 0.35));
    b.set('idle', w.time);
    w.drainEvents();
    const a0 = b.beamAngle;
    const beams: number[] = [];
    for (let i = 0; i < 60 * 12 && beams.length < 10; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step(NO);
      for (const e of w.drainEvents()) if (e.type === 'bossFx' && e.fx === 'beam') beams.push(w.time);
      const lit = b.props(w).filter((p) => p.kind === 'mirror' && p.on);
      expect(lit).toHaveLength(1);
    }
    expect(beams).toHaveLength(10);
    expect(b.beamAngle - a0).toBeCloseTo(2 * Math.PI, 6);
    // 10 bước cách nhau 1,0 s → 1 vòng ≈ 10 s.
    expect(beams[9]! - beams[0]!).toBeGreaterThan(9000 - 100);
    expect(beams[9]! - beams[0]!).toBeLessThan(9000 + 400); // làm tròn theo khung 1/60 s
  });

  it('TC-M4CASTLE-18-3 · sau 2 vòng tia không xoay gương: vẫn có gợi ý đánh gương', () => {
    const w = world();
    const b = pub(w);
    toPhase(w, 3);
    b.set('idle', w.time);
    for (let i = 0; i < 60 * 21; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step(NO);
    }
    expect(b.beamSteps).toBeGreaterThanOrEqual(20);
    expect(b.tip(w)).toMatch(/gương/i);
  });

  // BUG? AC-M4CASTLE-18-3: sau 2 vòng, gương GẦN BÉ phải nhấp nháy mạnh. Code: `on: m === next || (hintHard && m === next)` — vế gợi ý
  // trùng vế thường, không có "gần bé" và không có mức "mạnh".
  it.fails('TC-M4CASTLE-18-3 · BUG? sau 2 vòng, gương gần bé nhất sáng (gợi ý) kể cả khi tia chưa tới gương đó', () => {
    const w = world();
    const b = pub(w);
    toPhase(w, 3);
    b.set('idle', w.time);
    const west = w.level.spawns.find((s) => s.kind === 'bprop' && s.data?.tag === 'm' && s.tx < 5)!;
    put(w, { x: (west.tx + 1.2) * TILE, y: (west.ty + 0.5) * TILE });
    let checked = 0;
    for (let i = 0; i < 60 * 32; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step(NO);
      if (b.beamSteps < 20) continue;
      const near = b.props(w).filter((p) => p.kind === 'mirror').sort((p, q) => Math.hypot(p.x - w.hero.pos.x, p.y - w.hero.pos.y) - Math.hypot(q.x - w.hero.pos.x, q.y - w.hero.pos.y))[0]!;
      checked++;
      expect(near.on).toBe(true);
    }
    expect(checked).toBeGreaterThan(0);
  });

  it.each(CLASSES)('TC-M4CASTLE-19-1 · HP về 0 (%s): thanh tẩy Rồng (bossDefeated eclipse_dragon), lối thoát mở', (cls) => {
    const w = world(cls);
    const b = pub(w);
    const exit = w.exits[0]!;
    const atExit = { x: exit.tx * TILE + 32, y: (exit.ty + 1) * TILE + 32 };
    put(w, atExit);
    w.step({ ...NO, interact: true });
    expect(w.drainEvents().map((e) => e.type)).toContain('exitLocked');
    toPhase(w, 3);
    b.set('fallen', w.time, 60_000); // lõi lộ
    expect(b.exposed).toBe(true);
    b.hp = 1;
    put(w, { x: b.pos.x, y: b.pos.y + 70 });
    for (let i = 0; i < 20 && b.alive; i++) b.takeHit(w, 9_999);
    expect(b.alive).toBe(false);
    for (let i = 0; i < 10; i++) w.step(NO);
    expect(w.drainEvents().find((e) => e.type === 'bossDefeated')).toMatchObject({ bossId: 'eclipse_dragon' });
    put(w, atExit);
    let reached = false;
    for (let i = 0; i < 60 * 5 && !reached; i++) {
      w.step({ ...NO, interact: true });
      const t = w.drainEvents().map((e) => e.type);
      expect(t).not.toContain('exitLocked');
      reached = t.includes('exitReached');
    }
    expect(reached).toBe(true);
  });

  it('TC-M4CASTLE-19-1 · thanh tẩy: Đèn Trụ cuối ở ngai tắt suốt trận, thắp lại khi rồng hạ (bossFx pillar_lit), mặt trời bừng (purifyTint #FFF4C2)', () => {
    const w = world();
    const b = pub(w);
    expect(b.spec.purifyTint).toBe(0xfff4c2);
    const exit = w.level.spawns.find((s) => s.kind === 'exit')!;
    const pillar = () => b.props(w).filter((p) => p.kind === 'lamp' && p.x === (exit.tx + 0.5) * TILE && p.y === (exit.ty + 0.5) * TILE);
    expect(pillar()).toHaveLength(1);
    expect(pillar()[0]!.on).toBe(false);
    toPhase(w, 3);
    b.set('fallen', w.time, 60_000);
    b.hp = 1;
    w.drainEvents();
    for (let i = 0; i < 20 && b.alive; i++) b.takeHit(w, 9_999);
    expect(b.alive).toBe(false);
    const ev = w.drainEvents();
    const lit = ev.find((e) => e.type === 'bossFx' && e.fx === 'pillar_lit');
    expect(lit).toMatchObject({ x: (exit.tx + 0.5) * TILE, y: (exit.ty + 0.5) * TILE });
    expect(ev.findIndex((e) => e === lit)).toBeLessThan(ev.findIndex((e) => e.type === 'bossDefeated'));
    expect(pillar()[0]!.on).toBe(true);
    expect(b.clip().name).toBe('defeat'); // phục xuống cúi chào
  });
});
