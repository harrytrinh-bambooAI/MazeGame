// «Giữ Cổng» và «Giữ Đèn» (US-102, TECH-102 thẻ C11, Đ6): hình trong ván: vật phải giữ ba mức, đường quái đi, ô đứng theo vai, quái chờ ra, tiếng.
// Chỉ ĐỌC ảnh chụp cơ chế `hold`; luật ở sim (`sim/mechanisms/hold.ts`).
// Bố cục là dữ liệu (nhiều cửa, vùng đứng hình bất kỳ) để «Giữ Đèn» dùng lại. Hình: atlas `props_hold`
// (art/src/props_hold.mjs, K-260101-184). Cam chỉ dành cho báo nguy của quái nên không dùng ở đây.
import { PAIR_PORTRAITS } from '@/assets/pairs';
import { kidOf, portraitFrame, type Kid } from '@/domain/character/look';
import type { ClassId } from '@/content';
import type Phaser from 'phaser';
import type { Content } from '@/content';
import { TILE } from '@/sim/grid';
import { holdDoor, holdLayoutOf, holdNumbers, holdWave, type Cell, type HoldLayoutDef } from '@/sim/holdMap';
import type { World } from '@/sim/world';
import { gateStage, type GateStage } from '@/domain/holdGate';
import { holdModeOf, type HoldMode } from '@/domain/race';
import { frameSource } from '../../assets/AssetLoader';
import { DEPTH, RES } from '../../config';
import type { Sfx } from '../../audio/Sfx';
import { registerMechView, type MechView } from './registry';

export const HOLD_VIEW_ID = 'hold';

/**
 * Ảnh chụp cơ chế `hold` (TECH-102 mục 4.1), chỉ các trường view đọc. `hp` thang 0..100; `sent` đếm NHÓM đã ra; `counted` theo
 * ghế = «đã được tính»; `wave` lúc chuẩn bị là đợt SẮP tới (từ 0; bằng số đợt = sắp tới boss nhỏ).
 */
export interface HoldSnap {
  ph: 'prep' | 'wave' | 'boss' | 'won' | 'lost';
  wave: number;
  round: number;
  hp: number;
  size: number;
  sent: number;
  counted: readonly boolean[];
  /** uid quái giữ từng chỗ đánh cổng (0 = trống). */
  slots?: readonly number[];
}

export type HoldRole = 'shield' | 'sword' | 'plus' | 'ring';
export interface HoldLayout {
  mode: HoldMode;
  road: readonly Cell[];
  doors: readonly (readonly Cell[])[];
  gate: readonly Cell[];
  /** Chỗ quái đứng đánh cổng: đích của đường. */
  goals: readonly Cell[];
  zones: readonly { role: HoldRole; cells: readonly Cell[] }[];
}

/** `gate` của bố cục = vật phải giữ (cổng, hoặc Đèn Trụ). */
export const holdLayout = (m: HoldLayoutDef, mode: HoldMode = 'gate'): HoldLayout => ({
  mode,
  road: m.road,
  doors: m.doors,
  gate: m.gate,
  goals: m.stands,
  zones: Object.entries(m.zones).map(([role, cells]) => ({ role: role as HoldRole, cells })),
});

export { gateStage, type GateStage };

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
  boss?: true;
}

/** Quái chưa ra: chuẩn bị = cả đợt sắp tới, đang đợt = các nhóm sau `sent`. Cửa của nhóm theo `holdDoor`, cùng luật với lõi. */
export function holdQueue(content: Content, regionId: string, s: HoldSnap, doors: number, mode: HoldMode = 'gate'): Waiting[] {
  if (s.ph !== 'prep' && s.ph !== 'wave') return [];
  const numbers = holdNumbers(content, mode);
  // Hết bảng đợt: lúc chuẩn bị là boss nhỏ đứng chờ ở cửa.
  if (!numbers.waves[String(s.size)]?.[s.wave])
    return s.ph === 'prep' ? [{ door: holdDoor(numbers, s.size, s.wave, 0, doors), enemy: numbers.enemyByRegion[regionId]![0]!, n: 1, boss: true }] : [];
  const out = new Map<string, Waiting>();
  holdWave(content, regionId, s.size, s.wave, mode).forEach((group, k) => {
    if (s.ph === 'wave' && k < s.sent) return;
    for (const enemy of group) {
      const door = holdDoor(numbers, s.size, s.wave, k, doors);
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
/** Quầng của Đèn (mẫu K-237 mục 5): bán kính theo ô; tối thì không còn. */
const GLOW: Record<GateStage, number> = { whole: 2.5, cracked: 1.2, breaking: 0 };
const GLOW_STEPS = 5;
/** Vòng sáng: hình góc là góc trái trên, hình cạnh là cạnh trái; xoay 90° cho phía kia. Nền cách mép 8 px, bo 48. */
const RING_INSET = 8;
const RING_RADIUS = 48;
const SLOT_GAP = 56;
const SLOT_R = 24;

type Host = {
  app?: { store: { get(): { settings: { reduceMotion?: boolean } } }; character?: { classId: ClassId; gender: string; flags: Record<string, true> } | null };
  party?: { info: { profiles: readonly ({ cls: string; g: string; lk?: Kid | undefined } | null | undefined)[] } } | null;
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
  // Vật phải giữ, theo ô.
  const box = {
    left: Math.min(...layout.gate.map((c) => c.tx)) * TILE,
    right: (Math.max(...layout.gate.map((c) => c.tx)) + 1) * TILE,
    top: Math.min(...layout.gate.map((c) => c.ty)) * TILE,
    bottom: (Math.max(...layout.gate.map((c) => c.ty)) + 1) * TILE,
  };
  const lamp = layout.mode === 'lamp';
  /** +1: cửa bên trái vật giữ, -1: bên phải (hình lật, quái chờ xếp cột về phía trong map). */
  const inward = (cells: readonly Cell[]) => (mid(cells[0]!.tx) < box.right ? 1 : -1);
  layout.doors.forEach((cells, d) => {
    [...cells].sort((a, b) => a.ty - b.ty).forEach((c, i) => {
      const art = img(ART, `door_${slice(i, cells.length, 3)}`, mid(c.tx), mid(c.ty), DEPTH.floorObjects);
      if (inward(cells) < 0) art?.setFlipX(true);
    });
    const route = holdRoute(layout, d);
    for (let i = 1; i < route.length - 1; i += 2) {
      const [at, next] = [route[i]!, route[i + 1]!];
      img(ART, 'road_arrow', mid(at.tx), mid(at.ty), DEPTH.floorObjects)?.setRotation(Math.atan2(next.ty - at.ty, next.tx - at.tx));
    }
  });

  // Cổng: mỗi ô một khung. Đèn: một khung 128×168, chân phủ 2×2 ô. Cả hai đổi khung theo mức.
  const gateDepth = DEPTH.actors + box.bottom;
  const centreX = (box.left + box.right) / 2;
  const frame = (stage: GateStage, i: number) => (lamp ? `lamp_${stage}` : `gate_${stage}_${slice(i, layout.gate.length, 4)}`);
  const foot = (name: string, depth: number) => img(ART, name, centreX, box.bottom, depth)?.setOrigin(0.5, 1) ?? null;
  const doors = lamp
    ? [{ x: centreX, img: foot(frame('whole', 0), gateDepth - 1) }]
    : layout.gate.map((c, i) => ({ x: mid(c.tx), img: img(ART, frame('whole', i), mid(c.tx), mid(c.ty), gateDepth - 1) }));
  const glow = lamp ? scene.add.graphics().setDepth(DEPTH.floorObjects + 1).setName('lamp-glow') : null;
  // Chớp của Đèn: đúng hình đó vẽ cộng sáng lên trên (chữ nhật trắng theo ô sẽ lộ ra ngoài thân Đèn).
  const flash = lamp ? foot(frame('whole', 0), gateDepth) : null;
  flash?.setName('lamp-flash').setBlendMode(1).setAlpha(0.5).setVisible(false);
  const marks = scene.add.graphics().setDepth(gateDepth).setName('gate-marks');

  const drawGate = (stage: GateStage, pulse: boolean) => {
    doors.forEach((d, i) => d.img?.setFrame(frame(stage, i)));
    marks.clear();
    if (glow) {
      glow.clear();
      for (let i = GLOW_STEPS; i >= 1 && GLOW[stage]; i--) glow.fillStyle(0x9bff3c, 0.05).fillCircle(centreX, box.top + TILE / 2, (GLOW[stage] * TILE * i) / GLOW_STEPS);
      flash?.setFrame(frame(stage, 0)).setVisible(pulse);
    } else if (pulse) for (const c of layout.gate) marks.fillStyle(0xffffff, 0.35).fillRect(c.tx * TILE, c.ty * TILE, TILE, TILE);
  };

  // Ô đứng: chưa sáng = viền mảnh đứt; được tính = viền đặc, nền sáng, chân dung bé (AC-102-4-3).
  const floor = scene.add.graphics().setDepth(DEPTH.floorObjects + 1).setName('zones');
  const centre = (cells: readonly Cell[]) => ({ x: cells.reduce((a, c) => a + mid(c.tx), 0) / cells.length, y: cells.reduce((a, c) => a + mid(c.ty), 0) / cells.length });
  for (const z of layout.zones) {
    if (z.role === 'ring') continue; // vòng sáng không có dấu vai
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
    // K-260101-278: đúng bé đã đổi nghề (khung ở tờ cặp); khung chưa tải được thì lùi về khung nghề, như HUD.
    const name = cls ? portraitFrame(cls, female ? 'f' : 'm', prof ? kidOf(prof) : mate?.lk) : '';
    const face = cls
      ? (img('icons_portraits', name, x, y, DEPTH.floorObjects + 3) ?? img(PAIR_PORTRAITS, name, x, y, DEPTH.floorObjects + 3) ?? img('icons_portraits', portraitFrame(cls, female ? 'f' : 'm'), x, y, DEPTH.floorObjects + 3))
      : null;
    const size = lamp ? SLOT_R * 2 - 4 : 48;
    portraits.push((face?.setDisplaySize(size, size) ?? label(x, y, String(seat + 1), 28, DEPTH.floorObjects + 3)).setName('portrait'));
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

  // Vòng sáng quanh Đèn (chỉ lúc chuẩn bị): viền đứt, đủ bé thì liền; mỗi bé còn trong ván một ô tròn ở mép dưới.
  let ringObjs: Phaser.GameObjects.GameObject[] = [];
  const drawRing = (cells: readonly Cell[], seats: readonly number[] | null, counted: readonly number[]) => {
    floor.clear();
    for (const o of [...ringObjs, ...portraits]) o.destroy();
    ringObjs = [];
    portraits = [];
    if (!seats) return;
    const xs = cells.map((c) => c.tx);
    const ys = cells.map((c) => c.ty);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const [left, top, w, h] = [x0 * TILE + RING_INSET, y0 * TILE + RING_INSET, (x1 - x0 + 1) * TILE - 2 * RING_INSET, (y1 - y0 + 1) * TILE - 2 * RING_INSET];
    const full = seats.length > 0 && seats.every((s) => counted.includes(s));
    const state = full ? 'on' : 'off';
    floor.fillStyle(ZONE_COLOR.ring, counted.length ? 0.18 : 0.09).fillRoundedRect(left, top, w, h, RING_RADIUS);
    const part = (name: 'corner' | 'edge', tx: number, ty: number, angle: number) => {
      const art = img(ART, `ring_${state}_${name}`, mid(tx), mid(ty), DEPTH.floorObjects + 2);
      if (art) ringObjs.push(art.setAngle(angle));
    };
    part('corner', x0, y0, 0);
    part('corner', x1, y0, 90);
    part('corner', x1, y1, 180);
    part('corner', x0, y1, 270);
    for (let tx = x0 + 1; tx < x1; tx++) (part('edge', tx, y0, 90), part('edge', tx, y1, 270));
    for (let ty = y0 + 1; ty < y1; ty++) (part('edge', x0, ty, 0), part('edge', x1, ty, 180));
    if (!ringObjs.length) floor.lineStyle(full ? 7 : 3, ZONE_COLOR.ring, 1).strokeRoundedRect(left, top, w, h, RING_RADIUS); // chưa có hình
    const y = (y1 + 1) * TILE - RING_INSET;
    seats.forEach((seat, k) => {
      const x = (left + left + w) / 2 + (k - (seats.length - 1) / 2) * SLOT_GAP;
      const inside = counted.includes(seat);
      const slot = scene.add.graphics().setDepth(DEPTH.floorObjects + 2).setName('ring-slot');
      slot.fillStyle(0x14122b, 0.75).fillCircle(x, y, SLOT_R);
      slot.lineStyle(4, ZONE_COLOR.ring, 1);
      if (inside) slot.strokeCircle(x, y, SLOT_R);
      else for (let i = 0; i < 8; i++) (slot.beginPath(), slot.arc(x, y, SLOT_R, (i * Math.PI) / 4, ((i + 0.6) * Math.PI) / 4), slot.strokePath());
      ringObjs.push(slot);
      if (inside) portrait(seat, x, y);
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
      const [x, y] = [mid(c.tx) + inward(cells) * Math.floor(at / cells.length) * TILE, mid(c.ty)];
      const slot = img(ART, q.boss ? 'queue_slot_boss' : 'queue_slot', x, y, DEPTH.floorObjects + 1);
      if (slot) waiting.push(slot);
      const atlas = world.content.enemies.get(q.enemy)?.atlas;
      const face = atlas ? img(atlas, 'idle_down/00', x - 10, y - 10, DEPTH.actors + y) : null;
      // Không kèm số (AC-102-4-16). Boss: cỡ 1,1 ô, vương miện trên đầu (mẫu HUD 5.2).
      if (face) waiting.push(q.boss ? face.setPosition(x, y - 6).setDisplaySize(TILE * 1.1, TILE * 1.1) : face.setScale(0.6 / RES));
      const crown = q.boss ? img('icons_ui', 'crown', x, y - TILE * 0.65, DEPTH.actors + 10_000) : null;
      if (crown) waiting.push(crown.setDisplaySize(30, 30));
    }
  };

  // Quái bắn cổng (AC-102-3-7, mẫu HUD 5.4): chỉ là hình. Đạn bay 350 ms rồi tới dấu trúng; giảm chuyển động: đường chấm + dấu đứng yên.
  type Hit = { from: { x: number; y: number }; to: { x: number; y: number }; ranged: boolean; atlas: string; t0: number; shot: Phaser.GameObjects.Image | null; line: Phaser.GameObjects.Graphics | null; mark: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics | null };
  const pending: number[] = [];
  let hits: Hit[] = [];
  const HIT_DEPTH = DEPTH.actors + 20_000;
  const star = (x: number, y: number) => {
    const art = img(ART, 'hit_gate', x, y, HIT_DEPTH);
    if (art) return art.setDisplaySize(TILE * 0.9, TILE * 0.9);
    const r = TILE * 0.45;
    const pts = Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      const d = i % 2 ? r * 0.35 : r * 0.78;
      return { x: Math.cos(a) * d, y: Math.sin(a) * d };
    });
    const g = scene.add.graphics().setDepth(HIT_DEPTH).setPosition(x, y);
    g.fillStyle(0x14122b, 0.55).fillCircle(0, 0, r).lineStyle(3, 0xffffff, 1).strokeCircle(0, 0, r);
    g.fillStyle(0xffffff, 1).fillPoints(pts as Phaser.Math.Vector2[], true).lineStyle(2, 0x14122b, 1).strokePoints(pts as Phaser.Math.Vector2[], true);
    return g;
  };
  const dropHit = (h: Hit) => {
    h.shot?.destroy();
    h.line?.destroy();
    h.mark?.destroy();
  };
  const drawHits = (now: number, still: boolean) => {
    for (const uid of pending.splice(0)) {
      const e = world.enemies.find((x) => x.uid === uid);
      if (!e) continue;
      const ranged = e.def.role === 'ranged';
      // Cổng: luôn mặt trái. Đèn: điểm trên mép Đèn gần con quái nhất.
      const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
      const to = lamp
        ? { x: clamp(e.pos.x, box.left, box.right), y: clamp(e.pos.y, box.top, box.bottom) }
        : { x: box.left, y: clamp(e.pos.y, box.top + TILE / 4, box.bottom - TILE / 4) };
      hits.push({ from: { x: e.pos.x, y: e.pos.y }, to, ranged, atlas: e.def.atlas ?? '', t0: now, shot: null, line: null, mark: null });
    }
    hits = hits.filter((h) => {
      const fly = h.ranged ? (still ? 300 : 350) : 0;
      const t = now - h.t0;
      if (t < fly) {
        const at = (k: number) => ({ x: h.from.x + (h.to.x - h.from.x) * k, y: h.from.y + (h.to.y - h.from.y) * k });
        if (still) {
          if (!h.line) {
            h.line = scene.add.graphics().setDepth(HIT_DEPTH).setName('hit-line');
            for (let i = 1; i < 12; i++) h.line.fillStyle(0x14122b, 1).fillCircle(at(i / 12).x, at(i / 12).y, 5).fillStyle(0xffffff, 1).fillCircle(at(i / 12).x, at(i / 12).y, 3);
          }
          return true;
        }
        const p = at(t / fly);
        h.shot ??= img(h.atlas, 'projectile_side/00', p.x, p.y, HIT_DEPTH);
        h.shot?.setDisplaySize(TILE * 0.6, TILE * 0.6).setPosition(p.x, p.y).setRotation(Math.atan2(h.to.y - h.from.y, h.to.x - h.from.x));
        h.line ??= scene.add.graphics().setDepth(HIT_DEPTH - 1).setName('hit-tail');
        h.line.clear();
        for (let i = 1; i <= 4; i++) {
          const q = at(Math.max(0, t / fly - i * 0.09));
          h.line.fillStyle(0x14122b, 1).fillCircle(q.x, q.y, 6 - i).fillStyle(0xffffff, 1).fillCircle(q.x, q.y, 4.5 - i);
        }
        return true;
      }
      h.shot?.destroy();
      h.line?.destroy();
      h.shot = h.line = null;
      if (t >= fly + 200) {
        dropHit(h);
        return false;
      }
      h.mark ??= star(h.to.x, h.to.y).setName('gate-hit');
      return true;
    });
  };

  let seen: { ph: HoldSnap['ph']; hp: number; stage: GateStage; round: number } | null = null;
  let lastPulse = -1e9;
  let lastHit = -1e9;
  let drawn = { gate: '', zones: '', queue: '' };
  let now_: { stage: GateStage; lit: HoldRole[]; queue: Waiting[]; pulse: boolean } = { stage: 'whole', lit: [], queue: [], pulse: false };

  return {
    onEvent(ev: { type: string; uid?: number }) {
      // `enemyAttack` của con đang giữ chỗ ở cổng = một đòn vào cổng (con đang đánh bé đã nhả chỗ).
      if (ev.type === 'enemyAttack' && snap.slots?.includes(ev.uid!)) pending.push(ev.uid!);
    },
    update(_alpha: number, now: number) {
      const still = !!host.app?.store.get().settings.reduceMotion;
      const stage = gateStage(snap.hp);
      if (seen && seen.round !== snap.round) pending.length = 0, hits.splice(0).forEach(dropHit);
      drawHits(now, still);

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
      flash?.setPosition(centreX + dx, box.bottom);

      const inside = layout.zones.map((z) => {
        if (snap.ph !== 'prep') return [];
        const cells = new Set(z.cells.map(key));
        return world.heroes.flatMap((h, seat) => (snap.counted[seat] && cells.has(key({ tx: Math.floor(h.pos.x / TILE), ty: Math.floor(h.pos.y / TILE) })) ? [seat] : []));
      });
      const seats = lamp && snap.ph === 'prep' ? world.heroes.flatMap((h, seat) => (h.removed ? [] : [seat])) : null;
      const zk = JSON.stringify([inside, seats]);
      if (drawn.zones !== zk) {
        drawn.zones = zk;
        if (lamp) drawRing(layout.zones[0]!.cells, seats, inside[0]!);
        else drawZones(inside);
      }

      const queue = holdQueue(world.content, region, snap, layout.doors.length, layout.mode);
      const qk = JSON.stringify(queue);
      if (drawn.queue !== qk) (drawn.queue = qk), drawQueue(queue);

      now_ = { stage, lit: layout.zones.flatMap((z, i) => (inside[i]!.length ? [z.role] : [])), queue, pulse };
    },
    state: () => now_,
  };
}

// Nối với module `hold` của sim; trò và bố cục đọc từ mã màn.
registerMechView(HOLD_VIEW_ID, (scene, world, inst) =>
  createHoldView(scene, world, inst as unknown as HoldSnap, holdLayout(holdLayoutOf(world.level.id), holdModeOf(world.level.id))),
);
