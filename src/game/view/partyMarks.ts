// Dấu hiệu nhận ra từng bạn trong đội (chỉ khi chơi cùng): vòng màu dưới chân, thẻ tên nhỏ + chấm số chỗ, mũi tên ▼ trên đầu mình,
// tư thế ngã: 💤 + vòng tiến độ cứu (đầy = dậy) và vòng đếm lùi tự dậy. Chỉ vẽ — đọc trạng thái từ World (host: chuẩn, client: phản chiếu).
import Phaser from 'phaser';
import { REVIVE_CHANNEL_MS } from '@/sim/party';
import type { Hero } from '@/sim/hero';
import type { World } from '@/sim/world';
import { DEPTH, RES } from '../config';

/** Màu theo chỗ (khác nhau rõ, không chỉ dựa vào màu: còn chấm số 1–3 và tên). */
export const SEAT_COLORS = [0x2de2ff, 0xff7ab8, 0xb8ff3c] as const;
export const SEAT_CSS = ['#2DE2FF', '#FF7AB8', '#B8FF3C'] as const;
export const CLASS_GLYPH: Record<string, string> = { guardian: '🛡', ranger: '🏹', mage: '🔮' };

/** Phần hồ sơ anh hùng mà thẻ tên cần (cùng hình với `HeroProfile` của lớp net, khai báo lại để lớp game không import net). */
export interface MarkProfile {
  n?: string | undefined;
  cls?: string | undefined;
}

export class PartyMarks {
  private g: Phaser.GameObjects.Graphics;
  private tags: Phaser.GameObjects.Text[] = [];
  private zzz: Phaser.GameObjects.Text[] = [];

  constructor(
    scene: Phaser.Scene,
    private world: World,
    profiles: readonly (MarkProfile | null)[],
    private mySeat: number,
    private reduceMotion: () => boolean,
  ) {
    this.g = scene.add.graphics().setDepth(DEPTH.fx - 2);
    this.world.heroes.forEach((_h, i) => {
      const p = profiles[i];
      const label = `${p?.n ?? CLASS_GLYPH[p?.cls ?? ''] ?? ''}`.slice(0, 12);
      this.tags.push(
        scene.add
          .text(0, 0, label, { fontFamily: 'Baloo 2, sans-serif', fontSize: '15px', fontStyle: '800', color: SEAT_CSS[i % 3], stroke: '#14122B', strokeThickness: 4 })
          .setOrigin(0.5, 1)
          .setResolution(RES)
          .setDepth(DEPTH.fx - 1),
      );
      this.zzz.push(scene.add.text(0, 0, '💤', { fontSize: '30px' }).setOrigin(0.5, 1).setResolution(RES).setDepth(DEPTH.fx - 1).setVisible(false));
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  private destroy() {
    this.g.destroy();
    for (const t of [...this.tags, ...this.zzz]) t.destroy();
  }

  update(now: number) {
    const g = this.g.clear();
    const calm = this.reduceMotion();
    for (const h of this.world.heroes) this.one(g, h, now, calm);
  }

  private one(g: Phaser.GameObjects.Graphics, h: Hero, now: number, calm: boolean) {
    const i = h.seat;
    const col = SEAT_COLORS[i % 3]!;
    const x = h.pos.x;
    const y = h.pos.y;
    const me = i === this.mySeat;
    const tag = this.tags[i]!;
    const zzz = this.zzz[i]!;
    const ghost = h.removed;
    // Vòng dưới chân.
    g.lineStyle(me ? 4 : 3, col, ghost ? 0.25 : me ? 0.95 : 0.75).strokeEllipse(x, y + 22, 54, 22);
    // Thẻ tên + chấm số chỗ (1–3 chấm) trên thanh máu; mình có thêm ▼.
    const ty = y - (h.state === 'down' ? 56 : 100);
    tag.setPosition(x, ty).setAlpha(ghost ? 0.4 : 1);
    for (let k = 0; k <= i; k++) g.fillStyle(col, ghost ? 0.4 : 1).fillCircle(x - i * 5 + k * 10, ty + 8, 3);
    if (me) g.fillStyle(col, 1).fillTriangle(x - 7, ty - 24, x + 7, ty - 24, x, ty - 14);
    // Ngã: 💤 + vòng cứu + vòng đếm lùi.
    const down = h.state === 'down' && !h.removed;
    zzz.setVisible(down);
    if (!down) return;
    zzz.setPosition(x, y - 18 + (calm ? 0 : Math.sin(now / 300) * 4));
    const left = Math.max(0, Math.min(1, (h.downedUntil - now) / Math.max(1, this.world.scale?.downedMs ?? 12000)));
    g.lineStyle(4, 0xff9a3d, 0.7).beginPath().arc(x, y + 6, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left, false).strokePath();
    const chan = Math.max(0, Math.min(1, h.reviveMs / Math.max(1, this.world.scale?.reviveChannelMs ?? REVIVE_CHANNEL_MS)));
    if (chan > 0) g.lineStyle(7, 0x9bff3c, 1).beginPath().arc(x, y + 6, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * chan, false).strokePath();
    else g.lineStyle(2, 0xffffff, 0.35).strokeCircle(x, y + 6, 32);
  }
}
