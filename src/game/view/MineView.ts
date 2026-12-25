// Lớp hình riêng của Mỏ Pha Lê: ray tuyến chính (US-M4MINE-01), dãy đèn hầm + vòng sáng trạm (US-M4MINE-06),
// máy khoan địa danh 3×2 quay theo điện (US-M4MINE-07). Logic thuần ở mineLights.ts; ở đây chỉ vẽ.
import Phaser from 'phaser';
import { TILE } from '@/sim/grid';
import { decodeRail } from '@/sim/mechanisms/minecart';
import type { World } from '@/sim/world';
import { DEPTH } from '../config';
import { MechFrames } from './mech/frames';
import { EYE_COLOR, MINE_LIGHTS, drillFrame, drillPowered, drillsOf, lampLevel, mainRail, mainRoute, stationGlowAlpha, tunnelLamps, type Drill, type Lamp } from './mineLights';

const LAMP = 0xffd27a;

export interface MineViewState {
  rail: number;
  lamps: number;
  bands: number[];
  drills: { branch: number; eye: string; icon: string; powered: boolean; frame: string }[];
}

export class MineView {
  private readonly F: MechFrames;
  private readonly lamps: Lamp[];
  private readonly drills: Drill[];
  private readonly drillImgs: (Phaser.GameObjects.Image | null)[];
  private readonly lampG: Phaser.GameObjects.Graphics;
  private readonly glowG: Phaser.GameObjects.Graphics;
  private readonly drillG: Phaser.GameObjects.Graphics;
  private readonly railCount: number;
  private levels: number[] = [];
  private lastKey = '';
  private frames: string[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly world: World,
    private readonly reduce: () => boolean,
  ) {
    this.F = new MechFrames(scene, world);
    const level = world.level;
    const route = mainRoute(level);
    // Ô đã có ray xe mỏ (mech/minecart.ts vẽ) → không vẽ chồng.
    const taken = new Set(
      level.spawns.filter((s) => s.kind === 'mcart').flatMap((s) => [...decodeRail(s.data?.rail), ...decodeRail(s.data?.alt)].map(([x, y]) => `${x},${y}`)),
    );
    const rail = mainRail(level, route, taken);
    this.railCount = rail.length;
    const g = scene.add.graphics().setDepth(DEPTH.floor + 1);
    const cx = (t: number) => t * TILE + TILE / 2;
    for (const r of rail) {
      if (this.F.img(r.dir === 'h' ? 'rail_h' : 'rail_v', cx(r.tx), cx(r.ty), DEPTH.floor + 1)) continue;
      g.lineStyle(3, 0x8c97ad, 0.9);
      if (r.dir === 'h') g.lineBetween(r.tx * TILE, cx(r.ty) - 10, r.tx * TILE + TILE, cx(r.ty) - 10).lineBetween(r.tx * TILE, cx(r.ty) + 10, r.tx * TILE + TILE, cx(r.ty) + 10);
      else g.lineBetween(cx(r.tx) - 10, r.ty * TILE, cx(r.tx) - 10, r.ty * TILE + TILE).lineBetween(cx(r.tx) + 10, r.ty * TILE, cx(r.tx) + 10, r.ty * TILE + TILE);
    }
    this.lamps = tunnelLamps(route, level.grid.w);
    this.drills = drillsOf(level);
    this.lampG = scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
    // Vòng sáng trạm: trên lớp tối (cộng màu) để đêm vẫn thấy "chỗ dựa"; ngày không vẽ.
    this.glowG = scene.add.graphics().setDepth(DEPTH.fog + 1).setBlendMode(Phaser.BlendModes.ADD);
    // Máy khoan: nằm dưới nhân vật (địa danh không chặn đường), mắt + biểu tượng nhánh vẽ trên thân.
    this.drillImgs = this.drills.map(({ spawn: s }) => {
      const im = this.F.img('drill_0', s.tx * TILE + 1.5 * TILE, s.ty * TILE + TILE, DEPTH.floorObjects);
      return im ? im.setDisplaySize(3 * TILE, 2 * TILE) : null;
    });
    this.drillG = scene.add.graphics().setDepth(DEPTH.floorObjects + 0.5);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => [g, this.lampG, this.glowG, this.drillG].forEach((o) => o.destroy()));
  }

  update(now: number) {
    const clock = this.world.clock;
    const reduce = this.reduce();
    this.levels = Array.from({ length: MINE_LIGHTS.bands }, (_, b) => lampLevel(clock, b, reduce));
    this.frames = this.drills.map((d) => drillFrame(now, drillPowered(this.levels[d.band]!), reduce));
    const key = `${this.levels.map((v) => v.toFixed(2)).join(',')}|${this.frames.join(',')}|${stationGlowAlpha(clock.nightness).toFixed(2)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.drawLamps();
    this.drawGlow(clock.nightness);
    this.drawDrills();
  }

  private drawLamps() {
    const g = this.lampG.clear();
    for (const l of this.lamps) {
      const v = this.levels[l.band] ?? 1;
      const x = l.tx * TILE + TILE / 2;
      const y = l.ty * TILE + 10;
      g.fillStyle(0x2a2f3a, 1).fillRect(x - 5, y - 6, 10, 6); // chụp đèn treo
      if (v > 0.01) g.fillStyle(LAMP, 0.18 * v).fillCircle(x, y + 10, TILE * 0.9);
      g.fillStyle(v > 0.01 ? LAMP : 0x50525c, v > 0.01 ? 0.35 + 0.65 * v : 1).fillCircle(x, y + 2, 5);
    }
  }

  private drawGlow(nightness: number) {
    const g = this.glowG.clear();
    const a = stationGlowAlpha(nightness);
    if (a <= 0) return;
    const R = MINE_LIGHTS.stationRadius * TILE;
    for (const s of this.world.safes) {
      const x = s.tx * TILE + TILE / 2;
      const y = s.ty * TILE + TILE / 2;
      // Gradient 2,5 ô: các vòng đồng tâm mờ dần ra mép (rẻ, không cần shader).
      for (let i = 6; i >= 1; i--) g.fillStyle(LAMP, (a / 6) * 0.9).fillCircle(x, y, (R * i) / 6);
      g.lineStyle(2, LAMP, a).strokeCircle(x, y, R);
    }
  }

  private drawDrills() {
    const g = this.drillG.clear();
    this.drills.forEach((d, i) => {
      const s = d.spawn;
      const frame = this.frames[i]!;
      const im = this.drillImgs[i];
      if (im) this.F.set(im, frame);
      else {
        // Thiếu khung: thân máy khối xám + mũi khoan (xoay theo khung).
        g.fillStyle(0x3b4252, 1).fillRoundedRect(s.tx * TILE + 6, s.ty * TILE + 10, 3 * TILE - 12, 2 * TILE - 16, 10);
        const bx = s.tx * TILE + 3 * TILE - 14;
        const by = s.ty * TILE + TILE;
        g.fillStyle(0x9aa3b5, 1).fillTriangle(bx, by - 22, bx, by + 22, bx + 30, by + (frame === 'drill_1' ? 6 : -6));
      }
      const powered = drillPowered(this.levels[d.band] ?? 1);
      const color = EYE_COLOR[String(s.data?.eye)] ?? 0xffffff;
      const ex = s.tx * TILE + TILE * 0.7;
      const ey = s.ty * TILE + TILE * 0.7;
      g.fillStyle(0x10131a, 0.9).fillCircle(ex, ey, 17);
      g.fillStyle(color, powered ? 1 : 0.35);
      // Biểu tượng nhánh (PD-420: không chỉ dựa màu).
      const icon = String(s.data?.icon);
      const r = 11;
      if (icon === 'triangle') g.fillTriangle(ex, ey - r, ex - r, ey + r * 0.8, ex + r, ey + r * 0.8);
      else if (icon === 'square') g.fillRect(ex - r * 0.8, ey - r * 0.8, r * 1.6, r * 1.6);
      else if (icon === 'star') {
        const pts: Phaser.Types.Math.Vector2Like[] = [];
        for (let k = 0; k < 10; k++) {
          const rr = k % 2 ? r * 0.45 : r;
          const t = -Math.PI / 2 + (k * Math.PI) / 5;
          pts.push({ x: ex + Math.cos(t) * rr, y: ey + Math.sin(t) * rr });
        }
        g.fillPoints(pts, true);
      } else g.fillCircle(ex, ey, r);
    });
  }

  /** Trạng thái cho test/nhật ký (không Phaser). */
  state(): MineViewState {
    return {
      rail: this.railCount,
      lamps: this.lamps.length,
      bands: this.levels.map((v) => Math.round(v * 100) / 100),
      drills: this.drills.map((d, i) => ({
        branch: Number(d.spawn.data?.branch),
        eye: String(d.spawn.data?.eye),
        icon: String(d.spawn.data?.icon),
        powered: drillPowered(this.levels[d.band] ?? 1),
        frame: this.frames[i] ?? 'drill_0',
      })),
    };
  }
}
