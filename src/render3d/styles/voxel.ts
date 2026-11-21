// Phong cách 05 · voxel: mọi thứ ghép từ khối vuông, cạnh sắc, sáng mềm, viền tối nhẹ (giả tilt-shift bằng CSS).
import * as THREE from 'three';
import { voxelGeom } from '../geom';
import { shadowFlags } from './shared';
import type { Lights, MatOpts, Prim, StyleModule } from './types';

const V = 0.125; // cạnh khối nhân vật (1 ô = 16 khối)

export const voxelStyle: StyleModule = {
  id: 'voxel',
  label: 'Voxel',
  voxel: V,
  palette: { sky: 0x0c1f2b, fogColor: 0x0c1f2b, fogNear: 24, fogFar: 46, floorA: 0x4a9a3a, floorB: 0x62b84c, floorPath: 0x8d7a50, wall: 0x7f8884, wallTop: 0x4fa83c, pit: 0x2a7fb3 },
  setup(renderer, scene): Lights {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    scene.background = new THREE.Color(this.palette.sky);
    scene.fog = new THREE.Fog(this.palette.fogColor, this.palette.fogNear, this.palette.fogFar);
    const hemi = new THREE.HemisphereLight(0xdff3ff, 0x4a6a3a, 1.2);
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
    sun.position.set(7, 16, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0015;
    sun.shadow.normalBias = 0.04;
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 50 });
    scene.add(hemi, sun, sun.target);
    return { sun, hemi };
  },
  mat(color, o: MatOpts = {}) {
    if (o.unlit) return new THREE.MeshBasicMaterial({ color, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1, depthWrite: o.alpha === undefined, side: o.side ?? THREE.FrontSide, toneMapped: false });
    const m = new THREE.MeshLambertMaterial({ color, vertexColors: !!o.vertexColors, flatShading: true, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1, side: o.side ?? THREE.FrontSide });
    if (o.glow) {
      m.emissive = new THREE.Color(color);
      m.emissiveIntensity = o.glow;
    }
    return m;
  },
  geom(p: Prim) {
    // Khối to (tường, rương) voxel thô hơn để không nổ số mặt; nhân vật nhỏ dùng V.
    const big = Math.max(p.sx, p.sy, p.sz) > 1.6;
    return voxelGeom(p, big ? V * 2 : V, 0.1);
  },
  finish(obj, o = {}) {
    shadowFlags(obj, o.shadow ?? true, o.shadow ?? true);
  },
  outlineInstanced() {
    return null;
  },
  overlayCss: 'background: linear-gradient(180deg, rgba(8,12,24,0.42) 0%, transparent 22%, transparent 78%, rgba(8,12,24,0.42) 100%);',
};
