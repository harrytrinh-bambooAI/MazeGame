// Lớp hình riêng của Lâu Đài Nhật Nguyệt: cờ vàng kim ở chân tường đá trắng (US-M4CASTLE-01), đèn trăng cyan 2 ô ở đài
// trăng + chấm mắt mờ của quái ẩn ban đêm (US-M4CASTLE-08). Mặt cầu mờ khi có bé dưới cầu nằm ở mech/layers.ts (CASTLE-07).
// Logic thuần ở castleLights.ts; ở đây chỉ vẽ. Chỉ đọc sim.
import Phaser from 'phaser';
import { TILE } from '@/sim/grid';
import type { World } from '@/sim/world';
import { DEPTH } from '../config';
import { MechFrames } from './mech/frames';
import type { MechView } from './mech/registry';
import { CASTLE_VIEW, castleBanners, eyeDots, moonGlowAlpha, moonLamps, type Banner, type EyeDot, type MoonLamp } from './castleLights';

const GOLD = 0xe6b84a;
const GOLD_HI = 0xffd23f;

export interface CastleViewState {
  banners: number;
  moonLamps: number;
  moonGlow: number;
  night: boolean;
  eyes: { uid: number; tx: number; ty: number; alpha: number }[];
  /** Từ mech/layers.ts (CASTLE-07): alpha mặt cầu hiện tại, đang mờ không, số ô mặt cầu. */
  bridge?: Record<string, unknown>;
}

export class CastleView {
  private readonly banners: Banner[];
  private readonly lamps: MoonLamp[];
  private readonly moonG: Phaser.GameObjects.Graphics;
  private readonly eyeG: Phaser.GameObjects.Graphics;
  private eyes: EyeDot[] = [];
  private glow = 0;
  private lastKey = '';

  constructor(
    scene: Phaser.Scene,
    private readonly world: World,
    private readonly mechViews: readonly MechView[] = [],
  ) {
    const F = new MechFrames(scene, world);
    this.banners = castleBanners(world.level);
    const flagG = scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
    for (const b of this.banners) {
      // Cờ cắm sát chân tường (nửa trên ô), không chặn đường (chỉ là hình).
      const x = b.tx * TILE + TILE / 2;
      const y = b.ty * TILE + TILE * 0.3;
      if (F.img('deco_0', x, y, DEPTH.floorObjects + 1)) continue;
      flagG.fillStyle(GOLD, 1).fillRect(x - 2, y - 20, 4, 34);
      flagG.fillStyle(GOLD_HI, 1).fillTriangle(x + 2, y - 20, x + 2, y - 4, x + 20, y - 12);
    }
    this.lamps = moonLamps(world.safes);
    // Quầng trăng + chấm mắt vẽ TRÊN lớp tối (cộng màu) để đêm vẫn thấy; vùng báo đòn cam ở DEPTH.telegraphTop còn cao hơn.
    this.moonG = scene.add.graphics().setDepth(DEPTH.fog + 1).setBlendMode(Phaser.BlendModes.ADD);
    this.eyeG = scene.add.graphics().setDepth(DEPTH.fog + 2);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => [flagG, this.moonG, this.eyeG].forEach((o) => o.destroy()));
  }

  update() {
    const w = this.world;
    this.glow = moonGlowAlpha(w.clock.nightness);
    this.eyes = eyeDots(w.nightNow, w.heroes, w.enemies, (x, y) => w.vision.isVisible(x, y));
    const key = `${this.glow.toFixed(2)}|${this.eyes.map((e) => `${e.uid}:${Math.round(e.x)},${Math.round(e.y)}`).join(';')}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.drawMoon();
    this.drawEyes();
  }

  private drawMoon() {
    const g = this.moonG.clear();
    if (this.glow <= 0) return;
    for (const l of this.lamps) {
      // Quầng cyan 2 ô: vòng đồng tâm mờ dần ra mép + viền mảnh đúng bán kính.
      for (let i = 5; i >= 1; i--) g.fillStyle(CASTLE_VIEW.moonColor, this.glow / 5).fillCircle(l.x, l.y, (l.r * i) / 5);
      g.lineStyle(2, CASTLE_VIEW.moonColor, this.glow).strokeCircle(l.x, l.y, l.r);
    }
  }

  private drawEyes() {
    const g = this.eyeG.clear();
    for (const e of this.eyes) {
      // 2 chấm đỏ mờ, không chớp (an toàn ánh sáng nhấp nháy).
      g.fillStyle(CASTLE_VIEW.eyeColor, e.alpha).fillCircle(e.x - 6, e.y - 10, 3).fillCircle(e.x + 6, e.y - 10, 3);
    }
  }

  state(): CastleViewState {
    const bridge = this.mechViews.map((v) => v.state?.()).find((s) => s && 'deckAlpha' in s);
    return {
      banners: this.banners.length,
      moonLamps: this.lamps.length,
      moonGlow: Math.round(this.glow * 100) / 100,
      night: this.world.nightNow,
      eyes: this.eyes.map((e) => ({ uid: e.uid, tx: Math.floor(e.x / TILE), ty: Math.floor(e.y / TILE), alpha: e.alpha })),
      ...(bridge ? { bridge } : {}),
    };
  }
}
