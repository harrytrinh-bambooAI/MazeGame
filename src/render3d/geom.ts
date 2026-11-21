// Dựng hình khối dùng chung cho mọi phong cách: mượt (sphere/capsule/box bo góc) hoặc khối vuông (voxel hóa),
// luôn kèm thuộc tính màu đỉnh để một chất liệu vẽ được cả mô hình nhiều màu (ít draw call).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Prim } from './styles/types';

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

/** Hàm tô màu đỉnh: màu gốc + vị trí tương đối theo chiều cao trong khối (0 đáy .. 1 đỉnh) → màu. */
export type Shade = (color: THREE.Color, t: number, out: THREE.Color) => void;

export const flatShade: Shade = (c, _t, out) => out.copy(c);

function baseGeometry(p: Prim, roundK: number): THREE.BufferGeometry {
  const { sx, sy, sz } = p;
  switch (p.shape) {
    case 'sphere':
      return new THREE.SphereGeometry(0.5, 14, 10).scale(sx, sy, sz);
    case 'capsule': {
      const r = Math.min(sx, sz) / 2;
      const len = Math.max(0.001, sy - 2 * r);
      return new THREE.CapsuleGeometry(r, len, 4, 10).scale(sx / (2 * r), 1, sz / (2 * r));
    }
    case 'cyl':
      return new THREE.CylinderGeometry(0.5, 0.5, 1, 14).scale(sx, sy, sz);
    case 'cone':
      return new THREE.ConeGeometry(0.5, 1, 12).scale(sx, sy, sz);
    default: {
      const k = p.round ?? roundK;
      const r = Math.min(sx, sy, sz) * k;
      return k > 0 ? new RoundedBoxGeometry(sx, sy, sz, 2, r) : new THREE.BoxGeometry(sx, sy, sz);
    }
  }
}

function place(g: THREE.BufferGeometry, p: Prim) {
  _e.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
  _q.setFromEuler(_e);
  _m.compose(new THREE.Vector3(p.x, p.y, p.z), _q, new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(_m);
}

/** Thêm màu đỉnh theo chiều cao tương đối trong hộp bao của hình. */
function colorize(g: THREE.BufferGeometry, color: number, shade: Shade) {
  g.computeBoundingBox();
  const bb = g.boundingBox!;
  const h = Math.max(1e-4, bb.max.y - bb.min.y);
  const pos = g.getAttribute('position');
  const n = pos.count;
  const arr = new Float32Array(n * 3);
  const base = new THREE.Color(color);
  for (let i = 0; i < n; i++) {
    const t = (pos.getY(i) - bb.min.y) / h;
    shade(base, t, _c);
    arr[i * 3] = _c.r;
    arr[i * 3 + 1] = _c.g;
    arr[i * 3 + 2] = _c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
}

/** Hình mượt: dựng, xoay/dịch vào chỗ, tô màu đỉnh. `roundK` = độ bo góc hộp mặc định. */
export function smoothGeom(p: Prim, roundK: number, shade: Shade): THREE.BufferGeometry {
  const g = baseGeometry(p, roundK);
  place(g, p);
  colorize(g, p.color, shade);
  return g;
}

/** Điểm (trong hệ cục bộ của primitive, đã bỏ xoay/dịch) có nằm trong khối không. */
function insidePrim(p: Prim, lx: number, ly: number, lz: number): boolean {
  const hx = p.sx / 2;
  const hy = p.sy / 2;
  const hz = p.sz / 2;
  switch (p.shape) {
    case 'sphere':
      return (lx / hx) ** 2 + (ly / hy) ** 2 + (lz / hz) ** 2 <= 1;
    case 'capsule': {
      const r = Math.min(hx, hz);
      const half = Math.max(0, hy - r);
      const dy = Math.max(0, Math.abs(ly) - half);
      return (lx / hx) ** 2 * r * r + (lz / hz) ** 2 * r * r + dy * dy <= r * r;
    }
    case 'cyl':
      return Math.abs(ly) <= hy && (lx / hx) ** 2 + (lz / hz) ** 2 <= 1;
    case 'cone': {
      if (Math.abs(ly) > hy) return false;
      const k = (hy - ly) / (2 * hy); // 1 ở đáy, 0 ở đỉnh
      return (lx / hx) ** 2 + (lz / hz) ** 2 <= k * k;
    }
    default:
      return Math.abs(lx) <= hx && Math.abs(ly) <= hy && Math.abs(lz) <= hz;
  }
}

const FACES: { n: [number, number, number]; v: [number, number, number][] }[] = [
  { n: [1, 0, 0], v: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { n: [-1, 0, 0], v: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
  { n: [0, 1, 0], v: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]] },
  { n: [0, -1, 0], v: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]] },
  { n: [0, 0, 1], v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { n: [0, 0, -1], v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
];

/** Băm xác định cho nhiễu màu khối (không dùng Math.random để ảnh chụp ổn định). */
export function hash3(x: number, y: number, z: number): number {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Voxel hóa primitive: lưới cạnh `v` trong hộp bao (tính cả xoay); chỉ sinh mặt lộ ra ngoài.
 * Màu đỉnh = màu gốc nhân nhiễu nhẹ theo khối (chất "hạt" của voxel).
 */
export function voxelGeom(p: Prim, v: number, noise = 0.08): THREE.BufferGeometry {
  _e.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
  _q.setFromEuler(_e);
  const inv = _q.clone().invert();
  // Hộp bao sau xoay: lấy max của 3 cạnh (đủ rộng, rẻ).
  const R = Math.max(p.sx, p.sy, p.sz) / 2 + v;
  const nx = Math.ceil((2 * R) / v);
  const half = (nx * v) / 2;
  const cells = new Set<number>();
  const key = (i: number, j: number, k: number) => (i * 4096 + j) * 4096 + k;
  const tmp = new THREE.Vector3();
  const rotated = !!(p.rx || p.ry || p.rz);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nx; j++)
      for (let k = 0; k < nx; k++) {
        tmp.set(-half + (i + 0.5) * v, -half + (j + 0.5) * v, -half + (k + 0.5) * v);
        if (rotated) tmp.applyQuaternion(inv);
        if (insidePrim(p, tmp.x, tmp.y, tmp.z)) cells.add(key(i, j, k));
      }
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const base = new THREE.Color(p.color);
  for (const c of cells) {
    const k = c % 4096;
    const j = Math.floor(c / 4096) % 4096;
    const i = Math.floor(c / 4096 / 4096);
    const shade = 1 - noise / 2 + hash3(i, j, k) * noise;
    for (const f of FACES) {
      if (cells.has(key(i + f.n[0], j + f.n[1], k + f.n[2]))) continue;
      const start = pos.length / 3;
      for (const vv of f.v) {
        pos.push(-half + (i + vv[0]) * v, -half + (j + vv[1]) * v, -half + (k + vv[2]) * v);
        nor.push(f.n[0], f.n[1], f.n[2]);
        col.push(base.r * shade, base.g * shade, base.b * shade);
      }
      idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.translate(p.x, p.y, p.z);
  return g;
}

export function mergeAll(list: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  if (!list.length) return null;
  const nonIndexed = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(nonIndexed, false);
  for (const g of list) g.dispose();
  return merged;
}

/** Hình "vỏ ngược" cho viền mực: đẩy đỉnh ra khỏi tâm hộp bao một khoảng cố định `d` (độ dày viền đều, không hở góc). */
export function outlineGeom(src: THREE.BufferGeometry, d: number): THREE.BufferGeometry {
  const g = src.clone();
  g.computeBoundingBox();
  const c = g.boundingBox!.getCenter(new THREE.Vector3());
  const pos = g.getAttribute('position') as THREE.BufferAttribute;
  const nrm = g.getAttribute('normal') as THREE.BufferAttribute | null;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i) - c.x, pos.getY(i) - c.y, pos.getZ(i) - c.z);
    if (nrm) v.add(new THREE.Vector3(nrm.getX(i), nrm.getY(i), nrm.getZ(i)).multiplyScalar(0.5));
    if (v.lengthSq() > 1e-8) v.normalize().multiplyScalar(d);
    pos.setXYZ(i, pos.getX(i) + v.x, pos.getY(i) + v.y, pos.getZ(i) + v.z);
  }
  pos.needsUpdate = true;
  return g;
}
