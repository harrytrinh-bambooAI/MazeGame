// US-M4MINE-21: hình xe mỏ sửa xong (vùng có cờ `repairCart`). Nhận `cart_horn`/`cart_go` của sim → vẽ ray ngắn, xe đứng còi
// (đèn đỏ trên xe + đèn vàng trên ray như cartWarn F1b) rồi lăn bánh dọc ray, đậu ở cuối. Logic thuần ở repairCart.ts; chỉ đọc sim.
// Giảm chuyển động: xe vẫn di chuyển (là thông tin), bỏ nảy/nháy/lăn bánh — đèn sáng đặc.
import Phaser from 'phaser';
import { TILE, type Vec } from '@/sim/grid';
import { MINECART_ID, type MineCartInstance } from '@/sim/mechanisms/minecart';
import type { SimEvent } from '@/sim/types';
import type { World } from '@/sim/world';
import { DEPTH } from '../config';
import { MechFrames } from './mech/frames';
import { isMechHorn, repairCartPose, repairTrack, type RepairCartPose } from './repairCart';

const AMBER = 0xffd23f;
const RED = 0xff4d2e;

interface Run {
  track: [number, number][];
  at: Vec;
  hornAt: number;
  goAt: number | null;
  img: Phaser.GameObjects.Image | null;
  pose: RepairCartPose;
}

export class RepairCartView {
  private readonly F: MechFrames;
  private readonly railG: Phaser.GameObjects.Graphics;
  private readonly fg: Phaser.GameObjects.Graphics;
  private readonly runs: Run[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly world: World,
    private readonly reduce: () => boolean,
  ) {
    this.F = new MechFrames(scene, world);
    this.railG = scene.add.graphics().setDepth(DEPTH.floor + 1);
    this.fg = scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => [this.railG, this.fg, ...this.runs.map((r) => r.img)].forEach((o) => o?.destroy()));
  }

  private mechCarts() {
    return this.world.mechs.filter((m) => m.id === MINECART_ID).flatMap((m) => (m.inst as MineCartInstance).carts);
  }

  onEvent(ev: SimEvent) {
    if (ev.type !== 'bossFx') return;
    const at = { x: ev.x, y: ev.y };
    if (ev.fx === 'cart_horn') {
      if (isMechHorn(this.mechCarts(), at)) return;
      const track = repairTrack(this.world.grid, at);
      this.drawRail(track);
      const p = repairCartPose(track, this.world.time, null, this.world.time);
      const img = this.F.img('cart_0', p.x, p.y, DEPTH.floorObjects);
      this.runs.push({ track, at, hornAt: this.world.time, goAt: null, img, pose: p });
    } else if (ev.fx === 'cart_go') {
      // Ghép với xe sửa đang còi đúng chỗ (sim giữ nguyên x,y); cart_go của boss Cua ở chỗ khác → bỏ qua.
      const r = this.runs.find((q) => q.goAt === null && Math.abs(q.at.x - at.x) < 1 && Math.abs(q.at.y - at.y) < 1);
      if (r) r.goAt = this.world.time;
    }
  }

  private drawRail(track: [number, number][]) {
    const cx = (t: number) => t * TILE + TILE / 2;
    const vertical = track.length > 1 && track[1]![0] === track[0]![0];
    for (const [x, y] of track) {
      if (this.F.img(vertical ? 'rail_v' : 'rail_h', cx(x), cx(y), DEPTH.floor + 1)) continue;
      this.railG.lineStyle(3, 0x8c97ad, 0.9);
      if (!vertical) this.railG.lineBetween(x * TILE, cx(y) - 10, x * TILE + TILE, cx(y) - 10).lineBetween(x * TILE, cx(y) + 10, x * TILE + TILE, cx(y) + 10);
      else this.railG.lineBetween(cx(x) - 10, y * TILE, cx(x) - 10, y * TILE + TILE).lineBetween(cx(x) + 10, y * TILE, cx(x) + 10, y * TILE + TILE);
    }
  }

  update(now: number) {
    this.fg.clear();
    if (!this.runs.length) return;
    const still = this.reduce();
    const blink = still ? 1 : 0.55 + 0.45 * Math.sin(now / 160);
    for (const r of this.runs) {
      const p = repairCartPose(r.track, r.hornAt, r.goAt, this.world.time);
      r.pose = p;
      const rolling = p.phase === 'moving';
      for (const [tx, ty] of p.warn) {
        const a = still ? 0.9 : blink;
        const x = tx * TILE + TILE / 2;
        const y = ty * TILE + TILE / 2;
        this.fg.fillStyle(AMBER, 0.22 * a).fillRect(tx * TILE + 4, ty * TILE + 4, TILE - 8, TILE - 8);
        this.fg.fillStyle(0x2a2210, 0.85).fillCircle(x, y, 10);
        this.fg.fillStyle(AMBER, a).fillCircle(x, y, 7);
      }
      const bob = rolling && !still ? Math.sin(now / 40) * 1.5 : 0;
      if (r.img) {
        this.F.set(r.img, `cart_${rolling && !still ? Math.floor(now / 70) % 4 : 0}`);
        r.img.setPosition(p.x, p.y + bob).setRotation(p.vertical ? Math.PI / 2 : 0);
      } else {
        this.fg.fillStyle(0x8a5426, 1).fillRoundedRect(p.x - 22, p.y - 16 + bob, 44, 32, 6);
        this.fg.lineStyle(3, 0x2de2ff, 0.9).strokeRoundedRect(p.x - 22, p.y - 16 + bob, 44, 32, 6);
      }
      if (p.phase === 'horn') this.fg.fillStyle(RED, blink).fillCircle(p.x, p.y - 26, 6);
    }
  }

  /** Cho test/QA đọc: trạng thái từng xe sửa. */
  state() {
    return this.runs.map((r) => ({ phase: r.pose.phase, x: r.pose.x, y: r.pose.y, track: r.track.length, warn: r.pose.warn.length }));
  }
}
