// S5-d · Lâu Đài Nhật Nguyệt phần hình (US-M4CASTLE-01/07/08): logic thuần của CastleView + mặt cầu (mech/layers.ts).
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from '@/sim/bossArenas';
import { Grid, TILE, type Vec } from '@/sim/grid';
import type { LevelDef } from '@/sim/level';
import { LAYERS_ID, type LayersInstance } from '@/sim/mechanisms/layers';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import { DAY_NIGHT } from '@/sim/vision';
import { World } from '@/sim/world';
import { CASTLE_VIEW, castleBanners, deckShouldFade, deckTilesOf, eyeDots, moonGlowAlpha, moonLamps, nearDeck, stepDeckAlpha } from './castleLights';
import { DIAMOND_FRAMES, floorFrame } from './floorPattern';

const content = getContent();
const STILL: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const tc = (tx: number, ty: number): Vec => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
// Đọc ẢNH ATLAS THẬT (public/…png — bản game tải), không đọc SVG nguồn (F1 T-04 vẽ lại floor_2 thẳng trên atlas).
const ATLAS = 'public/assets/atlases/tiles_sun_moon_castle';
const atlasImg = decodePng(readFileSync(`${ATLAS}.png`));
/** Giải PNG RGBA 8 bit không xen kẽ (luật phân lớp: lớp game không import tools/ → chép bản tối giản của tools/asset-pipeline/lib/png.mjs). */
function decodePng(buf: Buffer): { width: number; data: Uint8Array } {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  expect([buf[24], buf[25], buf[28]]).toEqual([8, 6, 0]);
  const parts: Buffer[] = [];
  for (let p = 8; p < buf.length; ) {
    const len = buf.readUInt32BE(p);
    if (buf.toString('ascii', p + 4, p + 8) === 'IDAT') parts.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const stride = width * 4;
  const d = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)]!;
    const src = y * (stride + 1) + 1;
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? d[row + x - 4]! : 0;
      const b = y > 0 ? d[row - stride + x]! : 0;
      const c = x >= 4 && y > 0 ? d[row - stride + x - 4]! : 0;
      let v = raw[src + x]!;
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const pp = a + b - c;
        const pa = Math.abs(pp - a);
        const pb = Math.abs(pp - b);
        const pc = Math.abs(pp - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      d[row + x] = v & 0xff;
    }
  }
  return { width, data: d };
}
const atlasFrames = (JSON.parse(readFileSync(`${ATLAS}.json`, 'utf8')) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> }).frames;
/** Số điểm ảnh (đục) của khung có màu gần `hex` (sai số ±6 mỗi kênh). */
const px = (frame: string, hex: string) => {
  const f = atlasFrames[frame]!.frame;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let n = 0;
  for (let y = f.y; y < f.y + f.h; y++)
    for (let x = f.x; x < f.x + f.w; x++) {
      const i = (y * atlasImg.width + x) * 4;
      const d = atlasImg.data;
      if (d[i + 3]! > 200 && Math.abs(d[i]! - r!) <= 6 && Math.abs(d[i + 1]! - g!) <= 6 && Math.abs(d[i + 2]! - b!) <= 6) n++;
    }
  return n;
};

describe('US-M4CASTLE-01 · sàn chàm khảm kim cương mỗi 3 ô, tường đá trắng viền vàng, cờ vàng kim', () => {
  it('AC-M4CASTLE-01-1: tileset tiles_sun_moon_castle; nền chàm #1C2045, kim cương vàng #E6B84A chỉ ở khung floor_0 (ô 3i,3j)', () => {
    for (const f of ['floor_0', 'floor_1', 'floor_2', 'floor_3', 'wall_top_0', 'wall_face_0', 'deco_0']) expect(Object.keys(atlasFrames)).toContain(f);
    // Nền chàm #1C2045 phủ gần hết ô (64×64 = 4096 điểm); kim cương vàng #E6B84A chỉ ở floor_0.
    for (const f of ['floor_0', 'floor_2']) expect(px(f, '#1C2045'), f).toBeGreaterThan(3000);
    expect(px('floor_0', '#E6B84A')).toBeGreaterThan(20);
    for (const f of ['floor_1', 'floor_2']) expect(px(f, '#E6B84A'), f).toBe(0);
    const lvl = resolveLevel(content, 'gen:sun_moon_castle:s5d', 41).level;
    let diamonds = 0;
    for (let y = 0; y < lvl.grid.h; y++)
      for (let x = 0; x < lvl.grid.w; x++) {
        const d = DIAMOND_FRAMES.has(floorFrame(lvl.regionId, x, y));
        expect(d, `${x},${y}`).toBe(x % 3 === 0 && y % 3 === 0);
        if (d && !lvl.grid.isSolid(x, y)) diamonds++;
      }
    expect(diamonds).toBeGreaterThan(10);
  });

  it('tường đá trắng #E6E9F5 viền vàng #E6B84A; cờ deco_0 vàng kim', () => {
    for (const m of [0, 5, 15]) expect(px(`wall_top_${m}`, '#E6E9F5'), `wall_top_${m}`).toBeGreaterThan(1000);
    expect(px('wall_top_0', '#E6B84A')).toBeGreaterThan(100); // viền vàng (ô tường lẻ, đủ 4 mép)
    expect(px('deco_0', '#FFD23F') + px('deco_0', '#E6B84A')).toBeGreaterThan(40); // cờ vàng kim
  });

  it('cờ vàng kim ở chân tường: ô sàn ngay dưới tường, không đè vật, đều nhịp, 30 màn đều có cờ', () => {
    for (let i = 0; i < 30; i++) {
      const lvl = resolveLevel(content, `gen:sun_moon_castle:b${i}`, 41).level;
      const banners = castleBanners(lvl);
      expect(banners.length, `seed b${i}`).toBeGreaterThan(3);
      const taken = new Set(lvl.spawns.map((s) => `${s.tx},${s.ty}`));
      for (const b of banners) {
        expect(lvl.grid.isSolid(b.tx, b.ty)).toBe(false);
        expect(lvl.grid.isWall(b.tx, b.ty - 1)).toBe(true);
        expect(taken.has(`${b.tx},${b.ty}`)).toBe(false);
        expect((b.tx + b.ty) % CASTLE_VIEW.bannerEvery).toBe(0);
      }
      // Cùng màn → cùng chỗ cờ (không rng).
      expect(castleBanners(lvl)).toEqual(banners);
    }
  });
});

/** Màn tay giống src/sim/layers.test.ts: cầu ngang hàng y = 2 từ (2,2) tới (6,2) vắt qua cột tường x = 4; lối dưới cầu ở (3,·) và (5,·). */
function bridgeLevel(): LevelDef {
  const rows = ['#########', '#...#...#', '#...#...#', '#...#...#', '#...#...#', '#########'];
  const tiles = rows.flatMap((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
  const path = '2,2;3,2;4,2;5,2;6,2';
  return {
    id: 'test:s5d-bridge',
    regionId: 'sun_moon_castle',
    level: 41,
    grid: new Grid(rows[0]!.length, rows.length, tiles),
    spawns: [
      { id: 'hero1', kind: 'hero', tx: 1, ty: 4 },
      { id: 'safe1', kind: 'safe', tx: 1, ty: 4 },
      { id: 'exit1', kind: 'exit', tx: 7, ty: 4, data: { decor: 1 } },
      { id: 'lstair1', kind: 'lstair', tx: 2, ty: 2, data: { bridge: 'lb0', path, decor: 1 } },
      { id: 'lstair2', kind: 'lstair', tx: 6, ty: 2, data: { bridge: 'lb0', path, decor: 1 } },
    ],
  };
}

describe('US-M4CASTLE-07 · camera không che nhân vật dưới cầu (PD-424)', () => {
  const stats = () => baseStats(content.classes.get('guardian')!, content.progression, 45);
  const world = () => new World(bridgeLevel(), content, { seed: 's5d', heroStats: stats() });
  const layersOf = (w: World) => w.mechs.find((m) => m.id === LAYERS_ID)!.inst as LayersInstance;
  const heroesOf = (w: World) => w.heroes.map((h) => ({ pos: h.pos, layer: layersOf(w).layerOf(h.seat), removed: h.removed }));

  it('ô mặt cầu = phần giữa dải (bỏ 2 cầu thang)', () => {
    const w = world();
    expect([...deckTilesOf(layersOf(w).bridges, w.grid.w)].sort((a, b) => a - b)).toEqual([2 * 9 + 3, 2 * 9 + 4, 2 * 9 + 5]);
  });

  it('AC-M4CASTLE-07-1: bé tầng 0 đi vào dưới cầu → mặt cầu mờ; rời xa → không mờ', () => {
    const w = world();
    const deck = deckTilesOf(layersOf(w).bridges, w.grid.w);
    expect(deckShouldFade(deck, w.grid.w, heroesOf(w))).toBe(false); // (1,4): xa cầu
    w.hero.pos = tc(3, 3); // sát dưới mặt cầu (3,2), tầng 0
    w.hero.prev = { ...w.hero.pos };
    w.step(STILL);
    expect(layersOf(w).layerOf(0)).toBe(0);
    expect(nearDeck(deck, w.grid.w, w.hero.pos)).toBe(true);
    expect(deckShouldFade(deck, w.grid.w, heroesOf(w))).toBe(true);
  });

  it('bé đang ĐI TRÊN cầu (tầng 1) → mặt cầu không mờ (cầu là chỗ bé đứng)', () => {
    const w = world();
    const deck = deckTilesOf(layersOf(w).bridges, w.grid.w);
    expect(deckShouldFade(deck, w.grid.w, [{ pos: tc(4, 2), layer: 1 }])).toBe(false);
  });

  it('đồng đội dưới cầu cũng làm mờ; bé đã rời ván (removed) thì không', () => {
    const w = world();
    const deck = deckTilesOf(layersOf(w).bridges, w.grid.w);
    const me = { pos: tc(1, 4), layer: 0 };
    expect(deckShouldFade(deck, w.grid.w, [me, { pos: tc(5, 3), layer: 0 }])).toBe(true);
    expect(deckShouldFade(deck, w.grid.w, [me, { pos: tc(5, 3), layer: 0, removed: true }])).toBe(false);
  });

  it('quái đứng ngay dưới cầu cũng làm mờ (vẫn thấy quái)', () => {
    const w = world();
    const deck = deckTilesOf(layersOf(w).bridges, w.grid.w);
    expect(deckShouldFade(deck, w.grid.w, [{ pos: tc(1, 4), layer: 0 }], [{ pos: tc(3, 2), alive: true }])).toBe(true);
    expect(deckShouldFade(deck, w.grid.w, [{ pos: tc(1, 4), layer: 0 }], [{ pos: tc(3, 2), alive: false }])).toBe(false);
  });

  it('alpha 1 → 0,35 trong đúng 150 ms (khung 16,7 ms), giữ 0,35; rời cầu về 1,0 trong 150 ms', () => {
    let a = 1;
    let t = 0;
    while (a > CASTLE_VIEW.deckAlpha) {
      a = stepDeckAlpha(a, true, 1000 / 60);
      t += 1000 / 60;
    }
    expect(a).toBe(0.35);
    expect(t).toBeGreaterThanOrEqual(140);
    expect(t).toBeLessThanOrEqual(150 + 1000 / 60);
    expect(stepDeckAlpha(a, true, 500)).toBe(0.35);
    expect(stepDeckAlpha(0.35, false, 75)).toBeCloseTo(0.675, 5); // nửa đường sau 75 ms
    expect(stepDeckAlpha(0.35, false, 150)).toBe(1);
    expect(stepDeckAlpha(1, false, 1000)).toBe(1);
  });
});

describe('US-M4CASTLE-08 · đêm Lâu Đài: chấm mắt quái ẩn, đèn trăng cyan 2 ô (PD-425)', () => {
  /** Phòng boss Lâu Đài bỏ boss (như src/sim/castleEnemies.test.ts); bé ở (3,5). */
  function yard(night: boolean) {
    const a = bossArena('sun_moon_castle', 50)!;
    a.level.spawns = a.level.spawns.filter((s) => s.kind !== 'boss');
    const w = new World(a.level, content, { seed: 's5d', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 50), hp: 99_999 } });
    w.enemies.length = 0;
    w.hero.pos = tc(3, 5);
    w.hero.prev = { ...w.hero.pos };
    w.time = night ? DAY_NIGHT.dayMs + 200_000 : 60_000;
    w.step(STILL);
    w.drainEvents();
    return w;
  }
  const dots = (w: World) => eyeDots(w.nightNow, w.heroes, w.enemies, (x, y) => w.vision.isVisible(x, y));

  it('AC-M4CASTLE-08-1: đêm, quái ngoài vùng sáng nhưng trong 4,5 ô → 2 chấm mắt mờ (alpha 0,4); xa hơn → không gì', () => {
    const w = yard(true);
    expect(w.nightNow).toBe(true);
    const e = w.spawnEnemy('long_giap', 7, 5);
    e.freezeUntil = 1e12;
    // Giả lập "ngoài vùng sáng": tầm thấy chỉ ô của bé (độc lập bố cục phòng).
    const vis = (x: number, y: number) => Grid.tileOf(x) === 3 && Grid.tileOf(y) === 5;
    expect(eyeDots(true, w.heroes, w.enemies, vis)).toEqual([{ uid: e.uid, x: e.pos.x, y: e.pos.y, alpha: CASTLE_VIEW.eyeAlpha }]);
    e.pos = tc(3 + 5, 5); // 5 ô > 4,5 ô
    expect(eyeDots(true, w.heroes, w.enemies, vis)).toEqual([]);
    // Quái đang chui ẩn (hidden) hoặc đã chết: không chấm.
    e.pos = tc(6, 5);
    e.hidden = true;
    expect(eyeDots(true, w.heroes, w.enemies, vis)).toEqual([]);
  });

  it('quái TRONG vùng sáng: hiện bình thường (không chấm); ban ngày: không chấm', () => {
    const night = yard(true);
    const near = night.spawnEnemy('long_giap', 5, 5);
    near.freezeUntil = 1e12;
    night.step(STILL);
    expect(night.vision.isVisible(near.pos.x, near.pos.y)).toBe(true);
    expect(dots(night)).toEqual([]);
    const day = yard(false);
    day.spawnEnemy('long_giap', 7, 5).freezeUntil = 1e12;
    expect(eyeDots(day.nightNow, day.heroes, day.enemies, () => false)).toEqual([]);
  });

  it('đồng đội ở gần quái cũng thấy chấm (gần = bé bất kỳ ≤ 4,5 ô)', () => {
    const e = { uid: 1, pos: tc(20, 5), alive: true, hidden: false };
    expect(eyeDots(true, [{ pos: tc(3, 5) }], [e], () => false)).toEqual([]);
    expect(eyeDots(true, [{ pos: tc(3, 5) }, { pos: tc(17, 5) }], [e], () => false)).toHaveLength(1);
  });

  it('vùng báo đòn cam vẽ trên lớp tối (vẫn hiện khi quái ẩn); chấm mắt cũng trên lớp tối', () => {
    // config.ts đọc `location` lúc nạp (không chạy trong node) → đọc hằng DEPTH từ mã nguồn.
    const src = readFileSync('src/game/config.ts', 'utf8');
    const depth = (k: string) => Number(src.match(new RegExp(`\\b${k}: ([\\d_]+)`))![1]!.replace(/_/g, ''));
    expect(depth('telegraphTop')).toBeGreaterThan(depth('fog'));
    expect(depth('fog') + 2).toBeLessThan(depth('telegraphTop')); // CastleView: chấm mắt ở fog + 2
    expect(readFileSync('src/game/view/FxView.ts', 'utf8')).toContain('setDepth(DEPTH.telegraphTop)');
  });

  it('AC-M4CASTLE-08-2: Lõi 4,5 ô về đêm; đèn trăng ở mỗi đài trăng (điểm an toàn) quầng cyan bán kính 2 ô, chỉ đêm', () => {
    const w = yard(true);
    expect(w.visionRadius).toBe(4.5);
    const lamps = moonLamps(w.safes);
    expect(lamps.length).toBe(w.safes.length);
    for (const [i, l] of lamps.entries()) {
      expect(l.r).toBe(2 * TILE);
      expect(l).toMatchObject({ x: w.safes[i]!.tx * TILE + TILE / 2, y: w.safes[i]!.ty * TILE + TILE / 2 });
    }
    // Ô trong bán kính 2 ô quanh đài trăng được sim soi sáng (nguồn tĩnh 2,5 ô ≥ 2 ô) → bé đứng đó thấy rõ.
    for (const s of w.safes)
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
        if (w.grid.isSolid(s.tx + dx, s.ty + dy)) continue;
        expect(w.vision.light[(s.ty + dy) * w.grid.w + s.tx + dx]!, `${s.tx + dx},${s.ty + dy}`).toBeGreaterThan(0.5);
      }
    expect(moonGlowAlpha(0)).toBe(0);
    expect(moonGlowAlpha(1)).toBe(CASTLE_VIEW.moonGlow);
    expect(CASTLE_VIEW.moonColor.toString(16)).toMatch(/^5ef2ff$/);
  });
});
