// Diễn viên 3D: đọc trạng thái sim (vị trí nội suy, hướng, state/stateSince) → tư thế thủ tục. Không đổi sim.
import * as THREE from 'three';
import type { BossBase } from '@/sim/boss';
import type { ElementMark } from '@/game/view/elementMarks';
import type { Enemy } from '@/sim/enemy';
import type { Hero } from '@/sim/hero';
import type { Pet } from '@/sim/pet';
import type { Vec } from '@/sim/grid';
import { buildModel, enemySpec, heroSpec, mossBearSpec, petSpec, sharedMat, type Built, type HeroClass } from './models';
import type { StyleModule } from './styles';
import { toX, toZ } from './units';

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);
const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
/** Nhân vật to hơn tỉ lệ sim một chút (đọc rõ trên điện thoại, như ảnh tham chiếu ~1 ô cao). */
const HERO_SCALE = 1.35;
const ENEMY_SCALE = 1.3;

function yawOf(f: Vec) {
  return Math.atan2(f.x, f.y);
}
function lerpAngle(a: number, b: number, k: number) {
  let d = b - a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return a + d * k;
}

/** Lớp chung: nội suy vị trí, xoay mượt, lóe sáng khi trúng đòn. */
abstract class ActorView {
  built: Built;
  root: THREE.Group;
  yaw = 0;
  private flashUntil = 0;
  private flashed = false;
  constructor(
    protected style: StyleModule,
    built: Built,
  ) {
    this.built = built;
    this.root = built.root;
  }
  protected place(prev: Vec, pos: Vec, alpha: number) {
    this.root.position.x = toX(lerp(prev.x, pos.x, alpha));
    this.root.position.z = toZ(lerp(prev.y, pos.y, alpha));
  }
  protected face(f: Vec, k: number) {
    this.yaw = lerpAngle(this.yaw, yawOf(f), k);
    this.root.rotation.y = this.yaw;
  }
  flash(now: number, ms = 90) {
    this.flashUntil = now + ms;
  }
  protected applyFlash(now: number) {
    const on = now < this.flashUntil;
    if (on === this.flashed) return;
    this.flashed = on;
    const mat = on ? sharedMat(this.style, 'flash') : sharedMat(this.style, 'solid');
    for (const m of this.built.solids) m.material = mat;
  }
  part(name: string) {
    return this.built.parts[name];
  }
  dispose() {
    this.root.removeFromParent();
    this.root.traverse((o) => (o as THREE.Mesh).geometry?.dispose?.());
  }
}

// ---------- Anh hùng ----------
export class HeroView3 extends ActorView {
  private walkT = 0;
  constructor(style: StyleModule, cls: HeroClass, hero: Hero) {
    super(style, buildModel(style, heroSpec(cls, hero.weapon, hero.hasShield)));
    this.yaw = yawOf(hero.facing);
    this.root.scale.setScalar(HERO_SCALE);
  }
  update(h: Hero, alpha: number, now: number, dt: number) {
    this.place(h.prev, h.pos, alpha);
    this.face(h.facing, Math.min(1, dt * 16));
    const r = this.root;
    const p = this.built.parts;
    const moving = h.state === 'run';
    this.walkT = moving ? this.walkT + dt * 11 : this.walkT * Math.pow(0.001, dt);
    const sw = Math.sin(this.walkT);
    const legA = moving ? sw * 0.75 : 0;
    p['legL']!.rotation.x = legA;
    p['legR']!.rotation.x = -legA;
    const bob = moving ? Math.abs(Math.sin(this.walkT)) * 0.08 : Math.sin(now * 0.003) * 0.015;
    r.position.y = bob * HERO_SCALE;
    r.rotation.x = 0;
    r.rotation.z = 0;
    const body = p['body']!;
    body.rotation.x = moving ? 0.12 : 0;
    const armL = p['armL']!;
    const armR = p['armR']!;
    let aL = moving ? -sw * 0.6 : 0;
    let aR = moving ? sw * 0.6 : 0;
    const k = clamp01((now - h.stateSince) / 320);
    switch (h.state) {
      case 'attack': {
        const e = ease(k);
        if (h.ranged) {
          aR = -1.45 + Math.sin(k * Math.PI) * 0.25;
          aL = -1.2;
        } else {
          aR = lerp(-2.4, 0.9, e);
          body.rotation.y = lerp(-0.5, 0.35, e);
        }
        break;
      }
      case 'cast':
        aL = aR = -2.5 + Math.sin(now * 0.02) * 0.1;
        break;
      case 'block':
        aL = -1.3;
        body.rotation.y = 0.3;
        break;
      case 'hurt':
        r.rotation.x = -0.28 * (1 - k);
        break;
      case 'down':
        r.rotation.z = Math.PI / 2 - 0.2;
        r.position.y = 0.42 * HERO_SCALE;
        break;
      default:
        break;
    }
    if (h.state !== 'attack' && h.state !== 'block') body.rotation.y = lerpAngle(body.rotation.y, 0, Math.min(1, dt * 10));
    armL.rotation.x = lerpAngle(armL.rotation.x, aL, Math.min(1, dt * 22));
    armR.rotation.x = lerpAngle(armR.rotation.x, aR, Math.min(1, dt * 22));
    const shield = p['shield'];
    if (shield) shield.rotation.y = h.state === 'block' ? -0.6 : 0.15;
    this.applyFlash(now);
    r.visible = !h.removed;
  }
}

// ---------- Quái ----------
export class EnemyView3 extends ActorView {
  private walkT = 0;
  private deadAt = -1;
  readonly kind: string;
  constructor(style: StyleModule, e: Enemy) {
    super(style, buildModel(style, enemySpec(e.def.id, !!e.elite)));
    this.kind = e.def.id;
    this.yaw = yawOf(e.facing);
    this.root.scale.setScalar(ENEMY_SCALE);
  }
  /** Trả true khi đã kết thúc hoạt hình chết (gỡ view). */
  private mark: THREE.Group | null = null;

  /** TECH-103 E3: vòng + hình hệ đặt cạnh mô hình (không là con của `root`) để không nghiêng, co giãn theo hoạt hình. Đứng yên. */
  private updateElement(e: Enemy, mark: ElementMark | null) {
    if (!mark) {
      if (this.mark) this.mark.visible = false;
      return;
    }
    if (!this.mark) {
      this.mark = elementBadge3(mark, e.radius, new THREE.Box3().setFromObject(this.root).max.y);
      this.root.parent?.add(this.mark);
    }
    this.mark.visible = true;
    this.mark.position.set(this.root.position.x, 0, this.root.position.z);
  }

  override dispose() {
    const ring = this.mark?.children[0] as THREE.Mesh | undefined;
    ring?.geometry.dispose();
    (ring?.material as THREE.Material | undefined)?.dispose();
    this.mark?.removeFromParent();
    super.dispose();
  }

  update(e: Enemy, alpha: number, now: number, dt: number, visible: boolean, mark: ElementMark | null = null): boolean {
    const r = this.root;
    const p = this.built.parts;
    if (!e.alive) {
      this.updateElement(e, null);
      if (this.deadAt < 0) this.deadAt = now;
      const k = clamp01((now - this.deadAt) / 450);
      r.scale.setScalar(Math.max(0.01, 1 - k) * ENEMY_SCALE);
      r.position.y = -k * 0.6;
      r.rotation.z = k * 0.8;
      return k >= 1;
    }
    r.visible = visible && !e.hidden;
    this.place(e.prev, e.pos, alpha);
    this.updateElement(e, r.visible ? mark : null);
    this.face(e.state === 'telegraph' || e.state === 'attack' ? e.attackDir : e.facing, Math.min(1, dt * 10));
    const moving = e.state === 'chase' || e.state === 'return' || (e.state === 'idle' && !!e.wanderTarget);
    this.walkT += dt * (moving ? 12 : 2);
    const k = clamp01((now - e.stateSince) / Math.max(1, e.stateUntil - e.stateSince));
    r.rotation.x = 0;
    r.scale.setScalar(ENEMY_SCALE);
    r.position.y = 0;
    if (this.kind === 'moss_wolf') {
      const s = Math.sin(this.walkT) * (moving ? 0.8 : 0);
      p['legFL']!.rotation.x = s;
      p['legBR']!.rotation.x = s;
      p['legFR']!.rotation.x = -s;
      p['legBL']!.rotation.x = -s;
      p['gear']!.rotation.z += dt * (moving ? 10 : 2);
      p['tail']!.rotation.y = Math.sin(now * 0.01) * 0.3;
      if (e.state === 'telegraph') {
        r.position.y = -0.1;
        r.scale.set(1, 0.85, 0.9 + Math.sin(now * 0.03) * 0.05).multiplyScalar(ENEMY_SCALE);
        p['head']!.rotation.x = 0.3;
      } else if (e.state === 'attack') {
        r.scale.set(0.9, 0.9, 1.35).multiplyScalar(ENEMY_SCALE);
        p['head']!.rotation.x = -0.2;
      } else p['head']!.rotation.x = 0;
    } else if (this.kind === 'leaf_beetle') {
      r.position.y = Math.sin(now * 0.006) * 0.06;
      p['legL']!.rotation.z = Math.sin(this.walkT) * 0.3;
      p['legR']!.rotation.z = -Math.sin(this.walkT) * 0.3;
      const can = p['cannon']!;
      if (e.state === 'telegraph') can.scale.setScalar(1 + k * 0.4);
      else if (e.state === 'attack') can.position.z = 0.45 - 0.2 * (1 - k);
      else {
        can.scale.setScalar(1);
        can.position.z = 0.45;
      }
    } else if (this.kind === 'leaf_pangolin') {
      const s = Math.sin(this.walkT) * (moving ? 0.6 : 0);
      p['legFL']!.rotation.x = s;
      p['legBR']!.rotation.x = s;
      p['legFR']!.rotation.x = -s;
      p['legBL']!.rotation.x = -s;
      const open = e.shieldOpenUntil > now;
      const plates = p['plates']!;
      plates.rotation.y = lerp(plates.rotation.y, open ? 1.2 : 0, Math.min(1, dt * 8));
      if (e.state === 'telegraph') r.scale.set(1.08, 0.9, 0.92).multiplyScalar(ENEMY_SCALE);
      else if (e.state === 'attack') r.scale.set(0.95, 0.95, 1.25).multiplyScalar(ENEMY_SCALE);
      p['tail']!.rotation.y = Math.sin(now * 0.008) * 0.4;
    } else r.position.y = Math.sin(now * 0.005) * 0.08;
    if (e.state === 'hurt') r.rotation.x = -0.2 * (1 - k);
    if (e.freezeUntil > now) r.rotation.z = Math.sin(now * 0.05) * 0.06;
    else r.rotation.z = 0;
    this.applyFlash(now);
    return false;
  }
}

/** Hình hệ dùng lại theo hệ (một canvas mỗi hệ). */
const elementTex = new Map<string, THREE.Texture>();
export function elementBadge3(mark: ElementMark, radius: number, top: number): THREE.Group {
  let tex = elementTex.get(mark.el);
  if (!tex) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    g.font = '44px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 6;
    g.strokeStyle = '#14122b';
    g.strokeText(mark.icon, 32, 34);
    g.fillText(mark.icon, 32, 34);
    tex = new THREE.CanvasTexture(c);
    elementTex.set(mark.el, tex);
  }
  const r = toX(radius);
  const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.1, r * 1.45, 24), new THREE.MeshBasicMaterial({ color: mark.color, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  const icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  icon.position.y = top + 0.3;
  icon.scale.setScalar(0.45);
  return new THREE.Group().add(ring, icon);
}

// ---------- Boss Gấu Rêu ----------
export class BossView3 extends ActorView {
  private walkT = 0;
  private deadAt = -1;
  constructor(style: StyleModule, b: BossBase) {
    super(style, buildModel(style, mossBearSpec()));
    this.yaw = yawOf(b.facing);
    this.root.scale.setScalar(0.95);
  }
  update(b: BossBase, alpha: number, now: number, dt: number, visible: boolean) {
    const r = this.root;
    const p = this.built.parts;
    r.visible = visible;
    this.place(b.prev, b.pos, alpha);
    this.face(b.facing, Math.min(1, dt * 5));
    const p2 = b.phase >= 2;
    p['treads']!.visible = !p2;
    p['legL']!.visible = p2;
    p['legR']!.visible = p2;
    const body = p['body']!;
    const head = p['head']!;
    const armL = p['armL']!;
    const armR = p['armR']!;
    const st = b.state;
    const k = clamp01((now - b.stateSince) / Math.max(1, b.stateUntil - b.stateSince));
    const moving = st === 'walk' || st === 'charge';
    this.walkT += dt * (moving ? (st === 'charge' ? 18 : 7) : 1.5);
    body.position.y = (p2 ? 1.0 : 0.6) + (moving ? Math.abs(Math.sin(this.walkT)) * 0.1 : Math.sin(now * 0.002) * 0.04);
    body.rotation.x = 0;
    r.rotation.z = 0;
    r.rotation.x = 0;
    r.position.y = 0;
    head.rotation.x = 0;
    let aL = 0.35;
    let aR = -0.35;
    let xL = 0;
    let xR = 0;
    if (p2) {
      const s = Math.sin(this.walkT) * (moving ? 0.6 : 0);
      p['legL']!.rotation.x = s;
      p['legR']!.rotation.x = -s;
    }
    switch (st) {
      case 'dormant':
        body.position.y -= 0.25;
        head.rotation.x = 0.5;
        break;
      case 'telegraph_charge':
        body.rotation.x = -0.25 * ease(k);
        xL = xR = 0.9 * ease(k);
        break;
      case 'charge':
        body.rotation.x = 0.35;
        xL = xR = 1.2;
        break;
      case 'telegraph_slam':
        xL = xR = -2.4 * ease(k);
        body.rotation.x = -0.15 * ease(k);
        break;
      case 'slam':
        xL = xR = lerp(-2.4, 0.9, ease(Math.min(1, k * 2)));
        body.rotation.x = 0.3;
        break;
      case 'telegraph_cannon':
      case 'vent':
        aL = 1.6;
        aR = -1.6;
        xL = xR = -0.6;
        r.position.y = Math.sin(now * 0.05) * 0.03;
        head.rotation.x = -0.4;
        break;
      case 'stunned':
        r.rotation.z = 0.22;
        head.rotation.z = Math.sin(now * 0.01) * 0.3;
        head.rotation.x = 0.4;
        xL = 0.6;
        xR = 0.6;
        break;
      case 'phase_change': {
        const s = 1 + Math.sin(now * 0.03) * 0.06;
        r.scale.setScalar(0.95 * s);
        aL = 1.2;
        aR = -1.2;
        break;
      }
      case 'defeated': {
        if (this.deadAt < 0) this.deadAt = now;
        const d = clamp01((now - this.deadAt) / 1400);
        r.rotation.x = 1.1 * ease(d);
        r.position.y = -0.5 * d;
        xL = xR = -1.2;
        break;
      }
      default:
        break;
    }
    if (st !== 'phase_change' && st !== 'defeated') r.scale.setScalar(0.95);
    armL.rotation.z = lerpAngle(armL.rotation.z, aL, Math.min(1, dt * 8));
    armR.rotation.z = lerpAngle(armR.rotation.z, aR, Math.min(1, dt * 8));
    armL.rotation.x = lerpAngle(armL.rotation.x, xL, Math.min(1, dt * 10));
    armR.rotation.x = lerpAngle(armR.rotation.x, xR, Math.min(1, dt * 10));
    this.applyFlash(now);
  }
}

// ---------- Pet ----------
export class PetView3 extends ActorView {
  stage: number;
  constructor(style: StyleModule, _pet: Pet, stage = 0) {
    super(style, buildModel(style, petSpec(stage)));
    this.stage = stage;
  }
  update(pet: Pet, alpha: number, now: number, dt: number) {
    this.place(pet.prev, pet.pos, alpha);
    const r = this.root;
    const hover = pet.state === 'alert' ? 1.9 + Math.sin(now * 0.02) * 0.2 : 1.5 + Math.sin(now * 0.004) * 0.12;
    r.position.y = lerp(r.position.y || hover, hover, Math.min(1, dt * 6));
    const dx = pet.pos.x - pet.prev.x;
    const dy = pet.pos.y - pet.prev.y;
    if (dx * dx + dy * dy > 0.01) this.face({ x: dx, y: dy }, Math.min(1, dt * 6));
    const f = Math.sin(now * 0.045) * 0.7;
    this.part('wingL')!.rotation.z = f;
    this.part('wingR')!.rotation.z = -f;
    this.applyFlash(now);
  }
}
