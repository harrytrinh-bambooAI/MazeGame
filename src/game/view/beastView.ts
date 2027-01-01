// GT-9 (US-099): hình thú, thú chớp, dấu soi bẫy và dấu trói của Người Gọi Thú. Chỉ đọc sim.
// Hình đi cùng tác dụng (PD-746): còn trong danh sách thì có hình, rời danh sách thì huỷ ngay khung đó; clip tan chỉ là dấu chân.
import type Phaser from 'phaser';
import type { Beast, BeastKind } from '@/sim/beasts';
import type { Enemy } from '@/sim/enemy';
import { TILE } from '@/sim/grid';
import type { HeroShot, World } from '@/sim/world';
import { frameSource } from '../assets/AssetLoader';
import { DEPTH, RES } from '../config';

type Sprite = Phaser.GameObjects.Sprite;
type Animal = 'wolf' | 'cub' | 'squirrel';

export interface BeastHost {
  reduceMotion: () => boolean;
  /** Hình bé ĐANG HIỆN (máy khách: vị trí đoán trước đi nhanh hơn `w.beasts`, chim phải bám hình này). */
  heroSprite: (seat: number) => { x: number; y: number; visible: boolean } | undefined;
  /** Máy khách chơi chung: World phản chiếu, không chạy sim. */
  mirror: () => boolean;
}

/** Hiệu ứng nền (Heather) theo loại vật thú. */
export const BEAST_GROUND: Record<BeastKind, string> = {
  bird: 'kit_beastmaster_sinhvat_20',
  bear: 'kit_beastmaster_sinhvat_30',
  treant: 'kit_beastmaster_thucvat_30',
  tiger: 'kit_beastmaster_sinhvat_50',
  lifetree: 'kit_beastmaster_thucvat_50',
  grove: 'kit_beastmaster_thucvat_40',
};
const HIT: Partial<Record<BeastKind, string>> = { tiger: 'kit_beastmaster_sinhvat_50_hit', grove: 'kit_beastmaster_thucvat_40_hit' };
const VANISH: Record<BeastKind, 'small' | 'large' | 'tree'> = { bird: 'small', bear: 'large', tiger: 'large', treant: 'tree', lifetree: 'tree', grove: 'tree' };
const SIDE: readonly BeastKind[] = ['bird', 'tiger'];
/** Rừng Thú chưa có hình riêng: 4 thú cây nhỏ (ART-099 DQ-927-2). Lệch theo phần bán kính. */
const GROVE_AT = [
  [-0.55, -0.15],
  [0.55, -0.15],
  [-0.25, 0.45],
  [0.25, -0.55],
] as const;
/** Khổ thân [rộng, cao] để biết có đè lên bé không. */
const BODY: Record<BeastKind | Animal, [number, number]> = {
  wolf: [56, 44], cub: [40, 32], squirrel: [36, 30], bird: [52, 100], bear: [112, 112], tiger: [120, 90], treant: [96, 112], lifetree: [112, 120], grove: [48, 56],
};
const HERO_BODY: [number, number] = [36, 72];
export const FADE_ALPHA = 0.5;
const BIRD_SIDE = 52;
const BIRD_UP = 48;
const GUARD_BEAR = 'tal_beastmaster_he1_f0';
/** Gấu Chắn bán kính 104, Gọi Gấu ≥ 144: máy khách không nhận `Beast.fx` nên phân biệt bằng bán kính. */
const GUARD_BEAR_MAX_R = 120;
// Khớp BLOOM_* trong sim/world.ts (bài beastFx099 chạy World thật để bắt lệch). Dư 32 px cho vị trí nội suy ở máy khách.
const BLOOM_RADIUS_PX = 160 + 32;
const BLOOM_EVERY_MS = 2000;

/** Thú chớp: đạn nào là hình con gì. null = đạn thường. */
export const isRushFx = (fx: string) => fx === 'beast_pup' || fx === 'kit_beastmaster_sinhvat_10' || fx === 'kit_beastmaster_sinhvat_40';
/** Sói con không mang cờ qua mạng: đạn sói 40 xuất hiện lần đầu ở xa bé chủ là sói con (cắn xong mới đẻ). */
export const rushAnimal = (fx: string, fromOwner: number): Animal => (fx === 'beast_pup' ? 'squirrel' : fx === 'kit_beastmaster_sinhvat_40' && fromOwner > 1.5 * TILE ? 'cub' : 'wolf');

const covers = (x: number, y: number, [w, h]: [number, number], hx: number, hy: number) => Math.abs(x - hx) < (w + HERO_BODY[0]) / 2 && y - h < hy && hy - HERO_BODY[1] < y;

interface Body {
  kind: BeastKind;
  sprites: Sprite[];
  ground: Sprite | null;
  stamp: number;
}
interface Rush {
  /** null khi giảm chuyển động (thú hiện tại đích, không bay). */
  s: Sprite | null;
  animal: Animal;
  dir: 'down' | 'side' | 'up';
  flip: boolean;
  stamp: number;
}

export class BeastView {
  private bodies = new Map<number, Body>();
  private rush = new Map<number, Rush>();
  private roots = new Map<number, { s: Sprite; e: Enemy; until: number }>();
  private marks: Phaser.GameObjects.Image[] = [];
  /** Máy khách: lần vung roi / nở hoa gần nhất theo ghế. */
  private swungAt = new Map<number, number>();
  private bloomedAt = new Map<number, number>();
  private used = 0;
  private stamp = 0;

  constructor(
    private scene: Phaser.Scene,
    private host: BeastHost,
  ) {}

  /** Gọi mỗi khung: chỉ tạo hình khi có thú / mục tiêu mới, còn lại chỉ dời chỗ. */
  sync(w: World, alpha: number) {
    this.stamp++;
    for (let i = 0; i < w.heroes.length; i++) if (w.heroes[i]!.weapon === 'vinewhip' && w.heroes[i]!.state === 'attack') this.swungAt.set(i, w.time);
    for (const b of w.beasts) this.body(w, b);
    for (const [id, v] of this.bodies) {
      if (v.stamp === this.stamp) continue;
      this.drop(v);
      this.bodies.delete(id);
    }
    for (const p of w.heroShots) if (isRushFx(p.fx)) this.runner(w, p, alpha);
    for (const [id, r] of this.rush) {
      if (r.stamp === this.stamp) continue;
      r.s?.destroy();
      r.s = null;
      // Giữ thêm vài khung để `shotGone` biết là con gì, rồi quên.
      if (this.stamp - r.stamp > 30) this.rush.delete(id);
    }
    this.reveal(w);
    for (const [uid, r] of this.roots) {
      if (w.time >= r.until || !r.e.alive) {
        r.s.destroy();
        this.roots.delete(uid);
      } else r.s.setPosition(r.e.pos.x, r.e.pos.y - 20 + 48 * r.s.scaleX * RES);
    }
  }

  private key(clip: string, dir: string) {
    const k = `beasts.${clip}.${dir}`;
    return this.scene.anims.exists(k) ? k : null;
  }

  private sprite(key: string) {
    return this.scene.add.sprite(0, 0, this.scene.anims.get(key).frames[0]!.textureKey).setScale(1 / RES);
  }

  /** Giảm chuyển động: đứng ở một khung. */
  private freeze(s: Sprite, key: string, at = 0) {
    const frames = this.scene.anims.get(key).frames;
    s.setFrame(frames[Math.min(at, frames.length - 1)]!.frame);
  }

  private body(w: World, b: Beast) {
    let v = this.bodies.get(b.id);
    const dir = SIDE.includes(b.kind) ? 'side' : 'down';
    const art = b.kind === 'grove' ? 'treant' : b.kind;
    if (!v) {
      const idle = this.key(`${art}_idle`, dir);
      if (!idle) return; // atlas chưa nạp xong: khung sau thử lại, không mượn hình khác
      const spawn = this.key(`${art}_spawn`, dir);
      // Gấu kéo suốt thời hạn nên diễn lặp.
      const rest = (b.kind === 'bear' && this.key('bear_act', dir)) || idle;
      const sprites = (b.kind === 'grove' ? GROVE_AT : [null]).map(() => {
        const s = this.sprite(idle);
        if (b.kind === 'grove') s.setScale(0.5 / RES);
        if (this.host.reduceMotion()) this.freeze(s, idle);
        else if (spawn) s.play(spawn).chain(rest);
        else s.play(rest);
        return s;
      });
      v = { kind: b.kind, sprites, ground: null, stamp: 0 };
      this.bodies.set(b.id, v);
    }
    v.stamp = this.stamp;
    v.ground ??= this.ground(b);
    const own = this.host.heroSprite(b.seat);
    // Chim đi theo hình bé đang hiện; thú khác đứng tại chỗ gọi (+16 = neo chân như nhân vật).
    const bird = b.kind === 'bird' && own;
    const gx = bird ? own.x : b.x;
    const gy = bird ? own.y : b.y + 16;
    v.ground?.setPosition(gx, gy - 16 + (48 * b.r) / 54);
    // Chim bay bên vai: đặt đúng chỗ bé thì bị thân bé che, mờ thêm là không thấy.
    const x = bird ? gx - BIRD_SIDE : gx;
    const y = bird ? gy - BIRD_UP : gy;
    for (let i = 0; i < v.sprites.length; i++) {
      const at = v.kind === 'grove' ? GROVE_AT[i]! : null;
      const sx = at ? x + at[0] * b.r : x;
      const sy = at ? y + at[1] * b.r : y;
      const s = v.sprites[i]!;
      s.setPosition(sx, sy).setDepth(DEPTH.actors + (bird ? gy : sy) - 15);
      if (SIDE.includes(b.kind)) s.setFlipX(!!own && (b.kind === 'bird' ? false : sx < own.x));
      s.setAlpha(this.fade(w, sx, sy, BODY[b.kind]));
    }
  }

  private fade(w: World, x: number, y: number, size: [number, number]) {
    for (let i = 0; i < w.heroes.length; i++) {
      const h = this.host.heroSprite(i);
      if (h?.visible && covers(x, y, size, h.x, h.y)) return FADE_ALPHA;
    }
    return 1;
  }

  private ground(b: Beast): Sprite | null {
    const guard = b.kind === 'bear' && b.r < GUARD_BEAR_MAX_R && this.scene.anims.exists(`fx_beastmaster.${GUARD_BEAR}.side`);
    const key = `fx_beastmaster.${guard ? GUARD_BEAR : BEAST_GROUND[b.kind]}.side`;
    if (!this.scene.anims.exists(key)) return null;
    const s = this.sprite(key).setScale(b.r / 54 / RES).setDepth(DEPTH.floorObjects + 2);
    if (this.host.reduceMotion()) this.freeze(s, key);
    else s.play({ key, repeat: -1 });
    return s;
  }

  private drop(v: Body) {
    const at = v.sprites;
    const key = this.key(`vanish_${VANISH[v.kind]}`, 'down');
    for (const s of at) {
      if (key && !this.host.reduceMotion()) this.once(key, s.x, s.y, false, v.kind === 'grove' ? 0.5 : 1);
      s.destroy();
    }
    v.ground?.destroy();
  }

  /** Clip một lần, tự huỷ. `ms` = ép thời lượng. */
  private once(key: string, x: number, y: number, flip: boolean, scale = 1, ms = 0, then?: () => void) {
    const s = this.sprite(key).setScale(scale / RES).setPosition(x, y).setFlipX(flip).setDepth(DEPTH.actors + y);
    const len = this.scene.anims.get(key).duration;
    s.play(key);
    if (ms && len) s.anims.timeScale = len / ms;
    this.scene.time.delayedCall(ms || len, () => {
      s.destroy();
      then?.();
    });
    return s;
  }

  private runner(w: World, p: HeroShot, alpha: number) {
    let r = this.rush.get(p.id);
    const x = p.prev.x + (p.pos.x - p.prev.x) * alpha;
    const y = p.prev.y + (p.pos.y - p.prev.y) * alpha + 16;
    if (!r) {
      const own = w.heroes[p.ownerSeat];
      const animal = rushAnimal(p.fx, own ? Math.hypot(p.pos.x - own.pos.x, p.pos.y - own.pos.y) : 0);
      const dir = Math.abs(p.vel.x) >= Math.abs(p.vel.y) ? 'side' : p.vel.y > 0 ? 'down' : 'up';
      const flip = dir === 'side' && p.vel.x < 0;
      const run = this.key(`${animal}_run`, dir);
      if (!run) return;
      let s: Sprite | null = null;
      if (this.host.reduceMotion()) {
        const bite = this.key(`${animal}_bite`, dir);
        if (bite) {
          const at = this.aim(w, p);
          const still = this.sprite(bite).setPosition(at.x, at.y + 16).setFlipX(flip).setDepth(DEPTH.actors + at.y);
          this.freeze(still, bite, 1);
          still.setAlpha(this.fade(w, at.x, at.y + 16, BODY[animal]));
          this.scene.time.delayedCall(250, () => still.destroy());
        }
      } else {
        s = this.sprite(run);
        s.play(run);
        s.setFlipX(flip);
      }
      r = { s, animal, dir, flip, stamp: 0 };
      this.rush.set(p.id, r);
    }
    r.stamp = this.stamp;
    r.s?.setPosition(x, y).setDepth(DEPTH.actors + y - 16).setAlpha(this.fade(w, x, y, BODY[r.animal]));
  }

  /** Đích của thú chớp trên đường bay: quái / boss gần nhất nằm trên tia, không có thì cuối tầm. Máy khách không có `home`. */
  private aim(w: World, p: HeroShot) {
    const speed = Math.hypot(p.vel.x, p.vel.y) || 1;
    const ux = p.vel.x / speed;
    const uy = p.vel.y / speed;
    let best = 7 * TILE;
    const consider = (q: { x: number; y: number }, r: number) => {
      const along = (q.x - p.pos.x) * ux + (q.y - p.pos.y) * uy;
      if (along > 0 && along < best && Math.abs((q.x - p.pos.x) * uy - (q.y - p.pos.y) * ux) <= r + 12) best = along;
    };
    for (const e of w.enemies) if (e.targetable) consider(e.pos, e.radius);
    if (w.boss?.alive) consider(w.boss.pos, w.boss.radius);
    return { x: p.pos.x + ux * best, y: p.pos.y + uy * best };
  }

  /** Thú chớp hết đường: cắn một lần rồi tan trong ≤ 300 ms (AC-099-2-2). Trả tên con để bên gọi chỉnh cỡ hiệu ứng trúng. */
  shotGone(ev: { id: number; x: number; y: number; fx: string }): Animal | null {
    if (!isRushFx(ev.fx)) return null;
    const r = this.rush.get(ev.id);
    this.rush.delete(ev.id);
    r?.s?.destroy();
    const animal = r?.animal ?? rushAnimal(ev.fx, 0);
    const bite = this.key(`${animal}_bite`, r?.dir ?? 'side');
    if (bite && !this.host.reduceMotion())
      this.once(bite, ev.x, ev.y + 16, r?.flip ?? false, 1, 160, () => {
        const gone = this.key('vanish_small', 'down');
        if (gone) this.once(gone, ev.x, ev.y + 16, false, 1, 130);
      });
    return animal;
  }

  /** Nhịp của vật thú (`beastAct`) hoặc đòn trói (`strike`): diễn clip đánh tại chỗ thú. */
  act(id: number): { clip?: string } {
    const v = this.bodies.get(id);
    if (!v || v.kind === 'bear') return {};
    const art = v.kind === 'grove' ? 'treant' : v.kind;
    const dir = SIDE.includes(v.kind) ? 'side' : 'down';
    const act = this.key(`${art}_act`, dir);
    const idle = this.key(`${art}_idle`, dir);
    if (act && idle && !this.host.reduceMotion()) for (const s of v.sprites) s.play(act).chain(idle);
    return { clip: HIT[v.kind] };
  }

  /**
   * Roi Hoa (ART-099-FX 3b): `heroHeal` không nói nguồn. Chủ phòng / một mình: bé cầm Roi vừa nở đúng bước này.
   * Máy khách không có `bloomReadyAt` → bé có nội tại đang vung, đủ gần, lượng hồi đúng mức, nghỉ 2 giây.
   */
  bloomHeal(w: World, ev: { x: number; y: number; amount: number; seat?: number }): boolean {
    const t = w.heroes[ev.seat ?? 0];
    if (!t) return false;
    return w.heroes.some((h, seat) => {
      if (h.weapon !== 'vinewhip' || !(h.bloomPct > 0) || Math.hypot(h.pos.x - ev.x, h.pos.y - ev.y) > BLOOM_RADIUS_PX) return false;
      const full = Math.max(1, Math.round(t.maxHp * h.bloomPct));
      if (ev.amount !== full && !(ev.amount < full && t.hp >= t.maxHp)) return false;
      if (!this.host.mirror()) return h.bloomReadyAt === w.time + BLOOM_EVERY_MS;
      // Một lần nở hồi nhiều bé cùng lúc (cùng gói) vẫn tính; lần kế phải cách gần đủ 2 giây.
      const since = w.time - (this.bloomedAt.get(seat) ?? -BLOOM_EVERY_MS);
      if (since > 200 && since < BLOOM_EVERY_MS - 300) return false;
      if (w.time - (this.swungAt.get(seat) ?? -1e9) > 500 && h.state !== 'attack') return false;
      this.bloomedAt.set(seat, w.time);
      return true;
    });
  }

  /** Đòn rơi của vật thú (chỉ có tâm vùng): tìm con đang đứng đúng chỗ đó. */
  strike(w: World, ev: { x: number; y: number; fx: string }) {
    for (const b of w.beasts) if (BEAST_GROUND[b.kind] === ev.fx && Math.hypot(b.x - ev.x, b.y - ev.y) < 1) this.act(b.id);
  }

  /** Dây quấn quái đúng thời gian trói. Trả false khi chưa có hình. */
  root(e: Enemy, until: number): boolean {
    const key = 'fx_beastmaster.beast_root_wrap.side';
    if (!this.scene.anims.exists(key)) return false;
    let r = this.roots.get(e.uid);
    if (!r) {
      const s = this.sprite(key).setScale((e.radius * 1.4) / 54 / RES).setDepth(DEPTH.fx);
      if (this.host.reduceMotion()) this.freeze(s, key);
      else s.play({ key, repeat: -1 });
      s.setPosition(e.pos.x, e.pos.y - 20 + 48 * s.scaleX * RES);
      this.roots.set(e.uid, (r = { s, e, until }));
    }
    r.until = Math.max(r.until, until);
    return true;
  }

  private mark(x: number, y: number) {
    let m = this.marks[this.used];
    if (!m) {
      const src = frameSource(this.scene, 'icons_skills', 'mark_prey');
      if (!src) return;
      m = this.scene.add.image(0, 0, src.key, src.frame).setDisplaySize(28, 28).setDepth(DEPTH.fx);
      this.marks.push(m);
    }
    this.used++;
    m.setVisible(true).setPosition(x, y);
  }

  /** Chim soi: bẫy ẩn và quái chưa trồi hiện dấu tại chỗ (AC-099-5-5); quái trong vùng chim mang dấu con mồi (2-10). */
  private reveal(w: World) {
    this.used = 0;
    for (const b of w.beasts) {
      if (b.kind !== 'bird') continue;
      const h = w.heroes[b.seat];
      if (!h) continue;
      const inside = (x: number, y: number, r: number) => Math.hypot(x - h.pos.x, y - h.pos.y) <= b.r + r;
      for (const t of w.traps) {
        const x = (t.spawn.tx + 0.5) * TILE;
        const y = (t.spawn.ty + 0.5) * TILE;
        if (t.phase === 'hidden' && inside(x, y, 0)) this.mark(x, y);
      }
      for (const e of w.enemies) {
        if (!e.alive || !inside(e.pos.x, e.pos.y, e.radius)) continue;
        if (e.hidden) this.mark(e.pos.x, e.pos.y);
        else if (w.vision.isVisible(e.pos.x, e.pos.y)) this.mark(e.pos.x, e.pos.y - e.radius - 44);
      }
    }
    for (let i = this.used; i < this.marks.length; i++) this.marks[i]!.setVisible(false);
  }

  /** Số hình đang giữ (test hiệu năng / rò). */
  count() {
    let n = this.roots.size;
    for (const v of this.bodies.values()) n += v.sprites.length + (v.ground ? 1 : 0);
    for (const r of this.rush.values()) if (r.s) n++;
    return n;
  }
}
