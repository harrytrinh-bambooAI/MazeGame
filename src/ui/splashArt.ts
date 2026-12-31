// Cảnh mở đầu (splash): vẽ canvas 2D bằng tờ ảnh riêng `assets/splash/splash_cast` (6 nhân vật, 5 boss, hiệu ứng, ô nền;
// tools/splash-cast.mjs). Đặc tả: Docs/design/SPLASH-098.md.
// Không có lời thoại/cốt truyện — chỉ hình ảnh + chuyển động. Tách khỏi Phaser để hiện ngay khi vừa mở trang.
import { ATLAS_RES } from '@/assets/atlasRes';

interface FrameData {
  frame: { x: number; y: number; w: number; h: number };
  page: number;
  res: number; // độ phân giải riêng của khung (rồng 2/4, nhân vật 1,5/3, hiệu ứng 1/2)
  spriteSourceSize: { x: number; y: number };
}
interface Clip {
  key: string;
  atlas: string;
  frames: string[];
  fps: number;
  loop: boolean;
}
interface Slot {
  id: string;
  x: number;
  y: number;
  k: number;
  flip?: boolean;
  still: [string, number];
}
interface Cast {
  images: string[];
  slots: Slot[];
  clips: Omit<Clip, 'atlas'>[];
  frames: Record<string, FrameData>;
}

const CYAN = '45,226,255';
const ORANGE = '255,122,26';
const GOLD = '255,210,63';
const AMBER = '255,200,87';
const VIOLET = '226,120,255';
const LIME = '182,240,60';
const HEROES = ['guardian_m', 'ranger_f', 'mage_m', 'assassin_m', 'alchemist_f', 'summoner_f'];
const BOSSES = ['boss_eclipse_dragon', 'boss_mech_knight', 'boss_giant_mushroom', 'boss_moss_bear', 'boss_crystal_crab'];
export const VW = 1280;
export const VH = 720;
const GROUND = 575;

/** Tệp mô tả tờ ảnh đúng cỡ máy dùng (offline.ts cũng gọi để lưu sẵn đúng một cỡ). */
export const splashCastJson = (res: '1' | '2') => `assets/splash/splash_cast${res === '2' ? '@2x' : ''}.json`;

const pickRes = (): '1' | '2' => {
  const q = new URLSearchParams(location.search).get('res');
  if (q === '1' || q === '2') return q;
  return ATLAS_RES;
};

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

/** Mê cung cuộn ngang liền mạch (DFS trên hình trụ) vẽ sẵn ra canvas phụ. */
function buildMaze(cell: number, h: number, seed: number, color: string, lw: number): HTMLCanvasElement {
  const cols = 18;
  const rows = Math.max(4, Math.ceil(h / cell) + 1);
  const rnd = mulberry32(seed);
  const right = new Array(cols * rows).fill(true);
  const down = new Array(cols * rows).fill(true);
  const seen = new Array(cols * rows).fill(false);
  const at = (c: number, r: number) => ((c + cols) % cols) + r * cols;
  const stack = [[0, 0]];
  seen[0] = true;
  while (stack.length) {
    const [c, r] = stack[stack.length - 1];
    const opts = [
      [c + 1, r, 0],
      [c - 1, r, 1],
      [c, r + 1, 2],
      [c, r - 1, 3],
    ].filter(([nc, nr]) => nr >= 0 && nr < rows && !seen[at(nc, nr)]);
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const [nc, nr, d] = opts[Math.floor(rnd() * opts.length)];
    if (d === 0) right[at(c, r)] = false;
    else if (d === 1) right[at(nc, nr)] = false;
    else if (d === 2) down[at(c, r)] = false;
    else down[at(nc, nr)] = false;
    seen[at(nc, nr)] = true;
    stack.push([((nc % cols) + cols) % cols, nr]);
  }
  for (let i = 0; i < cols * rows; i++) {
    if (rnd() < 0.12) right[i] = false;
    if (rnd() < 0.12) down[i] = false;
  }
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(cols * cell);
  cv.height = Math.ceil(rows * cell);
  const g = cv.getContext('2d')!;
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.shadowColor = color;
  g.shadowBlur = lw * 3;
  g.beginPath();
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = c * cell;
      const y = r * cell;
      if (right[at(c, r)]) {
        g.moveTo(x + cell, y);
        g.lineTo(x + cell, y + cell);
      }
      if (down[at(c, r)]) {
        g.moveTo(x, y + cell);
        g.lineTo(x + cell, y + cell);
      }
    }
  g.stroke();
  return cv;
}

class Actor {
  clip: Clip | null = null;
  t0 = 0;
  idle: Clip | null = null;
  x = 0;
  y: number;
  flip: boolean;
  alpha = 1;
  shake = 0;
  readonly prefix: string;
  readonly scale: number;
  constructor(
    readonly slot: Slot,
    readonly clips: Map<string, Clip>,
  ) {
    this.prefix = slot.id;
    this.scale = slot.k;
    this.y = slot.y;
    this.flip = !!slot.flip;
    this.idle = clips.get(`${slot.id}.idle.side`) ?? null;
    this.clip = this.idle;
  }
  has(n: string) {
    return this.clips.has(`${this.prefix}.${n}.side`);
  }
  play(n: string, now: number) {
    const c = this.clips.get(`${this.prefix}.${n}.side`);
    if (!c) return false;
    this.clip = c;
    this.t0 = now;
    return true;
  }
  frameIndex(now: number): number {
    const c = this.clip;
    if (!c) return 0;
    const i = Math.floor(((now - this.t0) / 1000) * c.fps);
    if (c.loop) return ((i % c.frames.length) + c.frames.length) % c.frames.length;
    if (i >= c.frames.length) {
      this.clip = this.idle;
      this.t0 = now;
      return 0;
    }
    return Math.max(0, i);
  }
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  rgb: string;
  grav: number;
  streak: boolean;
}
interface Shot {
  x: number;
  y: number;
  vx: number;
  clip: Clip;
  t0: number;
  toX: number;
  onHit: () => void;
}
interface OneShot {
  x: number;
  y: number;
  clip: Clip;
  t0: number;
  scale: number;
  flip: boolean;
}

export class SplashArt {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private running = false;
  private t0 = 0;
  private elapsed = 0;
  private last = 0;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private s = 1;
  private ox = 0;
  private oy = 0;
  private res = pickRes();
  private pages = new Map<string, HTMLImageElement>(); // khoá = số trang (Clip.atlas)
  private frames: Record<string, FrameData> = {};
  private clips = new Map<string, Clip>();
  private heroes: Actor[] = [];
  private foes: Actor[] = [];
  private particles: Particle[] = [];
  private shots: Shot[] = [];
  private fx: OneShot[] = [];
  private events: { t: number; fn: () => void }[] = [];
  private mazes: { cv: HTMLCanvasElement; speed: number; alpha: number; bright: boolean }[] = [];
  private mask = document.createElement('canvas');
  private vignette: HTMLCanvasElement | null = null;
  private floorTiles: string[] = [];
  private scroll = 0;
  private flash = 0;
  private shakeT = -9999;
  private rings: { x: number; y: number; t0: number; rgb: string; max: number }[] = [];
  private orbBlast = -1;
  private onResize = () => this.resize();
  private ro: ResizeObserver | null = null;
  private mo: MutationObserver | null = null;
  private rnd = mulberry32(7);

  constructor(
    private canvas: HTMLCanvasElement,
    private reduced: boolean,
  ) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
  }

  /** Tải tờ ảnh + chuẩn bị cảnh. Thiếu tệp nào (mất mạng) thì bỏ qua hình đó; tên game và nút vẫn dùng được. */
  async load(): Promise<void> {
    let slots: Slot[] = [];
    try {
      const cast = (await (await fetch(splashCastJson(this.res))).json()) as Cast;
      this.frames = cast.frames;
      slots = cast.slots;
      await Promise.all(
        cast.images.map(async (name, page) => {
          try {
            const img = new Image();
            img.src = `assets/splash/${name}`;
            await img.decode();
            this.pages.set(String(page), img);
          } catch (e) {
            console.warn('Splash: thiếu trang ảnh', name, e);
          }
        }),
      );
      for (const c of cast.clips) this.clips.set(c.key, { ...c, atlas: String(cast.frames[c.frames[0]].page) });
    } catch (e) {
      console.warn('Splash: không tải được ảnh, chỉ vẽ nền', e);
    }
    const tile = this.frames.floor_0;
    this.floorTiles = tile && this.pages.has(String(tile.page)) ? ['floor_0', 'floor_1', 'floor_2', 'floor_3'] : [];
    const mk = (id: string): Actor[] => {
      const slot = slots.find((s) => s.id === id);
      const a = slot && new Actor(slot, this.clips);
      return a?.idle && this.pages.has(a.idle.atlas) ? [a] : [];
    };
    this.heroes = HEROES.flatMap(mk);
    this.foes = BOSSES.flatMap(mk);
    this.resize();
    this.ro = new ResizeObserver(this.onResize);
    this.ro.observe(this.canvas);
    // Nút "Cài app" có thể hiện muộn → tính lại việc dời khung.
    const actions = this.canvas.parentElement?.querySelector('.splash-actions');
    if (actions) {
      this.mo = new MutationObserver(this.onResize);
      this.mo.observe(actions, { childList: true });
    }
  }

  private resize() {
    const r = this.canvas.getBoundingClientRect();
    const cssW = Math.max(1, r.width);
    const cssH = Math.max(1, r.height);
    // Giới hạn số điểm ảnh để đủ 60 fps trên máy tính bảng.
    this.dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (cssW * cssH)));
    this.W = Math.round(cssW * this.dpr);
    this.H = Math.round(cssH * this.dpr);
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.mask.width = Math.ceil(this.W / 2);
    this.mask.height = Math.ceil(this.H / 2);
    this.s = Math.min(this.W / VW, this.H / VH);
    this.ox = (this.W - VW * this.s) / 2;
    // Hàng nút có từ 2 nút (Thoát / Cài app): dời cả khung lên 56 đơn vị để nút không che chân.
    const buttons = this.canvas.parentElement?.querySelectorAll('.splash-actions button').length ?? 0;
    this.oy = (this.H - VH * this.s) / 2 - (buttons > 1 ? 56 * this.s : 0);
    this.mazes = [
      { cv: buildMaze(70 * this.s, this.H, 11, `rgba(${CYAN},0.55)`, Math.max(1.5, 2 * this.s)), speed: 0.35, alpha: 0.5, bright: false },
      { cv: buildMaze(120 * this.s, this.H, 5, `rgba(${CYAN},0.9)`, Math.max(2, 3.5 * this.s)), speed: 1, alpha: 1, bright: true },
    ];
    // Viền tối (vignette) vẽ sẵn.
    const v = document.createElement('canvas');
    v.width = this.W;
    v.height = this.H;
    const g = v.getContext('2d')!;
    const grad = g.createRadialGradient(this.W / 2, this.H * 0.55, Math.min(this.W, this.H) * 0.25, this.W / 2, this.H * 0.55, Math.max(this.W, this.H) * 0.75);
    grad.addColorStop(0, 'rgba(8,7,20,0)');
    grad.addColorStop(1, 'rgba(8,7,20,0.85)');
    g.fillStyle = grad;
    g.fillRect(0, 0, this.W, this.H);
    this.vignette = v;
    if (!this.running) this.draw(this.elapsed);
  }

  start() {
    if (this.reduced) {
      // Giảm chuyển động: một khung tĩnh đã dựng xong (nhân vật đứng yên, không vòng lặp).
      this.elapsed = 6000;
      this.settle();
      this.draw(this.elapsed);
      return;
    }
    this.running = true;
    this.t0 = performance.now() - this.elapsed;
    this.last = performance.now();
    this.schedule();
    this.raf = requestAnimationFrame(this.tick);
  }

  pause() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  resume() {
    if (this.reduced || this.running) return;
    this.running = true;
    this.t0 = performance.now() - this.elapsed;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  destroy() {
    this.pause();
    this.ro?.disconnect();
    this.mo?.disconnect();
  }

  // ---------- kịch bản ----------
  private at(t: number, fn: () => void) {
    this.events.push({ t, fn });
  }

  private spark(x: number, y: number, n: number, rgb: string, speed = 260, grav = 500) {
    for (let i = 0; i < n; i++) {
      const a = this.rnd() * Math.PI * 2;
      const sp = speed * (0.3 + this.rnd());
      this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - speed * 0.3, life: 0, max: 0.4 + this.rnd() * 0.5, size: 2 + this.rnd() * 3, rgb, grav, streak: true });
    }
  }

  private ring(x: number, y: number, rgb: string, max = 160) {
    this.rings.push({ x, y, t0: this.elapsed, rgb, max });
  }

  private fire(c: string, from: Actor, to: Actor, hitFx: string, rgb: string, hurt: boolean, speed = 1500) {
    const clip = this.clips.get(c);
    if (!clip || !this.pages.has(clip.atlas)) return;
    const x = from.x + 70;
    const toX = to.x - 60 * (to.scale / 2);
    this.shots.push({
      x, y: from.y, vx: speed, clip, t0: this.elapsed, toX,
      onHit: () => {
        const hc = this.clips.get(hitFx);
        if (hc && this.pages.has(hc.atlas)) this.fx.push({ x: toX, y: to.y - 100 * (to.scale / 2.4), clip: hc, t0: this.elapsed, scale: 2.2, flip: false });
        this.spark(toX, to.y - 100 * (to.scale / 2.4), 14, rgb);
        if (hurt) to.play('hurt', this.elapsed);
        to.shake = 0.25;
      },
    });
  }

  /** Dựng cảnh tĩnh cho chế độ giảm chuyển động: mỗi nhân vật một khung theo slot.still. */
  private settle() {
    for (const a of [...this.heroes, ...this.foes]) {
      a.x = a.slot.x;
      const [name, i] = a.slot.still;
      const c = this.clips.get(`${a.prefix}.${name}.side`);
      if (c) a.clip = { ...c, frames: [c.frames[Math.min(i, c.frames.length - 1)]], loop: true };
    }
  }

  private schedule() {
    this.events = [];
    this.moves = [];
    const by = new Map([...this.heroes, ...this.foes].map((a) => [a.prefix, a]));
    const [guard, rang, mage, assa, alch, summ] = HEROES.map((id) => by.get(id));
    const [dragon, mech] = BOSSES.map((id) => by.get(id));
    const come = (a: Actor, from: number, start: number, dur: number, run: string) => {
      a.x = from;
      this.moves.push({ a, from, to: a.slot.x, start, dur });
      this.at(start, () => a.play(run, this.elapsed));
      this.at(start + dur, () => {
        a.x = a.slot.x;
        a.play('idle', this.elapsed);
      });
    };
    // Phe trái: bạn đứng gần quả cầu chạy trước. Phe phải: Rồng trước, rồi bốn boss còn lại.
    [...this.heroes].sort((a, b) => b.slot.x - a.slot.x).forEach((h, i) => come(h, h.slot.x - 760, 900 + i * 150, 1600, 'run'));
    this.foes.forEach((f) => {
      const i = BOSSES.indexOf(f.prefix);
      come(f, f.slot.x + 700, i ? 1300 + i * 150 : 1200, i ? 1700 : 2100, 'move');
    });
    // Quầng sáng bùng lên lúc tên game hiện.
    this.at(700, () => {
      this.orbBlast = this.elapsed;
      this.flash = 1;
      this.ring(VW / 2, 400, CYAN, 520);
      this.spark(VW / 2, 400, 46, CYAN, 520, 120);
    });
    // Vòng 6,6 s, mỗi lúc chỉ một bạn ra đòn; Rồng đáp một lần cuối vòng, Hộ vệ giơ khiên.
    const act = (t: number, a: Actor | undefined, clip: string) => a && this.at(t, () => a.play(clip, this.elapsed));
    const cycle = (t: number) => {
      act(t, rang, 'attack');
      if (rang && mech) this.at(t + 250, () => this.fire('fx_ranged.arrow_pierce.side', rang, mech, 'fx_ranged.hit_ranger.side', GOLD, true, 1900));
      act(t + 850, summ, 'attack');
      if (summ) this.at(t + 1050, () => this.ring(summ.x + 95, summ.y - 190, AMBER, 190));
      act(t + 1700, mage, 'attack');
      if (mage && dragon) this.at(t + 1950, () => this.fire('fx_magic.fire_bolt.side', mage, dragon, 'fx_magic.fire_burst.side', ORANGE, false, 1300));
      act(t + 2550, assa, 'attack');
      if (assa) this.at(t + 2950, () => this.hit(assa, VIOLET));
      act(t + 3400, alch, 'attack');
      if (alch) this.at(t + 3650, () => this.spark(alch.x + 110, alch.y - 170, 12, LIME, 260));
      act(t + 4250, guard, 'attack');
      if (guard) this.at(t + 4400, () => this.hit(guard, CYAN));
      act(t + 5300, dragon, 'attack');
      if (dragon)
        this.at(t + 5550, () => {
          this.ring(dragon.x - 190, dragon.y, ORANGE, 260);
          this.spark(dragon.x - 190, dragon.y - 10, 22, ORANGE, 380);
          this.shakeT = this.elapsed;
          guard?.play('block', this.elapsed);
        });
      this.at(t + 6600, () => cycle(t + 6600));
    };
    cycle(3700);
  }

  private hit(a: Actor, rgb: string) {
    this.ring(a.x + 80, a.y, rgb, 130);
    this.spark(a.x + 90, a.y - 90, 12, rgb, 300);
  }
  private moves: { a: Actor; from: number; to: number; start: number; dur: number }[] = [];

  // ---------- vòng lặp ----------
  private tick = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.elapsed = now - this.t0;
    this.update(dt);
    this.draw(this.elapsed);
    this.raf = requestAnimationFrame(this.tick);
  };

  private update(dt: number) {
    const t = this.elapsed;
    for (const m of this.moves) {
      if (t >= m.start && t < m.start + m.dur) m.a.x = m.from + (m.to - m.from) * easeOut((t - m.start) / m.dur);
    }
    for (let i = this.events.length - 1; i >= 0; i--) {
      if (this.events[i].t <= t) {
        const e = this.events[i];
        this.events.splice(i, 1);
        e.fn();
      }
    }
    this.flash = Math.max(0, this.flash - dt * 3.4);
    // Tốc độ cuộn nền: nhanh lúc anh hùng chạy vào, rồi chậm dần.
    this.scroll += (14 + 520 * (1 - smooth((t - 900) / 2400)) * smooth((t - 300) / 600)) * dt;
    for (const a of [...this.heroes, ...this.foes]) if (a) a.shake = Math.max(0, a.shake - dt);
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.x += s.vx * dt;
      if (s.x >= s.toX) {
        s.onHit();
        this.shots.splice(i, 1);
      } else if (this.rnd() < 0.7) this.particles.push({ x: s.x - 20, y: s.y - 52 * 2.4 + (this.rnd() - 0.5) * 16, vx: -60, vy: (this.rnd() - 0.5) * 40, life: 0, max: 0.3, size: 2.5, rgb: s.clip.key.includes('fire') ? ORANGE : GOLD, grav: 0, streak: false });
    }
    this.fx = this.fx.filter((f) => (t - f.t0) / 1000 * f.clip.fps < f.clip.frames.length);
    this.rings = this.rings.filter((r) => t - r.t0 < 700);
    // Đom đóm ánh sáng bay lên quanh cảnh.
    if (this.particles.length < 140 && this.rnd() < 0.5)
      this.particles.push({ x: this.rnd() * VW, y: 300 + this.rnd() * 420, vx: (this.rnd() - 0.5) * 20, vy: -20 - this.rnd() * 40, life: 0, max: 3 + this.rnd() * 3, size: 1.5 + this.rnd() * 2.5, rgb: this.rnd() < 0.7 ? CYAN : GOLD, grav: 0, streak: false });
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.max) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  // ---------- vẽ ----------
  private sprite(clip: Clip, idx: number, x: number, y: number, k: number, flip: boolean, alpha = 1) {
    const img = this.pages.get(clip.atlas);
    const fd = this.frames[clip.frames[Math.min(idx, clip.frames.length - 1)]];
    if (!img || !fd) return;
    const r = fd.res;
    const kk = (k * this.s) / r; // px tờ ảnh → màn hình
    const g = this.ctx;
    const f = fd.frame;
    const dx = (fd.spriteSourceSize.x - 64 * r) * kk;
    const dy = (fd.spriteSourceSize.y - 112 * r) * kk;
    const w = f.w * kk;
    const h = f.h * kk;
    const sx = this.ox + x * this.s;
    const sy = this.oy + y * this.s;
    g.globalAlpha = alpha;
    if (flip) {
      g.save();
      g.translate(sx, sy);
      g.scale(-1, 1);
      g.drawImage(img, f.x, f.y, f.w, f.h, dx, dy, w, h);
      g.restore();
    } else g.drawImage(img, f.x, f.y, f.w, f.h, sx + dx, sy + dy, w, h);
    g.globalAlpha = 1;
  }

  private drawActor(a: Actor, now: number) {
    const c = a.clip;
    if (!c || a.x < -200 || a.x > VW + 300) return;
    const sh = a.shake > 0 ? Math.sin(now / 18) * 5 * (a.shake / 0.25) : 0;
    // bóng dưới chân
    const g = this.ctx;
    const gx = this.ox + a.x * this.s;
    const gy = this.oy + a.y * this.s;
    g.fillStyle = 'rgba(0,0,0,0.38)';
    g.beginPath();
    g.ellipse(gx, gy + 4 * this.s, 52 * a.scale * this.s * 0.6, 12 * a.scale * this.s * 0.5, 0, 0, Math.PI * 2);
    g.fill();
    this.sprite(c, a.frameIndex(now), a.x + sh, a.y, a.scale, a.flip, a.alpha);
  }

  private drawLayerMaze(g: CanvasRenderingContext2D, cv: HTMLCanvasElement, offset: number, scale: number, y: number) {
    const w = cv.width * scale;
    let x = -(((offset % w) + w) % w);
    for (; x < this.W / (scale === 1 ? 1 : 2) + w; x += w) g.drawImage(cv, x, y, w, cv.height * scale);
  }

  private draw(t: number) {
    const g = this.ctx;
    const W = this.W;
    const H = this.H;
    const s = this.s;
    const intro = smooth(t / 700);
    const shk = Math.max(0, 1 - (t - this.shakeT) / 350) * 7 * s;
    g.save();
    const shx = shk > 0 ? Math.sin(t / 22) * shk : 0;
    const shy = shk > 0 ? Math.cos(t / 17) * shk * 0.6 : 0;
    g.translate(shx, shy);
    // nền
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0b0a19');
    bg.addColorStop(0.55, '#171640');
    bg.addColorStop(1, '#0d0c24');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const orbX = this.ox + (VW / 2) * s;
    const orbBob = this.reduced ? 0 : Math.sin(t / 700) * 10;
    const orbY = this.oy + (395 + orbBob) * s;
    const pulse = this.reduced ? 1 : 1 + Math.sin(t / 380) * 0.08;
    const orbGrow = this.reduced ? 1 : smooth((t - 150) / 650);
    const blast = this.orbBlast >= 0 ? clamp01(1 - (t - this.orbBlast) / 900) : 0;

    // mê cung xa + gần; lớp gần chỉ sáng quanh quả cầu (mặt nạ nửa độ phân giải)
    const maze0 = this.mazes[0];
    const maze1 = this.mazes[1];
    if (maze0 && maze1) {
      g.globalAlpha = 0.45 * intro;
      this.drawLayerMaze(g, maze0.cv, this.scroll * maze0.speed * s * 0.5, 1, 0);
      g.globalAlpha = 0.16 * intro;
      this.drawLayerMaze(g, maze1.cv, this.scroll * s * 0.9, 1, 0);
      const m = this.mask.getContext('2d')!;
      m.globalCompositeOperation = 'source-over';
      m.clearRect(0, 0, this.mask.width, this.mask.height);
      m.save();
      m.scale(0.5, 0.5);
      this.drawLayerMaze(m, maze1.cv, this.scroll * s * 0.9, 1, 0);
      m.restore();
      m.globalCompositeOperation = 'destination-in';
      const rad = (430 * pulse * orbGrow + blast * 600) * s * 0.5;
      const rg = m.createRadialGradient(orbX / 2, orbY / 2, 0, orbX / 2, orbY / 2, Math.max(1, rad));
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(0.55, 'rgba(255,255,255,0.55)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      m.fillStyle = rg;
      m.fillRect(0, 0, this.mask.width, this.mask.height);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = intro;
      g.drawImage(this.mask, 0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    }

    // hai chùm sáng quét chéo từ trên xuống
    if (intro > 0) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const sway = this.reduced ? 0.12 : Math.sin(t / 2600 + i * 2.4) * 0.22;
        const bx = this.ox + (i === 0 ? 300 : 980) * s;
        g.save();
        g.translate(bx, -20 * s);
        g.rotate((i === 0 ? -0.18 : 0.18) + sway);
        const bgd = g.createLinearGradient(0, 0, 0, H * 1.1);
        bgd.addColorStop(0, `rgba(${i ? ORANGE : CYAN},0.20)`);
        bgd.addColorStop(1, `rgba(${i ? ORANGE : CYAN},0)`);
        g.fillStyle = bgd;
        g.beginPath();
        g.moveTo(-26 * s, 0);
        g.lineTo(26 * s, 0);
        g.lineTo(190 * s, H * 1.1);
        g.lineTo(-190 * s, H * 1.1);
        g.fill();
        g.restore();
      }
      g.globalCompositeOperation = 'source-over';
    }

    // sàn: ô nền của Lâu Đài Bánh Răng, cuộn theo tốc độ chạy
    this.drawFloor(t);

    // tia sáng quanh quả cầu
    if (orbGrow > 0) {
      g.globalCompositeOperation = 'lighter';
      const rays = 14;
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + (this.reduced ? 0 : t / 5000);
        const len = (260 + (i % 3) * 70 + blast * 400) * s * orbGrow;
        const gr = g.createLinearGradient(orbX, orbY, orbX + Math.cos(a) * len, orbY + Math.sin(a) * len);
        gr.addColorStop(0, `rgba(${i % 2 ? GOLD : CYAN},0.28)`);
        gr.addColorStop(1, `rgba(${i % 2 ? GOLD : CYAN},0)`);
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(orbX, orbY);
        g.arc(orbX, orbY, len, a - 0.035, a + 0.035);
        g.fill();
      }
      const glow = g.createRadialGradient(orbX, orbY, 0, orbX, orbY, 170 * s * pulse * orbGrow);
      glow.addColorStop(0, 'rgba(255,255,255,0.95)');
      glow.addColorStop(0.25, `rgba(${CYAN},0.65)`);
      glow.addColorStop(1, `rgba(${CYAN},0)`);
      g.fillStyle = glow;
      g.fillRect(orbX - 200 * s, orbY - 200 * s, 400 * s, 400 * s);
      g.globalCompositeOperation = 'source-over';
    }

    // viền tối nằm SAU nhân vật (hai bạn ngoài rìa không bị chìm); vẽ bù độ rung để không hở mép
    if (this.vignette) g.drawImage(this.vignette, -shx, -shy);
    // vầng sáng sau lưng hai phe (tách bóng dáng khỏi nền tối)
    g.globalCompositeOperation = 'lighter';
    for (const [cx, rgb, alpha] of [[305, '70,130,255', 0.42], [1005, '255,96,40', 0.36]] as const) {
      const px = this.ox + cx * s;
      const py = this.oy + 470 * s;
      const rad = 330 * s;
      const gl = g.createRadialGradient(px, py, 0, px, py, rad);
      gl.addColorStop(0, `rgba(${rgb},${alpha * intro})`);
      gl.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gl;
      g.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
    g.globalCompositeOperation = 'source-over';

    // nhân vật theo chiều sâu (y)
    const actors = [...this.heroes, ...this.foes].filter((a): a is Actor => !!a && !!a.clip).sort((a, b) => a.y - b.y);
    for (const a of actors) this.drawActor(a, t);
    // quả cầu ánh sáng (sprite hiệu ứng của game) ở giữa
    const orbClip = this.clips.get('fx_magic.light_orb_big.side');
    if (orbClip && this.pages.has(orbClip.atlas) && orbGrow > 0) {
      const idx = Math.floor((t / 1000) * orbClip.fps) % orbClip.frames.length;
      g.globalCompositeOperation = 'lighter';
      this.sprite(orbClip, idx, VW / 2, 395 + orbBob + 52 * 2.6, 2.6 * pulse * orbGrow, false, 0.95);
      g.globalCompositeOperation = 'source-over';
    }
    // đạn + hiệu ứng
    g.globalCompositeOperation = 'lighter';
    for (const sh of this.shots) this.sprite(sh.clip, Math.floor((t - sh.t0) / 1000 * sh.clip.fps) % sh.clip.frames.length, sh.x, sh.y, 2.4, false);
    for (const f of this.fx) this.sprite(f.clip, Math.floor(((t - f.t0) / 1000) * f.clip.fps), f.x, f.y + 52 * f.scale, f.scale, f.flip);
    g.globalCompositeOperation = 'source-over';

    // vòng sóng xung kích
    g.globalCompositeOperation = 'lighter';
    for (const r of this.rings) {
      const p = clamp01((t - r.t0) / 700);
      g.strokeStyle = `rgba(${r.rgb},${0.8 * (1 - p)})`;
      g.lineWidth = Math.max(1, (10 * (1 - p) + 2) * s);
      g.beginPath();
      g.ellipse(this.ox + r.x * s, this.oy + r.y * s, r.max * easeOut(p) * s, r.max * 0.28 * easeOut(p) * s, 0, 0, Math.PI * 2);
      g.stroke();
    }
    // hạt
    for (const p of this.particles) {
      const a = 1 - p.life / p.max;
      g.fillStyle = `rgba(${p.rgb},${a * (p.streak ? 0.95 : 0.7)})`;
      const px = this.ox + p.x * s;
      const py = this.oy + p.y * s;
      if (p.streak) {
        g.strokeStyle = g.fillStyle;
        g.lineWidth = Math.max(1, p.size * s * 0.7);
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px - p.vx * 0.04 * s, py - p.vy * 0.04 * s);
        g.stroke();
      } else {
        g.beginPath();
        g.arc(px, py, p.size * s, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalCompositeOperation = 'source-over';

    g.restore();
    // chớp sáng + rung nhẹ lúc boss đập
    if (this.flash > 0) {
      g.fillStyle = `rgba(255,255,255,${this.flash * 0.5})`;
      g.fillRect(0, 0, W, H);
    }
    // mờ dần từ đen lúc mở màn
    if (t < 600) {
      g.fillStyle = `rgba(8,7,20,${1 - t / 600})`;
      g.fillRect(0, 0, W, H);
    }
  }

  private drawFloor(t: number) {
    const g = this.ctx;
    const s = this.s;
    const img = this.pages.get(String(this.frames.floor_0?.page));
    const top = this.oy + (GROUND - 18) * s;
    const grad = g.createLinearGradient(0, top, 0, this.H);
    grad.addColorStop(0, 'rgba(23,22,64,0)');
    grad.addColorStop(0.2, 'rgba(15,14,40,0.45)');
    grad.addColorStop(0.6, 'rgba(10,9,28,0.8)');
    grad.addColorStop(1, 'rgba(8,7,20,1)');
    if (img && this.floorTiles.length) {
      const tile = 64 * s * 1.25;
      const rows = Math.ceil((this.H - top) / tile) + 1;
      const off = ((this.scroll * s * 1.4) % (tile * 4) + tile * 4) % (tile * 4);
      g.globalAlpha = 0.85 * smooth(t / 800);
      for (let rI = 0; rI < rows; rI++)
        for (let c = -1; c * tile - off < this.W + tile * 4; c++) {
          const idx = (((c + Math.floor(off / tile)) % 4) + 4 + rI * 3) % this.floorTiles.length;
          const f = this.frames[this.floorTiles[idx]].frame;
          const x = c * tile - (off % tile) + (rI % 2 ? 0 : 0) - 0;
          g.drawImage(img, f.x, f.y, f.w, f.h, x - 0, top + rI * tile, tile + 1, tile + 1);
        }
      g.globalAlpha = 1;
    }
    g.fillStyle = grad;
    g.fillRect(0, top, this.W, this.H - top);
    // linh kiện ánh sáng chạy dọc mép sàn
    g.globalCompositeOperation = 'lighter';
    const edge = g.createLinearGradient(0, 0, this.W, 0);
    edge.addColorStop(0, `rgba(${CYAN},0)`);
    edge.addColorStop(0.5, `rgba(${CYAN},0.55)`);
    edge.addColorStop(1, `rgba(${CYAN},0)`);
    g.fillStyle = edge;
    g.fillRect(0, top - 1, this.W, Math.max(2, 3 * s));
    g.globalCompositeOperation = 'source-over';
  }
}
