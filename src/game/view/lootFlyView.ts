// #63: vẽ đồ bay + số cấp trong HudScene. Không `setInteractive`; tối đa 10 khung hình dùng lại.
import type Phaser from 'phaser';
import { FONT_TITLE, RES } from '../config';
import { frameSource } from '../assets/AssetLoader';
import { FLY, type LootFly } from './lootFly';

interface Pic { c: Phaser.GameObjects.Container; disc: Phaser.GameObjects.Arc; img: Phaser.GameObjects.Image; key: string }

const DEPTH_FLY = 55;

export class LootFlyView {
  private pics: (Pic | undefined)[] = [];
  private lv: { icon: Phaser.GameObjects.Image; text: Phaser.GameObjects.Text; key: string } | null = null;

  constructor(private scene: Phaser.Scene, private textRes: number = RES) {}

  private src(atlas: string, frame: string) {
    return frameSource(this.scene, atlas, frame) ?? { key: 'ph_dot', frame: undefined as unknown as string };
  }

  private pic(i: number): Pic {
    let p = this.pics[i];
    if (!p) {
      const disc = this.scene.add.circle(0, 0, 20, 0x14122b, 0.88);
      const img = this.scene.add.image(0, 0, 'ph_dot');
      p = this.pics[i] = { c: this.scene.add.container(0, 0, [disc, img]).setDepth(DEPTH_FLY), disc, img, key: '' };
    }
    return p;
  }

  /** `k` = đơn vị HUD cho 1 px CSS. */
  draw(model: LootFly, k: number) {
    for (let i = 0; i < FLY.max; i++) {
      const f = model.slots[i]!;
      if (!f.on || f.size <= 0) {
        this.pics[i]?.c.setVisible(false);
        continue;
      }
      const p = this.pic(i);
      const key = `${f.kind}:${f.icon}:${f.color}`;
      if (p.key !== key) {
        p.key = key;
        const s = f.kind === 'coin' ? this.src('icons_core', 'coin') : this.src('icons_items', f.icon);
        p.img.setTexture(s.key, s.frame);
        p.disc.setVisible(f.kind === 'item');
        if (f.kind === 'item') p.disc.setStrokeStyle(2.5 * k, f.color ? parseInt(f.color.slice(1), 16) : 0xffffff);
      }
      p.img.setDisplaySize(f.size * k, f.size * k);
      p.disc.setRadius((f.size / 32) * 20 * k);
      p.c.setPosition(f.x, f.y).setVisible(true);
    }
  }

  /** Số cấp + hình cấp, tâm tại (x, y); `size` = cỡ chữ px CSS. */
  drawLevel(n: number, look: { alpha: number; scale: number } | null, x: number, y: number, size: number, k: number) {
    if (!look) {
      this.lv?.icon.setVisible(false);
      this.lv?.text.setVisible(false);
      return;
    }
    if (!this.lv) {
      const icon = this.scene.add.image(0, 0, 'ph_dot').setDepth(DEPTH_FLY);
      const s = this.src('icons_core', 'exp');
      icon.setTexture(s.key, s.frame);
      const text = this.scene.add.text(0, 0, '', { fontFamily: FONT_TITLE, fontStyle: '800', color: '#FFD23F', stroke: '#14122B' }).setOrigin(0, 0.5).setResolution(this.textRes).setDepth(DEPTH_FLY);
      this.lv = { icon, text, key: '' };
    }
    const { icon, text } = this.lv;
    const key = `${n}:${size}:${k}`;
    if (this.lv.key !== key) {
      this.lv.key = key;
      text.setFontSize(size * k).setStroke('#14122B', 4.5 * k).setText(String(n));
    }
    const ico = size * 0.8 * k * look.scale; // hình cấp 48 ứng với số 60
    const gap = 8 * k * look.scale;
    const left = x - (ico + gap + text.width * look.scale) / 2;
    icon.setDisplaySize(ico, ico).setPosition(left + ico / 2, y).setAlpha(look.alpha).setVisible(true);
    text.setScale(look.scale).setPosition(left + ico + gap, y).setAlpha(look.alpha).setVisible(true);
  }
}
