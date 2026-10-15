// Pet đồng hành (Design/02-nhan-vat/4-pet, DECISIONS: 3 pet người chơi tự chọn, chức năng cốt lõi giống nhau).
// Khác nhau ở cách di chuyển: Drone bay xuyên góc tường; Cáo chạy theo đường, tụt xa thì dịch chuyển bắt kịp;
// Rùa trôi chậm bên cạnh. Chung: cộng vùng sáng, báo bí mật gần ("!"), tia hỗ trợ nhẹ. Số liệu [cân bằng].
import { Grid, TILE, type Vec } from './grid';
import type { World } from './world';

export type PetKind = 'drone' | 'fox' | 'turtle';

export const PET_DEFS: Record<PetKind, { name: string; speed: number; light: number; flies: boolean; side: number; behind: number }> = {
  drone: { name: 'Drone Đom Đóm', speed: 260, light: 2.5, flies: true, side: 0.6, behind: 0.7 },
  fox: { name: 'Cáo Máy Đèn Lồng', speed: 250, light: 2.5, flies: false, side: 0, behind: 1 },
  turtle: { name: 'Rùa Pha Lê Hộ Tống', speed: 150, light: 3.5, flies: false, side: 1, behind: 0.2 },
};

export const PET_SECRET_TILES = 5;
const BEAM_EVERY_MS = 2500;
const BEAM_RANGE = 4 * TILE;
const TELEPORT_TILES = 6;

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
  ) {
    this.pos = { ...start };
    this.prev = { ...start };
  }

  get def() {
    return PET_DEFS[this.kind];
  }

  update(w: World, dt: number) {
    const h = w.hero;
    const d = this.def;
    // Điểm muốn đứng: sau lưng / bên cạnh anh hùng.
    const target = {
      x: h.pos.x - h.facing.x * d.behind * TILE + -h.facing.y * d.side * TILE,
      y: h.pos.y - h.facing.y * d.behind * TILE + h.facing.x * d.side * TILE,
    };
    const dx = target.x - this.pos.x;
    const dy = target.y - this.pos.y;
    const dist = Math.hypot(dx, dy);
    const farFromHero = Math.hypot(h.pos.x - this.pos.x, h.pos.y - this.pos.y) > TELEPORT_TILES * TILE;
    if (!d.flies && (farFromHero || (dist > 2 * TILE && !w.grid.lineOfSight(this.pos.x, this.pos.y, h.pos.x, h.pos.y) && this.kind === 'turtle'))) {
      // Bắt kịp bằng vệt sáng dịch chuyển.
      this.pos = { x: h.pos.x - h.facing.x * TILE * 0.5, y: h.pos.y - h.facing.y * TILE * 0.5 };
      if (w.grid.isSolid(Grid.tileOf(this.pos.x), Grid.tileOf(this.pos.y))) this.pos = { ...h.pos };
      this.prev = { ...this.pos };
      w.emit({ type: 'petTeleport', x: this.pos.x, y: this.pos.y });
    } else if (dist > 6) {
      const step = Math.min(dist, ((dist > 2 * TILE ? d.speed * 1.4 : d.speed) * dt) / 1000);
      let goal = target;
      if (this.kind === 'fox' && !w.grid.clearPath(this.pos, target, 10)) goal = w.flow.nextStep(this.pos.x, this.pos.y) ?? target;
      const gx = goal.x - this.pos.x;
      const gy = goal.y - this.pos.y;
      const gl = Math.hypot(gx, gy) || 1;
      if (d.flies) {
        this.pos.x += (gx / gl) * step;
        this.pos.y += (gy / gl) * step;
      } else w.grid.moveCircle(this.pos, 10, (gx / gl) * step, (gy / gl) * step);
      this.face(gx, gy);
      this.moving = true;
    } else this.moving = false;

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
        w.hitEnemy(e, Math.max(1, Math.round(h.atk * 0.25)), this.pos, 60, 30);
      }
    }
  }

  /** Báo hướng bí mật gần (rương chưa mở, mảnh bản đồ, thùng vật tư) — chỉ báo, không tự mở. */
  private detectSecrets(w: World) {
    const r = PET_SECRET_TILES * TILE;
    const near = (t: { tx: number; ty: number }) => Math.hypot(t.tx * TILE + TILE / 2 - w.hero.pos.x, t.ty * TILE + TILE / 2 - w.hero.pos.y) < r;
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
