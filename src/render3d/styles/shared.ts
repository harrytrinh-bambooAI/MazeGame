// Dùng chung cho các phong cách: dải tông toon, vá shader thêm rim light, viền mực.
import * as THREE from 'three';
import { outlineGeom } from '../geom';

let ramp3: THREE.DataTexture | null = null;
let ramp2: THREE.DataTexture | null = null;

/** Dải 2–3 tông cho MeshToonMaterial. */
export function toonRamp(steps: 2 | 3 = 3): THREE.DataTexture {
  if (steps === 3 && ramp3) return ramp3;
  if (steps === 2 && ramp2) return ramp2;
  const data = steps === 3 ? new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]) : new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(data, steps, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  if (steps === 3) ramp3 = t;
  else ramp2 = t;
  return t;
}

/** Vá shader: cộng rim light (viền sáng theo góc nhìn) — toon và standard đều có `normal` + `vViewPosition` trong main(). */
export function addRim(mat: THREE.Material, color: number, strength: number, power = 3) {
  const c = new THREE.Color(color);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms['uRimColor'] = { value: c };
    shader.uniforms['uRimK'] = { value: strength };
    shader.uniforms['uRimP'] = { value: power };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRimColor; uniform float uRimK; uniform float uRimP;')
      .replace(
        '#include <dithering_fragment>',
        'float rimF = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), uRimP);\n gl_FragColor.rgb += uRimColor * rimF * uRimK;\n#include <dithering_fragment>',
      );
  };
  mat.customProgramCacheKey = () => `rim${color}${strength}${power}`;
}

let inkMat: THREE.MeshBasicMaterial | null = null;
export function inkMaterial(): THREE.MeshBasicMaterial {
  return (inkMat ??= new THREE.MeshBasicMaterial({ color: 0x14122b, side: THREE.BackSide, toneMapped: false }));
}

/** Thêm vỏ ngược màu mực cho mọi Mesh con (không phải vật phát sáng/trong suốt) — viền kiểu anime. */
export function addOutlines(obj: THREE.Object3D, d: number) {
  const add: THREE.Mesh[] = [];
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || m.userData['noOutline'] || m.userData['outline']) return;
    const mat = m.material as THREE.Material;
    if (mat.transparent) return;
    add.push(m);
  });
  for (const m of add) {
    const o = new THREE.Mesh(outlineGeom(m.geometry, d), inkMaterial());
    o.userData['outline'] = true;
    o.renderOrder = -1;
    m.add(o);
  }
}

export function shadowFlags(obj: THREE.Object3D, cast: boolean, receive: boolean) {
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && !m.userData['outline']) {
      m.castShadow = cast;
      m.receiveShadow = receive;
    }
  });
}
