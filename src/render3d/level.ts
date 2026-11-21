// Hình học tĩnh của màn từ lưới sim: nền (một geometry, màu đỉnh theo ô → sương mù/khám phá), tường instanced
// (màu instance theo ánh sáng), hố/nước, cột tàn tích, cỏ/hoa/nấm instanced, đom đóm. Tường cửa/khối cơ chế vẽ động ở props.
import * as THREE from 'three';
import { Grid, Tile, TILE } from '@/sim/grid';
import type { World } from '@/sim/world';
import { hash3 } from './geom';
import { buildModel, PROP_SPECS } from './models';
import type { StyleModule } from './styles';
import { TILE_U, WALL_H } from './units';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
const _c = new THREE.Color();
const _e = new THREE.Euler();

export class LevelMesh {
  readonly group = new THREE.Group();
  private floor: THREE.Mesh;
  private floorColors: THREE.BufferAttribute;
  private floorBase: Float32Array;
  private floorTileOfVertex: Int32Array;
  private walls: THREE.InstancedMesh;
  private caps: THREE.InstancedMesh;
  private wallTiles: number[] = [];
  /** Biến thiên sắc độ từng khối tường (vẽ tay) — nhân với ánh sáng. */
  private wallTint: number[] = [];
  private decor: { mesh: THREE.InstancedMesh; tiles: number[] }[] = [];
  private fireflies: THREE.Points;
  private ffSeed: Float32Array;
  private visionVersion = -1;
  private nightK = -1;
  private pillars: THREE.Object3D[] = [];
  readonly wallCount: number;

  constructor(
    private world: World,
    private style: StyleModule,
  ) {
    const g = world.grid;
    const pal = style.palette;
    const pillarSet = new Set(world.level.spawns.filter((s) => s.kind === 'pillar').map((s) => s.ty * g.w + s.tx));
    // ---- nền + hố ----
    const floorPos: number[] = [];
    const floorCol: number[] = [];
    const floorIdx: number[] = [];
    const tileOf: number[] = [];
    const pitPos: number[] = [];
    const pitIdx: number[] = [];
    const ca = new THREE.Color(pal.floorA);
    const cb = new THREE.Color(pal.floorB);
    const cp = new THREE.Color(pal.floorPath);
    for (let ty = 0; ty < g.h; ty++)
      for (let tx = 0; tx < g.w; tx++) {
        const t = g.get(tx, ty);
        const i = ty * g.w + tx;
        if (t === Tile.Pit) {
          const s = pitPos.length / 3;
          pitPos.push(tx * TILE_U, -0.25, ty * TILE_U, tx * TILE_U + TILE_U, -0.25, ty * TILE_U, tx * TILE_U + TILE_U, -0.25, ty * TILE_U + TILE_U, tx * TILE_U, -0.25, ty * TILE_U + TILE_U);
          pitIdx.push(s, s + 2, s + 1, s, s + 3, s + 2);
          continue;
        }
        if (t === Tile.Wall && !pillarSet.has(i)) {
          this.wallTiles.push(i);
          continue;
        }
        // Nền: trộn 2 sắc cỏ theo băm; ô cạnh tường ngả màu đất → "lối đi".
        const nearWall = g.isWall(tx - 1, ty) || g.isWall(tx + 1, ty) || g.isWall(tx, ty - 1) || g.isWall(tx, ty + 1);
        const h = hash3(tx, ty, 7);
        _c.copy(ca).lerp(cb, 0.3 + h * 0.4);
        if (nearWall) _c.lerp(cp, 0.14 + hash3(tx, ty, 3) * 0.1);
        if (style.id === 'painted') _c.offsetHSL((h - 0.5) * 0.04, 0.08, (hash3(tx, ty, 5) - 0.5) * 0.06);
        if (style.id === 'cel') _c.copy(h > 0.5 ? cb : ca).lerp(cp, nearWall ? 0.2 : 0);
        const s = floorPos.length / 3;
        floorPos.push(tx * TILE_U, 0, ty * TILE_U, tx * TILE_U + TILE_U, 0, ty * TILE_U, tx * TILE_U + TILE_U, 0, ty * TILE_U + TILE_U, tx * TILE_U, 0, ty * TILE_U + TILE_U);
        for (let k = 0; k < 4; k++) {
          floorCol.push(_c.r, _c.g, _c.b);
          tileOf.push(i);
        }
        floorIdx.push(s, s + 2, s + 1, s, s + 3, s + 2);
        if (pillarSet.has(i)) this.wallTiles.push(-1 - i); // cột: đánh dấu riêng
      }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(floorPos, 3));
    this.floorBase = new Float32Array(floorCol);
    this.floorColors = new THREE.BufferAttribute(new Float32Array(floorCol), 3);
    this.floorColors.setUsage(THREE.DynamicDrawUsage);
    fg.setAttribute('color', this.floorColors);
    fg.setIndex(floorIdx);
    fg.computeVertexNormals();
    this.floorTileOfVertex = new Int32Array(tileOf);
    this.floor = new THREE.Mesh(fg, style.mat(0xffffff, { vertexColors: true }));
    this.floor.receiveShadow = true;
    this.floor.userData['noOutline'] = true;
    this.group.add(this.floor);
    if (pitPos.length) {
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.Float32BufferAttribute(pitPos, 3));
      pg.setIndex(pitIdx);
      pg.computeVertexNormals();
      const pm = new THREE.Mesh(pg, style.mat(pal.pit, { glow: 0.35 }));
      pm.userData['noOutline'] = true;
      this.group.add(pm);
    }

    // ---- tường instanced (khối theo phong cách) + nắp rêu ----
    const wallList = this.wallTiles.filter((i) => i >= 0);
    const wallGeo = style.geom({ shape: 'box', x: 0, y: WALL_H / 2, z: 0, sx: TILE_U, sy: WALL_H, sz: TILE_U, color: pal.wall, round: 0.06 });
    // Nắp rêu: voxel = một lớp khối đủ dày phủ kín mặt trên; mượt = tấm bo góc hơi nhỏ hơn tường.
    const capGeo = style.voxel
      ? style.geom({ shape: 'box', x: 0, y: WALL_H + 0.25, z: 0, sx: TILE_U, sy: 0.5, sz: TILE_U, color: pal.wallTop })
      : style.geom({ shape: 'box', x: 0, y: WALL_H + 0.08, z: 0, sx: TILE_U * 0.9, sy: 0.22, sz: TILE_U * 0.9, color: pal.wallTop, round: 0.3 });
    this.walls = new THREE.InstancedMesh(wallGeo, style.mat(0xffffff, { vertexColors: true }), Math.max(1, wallList.length));
    this.caps = new THREE.InstancedMesh(capGeo, style.mat(0xffffff, { vertexColors: true }), Math.max(1, wallList.length));
    this.walls.castShadow = this.walls.receiveShadow = true;
    this.caps.castShadow = true;
    this.caps.receiveShadow = true;
    wallList.forEach((i, n) => {
      const tx = i % g.w;
      const ty = Math.floor(i / g.w);
      const h = 0.92 + hash3(tx, ty, 11) * 0.16;
      _q.identity();
      _s.set(1, h, 1);
      _p.set(tx * TILE_U + TILE_U / 2, 0, ty * TILE_U + TILE_U / 2);
      _m.compose(_p, _q, _s);
      this.walls.setMatrixAt(n, _m);
      _s.set(0.9 + hash3(tx, ty, 13) * 0.2, h, 0.9 + hash3(tx, ty, 17) * 0.2);
      _m.compose(_p, _q, _s);
      this.caps.setMatrixAt(n, _m);
      this.walls.setColorAt(n, _c.set(1, 1, 1));
      this.caps.setColorAt(n, _c.set(1, 1, 1));
      this.wallTint.push(style.id === 'painted' ? 0.86 + hash3(tx, ty, 19) * 0.24 : 1);
    });
    this.walls.count = wallList.length;
    this.caps.count = wallList.length;
    this.wallCount = wallList.length;
    this.group.add(this.walls, this.caps);
    for (const im of [this.walls, this.caps]) {
      const o = style.outlineInstanced(im);
      if (o) {
        o.count = im.count;
        this.group.add(o);
      }
    }
    // ---- cột tàn tích (mô hình riêng, ít) ----
    for (const i of this.wallTiles.filter((x) => x < 0).map((x) => -1 - x)) {
      const b = buildModel(style, PROP_SPECS['pillar']!);
      b.root.position.set((i % g.w) * TILE_U + TILE_U / 2, 0, Math.floor(i / g.w) * TILE_U + TILE_U / 2);
      b.root.userData['tile'] = i;
      this.group.add(b.root);
      this.pillars.push(b.root);
    }

    // ---- cỏ / hoa / nấm instanced trên ô nền (xác định theo băm) ----
    const floorTiles: number[] = [];
    for (let i = 0; i < g.w * g.h; i++) if (g.get(i % g.w, Math.floor(i / g.w)) === Tile.Floor) floorTiles.push(i);
    const addDecor = (geo: THREE.BufferGeometry, perTile: (tx: number, ty: number) => number, maxN: number, yaw = true) => {
      const slots: { i: number; k: number }[] = [];
      for (const i of floorTiles) {
        const n = perTile(i % g.w, Math.floor(i / g.w));
        for (let k = 0; k < n && slots.length < maxN; k++) slots.push({ i, k });
      }
      if (!slots.length) return;
      const mesh = new THREE.InstancedMesh(geo, style.mat(0xffffff, { vertexColors: true }), slots.length);
      mesh.castShadow = style.id !== 'voxel';
      mesh.receiveShadow = true;
      const tiles: number[] = [];
      slots.forEach(({ i, k }, n) => {
        const tx = i % g.w;
        const ty = Math.floor(i / g.w);
        const ox = (hash3(tx, ty, 100 + k) - 0.5) * 1.5;
        const oz = (hash3(tx, ty, 200 + k) - 0.5) * 1.5;
        _e.set(0, yaw ? hash3(tx, ty, 300 + k) * Math.PI * 2 : 0, 0);
        _q.setFromEuler(_e);
        _s.setScalar(0.7 + hash3(tx, ty, 400 + k) * 0.6);
        _p.set(tx * TILE_U + TILE_U / 2 + ox, 0, ty * TILE_U + TILE_U / 2 + oz);
        _m.compose(_p, _q, _s);
        mesh.setMatrixAt(n, _m);
        mesh.setColorAt(n, _c.set(1, 1, 1));
        tiles.push(i);
      });
      this.group.add(mesh);
      const o = style.outlineInstanced(mesh);
      if (o) this.group.add(o);
      this.decor.push({ mesh, tiles });
    };
    const tuft = style.geom({ shape: 'cone', x: 0, y: 0.22, z: 0, sx: 0.3, sy: 0.45, sz: 0.3, color: 0x3f8a33 });
    addDecor(tuft, (tx, ty) => (hash3(tx, ty, 21) < 0.45 ? 1 + (hash3(tx, ty, 22) < 0.5 ? 1 : 0) : 0), 1400);
    const flower = style.geom({ shape: 'sphere', x: 0, y: 0.16, z: 0, sx: 0.22, sy: 0.22, sz: 0.22, color: 0xff8fb1 });
    addDecor(flower, (tx, ty) => (hash3(tx, ty, 31) < 0.12 ? 1 : 0), 400);
    const shroomGeo = style.geom({ shape: 'cyl', x: 0, y: 0.14, z: 0, sx: 0.16, sy: 0.28, sz: 0.16, color: 0xf6ecd9 });
    const capG = style.geom({ shape: 'sphere', x: 0, y: 0.3, z: 0, sx: 0.42, sy: 0.26, sz: 0.42, color: 0xe5533d });
    const shroom = (() => {
      const a = shroomGeo.toNonIndexed();
      const b = capG.toNonIndexed();
      const out = new THREE.BufferGeometry();
      const pos = new Float32Array([...(a.getAttribute('position').array as Float32Array), ...(b.getAttribute('position').array as Float32Array)]);
      const nor = new Float32Array([...(a.getAttribute('normal').array as Float32Array), ...(b.getAttribute('normal').array as Float32Array)]);
      const col = new Float32Array([...(a.getAttribute('color').array as Float32Array), ...(b.getAttribute('color').array as Float32Array)]);
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      out.setAttribute('color', new THREE.BufferAttribute(col, 3));
      return out;
    })();
    addDecor(shroom, (tx, ty) => (hash3(tx, ty, 41) < 0.05 ? 1 : 0), 160);

    // ---- đom đóm (Points) ----
    const n = Math.min(160, Math.floor(floorTiles.length / 3));
    const pos = new Float32Array(n * 3);
    this.ffSeed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = floorTiles[Math.floor(hash3(i, 1, 2) * floorTiles.length)]!;
      pos[i * 3] = (t % g.w) * TILE_U + hash3(i, 3, 4) * TILE_U;
      pos[i * 3 + 1] = 0.8 + hash3(i, 5, 6) * 1.6;
      pos[i * 3 + 2] = Math.floor(t / g.w) * TILE_U + hash3(i, 7, 8) * TILE_U;
      this.ffSeed[i] = hash3(i, 9, 10) * 10;
    }
    const ffg = new THREE.BufferGeometry();
    ffg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.fireflies = new THREE.Points(ffg, new THREE.PointsMaterial({ color: 0xfff27a, size: style.id === 'voxel' ? 0.22 : 0.18, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
    this.fireflies.frustumCulled = false;
    this.group.add(this.fireflies);
  }

  /** Mỗi khung hình: sương mù/khám phá theo `vision` (chỉ khi đổi), đom đóm bay. */
  update(timeS: number, nightness: number) {
    const w = this.world;
    const v = w.vision;
    if (v.version !== this.visionVersion || Math.abs(nightness - this.nightK) > 0.02) {
      this.visionVersion = v.version;
      this.nightK = nightness;
      const g = w.grid;
      const dark = 0.06;
      const seen = 0.32;
      const lightOf = (i: number) => {
        const l = v.light[i] ?? 0;
        if (v.visible[i]) return 0.55 + 0.45 * Math.max(0.3, l);
        return v.explored[i] ? seen : dark;
      };
      // Nền
      const fc = this.floorColors.array as Float32Array;
      for (let k = 0; k < this.floorTileOfVertex.length; k++) {
        const L = lightOf(this.floorTileOfVertex[k]!);
        fc[k * 3] = this.floorBase[k * 3]! * L;
        fc[k * 3 + 1] = this.floorBase[k * 3 + 1]! * L;
        fc[k * 3 + 2] = this.floorBase[k * 3 + 2]! * L;
      }
      this.floorColors.needsUpdate = true;
      // Tường: lấy max của ô tường và 4 ô kề (mặt tường thấy từ ô nền bên cạnh).
      const wallLight = (i: number) => {
        const tx = i % g.w;
        const ty = Math.floor(i / g.w);
        let L = lightOf(i);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = tx + dx;
          const ny = ty + dy;
          if (nx >= 0 && ny >= 0 && nx < g.w && ny < g.h) L = Math.max(L, lightOf(ny * g.w + nx));
        }
        return L;
      };
      const wl = this.wallTiles.filter((i) => i >= 0);
      wl.forEach((i, n) => {
        const L = wallLight(i) * (this.wallTint[n] ?? 1);
        this.walls.setColorAt(n, _c.setScalar(L));
        this.caps.setColorAt(n, _c.setScalar(L));
      });
      this.walls.instanceColor!.needsUpdate = true;
      this.caps.instanceColor!.needsUpdate = true;
      for (const d of this.decor) {
        d.tiles.forEach((i, n) => d.mesh.setColorAt(n, _c.setScalar(lightOf(i))));
        d.mesh.instanceColor!.needsUpdate = true;
      }
      for (const p of this.pillars) p.visible = (v.explored[p.userData['tile'] as number] ?? 0) === 1 || wallLight(p.userData['tile'] as number) > dark;
      this.fireflies.visible = nightness > 0.15 || this.style.id !== 'voxel';
    }
    const pos = this.fireflies.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < this.ffSeed.length; i++) arr[i * 3 + 1] = 0.9 + Math.sin(timeS * 0.9 + this.ffSeed[i]!) * 0.45 + (this.ffSeed[i]! % 1.5);
    pos.needsUpdate = true;
    (this.fireflies.material as THREE.PointsMaterial).opacity = 0.45 + 0.45 * Math.max(0.25, nightness) * (0.7 + 0.3 * Math.sin(timeS * 2.3));
  }

  /** Ô (tx,ty) có đang được nhìn thấy không (để ẩn/hiện vật). */
  visible(px: number, py: number) {
    return this.world.vision.isVisible(px, py);
  }

  explored(px: number, py: number) {
    const g = this.world.grid;
    const tx = Grid.tileOf(px);
    const ty = Grid.tileOf(py);
    if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return false;
    return this.world.vision.explored[ty * g.w + tx] === 1;
  }

  dispose() {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh || (o as THREE.Points).isPoints) m.geometry?.dispose();
    });
  }
}

export { TILE };
