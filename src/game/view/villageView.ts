// #60 + LANG-NEN-5-VUNG-103: sàn 5 vùng, thảm, biển khu, bệ biểu tượng, năm lối + mũi tên, đặt lại nhãn NPC. Chỉ hình, không chặn đường.
import type Phaser from 'phaser';
import type { World } from '@/sim/world';
import { DEPTH, RES } from '../config';
import { frameSource } from '../assets/AssetLoader';
import { floorFrame } from './floorPattern';
import { GATE_PATHS, NEAR, PLAZA, REGION_FLOORS, ZONES, floorTint, labelSide, laneOrder, laneState, pathLength, pointOn, regionCell, regionOpen, rugPieces, type Box, type LabelSide, type VPt } from './villageArt';

const T = 64;
const ARROW_GAP = 96;
const ARROW_SPEED = 96;
/** Lối đích: mũi đầu cách điểm đầu chừng này khi giảm chuyển động. */
const ARROW_STILL = 62;
const OPEN_GAP = 192;
const ATLAS = 'props_village_floor';
const REGIONS = Object.keys(REGION_FLOORS);
const RIMS = [...new Set(Object.values(REGION_FLOORS).flatMap((f) => f.edge))];
/** 49 khung ô của lớp sàn vùng, xếp lưới 16 cột (một hàng dài vượt cỡ hình tối đa của điện thoại). */
export const FLOOR_FRAMES: readonly string[] = [
  ...Object.entries(REGION_FLOORS).flatMap(([id, f]) => [...f.floor.map((n) => `${id}_${n}`), ...f.edge.map((m) => `${id}_m${m}`)]),
  ...RIMS.map((m) => `rim_m${m}`),
];
/** Góc (độ) của tấm màu trên bệ, khớp art/src/village_floor.mjs. */
const PANEL: Record<string, number> = { forest: -90, crystal_mine: 0, mist_swamp: 62, gear_citadel: 118, sun_moon_castle: 206 };
const LANE_W = {
  hot: [[55, 'white'], [50, 'ink'], [44, 'color'], [34, 'inner']],
  open: [[36, 'ink'], [30, 'color'], [22, 'inner']],
  off: [[32, 'ink'], [26, 'rim'], [21, 'base']],
} as const;
const mix = (c: number, k: number) => {
  const ch = (shift: number, base: number) => Math.round(((c >> shift) & 255) * k + base * (1 - k)) << shift;
  return ch(16, 0x1b) | ch(8, 0x20) | ch(0, 0x40);
};

export interface NpcLabel {
  text: Phaser.GameObjects.Text;
  x: number;
  /** Chỗ trên đầu. */
  y: number;
  /** Chân NPC (ô): chỗ dưới chân = footY + 46. */
  footY: number;
  side: LabelSide;
}

export class VillageView {
  private band: Phaser.GameObjects.Graphics;
  private arrows: Phaser.GameObjects.Image[] = [];
  /** Số mũi tên của lối đích (đứng đầu `arrows`, chỉ chúng chạy). */
  private hotArrows = 0;
  private gate: string | null = null;
  private unlocked: readonly string[] = [];
  private drawn = '';
  private shift = ARROW_STILL;
  private len = 0;
  private at = { x: 0, y: 0, angle: 0 };
  private heads = new Map<string, Phaser.GameObjects.Image>();
  private headLocks = new Map<string, Phaser.GameObjects.Image>();
  private gateLocks = new Map<string, Phaser.GameObjects.Image>();
  /** Bệ giữa làng (thiếu atlas → false: LevelView giữ tháp cũ, vẫn bấm được). */
  hasPlaza = false;
  private lit: readonly string[] = [];
  private panels?: Phaser.GameObjects.Graphics;
  private glow?: Phaser.GameObjects.Image;
  private emblem?: Phaser.GameObjects.Image;
  private bubble?: Phaser.GameObjects.Image;
  private pulse: Phaser.Tweens.Tween | undefined;
  private near = '';
  readonly labels: NpcLabel[] = [];

  constructor(private scene: Phaser.Scene, private world: World, private tileGroup = 'tiles_village') {
    this.regionFloor();
    this.band = scene.add.graphics().setDepth(12);
    this.plaza();
    this.zones();
  }

  private image(x: number, y: number, atlas: string, frame: string) {
    const src = frameSource(this.scene, atlas, frame);
    return src ? this.scene.add.image(x, y, src.key, src.frame).setScale(1 / RES) : undefined;
  }

  /** Mức A: ô đầy + ô mép mảnh lục giác (độ sâu 0,5) và viền màu vùng (0,6), trên sàn làng. */
  private regionFloor() {
    const s = this.scene;
    const grid = this.world.grid;
    if (!grid || !s.make?.tilemap || !frameSource(s, ATLAS, FLOOR_FRAMES[0]!)) return;
    const S = T * RES;
    const key = `villagefloor:${RES}`;
    if (!s.textures.exists(key)) {
      const canvas = s.textures.createCanvas(key, 16 * S, Math.ceil(FLOOR_FRAMES.length / 16) * S)!;
      FLOOR_FRAMES.forEach((name, i) => {
        const src = frameSource(s, ATLAS, name);
        if (src) canvas.drawFrame(src.key, src.frame, (i % 16) * S, Math.floor(i / 16) * S);
      });
      canvas.refresh();
    }
    const map = s.make.tilemap({ tileWidth: S, tileHeight: S, width: grid.w, height: grid.h });
    const tiles = map.addTilesetImage(key, key, S, S, 0, 0)!;
    const floor = map.createBlankLayer('vfloor', tiles)!;
    const rim = map.createBlankLayer('vrim', tiles)!;
    for (let y = 1; y < grid.h - 1; y++)
      for (let x = 1; x < grid.w - 1; x++) {
        const c = !grid.isWall(x, y) && regionCell(x, y);
        if (!c) continue;
        const name = c.m === 15 ? `${c.region}_${floorFrame(c.region, x, y).slice('floor_'.length)}` : `${c.region}_m${c.m}`;
        floor.putTileAt(FLOOR_FRAMES.indexOf(name), x, y).tint = floorTint(this.tileGroup, c.region);
        if (c.m !== 15) rim.putTileAt(FLOOR_FRAMES.indexOf(`rim_m${c.m}`), x, y).tint = this.color(c.region);
      }
    floor.setScale(1 / RES).setDepth(0.5);
    rim.setScale(1 / RES).setDepth(0.6).setAlpha(this.tileGroup.startsWith('tiles_neon') ? 0.85 : 0.5);
  }

  private color(region: string) {
    return parseInt((this.world.content.regionById.get(region)?.gateColor ?? '#9BFF3C').slice(1), 16);
  }

  /** Bệ 3×3 ô thay tháp Đèn Trụ: logo game ở giữa, năm tấm màu chỉ về đầu năm lối. */
  private plaza() {
    if (!frameSource(this.scene, ATLAS, 'plaza') || !frameSource(this.scene, ATLAS, 'emblem')) return;
    this.hasPlaza = true;
    const { x, y } = PLAZA;
    for (let i = 0; i < 9; i++) this.image(x + ((i % 3) - 1) * T, y + (Math.floor(i / 3) - 1) * T, this.tileGroup, 'floor_0')?.setDepth(11);
    this.image(x, y, ATLAS, 'plaza')?.setDepth(11.1);
    this.panels = this.scene.add.graphics().setDepth(11.15);
    this.glow = this.image(x, y, ATLAS, 'emblem_glow')?.setDepth(11.2).setDisplaySize(127.5, 127.5).setAlpha(0.35);
    this.emblem = this.image(x, y, ATLAS, 'emblem')?.setDepth(11.3).setDisplaySize(102, 102);
    this.bubble = this.image(x + 74, y + 22, 'icons_ui', 'interact')?.setDepth(DEPTH.fx - 2).setDisplaySize(36, 36).setVisible(false);
  }

  /** Vùng đã hạ boss (chấm trắng giữa tấm). */
  setLit(lit: readonly string[]) {
    this.lit = lit;
    this.drawPanels();
  }

  private drawPanels() {
    const g = this.panels?.clear();
    if (!g) return;
    const cx = PLAZA.x;
    const cy = PLAZA.y - 4;
    for (const [region, deg] of Object.entries(PANEL)) {
      const a = (deg * Math.PI) / 180;
      const p = (q: number, k: number) => ({ x: cx + Math.cos(a + k) * q, y: cy + Math.sin(a + k) * q });
      if (!regionOpen(region, this.unlocked)) g.fillStyle(0x14122b, 0.72).fillPoints([p(54, -0.24), p(69, -0.19), p(77, 0), p(69, 0.19), p(54, 0.24)] as Phaser.Math.Vector2[], true);
      else if (this.lit.includes(region)) g.fillStyle(0xffffff, 1).fillCircle(p(67, 0).x, p(67, 0).y, 4.5);
    }
  }

  /** Đứng sát: quầng đầy + bàn tay; giảm chuyển động thì sáng đều, không nhịp. */
  setNear(on: boolean, reduce: boolean) {
    const state = on ? (reduce ? 'still' : 'pulse') : 'off';
    if (state === this.near || !this.glow) return;
    this.near = state;
    this.pulse?.stop();
    this.pulse = undefined;
    this.glow.setAlpha(on ? 1 : 0.35);
    this.bubble?.setVisible(on);
    if (state === 'pulse') this.pulse = this.scene.tweens.add({ targets: this.glow, alpha: 0.6, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  /** Đang chọn: logo còn 90 %, quầng 112 % trong 120 ms. */
  press() {
    this.emblem?.setDisplaySize(91.8, 91.8);
    this.glow?.setDisplaySize(142.8, 142.8);
    this.scene.time?.delayedCall(120, () => {
      this.emblem?.setDisplaySize(102, 102);
      this.glow?.setDisplaySize(127.5, 127.5);
    });
  }

  private zones() {
    const here = new Set(this.world.npcs.map((n) => n.npcId));
    for (const zone of ZONES) {
      if (!zone.npcs.some((id) => here.has(id))) continue;
      for (const { r, npcs } of zone.rugs) {
        if (npcs && !npcs.some((id) => here.has(id))) continue;
        for (const p of rugPieces(r)) {
          const src = frameSource(this.scene, 'props_village', p.frame);
          if (src) this.scene.add.image(p.tx * T + T / 2, p.ty * T + T / 2, src.key, src.frame).setScale(1 / RES).setAngle(p.angle).setTint(zone.color).setAlpha(0.7).setDepth(11);
        }
      }
      // Mảnh (22,13) + biển Đầm hiện khi có bất kỳ NPC nào của vùng.
      const src = frameSource(this.scene, 'props_village', zone.sign);
      if (!src) continue;
      const x = zone.foot[0] * T + T / 2;
      const y = zone.foot[1] * T + T;
      this.scene.add.image(x, y, src.key, src.frame).setOrigin(0.5, 1).setScale(1 / RES).setDepth(DEPTH.actors + y - 4);
    }
  }

  /** Đổi lối đích hoặc vùng đã mở: vẽ lại năm lối một lần; `gate` null = không lối nào nổi. */
  setGate(gate: string | null, unlocked: readonly string[] = []) {
    const key = `${gate}|${REGIONS.filter((r) => regionOpen(r, unlocked)).join()}`;
    if (key === this.drawn) return;
    this.drawn = key;
    this.gate = gate;
    this.unlocked = unlocked;
    this.shift = ARROW_STILL;
    const g = this.band.clear();
    this.len = gate && GATE_PATHS[gate] ? pathLength(GATE_PATHS[gate]) : 0;
    let used = 0;
    const src = frameSource(this.scene, 'props_hold', 'road_arrow');
    const arrow = (scale: number, alpha: number) => {
      const a = (this.arrows[used] ??= this.scene.add.image(0, 0, src!.key, src!.frame).setDepth(12));
      used++;
      return a.setScale(scale / RES).setAlpha(alpha).setVisible(true);
    };
    const order = laneOrder(gate, unlocked);
    for (const region of order) {
      const p = GATE_PATHS[region]!;
      const state = laneState(region, gate, unlocked);
      const color = this.color(region);
      const paint = { white: 0xffffff, ink: 0x14122b, color, inner: mix(color, state === 'hot' ? 0.5 : 0.28), rim: 0x9aa0bc, base: 0x1b2040 };
      for (const [width, c] of LANE_W[state]) {
        g.lineStyle(width, paint[c], 1).fillStyle(paint[c], 1);
        for (let i = 1; i < p.length; i++) g.lineBetween(p[i - 1]!.x, p[i - 1]!.y, p[i]!.x, p[i]!.y);
        for (const q of p) g.fillCircle(q.x, q.y, width / 2); // đầu và góc bo tròn
      }
      this.head(region, p[0]!, state);
    }
    this.hotArrows = 0;
    if (src) {
      // Lối đích trước (chỉ chúng chạy), rồi mũi tên đứng yên của lối đã mở.
      if (gate && GATE_PATHS[gate]) {
        this.hotArrows = Math.floor(this.len / ARROW_GAP);
        for (let i = 0; i < this.hotArrows; i++) arrow(0.7, 1);
        this.placeHot();
      }
      for (const region of order) {
        if (laneState(region, gate, unlocked) !== 'open') continue;
        const p = GATE_PATHS[region]!;
        for (let d = OPEN_GAP / 2; d < pathLength(p); d += OPEN_GAP) {
          pointOn(p, d, this.at);
          arrow(0.4, 0.8).setPosition(this.at.x, this.at.y).setRotation(this.at.angle);
        }
      }
    }
    for (let i = used; i < this.arrows.length; i++) this.arrows[i]!.setVisible(false);
    if (gate && GATE_PATHS[gate]) {
      const h = GATE_PATHS[gate][0]!;
      g.lineStyle(4, 0xffffff, 1).strokeCircle(h.x, h.y, 34);
    }
    this.lockGates();
    this.drawPanels();
  }

  /** Huy hiệu đầu lối; lối khoá: tint xám + ổ khoá góc phải dưới. */
  private head(region: string, at: VPt, state: 'hot' | 'open' | 'off') {
    let img = this.heads.get(region);
    if (!img) {
      img = this.image(at.x, at.y, ATLAS, `head_${region}`)?.setDepth(12.5);
      if (!img) return;
      this.heads.set(region, img);
    }
    const size = state === 'hot' ? 60 : 48;
    img.setDisplaySize(size, size);
    if (state === 'off') img.setTint(0x6a6f8c);
    else img.clearTint();
    this.lock(this.headLocks, region, state === 'off', at.x + 15, at.y + 14, 29, 12.6);
  }

  private lockGates() {
    for (const n of this.world.npcs) {
      if (n.kind !== 'gate' || !n.regionId) continue;
      const x = n.tx * T + T / 2;
      const y = n.ty * T + T / 2;
      this.lock(this.gateLocks, n.regionId, !regionOpen(n.regionId, this.unlocked), x, y + 6, 32, DEPTH.actors + y + 1);
    }
  }

  private lock(pool: Map<string, Phaser.GameObjects.Image>, id: string, show: boolean, x: number, y: number, size: number, depth: number) {
    let img = pool.get(id);
    if (!img && show) {
      img = this.image(x, y, 'icons_ui', 'lock')?.setDisplaySize(size, size).setDepth(depth);
      if (img) pool.set(id, img);
    }
    img?.setVisible(show);
  }

  /** Mũi tên lối đích trượt dọc lối; giảm chuyển động thì đứng yên, mũi đầu cách điểm đầu 62. */
  update(dt: number, reduce: boolean) {
    if (!this.hotArrows) return;
    this.shift = reduce ? ARROW_STILL : (this.shift + (ARROW_SPEED * dt) / 1000) % ARROW_GAP;
    this.placeHot();
  }

  private placeHot() {
    const p = this.gate ? GATE_PATHS[this.gate] : undefined;
    if (!p) return;
    for (let i = 0; i < this.hotArrows; i++) {
      pointOn(p, (this.shift + i * ARROW_GAP) % this.len, this.at);
      this.arrows[i]!.setPosition(this.at.x, this.at.y).setRotation(this.at.angle);
    }
  }

  /** `toScreen` = điểm sân → px CSS; `scale` = px CSS trên một đơn vị sân. */
  placeLabels(blocks: readonly Box[], toScreen: (x: number, y: number) => VPt, scale: number, hero: VPt) {
    for (const l of this.labels) {
      const w = l.text.width * scale;
      const h = l.text.height * scale;
      const box = (y: number): Box => {
        const c = toScreen(l.x, y);
        return { x: c.x - w / 2, y: c.y - h / 2, w, h };
      };
      const near = Math.hypot(hero.x - l.x, hero.y - l.footY) <= NEAR;
      l.side = labelSide(l.side, box(l.y), box(l.footY + 46), blocks, near);
      l.text.setVisible(l.side !== 'hidden').setPosition(l.x, l.side === 'below' ? l.footY + 46 : l.y);
    }
  }
}
