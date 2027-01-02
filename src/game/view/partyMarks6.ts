// Vòng chân + thẻ tên viên thuốc cho đội 4–6 (PARTY-101-4-6 mục 2.1–2.3). Đội 1–3 vẫn vẽ bằng `PartyMarks` như cũ.
import type Phaser from 'phaser';
import type { Hero } from '@/sim/hero';
import { DEPTH, FONT_TITLE, RES } from '../config';
import { TagLayout, TAG_H, overlapPairs, type TagBox } from './partyTags6';
import { SEAT_COLORS } from './seats';

const INK = 0x14122b;
/** Khung HUD cho thẻ tên (CSS px tính từ mép trái canvas). */
export interface MarkView {
  zone: { l: number; r: number } | null;
  tip: boolean;
  /** Mép dưới thanh trùm (0 = không có): thẻ trên đầu mình mà chui vào đó thì xuống chân. */
  top: number;
}
export interface BigKid {
  /** Màu + số theo ghế phòng (`lookSeat`). */
  no: number;
  h: Hero;
  me: boolean;
  name: string;
  away: boolean;
  /** Cột sóng: số vạch sáng + màu. */
  bars: number;
  barColor: number;
}

/** Chỗ cho cột sóng (15) hoặc 💤 / 📡 (17). */
const extra = (k: BigKid) => (k.away || k.h.state === 'down' ? 17 : 15);

export class BigMarks {
  private under: Phaser.GameObjects.Graphics;
  private over: Phaser.GameObjects.Graphics;
  private names: Phaser.GameObjects.Text[] = [];
  private digits: Phaser.GameObjects.Text[] = [];
  private icons: Phaser.GameObjects.Text[] = [];
  private layout = new TagLayout();
  private fitted = new WeakMap<Phaser.GameObjects.Text, string>();
  /** Bề rộng tên đầy đủ (chưa bị hàng ép) theo `tên|cỡ chữ`. */
  private full = new Map<string, number>();
  /** Khung thẻ lần vẽ cuối (CSS px trong thế giới) + số cặp chồng: test đọc qua __mca. */
  boxes: TagBox[] = [];
  overlaps = 0;

  constructor(private scene: Phaser.Scene) {
    this.under = scene.add.graphics().setDepth(99);
    this.over = scene.add.graphics().setDepth(DEPTH.fx - 2);
  }

  destroy() {
    for (const o of [this.under, this.over, ...this.names, ...this.digits, ...this.icons]) o?.destroy();
  }

  clear() {
    this.under.clear();
    this.over.clear();
    for (const t of [...this.names, ...this.digits, ...this.icons]) t?.setVisible(false);
    this.boxes = [];
  }

  private texts(i: number) {
    const make = (style: Phaser.Types.GameObjects.Text.TextStyle) => this.scene.add.text(0, 0, '', style).setResolution(RES).setDepth(DEPTH.fx - 1);
    return {
      name: (this.names[i] ??= make({ fontFamily: FONT_TITLE, fontStyle: '800', color: '#FFFFFF' }).setOrigin(0, 0.5)),
      digit: (this.digits[i] ??= make({ fontFamily: FONT_TITLE, fontStyle: '800', color: '#14122B' }).setOrigin(0.5, 0.53)),
      icon: (this.icons[i] ??= make({}).setOrigin(0.5)),
    };
  }

  /** Cắt tên bằng «…» cho vừa `max` (đơn vị thế giới); chỉ dựng lại chữ khi tên hoặc bề rộng cho phép đổi. Trả bề rộng chữ. */
  private fit(t: Phaser.GameObjects.Text, name: string, size: number, max: number) {
    const key = `${name}|${size.toFixed(2)}|${max.toFixed(1)}`;
    if (this.fitted.get(t) !== key) {
      this.fitted.set(t, key);
      t.setFontSize(size).setText(name);
      for (let n = name.length - 1; t.width > max + 0.5 && n > 0; n--) t.setText(`${name.slice(0, n).trimEnd()}…`);
    }
    return t.width;
  }

  draw(kids: readonly BigKid[], now: number, view: MarkView) {
    this.clear();
    const cam = this.scene.cameras.main;
    const cssW = this.scene.scale.displaySize.width;
    const c = cam.width / cssW / cam.zoom; // đơn vị thế giới trên 1 CSS px
    const left = cam.worldView.x;
    const zone = view.zone && { l: left + view.zone.l * c, r: left + view.zone.r * c };
    const byseat = new Map(kids.map((k) => [k.h.seat, k]));
    const list = kids.map((k) => {
      const key = `${k.name}|${(12 * c).toFixed(2)}`;
      let width = this.full.get(key);
      if (width === undefined) this.full.set(key, (width = this.fit(this.texts(k.h.seat).name, k.name, 12 * c, 72 * c)));
      return { seat: k.h.seat, me: k.me, x: k.h.pos.x, y: k.h.pos.y, down: k.h.state === 'down', w: 24 + width / c + extra(k) };
    });
    const me = kids.find((k) => k.me)?.h;
    const covered = !!me && (me.pos.y - (me.state === 'down' ? 56 : 100) - (8 + TAG_H) * c - cam.worldView.y) / c < view.top;
    this.boxes = this.layout.step(list, now, c, { tip: view.tip || covered, zone, cssW });
    this.overlaps = overlapPairs(this.boxes, c);
    const under = this.under;
    const g = this.over;
    for (const { h, no, me, away } of kids) {
      const col = SEAT_COLORS[no]!;
      const w = (me ? 3.4 : 2.3) * c;
      under.lineStyle(w + 3 * c, INK, away ? 0.25 : 0.75).strokeEllipse(h.pos.x, h.pos.y + 22, 54, 22);
      under.lineStyle(w, col, away ? 0.35 : 1).strokeEllipse(h.pos.x, h.pos.y + 22, 54, 22);
    }
    // Nét nối vẽ trước, dưới hình bé.
    for (const b of this.boxes) {
      if (!b.low) continue;
      const k = byseat.get(b.seat)!;
      const a = k.away ? 0.6 : 0.85;
      under.lineStyle(1.5 * c, SEAT_COLORS[k.no]!, a).lineBetween(b.x, b.y - TAG_H * c, k.h.pos.x, k.h.pos.y + 33);
      under.fillStyle(SEAT_COLORS[k.no]!, a).fillCircle(k.h.pos.x, k.h.pos.y + 33, 2.2 * c);
    }
    for (const b of this.boxes) {
      const k = byseat.get(b.seat)!;
      const a = k.away ? 0.72 : 1;
      const col = SEAT_COLORS[k.no]!;
      const x = b.x - b.w / 2;
      const y = b.y - TAG_H * c;
      const cy = y + (TAG_H * c) / 2;
      const { name, digit, icon } = this.texts(b.seat);
      this.fit(name, k.name, 12 * c, Math.min(72 * c, b.w - (24 + extra(k)) * c));
      g.fillStyle(INK, 0.78 * a).fillRoundedRect(x, y, b.w, TAG_H * c, 8 * c);
      g.lineStyle((k.me ? 2 : 1.25) * c, col, a).strokeRoundedRect(x, y, b.w, TAG_H * c, 8 * c);
      g.fillStyle(INK, a).fillCircle(x + 9 * c, cy, 10 * c);
      g.fillStyle(col, a).fillCircle(x + 9 * c, cy, 8.5 * c);
      digit.setFontSize(15 * c).setText(String(k.no + 1)).setPosition(x + 9 * c, cy).setAlpha(a).setVisible(true);
      name.setPosition(x + 21 * c, cy + 0.5 * c).setAlpha(a).setVisible(true);
      const ex = x + b.w - 9 * c;
      const mark = k.away ? '📡' : k.h.state === 'down' ? '💤' : '';
      if (mark === '💤') g.fillStyle(0xf4f1e8, 1).fillCircle(ex, cy, 7 * c);
      if (mark) icon.setFontSize(11 * c).setText(mark).setPosition(ex, cy).setVisible(true);
      else for (let n = 0; n < 3; n++) g.fillStyle(k.barColor, n < k.bars ? 1 : 0.3).fillRect(ex - 5 * c + n * 3.6 * c, y + (13 - (n + 1) * 3) * c, 2.4 * c, (n + 1) * 3 * c);
      if (k.me) {
        // ▼ ở lại trên đầu, kể cả khi thẻ xuống chân.
        const ty = k.h.pos.y - (k.h.state === 'down' ? 56 : 100) - 8 * c;
        g.fillStyle(INK, 1).fillTriangle(k.h.pos.x - 8 * c, ty + 0.5 * c, k.h.pos.x + 8 * c, ty + 0.5 * c, k.h.pos.x, ty + 9.5 * c);
        g.fillStyle(col, 1).fillTriangle(k.h.pos.x - 6 * c, ty + 1.5 * c, k.h.pos.x + 6 * c, ty + 1.5 * c, k.h.pos.x, ty + 8 * c);
      }
    }
  }
}
