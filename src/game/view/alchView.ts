// Lớp hình Dược Sĩ (S97-16): buff trên đầu bé (icon + hiệu ứng Heather), dấu độc / 💤 trên quái. Chỉ đọc sim.
// Máy khách chỉ có HẠN buff (ảnh mạng không mang mức), nên xét `until`, không xét mức.
import type Phaser from 'phaser';
import type { Hero } from '@/sim/hero';
import { frameSource } from '../assets/AssetLoader';
import { DEPTH, RES } from '../config';
import { buffTexKey } from './buffIcons';

/** Loại buff → [texture icon (cùng hình hàng buff trên HUD), clip hiệu ứng fx_weapons, độ lệch tâm clip so với chân bé]. */
const KINDS = [
  { kind: 'damage', tex: 'damage', clip: 'alc_buff_ring', dy: -8 },
  { kind: 'speed', tex: 'speed', clip: 'alc_haste_trail', dy: -24 },
  { kind: 'def', tex: 'shield', clip: 'alc_shield', dy: -40 },
] as const;
const ICON = 24;

export class HeroBuffView {
  private icons: (Phaser.GameObjects.Image | null)[] = [null, null, null];
  private fx: (Phaser.GameObjects.Sprite | null)[] = [null, null, null];

  constructor(private scene: Phaser.Scene) {}

  update(h: Hero, now: number, sprite: Phaser.GameObjects.Sprite, reduce: boolean) {
    const on = KINDS.map((k) => h.state !== 'down' && !h.removed && h.alchBuff.some((b) => b.kind === k.kind && b.until > now));
    const count = on.filter(Boolean).length;
    let at = 0;
    KINDS.forEach((k, i) => {
      if (!on[i]) {
        this.icons[i]?.setVisible(false);
        this.fx[i]?.setVisible(false);
        return;
      }
      if (this.scene.textures.exists(buffTexKey(k.tex))) {
        const img = (this.icons[i] ??= this.scene.add.image(0, 0, buffTexKey(k.tex)).setDisplaySize(ICON, ICON));
        img.setVisible(true).setPosition(sprite.x + (at++ - (count - 1) / 2) * (ICON + 2), sprite.y - 104).setDepth(sprite.depth + 3);
      }
      const key = `fx_weapons.${k.clip}.side`;
      if (!this.fx[i] && this.scene.anims.exists(key)) {
        const s = this.scene.add.sprite(0, 0, this.scene.anims.get(key).frames[0]!.textureKey).setScale(1 / RES);
        if (reduce) s.setFrame(this.scene.anims.get(key).frames[0]!.textureFrame);
        else s.play({ key, repeat: -1 });
        this.fx[i] = s;
      }
      // Neo atlas fx ở (64,112): +48 để tâm khung trùng điểm muốn đặt. Vệt chạy / khiên vẽ sau lưng bé, vòng buff dưới chân.
      this.fx[i]?.setVisible(true).setPosition(sprite.x, sprite.y + k.dy + 48).setDepth(k.kind === 'def' ? sprite.depth + 1 : sprite.depth - 1).setAlpha(k.kind === 'def' ? 0.7 : 1);
    });
  }

  /** Icon đang hiện trên đầu (cùng một hàng). */
  shown() {
    return this.icons.filter((i): i is Phaser.GameObjects.Image => !!i?.visible);
  }

  destroy() {
    for (const o of [...this.icons, ...this.fx]) o?.destroy();
  }
}

export class EnemyMarks {
  private marks: (Phaser.GameObjects.Image | null)[] = [null, null];

  constructor(private scene: Phaser.Scene) {}

  update(poisoned: boolean, asleep: boolean, x: number, y: number, depth: number = DEPTH.fx) {
    const on = [poisoned, asleep];
    const count = on.filter(Boolean).length;
    let at = 0;
    (['mark_poison', 'mark_sleep'] as const).forEach((frame, i) => {
      if (!on[i]) return void this.marks[i]?.setVisible(false);
      if (!this.marks[i]) {
        const src = frameSource(this.scene, 'icons_skills', frame);
        if (!src) return;
        this.marks[i] = this.scene.add.image(0, 0, src.key, src.frame).setDisplaySize(30, 30);
      }
      this.marks[i]!.setVisible(true).setPosition(x + (at++ - (count - 1) / 2) * 32, y).setDepth(depth);
    });
  }

  destroy() {
    for (const m of this.marks) m?.destroy();
  }
}

/** K-777 (PD-714): các bé đứng sát thì hàng của bé sau (theo ghế) dời lên trên hàng đã đặt, để không che nhau. Gọi sau update() của mọi bé. */
export function stackBuffRows(views: readonly (HeroBuffView | null | undefined)[]) {
  const placed: { left: number; right: number; y: number }[] = [];
  for (const v of views) {
    const icons = v?.shown();
    if (!icons?.length) continue;
    const left = Math.min(...icons.map((i) => i.x)) - ICON / 2;
    const right = Math.max(...icons.map((i) => i.x)) + ICON / 2;
    let y = icons[0]!.y;
    let hit;
    while ((hit = placed.find((p) => left < p.right && right > p.left && Math.abs(y - p.y) < ICON + 2))) y = hit.y - (ICON + 2);
    for (const i of icons) i.setY(y);
    placed.push({ left, right, y });
  }
}
