// Phong cách 03 · anime cel: toon 3 tông, viền mực vỏ ngược, rim light rực, VFX năng lượng đậm.
import * as THREE from 'three';
import { smoothGeom, type Shade } from '../geom';
import { addOutlines, addRim, inkMaterial, shadowFlags, toonRamp } from './shared';
import type { Lights, MatOpts, Prim, StyleModule } from './types';

const OUTLINE = 0.06;
const _c = new THREE.Color();

/** Cel: màu phẳng, chỉ hơi sáng ở đỉnh để tách khối. */
const shade: Shade = (c, t, out) => {
  out.copy(c).multiplyScalar(t > 0.55 ? 1.04 : 0.9); // hai tông rõ rệt
};

export const celStyle: StyleModule = {
  id: 'cel',
  label: 'Anime cel',
  palette: { sky: 0x0f2a33, fogColor: 0x0f2a33, fogNear: 24, fogFar: 48, floorA: 0x3f8f33, floorB: 0x4da63f, floorPath: 0x6f6a45, wall: 0x6f7c74, wallTop: 0x4faa3a, pit: 0x1d5f8a },
  setup(renderer, scene): Lights {
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap; // bóng cứng hợp cel
    scene.background = new THREE.Color(this.palette.sky);
    scene.fog = new THREE.Fog(this.palette.fogColor, this.palette.fogNear, this.palette.fogFar);
    const hemi = new THREE.HemisphereLight(0xbfe9ff, 0x2f5a2a, 0.55);
    const sun = new THREE.DirectionalLight(0xfff6e0, 1.7);
    sun.position.set(8, 18, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.002;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 50 });
    scene.add(hemi, sun, sun.target);
    return { sun, hemi };
  },
  mat(color, o: MatOpts = {}) {
    if (o.unlit) return new THREE.MeshBasicMaterial({ color, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1, depthWrite: o.alpha === undefined, side: o.side ?? THREE.FrontSide, toneMapped: false });
    const m = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp(3), vertexColors: !!o.vertexColors, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1, side: o.side ?? THREE.FrontSide });
    if (o.glow) {
      m.emissive = _c.set(color).clone();
      m.emissiveIntensity = o.glow;
    }
    addRim(m, 0x9fe8ff, o.glow ? 0.2 : 0.35, 3.0);
    return m;
  },
  geom(p: Prim) {
    return smoothGeom(p, 0.12, shade);
  },
  finish(obj, o = {}) {
    shadowFlags(obj, o.shadow ?? true, o.shadow ?? true);
    if (o.outline ?? true) addOutlines(obj, OUTLINE);
  },
  outlineInstanced(mesh) {
    const g = mesh.geometry.clone();
    g.computeBoundingBox();
    const c = g.boundingBox!.getCenter(new THREE.Vector3());
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i) - c.x, pos.getY(i) - c.y, pos.getZ(i) - c.z);
      if (v.lengthSq() > 1e-8) v.normalize().multiplyScalar(OUTLINE);
      pos.setXYZ(i, pos.getX(i) + v.x, pos.getY(i) + v.y, pos.getZ(i) + v.z);
    }
    const o = new THREE.InstancedMesh(g, inkMaterial(), mesh.count);
    o.instanceMatrix = mesh.instanceMatrix; // dùng chung buffer ma trận
    o.userData['outline'] = true;
    o.frustumCulled = false;
    return o;
  },
  overlayCss: 'background: radial-gradient(ellipse at center, transparent 55%, rgba(8,12,24,0.35) 100%);',
};
