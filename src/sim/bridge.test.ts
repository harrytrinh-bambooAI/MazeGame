// Cầu gãy (Đầm): chặn ngõ cụt có rương; bộ phận ở nhánh khác; nhặt rồi E để sửa; bot sửa được và mở rương.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { Tile } from './grid';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();

describe('cầu gãy Đầm Lầy Sương', () => {
  it('đa số mê cung Đầm có cầu gãy; màn vẫn hợp lệ (giải được)', () => {
    let withBridge = 0;
    for (let i = 0; i < 30; i++) {
      const r = resolveLevel(content, `gen:mist_swamp:b${i}`, 21);
      expect(validateLevel(r.level).errors, `seed b${i}`).toEqual([]);
      if (r.level.spawns.some((s) => s.kind === 'bgap')) withBridge++;
    }
    expect(withBridge).toBeGreaterThan(5);
  });

  it('bot nhặt bộ phận, sửa cầu, mở rương sau cầu', () => {
    let seed = '';
    for (let i = 0; i < 30 && !seed; i++) if (resolveLevel(content, `gen:mist_swamp:b${i}`, 21).level.spawns.some((s) => s.kind === 'bgap')) seed = `b${i}`;
    const r = resolveLevel(content, `gen:mist_swamp:${seed}`, 21);
    const b = baseStats(content.classes.get('guardian')!, content.progression, 25);
    const w = new World(r.level, content, { seed: 's', heroStats: { ...b, hp: b.hp * 2, atk: b.atk * 2, def: b.def * 2 } });
    const gap = r.level.spawns.find((s) => s.kind === 'bgap')!;
    expect(w.grid.get(gap.tx, gap.ty)).toBe(Tile.Pit);
    const bot = new Bot(w);
    const gaps = r.level.spawns.filter((s) => s.kind === 'bgap');
    let fixes = 0;
    for (let t = 0; t < 60 * 60 * 15 && gaps.some((g) => w.grid.get(g.tx, g.ty) !== Tile.Floor); t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) if (e.type === 'bossFx' && e.fx === 'bridge_fix') fixes++;
    }
    expect(fixes).toBeGreaterThan(0);
    expect(gaps.every((g) => w.grid.get(g.tx, g.ty) === Tile.Floor)).toBe(true);
  });
});

// ---------------------------------------------------------------- Lô 4 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven
describe('cầu gãy Đầm · Lô 4', () => {
  it('TC-M4SWAMP-05-2 cầu đã nối không bị phá lại: 60 s quái/bẫy hoạt động quanh cầu, cầu vẫn là sàn; lưu–nạp giữa màn giữ cầu', () => {
    let seed = '';
    for (let i = 0; i < 30 && !seed; i++) if (resolveLevel(content, `gen:mist_swamp:b${i}`, 21).level.spawns.some((s) => s.kind === 'bgap')) seed = `b${i}`;
    const r = resolveLevel(content, `gen:mist_swamp:${seed}`, 21);
    const b = baseStats(content.classes.get('guardian')!, content.progression, 25);
    const w = new World(r.level, content, { seed: 's', heroStats: b });
    const gap = r.level.spawns.find((s) => s.kind === 'bgap')!;
    const grp = String(gap.data?.blocks);
    const part = r.level.spawns.find((s) => s.kind === 'bpart' && String(s.data?.opens) === grp)!;
    const at = (s: { tx: number; ty: number }) => ({ x: s.tx * 64 + 32, y: s.ty * 64 + 32 });
    const idle = { mx: 0, my: 0, attack: false, interact: false };
    w.hero.pos = at(part);
    w.step(idle);
    w.hero.pos = at(gap);
    w.step({ ...idle, interact: true });
    expect(w.grid.get(gap.tx, gap.ty)).toBe(Tile.Floor);
    // Bé đứng trên cầu 60 s cho quái kéo tới đánh (bất tử bằng hồi máu mỗi khung).
    let hurt = 0;
    for (let t = 0; t < 60 * 60; t++) {
      w.hero.hp = w.hero.maxHp;
      w.hero.pos = at(gap);
      w.step(t % 2 ? { ...idle, attack: true } : idle);
      for (const e of w.drainEvents()) if (e.type === 'heroHurt') hurt++;
      expect(w.grid.get(gap.tx, gap.ty)).toBe(Tile.Floor);
    }
    // Lưu–nạp giữa màn: cầu vẫn nối.
    const inst = w.mechs.find((m) => m.id === 'bridge')!.inst;
    const snap = inst.snapshot!();
    const w2 = new World(r.level, content, { seed: 's', heroStats: b });
    w2.mechs.find((m) => m.id === 'bridge')!.inst.restore!(w2, snap);
    expect(w2.grid.get(gap.tx, gap.ty)).toBe(Tile.Floor);
    console.log(`TC-M4SWAMP-05-2: trúng đòn ${hurt} lần khi đứng trên cầu`);
  });
});
