// Lớp tối theo ô: texture nhỏ (1 điểm ảnh = 1 ô) phóng to với lọc tuyến tính → mép sáng mềm, rẻ.
// Vẽ lại chỉ khi tầm nhìn đổi. Ô chưa khám phá gần như đen; ô đã khám phá mờ; ô đang thấy sáng dần về tâm.
import Phaser from 'phaser';
import { TILE } from '@/sim/grid';
import type { World } from '@/sim/world';
import { DEPTH } from '../config';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export class FogView {
  private tex: Phaser.Textures.CanvasTexture;
  private img: Phaser.GameObjects.Image;
  private data: ImageData;
  private lastVersion = -1;
  private lastNight = -1;

  constructor(
    scene: Phaser.Scene,
    private world: World,
  ) {
    const { w, h } = world.grid;
    const key = `fog:${world.level.id}:${Date.now()}`;
    this.tex = scene.textures.createCanvas(key, w, h)!;
    this.data = this.tex.context.createImageData(w, h);
    this.img = scene.add.image(0, 0, key).setOrigin(0).setDisplaySize(w * TILE, h * TILE).setDepth(DEPTH.fog);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.img.destroy();
      this.tex.destroy();
    });
  }

  update() {
    const v = this.world.vision;
    const night = Math.round(this.world.clock.nightness * 20) / 20;
    if (v.version === this.lastVersion && night === this.lastNight) return;
    this.lastVersion = v.version;
    this.lastNight = night;
    const px = this.data.data;
    // Docs/M4-REGIONS: đêm phủ tối tới ~.6 trong vùng đang thấy (trước đây .9 → mép tầm nhìn tối hơn cả ô đã nhớ, vòng sáng trông chỉ ~3,5 ô).
    const maxVisibleDark = lerp(0.1, 0.78, night);
    const memoryDark = lerp(0.38, 0.9, night);
    // Màu tối: đêm ngả xanh tím.
    const r = Math.round(lerp(10, 4, night));
    const g = Math.round(lerp(12, 6, night));
    const b = Math.round(lerp(20, 48, night));
    for (let i = 0; i < v.light.length; i++) {
      let a: number;
      if (v.visible[i]) a = Math.max((1 - v.light[i]!) * maxVisibleDark, night * 0.24); // đêm: cả vùng thấy cũng phủ xanh tối, ngày: sáng trong
      else if (v.light[i]! > 0) a = Math.min(memoryDark, (1 - v.light[i]!) * maxVisibleDark); // đèn cố định
      else if (v.explored[i]) a = memoryDark;
      else a = 0.97;
      const o = i * 4;
      px[o] = r;
      px[o + 1] = g;
      px[o + 2] = b;
      px[o + 3] = Math.round(a * 255);
    }
    this.tex.context.putImageData(this.data, 0, 0);
    this.tex.refresh();
  }
}
