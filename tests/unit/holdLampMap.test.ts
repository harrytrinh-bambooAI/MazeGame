// US-102 «Giữ Đèn» (thẻ Đ2, TECH-102-GIU-DEN 3.2, 3.3): map hai phía, phía quái tới, vòng sáng, 6 chỗ quanh Đèn.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { holdLevelId, holdModeOf, isShortRun } from '@/domain/race';
import { FlowField } from '@/sim/flowField';
import { Grid, TILE, type Vec } from '@/sim/grid';
import { LAMP_LAYOUT as L } from '@/sim/holdLampMap';
import { holdDoor, holdNumbers, holdWave, type Cell } from '@/sim/holdMap';
import { holdOf } from '@/sim/mechanisms/hold';
import { levelRegion, resolveLevel } from '@/sim/resolveLevel';
import { seats } from '@/sim/holdTestKit';
import { NO_INPUT } from '@/sim/types';
import { STEP_MS, World } from '@/sim/world';

const content = getContent();
const lamp = holdNumbers(content, 'lamp');
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const key = (c: Cell) => `${c.tx},${c.ty}`;
const mid = (c: Cell): Vec => ({ x: c.tx * TILE + TILE / 2, y: c.ty * TILE + TILE / 2 });
const tileOf = (p: Vec): Cell => ({ tx: Grid.tileOf(p.x), ty: Grid.tileOf(p.y) });
/** Quay 180° quanh Đèn (Đèn ở giữa map). */
const turn = (c: Cell): Cell => ({ tx: L.w - 1 - c.tx, ty: L.h - 1 - c.ty });
const set = (cells: readonly Cell[]) => cells.map(key).sort();
/** Khoảng cách theo ô tới mép Đèn (ô kề = 1). */
const toLamp = (c: Cell) => Math.min(...L.gate.map((g) => Math.max(Math.abs(g.tx - c.tx), Math.abs(g.ty - c.ty))));
const level = (region = 'forest') => resolveLevel(content, holdLevelId(region, 'thu', 'lamp'), 5).level;

function field(grid: Grid, targets: readonly Cell[]): FlowField {
  const f = new FlowField(grid, 200);
  f.setTargets(targets.map((c) => c.tx), targets.map((c) => c.ty), targets.length);
  return f;
}
/** Các ô đi qua (kể cả ô đầu) từ `start` tới khi chạm một chỗ đánh. */
function walk(grid: Grid, start: Cell): Cell[] {
  const f = field(grid, L.stands);
  const stands = new Set(L.stands.map(key));
  const out = [start];
  for (let at = start; !stands.has(key(at)); out.push(at)) {
    const n = f.nextStep(mid(at).x, mid(at).y);
    expect(n, `kẹt ở ${key(at)}`).not.toBeNull();
    expect(out.length).toBeLessThan(60);
    at = tileOf(n!);
  }
  return out;
}

describe('map «Giữ Đèn»', () => {
  it('5 vùng dựng được, đúng vùng, không bẫy, không lối ra, không lưu lượt dở', () => {
    for (const region of REGIONS) {
      const id = holdLevelId(region, 'Ab-1', 'lamp');
      expect(holdModeOf(id)).toBe('lamp');
      const r = resolveLevel(content, id, 50);
      expect(r.name).toContain('Giữ Đèn');
      expect(r.level.regionId).toBe(region);
      expect(r.level.spawns.map((s) => s.kind).sort()).toEqual(['hero', 'hold']);
      expect(levelRegion(content, id)).toBe(region);
      expect(isShortRun(id)).toBe(true);
    }
    expect(() => resolveLevel(content, 'hold:lamp:village:a', 1)).toThrow();
  });

  it('Đèn 2×2 ô đặc ở giữa sân; cả map đối xứng khi quay 180° quanh Đèn; cửa A trái, cửa B phải', () => {
    const g = level().grid;
    expect(L.gate).toHaveLength(4);
    expect(set(L.gate.map(turn))).toEqual(set(L.gate));
    for (const c of L.gate) expect(g.isSolid(c.tx, c.ty)).toBe(true);
    for (let ty = 0; ty < g.h; ty++) for (let tx = 0; tx < g.w; tx++) expect(g.isSolid(tx, ty), `${tx},${ty}`).toBe(g.isSolid(L.w - 1 - tx, L.h - 1 - ty));
    expect(L.doors).toHaveLength(2);
    expect(set(L.doors[0]!.map(turn))).toEqual(set(L.doors[1]!));
    for (const c of L.doors[0]!) expect(c.tx).toBe(1);
    for (const c of L.doors[1]!) expect(c.tx).toBe(L.w - 2);
    for (const list of [L.road, L.stands, L.ranged, L.zones.ring!]) expect(set(list.map(turn))).toEqual(set(list));
  });

  it('hai đường dài bằng nhau, mỗi đường 18–24 ô', () => {
    const f = field(level().grid, L.stands);
    const len = L.doors.map((d) => d.map((c) => f.distanceAt(c.tx, c.ty)).sort());
    expect(len[0]).toEqual(len[1]);
    for (const n of len.flat()) expect(n >= 18 && n <= 24, String(n)).toBe(true);
  });

  it('mọi ô của cả hai cửa: lối ngắn nhất nằm trọn trên đường vẽ', () => {
    const g = level().grid;
    const road = new Set(L.road.map(key));
    const stands = new Set(L.stands.map(key));
    for (const start of L.doors.flat()) for (const at of walk(g, start)) if (!stands.has(key(at))) expect(road.has(key(at)), `từ ${key(start)} ra khỏi đường ở ${key(at)}`).toBe(true);
  });

  it('lối rộng ít nhất 3 ô', () => {
    const g = level().grid;
    const open3 = (x0: number, y0: number) => [0, 1, 2].every((dy) => [0, 1, 2].every((dx) => !g.isSolid(x0 + dx, y0 + dy)));
    const narrow: string[] = [];
    for (let ty = 0; ty < g.h; ty++)
      for (let tx = 0; tx < g.w; tx++)
        if (!g.isSolid(tx, ty) && ![0, 1, 2].some((dy) => [0, 1, 2].some((dx) => open3(tx - dx, ty - dy)))) narrow.push(`${tx},${ty}`);
    expect(narrow).toEqual([]);
  });

  it('6 chỗ đánh kề Đèn: 2 trái, 2 phải, 1 trên, 1 dưới; đi tới được từng chỗ từ cả hai cửa', () => {
    const g = level().grid;
    const xs = L.gate.map((c) => c.tx);
    const ys = L.gate.map((c) => c.ty);
    const side = (c: Cell) => (c.tx < Math.min(...xs) ? 'trái' : c.tx > Math.max(...xs) ? 'phải' : c.ty < Math.min(...ys) ? 'trên' : 'dưới');
    expect(L.stands.map(side).sort()).toEqual(['dưới', 'phải', 'phải', 'trái', 'trái', 'trên'].sort());
    for (const c of L.stands) expect(L.gate.some((x) => Math.abs(x.tx - c.tx) + Math.abs(x.ty - c.ty) === 1), key(c)).toBe(true);
    for (const s of L.stands) {
      const f = field(g, [s]);
      for (const d of L.doors.flat()) expect(f.distanceAt(d.tx, d.ty), key(s)).toBeLessThan(Infinity);
    }
  });

  it('quái bắn xa đứng lùi 2 ô ra xa Đèn, cùng số thứ tự với chỗ đánh', () => {
    const g = level().grid;
    L.ranged.forEach((r, i) => {
      const s = L.stands[i]!;
      expect(Math.abs(r.tx - s.tx) + Math.abs(r.ty - s.ty), key(r)).toBe(2);
      expect(toLamp(r), key(r)).toBe(toLamp(s) + 2);
      expect(g.isSolid(r.tx, r.ty)).toBe(false);
    });
  });

  it('vòng sáng = ô nền cách mép Đèn ≤ 2 ô; chỗ vào ván và dậy ngay ngoài vòng, chếch bên Đèn (không phía dưới)', () => {
    const g = level().grid;
    const want: Cell[] = [];
    for (let ty = 0; ty < g.h; ty++) for (let tx = 0; tx < g.w; tx++) if (!g.isSolid(tx, ty) && toLamp({ tx, ty }) <= 2) want.push({ tx, ty });
    expect(Object.keys(L.zones)).toEqual(['ring']);
    expect(set(L.zones.ring!)).toEqual(set(want));
    expect(toLamp(L.safe)).toBe(3);
    expect(L.safe.tx).toBeLessThan(Math.min(...L.gate.map((c) => c.tx)));
    expect(L.safe.ty).toBeLessThanOrEqual(Math.max(...L.gate.map((c) => c.ty)));
    const w = new World(level(), content, { seed: 's', party: seats(3) });
    for (const h of w.heroes) expect(toLamp(tileOf(h.pos)), `ghế ${h.seat}`).toBe(3);
  });
});

/** Phía của từng nhóm theo bảng BALANCE 3.2; phần tử cuối là boss. */
const SIDES: Record<number, string[]> = { 1: ['AAA', 'BBBB', 'AAAAA', 'B'], 2: ['AAA', 'BABA', 'ABABA', 'B'], 3: ['AAA', 'BABA', 'ABABA', 'B'] };

describe('«Giữ Đèn»: phía quái tới (PD-905)', () => {
  it('holdDoor đúng bảng ở 1, 2, 3 bé, cả boss; Giữ Cổng luôn một cửa', () => {
    for (const kids of [1, 2, 3]) {
      const got = SIDES[kids]!.map((want, wave) => Array.from({ length: want.length }, (_, k) => 'AB'[holdDoor(lamp, kids, wave, k, 2)]).join(''));
      expect(got, `${kids} bé`).toEqual(SIDES[kids]);
    }
    for (let wave = 0; wave <= 3; wave++) for (let k = 0; k < 5; k++) expect(holdDoor(holdNumbers(content, 'gate'), 3, wave, k, 1)).toBe(0);
  });

  it('khoá `lamp` chỉ đè số của Đèn: Giữ Cổng đọc đúng như cũ', () => {
    expect(holdNumbers(content, 'gate')).toBe(content.hold);
    expect(content.hold.sides).toBeUndefined();
    expect(lamp.waves).toEqual(content.hold.waves);
    expect(lamp.gate).toEqual(content.hold.gate);
  });

  it.each([1, 2, 3])('trong ván %i bé: từng nhóm và boss ra đúng cửa, đứng trong map', (kids) => {
    const w = new World(level(), content, { seed: 's', party: seats(kids) });
    const h = holdOf(w);
    const got: string[] = [];
    const seen = new Set<number>();
    const doors = L.doors.map((d) => new Set(d.flatMap((c) => [0, 1].map((i) => key({ tx: c.tx + (c.tx === 1 ? i : -i), ty: c.ty })))));
    for (let wave = 0; wave <= 3; wave++) {
      let side = '';
      expect(h.go(w)).toBe(true);
      for (let t = 0; t < 120_000 && (h.ph === 'wave' || h.ph === 'boss'); t += STEP_MS) {
        const fresh = w.enemies.filter((e) => !seen.has(e.uid));
        if (fresh.length) {
          const where = fresh.map((e) => doors.findIndex((d) => d.has(key(tileOf(e.pos)))));
          expect(new Set(where).size, `đợt ${wave + 1}`).toBe(1);
          side += 'AB'[where[0]!];
          // Hạ thẳng: con giáp đang cuộn thì đòn không ăn.
          for (const e of fresh) seen.add(e.uid), (e.hp = 0), e.setState('dead', w.time);
        }
        w.step(w.heroes.map(() => NO_INPUT));
      }
      got.push(side);
    }
    expect(h.ph).toBe('won');
    expect(got).toEqual(SIDES[kids]);
    expect([0, 1, 2].map((wave) => holdWave(content, 'forest', kids, wave, 'lamp').length)).toEqual([3, 4, 5]);
  });

  it('vào vòng sáng rồi đứng yên thì đợt ra; đứng ngoài vòng thì không', () => {
    const w = new World(level(), content, { seed: 's', party: seats(1) });
    const run = (ms: number) => {
      for (let t = 0; t < ms; t += STEP_MS) w.step([NO_INPUT]);
    };
    run(lamp.readyHoldMs + 500);
    expect(holdOf(w).ph).toBe('prep');
    w.heroes[0]!.pos = mid({ tx: L.gate[0]!.tx - 2, ty: L.gate[0]!.ty });
    run(lamp.readyHoldMs + 100);
    expect(holdOf(w).ph).toBe('wave');
    expect(holdOf(w).hp).toBe(lamp.gate.hp);
  });
});

describe('«Giữ Đèn»: quái đi tới Đèn', () => {
  it('bé đứng ngoài map, 3 đợt liền không đỡ: quái từ cả hai cửa tới chỗ đánh, không con nào phải cứu', () => {
    const w = new World(level(), content, { seed: 's', party: seats(3) });
    const h = holdOf(w);
    w.heroes.forEach((x) => (x.pos = { x: -5000, y: -5000 }));
    h.hp = 1e9;
    const hit = new Set<string>();
    for (let wave = 0; wave < 2; wave++) {
      expect(h.go(w)).toBe(true);
      for (let t = 0; t < 60_000; t += STEP_MS) {
        w.step(w.heroes.map(() => NO_INPUT));
        expect(h.slots.filter(Boolean).length).toBeLessThanOrEqual(6);
        h.slots.forEach((uid, i) => {
          if (uid && h.arrivedAt(uid) !== undefined) hit.add(key(L.stands[i]!));
        });
      }
      for (const e of w.enemies) (e.hp = 0), e.setState('dead', w.time);
      w.step(w.heroes.map(() => NO_INPUT));
    }
    expect([...hit].sort()).toEqual(set(L.stands));
    expect(h.rescued).toBe(0);
    expect(h.hp).toBeLessThan(1e9);
  });
});
