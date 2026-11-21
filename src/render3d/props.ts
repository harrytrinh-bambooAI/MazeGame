// Đồ vật động theo trạng thái sim: rương (nắp mở), chìa (bay/xoay, mất khi nhặt), cửa (biến mất khi mở), bẫy gai
// (pha ẩn/báo/bật), dấu an toàn (xanh → đỏ khi đã dùng), cổng ra, vật nhiệm vụ, bẫy chu kỳ (cơ chế `hazard`), rêu tối, tường kỹ năng.
import * as THREE from 'three';
import { Tile, TILE } from '@/sim/grid';
import type { Spawn } from '@/sim/level';
import type { HazardInstance } from '@/sim/mechanisms/hazard';
import { center, type World } from '@/sim/world';
import { buildModel, PROP_SPECS, type Built } from './models';
import type { StyleModule } from './styles';
import { PAL, TILE_U, toX, toZ } from './units';

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export class PropsView {
  readonly group = new THREE.Group();
  private chests = new Map<string, Built>();
  private keys = new Map<string, Built>();
  private doors = new Map<string, Built>();
  private traps = new Map<string, { base: Built; spikes: Built }>();
  private safes = new Map<string, THREE.Mesh>();
  private quest = new Map<string, Built>();
  private moss = new Map<number, THREE.Mesh>();
  private barriers = new Map<number, THREE.Mesh>();
  private hazards: Built[] = [];
  private safeMat: THREE.Material;
  private safeUsedMat: THREE.Material;
  private mossMat: THREE.Material;
  private bossProps: THREE.Group;

  constructor(
    private world: World,
    private style: StyleModule,
  ) {
    const w = world;
    this.safeMat = style.mat(PAL.lime, { unlit: true, alpha: 0.75, side: THREE.DoubleSide });
    this.safeUsedMat = style.mat(PAL.red, { unlit: true, alpha: 0.6, side: THREE.DoubleSide });
    this.mossMat = style.mat(PAL.violet, { unlit: true, alpha: 0.45 });
    const at = (b: Built, s: Spawn) => {
      b.root.position.set(s.tx * TILE_U + TILE_U / 2, 0, s.ty * TILE_U + TILE_U / 2);
      this.group.add(b.root);
      return b;
    };
    for (const c of w.chests) {
      const b = at(buildModel(style, PROP_SPECS[c.spawn.kind === 'treasure' ? 'treasure' : 'chest']!), c.spawn);
      if (c.opened) b.parts['lid']!.rotation.x = -1.9;
      this.chests.set(c.spawn.id, b);
    }
    for (const k of w.keysOnGround) this.keys.set(k.id, at(buildModel(style, PROP_SPECS['key']!), k));
    for (const d of w.doors) {
      const b = at(buildModel(style, PROP_SPECS['door']!), d);
      // Cửa nằm ngang hay dọc: theo tường kề.
      if (w.grid.isWall(d.tx, d.ty - 1) && w.grid.isWall(d.tx, d.ty + 1)) b.root.rotation.y = Math.PI / 2;
      this.doors.set(d.id, b);
    }
    for (const t of w.traps) this.traps.set(t.spawn.id, { base: at(buildModel(style, PROP_SPECS['spikeBase']!), t.spawn), spikes: at(buildModel(style, PROP_SPECS['spikes']!), t.spawn) });
    const ring = new THREE.RingGeometry(0.55, 0.85, 32).rotateX(-Math.PI / 2);
    for (const s of w.safes) {
      const m = new THREE.Mesh(ring, this.safeMat);
      m.position.set(s.tx * TILE_U + TILE_U / 2, 0.03, s.ty * TILE_U + TILE_U / 2);
      m.userData['noOutline'] = true;
      this.group.add(m);
      this.safes.set(s.id, m);
    }
    for (const e of w.exits) at(buildModel(style, PROP_SPECS['exit']!), e);
    for (const o of w.questObjects) {
      if (o.kind === 'treasure') continue; // đã là rương ẩn
      const key = o.kind === 'light' ? 'lamp' : o.kind === 'cage' ? 'cage' : o.kind === 'supply' ? 'supply' : 'marker';
      this.quest.set(o.id, at(buildModel(style, PROP_SPECS[key]!), o));
    }
    // Bẫy chu kỳ (vùng 2–5; rừng thường không có — vẽ khi có).
    const hz = w.mechs.find((m) => m.id === 'hazard')?.inst as HazardInstance | undefined;
    if (hz) {
      for (const h of hz.list) {
        const b = buildModel(style, PROP_SPECS['rock']!);
        b.root.position.set(toX(h.pos.x), 0, toZ(h.pos.y));
        this.group.add(b.root);
        this.hazards.push(b);
      }
      for (const l of hz.levers) at(buildModel(style, PROP_SPECS['lever']!), l.spawn);
    }
    this.bossProps = new THREE.Group();
    this.group.add(this.bossProps);
  }

  update(now: number, dt: number) {
    const w = this.world;
    // Rương
    for (const c of w.chests) {
      const b = this.chests.get(c.spawn.id);
      if (!b) continue;
      b.root.visible = !c.hidden;
      const lid = b.parts['lid']!;
      lid.rotation.x = lerp(lid.rotation.x, c.opened ? -1.9 : 0, Math.min(1, dt * 8));
    }
    // Chìa
    const alive = new Set(w.keysOnGround.map((k) => k.id));
    for (const [id, b] of this.keys) {
      if (!alive.has(id)) {
        b.root.removeFromParent();
        this.keys.delete(id);
        continue;
      }
      b.root.position.y = 0.6 + Math.sin(now * 0.004) * 0.12;
      b.root.rotation.y += dt * 2;
    }
    // Cửa
    for (const d of w.doors) {
      const b = this.doors.get(d.id);
      if (!b) continue;
      const open = w.grid.get(d.tx, d.ty) !== Tile.Door;
      if (open) b.root.position.y = lerp(b.root.position.y, -2.2, Math.min(1, dt * 4));
      b.root.visible = b.root.position.y > -2.1;
    }
    // Bẫy gai
    for (const t of w.traps) {
      const v = this.traps.get(t.spawn.id);
      if (!v) continue;
      const target = t.phase === 'active' ? 0 : t.phase === 'warn' ? -0.75 : -1.05;
      v.spikes.root.position.y = lerp(v.spikes.root.position.y, target, Math.min(1, dt * (t.phase === 'active' ? 30 : 6)));
      v.base.root.visible = t.phase !== 'hidden' || this.style.id !== 'voxel';
    }
    // Dấu an toàn
    for (const [id, m] of this.safes) {
      m.material = w.usedSafes.has(id) ? this.safeUsedMat : this.safeMat;
      m.scale.setScalar(1 + Math.sin(now * 0.003) * 0.05);
    }
    // Vật nhiệm vụ: xong → đèn sáng / lồng mở (ẩn thanh), còn lại nhấp nháy nhẹ.
    for (const o of w.questObjects) {
      const b = this.quest.get(o.id);
      if (!b) continue;
      const done = w.questDone.has(o.id);
      if (o.kind === 'light') b.parts['light']!.visible = done;
      else if (o.kind === 'cage') b.root.scale.y = lerp(b.root.scale.y, done ? 0.15 : 1, Math.min(1, dt * 5));
      else if (o.kind === 'supply') b.root.visible = !done;
      else b.root.position.y = done ? 0 : Math.sin(now * 0.004) * 0.08;
    }
    // Rêu tối (boss GĐ2)
    if (w.slowTiles.size !== this.moss.size) {
      for (const [i, m] of this.moss) if (!w.slowTiles.has(i)) (m.removeFromParent(), this.moss.delete(i));
      for (const i of w.slowTiles) {
        if (this.moss.has(i)) continue;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(TILE_U * 0.96, TILE_U * 0.96).rotateX(-Math.PI / 2), this.mossMat);
        m.position.set((i % w.grid.w) * TILE_U + TILE_U / 2, 0.02, Math.floor(i / w.grid.w) * TILE_U + TILE_U / 2);
        m.userData['noOutline'] = true;
        this.group.add(m);
        this.moss.set(i, m);
      }
    }
    // Tường kỹ năng (Khiên Neo / Tường Băng)
    const ids = new Set(w.barriers.map((b) => b.id));
    for (const [id, m] of this.barriers) if (!ids.has(id)) (m.removeFromParent(), m.geometry.dispose(), this.barriers.delete(id));
    for (const b of w.barriers) {
      if (this.barriers.has(b.id)) continue;
      const len = Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y) * (TILE_U / TILE);
      const g = new THREE.BoxGeometry(len, 1.2, 0.3);
      const m = new THREE.Mesh(g, this.style.mat(b.fx === 'ice' ? 0x9fe9ff : PAL.cyan, { glow: 1.2, alpha: 0.75 }));
      m.position.set(toX((b.a.x + b.b.x) / 2), 0.6, toZ((b.a.y + b.b.y) / 2));
      m.rotation.y = -Math.atan2(b.b.y - b.a.y, b.b.x - b.a.x);
      m.userData['noOutline'] = true;
      this.group.add(m);
      this.barriers.set(b.id, m);
    }
    // Đồ vật phòng boss (cột tạm, bẫy bào tử…): vẽ đơn giản = khối theo kích thước; dựng lại khi số lượng đổi.
    const boss = w.boss;
    if (boss) {
      const props = boss.allProps(w);
      if (props.length !== this.bossProps.children.length) {
        this.bossProps.clear();
        for (const p of props) {
          const sx = (p.w ?? TILE * 0.8) * (TILE_U / TILE);
          const sz = (p.h ?? TILE * 0.8) * (TILE_U / TILE);
          const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.5, sz), this.style.mat(p.on ? PAL.lime : PAL.stoneDark, { glow: p.on ? 0.8 : 0 }));
          m.position.set(toX(p.x), 0.25, toZ(p.y));
          m.userData['noOutline'] = true;
          this.bossProps.add(m);
        }
      }
    }
  }

  /** Vị trí sim của một spawn (tiện cho hiệu ứng). */
  static pos(s: Spawn) {
    return center(s);
  }
}
