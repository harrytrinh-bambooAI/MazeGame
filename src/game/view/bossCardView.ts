// #58: vẽ thẻ boss trong HudScene (không `setInteractive`, không dừng ván). Vẽ một lần, mỗi khung chỉ dời / mờ.
import type Phaser from 'phaser';
import { FONT_TITLE } from '../config';
import { frameSource } from '../assets/AssetLoader';
import { BOSS_CARD, cardAnim, type CardSpot } from './bossCard';

export interface CardBoss { atlas: string; frame: string; name: string; color: number }

export class BossCardView {
  private c: Phaser.GameObjects.Container;
  private age = 0;
  private x: number;

  /** `spot` theo px CSS; `k` = đơn vị HUD cho 1 px CSS. */
  constructor(scene: Phaser.Scene, boss: CardBoss, spot: CardSpot, k: number, textRes: number) {
    const u = k * spot.scale;
    const w = spot.w * u;
    const h = spot.h * u;
    const s = BOSS_CARD.slant * u;
    const shape = [{ x: s, y: 0 }, { x: w, y: 0 }, { x: w - s, y: h }, { x: 0, y: h }] as Phaser.Math.Vector2[];
    const left = 118 * u;
    const g = scene.add.graphics();
    g.fillStyle(0x181b3c, 1).fillPoints(shape, true);
    g.fillStyle(boss.color, 0.28).fillPoints([shape[0]!, { x: left + s, y: 0 }, { x: left, y: h }, shape[3]!] as Phaser.Math.Vector2[], true);
    g.lineStyle(7 * u, 0x14122b, 1).strokePoints(shape, true, true);
    g.lineStyle(3 * u, boss.color, 1).strokePoints(shape, true, true);
    const parts: Phaser.GameObjects.GameObject[] = [g];

    const src = frameSource(scene, boss.atlas, boss.frame);
    if (src) {
      const img = scene.add.image(0, 0, src.key, src.frame);
      const f = img.frame; // cắt sát hình: tính theo phần có nét (khung đã trim), không theo ô gốc
      const fit = Math.min((spot.art * u) / f.cutHeight, (116 * u) / f.cutWidth);
      img.setOrigin((f.x + f.cutWidth / 2) / f.realWidth, (f.y + f.cutHeight) / f.realHeight).setScale(fit).setPosition(62 * u, h - 4 * u);
      parts.push(img);
    }

    const x0 = src ? spot.textX * u : 20 * u;
    const width = w - 20 * u - x0;
    const text = scene.add.text(x0 + width / 2, h / 2, '', { fontFamily: FONT_TITLE, fontStyle: '800', color: '#FFFFFF', stroke: '#14122B', align: 'center' }).setOrigin(0.5).setResolution(textRes).setWordWrapWidth(width);
    for (let px = spot.font; px >= 12; px--) {
      text.setFontSize(px * u).setStroke('#14122B', 2 * u).setLineSpacing(0.12 * px * u).setText(boss.name);
      if (text.getWrappedText().length <= 2 && text.width <= width + 1) break;
    }
    parts.push(text);

    this.x = spot.x * k;
    this.c = scene.add.container(this.x, spot.y * k, parts).setDepth(56);
    this.step(0, k);
  }

  /** false = đã hết 1,5 s (đã tự huỷ). */
  step(dt: number, k: number): boolean {
    this.age += dt;
    const a = cardAnim(this.age);
    if (!a) {
      this.destroy();
      return false;
    }
    this.c.setAlpha(a.alpha).setX(this.x + a.dx * k);
    return true;
  }

  destroy() {
    this.c.destroy(true);
  }
}
