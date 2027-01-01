// Phân Thân Bóng (K-251231-860, AC-096-8-17): bóng chỉ là hình = chép khung đang hiện của bé tung (đúng nghề, đúng áo), mờ 50 % như lúc tàng hình.
import type Phaser from 'phaser';

/** `src` = sprite của bé, `at` = chỗ bé trong sim; bóng đặt tại `pts` với cùng độ lệch hình / lớp vẽ. */
export function spawnShadows(scene: Phaser.Scene, src: Phaser.GameObjects.Sprite, at: { x: number; y: number }, pts: readonly { x: number; y: number }[]): Phaser.GameObjects.Sprite[] {
  return pts.map((p) =>
    scene.add
      .sprite(p.x + src.x - at.x, p.y + src.y - at.y, src.texture.key, src.frame.name)
      .setOrigin(src.originX, src.originY)
      .setScale(src.scaleX, src.scaleY)
      .setFlipX(src.flipX)
      .setAlpha(0.5)
      .setDepth(src.depth + p.y - at.y),
  );
}
