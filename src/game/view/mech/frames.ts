// Khung art cơ chế theo vùng (atlas tiles_<vùng>, Docs/design-art/M4-ART.md mục 1). Không có khung → trả null, view vẽ hình khối.
import type Phaser from 'phaser';
import type { World } from '@/sim/world';
import { frameSource } from '../../assets/AssetLoader';
import { RES } from '../../config';

export class MechFrames {
  private readonly group: string;
  constructor(
    private readonly scene: Phaser.Scene,
    world: World,
  ) {
    this.group = `tiles_${world.level.regionId}`;
  }

  has(frame: string): boolean {
    return !!frameSource(this.scene, this.group, frame);
  }

  /** Ảnh tại (x,y) px (tâm ô) hoặc null nếu thiếu khung. */
  img(frame: string, x: number, y: number, depth: number): Phaser.GameObjects.Image | null {
    const src = frameSource(this.scene, this.group, frame);
    return src ? this.scene.add.image(x, y, src.key, src.frame).setScale(1 / RES).setDepth(depth) : null;
  }

  /** Đổi khung của ảnh (bỏ qua nếu thiếu). */
  set(img: Phaser.GameObjects.Image | null, frame: string) {
    if (!img) return;
    const src = frameSource(this.scene, this.group, frame);
    if (src && (img.texture.key !== src.key || img.frame.name !== frame)) img.setTexture(src.key, src.frame);
  }
}
