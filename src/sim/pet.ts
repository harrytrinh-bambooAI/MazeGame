// Pet đồng hành (Design/02-nhan-vat/4-pet; PET-01 chốt 2026-10-24: Tí Tách là pet thứ 4). Chức năng cốt lõi giống nhau,
// khác cách di chuyển: Drone bay xuyên góc tường; Cáo chạy theo đường, tụt xa thì dịch chuyển bắt kịp; Rùa trôi chậm bên cạnh;
// Tí Tách bay phía trước như dẫn đường. Chung: cộng vùng sáng, báo bí mật gần ("!"), tia hỗ trợ nhẹ.
// Số liệu ở content `pets.json` [cân bằng].
import type { PetDef } from '@/content';
import { BUFF_PICKUP_PAD, type BuffDrop } from './buffs';
import { Grid, TILE, type Vec } from './grid';
import type { World } from './world';

export type PetKind = string;

export const PET_SECRET_TILES = 5;
const BEAM_EVERY_MS = 2500;
const BEAM_RANGE = 4 * TILE;
const TELEPORT_TILES = 6;
/** #55c (PD-1120): pet chỉ đi nhặt vật bổ trợ cách chủ không quá ngần này ô. */
const PET_LOOT_TILES = 3;
const RADIUS = 10;

export class Pet {
  pos: Vec;
  prev: Vec;
  facing4: 'down' | 'side' | 'up' = 'down';
  flipX = false;
  moving = false;
  state: 'follow' | 'alert' | 'beam' = 'follow';
  stateUntil = 0;
  private nextBeamAt = 0;
  private alerted = new Set<string>();

  constructor(
    readonly kind: PetKind,
    start: Vec,
    readonly def: PetDef,
    /** Chỗ của chủ (mỗi anh hùng một pet; pet không thu hút quái). */
    readonly ownerSeat = 0,
  ) {
    this.pos = { ...start };
    this.prev = { ...start };
  }

  update(w: World, dt: number) {
    const h = w.heroes[this.ownerSeat]!;
    const d = this.def;
    // Điểm muốn đứng: sau lưng / bên cạnh anh hùng.
    const target = {
      x: h.pos.x - h.facing.x * d.behind * TILE + -h.facing.y * d.side * TILE,
      y: h.pos.y - h.facing.y * d.behind * TILE + h.facing.x * d.side * TILE,
    };
    const farFromHero = Math.hypot(h.pos.x - this.pos.x, h.pos.y - this.pos.y) > TELEPORT_TILES * TILE;
    // Vật đang nhắm chọn lại mỗi nhịp: không nhớ gì thêm nên đổi chủ phòng hay nối lại không cần đồng bộ.
    const loot = w.petPickup && !farFromHero && !h.removed ? this.lootTarget(w) : null;
    const to = loot ?? target;
    const dx = to.x - this.pos.x;
    const dy = to.y - this.pos.y;
    const dist = Math.hypot(dx, dy);
    if (!d.flies && (farFromHero || (!loot && dist > 2 * TILE && !w.grid.lineOfSight(this.pos.x, this.pos.y, h.pos.x, h.pos.y) && this.kind === 'turtle'))) {
      // Bắt kịp bằng vệt sáng dịch chuyển.
      this.pos = { x: h.pos.x - h.facing.x * TILE * 0.5, y: h.pos.y - h.facing.y * TILE * 0.5 };
      if (w.grid.isSolid(Grid.tileOf(this.pos.x), Grid.tileOf(this.pos.y))) this.pos = { ...h.pos };
      this.prev = { ...this.pos };
      w.emit({ type: 'petTeleport', x: this.pos.x, y: this.pos.y });
    } else if (dist > 6) {
      const step = Math.min(dist, ((dist > 2 * TILE ? d.speed * 1.4 : d.speed) * dt) / 1000);
      let goal: Vec = to;
      if (!loot && this.kind === 'fox' && !w.grid.clearPath(this.pos, target, RADIUS)) goal = w.flow.nextStep(this.pos.x, this.pos.y) ?? target;
      const gx = goal.x - this.pos.x;
      const gy = goal.y - this.pos.y;
      const gl = Math.hypot(gx, gy) || 1;
      if (d.flies) {
        this.pos.x += (gx / gl) * step;
        this.pos.y += (gy / gl) * step;
      } else w.grid.moveCircle(this.pos, RADIUS, (gx / gl) * step, (gy / gl) * step);
      this.face(gx, gy);
      this.moving = true;
    } else this.moving = false;

    if (loot && Math.hypot(loot.x - this.pos.x, loot.y - this.pos.y) <= RADIUS + BUFF_PICKUP_PAD) w.takeBuff(h, w.buffDrops.indexOf(loot));

    const now = w.time;
    if (now >= this.stateUntil) this.state = 'follow';
    this.detectSecrets(w);
    // Tia hỗ trợ nhẹ vào quái gần (không thay người chơi đánh).
    if (now >= this.nextBeamAt) {
      const e = w.enemies.find(
        (x) => x.alive && x.aggro && Math.hypot(x.pos.x - this.pos.x, x.pos.y - this.pos.y) < BEAM_RANGE && w.grid.lineOfSight(this.pos.x, this.pos.y, x.pos.x, x.pos.y),
      );
      if (e) {
        this.nextBeamAt = now + BEAM_EVERY_MS;
        this.state = 'beam';
        this.stateUntil = now + 400;
        this.face(e.pos.x - this.pos.x, e.pos.y - this.pos.y);
        w.emit({ type: 'petBeam', fromX: this.pos.x, fromY: this.pos.y, toX: e.pos.x, toY: e.pos.y });
        w.hitEnemy(e, Math.max(1, Math.round(h.atk * 0.25)), this.pos, 60, 30, { seat: this.ownerSeat, noCrit: true, shadow: true, noKit: true }); // đòn pet coi như bóng: không đòn hiểm, không phá ẩn chủ
      }
    }
  }

  /**
   * Vật bổ trợ gần pet nhất trong số: cách chủ ≤ 3 ô, không bạn nào còn đi được đứng gần nó hơn chủ (PD-1123),
   * và pet đi bộ phải tới thẳng được (không lao vào tường). Chìa, rương, thùng vật tư, manh mối không nằm trong danh sách này.
   */
  private lootTarget(w: World): BuffDrop | null {
    const owner = w.heroes[this.ownerSeat]!;
    let best: BuffDrop | null = null;
    let bestD = Infinity;
    for (const drop of w.buffDrops) {
      const mine = Math.hypot(drop.x - owner.pos.x, drop.y - owner.pos.y);
      if (mine > PET_LOOT_TILES * TILE) continue;
      if (w.heroes.some((o) => o !== owner && !o.removed && o.state !== 'down' && Math.hypot(drop.x - o.pos.x, drop.y - o.pos.y) < mine)) continue;
      const near = Math.hypot(drop.x - this.pos.x, drop.y - this.pos.y);
      if (near >= bestD || (!this.def.flies && !w.grid.clearPath(this.pos, drop, RADIUS))) continue;
      best = drop;
      bestD = near;
    }
    return best;
  }

  /** Báo hướng bí mật gần (rương chưa mở, mảnh bản đồ, thùng vật tư) — chỉ báo, không tự mở. */
  private detectSecrets(w: World) {
    const r = PET_SECRET_TILES * TILE;
    const owner = w.heroes[this.ownerSeat]!;
    const near = (t: { tx: number; ty: number }) => Math.hypot(t.tx * TILE + TILE / 2 - owner.pos.x, t.ty * TILE + TILE / 2 - owner.pos.y) < r;
    const secrets = [
      ...w.chests.filter((c) => !c.opened && !c.hidden).map((c) => c.spawn),
      ...w.questObjects.filter((o) => (o.kind === 'clue' || o.kind === 'supply') && !w.questDone.has(o.id)),
    ];
    for (const s of secrets) {
      if (this.alerted.has(s.id) || !near(s)) continue;
      this.alerted.add(s.id);
      this.state = 'alert';
      this.stateUntil = w.time + 900;
      w.emit({ type: 'petAlert', x: this.pos.x, y: this.pos.y, targetX: s.tx * TILE + TILE / 2, targetY: s.ty * TILE + TILE / 2 });
      return;
    }
  }

  private face(dx: number, dy: number) {
    if (Math.abs(dx) >= Math.abs(dy) * 0.6) {
      this.facing4 = 'side';
      this.flipX = dx < 0;
    } else this.facing4 = dy < 0 ? 'up' : 'down';
  }
}
