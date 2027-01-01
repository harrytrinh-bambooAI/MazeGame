// «Giữ Cổng» (US-102, TECH-102 thẻ C11): hình trong ván: cổng ba mức, đường quái đi, ô đứng theo vai, quái chờ ra, tiếng.
// Chỉ ĐỌC ảnh chụp cơ chế `hold`; luật ở sim (thẻ C3, C4). Chưa có module `hold` trong sim nên bé không thấy gì.
// Bố cục là dữ liệu (nhiều cửa, vùng đứng hình bất kỳ) để «Giữ Đèn» dùng lại. Hình: atlas `props_hold`
// (art/src/props_hold.mjs, K-260101-184). Cam chỉ dành cho báo nguy của quái nên không dùng ở đây.
import type Phaser from 'phaser';
import type { Content } from '@/content';
import { TILE } from '@/sim/grid';
import { HOLD_LAYOUT, holdWave, type Cell } from '@/sim/holdMap';
import type { World } from '@/sim/world';
import { frameSource } from '../../assets/AssetLoader';
import { DEPTH, RES } from '../../config';
import type { Sfx } from '../../audio/Sfx';
import { registerMechView, type MechView } from './registry';

export const HOLD_VIEW_ID = 'hold';

/**
 * KIỂU TẠM, chờ C4 xác nhận: ảnh chụp cơ chế `hold` (TECH-102 mục 4.1), chỉ các trường view đọc.
 * TECH chưa định: hp theo thang nào (ở đây 0..100, BALANCE 2.1), `sent` đếm nhóm hay con (ở đây NHÓM), tên hai dấu chuẩn bị
 * (ở đây `counted` theo ghế = «đã được tính»), `wave` lúc chuẩn bị là đợt SẮP tới (từ 0).
 */
export interface HoldSnap {
  ph: 'prep' | 'wave' | 'boss' | 'won' | 'lost';
  wave: number;
  round: number;
  hp: number;
  size: number;
  sent: number;
  counted: readonly boolean[];
}

export type HoldRole = 'shield' | 'sword' | 'plus' | 'ring';
export interface HoldLayout {
  road: readonly Cell[];
  doors: readonly (readonly Cell[])[];
  gate: readonly Cell[];
  /** Chỗ quái đứng đánh cổng: đích của đường. */
  goals: readonly Cell[];
  zones: readonly { role: HoldRole; cells: readonly Cell[] }[];
}

export const holdLayout = (m: typeof HOLD_LAYOUT): HoldLayout => ({
  road: m.road,
  doors: m.doors,
  gate: m.gate,
  goals: m.stands,
  zones: (['shield', 'sword', 'plus'] as const).map((role) => ({ role, cells: m.zones[role] })),
});

export type GateStage = 'whole' | 'cracked' | 'breaking';
/** BALANCE 2.1: lành > 60, nứt 31–60, sắp vỡ ≤ 30 (đề xuất, chưa đo). */
export const gateStage = (hp: number): GateStage => (hp > 60 ? 'whole' : hp > 30 ? 'cracked' : 'breaking');

const key = (c: Cell) => `${c.tx},${c.ty}`;
const mid = (n: number) => n * TILE + TILE / 2;

/** Đường từ giữa cửa `door` tới chỗ đánh cổng gần nhất; ô sát mép tốn hơn nên đường đi giữa lối. */
export function holdRoute(l: HoldLayout, door: number): Cell[] {
  const cells = l.doors[door]!;
  const start = cells[Math.floor(cells.length / 2)]!;
  const walk = new Set([...l.road, ...l.goals, ...cells].map(key));
  const goals = new Set(l.goals.map(key));
  const edge = (c: Cell) => [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => !walk.has(key({ tx: c.tx + dx, ty: c.ty + dy }))));
  const open = [{ cost: 0, path: [start] }];
  const seen = new Set<string>();
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const { cost, path } = open.shift()!;
    const at = path.at(-1)!;
    if (goals.has(key(at))) return path;
    if (seen.has(key(at))) continue;
    seen.add(key(at));
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
      const next = { tx: at.tx + dx, ty: at.ty + dy };
      if (walk.has(key(next)) && !seen.has(key(next))) open.push({ cost: cost + (edge(next) ? 3 : 1), path: [...path, next] });
    }
  }
  return [];
}

export interface Waiting {
  door: number;
  enemy: string;
  n: number;
}

/** Quái chưa ra: chuẩn bị = cả đợt sắp tới, đang đợt = các nhóm sau `sent`. TẠM: nhóm k ra cửa k % số cửa. */
export function holdQueue(content: Content, regionId: string, s: HoldSnap, doors: number): Waiting[] {
  if ((s.ph !== 'prep' && s.ph !== 'wave') || !content.hold.waves[String(s.size)]?.[s.wave]) return [];
  const out = new Map<string, Waiting>();
  holdWave(content, regionId, s.size, s.wave).forEach((group, k) => {
    if (s.ph === 'wave' && k < s.sent) return;
    for (const enemy of group) {
      const door = k % doors;
      const w = out.get(`${door}:${enemy}`) ?? { door, enemy, n: 0 };
      w.n++;
      out.set(`${door}:${enemy}`, w);
    }
  });
  return [...out.values()];
}

const ART = 'props_hold';
/** Vùng chưa có hình riêng (vòng của «Giữ Đèn») vẽ bằng nét. */
const ZONE_COLOR: Record<HoldRole, number> = { shield: 0x4fc3ff, sword: 0xc9b6ff, plus: 0x5ee06a, ring: 0x9fe8ff };
/** Hình cao `n` khung: ô đầu, ô cuối, các ô giữa luân phiên. */
const slice = (i: number, cells: number, n: number) => (i === 0 ? 0 : i === cells - 1 ? n - 1 : 1 + ((i - 1) % (n - 2)));
const PULSE_GAP = 340; // ≤ 3 lần chớp mỗi giây (AC-102-3-6)
const PULSE_MS = 150;
const HIT_SOUND_GAP = 1000;

type Host = {
  app?: { store: { get(): { settings: { reduceMotion?: boolean } } }; character?: { classId: string; gender: string } | null };
  party?: { info: { profiles: readonly ({ cls: string; g: string } | null | undefined)[] } } | null;
  mySeat?: number;
  sfx?: Sfx;
};
type Obj = Phaser.GameObjects.Image | Phaser.GameObjects.Text;

/** Cạnh ngoài của một vùng ô bất kỳ. */
function outline(cells: readonly Cell[], line: (x0: number, y0: number, x1: number, y1: number) => void) {
  const has = new Set(cells.map(key));
  for (const c of cells) {
    const x = c.tx * TILE;
    const y = c.ty * TILE;
    const open = (dx: number, dy: number) => !has.has(key({ tx: c.tx + dx, ty: c.ty + dy }));
    if (open(0, -1)) line(x + 3, y + 3, x + TILE - 3, y + 3);
    if (open(0, 1)) line(x + 3, y + TILE - 3, x + TILE - 3, y + TILE - 3);
    if (open(-1, 0)) line(x + 3, y + 3, x + 3, y + TILE - 3);
    if (open(1, 0)) line(x + TILE - 3, y + 3, x + TILE - 3, y + TILE - 3);
  }
}

export function createHoldView(scene: Phaser.Scene, world: World, snap: HoldSnap, layout: HoldLayout): MechView {
  const host = scene as unknown as Host;
  const region = world.level.regionId;
  const img = (group: string, frame: string, x: number, y: number, depth: number) => {
    const src = frameSource(scene, group, frame);
    return src ? scene.add.image(x, y, src.key, src.frame).setScale(1 / RES).setDepth(depth) : null;
  };
  const label = (x: number, y: number, text: string, size: number, depth: number) =>
    scene.add.text(x, y, text, { fontSize: `${size}px`, fontStyle: 'bold', color: '#ffffff', stroke: '#14122b', strokeThickness: 5 }).setOrigin(0.5).setDepth(depth);

  // Đường quái đi: nền lối + mũi chỉ hướng (đứng yên), có từ trước khi quái ra (AC-102-4-4).
  for (const c of layout.road) img(`tiles_${region}`, 'floor_path', mid(c.tx), mid(c.ty), DEPTH.floorFx);
  layout.doors.forEach((cells, d) => {
    cells.forEach((c, i) => img(ART, `door_${slice(i, cells.length, 3)}`, mid(c.tx), mid(c.ty), DEPTH.floorObjects));
    const route = holdRoute(layout, d);
    for (let i = 1; i < route.length - 1; i += 2) {
      const [at, next] = [route[i]!, route[i + 1]!];
      img(ART, 'road_arrow', mid(at.tx), mid(at.ty), DEPTH.floorObjects)?.setRotation(Math.atan2(next.ty - at.ty, next.tx - at.tx));
    }
  });

  // Cổng: mỗi ô một khung, đổi khung theo mức.
  const gateDepth = DEPTH.actors + (Math.max(...layout.gate.map((c) => c.ty)) + 1) * TILE;
  const gateFrame = (stage: GateStage, i: number) => `gate_${stage}_${slice(i, layout.gate.length, 4)}`;
  const doors = layout.gate.map((c, i) => ({ x: mid(c.tx), img: img(ART, gateFrame('whole', i), mid(c.tx), mid(c.ty), gateDepth - 1) }));
  const marks = scene.add.graphics().setDepth(gateDepth).setName('gate-marks');

  const drawGate = (stage: GateStage, pulse: boolean) => {
    doors.forEach((d, i) => d.img?.setFrame(gateFrame(stage, i)));
    marks.clear();
    if (pulse) for (const c of layout.gate) marks.fillStyle(0xffffff, 0.35).fillRect(c.tx * TILE, c.ty * TILE, TILE, TILE);
  };

  // Ô đứng: chưa sáng = viền mảnh đứt; được tính = viền đặc, nền sáng, chân dung bé (AC-102-4-3).
  const floor = scene.add.graphics().setDepth(DEPTH.floorObjects + 1).setName('zones');
  const centre = (cells: readonly Cell[]) => ({ x: cells.reduce((a, c) => a + mid(c.tx), 0) / cells.length, y: cells.reduce((a, c) => a + mid(c.ty), 0) / cells.length });
  for (const z of layout.zones) {
    const { x, y } = centre(z.cells);
    img(ART, `role_${z.role}`, x, y - 8, DEPTH.floorObjects + 2);
  }
  let pads: Phaser.GameObjects.Image[] = [];
  let portraits: Obj[] = [];
  const portrait = (seat: number, x: number, y: number) => {
    const prof = seat === host.mySeat ? host.app?.character : null;
    const mate = host.party?.info.profiles[seat];
    const cls = prof?.classId ?? mate?.cls;
    const female = prof ? prof.gender === 'female' : mate?.g === 'f';
    const face = cls ? img('icons_portraits', `${cls}_${female ? 'female' : 'male'}`, x, y, DEPTH.floorObjects + 3) : null;
    portraits.push((face?.setDisplaySize(48, 48) ?? label(x, y, String(seat + 1), 28, DEPTH.floorObjects + 3)).setName('portrait'));
  };
  const drawZones = (inside: readonly number[][]) => {
    floor.clear();
    for (const p of [...pads, ...portraits]) p.destroy();
    pads = [];
    portraits = [];
    layout.zones.forEach((z, i) => {
      const seats = inside[i]!;
      const has = new Set(z.cells.map(key));
      const art = z.cells.flatMap((c) => {
        // một khung góc, lật theo vị trí của ô trong vùng 2×2
        const pad = img(ART, `zone_${z.role}_${seats.length ? 'on' : 'off'}`, mid(c.tx), mid(c.ty), DEPTH.floorObjects + 1);
        return pad ? [pad.setFlip(has.has(key({ tx: c.tx - 1, ty: c.ty })), has.has(key({ tx: c.tx, ty: c.ty - 1 })))] : [];
      });
      pads.push(...art);
      if (!art.length) {
        const color = ZONE_COLOR[z.role];
        for (const c of z.cells) floor.fillStyle(color, seats.length ? 0.38 : 0.1).fillRect(c.tx * TILE + 3, c.ty * TILE + 3, TILE - 6, TILE - 6);
        floor.lineStyle(seats.length ? 7 : 3, color, seats.length ? 1 : 0.75);
        outline(z.cells, (x0, y0, x1, y1) => {
          if (seats.length) floor.lineBetween(x0, y0, x1, y1);
          else for (let t = 0; t < 1; t += 0.4) floor.lineBetween(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, x0 + (x1 - x0) * (t + 0.2), y0 + (y1 - y0) * (t + 0.2));
        });
      }
      const { x, y } = centre(z.cells);
      seats.forEach((seat, k) => portrait(seat, x + (k - (seats.length - 1) / 2) * 50, y + 38));
    });
  };

  // Quái đang chờ ra: hình quái sẵn có + số con, đứng ở cửa.
  let waiting: Obj[] = [];
  const drawQueue = (queue: readonly Waiting[]) => {
    for (const o of waiting) o.destroy();
    waiting = [];
    const used = layout.doors.map(() => 0);
    for (const q of queue) {
      const cells = layout.doors[q.door]!;
      const at = used[q.door]!++;
      const c = cells[at % cells.length]!;
      const [x, y] = [mid(c.tx) + Math.floor(at / cells.length) * TILE, mid(c.ty)];
      const slot = img(ART, 'queue_slot', x, y, DEPTH.floorObjects + 1);
      if (slot) waiting.push(slot);
      const atlas = world.content.enemies.get(q.enemy)?.atlas;
      const face = atlas ? img(atlas, 'idle_down/00', x - 10, y - 10, DEPTH.actors + y) : null;
      if (face) waiting.push(face.setScale(0.6 / RES));
      waiting.push(label(x + 26, y + 10, `×${q.n}`, 26, DEPTH.actors + 10_000)); // số con luôn trên hình quái
    }
  };

  let seen: { ph: HoldSnap['ph']; hp: number; stage: GateStage; round: number } | null = null;
  let lastPulse = -1e9;
  let lastHit = -1e9;
  let drawn = { gate: '', zones: '', queue: '' };
  let now_: { stage: GateStage; lit: HoldRole[]; queue: Waiting[]; pulse: boolean } = { stage: 'whole', lit: [], queue: [], pulse: false };

  return {
    update(_alpha: number, now: number) {
      const still = !!host.app?.store.get().settings.reduceMotion;
      const stage = gateStage(snap.hp);

      if (seen && seen.round === snap.round) {
        const sfx = host.sfx;
        if (snap.hp < seen.hp) {
          if (!still && now - lastPulse >= PULSE_GAP) lastPulse = now;
          if (now - lastHit >= HIT_SOUND_GAP) (lastHit = now), sfx?.clang();
        }
        if (seen.ph === 'prep' && (snap.ph === 'wave' || snap.ph === 'boss')) sfx?.bell([{ freq: 523, delay: 0 }, { freq: 784, delay: 0.18 }]);
        const dark = stage === 'breaking' && seen.stage !== 'breaking';
        if (dark || (snap.ph === 'lost' && seen.ph !== 'lost')) sfx?.locked();
        if (snap.ph === 'won' && seen.ph !== 'won') sfx?.win();
      } else lastPulse = lastHit = -1e9; // lần đầu thấy hoặc 🔁: không phát dồn
      seen = { ph: snap.ph, hp: snap.hp, stage, round: snap.round };

      const since = now - lastPulse;
      const pulse = !still && since < PULSE_MS;
      const dx = pulse ? (since < PULSE_MS / 2 ? 3 : -3) : 0;
      if (drawn.gate !== `${stage}${pulse}`) (drawn.gate = `${stage}${pulse}`), drawGate(stage, pulse);
      marks.setPosition(dx, 0);
      for (const d of doors) d.img?.setPosition(d.x + dx, d.img.y);

      const inside = layout.zones.map((z) => {
        if (snap.ph !== 'prep') return [];
        const cells = new Set(z.cells.map(key));
        return world.heroes.flatMap((h, seat) => (snap.counted[seat] && cells.has(key({ tx: Math.floor(h.pos.x / TILE), ty: Math.floor(h.pos.y / TILE) })) ? [seat] : []));
      });
      const zk = JSON.stringify(inside);
      if (drawn.zones !== zk) (drawn.zones = zk), drawZones(inside);

      const queue = holdQueue(world.content, region, snap, layout.doors.length);
      const qk = JSON.stringify(queue);
      if (drawn.queue !== qk) (drawn.queue = qk), drawQueue(queue);

      now_ = { stage, lit: layout.zones.flatMap((z, i) => (inside[i]!.length ? [z.role] : [])), queue, pulse };
    },
    state: () => now_,
  };
}

// Nối sẵn: khi sim có module `hold` (C4) thì view tự chạy. «Giữ Đèn» (Đ1) sẽ chọn bố cục theo mã màn.
registerMechView(HOLD_VIEW_ID, (scene, world, inst) => createHoldView(scene, world, inst as unknown as HoldSnap, holdLayout(HOLD_LAYOUT)));
