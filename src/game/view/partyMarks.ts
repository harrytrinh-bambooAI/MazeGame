// Dấu hiệu nhận ra từng bạn trong đội (chỉ khi chơi cùng): vòng màu dưới chân, thẻ tên nhỏ + chấm số chỗ, mũi tên ▼ trên đầu mình,
// tư thế ngã: 💤 + vòng tiến độ cứu (đầy = dậy) và vòng đếm lùi tự dậy. Chỉ vẽ — đọc trạng thái từ World (host: chuẩn, client: phản chiếu).
import { CLASS_ICON } from '@/domain/character/packReveal';
import Phaser from 'phaser';
import { REVIVE_CHANNEL_MS } from '@/sim/party';
import type { Hero } from '@/sim/hero';
import type { World } from '@/sim/world';
import { EMOTES, EMOTE_SHOW_MS, type ShownEmote } from '@/party/emote';
import { pingLevel, PING_BARS, PING_COLORS } from '@/party/pingLevel';
import { DEPTH, RES } from '../config';
import { spreadTags } from './tagSpread';

/** Màu theo chỗ (khác nhau rõ, không chỉ dựa vào màu: còn chấm số 1–3 và tên). */
export const SEAT_COLORS = [0x2de2ff, 0xff7ab8, 0xb8ff3c] as const;

export const SEAT_CSS = ['#2DE2FF', '#FF7AB8', '#B8FF3C'] as const;
/** Màu theo nghề (IN-06, màu bản đồ nhỏ): Hộ vệ xanh dương, Xạ thủ (Bơ) xanh lá, Pháp sư (Kem) tím — khớp classes.json. */
export const CLASS_COLORS: Record<string, number> = { guardian: 0x2f6bff, ranger: 0x2e8b57, mage: 0x6a3de8, assassin: 0x8676ea, alchemist: 0xff4f9a, beastmaster: 0xe8a43a };
/** Khung chân dung nghề trong atlas `icons_portraits` (IN-05). */
export const portraitFrame = (cls: string, g: string) => `${cls}_${g === 'f' ? 'female' : 'male'}`;
/** Một hàng thẻ tên (px thế giới): chữ cao ~24 + chấm số chỗ bên dưới. */
const TAG_ROW = 34;
/** Nghề đánh dấu bằng chân dung thay vì emoji. */
export const portraitMark = (cls: string | undefined) => cls === 'alchemist' || cls === 'beastmaster';
export const CLASS_GLYPH: Record<string, string> = { guardian: '🛡', ranger: '🏹', mage: '🔮', assassin: '🌙', alchemist: '🧪', beastmaster: '🐾' };

/** Phần hồ sơ anh hùng mà thẻ tên cần (cùng hình với `HeroProfile` của lớp net, khai báo lại để lớp game không import net). */
export interface MarkProfile {
  n?: string | undefined;
  cls?: string | undefined;
}

export class PartyMarks {
  private g: Phaser.GameObjects.Graphics;
  private tags: Phaser.GameObjects.Text[] = [];
  private zzz: Phaser.GameObjects.Text[] = [];
  /** Emote trên đầu từng bé (US-PARTY-19): bong bóng tròn + biểu tượng, 2 s. */
  private bubbles: Phaser.GameObjects.Text[] = [];
  /** Emote đang vẽ theo chỗ (test đọc qua __mca.party()). */
  readonly shown: (string | null)[] = [];
  /** Nhật ký emote đã vẽ theo chỗ: [biểu tượng, Date.now() lúc bắt đầu vẽ] — test đo độ trễ giữa các máy (cùng đồng hồ máy). */
  readonly seen: [string, number][][] = [];
  private lastAt: number[] = [];
  /** Mức ping đã vẽ theo chỗ (test đọc qua __mca.party()). */
  readonly pingLevels: string[] = [];

  constructor(
    private scene: Phaser.Scene,
    private world: World,
    private profiles: readonly (MarkProfile | null)[],
    private mySeat: number,
    private reduceMotion: () => boolean,
    /** Emote đang hiện của một chỗ (đồng hồ giao diện, không phải giờ sim). */
    private emoteAt: (seat: number) => (ShownEmote & { now: number }) | null = () => null,
    /** Ping (ms) của từng bé theo chỗ sim; undefined = chưa biết (NET-PING-01). */
    private pingAt: (seat: number) => number | undefined = () => undefined,
    /** Chỗ dùng để chọn màu, số (`lookSeat`). */
    private look: (seat: number) => number = (seat) => seat,
  ) {
    this.g = scene.add.graphics().setDepth(DEPTH.fx - 2);
    this.growTo();
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** Dựng thẻ/💤/emote cho mọi chỗ của World chưa có (bạn vào giữa ván: `World.addSeat` thêm chỗ sau khi lớp hình đã dựng). */
  private growTo() {
    const scene = this.scene;
    for (let i = this.tags.length; i < this.world.heroes.length; i++) {
      this.tags.push(
        scene.add
          .text(0, 0, this.label(i), { fontFamily: 'Baloo 2, sans-serif', fontSize: '15px', fontStyle: '800', color: SEAT_CSS[this.look(i) % 3], stroke: '#14122B', strokeThickness: 4 })
          .setOrigin(0.5, 1)
          .setResolution(RES)
          .setDepth(DEPTH.fx - 1),
      );
      this.zzz.push(scene.add.text(0, 0, '💤', { fontSize: '30px' }).setOrigin(0.5, 1).setResolution(RES).setDepth(DEPTH.fx - 1).setVisible(false));
      this.bubbles.push(
        scene.add
          .text(0, 0, '', { fontSize: '34px', backgroundColor: '#FFFFFFE6', padding: { x: 6, y: 4 } })
          .setOrigin(0.5, 1)
          .setResolution(RES)
          .setDepth(DEPTH.fx)
          .setVisible(false),
      );
      this.shown.push(null);
      this.seen.push([]);
    }
  }

  private label(i: number) {
    const p = this.profiles[i];
    return `${p?.n ?? (CLASS_ICON[p?.cls ?? ''] ? '' : (CLASS_GLYPH[p?.cls ?? ''] ?? ''))}`.slice(0, 12);
  }

  /** G2: chỗ `i` sang bé mới → đổi tên trên đầu (màu, số theo chỗ nên giữ nguyên). */
  relabel(i: number) {
    this.tags[i]?.setText(this.label(i));
  }

  private destroy() {
    this.g.destroy();
    for (const t of [...this.tags, ...this.zzz, ...this.bubbles]) t.destroy();
  }

  update(now: number) {
    this.growTo();
    const g = this.g.clear();
    const calm = this.reduceMotion();
    // Luật 14: tên các bé đứng sát nhau không chồng chữ → thẻ nâng lên từng hàng (1 hàng = thẻ + chấm số chỗ).
    const lift = spreadTags(this.world.heroes.map((h) => ({ x: h.pos.x + 10, w: this.tags[h.seat]!.width + 21, y: h.pos.y - (h.state === 'down' ? 56 : 100) })), TAG_ROW);
    this.world.heroes.forEach((h, k) => this.one(g, h, now, calm, lift[k]!));
  }

  private one(g: Phaser.GameObjects.Graphics, h: Hero, now: number, calm: boolean, lift: number) {
    const i = h.seat;
    const no = this.look(i);
    const col = SEAT_COLORS[no % 3]!;
    // Cờ của bạn có thể tới sau khi dựng thẻ, hoặc đội đổi người giữa ván.
    if (this.tags[i]!.style.color !== SEAT_CSS[no % 3]) this.tags[i]!.setColor(SEAT_CSS[no % 3]!);
    const x = h.pos.x;
    const y = h.pos.y;
    const me = i === this.mySeat;
    const tag = this.tags[i]!;
    const zzz = this.zzz[i]!;
    const ghost = h.removed;
    // Vòng dưới chân.
    g.lineStyle(me ? 4 : 3, col, ghost ? 0.25 : me ? 0.95 : 0.75).strokeEllipse(x, y + 22, 54, 22);
    // Thẻ tên + chấm số chỗ (1–3 chấm) trên thanh máu; mình có thêm ▼.
    const ty = y - (h.state === 'down' ? 56 : 100) - lift;
    tag.setPosition(x, ty).setAlpha(ghost ? 0.4 : 1);
    for (let k = 0; k <= no; k++) g.fillStyle(col, ghost ? 0.4 : 1).fillCircle(x - no * 5 + k * 10, ty + 8, 3);
    // Cột sóng ping bên phải thẻ tên (xanh/vàng/đỏ, không số; chưa biết = 3 cột xám mờ).
    const lv = pingLevel(this.pingAt(i));
    const bx = x + tag.width / 2 + 6;
    const pc = parseInt(PING_COLORS[lv].slice(1), 16);
    for (let k = 0; k < 3; k++) g.fillStyle(pc, ghost ? 0.3 : k < PING_BARS[lv] ? 1 : 0.3).fillRect(bx + k * 5, ty - 4 - (k + 1) * 4, 3, (k + 1) * 4);
    this.pingLevels[i] = lv;
    if (me) g.fillStyle(col, 1).fillTriangle(x - 7, ty - 24, x + 7, ty - 24, x, ty - 14);
    // Emote: trên thẻ tên (trên ▼ của mình), viền màu chỗ; nảy nhẹ lúc hiện (giảm chuyển động: đứng yên).
    const em = ghost ? null : this.emoteAt(i);
    const bub = this.bubbles[i]!;
    const glyph = em ? (EMOTES[em.e] ?? null) : null;
    if (glyph && (this.shown[i] !== glyph || this.lastAt[i] !== em!.at)) {
      this.seen[i]!.push([glyph, Date.now()]);
      if (this.seen[i]!.length > 20) this.seen[i]!.shift();
    }
    this.lastAt[i] = em ? em.at : -1;
    this.shown[i] = glyph;
    bub.setVisible(!!glyph);
    if (em && glyph) {
      const age = (em.now - em.at) / EMOTE_SHOW_MS;
      const pop = calm ? 0 : Math.max(0, 1 - age * 6) * 10;
      if (bub.text !== glyph) bub.setText(glyph);
      bub.setPosition(x, ty - 28 - pop).setAlpha(age > 0.85 ? Math.max(0, (1 - age) / 0.15) : 1);
      const b = bub.getBounds();
      g.lineStyle(3, col, 1).strokeRoundedRect(b.x - 1, b.y - 1, b.width + 2, b.height + 2, 10);
    }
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
