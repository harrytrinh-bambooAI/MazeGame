// Hợp đồng "phong cách": renderer 3D dùng chung một kiến trúc; mỗi phong cách chỉ đổi cách hiện thực
// hình khối (mượt / khối vuông), chất liệu (toon / lambert / standard), ánh sáng và hậu kỳ.
import type * as THREE from 'three';

export type StyleId = 'cel' | 'voxel' | 'painted';

/** Khối nguyên thủy: kích thước đầy đủ (sx,sy,sz), tâm (x,y,z), xoay tùy chọn, màu. */
export interface Prim {
  shape: 'box' | 'sphere' | 'capsule' | 'cyl' | 'cone';
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  rx?: number;
  ry?: number;
  rz?: number;
  color: number;
  /** Tự phát sáng (0..3) — đèn, mắt, tấm che mặt, năng lượng. */
  glow?: number;
  /** Bo góc tương đối cho box (0..0.5), mặc định theo phong cách. */
  round?: number;
}

export interface MatOpts {
  glow?: number;
  alpha?: number;
  metal?: boolean;
  /** Chất liệu dùng màu đỉnh (mô hình ghép nhiều màu). */
  vertexColors?: boolean;
  /** Vật phẳng trên mặt đất (vùng cam, dấu an toàn) — không chịu sáng. */
  unlit?: boolean;
  side?: THREE.Side;
}

export interface Lights {
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  ambient?: THREE.AmbientLight;
}

export interface Palette {
  sky: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  floorA: number;
  floorB: number;
  floorPath: number;
  wall: number;
  wallTop: number;
  pit: number;
}

export interface StyleModule {
  id: StyleId;
  label: string;
  palette: Palette;
  /** Cạnh khối vuông (voxel) — undefined = hình mượt. */
  voxel?: number;
  /** Cài renderer + cảnh: tone mapping, bóng, sương, đèn. Trả về đèn để lớp chạy đổi theo ngày/đêm. */
  setup(renderer: THREE.WebGLRenderer, scene: THREE.Scene): Lights;
  /** Chất liệu một màu. */
  mat(color: number, opts?: MatOpts): THREE.Material;
  /** Hình khối cho một primitive (đã dịch/xoay vào chỗ, có thuộc tính màu đỉnh). */
  geom(p: Prim): THREE.BufferGeometry;
  /** Hoàn thiện mô hình: viền mực (cel), cờ bóng. Gọi sau khi dựng xong một Object3D. */
  finish(obj: THREE.Object3D, opts?: { outline?: boolean; shadow?: boolean }): void;
  /** Bản viền cho InstancedMesh (cel) — các phong cách khác trả null. */
  outlineInstanced(mesh: THREE.InstancedMesh): THREE.InstancedMesh | null;
  /** Hiệu ứng hậu kỳ rẻ (vignette CSS, tilt-shift giả) — đặt lớp phủ DOM. */
  overlayCss?: string;
}
