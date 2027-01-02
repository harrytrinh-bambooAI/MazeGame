// Hiệu ứng: vùng cam báo đòn (đọc thẳng `world.dangers` mỗi khung), đạn quái/đạn anh hùng (theo id), tia lửa instanced,
// số sát thương (DOM chiếu qua camera), xu bay về anh hùng, vệt chém, bong bóng khiên, sóng xung kích, vòng kỹ năng.
import * as THREE from 'three';
import type { Vec } from '@/sim/grid';
import { TILE } from '@/sim/grid';
import type { TelegraphShape } from '@/sim/types';
import type { Danger, HeroShot, Projectile, World } from '@/sim/world';
import type { StyleModule } from './styles';
import { PAL, U, toX, toZ } from './units';

const MAX_SPARKS = 320;
const _v = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  size: number;
  r: number;
  g: number;
  b: number;
}

interface Timed {
  obj: THREE.Object3D;
  life: number;
  max: number;
  kind: 'arc' | 'wave' | 'zone' | 'line';
  mat: THREE.Material;
}

export class FxView {
  readonly group = new THREE.Group();
  private tele = new Map<Danger, { g: THREE.Group; fill: THREE.Mesh; inner: THREE.Mesh; start: number; until: number }>();
  private teleFill: THREE.Material;
  private teleEdge: THREE.Material;
  private teleInner: THREE.Material;
  private proj = new Map<number, THREE.Mesh>();
  private shots = new Map<number, THREE.Mesh>();
  private sparkMesh: THREE.InstancedMesh;
  private sparks: Spark[] = [];
  private timed: Timed[] = [];
  private coinList: { m: THREE.Mesh; v: THREE.Vector3; t: number }[] = [];
  private coinGeo: THREE.BufferGeometry;
  private coinMat: THREE.Material;
  private nums: { el: HTMLElement; x: number; y: number; z: number; t: number; max: number; ox?: number; oy?: number; sx: number; sy: number; w: number; h: number; still?: boolean }[] = [];
  private numLayer: HTMLElement;
  private bubble: THREE.Mesh;
  private projMat: THREE.Material;
  private shotMats = new Map<string, THREE.Material>();
  shake = 0;
  reduceMotion = false;

  constructor(
    private world: World,
    private style: StyleModule,
    host: HTMLElement,
  ) {
    const punchy = style.id === 'cel';
    this.teleFill = style.mat(PAL.orange, { unlit: true, alpha: punchy ? 0.42 : 0.34 });
    this.teleEdge = style.mat(PAL.orangeHot, { unlit: true, alpha: 0.95 });
    this.teleInner = style.mat(0xff4a00, { unlit: true, alpha: 0.5 });
    this.sparkMesh = new THREE.InstancedMesh(style.id === 'voxel' ? new THREE.BoxGeometry(0.12, 0.12, 0.12) : new THREE.SphereGeometry(0.075, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), MAX_SPARKS);
    this.sparkMesh.count = 0;
    this.sparkMesh.frustumCulled = false;
    this.sparkMesh.userData['noOutline'] = true;
    this.group.add(this.sparkMesh);
    this.coinGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.06, 12);
    this.coinMat = style.mat(PAL.gold, { glow: 0.8, metal: true });
    this.projMat = style.mat(PAL.lime, { glow: 2.2 });
    this.bubble = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 14), style.mat(PAL.cyan, { glow: 0.8, alpha: 0.3 }));
    this.bubble.visible = false;
    this.bubble.userData['noOutline'] = true;
    this.group.add(this.bubble);
    this.numLayer = document.createElement('div');
    this.numLayer.className = 'r3d-nums';
    host.appendChild(this.numLayer);
  }

  // ---------- vùng cam ----------
  private shapeMesh(s: TelegraphShape): { fill: THREE.Mesh; edge: THREE.Mesh; inner: THREE.Mesh; rot: number; cx: number; cz: number } {
    let fillG: THREE.BufferGeometry;
    let edgeG: THREE.BufferGeometry;
    let rot = 0;
    let cx = toX(s.from.x);
    let cz = toZ(s.from.y);
    const R = (r: number) => r * U;
    switch (s.type) {
      case 'circle':
        fillG = new THREE.CircleGeometry(R(s.radius), 40);
        edgeG = new THREE.RingGeometry(R(s.radius) * 0.9, R(s.radius), 40);
        break;
      case 'ring': {
        const n = s.gap?.count ?? 1;
        if (s.gap) {
          const gapRad = (s.gap.deg * Math.PI) / 180;
          const base = Math.atan2(-s.gap.dir.y, s.gap.dir.x); // trục y sim ngược chiều y hình 2D
          const seg = (Math.PI * 2) / n;
          const parts: THREE.BufferGeometry[] = [];
          const edges: THREE.BufferGeometry[] = [];
          for (let i = 0; i < n; i++) {
            const start = base + i * seg + gapRad / 2;
            const len = seg - gapRad;
            parts.push(new THREE.RingGeometry(R(s.inner), R(s.radius), 32, 1, start, len));
            edges.push(new THREE.RingGeometry(R(s.radius) * 0.94, R(s.radius), 32, 1, start, len));
          }
          fillG = mergeSimple(parts);
          edgeG = mergeSimple(edges);
        } else {
          fillG = new THREE.RingGeometry(R(s.inner), R(s.radius), 48);
          edgeG = new THREE.RingGeometry(R(s.radius) * 0.94, R(s.radius), 48);
        }
        break;
      }
      case 'fan': {
        const arc = (s.arcDeg * Math.PI) / 180;
        fillG = new THREE.CircleGeometry(R(s.radius), 32, -arc / 2, arc);
        edgeG = new THREE.RingGeometry(R(s.radius) * 0.92, R(s.radius), 32, 1, -arc / 2, arc);
        rot = -Math.atan2(s.dir.y, s.dir.x);
        break;
      }
      default: {
        // lane / aim
        const len = R(s.length);
        const wid = s.type === 'lane' ? R(s.width) : R(TILE * 0.3);
        fillG = new THREE.PlaneGeometry(len, wid).translate(len / 2, 0, 0);
        edgeG = new THREE.PlaneGeometry(len, wid).translate(len / 2, 0, 0);
        rot = -Math.atan2(s.dir.y, s.dir.x);
        break;
      }
    }
    fillG.rotateX(-Math.PI / 2);
    edgeG.rotateX(-Math.PI / 2);
    const fill = new THREE.Mesh(fillG, this.teleFill);
    const edge = new THREE.Mesh(edgeG, this.teleEdge);
    const inner = new THREE.Mesh(fillG, this.teleInner);
    edge.position.y = 0.012;
    inner.position.y = 0.006;
    if (s.type === 'lane' || s.type === 'aim') {
      edge.scale.set(1, 1, 0.12);
      edge.position.y = 0.02;
    }
    for (const m of [fill, edge, inner]) m.userData['noOutline'] = true;
    return { fill, edge, inner, rot, cx, cz };
  }

  private syncTelegraphs(now: number) {
    const w = this.world;
    const live = new Set(w.dangers);
    for (const [d, t] of this.tele) {
      if (live.has(d)) continue;
      t.g.removeFromParent();
      t.fill.geometry.dispose();
      this.tele.delete(d);
    }
    for (const d of w.dangers) {
      let t = this.tele.get(d);
      if (!t) {
        const s = this.shapeMesh(d.shape);
        const g = new THREE.Group();
        g.add(s.fill, s.edge, s.inner);
        g.position.set(s.cx, 0.035, s.cz);
        g.rotation.y = s.rot;
        g.renderOrder = 5;
        this.group.add(g);
        t = { g, fill: s.fill, inner: s.inner, start: now, until: d.until };
        this.tele.set(d, t);
      }
      const k = Math.max(0, Math.min(1, (now - t.start) / Math.max(1, t.until - t.start)));
      t.inner.scale.setScalar(Math.max(0.02, k));
      (this.teleFill as THREE.MeshBasicMaterial).opacity = 0.32 + 0.12 * Math.sin(now * 0.02);
    }
  }

  // ---------- đạn ----------
  private syncProjectiles(list: readonly Projectile[], alpha: number) {
    const ids = new Set<number>();
    for (const p of list) {
      ids.add(p.id);
      let m = this.proj.get(p.id);
      if (!m) {
        m = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.16, p.radius * U), 10, 8), this.projMat);
        m.userData['noOutline'] = true;
        this.group.add(m);
        this.proj.set(p.id, m);
      }
      m.position.set(toX(lerp(p.prev.x, p.pos.x, alpha)), 0.7, toZ(lerp(p.prev.y, p.pos.y, alpha)));
      m.rotation.y += 0.2;
    }
    for (const [id, m] of this.proj) if (!ids.has(id)) (m.removeFromParent(), m.geometry.dispose(), this.proj.delete(id));
  }

  private shotMat(fx: string) {
    let m = this.shotMats.get(fx);
    if (!m) {
      const col = fx.startsWith('fire') ? PAL.orangeHot : fx.startsWith('light') ? PAL.gold : fx.startsWith('arrow') || fx.startsWith('bolt') ? 0xcfffd0 : PAL.cyan;
      m = this.style.mat(col, { glow: 2.4 });
      this.shotMats.set(fx, m);
    }
    return m;
  }

  private syncShots(list: readonly HeroShot[], alpha: number) {
    const ids = new Set<number>();
    for (const s of list) {
      ids.add(s.id);
      let m = this.shots.get(s.id);
      if (!m) {
        const arrow = s.fx.startsWith('arrow') || s.fx.startsWith('bolt');
        const g = arrow ? new THREE.ConeGeometry(0.1, 0.8, 6).rotateX(Math.PI / 2) : new THREE.SphereGeometry(Math.max(0.18, s.radius * U), 10, 8);
        m = new THREE.Mesh(g, this.shotMat(s.fx));
        m.userData['noOutline'] = true;
        this.group.add(m);
        this.shots.set(s.id, m);
      }
      m.position.set(toX(lerp(s.prev.x, s.pos.x, alpha)), 0.8, toZ(lerp(s.prev.y, s.pos.y, alpha)));
      m.rotation.y = Math.atan2(s.vel.x, s.vel.y);
      if (!m.geometry.type.startsWith('Cone')) m.rotation.x += 0.15;
    }
    for (const [id, m] of this.shots) if (!ids.has(id)) (m.removeFromParent(), m.geometry.dispose(), this.shots.delete(id));
  }

  // ---------- tia lửa ----------
  burst(px: number, py: number, color: number, n = 12, speed = 4.5, y = 0.7) {
    _c.set(color);
    const x = toX(px);
    const z = toZ(py);
    for (let i = 0; i < n; i++) {
      if (this.sparks.length >= MAX_SPARKS) this.sparks.shift();
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.5 + Math.random());
      const up = 1.5 + Math.random() * 3;
      this.sparks.push({ x, y, z, vx: Math.cos(a) * sp, vy: up, vz: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.3, max: 0.7, size: 0.7 + Math.random() * 0.8, r: _c.r, g: _c.g, b: _c.b });
    }
  }

  private updateSparks(dt: number) {
    const list = this.sparks;
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i]!;
      s.life -= dt;
      if (s.life <= 0) {
        list.splice(i, 1);
        continue;
      }
      s.vy -= 12 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      if (s.y < 0.05) {
        s.y = 0.05;
        s.vy *= -0.4;
        s.vx *= 0.6;
        s.vz *= 0.6;
      }
    }
    const mesh = this.sparkMesh;
    _q.identity();
    list.forEach((s, i) => {
      _s.setScalar(s.size * Math.max(0.05, s.life / s.max));
      _m.compose(_v.set(s.x, s.y, s.z), _q, _s);
      mesh.setMatrixAt(i, _m);
      mesh.setColorAt(i, _c.setRGB(s.r, s.g, s.b));
    });
    mesh.count = list.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  // ---------- số sát thương ----------
  /** `still`: dấu hệ khi giảm chuyển động — không bay lên, không mờ dần. */
  number(px: number, py: number, text: string | HTMLElement, color: string, big = false, still = false) {
    if (this.nums.length > 28) this.nums.shift()!.el.remove();
    const el = document.createElement('div');
    el.className = `r3d-num${big ? ' big' : ''}`;
    if (typeof text === 'string') el.textContent = text;
    else el.append(text); // icon khung atlas (sao choáng K-643)
    el.style.color = color;
    this.numLayer.appendChild(el);
    this.nums.push({ el, x: toX(px), y: 1.4, z: toZ(py), t: 0, max: big ? 1.1 : 0.85, sx: 0, sy: 0, w: 0, h: 0, still });
  }

  private updateNumbers(dt: number, camera: THREE.Camera, w: number, h: number) {
    for (let i = this.nums.length - 1; i >= 0; i--) {
      const n = this.nums[i]!;
      n.t += dt;
      if (n.t >= n.max) {
        n.el.remove();
        this.nums.splice(i, 1);
        continue;
      }
      _v.set(n.x, n.y + (n.still ? 0 : n.t * 1.6), n.z).project(camera);
      const px = ((_v.x + 1) / 2) * w, py = ((1 - _v.y) / 2) * h;
      // K-251229-378 (luật 14): số mới xếp so le (ngang trước, rồi lên hàng) để không che số đang bay, như FxView 2D.
      if (n.ox === undefined) {
        n.w = n.el.offsetWidth;
        n.h = n.el.offsetHeight;
        const others = this.nums.filter((o) => o !== n && o.ox !== undefined);
        n.ox = 0;
        n.oy = 0;
        slot: for (let r = 0; r < 6; r++) {
          for (const c of [0, 1, -1, 2, -2, 3, -3]) {
            const cx = px + c * (n.w + 6), cy = py - r * (n.h + 4);
            if (others.every((o) => Math.abs(cx - o.sx) >= (n.w + o.w) / 2 + 4 || Math.abs(cy - o.sy) >= (n.h + o.h) / 2 + 2)) {
              n.ox = cx - px;
              n.oy = cy - py;
              break slot;
            }
          }
        }
      }
      n.sx = px + n.ox;
      n.sy = py + n.oy!;
      n.el.style.transform = `translate(${n.sx.toFixed(0)}px, ${n.sy.toFixed(0)}px) translate(-50%, -50%)`;
      n.el.style.opacity = n.still ? '1' : String(Math.max(0, 1 - n.t / n.max));
    }
  }

  // ---------- xu ----------
  coins(px: number, py: number, n: number) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this.coinGeo, this.coinMat);
      m.position.set(toX(px), 0.6, toZ(py));
      m.rotation.x = 1.2;
      m.userData['noOutline'] = true;
      this.group.add(m);
      this.coinList.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 4, 4 + Math.random() * 2, (Math.random() - 0.5) * 4), t: 0 });
    }
  }

  private updateCoins(dt: number, hero: Vec) {
    const hx = toX(hero.x);
    const hz = toZ(hero.y);
    for (let i = this.coinList.length - 1; i >= 0; i--) {
      const c = this.coinList[i]!;
      c.t += dt;
      const toH = _v.set(hx, 0.9, hz).sub(c.m.position);
      const d = toH.length();
      if (c.t > 0.5 && d < 3.5) c.m.position.addScaledVector(toH.normalize(), dt * 12);
      else {
        c.v.y -= 14 * dt;
        c.m.position.addScaledVector(c.v, dt);
        if (c.m.position.y < 0.15) {
          c.m.position.y = 0.15;
          c.v.multiplyScalar(0.4);
          c.v.y = Math.abs(c.v.y) * 0.4;
        }
      }
      c.m.rotation.y += dt * 6;
      if ((d < 0.5 && c.t > 0.5) || c.t > 4) {
        c.m.removeFromParent();
        this.coinList.splice(i, 1);
      }
    }
  }

  // ---------- hiệu ứng có thời hạn ----------
  private addTimed(obj: THREE.Object3D, mat: THREE.Material, life: number, kind: Timed['kind']) {
    obj.userData['noOutline'] = true;
    this.group.add(obj);
    this.timed.push({ obj, life, max: life, kind, mat });
  }

  swing(px: number, py: number, facing: Vec, color = 0xc9fbff) {
    const g = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 6, 24, Math.PI * 0.95), this.style.mat(color, { unlit: true, alpha: 0.95 }));
    arc.rotation.set(-Math.PI / 2, 0, -0.975 * Math.PI);
    g.add(arc);
    g.position.set(toX(px), 0.85, toZ(py));
    g.rotation.y = Math.atan2(facing.x, facing.y);
    this.addTimed(g, arc.material as THREE.Material, 0.18, 'arc');
  }

  shockwave(px: number, py: number, radiusPx: number, color = 0xffd08a) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 40).rotateX(-Math.PI / 2), this.style.mat(color, { unlit: true, alpha: 0.9, side: THREE.DoubleSide }));
    m.position.set(toX(px), 0.06, toZ(py));
    m.userData['r'] = radiusPx * U;
    this.addTimed(m, m.material as THREE.Material, 0.45, 'wave');
  }

  zone(px: number, py: number, radiusPx: number, ms: number, color: number) {
    const r = radiusPx * U;
    const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.85, r, 40).rotateX(-Math.PI / 2), this.style.mat(color, { unlit: true, alpha: 0.7, side: THREE.DoubleSide }));
    m.position.set(toX(px), 0.05, toZ(py));
    this.addTimed(m, m.material as THREE.Material, Math.max(0.3, ms / 1000), 'zone');
  }

  line(ax: number, ay: number, bx: number, by: number, color: number, width = 0.25, ms = 300) {
    const len = Math.hypot(bx - ax, by - ay) * U;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, width, width), this.style.mat(color, { unlit: true, alpha: 0.9 }));
    m.position.set(toX((ax + bx) / 2), 0.8, toZ((ay + by) / 2));
    m.rotation.y = -Math.atan2(by - ay, bx - ax);
    this.addTimed(m, m.material as THREE.Material, ms / 1000, 'line');
  }

  private updateTimed(dt: number) {
    for (let i = this.timed.length - 1; i >= 0; i--) {
      const t = this.timed[i]!;
      t.life -= dt;
      const k = 1 - t.life / t.max;
      const mat = t.mat as THREE.MeshBasicMaterial;
      if (t.kind === 'arc') {
        mat.opacity = Math.max(0, 1 - k);
        t.obj.scale.setScalar(1 + k * 0.6);
      } else if (t.kind === 'wave') {
        const r = t.obj.userData['r'] as number;
        t.obj.scale.setScalar(0.4 + k * r * 1.1);
        mat.opacity = 0.9 * (1 - k);
      } else if (t.kind === 'zone') mat.opacity = 0.7 * (1 - k * k);
      else mat.opacity = 0.9 * (1 - k);
      if (t.life <= 0) {
        t.obj.removeFromParent();
        this.timed.splice(i, 1);
      }
    }
  }

  /** Mỗi khung hình. `alpha` nội suy; `camera`/`w`/`h` để chiếu số. */
  update(now: number, dt: number, alpha: number, camera: THREE.Camera, w: number, h: number) {
    const world = this.world;
    this.syncTelegraphs(now);
    this.syncProjectiles(world.projectiles, alpha);
    this.syncShots(world.heroShots, alpha);
    this.updateSparks(dt);
    this.updateTimed(dt);
    const hero = world.hero;
    this.updateCoins(dt, hero.pos);
    this.updateNumbers(dt, camera, w, h);
    const shield = hero.starShieldUntil > now || hero.gearShield > 0;
    this.bubble.visible = shield;
    if (shield) {
      this.bubble.position.set(toX(hero.pos.x), 0.9, toZ(hero.pos.y));
      this.bubble.scale.setScalar(1 + Math.sin(now * 0.008) * 0.04);
    }
    this.shake = Math.max(0, this.shake - dt * 1.8);
  }

  dispose() {
    this.numLayer.remove();
    this.group.removeFromParent();
  }
}

function lerp(a: number, b: number, k: number) {
  return a + (b - a) * k;
}

function mergeSimple(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (const g of list) {
    const base = pos.length / 3;
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) pos.push(p.getX(i), p.getY(i), p.getZ(i));
    const ix = g.index!;
    for (let i = 0; i < ix.count; i++) idx.push(base + ix.getX(i));
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setIndex(idx);
  out.computeVertexNormals();
  return out;
}
