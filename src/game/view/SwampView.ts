// Lớp hình riêng của Đầm Lầy Sương: ván cầu thép hẹp 1 ô (US-M4SWAMP-01) và đèn tín hiệu cam trên cọc
// xuyên sương (US-M4SWAMP-08). Logic thuần ở swampSignals.ts; ở đây chỉ vẽ.
import Phaser from 'phaser';
import { TILE } from '@/sim/grid';
import type { World } from '@/sim/world';
import { DEPTH } from '../config';
import { MechFrames } from './mech/frames';
import { SWAMP_SIGNAL, narrowLanes, postCorner, signalFrame, signalGlowAlpha, signalOn, signalPosts } from './swampSignals';

const PLANK = 0x7a6a52;
const PLANK_D = 0x5e5040;
const STEEL = 0x8c97ad;
const RIVET = 0xdde6f5;
const POST = 0x3e4656;
const BRASS = 0xb87333;

export interface SwampViewState {
  lanes: number;
  signals: { tx: number; ty: number; frame: string; glow: number }[];
}

export class SwampView {
  private readonly F: MechFrames;
  private readonly posts: { tx: number; ty: number; x: number; y: number }[];
  private readonly lampG: Phaser.GameObjects.Graphics;
  private readonly glowG: Phaser.GameObjects.Graphics;
  private readonly laneCount: number;
  private frame: ReturnType<typeof signalFrame> = 'signal_off';
  private glow = 0;
  private lastKey = '';

  constructor(
    scene: Phaser.Scene,
    private readonly world: World,
    private readonly reduce: () => boolean,
  ) {
    this.F = new MechFrames(scene, world);
    const { grid } = world.level;
    // Ván hẹp 1 ô: tấm ván ngang hướng đi + viền thép hai mép (mép an toàn) + đinh sáng; khung atlas `floor_path` nếu có.
    const lanes = narrowLanes(grid);
    this.laneCount = lanes.length;
    const g = scene.add.graphics().setDepth(DEPTH.floor + 1);
    for (const l of lanes) {
      const x0 = l.tx * TILE;
      const y0 = l.ty * TILE;
      const im = this.F.img('floor_path', x0 + TILE / 2, y0 + TILE / 2, DEPTH.floor + 1);
      if (im) {
        // Khung vẽ ván chạy dọc (viền thép trái/phải) → xoay cho ván ngang.
        if (l.dir === 'h') im.setAngle(90);
        continue;
      }
      g.fillStyle(PLANK_D, 1).fillRect(x0, y0, TILE, TILE);
      for (let i = 0; i < 4; i++) {
        g.fillStyle(i % 2 ? PLANK : 0x8a7a60, 1);
        if (l.dir === 'h') g.fillRect(x0 + (i * TILE) / 4 + 1, y0 + 4, TILE / 4 - 2, TILE - 8);
        else g.fillRect(x0 + 4, y0 + (i * TILE) / 4 + 1, TILE - 8, TILE / 4 - 2);
      }
      g.fillStyle(STEEL, 1);
      if (l.dir === 'h') g.fillRect(x0, y0, TILE, 4).fillRect(x0, y0 + TILE - 4, TILE, 4);
      else g.fillRect(x0, y0, 4, TILE).fillRect(x0 + TILE - 4, y0, 4, TILE);
      g.fillStyle(RIVET, 1);
      for (const k of [0.25, 0.75]) {
        if (l.dir === 'h') g.fillCircle(x0 + k * TILE, y0 + 2, 1.5).fillCircle(x0 + k * TILE, y0 + TILE - 2, 1.5);
        else g.fillCircle(x0 + 2, y0 + k * TILE, 1.5).fillCircle(x0 + TILE - 2, y0 + k * TILE, 1.5);
      }
    }
    // Cọc đèn: đứng ở góc ô, lệch về phía nước.
    this.posts = signalPosts(world.level).map((s) => {
      const [dx, dy] = postCorner(grid, s.tx, s.ty);
      return { tx: s.tx, ty: s.ty, x: s.tx * TILE + TILE / 2 + dx * TILE * 0.3, y: s.ty * TILE + TILE / 2 + dy * TILE * 0.3 };
    });
    // Cọc ống thép đai đồng: vẽ một lần dưới lớp tối (ngày/chưa khám phá thì sương/tối che như mọi vật).
    const postG = scene.add.graphics().setDepth(DEPTH.floorObjects);
    for (const p of this.posts) {
      postG.fillStyle(POST, 1).fillRect(p.x - 4, p.y - 18, 8, 24);
      postG.fillStyle(BRASS, 1).fillRect(p.x - 5, p.y - 6, 10, 3).fillRect(p.x - 5, p.y + 2, 10, 3);
      postG.fillStyle(0x10131a, 1).fillCircle(p.x, p.y - 22, 7);
      postG.fillStyle(0x5a3a22, 1).fillCircle(p.x, p.y - 22, 5);
    }
    // Đèn BẬT vẽ TRÊN lớp tối (tự phát sáng → thấy xuyên sương/đêm, làm địa danh); quầng cộng màu.
    this.glowG = scene.add.graphics().setDepth(DEPTH.fog + 1).setBlendMode(Phaser.BlendModes.ADD);
    this.lampG = scene.add.graphics().setDepth(DEPTH.fog + 2);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => [g, postG, this.lampG, this.glowG].forEach((o) => o.destroy()));
  }

  update(now: number) {
    const night = this.world.clock.nightness;
    this.frame = signalFrame(now, signalOn(night), this.reduce());
    this.glow = signalGlowAlpha(night, this.frame);
    const key = `${this.frame}|${this.glow.toFixed(2)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.draw();
  }

  private draw() {
    const lamp = this.lampG.clear();
    const glow = this.glowG.clear();
    const R = SWAMP_SIGNAL.radius * TILE;
    if (this.frame === 'signal_off') return;
    const a = this.frame === 'signal_0' ? 0.6 : 1;
    for (const p of this.posts) {
      // Quầng 2,5 ô: vòng đồng tâm mờ dần ra mép (rẻ, không shader).
      if (this.glow > 0) for (let i = 6; i >= 1; i--) glow.fillStyle(SWAMP_SIGNAL.color, (this.glow / 6) * 0.8).fillCircle(p.x, p.y - 22, (R * i) / 6);
      lamp.fillStyle(0x10131a, 1).fillCircle(p.x, p.y - 22, 7);
      lamp.fillStyle(SWAMP_SIGNAL.color, a).fillCircle(p.x, p.y - 22, 5);
    }
  }

  /** Trạng thái cho test/nhật ký (không Phaser). */
  state(): SwampViewState {
    return {
      lanes: this.laneCount,
      signals: this.posts.map((p) => ({ tx: p.tx, ty: p.ty, frame: this.frame, glow: Math.round(this.glow * 100) / 100 })),
    };
  }
}
