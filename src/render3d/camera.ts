// Camera 3/4 cao bám anh hùng (mượt, có dead-zone nhỏ) + chế độ nhìn thẳng từ trên xuống; rung khi trúng đòn.
import * as THREE from 'three';

export type CamMode = 'iso' | 'top';

export class FollowCamera {
  readonly camera: THREE.PerspectiveCamera;
  mode: CamMode = 'iso';
  private pos = new THREE.Vector3();
  private look = new THREE.Vector3();
  private target = new THREE.Vector3();
  private first = true;

  constructor() {
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.5, 90);
  }

  resize(w: number, h: number) {
    this.camera.aspect = w / h;
    // Màn hẹp (điện thoại 667×375) mở góc nhìn hơn chút để thấy đủ ~6 ô mỗi bên.
    this.camera.fov = w / h < 1.9 ? 42 : 38;
    this.camera.updateProjectionMatrix();
  }

  /** Lệch camera theo chế độ: 3/4 nhìn xuống ~50°, phía "dưới" màn hình (+z) để lưới sim giữ hướng (lên = xa). */
  private offset(out: THREE.Vector3) {
    return this.mode === 'iso' ? out.set(0, 14.5, 10.5) : out.set(0, 19, 0.9);
  }

  update(tx: number, tz: number, dt: number, shake: number) {
    this.target.set(tx, 0, tz);
    const off = this.offset(new THREE.Vector3());
    const want = this.target.clone().add(off);
    const wantLook = this.target.clone().setY(0.8);
    if (this.first) {
      this.first = false;
      this.pos.copy(want);
      this.look.copy(wantLook);
    } else {
      this.pos.lerp(want, Math.min(1, dt * 4.5));
      this.look.lerp(wantLook, Math.min(1, dt * 6));
    }
    const s = shake;
    this.camera.position.set(this.pos.x + (Math.random() - 0.5) * s, this.pos.y + (Math.random() - 0.5) * s, this.pos.z + (Math.random() - 0.5) * s);
    this.camera.lookAt(this.look);
  }

  snap() {
    this.first = true;
  }
}
