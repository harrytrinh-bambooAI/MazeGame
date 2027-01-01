// Mô hình thủ tục: mô tả bằng "bộ phận" (pivot + danh sách primitive) → phong cách hiện thực (mượt/voxel).
// Mỗi bộ phận là một Group (để hoạt hình thủ tục xoay/dịch), mọi primitive cùng bộ phận gộp thành ≤ 2 mesh
// (đặc + phát sáng) dùng chất liệu màu-đỉnh chung → ít draw call.
import * as THREE from 'three';
import { mergeAll } from './geom';
import type { Prim, StyleModule } from './styles';
import { PAL } from './units';

export interface PartSpec {
  pivot: [number, number, number];
  prims: Prim[];
  parent?: string;
}
export interface ModelSpec {
  parts: Record<string, PartSpec>;
  outline?: boolean;
  shadow?: boolean;
}
export interface Built {
  root: THREE.Group;
  parts: Record<string, THREE.Group>;
  /** Mesh đặc (đổi chất liệu khi lóe sáng). */
  solids: THREE.Mesh[];
}

const matCache = new WeakMap<StyleModule, Map<string, THREE.Material>>();
export function sharedMat(style: StyleModule, key: 'solid' | 'glow1' | 'glow2' | 'flash' | 'ghost'): THREE.Material {
  let m = matCache.get(style);
  if (!m) matCache.set(style, (m = new Map()));
  let mat = m.get(key);
  if (!mat) {
    if (key === 'solid') mat = style.mat(0xffffff, { vertexColors: true });
    else if (key === 'glow1') mat = style.mat(0xffffff, { vertexColors: true, glow: 0.9 });
    else if (key === 'glow2') mat = style.mat(0xffffff, { vertexColors: true, glow: 2.0 });
    else if (key === 'ghost') mat = style.mat(0xffffff, { vertexColors: true, alpha: 0.35 });
    else mat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    m.set(key, mat);
  }
  return mat;
}

export function buildModel(style: StyleModule, spec: ModelSpec): Built {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Group> = {};
  const solids: THREE.Mesh[] = [];
  const order = Object.keys(spec.parts);
  // Cha trước con.
  const done = new Set<string>();
  while (done.size < order.length) {
    for (const name of order) {
      if (done.has(name)) continue;
      const ps = spec.parts[name]!;
      if (ps.parent && !done.has(ps.parent)) continue;
      const g = new THREE.Group();
      g.name = name;
      g.position.set(ps.pivot[0], ps.pivot[1], ps.pivot[2]);
      const solid: THREE.BufferGeometry[] = [];
      const glow1: THREE.BufferGeometry[] = [];
      const glow2: THREE.BufferGeometry[] = [];
      for (const p of ps.prims) {
        const geo = style.geom(p);
        if (!p.glow) solid.push(geo);
        else if (p.glow >= 1.5) glow2.push(geo);
        else glow1.push(geo);
      }
      const s = mergeAll(solid);
      if (s) {
        const m = new THREE.Mesh(s, sharedMat(style, 'solid'));
        solids.push(m);
        g.add(m);
      }
      const g1 = mergeAll(glow1);
      if (g1) {
        const m = new THREE.Mesh(g1, sharedMat(style, 'glow1'));
        m.userData['noOutline'] = true;
        g.add(m);
      }
      const g2 = mergeAll(glow2);
      if (g2) {
        const m = new THREE.Mesh(g2, sharedMat(style, 'glow2'));
        m.userData['noOutline'] = true;
        g.add(m);
      }
      (ps.parent ? parts[ps.parent]! : root).add(g);
      parts[name] = g;
      done.add(name);
    }
  }
  style.finish(root, { outline: spec.outline ?? true, shadow: spec.shadow ?? true });
  return { root, parts, solids };
}

// ---------- tiện ích viết spec ----------
const P = (shape: Prim['shape'], x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, extra: Partial<Prim> = {}): Prim => ({ shape, x, y, z, sx, sy, sz, color, ...extra });
const box = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: number, e?: Partial<Prim>) => P('box', x, y, z, sx, sy, sz, c, e);
const sph = (x: number, y: number, z: number, d: number, c: number, e?: Partial<Prim>) => P('sphere', x, y, z, d, d, d, c, e);
const cap = (x: number, y: number, z: number, d: number, h: number, c: number, e?: Partial<Prim>) => P('capsule', x, y, z, d, h, d, c, e);
const cyl = (x: number, y: number, z: number, d: number, h: number, c: number, e?: Partial<Prim>) => P('cyl', x, y, z, d, h, d, c, e);
const cone = (x: number, y: number, z: number, d: number, h: number, c: number, e?: Partial<Prim>) => P('cone', x, y, z, d, h, d, c, e);

const SKIN = 0xf3d2b3;
const INK = 0x1b2130;

// ---------- Anh hùng: Sữa (hộ vệ) · Bơ (xạ thủ) · Kem (pháp sư) · Dược Sĩ (S97, ?cls3) — tông "anh hùng ngầu" (giáp, tấm che mặt phát sáng) ----------
export type HeroClass = 'guardian' | 'ranger' | 'mage' | 'assassin' | 'alchemist' | 'beastmaster';

const CLASS_COL: Record<HeroClass, { main: number; dark: number; light: number; visor: number; hair: number; neon?: boolean }> = {
  guardian: { main: 0x2f6bff, dark: 0x1b3f9e, light: 0x6fa0ff, visor: PAL.cyan, hair: 0x3a2a1a },
  ranger: { main: 0x2e8b57, dark: 0x1e5a3a, light: 0x7bd38f, visor: PAL.lime, hair: 0x6b4a2a },
  mage: { main: 0x6a3de8, dark: 0x3f2290, light: 0xa98bff, visor: 0xffd23f, hair: 0xf2f2ff },
  alchemist: { main: 0x34353f, dark: 0x17171d, light: 0x4d4f5b, visor: 0xff4f9a, hair: 0x5a3422, neon: true }, // K-732: giáp than chì + neon hồng như bản 2D (alchemist_rig.mjs LOOKS.dd); neon = đai, mào, găng mang màu visor. Mô hình giữ khung chung (vũ khí Bình / Vạc / Ống rơi vào nhánh gậy mặc định)
  assassin: { main: 0x4b3b8f, dark: 0x2d2358, light: 0x8f7fd6, visor: 0xb9a7ff, hair: 0x1b1f3b }, // K-590: chỉ màu (#4B3B8F), mô hình giữ khung chung
  beastmaster: { main: 0xa86a24, dark: 0x5c3a14, light: 0xe8a43a, visor: 0xffb020, hair: 0x2a1c10 }, // GT-8: giáp đồng hổ phách, mắt neon hổ phách (ART-099 mục 2), mô hình giữ khung chung
};

export function heroSpec(cls: HeroClass, weapon: string, hasShield: boolean): ModelSpec {
  const c = CLASS_COL[cls];
  const trim = (col: number) => (c.neon ? c.visor : col);
  const parts: Record<string, PartSpec> = {
    legL: { pivot: [-0.15, 0.46, 0], prims: [cap(0, -0.2, 0, 0.2, 0.44, c.dark), box(0, -0.42, 0.03, 0.22, 0.1, 0.3, INK, { round: 0.3 })] },
    legR: { pivot: [0.15, 0.46, 0], prims: [cap(0, -0.2, 0, 0.2, 0.44, c.dark), box(0, -0.42, 0.03, 0.22, 0.1, 0.3, INK, { round: 0.3 })] },
    body: {
      pivot: [0, 0.46, 0],
      prims: [
        cls === 'mage' ? cone(0, 0.3, 0, 0.72, 0.8, c.main) : cap(0, 0.38, 0, 0.56, 0.74, c.main),
        box(0, 0.5, 0.17, 0.44, 0.3, 0.12, c.light, { round: 0.3 }),
        box(0, 0.52, 0.22, 0.14, 0.14, 0.04, c.visor, { glow: 1.2 }),
        cyl(0, 0.12, 0, 0.6, 0.1, trim(INK)),
        box(-0.3, 0.62, 0, 0.18, 0.12, 0.3, c.light, { round: 0.3 }),
        box(0.3, 0.62, 0, 0.18, 0.12, 0.3, c.light, { round: 0.3 }),
      ],
    },
    head: {
      parent: 'body',
      pivot: [0, 0.78, 0],
      prims: [
        sph(0, 0.26, 0, 0.5, SKIN),
        P('sphere', 0, 0.3, 0, 0.56, 0.5, 0.56, cls === 'mage' ? c.hair : c.main),
        box(0, 0.22, 0.22, 0.4, 0.11, 0.08, c.visor, { glow: 2.0 }),
        cls === 'ranger' ? cone(0, 0.62, 0, 0.18, 0.3, PAL.lime, { glow: 0.5 }) : cls === 'mage' ? sph(0, 0.62, 0, 0.18, PAL.gold, { glow: 1.6 }) : box(0, 0.6, -0.02, 0.08, 0.2, 0.42, trim(c.dark), { round: 0.3 }),
      ],
    },
    armL: { parent: 'body', pivot: [-0.36, 0.64, 0], prims: [cap(0, -0.22, 0, 0.18, 0.46, c.main), sph(0, -0.46, 0, 0.2, trim(c.dark))] },
    armR: { parent: 'body', pivot: [0.36, 0.64, 0], prims: [cap(0, -0.22, 0, 0.18, 0.46, c.main), sph(0, -0.46, 0, 0.2, trim(c.dark))] },
  };
  const wp: Prim[] = [];
  if (weapon === 'sword') wp.push(box(0, 0.32, 0.12, 0.09, 0.78, 0.04, 0xcfeeff, { glow: 0.6 }), box(0, -0.08, 0.12, 0.3, 0.07, 0.07, PAL.gold), cyl(0, -0.18, 0.12, 0.08, 0.2, INK));
  else if (weapon === 'hammer') wp.push(cyl(0, 0.2, 0.12, 0.07, 0.7, 0x6b4a2a), box(0, 0.58, 0.12, 0.42, 0.28, 0.28, 0x9aa3b0, { round: 0.2 }), box(0, 0.58, 0.12, 0.44, 0.1, 0.1, PAL.cyan, { glow: 1.2 }));
  else if (weapon === 'bow' || weapon === 'crossbow' || weapon === 'gun') {
    wp.push(box(0, 0.25, 0.1, 0.06, 0.5, 0.06, 0x8a5a2b, { rx: 0.5 }), box(0, -0.25, 0.1, 0.06, 0.5, 0.06, 0x8a5a2b, { rx: -0.5 }), box(0, 0, 0.0, 0.02, 0.9, 0.02, 0xe8ffe0, { glow: 0.8 }));
  } else if (cls === 'alchemist') wp.push(cyl(0, 0.2, 0.1, 0.07, 1.0, c.light), sph(0, 0.76, 0.1, 0.36, 0xb6f03c)); // đầu gậy lime như bình độc 2D
  else wp.push(cyl(0, 0.2, 0.1, 0.07, 1.0, 0x5a3a8a), sph(0, 0.76, 0.1, 0.24, PAL.gold, { glow: 2.2 }), sph(0, 0.76, 0.1, 0.36, 0xffe9a0, { glow: 0.6 }));
  parts['weapon'] = { parent: 'armR', pivot: [0.02, -0.46, 0.06], prims: wp };
  if (hasShield || cls === 'guardian') parts['shield'] = { parent: 'armL', pivot: [-0.1, -0.3, 0.12], prims: [cyl(0, 0, 0, 0.62, 0.08, c.main, { rx: Math.PI / 2 }), cyl(0, 0, 0.05, 0.3, 0.04, c.visor, { rx: Math.PI / 2, glow: 1.4 })] };
  // Vật liệu phát sáng dùng chung có emissive trắng nên màu bị cháy thành trắng: nghề neon tô màu đặc để thấy đúng hồng / lime.
  if (c.neon) for (const part of Object.values(parts)) for (const p of part.prims) delete p.glow;
  return { parts };
}

// ---------- Quái rừng ----------
export function enemySpec(id: string, elite: boolean): ModelSpec {
  const k = elite ? 1.25 : 1;
  const S = (p: Prim): Prim => ({ ...p, x: p.x * k, y: p.y * k, z: p.z * k, sx: p.sx * k, sy: p.sy * k, sz: p.sz * k });
  let parts: Record<string, PartSpec>;
  if (id === 'moss_wolf') {
    const grey = 0x8d97a8;
    const steel = 0x5c6578;
    parts = {
      body: {
        pivot: [0, 0.5, 0],
        prims: [cap(0, 0, 0, 0.5, 1.0, grey, { rx: Math.PI / 2 }), box(0, 0.26, -0.1, 0.3, 0.12, 0.5, steel, { round: 0.3 }), sph(-0.2, 0.22, 0.1, 0.22, PAL.moss), sph(0.18, 0.2, -0.3, 0.18, PAL.moss)],
      },
      head: {
        parent: 'body',
        pivot: [0, 0.18, 0.5],
        prims: [box(0, 0, 0.12, 0.42, 0.36, 0.5, grey, { round: 0.2 }), box(0, -0.08, 0.38, 0.24, 0.16, 0.2, steel, { round: 0.3 }), sph(-0.12, 0.08, 0.3, 0.1, PAL.red, { glow: 2.5 }), sph(0.12, 0.08, 0.3, 0.1, PAL.red, { glow: 2.5 }), cone(-0.14, 0.3, -0.05, 0.14, 0.26, steel), cone(0.14, 0.3, -0.05, 0.14, 0.26, steel)],
      },
      gear: { parent: 'body', pivot: [0, 0.34, -0.15], prims: [P('cyl', 0, 0, 0, 0.3, 0.08, 0.3, steel, { rx: Math.PI / 2 }), box(0, 0, 0, 0.36, 0.08, 0.1, steel), box(0, 0, 0, 0.1, 0.08, 0.36, steel)] },
      legFL: { pivot: [-0.2, 0.3, 0.3], prims: [cap(0, -0.12, 0, 0.14, 0.34, steel)] },
      legFR: { pivot: [0.2, 0.3, 0.3], prims: [cap(0, -0.12, 0, 0.14, 0.34, steel)] },
      legBL: { pivot: [-0.2, 0.3, -0.3], prims: [cap(0, -0.12, 0, 0.14, 0.34, steel)] },
      legBR: { pivot: [0.2, 0.3, -0.3], prims: [cap(0, -0.12, 0, 0.14, 0.34, steel)] },
      tail: { parent: 'body', pivot: [0, 0.1, -0.5], prims: [cone(0, 0, -0.16, 0.16, 0.4, grey, { rx: -Math.PI / 2 })] },
    };
  } else if (id === 'leaf_beetle') {
    const shell = 0x3f7a2a;
    parts = {
      body: {
        pivot: [0, 0.42, 0],
        prims: [P('sphere', 0, 0, 0, 0.9, 0.6, 1.0, shell), P('sphere', 0, 0.12, -0.05, 0.84, 0.44, 0.9, PAL.mossBright), box(0, 0.36, -0.05, 0.04, 0.06, 0.8, 0x2a5a1a), sph(-0.18, 0.1, 0.42, 0.12, PAL.orange, { glow: 2.2 }), sph(0.18, 0.1, 0.42, 0.12, PAL.orange, { glow: 2.2 })],
      },
      cannon: { parent: 'body', pivot: [0, 0.05, 0.45], prims: [cyl(0, 0, 0.2, 0.22, 0.5, 0x5c6578, { rx: Math.PI / 2 }), cyl(0, 0, 0.44, 0.14, 0.1, PAL.lime, { rx: Math.PI / 2, glow: 2 })] },
      legL: { pivot: [-0.4, 0.25, 0], prims: [box(-0.1, 0, 0.25, 0.3, 0.08, 0.08, INK, { ry: 0.5 }), box(-0.1, 0, 0, 0.3, 0.08, 0.08, INK), box(-0.1, 0, -0.25, 0.3, 0.08, 0.08, INK, { ry: -0.5 })] },
      legR: { pivot: [0.4, 0.25, 0], prims: [box(0.1, 0, 0.25, 0.3, 0.08, 0.08, INK, { ry: -0.5 }), box(0.1, 0, 0, 0.3, 0.08, 0.08, INK), box(0.1, 0, -0.25, 0.3, 0.08, 0.08, INK, { ry: 0.5 })] },
    };
  } else if (id === 'leaf_pangolin') {
    const hide = 0x8c6a3f;
    const scale = 0x7cb342;
    const scales: Prim[] = [];
    for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) scales.push(box(j * 0.22, 0.3 - Math.abs(j) * 0.06, 0.3 - i * 0.22, 0.24, 0.08, 0.26, scale, { rx: -0.35, round: 0.3 }));
    parts = {
      body: { pivot: [0, 0.4, 0], prims: [cap(0, 0, 0, 0.7, 1.1, hide, { rx: Math.PI / 2 }), ...scales] },
      head: { parent: 'body', pivot: [0, 0.05, 0.55], prims: [cone(0, 0, 0.18, 0.4, 0.5, hide, { rx: Math.PI / 2 }), box(0, 0.12, 0.05, 0.5, 0.12, 0.3, scale, { round: 0.3 }), sph(-0.12, 0.04, 0.2, 0.08, PAL.gold, { glow: 2 }), sph(0.12, 0.04, 0.2, 0.08, PAL.gold, { glow: 2 })] },
      plates: { parent: 'body', pivot: [0, 0, 0.52], prims: [box(-0.3, 0, 0.1, 0.26, 0.5, 0.08, 0x9fd65a, { ry: 0.5, round: 0.2 }), box(0.3, 0, 0.1, 0.26, 0.5, 0.08, 0x9fd65a, { ry: -0.5, round: 0.2 })] },
      tail: { parent: 'body', pivot: [0, 0, -0.55], prims: [cone(0, 0, -0.25, 0.3, 0.6, scale, { rx: -Math.PI / 2 })] },
      legFL: { pivot: [-0.24, 0.22, 0.28], prims: [cap(0, -0.08, 0, 0.16, 0.3, hide)] },
      legFR: { pivot: [0.24, 0.22, 0.28], prims: [cap(0, -0.08, 0, 0.16, 0.3, hide)] },
      legBL: { pivot: [-0.24, 0.22, -0.28], prims: [cap(0, -0.08, 0, 0.16, 0.3, hide)] },
      legBR: { pivot: [0.24, 0.22, -0.28], prims: [cap(0, -0.08, 0, 0.16, 0.3, hide)] },
    };
  } else {
    // Quái vùng khác (bản thử chỉ có rừng): khối tím chung.
    parts = { body: { pivot: [0, 0.45, 0], prims: [sph(0, 0, 0, 0.8, PAL.violet), sph(-0.14, 0.1, 0.32, 0.12, PAL.red, { glow: 2 }), sph(0.14, 0.1, 0.32, 0.12, PAL.red, { glow: 2 })] } };
  }
  if (elite) parts['crown'] = { parent: 'body', pivot: [0, 0.55, 0], prims: [cone(-0.12, 0, 0, 0.1, 0.22, PAL.gold, { glow: 1.6 }), cone(0, 0.05, 0, 0.1, 0.3, PAL.gold, { glow: 1.6 }), cone(0.12, 0, 0, 0.1, 0.22, PAL.gold, { glow: 1.6 })] };
  for (const p of Object.values(parts)) {
    p.pivot = [p.pivot[0] * k, p.pivot[1] * k, p.pivot[2] * k];
    p.prims = p.prims.map(S);
  }
  return { parts };
}

// ---------- Boss Gấu Rêu: GĐ1 xe tăng rêu (xích), GĐ2 đứng 2 chân ----------
export function mossBearSpec(): ModelSpec {
  const fur = 0x6b5a3c;
  const fur2 = 0x8a7550;
  const metal = 0x6b7482;
  const mossP: Prim[] = [];
  const pts: [number, number, number][] = [[-0.9, 1.9, 0.5], [0.8, 2.1, 0.3], [0.2, 2.6, -0.4], [-0.6, 1.2, 0.8], [0.9, 1.4, -0.6], [-0.3, 2.8, 0.6]];
  for (const [x, y, z] of pts) mossP.push(P('sphere', x, y, z, 0.6, 0.35, 0.6, PAL.moss));
  return {
    parts: {
      treads: { pivot: [0, 0.35, 0], prims: [box(-0.95, 0, 0, 0.7, 0.7, 2.4, INK, { round: 0.3 }), box(0.95, 0, 0, 0.7, 0.7, 2.4, INK, { round: 0.3 }), box(0, 0.1, 0, 1.6, 0.5, 2.0, metal, { round: 0.2 }), cyl(-0.95, 0, 0.8, 0.5, 0.74, metal, { rz: Math.PI / 2 }), cyl(0.95, 0, -0.8, 0.5, 0.74, metal, { rz: Math.PI / 2 })] },
      legL: { pivot: [-0.55, 0.9, 0], prims: [cap(0, -0.4, 0, 0.6, 0.9, fur), box(0, -0.85, 0.1, 0.7, 0.2, 0.8, INK, { round: 0.3 })] },
      legR: { pivot: [0.55, 0.9, 0], prims: [cap(0, -0.4, 0, 0.6, 0.9, fur), box(0, -0.85, 0.1, 0.7, 0.2, 0.8, INK, { round: 0.3 })] },
      body: { pivot: [0, 0.7, 0], prims: [P('sphere', 0, 1.1, 0, 2.3, 2.3, 1.9, fur), P('sphere', 0, 1.0, 0.6, 1.5, 1.5, 0.8, fur2), box(0, 1.0, 0.95, 0.6, 0.5, 0.2, PAL.lime, { glow: 1.0, round: 0.3 }), box(0, 1.9, 0.3, 1.8, 0.3, 1.2, metal, { round: 0.3 }), ...mossP] },
      head: { parent: 'body', pivot: [0, 2.75, 0.45], prims: [P('sphere', 0, 0.4, 0, 1.3, 1.2, 1.2, fur), box(0, 0.45, 0.62, 1.1, 0.24, 0.16, PAL.red, { glow: 2.4 }), P('sphere', 0, 0.1, 0.62, 0.5, 0.4, 0.4, 0xd9c49c), box(0, -0.05, 0.75, 0.3, 0.12, 0.1, INK), sph(-0.55, 0.95, 0, 0.4, fur), sph(0.55, 0.95, 0, 0.4, fur), box(0, 0.78, 0.15, 1.2, 0.18, 0.6, metal, { round: 0.3 })] },
      armL: { parent: 'body', pivot: [-1.25, 1.75, 0.2], prims: [cap(0, -0.55, 0, 0.6, 1.3, fur), sph(0, -1.2, 0.1, 0.62, metal), cone(-0.18, -1.55, 0.25, 0.14, 0.45, 0xdde3ea, { rx: Math.PI }), cone(0, -1.6, 0.3, 0.14, 0.5, 0xdde3ea, { rx: Math.PI }), cone(0.18, -1.55, 0.25, 0.14, 0.45, 0xdde3ea, { rx: Math.PI })] },
      armR: { parent: 'body', pivot: [1.25, 1.75, 0.2], prims: [cap(0, -0.55, 0, 0.6, 1.3, fur), sph(0, -1.2, 0.1, 0.62, metal), cone(-0.18, -1.55, 0.25, 0.14, 0.45, 0xdde3ea, { rx: Math.PI }), cone(0, -1.6, 0.3, 0.14, 0.5, 0xdde3ea, { rx: Math.PI }), cone(0.18, -1.55, 0.25, 0.14, 0.45, 0xdde3ea, { rx: Math.PI })] },
    },
  };
}

// ---------- Pet: đom đóm máy Tí Tách ----------
export function petSpec(stage: number): ModelSpec {
  const k = 1 + stage * 0.18;
  return {
    parts: {
      body: { pivot: [0, 0, 0], prims: [sph(0, 0, 0, 0.36 * k, PAL.gold, { glow: 2.2 }), sph(0, 0.1 * k, -0.12 * k, 0.3 * k, 0x3b3f55), sph(-0.08 * k, 0.12 * k, 0.1 * k, 0.08 * k, PAL.cyan, { glow: 2.5 }), sph(0.08 * k, 0.12 * k, 0.1 * k, 0.08 * k, PAL.cyan, { glow: 2.5 })] },
      wingL: { parent: 'body', pivot: [-0.14 * k, 0.16 * k, 0], prims: [P('sphere', -0.14 * k, 0, 0, 0.36 * k, 0.05, 0.22 * k, 0xe8fbff, { glow: 0.6 })] },
      wingR: { parent: 'body', pivot: [0.14 * k, 0.16 * k, 0], prims: [P('sphere', 0.14 * k, 0, 0, 0.36 * k, 0.05, 0.22 * k, 0xe8fbff, { glow: 0.6 })] },
    },
    outline: false,
    shadow: false,
  };
}

// ---------- Đồ vật ----------
const WOOD = 0x8a5a2b;
const WOOD_D = 0x5c3a1a;

export const PROP_SPECS: Record<string, ModelSpec> = {
  chest: { parts: { base: { pivot: [0, 0, 0], prims: [box(0, 0.26, 0, 0.96, 0.5, 0.7, WOOD, { round: 0.1 }), box(0, 0.26, 0, 1.0, 0.12, 0.74, PAL.gold, { round: 0.2 }), box(-0.3, 0.26, 0, 0.1, 0.52, 0.74, WOOD_D), box(0.3, 0.26, 0, 0.1, 0.52, 0.74, WOOD_D)] }, lid: { pivot: [0, 0.52, -0.35], prims: [box(0, 0.12, 0.35, 0.96, 0.26, 0.7, WOOD, { round: 0.3 }), box(0, 0.05, 0.7, 0.16, 0.18, 0.08, PAL.gold, { glow: 0.4 })] } } },
  treasure: { parts: { base: { pivot: [0, 0, 0], prims: [box(0, 0.3, 0, 1.1, 0.58, 0.8, 0x6a3de8, { round: 0.1 }), box(0, 0.3, 0, 1.14, 0.14, 0.84, PAL.gold, { glow: 0.6, round: 0.2 })] }, lid: { pivot: [0, 0.6, -0.4], prims: [box(0, 0.14, 0.4, 1.1, 0.3, 0.8, 0x6a3de8, { round: 0.3 }), sph(0, 0.1, 0.8, 0.2, PAL.gold, { glow: 1.6 })] } } },
  key: { parts: { body: { pivot: [0, 0, 0], prims: [cone(0, 0.2, 0, 0.5, 0.6, PAL.lime, { glow: 0.9, round: 0.4 }), cyl(0, -0.3, 0, 0.1, 0.5, PAL.gold, { glow: 0.5 }), box(0.12, -0.5, 0, 0.2, 0.08, 0.08, PAL.gold, { glow: 0.5 })] } }, shadow: false },
  door: { parts: { body: { pivot: [0, 0, 0], prims: [box(0, 0.85, 0, 1.9, 1.7, 0.5, WOOD, { round: 0.05 }), box(0, 0.5, 0, 2.0, 0.14, 0.58, 0x4a5568), box(0, 1.2, 0, 2.0, 0.14, 0.58, 0x4a5568), cone(0, 0.85, 0.3, 0.36, 0.4, PAL.lime, { glow: 1.4, rx: Math.PI / 2 })] } } },
  pillar: { parts: { body: { pivot: [0, 0, 0], prims: [cyl(0, 1.0, 0, 1.2, 2.0, PAL.stone), cyl(0, 2.1, 0, 1.4, 0.3, PAL.stoneDark), cyl(0, 0.15, 0, 1.4, 0.3, PAL.stoneDark), P('sphere', 0.3, 2.3, 0.2, 0.7, 0.3, 0.7, PAL.moss)] } } },
  spikeBase: { parts: { body: { pivot: [0, 0, 0], prims: [box(0, 0.05, 0, 1.7, 0.1, 1.7, 0x4a4f5c, { round: 0.1 }), box(0, 0.1, 0, 1.3, 0.04, 1.3, 0x2b2f3a)] } } },
  spikes: { parts: { body: { pivot: [0, 0, 0], prims: [cone(-0.4, 0.4, -0.4, 0.26, 0.8, 0xdde3ea), cone(0.4, 0.4, -0.4, 0.26, 0.8, 0xdde3ea), cone(-0.4, 0.4, 0.4, 0.26, 0.8, 0xdde3ea), cone(0.4, 0.4, 0.4, 0.26, 0.8, 0xdde3ea), cone(0, 0.5, 0, 0.3, 1.0, 0xdde3ea)] } } },
  exit: { parts: { body: { pivot: [0, 0, 0], prims: [cyl(-0.9, 1.1, 0, 0.4, 2.2, PAL.stone), cyl(0.9, 1.1, 0, 0.4, 2.2, PAL.stone), box(0, 2.3, 0, 2.3, 0.35, 0.5, PAL.stoneDark, { round: 0.2 }), box(0, 1.1, 0, 1.5, 2.0, 0.08, PAL.cyan, { glow: 1.6 })] } }, shadow: false },
  lamp: { parts: { body: { pivot: [0, 0, 0], prims: [cyl(0, 0.9, 0, 0.16, 1.8, WOOD_D), box(0, 1.9, 0, 0.5, 0.5, 0.5, 0x4a5568, { round: 0.15 })] }, light: { pivot: [0, 1.9, 0], prims: [sph(0, 0, 0, 0.34, PAL.lime, { glow: 2.4 })] } } },
  cage: { parts: { body: { pivot: [0, 0, 0], prims: [box(0, 0.05, 0, 1.3, 0.1, 1.3, 0x4a5568), box(0, 1.35, 0, 1.3, 0.1, 1.3, 0x4a5568), ...[-0.55, -0.18, 0.18, 0.55].flatMap((x) => [box(x, 0.7, -0.6, 0.08, 1.3, 0.08, 0x6b7280), box(x, 0.7, 0.6, 0.08, 1.3, 0.08, 0x6b7280), box(-0.6, 0.7, x, 0.08, 1.3, 0.08, 0x6b7280), box(0.6, 0.7, x, 0.08, 1.3, 0.08, 0x6b7280)]), sph(0, 0.5, 0, 0.5, PAL.gold, { glow: 1.2 })] } } },
  supply: { parts: { body: { pivot: [0, 0, 0], prims: [box(0, 0.4, 0, 0.9, 0.8, 0.9, WOOD, { round: 0.08 }), box(0, 0.4, 0, 0.94, 0.12, 0.94, WOOD_D), box(0, 0.82, 0, 0.3, 0.1, 0.3, PAL.red, { glow: 0.8 })] } } },
  marker: { parts: { body: { pivot: [0, 0, 0], prims: [cyl(0, 0.5, 0, 0.3, 1.0, PAL.stone), sph(0, 1.2, 0, 0.5, PAL.gold, { glow: 1.6 })] } } },
  rock: { parts: { body: { pivot: [0, 0, 0], prims: [P('sphere', 0, 0.35, 0, 1.1, 0.7, 1.0, 0x6b7280), P('sphere', 0.3, 0.5, 0.2, 0.6, 0.5, 0.6, 0x7b8290), P('sphere', -0.3, 0.3, -0.2, 0.5, 0.4, 0.5, 0x5c6578)] } } },
  lever: { parts: { body: { pivot: [0, 0, 0], prims: [box(0, 0.2, 0, 0.6, 0.4, 0.6, 0x4a5568, { round: 0.2 }), cyl(0, 0.7, 0, 0.1, 0.8, PAL.gold, { rx: 0.5 }), sph(0, 1.05, 0.2, 0.22, PAL.red, { glow: 1.4 })] } } },
  coin: { parts: { body: { pivot: [0, 0, 0], prims: [cyl(0, 0, 0, 0.34, 0.08, PAL.gold, { glow: 0.7, rx: 0.3 })] } }, outline: false, shadow: false },
};
