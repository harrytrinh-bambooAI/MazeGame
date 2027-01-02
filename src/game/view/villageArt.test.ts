// #60 · AC-103G-60-1/2/3/4/5/6: khu, lối sáng, nhãn NPC — đối chiếu với lưới Làng thật.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../assets/AssetLoader', () => ({ frameSource: (_s: unknown, atlas: string, frame: string) => ({ key: atlas, frame }) }));
vi.mock('../config', () => ({ DEPTH: { actors: 100 }, RES: 2 }));

import { CLASS_PAD, withClassPad } from '@/app/classPad';
import { getContent } from '@/content';
import { villageLevel } from '@/sim/village';
import { goalIcons, villageObjective } from '../hudGoals';
import { FIXED_DECOS, GATE_PATHS, HIDDEN_DECOS, PLAZA, REGION_FLOORS, ZONES, decoBlocked, floorTint, isTap, labelSide, laneOrder, laneState, nearPlaza, onPlaza, pathGate, pathLength, pointOn, regionCell, rugPieces, type Box } from './villageArt';
import { floorFrame } from './floorPattern';
import { FLOOR_FRAMES, VillageView } from './villageView';

const content = getContent();
const all = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const flags = Object.fromEntries([...content.npcs.values()].flatMap((n) => [n.rescuedFlag, n.requires].filter(Boolean).map((f) => [f, true]))) as Record<string, true>;
const level = villageLevel(content, { unlockedRegions: all, flags });
const solid = (tx: number, ty: number) => level.grid.isSolid(tx, ty);

describe('khu (AC-103G-60-2)', () => {
  it('12 khu, biển không trùng, đủ khung hình trong atlas, mọi NPC có chỗ đứng đều thuộc một khu', () => {
    expect(ZONES).toHaveLength(12);
    expect(new Set(ZONES.map((z) => z.sign)).size).toBe(12);
    expect(new Set(ZONES.map((z) => z.color)).size).toBe(12);
    const atlas = readFileSync('art/src/props_village.mjs', 'utf8');
    for (const z of ZONES) expect(atlas, z.sign).toContain(z.sign.slice(5));
    // K-260101-480: 4 NPC mở theo cờ boss (gấu, cua, nấm, hiệp sĩ) phải có trong Làng đủ tiến độ.
    expect(level.spawns.map((q) => q.npcId)).toEqual(expect.arrayContaining(['bear', 'crab', 'mushroom', 'knight']));
    const zoned = new Set(ZONES.flatMap((z) => z.npcs));
    for (const s of level.spawns.filter((s) => s.kind === 'npc')) expect(zoned.has(s.npcId!), s.npcId).toBe(true);
  });
  it('mọi mã trong bảng khu đều có thật (npcs.json hoặc Bệ Đổi Nghề)', () => {
    const real = new Set<string>([...content.npcs.keys(), CLASS_PAD]);
    for (const z of ZONES) {
      for (const id of z.npcs) expect(real.has(id), `${z.sign} ${id}`).toBe(true);
      for (const id of z.rugs.flatMap((r) => r.npcs ?? [])) expect(z.npcs, `${z.sign} ${id}`).toContain(id);
    }
  });
  it('Làng có Bệ Đổi Nghề thì khu đó có thảm và biển', () => {
    const made: string[] = [];
    const obj = (frame: string) => {
      made.push(frame);
      const o: Record<string, unknown> = {};
      for (const k of ['setScale', 'setAngle', 'setTint', 'setAlpha', 'setDepth', 'setOrigin', 'setDisplaySize', 'setVisible']) o[k] = () => o;
      return o;
    };
    const scene = { add: { graphics: () => ({ setDepth: () => ({ clear() {} }) }), image: (_x: number, _y: number, _key: string, frame: string) => obj(frame) } };
    const npcs = withClassPad({ spawns: [] as { id: string; kind: string; tx: number; ty: number }[] }, false, false).spawns.map((s) => ({ npcId: (s as { npcId?: string }).npcId }));
    new VillageView(scene as never, { npcs } as never);
    expect(made.filter((f) => f === 'sign_class')).toHaveLength(1);
    expect(made.filter((f) => f.startsWith('rug_'))).toHaveLength(6);
  });
  it('thảm không phủ tường, không chồng nhau; chân biển ở ô sàn', () => {
    const used = new Set<string>();
    for (const z of ZONES) {
      expect(solid(...(z.foot as [number, number])), z.sign).toBe(false);
      for (const { r } of z.rugs)
        for (const p of rugPieces(r)) {
          expect(solid(p.tx, p.ty), `${z.sign} ${p.tx},${p.ty}`).toBe(false);
          expect(used.has(`${p.tx},${p.ty}`), `${z.sign} ${p.tx},${p.ty}`).toBe(false);
          used.add(`${p.tx},${p.ty}`);
        }
    }
  });
  it('ghép thảm: bốn góc xoay 0/90/180/270, cạnh theo phía, lòng ở giữa', () => {
    const p = rugPieces([0, 0, 3, 3]);
    expect(p.map((x) => `${x.frame.slice(4)}${x.angle}`)).toEqual(['corner0', 'edge0', 'corner90', 'edge270', 'mid0', 'edge90', 'corner270', 'edge180', 'corner180']);
  });
});

describe('lối sáng (AC-103G-60-1, 60-6)', () => {
  it('năm lối tới đúng cổng, không qua tường, NPC, chân biển', () => {
    const blocked = new Set([...level.spawns.filter((s) => s.kind === 'npc').map((s) => `${s.tx},${s.ty}`), ...ZONES.map((z) => z.foot.join(','))]);
    for (const [region, p] of Object.entries(GATE_PATHS)) {
      const gate = level.spawns.find((s) => s.kind === 'gate' && s.regionId === region)!;
      const end = p.at(-1)!;
      expect(Math.hypot(end.x - (gate.tx * 64 + 32), end.y - (gate.ty * 64 + 32)), region).toBeLessThanOrEqual(64);
      const at = { x: 0, y: 0, angle: 0 };
      for (let d = 0; d <= pathLength(p); d += 16) {
        pointOn(p, d, at);
        const t = [Math.floor(at.x / 64), Math.floor(at.y / 64)] as const;
        expect(solid(...t), `${region} ${t}`).toBe(false);
        expect(blocked.has(t.join(',')), `${region} ${t}`).toBe(false);
      }
    }
  });
  it('chỉ vẽ khi mục tiêu trỏ cổng đã mở', () => {
    expect(pathGate('forest', [])).toBe('forest');
    expect(pathGate('mist_swamp', [])).toBeNull();
    expect(pathGate('mist_swamp', ['mist_swamp'])).toBe('mist_swamp');
    expect(pathGate(null, all)).toBeNull();
  });
  it('khung mục tiêu chỉ cùng cổng với lối, không còn ghi cứng Rừng', () => {
    const icons = (gate?: string | null) => goalIcons({ village: true, boss: false, locked: 0, keys: 0, ...(gate !== undefined ? { gate } : {}) });
    expect(icons('crystal_mine')).toBe('💎 ➡️');
    expect(icons('sun_moon_castle')).toBe('🏰 ⬅️');
    expect(icons(null)).toBe('🚪');
    expect(icons()).toBe('🌲 ⬆️');
    expect(villageObjective('Đầm Lầy Sương')).toContain('cổng Đầm Lầy Sương');
    expect(villageObjective(undefined)).toBe('Làng Đom Đóm');
  });
});

describe('chỗ đứng, chỗ chặn không đổi (AC-103G-60-5)', () => {
  it('hình chỉ ở view: sim/village không nhắc tới khu, biển, lối', () => {
    expect(readFileSync('src/sim/village.ts', 'utf8')).not.toMatch(/villageArt|villageView|sign_|rug_/);
  });
});

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const fakeScene = () => {
  const made: any[] = [];
  const node = (frame: string): any => {
    const o: any = { frame, visible: true, calls: [] as unknown[][] };
    const p: any = new Proxy(o, { get: (t, k) => (k in t ? t[k] : k === 'then' ? undefined : (...a: unknown[]) => { if (k === 'setVisible') t.visible = a[0]; if (k === 'setPosition') t.pos = a; if (k === 'setAlpha') t.alpha = a[0]; t.calls.push([k, ...a]); return p; }) });
    return p;
  };
  const add = { graphics: () => node('band'), image: (x: number, y: number, _k: string, frame: string) => { const n = node(frame); n.x = x; n.y = y; made.push(n); return n; } };
  return { scene: { add } as any, made };
};
const view = (ids: string[]) => {
  const f = fakeScene();
  return { ...f, v: new VillageView(f.scene, { content, npcs: ids.map((npcId) => ({ npcId })) } as any) };
};
const frames = (made: any[]) => made.map((m) => m.frame as string);

describe('vẽ trong Làng', () => {
  it('khu chỉ hiện khi có NPC của khu; Đầm: mảnh trái đi với Bà Sậy, biển có khi có bất kỳ ai', () => {
    const a = view(['bao']);
    expect(frames(a.made).filter((x) => x.startsWith('sign_'))).toEqual(['sign_shop']);
    expect(frames(a.made).filter((x) => x.startsWith('rug_'))).toHaveLength(8);
    const b = view(['mien']);
    expect(frames(b.made).filter((x) => x === 'sign_mist_swamp')).toHaveLength(1);
    expect(frames(b.made).filter((x) => x.startsWith('rug_'))).toHaveLength(16);
  });
  it('mũi tên lối đích chạy 96/giây; giảm chuyển động đứng yên cách đầu 62; không tạo thêm mỗi khung; bỏ đích thì lối mở đứng yên', () => {
    const { v, made } = view([]);
    v.setGate('forest');
    const arrows = made.filter((m) => m.frame === 'road_arrow');
    expect(arrows.length).toBe(Math.floor(pathLength(GATE_PATHS['forest']!) / 96));
    v.update(16, true);
    const still = arrows[0].pos.slice();
    expect(still[0]).toBeCloseTo(13 * 64 + 32 + 62);
    v.update(500, true);
    expect(arrows[0].pos).toEqual(still);
    v.update(250, false);
    expect(arrows[0].pos[0]).toBeCloseTo(13 * 64 + 32 + 86);
    for (let i = 0; i < 100; i++) v.update(16, false);
    v.setGate('forest');
    expect(made.filter((m) => m.frame === 'road_arrow')).toHaveLength(arrows.length);
    v.setGate(null);
    // Chỉ còn lối Rừng (đã mở): mũi tên thưa 192, đứng yên.
    const left = made.filter((m) => m.frame === 'road_arrow' && m.visible !== false);
    expect(left).toHaveLength(Math.ceil((pathLength(GATE_PATHS['forest']!) - 96) / 192));
    const at = left[0].pos.slice();
    v.update(500, false);
    expect(left[0].pos).toEqual(at);
  });
});

describe('nhãn NPC né HUD (AC-103G-60-3)', () => {
  const above: Box = { x: 100, y: 10, w: 80, h: 18 };
  const below: Box = { x: 100, y: 110, w: 80, h: 18 };
  const top: Box = { x: 0, y: 0, w: 300, h: 40 };
  const low: Box = { x: 0, y: 100, w: 300, h: 40 };
  it('trên đầu → dưới chân → ẩn; đứng sát thì hiện', () => {
    expect(labelSide('above', above, below, [], false)).toBe('above');
    expect(labelSide('above', above, below, [top], false)).toBe('below');
    expect(labelSide('above', above, below, [top, low], false)).toBe('hidden');
    expect(labelSide('hidden', above, below, [top, low], true)).toBe('below');
  });
  it('về lại trên đầu chỉ khi trống thêm 12 px', () => {
    const edge: Box = { x: 0, y: 30, w: 300, h: 5 }; // cách nhãn 2 px
    expect(labelSide('above', above, below, [edge], false)).toBe('above');
    expect(labelSide('below', above, below, [edge], false)).toBe('below');
  });
  it('đặt nhãn thật: bị che thì xuống y chân + 46, đo theo px màn', () => {
    const { v } = view([]);
    const t: any = { width: 100, height: 20, shown: true, at: null, setVisible(s: boolean) { this.shown = s; return this; }, setPosition(x: number, y: number) { this.at = [x, y]; return this; } };
    v.labels.push({ text: t, x: 200, y: 140, footY: 200, side: 'above' });
    v.placeLabels([{ x: 0, y: 0, w: 400, h: 80 }], (x, y) => ({ x: x / 2, y: y / 2 }), 0.5, { x: 900, y: 900 });
    expect(t.at).toEqual([200, 246]);
    expect(t.shown).toBe(true);
  });
});

// LANG-NEN-5-VUNG-103 (K-260101-361): phần sát mã của US-103-LANG-5-VUNG.
const cells = () => {
  const out: { x: number; y: number; region: string; m: number }[] = [];
  for (let y = 1; y <= 17; y++) for (let x = 1; x <= 25; x++) { const c = !level.grid.isWall(x, y) && regionCell(x, y); if (c) out.push({ x, y, ...c }); }
  return out;
};

describe('sàn 5 vùng (AC-103L-1-1/1-2)', () => {
  it('163 ô đầy, 85 ô mép, đúng bản đồ đối chiếu; mỗi ô một vùng', () => {
    const c = cells();
    expect(c.filter((q) => q.m === 15)).toHaveLength(163);
    expect(c.filter((q) => q.m !== 15)).toHaveLength(85);
    const spec = readFileSync('Docs/design/LANG-NEN-5-VUNG-103.md', 'utf8');
    const map = spec.split('```')[1]!.trim().split('\n');
    const letter: Record<string, string> = { forest: 'f', crystal_mine: 'c', mist_swamp: 'm', gear_citadel: 'g', sun_moon_castle: 's' };
    for (let y = 0; y < 19; y++)
      for (let x = 0; x < 27; x++) {
        const q = c.find((p) => p.x === x && p.y === y);
        const ch = map[y]![x]!;
        expect(q ? (q.m === 15 ? letter[q.region]!.toUpperCase() : letter[q.region]) : ch, `${x},${y}`).toBe(ch);
        if (!q) expect('.#').toContain(ch);
      }
  });
  it('mọi ô dùng khung có trong atlas; đồ rải và đồ cố định cũng vậy; 49 khung lớp sàn', () => {
    const atlas = Object.keys((JSON.parse(readFileSync('public/assets/atlases/props_village_floor.json', 'utf8')) as { frames: Record<string, unknown> }).frames);
    expect(FLOOR_FRAMES).toHaveLength(49);
    for (const f of [...FLOOR_FRAMES, 'plaza', 'emblem', 'emblem_glow', ...Object.keys(REGION_FLOORS).map((r) => `head_${r}`)]) expect(atlas, f).toContain(f);
    for (const q of cells()) {
      const name = q.m === 15 ? `${q.region}_${floorFrame(q.region, q.x, q.y).slice(6)}` : `${q.region}_m${q.m}`;
      expect(FLOOR_FRAMES, name).toContain(name);
    }
    for (const [region, x, y, n] of FIXED_DECOS) {
      expect(atlas).toContain(`${region}_deco_${n}`);
      expect(level.grid.isWall(Math.floor(x), Math.floor(y)), `${x},${y}`).toBe(false);
    }
  });
  it('tint theo kiểu bản đồ: Gốc trắng, Neon / Nhà Cây đúng bảng 5.1', () => {
    expect(floorTint('tiles_village', 'forest')).toBe(0xffffff);
    expect(floorTint('tiles_village', 'mist_swamp')).toBe(0xf2f2f2); // PD-1194: Sát Thủ trên Đầm Gốc ≥ 1,8
    expect(floorTint('tiles_neon_village', 'forest')).toBe(0x8f8f8f);
    expect(floorTint('tiles_treebase_village', 'sun_moon_castle')).toBe(0xffffff);
    expect(floorTint('tiles_treebase_village', 'gear_citadel')).toBe(0xb8b8b8);
  });
  it('K-260101-460: Lâu Đài ở Làng không còn cột trắng, quả cầu tím, ngũ giác vàng', () => {
    const castle = FIXED_DECOS.filter(([r]) => r === 'sun_moon_castle').map(([, , , n]) => n);
    expect(castle).toEqual([0, 0]);
    expect([...HIDDEN_DECOS]).toEqual(['sun_moon_castle_deco_4', 'sun_moon_castle_deco_5']);
  });
  it('không đồ rải trên thảm và trên lối', () => {
    expect(decoBlocked(6, 4)).toBe(true);
    expect(decoBlocked(20, 10)).toBe(true);
    expect(decoBlocked(3, 2)).toBe(false);
  });
});

describe('năm lối (AC-103L-3)', () => {
  it('trạng thái: bé mới 1 đích 4 khoá; vùng nhiệm vụ chưa mở → 0 đích; mở đủ → 1 đích 4 thường; đích vẽ sau cùng', () => {
    const states = (hot: string | null, open: string[]) => laneOrder(hot, open).map((r) => laneState(r, hot, open));
    expect(states(pathGate('forest', []), [])).toEqual(['off', 'off', 'off', 'off', 'hot']);
    expect(states(pathGate('mist_swamp', []), [])).toEqual(['off', 'off', 'off', 'off', 'open']);
    expect(states(pathGate('mist_swamp', all), all)).toEqual(['open', 'open', 'open', 'open', 'hot']);
    expect(laneOrder('mist_swamp', all).at(-1)).toBe('mist_swamp');
  });
  it('không đè thảm, không hai lối nào trùng ô', () => {
    const seen = new Map<string, string>();
    const rugs = new Set(ZONES.flatMap((z) => z.rugs.flatMap((r) => rugPieces(r.r).map((p) => `${p.tx},${p.ty}`))));
    for (const [region, p] of Object.entries(GATE_PATHS)) {
      const at = { x: 0, y: 0, angle: 0 };
      for (let d = 0; d <= pathLength(p); d += 16) {
        pointOn(p, d, at);
        const t = `${Math.floor(at.x / 64)},${Math.floor(at.y / 64)}`;
        expect(rugs.has(t), `${region} ${t}`).toBe(false);
        expect(seen.get(t) ?? region, t).toBe(region);
        seen.set(t, region);
      }
    }
  });
  it('bé mới: bốn cổng và bốn đầu lối có ổ khoá, mở thêm vùng thì ổ khoá ẩn', () => {
    const f = fakeScene();
    const npcs = level.spawns.filter((s) => s.kind === 'gate');
    const v = new VillageView(f.scene, { content, npcs } as any);
    v.setGate('forest', []);
    const locks = () => f.made.filter((m) => m.frame === 'lock' && m.visible !== false).length;
    expect(locks()).toBe(8);
    v.setGate('forest', ['mist_swamp']);
    expect(locks()).toBe(6);
  });
});

describe('bệ biểu tượng (AC-103L-2)', () => {
  it('ô liền cạnh bệ thì được, ô chéo góc và chỗ xuất phát thì không', () => {
    const at = (tx: number, ty: number) => nearPlaza(tx * 64 + 32, ty * 64 + 32);
    for (const [x, y] of [[12, 6], [14, 6], [13, 10], [11, 7], [15, 9]] as const) expect(at(x, y), `${x},${y}`).toBe(true);
    for (const [x, y] of [[11, 6], [11, 10], [15, 6], [15, 10], [13, 11]] as const) expect(at(x, y), `${x},${y}`).toBe(false);
  });
  it('chạm: ≤ 0,4 s và < 12 px; vùng chạm 192 × 192 đúng 9 ô chặn', () => {
    expect(isTap(400, 11)).toBe(true);
    expect(isTap(500, 0)).toBe(false);
    expect(isTap(100, 12)).toBe(false);
    expect(onPlaza(PLAZA.x + 96, PLAZA.y - 96)).toBe(true);
    expect(onPlaza(PLAZA.x + 97, PLAZA.y)).toBe(false);
    for (let y = 7; y <= 9; y++) for (let x = 12; x <= 14; x++) expect(level.grid.isSolid(x, y)).toBe(true);
  });
});
