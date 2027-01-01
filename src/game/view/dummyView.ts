// Bù nhìn tập ở Phòng Thử (Heather, K-251231-813; CLASS-CHANGE-100 "Hình Bệ và bù nhìn"): đứng yên; trúng đòn thì thân rung,
// giảm chuyển động thì chỉ chớp sáng. Sprite 128×128 neo chân (64, 112) như nhân vật.
import type Phaser from 'phaser';
import type { Vec } from '@/sim/grid';
import { CLASS_PROPS as ATLAS } from '@/assets/pairs';
import { frameSource, whenLazy } from '../assets/AssetLoader';
import { DEPTH, RES } from '../config';

const IDLE = 'train_dummy_side/00';
/** Đòn đánh dồn: phát lại nhiều nhất 3 lần mỗi giây để không thành nhấp nháy. */
const MIN_GAP_MS = 334;

export class DummyView {
  private sprite: Phaser.GameObjects.Sprite;
  private hitAt = -MIN_GAP_MS;

  constructor(
    private scene: Phaser.Scene,
    pos: Vec,
  ) {
    // Hình tải khi cần (K-260101-117): chưa tới thì cột đá của Làng đứng thế chỗ (không khối màu), tới nơi thì thay.
    const stand = frameSource(scene, 'tiles_village', 'pedestal');
    this.sprite = scene.add
      .sprite(pos.x, pos.y + 16, stand?.key ?? '__DEFAULT', stand?.frame)
      .setOrigin(0.5, 0.75)
      .setScale(1 / RES)
      .setDepth(DEPTH.actors + pos.y)
      .setVisible(!!stand);
    whenLazy(scene, ATLAS, () => this.sprite.active && this.sprite.setTexture(ATLAS, IDLE).setOrigin(0.5, 112 / 128).setVisible(true));
  }

  hit(now: number, reduceMotion: boolean) {
    if (now - this.hitAt < MIN_GAP_MS || this.sprite.texture.key !== ATLAS) return;
    this.hitAt = now;
    if (reduceMotion) {
      this.sprite.stop().setFrame('train_dummy_flash_side/00');
      this.scene.time.delayedCall(120, () => this.sprite.active && this.sprite.setFrame(IDLE));
      return;
    }
    this.sprite.play('props_class.train_dummy_hit.side');
    this.sprite.once('animationcomplete', () => this.sprite.setFrame(IDLE));
  }
}
