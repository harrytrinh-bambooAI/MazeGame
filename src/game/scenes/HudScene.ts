// HUD trong trận (Phaser, camera không cuộn): máu/mana/EXP, cấp, vàng, chìa, mục tiêu, gợi ý tương tác,
// ô kỹ năng, nút cảm ứng, và bảng hiệu năng (F3).
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { expToNext } from '@/domain/character/progression';
import { Tile } from '@/sim/grid';
import { frameSource } from '../assets/AssetLoader';
import { COLORS, FONT, FONT_TITLE, RES, VIEW_H, VIEW_W } from '../config';
import type { MazeScene } from './MazeScene';

interface HudData {
  app: App;
  maze: MazeScene;
}

const PROMPT: Record<string, string> = {
  chest: 'Nhấn E để mở rương',
  door: 'Nhấn E để mở cửa',
  exit: 'Nhấn E để rời mê cung',
};

export class HudScene extends Phaser.Scene {
  private app!: App;
  private maze!: MazeScene;
  private bars!: Phaser.GameObjects.Graphics;
  private hpText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private goldText!: Phaser.GameObjects.Text;
  private keyText!: Phaser.GameObjects.Text;
  private objective!: Phaser.GameObjects.Text;
  private prompt!: Phaser.GameObjects.Text;
  private perfText!: Phaser.GameObjects.Text;
  private skillK!: Phaser.GameObjects.Container;
  private skillJ!: Phaser.GameObjects.Container;
  private cdGfx!: Phaser.GameObjects.Graphics;
  private hurtVignette!: Phaser.GameObjects.Rectangle;
  private showPerf = false;
  private clockY = 112;
  /** Gợi ý tìm đường: 0 tắt · 1 nhắc mục tiêu · 2 đánh dấu bản đồ · 3 mũi tên chỉ hướng (Input 18.3). */
  private hintLevel = 1;
  private objPanel!: Phaser.GameObjects.Rectangle;
  private hintText!: Phaser.GameObjects.Text;
  private hintGfx!: Phaser.GameObjects.Graphics;
  private mini?: {
    tex: Phaser.Textures.CanvasTexture;
    img: Phaser.GameObjects.Image;
    bg: Phaser.GameObjects.Rectangle;
    data: ImageData;
    scale: number;
    version: number;
    dot: Phaser.GameObjects.Arc;
  };
  private clockIcon!: Phaser.GameObjects.Graphics;
  private bossBar?: { g: Phaser.GameObjects.Graphics; name: Phaser.GameObjects.Text };
  private clockText!: Phaser.GameObjects.Text;

  constructor() {
    super('Hud');
  }

  init(data: HudData) {
    this.app = data.app;
    this.maze = data.maze;
  }

  private text(x: number, y: number, size: number, color = '#FFFFFF', title = false) {
    return this.add
      .text(x, y, '', {
        fontFamily: title ? FONT_TITLE : FONT,
        fontSize: `${size}px`,
        fontStyle: title ? '800' : '700',
        color,
        stroke: '#14122B',
        strokeThickness: 4,
      })
      .setResolution(RES);
  }

  private icon(x: number, y: number, frame: string, size = 28) {
    const src = frameSource(this, 'icons_core', frame);
    const img = src ? this.add.image(x, y, src.key, src.frame) : this.add.image(x, y, 'ph_dot');
    return img.setDisplaySize(size, size);
  }

  create() {
    const cam = this.cameras.main;
    cam.setZoom(RES).centerOn(VIEW_W / 2, VIEW_H / 2);

    this.hurtVignette = this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, COLORS.danger, 0).setStrokeStyle(24, COLORS.danger, 0.0);

    // Khung trái trên: chân dung cấp + thanh.
    this.add.rectangle(20, 18, 360, 128, 0x14122b, 0.72).setOrigin(0).setStrokeStyle(2, COLORS.cyan, 0.6);
    this.add.circle(66, 66, 34, 0x1c2045).setStrokeStyle(4, 0x2f6bff);
    this.levelText = this.text(66, 66, 28, '#FFFFFF', true).setOrigin(0.5);
    this.add.text(66, 98, 'CẤP', { fontFamily: FONT, fontSize: '11px', fontStyle: '800', color: '#9EA3D6' }).setOrigin(0.5).setResolution(RES);
    this.bars = this.add.graphics();
    this.hpText = this.text(118, 30, 15);
    this.icon(132, 124, 'coin', 24);
    this.goldText = this.text(150, 112, 19, '#FFD23F');
    this.icon(262, 124, 'key_leaf', 24);
    this.keyText = this.text(280, 112, 19, '#9BFF3C');

    // Mục tiêu (phải trên).
    this.objPanel = this.add.rectangle(VIEW_W - 20, 18, 380, 74, 0x14122b, 0.72).setOrigin(1, 0).setStrokeStyle(2, COLORS.orange, 0.6);
    this.icon(VIEW_W - 376, 42, 'quest_marker', 24);
    this.text(VIEW_W - 358, 28, 15, '#FF7A1A').setText('MỤC TIÊU  ·  G: gợi ý');
    this.objective = this.text(VIEW_W - 380, 52, 15).setWordWrapWidth(360).setLineSpacing(4);
    this.hintText = this.text(VIEW_W / 2, VIEW_H - 160, 17, '#FFD23F').setOrigin(0.5).setWordWrapWidth(640).setAlign('center');
    this.hintGfx = this.add.graphics();
    this.input.keyboard!.on('keydown-G', () => {
      this.hintLevel = (this.hintLevel + 1) % 4;
      if (this.hintLevel >= 2) this.app.telemetry.count('hints');
      const msg = ['Đã tắt gợi ý.', 'Gợi ý 1: nhắc mục tiêu.', 'Gợi ý 2: đánh dấu nơi cần tới trên bản đồ nhỏ.', 'Gợi ý 3: mũi tên chỉ hướng đi.'][this.hintLevel]!;
      this.app.toast(msg, 'info');
    });

    // Đồng hồ ngày/đêm + bản đồ nhỏ (dưới khung mục tiêu).
    this.clockIcon = this.add.graphics();
    this.clockText = this.text(VIEW_W - 300, 102, 15, '#C9C6E0');
    this.buildMinimap();
    if (this.maze.world.boss) {
      this.bossBar = {
        g: this.add.graphics().setVisible(false),
        name: this.text(VIEW_W / 2, 30, 18, '#FFFFFF', true).setOrigin(0.5).setVisible(false),
      };
    }

    this.prompt = this.text(VIEW_W / 2, VIEW_H - 120, 22, '#FFFFFF').setOrigin(0.5).setVisible(false);

    // Ô kỹ năng: J (đánh thường), K (mở ở cấp 3).
    this.skillJ = this.skillSlot(VIEW_W - 170, VIEW_H - 70, 'J', 'Chém', true);
    this.skillK = this.skillSlot(VIEW_W - 80, VIEW_H - 70, 'K', 'Cấp 3', false);
    this.cdGfx = this.add.graphics();

    this.perfText = this.add
      .text(12, VIEW_H - 12, '', { fontFamily: 'monospace', fontSize: '13px', color: '#9BFF3C', backgroundColor: '#000000AA' })
      .setOrigin(0, 1)
      .setResolution(RES)
      .setVisible(false);
    this.input.keyboard!.on('keydown-F3', () => {
      this.showPerf = !this.showPerf;
      this.perfText.setVisible(this.showPerf);
    });

    this.maze.events.on('heroHurt', this.onHurt, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.maze.events.off('heroHurt', this.onHurt, this));
    if (this.sys.game.device.input.touch) this.maze.input2.attachTouch(this);
  }

  private buildMinimap() {
    const w = this.maze.world;
    if (!w) return;
    const { w: gw, h: gh } = w.grid;
    const scale = Math.max(2, Math.min(6, Math.floor(180 / Math.max(gw, gh))));
    const key = `minimap:${w.level.id}:${Date.now()}`;
    const tex = this.textures.createCanvas(key, gw, gh)!;
    const x = VIEW_W - 20 - gw * scale;
    const y = 132;
    const bg = this.add.rectangle(x - 6, y - 6, gw * scale + 12, gh * scale + 12, 0x14122b, 0.72).setOrigin(0).setStrokeStyle(2, COLORS.cyan, 0.4);
    const img = this.add.image(x, y, key).setOrigin(0).setDisplaySize(gw * scale, gh * scale);
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    const dot = this.add.circle(0, 0, Math.max(3, scale), 0xffffff).setStrokeStyle(2, 0x14122b);
    this.mini = { tex, img, bg, data: tex.context.createImageData(gw, gh), scale, version: -1, dot };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => tex.destroy());
  }

  private updateMinimap() {
    const m = this.mini;
    const w = this.maze.world;
    if (!m || !w) return;
    const h = w.hero;
    m.dot.setPosition(m.img.x + (h.pos.x / 64) * m.scale, m.img.y + (h.pos.y / 64) * m.scale);
    const v = w.vision;
    if (v.version === m.version) return;
    m.version = v.version;
    const px = m.data.data;
    const special = new Map<number, number[]>();
    for (const s of w.safes) special.set(s.ty * w.grid.w + s.tx, [45, 226, 255]);
    for (const s of w.exits) special.set(s.ty * w.grid.w + s.tx, [155, 255, 60]);
    for (let i = 0; i < v.explored.length; i++) {
      const o = i * 4;
      if (!v.explored[i]) {
        px[o + 3] = 0;
        continue;
      }
      const t = w.grid.tiles[i]!;
      const c = special.get(i) ?? (t === Tile.Wall ? [70, 110, 80] : t === Tile.Door ? [255, 122, 26] : [22, 36, 26]);
      px[o] = c[0]!;
      px[o + 1] = c[1]!;
      px[o + 2] = c[2]!;
      px[o + 3] = v.visible[i] || t !== Tile.Floor ? 255 : 200;
    }
    m.tex.context.putImageData(m.data, 0, 0);
    m.tex.refresh();
  }

  private updateBossBar() {
    const b = this.maze.world.boss;
    const bar = this.bossBar;
    if (!b || !bar) return;
    const show = b.state !== 'dormant' && b.alive;
    bar.g.setVisible(show);
    bar.name.setVisible(show);
    if (!show) return;
    const w = 420;
    const x = VIEW_W / 2 - w / 2;
    const y = 48;
    const g = bar.g.clear();
    g.fillStyle(0x14122b, 0.85).fillRoundedRect(x - 6, y - 6, w + 12, 26, 8);
    g.fillStyle(0x3a1d5c).fillRoundedRect(x, y, w, 14, 5);
    g.fillStyle(b.exposed ? 0xffd23f : 0xc08bff).fillRoundedRect(x, y, w * (b.hp / b.maxHp), 14, 5);
    g.lineStyle(2, 0xffffff, 0.8).lineBetween(x + w * 0.5, y - 3, x + w * 0.5, y + 17); // mốc GĐ2
    const label = b.state === 'phase_change' ? 'BIẾN HÌNH!' : b.exposed ? 'LÕI LỘ — ĐÁNH NGAY!' : `Gấu Rêu · Giai đoạn ${b.phase}`;
    bar.name.setText(label).setColor(b.exposed ? '#FFD23F' : '#FFFFFF');
  }

  private updateHint() {
    const w = this.maze.world;
    const g = this.hintGfx.clear();
    const pendingQuest = w.quests.find((q) => q.step !== 'Hoàn thành!');
    this.hintText.setText(this.hintLevel >= 1 && pendingQuest && w.hero.state !== 'down' ? `Gợi ý: ${pendingQuest.hint}` : '').setVisible(this.hintLevel >= 1);
    if (this.hintLevel < 2) return;
    const goal = w.nextGoal();
    if (!goal) return;
    const m = this.mini;
    if (m) {
      const blink = Math.floor(this.time.now / 300) % 2 === 0;
      if (blink) g.lineStyle(2, COLORS.gold).strokeCircle(m.img.x + (goal.x / 64) * m.scale, m.img.y + (goal.y / 64) * m.scale, 6);
    }
    if (this.hintLevel < 3) return;
    // Mũi tên quanh nhân vật (giữa màn hình) chỉ hướng tới mục tiêu.
    const h = w.hero;
    const ang = Math.atan2(goal.y - h.pos.y, goal.x - h.pos.x);
    const cam = this.maze.cameras.main;
    const sx = (h.pos.x - cam.worldView.x) * (VIEW_W / cam.worldView.width);
    const sy = (h.pos.y - cam.worldView.y) * (VIEW_H / cam.worldView.height) - 30;
    const r = 70;
    const tx = sx + Math.cos(ang) * r;
    const ty = sy + Math.sin(ang) * r;
    g.fillStyle(COLORS.gold, 0.9).fillTriangle(
      tx + Math.cos(ang) * 14, ty + Math.sin(ang) * 14,
      tx + Math.cos(ang + 2.4) * 12, ty + Math.sin(ang + 2.4) * 12,
      tx + Math.cos(ang - 2.4) * 12, ty + Math.sin(ang - 2.4) * 12,
    );
  }

  private updateClock() {
    const w = this.maze.world;
    const g = this.clockIcon.clear();
    const cx = VIEW_W - 318;
    const cy = this.clockY;
    if (!w.hasDayNight) {
      this.clockText.setText('');
      return;
    }
    const c = w.clock;
    const night = c.phase === 'night' || c.phase === 'dusk';
    if (night) {
      g.fillStyle(0xc9d1ff).fillCircle(cx, cy, 9);
      g.fillStyle(0x14122b).fillCircle(cx + 5, cy - 3, 8);
    } else {
      const blink = c.nightSoon && Math.floor(this.time.now / 400) % 2 === 0;
      g.fillStyle(blink ? COLORS.orange : COLORS.gold).fillCircle(cx, cy, 8);
    }
    const s = Math.ceil(c.untilSwitchMs / 1000);
    const mmss = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    this.clockText.setText(night ? `Đêm · trời sáng sau ${mmss}` : c.nightSoon ? `Sắp tối · ${mmss}` : `Ngày · còn ${mmss}`);
  }

  private updateSkillSlots() {
    const h = this.maze.world.hero;
    const jLabel: Record<string, string> = { sword: 'Chém', hammer: 'Nện', bow: 'Bắn', gun: 'Bắn', wand: 'Cầu Sáng', scepter: 'Cầu Sáng' };
    (this.skillJ.list[2] as Phaser.GameObjects.Text).setText(jLabel[h.weapon] ?? 'Đánh');
    const sk = h.skills.K;
    const label = this.skillK.list[2] as Phaser.GameObjects.Text;
    const g = this.cdGfx.clear();
    if (!sk) {
      this.skillK.setAlpha(0.45);
      label.setText('Cấp 3');
      return;
    }
    const now = this.maze.world.time;
    const left = Math.max(0, (h.cooldownUntil.K ?? 0) - now);
    const noMana = h.mana < sk.manaCost;
    this.skillK.setAlpha(noMana ? 0.6 : 1);
    label.setText(left > 0 ? `${(left / 1000).toFixed(1)}s` : `${sk.name.split(' ·')[0]} · ${sk.manaCost}`);
    if (left > 0) {
      // Lớp phủ hồi chiêu quét theo chiều kim đồng hồ.
      const k = left / sk.cooldownMs;
      const cx = this.skillK.x;
      const cy = this.skillK.y;
      g.fillStyle(0x000000, 0.55).slice(cx, cy, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k).fillPath();
    }
  }

  private skillSlot(x: number, y: number, key: string, label: string, enabled: boolean) {
    const frame = frameSource(this, 'icons_core', 'skill_frame');
    const bg = frame ? this.add.image(0, 0, frame.key, frame.frame).setDisplaySize(64, 64) : this.add.circle(0, 0, 30, 0x1c2045);
    const k = this.text(0, -4, 24, '#FFFFFF', true).setText(key).setOrigin(0.5);
    const l = this.text(0, 40, 12, '#C9C6E0').setText(label).setOrigin(0.5);
    const c = this.add.container(x, y, [bg, k, l]);
    c.setAlpha(enabled ? 1 : 0.45);
    return c;
  }

  private onHurt() {
    this.tweens.killTweensOf(this.hurtVignette);
    this.hurtVignette.setStrokeStyle(24, COLORS.danger, 0.55);
    this.tweens.add({
      targets: this.hurtVignette,
      duration: 380,
      onUpdate: (tw) => this.hurtVignette.setStrokeStyle(24, COLORS.danger, 0.55 * (1 - tw.progress)),
      onComplete: () => this.hurtVignette.setStrokeStyle(24, COLORS.danger, 0),
    });
  }

  override update() {
    const w = this.maze.world;
    if (!w) return;
    const h = w.hero;
    const c = this.app.character;
    const level = c?.level ?? 1;
    this.levelText.setText(String(level));

    const g = this.bars.clear();
    const bar = (y: number, hgt: number, ratio: number, color: number) => {
      g.fillStyle(0x000000, 0.55).fillRoundedRect(118, y, 244, hgt, 4);
      g.fillStyle(color).fillRoundedRect(118, y, Math.max(0, 244 * Math.min(1, ratio)), hgt, 4);
    };
    bar(52, 16, h.hp / h.maxHp, h.hp / h.maxHp < 0.3 ? COLORS.danger : 0x3fe07f);
    bar(74, 10, h.mana / h.maxMana, COLORS.cyan);
    const need = c ? expToNext(this.app.content.progression, c.level) : 0;
    bar(92, 6, need ? (c?.exp ?? 0) / need : 1, COLORS.lime);
    this.hpText.setText(`${Math.ceil(h.hp)} / ${h.maxHp}`);
    this.goldText.setText((c?.gold ?? 0).toLocaleString('vi-VN'));
    this.keyText.setText(`× ${h.keys}`);
    this.updateSkillSlots();

    const lines = [`▸ ${w.mainObjective()}`];
    for (const q of w.quests) {
      const done = q.step === 'Hoàn thành!';
      const prog = q.templateId === 'treasure' && q.revealed ? q.step : `${q.goal} · ${Math.min(q.progress, q.target)}/${q.target}`;
      lines.push(`${done ? '✓' : '◇'} ${q.name}${done ? ' — xong' : `: ${prog}`}`);
    }
    this.objective.setText(lines.join('\n'));
    this.objPanel.setSize(380, 46 + this.objective.height);
    // Đồng hồ + bản đồ nhỏ luôn nằm dưới khung mục tiêu (khung dài ra khi có nhiều nhiệm vụ).
    const below = 18 + this.objPanel.height + 10;
    this.clockText.setY(below);
    this.clockY = below + 10;
    if (this.mini) {
      const my = below + (w.hasDayNight ? 30 : 4);
      this.mini.bg.setY(my - 6);
      this.mini.img.setY(my);
    }
    this.updateHint();

    this.updateMinimap();
    this.updateClock();
    this.updateBossBar();

    const near = h.state !== 'down' ? w.nearbyInteractable() : null;
    let prompt = near ? PROMPT[near.kind]! : '';
    if (near?.kind === 'door' && h.keys === 0) prompt = 'Cửa khóa — cần chìa khóa hình lá';
    this.prompt.setVisible(!!prompt).setText(prompt);

    if (this.showPerf) {
      const s = this.maze.perf.stats();
      this.perfText.setText(
        ` fps ${s.fps.toFixed(0)} · xử lý p95 ${s.workP95.toFixed(1)}ms · khung p95 ${s.p95.toFixed(1)}ms · p99 ${s.p99.toFixed(1)}ms · >50ms ${s.longFrames} · quái ${w.aliveEnemies} · đạn ${w.projectiles.length} · RES ${RES} `,
      );
    }
  }
}
