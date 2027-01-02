// TECH-103-HE thẻ P4 (US-103-PHAN-UNG-HE mục 2): hình và tiếng của Phản Ứng Hệ. Chỉ đọc sự kiện, không đổi mô phỏng.
// Vật được dùng lại từ bể có trần, mỗi khung chỉ dời / mờ, không tạo thêm; hết giờ theo đồng hồ sim (tạm dừng thì đứng).
// Hình của Dom (atlas `fx_react`, bundle `core`); cách đặt: Docs/design-art/ART-103-PHAN-UNG.md.
import type Phaser from 'phaser';
import type { Content } from '@/content';
import type { SimEvent } from '@/sim/types';
import type { Sfx } from '../audio/Sfx';
import type { SfxCue } from '../audio/sfxCues';
import { DEPTH, RES } from '../config';
import { ELEMENT_ICON, reactElements } from './elementMarks';

/** Hiệu ứng nổ theo phản ứng + tiếng riêng. R6 «Thuốc Lâu» = khung ghép bản dài (có vòng bùa và mũi tên) + tiếng thứ sáu. */
const CLIP: Readonly<Record<string, { clip: string; cue: SfxCue }>> = {
  R1: { clip: 'fx_react.r1_steam.side', cue: 'react1' },
  R2: { clip: 'fx_react.r2_fire_spin.side', cue: 'react2' },
  R3: { clip: 'fx_react.r3_chain.side', cue: 'react3' },
  R4: { clip: 'fx_react.r4_shadow_wolf.side', cue: 'react4' },
  R5: { clip: 'fx_react.r5_bubbles.side', cue: 'react5' },
};
const FRAME = 'fx_react.pair_frame.side';
const FRAME_LONG = 'fx_react.pair_frame_long.side';
/** Cỡ vẽ; neo atlas ở (64,112) nên muốn tâm khung 128 đúng chỗ thì hạ neo xuống 48 × cỡ (như `FxView.skillClip`). */
const SIZE = 1.2;
const TO_CENTER = 48 * SIZE;
const ICON_DX = 24;
const SHOW_MS = 800;
const FADE_MS = 200;
const POP_MS = 120;
const MAX_MARKS = 12;
const PER_SEC = 6;
/** Giảm chuyển động: không quá 3 lần loé mỗi giây. */
const PER_SEC_STILL = 3;

export interface ReactHost {
  scene: Phaser.Scene;
  now: () => number;
  reduceMotion: () => boolean;
  sfx: () => Sfx;
  /** Chỗ quái đang vẽ; null = đã hạ / khuất. */
  enemy: (uid: number) => { x: number; y: number } | null;
  hero: (seat: number) => { x: number; y: number } | undefined;
  seatColor: (seat: number) => number;
}

interface Pair {
  frame: Phaser.GameObjects.Sprite | null;
  icons: Phaser.GameObjects.Text[];
}

interface Timed<T> {
  o: T;
  born: number;
  until: number;
}

const alphaAt = (until: number, now: number) => Math.min(1, Math.max(0, (until - now) / FADE_MS));

export class ReactFx {
  private marks = new Map<number, Timed<Phaser.GameObjects.Text> & { el: string }>();
  private spare: Phaser.GameObjects.Text[] = [];
  private badges: Timed<Pair>[] = [];
  private bursts: Timed<Phaser.GameObjects.Sprite>[] = [];
  private rings = new Map<number, Timed<Phaser.GameObjects.Graphics>>();
  private recent: number[] = [];
  /** Quái vừa nổ: giờ được nổ lại (sim khoá `lockMs`), để nút không báo «sắp ghép được» lúc đang khoá. */
  private locks = new Map<number, number>();

  constructor(
    private h: ReactHost,
    private content: Content,
  ) {}

  /** Quái vừa trúng chiêu hệ `el`: đang chờ trong `windowMs` (AC-103R-2-1). */
  mark(uid: number, el: string) {
    const icon = ELEMENT_ICON[el];
    if (!icon) return;
    const now = this.h.now();
    let m = this.marks.get(uid);
    if (!m) {
      if (this.marks.size >= MAX_MARKS) this.unmark([...this.marks].reduce((a, b) => (b[1].until < a[1].until ? b : a))[0]);
      const o = this.spare.pop() ?? this.text(16);
      m = { o, born: now, until: now, el: '' };
      this.marks.set(uid, m);
    }
    if (m.el !== el) m.o.setText(icon);
    m.el = el;
    m.until = now + (this.content.combat.reactions?.windowMs ?? 3000);
    this.place(uid, m, now);
  }

  /** Hệ mà quái `uid` đang chờ ghép; null = không chờ hoặc đang khoá. */
  waiting(uid: number): string | null {
    const now = this.h.now();
    const m = this.marks.get(uid);
    return m && now < m.until && now >= (this.locks.get(uid) ?? 0) ? m.el : null;
  }

  react(ev: Extract<SimEvent, { type: 'react' }>) {
    for (const [uid, until] of this.locks) if (this.h.now() >= until) this.locks.delete(uid);
    this.locks.set(ev.uid, this.h.now() + (this.content.combat.reactions?.lockMs ?? 2000));
    const look = CLIP[ev.id];
    if (!look) return;
    const now = this.h.now();
    const still = this.h.reduceMotion();
    this.recent = this.recent.filter((t) => now - t < 1000);
    if (this.recent.length >= (still ? PER_SEC_STILL : PER_SEC)) return; // gộp: sim vẫn tính đủ
    this.recent.push(now);

    this.pair(ev, now, still);
    this.burst(look.clip, ev.x, ev.y - 24, now, still);
    this.h.sfx().play(look.cue);
    if (ev.ext) this.h.sfx().play('react6');
    if (ev.seat !== ev.by) {
      for (const seat of [ev.seat, ev.by]) this.ring(seat, now);
      this.h.sfx().play('sparkle'); // tiếng cổ vũ sẵn có
    }
  }

  /** Mỗi khung: dời hình theo quái / bé, mờ dần, cất hình hết giờ. */
  frame() {
    const now = this.h.now();
    const still = this.h.reduceMotion();
    for (const [uid, m] of this.marks) {
      if (now >= m.until) this.unmark(uid);
      else this.place(uid, m, now);
    }
    for (const b of this.badges) {
      const k = still ? 1 : Math.min(1, 0.6 + (0.4 * (now - b.born)) / POP_MS);
      const on = now < b.until;
      const a = alphaAt(b.until, now);
      b.o.frame?.setVisible(on).setAlpha(a).setScale((SIZE / RES) * k);
      for (const t of b.o.icons) t.setVisible(on).setAlpha(a).setScale(k);
    }
    for (const b of this.bursts) b.o.setVisible(now < b.until).setAlpha(alphaAt(b.until, now));
    for (const [seat, r] of this.rings) {
      const p = this.h.hero(seat);
      r.o.setVisible(!!p && now < r.until).setAlpha(alphaAt(r.until, now));
      if (p) r.o.setPosition(p.x, p.y);
    }
  }

  /** Phản ứng tắt giữa ván (đổi chủ): bỏ mọi hình ngay. */
  clear() {
    for (const uid of [...this.marks.keys()]) this.unmark(uid);
    this.locks.clear();
    for (const b of this.badges) {
      b.until = 0;
      for (const o of [b.o.frame, ...b.o.icons]) o?.setVisible(false);
    }
    for (const t of [...this.bursts, ...this.rings.values()]) {
      t.until = 0;
      t.o.setVisible(false);
    }
  }

  private text(px: number) {
    return this.h.scene.add.text(0, 0, '', { fontFamily: 'sans-serif', fontSize: `${px}px`, color: '#FFFFFF', stroke: '#14122b', strokeThickness: 3 }).setOrigin(0.5).setResolution(RES).setDepth(DEPTH.fx + 2);
  }

  private unmark(uid: number) {
    const m = this.marks.get(uid);
    if (!m) return;
    m.o.setVisible(false);
    this.spare.push(m.o);
    this.marks.delete(uid);
  }

  /** Quay quanh thân quái ~0,8 vòng/giây; giảm chuyển động: đứng bên phải (dấu hệ của quái đã ở bên trái). */
  private place(uid: number, m: Timed<Phaser.GameObjects.Text>, now: number) {
    const p = this.h.enemy(uid);
    if (!p) return void m.o.setVisible(false);
    const a = this.h.reduceMotion() ? 0 : (now / 1000) * Math.PI * 1.6;
    m.o.setVisible(true).setPosition(p.x + Math.cos(a) * 30, p.y - 30 + Math.sin(a) * 12);
  }

  /** Ô rảnh trong bể; đầy thì lấy ô sắp hết giờ nhất. */
  private slot<T>(pool: Timed<T>[], max: number, now: number, make: () => T): Timed<T> {
    let s = pool.find((x) => x.until <= now);
    if (!s && pool.length < max) pool.push((s = { o: make(), born: now, until: now }));
    s ??= pool.reduce((a, b) => (b.until < a.until ? b : a));
    s.born = now;
    s.until = now + SHOW_MS;
    return s;
  }

  private sprite(key: string, depth: number) {
    if (!this.h.scene.anims.exists(key)) return null;
    return this.h.scene.add.sprite(0, 0, this.h.scene.anims.get(key).frames[0]!.textureKey).setDepth(depth);
  }

  /** Khung ghép hai hệ: khung atlas, trên đó là hai hình hệ lệch trái / phải. */
  private pair(ev: Extract<SimEvent, { type: 'react' }>, now: number, still: boolean) {
    const y = ev.y - 96;
    const s = this.slot(this.badges, PER_SEC, now, () => ({ frame: this.sprite(FRAME, DEPTH.fx + 1), icons: [this.text(26), this.text(26)] })).o;
    const key = ev.ext ? FRAME_LONG : FRAME;
    const k = still ? 1 : 0.6;
    if (s.frame && this.h.scene.anims.exists(key)) s.frame.setPosition(ev.x, y + TO_CENTER).setVisible(true).setAlpha(1).setScale((SIZE / RES) * k).play(key);
    const els = reactElements(this.content, ev.id);
    s.icons.forEach((t, i) => t.setText(els[i] ?? '').setPosition(ev.x + (i ? ICON_DX : -ICON_DX), y).setVisible(true).setAlpha(1).setScale(k));
  }

  private burst(key: string, x: number, y: number, now: number, still: boolean) {
    if (!this.h.scene.anims.exists(key)) return;
    const frames = this.h.scene.anims.get(key).frames;
    const s = this.slot(this.bursts, PER_SEC, now, () => this.sprite(key, DEPTH.fx)!).o;
    s.setPosition(x, y + TO_CENTER).setScale(SIZE / RES).setVisible(true).setAlpha(1).play(key);
    if (still) {
      s.anims.stop();
      s.setFrame(frames[Math.min(3, frames.length - 1)]!.frame); // khung 03 (ART-103-PHAN-UNG)
    }
  }

  private ring(seat: number, now: number) {
    let r = this.rings.get(seat);
    if (!r) {
      const o = this.h.scene.add.graphics().setDepth(DEPTH.fx - 2);
      this.rings.set(seat, (r = { o, born: now, until: now }));
    }
    r.born = now;
    r.until = now + SHOW_MS;
    const color = this.h.seatColor(seat);
    r.o.clear().lineStyle(8, 0x14122b, 0.8).strokeEllipse(0, 0, 60, 28).lineStyle(5, color, 1).strokeEllipse(0, 0, 60, 28);
    const p = this.h.hero(seat);
    r.o.setVisible(!!p).setAlpha(1);
    if (p) r.o.setPosition(p.x, p.y);
  }
}
