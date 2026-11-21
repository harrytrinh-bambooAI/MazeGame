// Phong cách 08 · stylized 3D vẽ tay: standard material + màu đỉnh chuyển sắc (đáy tối, đỉnh sáng ấm),
// bóng mềm PCFSoft, rim light nhẹ, VFX cộng sáng (giả bloom, không hậu kỳ).
import * as THREE from 'three';
import { smoothGeom, type Shade } from '../geom';
import { addRim, shadowFlags } from './shared';
import type { Lights, MatOpts, Prim, StyleModule } from './types';

const _hsl = { h: 0, s: 0, l: 0 };
/** Chuyển sắc "vẽ tay": đáy tối + lệch sang lam, đỉnh sáng + ấm hơn; tăng bão hòa nhẹ. */
const shade: Shade = (c, t, out) => {
  c.getHSL(_hsl);
  const l = _hsl.l * (0.58 + t * 0.7);
  const h = (_hsl.h + (t - 0.5) * 0.05 + 1) % 1;
  out.setHSL(h, Math.min(1, _hsl.s * 1.18 + 0.05), Math.min(0.95, l));
};

export const paintedStyle: StyleModule = {
  id: 'painted',
  label: 'Stylized 3D',
  palette: { sky: 0x102a3a, fogColor: 0x102a3a, fogNear: 20, fogFar: 44, floorA: 0x3f8a36, floorB: 0x58a846, floorPath: 0x7a6a48, wall: 0x7d7f78, wallTop: 0x4e9e3e, pit: 0x1f6f9c },
  setup(renderer, scene): Lights {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.background = new THREE.Color(this.palette.sky);
    scene.fog = new THREE.Fog(this.palette.fogColor, this.palette.fogNear, this.palette.fogFar);
    const hemi = new THREE.HemisphereLight(0xa9d4ff, 0x4a6a2a, 0.75);
    const sun = new THREE.DirectionalLight(0xffdcb0, 2.4);
    sun.position.set(9, 18, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.001;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 50 });
    const ambient = new THREE.AmbientLight(0x4a6a8a, 0.35);
    scene.add(hemi, sun, sun.target, ambient);
    return { sun, hemi, ambient };
  },
  mat(color, o: MatOpts = {}) {
    if (o.unlit) return new THREE.MeshBasicMaterial({ color, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1, depthWrite: o.alpha === undefined, side: o.side ?? THREE.FrontSide, toneMapped: false });
    const m = new THREE.MeshStandardMaterial({ color, vertexColors: !!o.vertexColors, roughness: o.metal ? 0.35 : 0.78, metalness: o.metal ? 0.6 : 0, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1, side: o.side ?? THREE.FrontSide });
    if (o.glow) {
      m.emissive = new THREE.Color(color);
      m.emissiveIntensity = o.glow;
    }
    addRim(m, 0xffe2b0, o.glow ? 0.15 : 0.35, 3.2);
    return m;
  },
  geom(p: Prim) {
    return smoothGeom(p, 0.22, shade);
  },
  finish(obj, o = {}) {
    shadowFlags(obj, o.shadow ?? true, o.shadow ?? true);
  },
  outlineInstanced() {
    return null;
  },
  overlayCss: 'background: radial-gradient(ellipse at center, transparent 60%, rgba(6,10,20,0.4) 100%);',
};
