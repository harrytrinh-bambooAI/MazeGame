// #60: vẽ thảm, biển khu, lối sáng + mũi tên chạy, đặt lại nhãn NPC. Chỉ hình, không chặn đường, không bấm được.
import type Phaser from 'phaser';
import type { World } from '@/sim/world';
import { DEPTH, RES } from '../config';
import { frameSource } from '../assets/AssetLoader';
import { GATE_PATHS, NEAR, ZONES, labelSide, pathLength, pointOn, rugPieces, type Box, type LabelSide, type VPt } from './villageArt';

const T = 64;
const ARROW_GAP = 96;
const ARROW_SPEED = 96;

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
  private gate: string | null = null;
  private shift = 54;
  private len = 0;
  private at = { x: 0, y: 0, angle: 0 };
  readonly labels: NpcLabel[] = [];

  constructor(private scene: Phaser.Scene, private world: World) {
    this.band = scene.add.graphics().setDepth(12);
    this.zones();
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

  /** Đổi cổng đích: vẽ lại dải sáng một lần; null = tắt lối. */
  setGate(gate: string | null) {
    if (gate === this.gate) return;
    this.gate = gate;
    const g = this.band.clear();
    const p = gate ? GATE_PATHS[gate] : undefined;
    this.len = p ? pathLength(p) : 0;
    this.shift = 54;
    for (const a of this.arrows) a.setVisible(false);
    if (!gate || !p) return;
    const color = parseInt((this.world.content.regionById.get(gate)?.gateColor ?? '#9BFF3C').slice(1), 16);
    const mix = (c: number, base: number) => Math.round(c * 0.42 + base * 0.58);
    const inner = (mix((color >> 16) & 255, 0x1b) << 16) | (mix((color >> 8) & 255, 0x20) << 8) | mix(color & 255, 0x40);
    for (const [width, c] of [[44, 0x14122b], [38, color], [31, inner]] as const) {
      g.lineStyle(width, c, 1).fillStyle(c, 1);
      for (let i = 1; i < p.length; i++) g.lineBetween(p[i - 1]!.x, p[i - 1]!.y, p[i]!.x, p[i]!.y);
      for (const q of p) g.fillCircle(q.x, q.y, width / 2); // đầu và góc bo tròn
    }
    const src = frameSource(this.scene, 'props_hold', 'road_arrow');
    if (!src) return;
    const n = Math.floor(this.len / ARROW_GAP);
    while (this.arrows.length < n) this.arrows.push(this.scene.add.image(0, 0, src.key, src.frame).setScale(0.62 / RES).setDepth(12));
    this.arrows.forEach((a, i) => a.setVisible(i < n));
  }

  /** Mũi tên trượt dọc lối; giảm chuyển động thì đứng yên, mũi đầu cách điểm đầu 54. */
  update(dt: number, reduce: boolean) {
    const p = this.gate ? GATE_PATHS[this.gate] : undefined;
    if (!p) return;
    this.shift = reduce ? 54 : (this.shift + (ARROW_SPEED * dt) / 1000) % ARROW_GAP;
    const n = Math.floor(this.len / ARROW_GAP);
    for (let i = 0; i < n && i < this.arrows.length; i++) {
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
