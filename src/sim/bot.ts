// Bot tự chơi (kiểm thử màn chơi): đi theo BFS tới mục tiêu gần nhất (chìa → cửa → rương → lối thoát),
// đánh quái chặn đường. Không gian lận: dùng đúng HeroInput như người chơi.
import { Grid, Tile, TILE, type Vec } from './grid';
import type { HeroInput } from './types';
import { center, type World } from './world';

export interface BotOptions {
  /** Có mở hết rương không (mặc định có). */
  chests?: boolean;
}

export class Bot {
  private interactToggle = false;
  private lastPos: Vec = { x: 0, y: 0 };
  private stuckTicks = 0;
  private wiggle = 0;

  constructor(
    private w: World,
    private opts: BotOptions = {},
  ) {}

  private bfsNext(goals: { tx: number; ty: number }[], allowGoalSolid: boolean): { next: Vec; goal: { tx: number; ty: number }; dist: number } | null {
    const g = this.w.grid;
    const h = this.w.hero;
    const sx = Grid.tileOf(h.pos.x);
    const sy = Grid.tileOf(h.pos.y);
    const goalSet = new Map(goals.map((p) => [p.ty * g.w + p.tx, p]));
    const prev = new Int32Array(g.w * g.h).fill(-2);
    const q = [sy * g.w + sx];
    prev[q[0]!] = -1;
    for (let head = 0; head < q.length; head++) {
      const cur = q[head]!;
      const goal = goalSet.get(cur);
      if (goal) {
        let node = cur;
        let dist = 0;
        while (prev[node] !== -1 && prev[prev[node]!] !== -1) {
          node = prev[node]!;
          dist++;
        }
        const nx = node % g.w;
        const ny = (node - nx) / g.w;
        return { next: { x: nx * TILE + TILE / 2, y: ny * TILE + TILE / 2 }, goal, dist };
      }
      const x = cur % g.w;
      const y = (cur - x) / g.w;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const nx = x + dx;
        const ny = y + dy;
        const ni = ny * g.w + nx;
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h || prev[ni] !== -2) continue;
        if (g.isSolid(nx, ny) && !(allowGoalSolid && goalSet.has(ni))) continue;
        prev[ni] = cur;
        q.push(ni);
      }
    }
    return null;
  }

  input(): HeroInput {
    const w = this.w;
    const h = w.hero;
    if (h.state === 'down') return { mx: 0, my: 0, attack: false, interact: false };
    this.interactToggle = !this.interactToggle;

    // 1. Đánh quái ở gần (trong tầm nhìn).
    let target = null as null | { pos: Vec; d: number };
    for (const e of w.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y);
      if (d < 3 * TILE && (!target || d < target.d) && w.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y)) target = { pos: e.pos, d };
    }
    if (target) {
      const dx = target.pos.x - h.pos.x;
      const dy = target.pos.y - h.pos.y;
      const len = Math.hypot(dx, dy) || 1;
      const close = target.d < 80;
      return { mx: close ? dx / len * 0.2 : dx / len, my: close ? dy / len * 0.2 : dy / len, attack: target.d < 95, interact: false };
    }

    // 2. Mục tiêu theo thứ tự ưu tiên.
    const keys = w.keysOnGround.map((k) => ({ tx: k.tx, ty: k.ty }));
    const doors = h.keys > 0 ? w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door) : [];
    const chests = this.opts.chests === false ? [] : w.chests.filter((c) => !c.opened).map((c) => c.spawn);
    let plan = this.bfsNext(keys, false) ?? this.bfsNext(doors, true) ?? this.bfsNext(chests, false);
    if (!plan) plan = this.bfsNext(w.exits, false);
    if (!plan) return { mx: 0, my: 0, attack: false, interact: false };

    const goalC = center(plan.goal);
    const near = Math.hypot(goalC.x - h.pos.x, goalC.y - h.pos.y) < TILE * 1.1;
    const aim = plan.dist === 0 ? goalC : plan.next;
    let dx = aim.x - h.pos.x;
    let dy = aim.y - h.pos.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;

    // Chống kẹt: đứng yên lâu thì lắc ngang.
    if (Math.hypot(h.pos.x - this.lastPos.x, h.pos.y - this.lastPos.y) < 0.5) this.stuckTicks++;
    else this.stuckTicks = 0;
    this.lastPos = { ...h.pos };
    if (this.stuckTicks > 30) this.wiggle = 20;
    if (this.wiggle > 0) {
      this.wiggle--;
      return { mx: -dy, my: dx, attack: false, interact: false };
    }
    return { mx: near && plan.dist === 0 ? dx * 0.3 : dx, my: near && plan.dist === 0 ? dy * 0.3 : dy, attack: false, interact: near && this.interactToggle };
  }
}
