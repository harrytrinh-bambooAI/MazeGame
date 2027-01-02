// Dấu hiệu nhận ra từng bạn trong đội (chỉ khi chơi cùng): vòng màu dưới chân, thẻ tên nhỏ + chấm số chỗ, mũi tên ▼ trên đầu mình,
// tư thế ngã: 💤 + vòng tiến độ cứu (đầy = dậy) và vòng đếm lùi tự dậy. Chỉ vẽ — đọc trạng thái từ World (host: chuẩn, client: phản chiếu).
import { portraitFrame } from '@/domain/character/look';
import { CLASS_ICON } from '@/domain/character/packReveal';
import Phaser from 'phaser';
import { REVIVE_CHANNEL_MS } from '@/sim/party';
import type { Hero } from '@/sim/hero';
import type { World } from '@/sim/world';
import { EMOTES, EMOTE_SHOW_MS, type ShownEmote } from '@/party/emote';
import { pingLevel, PING_BARS, PING_COLORS } from '@/party/pingLevel';
import { DEPTH, FONT_TITLE, RES } from '../config';
import { spreadTags } from './tagSpread';
import { BigMarks, type MarkView } from './partyMarks6';
import { bigParty, leftSeat, SEAT_COLORS, SEAT_CSS } from './seats';

/** Màu theo chỗ (khác nhau rõ, không chỉ dựa vào màu: còn số / chấm số và tên). */
export { SEAT_COLORS, SEAT_CSS };
/** Màu theo nghề (IN-06, màu bản đồ nhỏ): Hộ vệ xanh dương, Xạ thủ (Bơ) xanh lá, Pháp sư (Kem) tím — khớp classes.json. */
export const CLASS_COLORS: Record<string, number> = { guardian: 0x2f6bff, ranger: 0x2e8b57, mage: 0x6a3de8, assassin: 0x8676ea, alchemist: 0xff4f9a, beastmaster: 0xe8a43a };
export { portraitFrame };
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
  /** Vẽ kiểu 4–6 (dựng khi lần đầu có ≥ 4 ghế còn giữ). */
  big: BigMarks | null = null;
  /** Chữ số thay hàng chấm cho ghế 4–6 khi đội đã về ≤ 3. */
  private digits: (Phaser.GameObjects.Text | undefined)[] = [];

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
    /** `PartyInfo.party`: chỗ phòng theo ghế ván, −1 = bé đã rời hẳn. */
    private seatLs: () => readonly number[] = () => [],
    /** Khung HUD (chỉ hỏi khi vẽ kiểu 4–6). */
    private view: () => MarkView = () => ({ zone: null, tip: false, top: 0 }),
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
          .text(0, 0, this.label(i), { fontFamily: 'Baloo 2, sans-serif', fontSize: '15px', fontStyle: '800', color: SEAT_CSS[this.look(i)], stroke: '#14122B', strokeThickness: 4 })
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
    this.big?.destroy();
    for (const t of this.digits) t?.destroy();
    for (const t of [...this.tags, ...this.zzz, ...this.bubbles]) t.destroy();
  }

  update(now: number) {
    this.growTo();
    const g = this.g.clear();
    const calm = this.reduceMotion();
    const ls = this.seatLs();
    const here = this.world.heroes.filter((h) => !leftSeat(ls, h.seat));
    // K-260101-131: bé đã rời hẳn không còn thẻ, 💤, emote.
    for (const h of this.world.heroes) {
      if (!leftSeat(ls, h.seat)) continue;
      for (const o of [this.tags[h.seat], this.zzz[h.seat], this.bubbles[h.seat], this.digits[h.seat]]) o?.setVisible(false);
      this.shown[h.seat] = null;
    }
    if (bigParty(ls)) return this.updateBig(g, here, now, calm);
    this.big?.clear();
    // Luật 14: tên các bé đứng sát nhau không chồng chữ → thẻ nâng lên từng hàng (1 hàng = thẻ + chấm số chỗ).
    const lift = spreadTags(here.map((h) => ({ x: h.pos.x + 10, w: this.tags[h.seat]!.width + 21, y: h.pos.y - (h.state === 'down' ? 56 : 100) })), TAG_ROW);
    here.forEach((h, k) => {
      this.tags[h.seat]!.setVisible(true);
      this.one(g, h, now, calm, lift[k]!);
    });
  }

  private updateBig(g: Phaser.GameObjects.Graphics, here: readonly Hero[], now: number, calm: boolean) {
    this.big ??= new BigMarks(this.scene);
    const view = this.view();
    this.big.draw(
      here.map((h) => {
        const lv = (this.pingLevels[h.seat] = pingLevel(this.pingAt(h.seat)));
        const p = this.profiles[h.seat];
        return { h, no: this.look(h.seat), me: h.seat === this.mySeat, name: p?.n?.slice(0, 12) ?? '', away: h.removed, bars: PING_BARS[lv], barColor: parseInt(PING_COLORS[lv].slice(1), 16) };
      }),
      now,
      view,
    );
    for (const h of here) {
      for (const o of [this.tags[h.seat], this.zzz[h.seat], this.digits[h.seat]]) o?.setVisible(false);
      const x = h.pos.x;
      const y = h.pos.y;
      const c = this.scene.cameras.main.width / this.scene.scale.displaySize.width / this.scene.cameras.main.zoom;
      // Emote bám đầu bé (trên ▼ của mình), không bám thẻ.
      this.emote(g, h, y - (h.state === 'down' ? 56 : 100) - (h.seat === this.mySeat ? 28 * c : 18 * c), calm);
      if (h.state !== 'down' || h.removed) continue;
      const left = Math.max(0, Math.min(1, (h.downedUntil - now) / Math.max(1, this.world.scale?.downedMs ?? 12000)));
      g.lineStyle(6 * c, 0x14122b, 0.6).strokeCircle(x, y + 6, 34);
      g.lineStyle(3 * c, 0xff9a3d, 0.95).beginPath().arc(x, y + 6, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left, false).strokePath();
      this.revive(g, h);
    }
  }

  /** Emote của một chỗ: bong bóng có đáy ở `ty`, viền màu chỗ; nảy nhẹ lúc hiện (giảm chuyển động: đứng yên). */
  private emote(g: Phaser.GameObjects.Graphics, h: Hero, ty: number, calm: boolean) {
    const i = h.seat;
    const em = h.removed ? null : this.emoteAt(i);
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
      bub.setPosition(h.pos.x, ty - pop).setAlpha(age > 0.85 ? Math.max(0, (1 - age) / 0.15) : 1);
      const b = bub.getBounds();
      g.lineStyle(3, SEAT_COLORS[this.look(i)]!, 1).strokeRoundedRect(b.x - 1, b.y - 1, b.width + 2, b.height + 2, 10);
    }
  }

  private revive(g: Phaser.GameObjects.Graphics, h: Hero) {
    const chan = Math.max(0, Math.min(1, h.reviveMs / Math.max(1, this.world.scale?.reviveChannelMs ?? REVIVE_CHANNEL_MS)));
    if (chan > 0) g.lineStyle(7, 0x9bff3c, 1).beginPath().arc(h.pos.x, h.pos.y + 6, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * chan, false).strokePath();
    else g.lineStyle(2, 0xffffff, 0.35).strokeCircle(h.pos.x, h.pos.y + 6, 32);
  }

  private one(g: Phaser.GameObjects.Graphics, h: Hero, now: number, calm: boolean, lift: number) {
    const i = h.seat;
    const no = this.look(i);
    const col = SEAT_COLORS[no]!;
    // Cờ của bạn có thể tới sau khi dựng thẻ, hoặc đội đổi người giữa ván.
    if (this.tags[i]!.style.color !== SEAT_CSS[no]) this.tags[i]!.setColor(SEAT_CSS[no]!);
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
    if (no < 3) {
      this.digits[i]?.setVisible(false);
      for (let k = 0; k <= no; k++) g.fillStyle(col, ghost ? 0.4 : 1).fillCircle(x - no * 5 + k * 10, ty + 8, 3);
    } else {
      // Ghế 4–6 (đội đã về ≤ 3): chữ số thay hàng chấm.
      g.fillStyle(col, ghost ? 0.4 : 1).fillCircle(x, ty + 9, 9);
      const digit = (this.digits[i] ??= this.scene.add.text(0, 0, String(no + 1), { fontFamily: FONT_TITLE, fontSize: '15px', fontStyle: '800', color: '#14122B' }).setOrigin(0.5, 0.53).setResolution(RES).setDepth(DEPTH.fx - 1));
      digit.setText(String(no + 1)).setPosition(x, ty + 9).setAlpha(ghost ? 0.4 : 1).setVisible(true);
    }
    // Cột sóng ping bên phải thẻ tên (xanh/vàng/đỏ, không số; chưa biết = 3 cột xám mờ).
    const lv = pingLevel(this.pingAt(i));
    const bx = x + tag.width / 2 + 6;
    const pc = parseInt(PING_COLORS[lv].slice(1), 16);
    for (let k = 0; k < 3; k++) g.fillStyle(pc, ghost ? 0.3 : k < PING_BARS[lv] ? 1 : 0.3).fillRect(bx + k * 5, ty - 4 - (k + 1) * 4, 3, (k + 1) * 4);
    this.pingLevels[i] = lv;
    if (me) g.fillStyle(col, 1).fillTriangle(x - 7, ty - 24, x + 7, ty - 24, x, ty - 14);
    // Emote: trên thẻ tên (trên ▼ của mình).
    this.emote(g, h, ty - 28, calm);
    // Ngã: 💤 + vòng cứu + vòng đếm lùi.
    const down = h.state === 'down' && !h.removed;
    zzz.setVisible(down);
    if (!down) return;
    zzz.setPosition(x, y - 18 + (calm ? 0 : Math.sin(now / 300) * 4));
    const left = Math.max(0, Math.min(1, (h.downedUntil - now) / Math.max(1, this.world.scale?.downedMs ?? 12000)));
    g.lineStyle(4, 0xff9a3d, 0.7).beginPath().arc(x, y + 6, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left, false).strokePath();
    this.revive(g, h);
  }
}
