// Bot tự chơi (kiểm thử màn chơi): đi theo BFS tới mục tiêu gần nhất (chìa → cửa → rương → lối thoát),
// đánh quái chặn đường. Không gian lận: dùng đúng HeroInput như người chơi.
import type { Enemy } from './enemy';
import { isComplete, questLogic } from './quests';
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

    // 0. Boss: né vùng cam trước, đánh khi an toàn.
    const boss = w.boss;
    if (boss?.alive && boss.state !== 'dormant') return this.fightBoss();

    // 1. Đánh quái ở gần (trong tầm nhìn).
    let target = null as null | { pos: Vec; d: number; enemy: Enemy };
    for (const e of w.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y);
      if (d < 3 * TILE && (!target || d < target.d) && w.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y)) target = { pos: e.pos, d, enemy: e };
    }
    if (target) {
      const dx = target.pos.x - h.pos.x;
      const dy = target.pos.y - h.pos.y;
      const len = Math.hypot(dx, dy) || 1;
      const skill = h.skills.K && h.mana >= h.skills.K.manaCost && w.time >= (h.cooldownUntil.K ?? 0) ? ('K' as const) : null;
      if (h.ranged) {
        // Giữ khoảng 2–4 ô, bắn khi nhìn thấy. Quái giáp trước đang chặn: lại gần dụ nó húc, chờ giáp mở rồi bắn.
        const shielded = target.enemy.shieldBlocks(h.pos, w.time);
        const want = shielded ? 1.5 * 64 : 2.5 * 64;
        // "Thấy" = đường đạn thông (tính cả bề rộng viên đạn), không chỉ tia nhìn.
        const see = w.grid.clearPath(h.pos, target.pos, 9);
        const mv = !see ? 1 : target.d < want ? -1 : target.d > want * 1.6 ? 1 : 0;
        const canShoot = see && !shielded;
        // Bắn thì quay mặt về quái (như người chơi thật); giữa hai phát mới lùi/tiến giữ khoảng cách.
        if (canShoot && h.state !== 'attack' && h.state !== 'cast') {
          return { mx: (dx / len) * 0.05, my: (dy / len) * 0.05, attack: true, interact: false, skill };
        }
        return { mx: (dx / len) * mv || (dx / len) * 0.01, my: (dy / len) * mv || (dy / len) * 0.01, attack: false, interact: false };
      }
      const close = target.d < 80;
      return { mx: close ? dx / len * 0.2 : dx / len, my: close ? dy / len * 0.2 : dy / len, attack: target.d < 95, interact: false, skill: target.d < 120 ? skill : null };
    }

    // 2. Mục tiêu theo thứ tự ưu tiên.
    const keys = w.keysOnGround.map((k) => ({ tx: k.tx, ty: k.ty }));
    const doors = h.keys > 0 ? w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door) : [];
    const chests = this.opts.chests === false ? [] : w.chests.filter((c) => !c.opened && !c.hidden).map((c) => c.spawn);
    const questTargets = w.quests
      .filter((q) => !isComplete(q))
      .flatMap((q) => questLogic(q.templateId).pending(q, w.level.spawns, w.questDone))
      .filter((sp) => sp.kind !== 'enemy' || w.enemies.some((e) => e.alive && e.spawnId === sp.id));
    const questGoals = questTargets.map((sp) => {
      const e = w.enemies.find((x) => x.spawnId === sp.id);
      return e ? { tx: Grid.tileOf(e.pos.x), ty: Grid.tileOf(e.pos.y) } : sp;
    });
    const mech = w.mechGoals();
    let plan = this.bfsNext(keys, false) ?? this.bfsNext(mech, true) ?? this.bfsNext(doors, true) ?? this.bfsNext(chests, false) ?? this.bfsNext(questGoals, false);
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

  /** Boss bất kỳ: đứng trong vùng cam → chạy tới chỗ an toàn gần nhất; còn lại áp sát/giữ tầm và đánh,
   *  không bước vào vùng cam. Boss có cơ chế riêng (công tắc, gương…) gợi ý qua botHint(). */
  private fightBoss(): HeroInput {
    const w = this.w;
    const h = w.hero;
    const b = w.boss!;
    const move = (x: number, y: number, attack = false, interact = false): HeroInput => ({ mx: x, my: y, attack, interact });
    const toward = (p: Vec, attack = false, interact = false) => {
      const dx = p.x - h.pos.x;
      const dy = p.y - h.pos.y;
      const d = Math.hypot(dx, dy) || 1;
      return move(dx / d, dy / d, attack, interact);
    };
    if (w.inDanger(h.pos, h.radius + 6)) {
      const safe = this.safeSpot();
      if (safe) return toward(safe);
    }
    const hint = b.botHint?.(w);
    if (hint) {
      const d = Math.hypot(hint.goal.x - h.pos.x, hint.goal.y - h.pos.y);
      if (d > TILE * 0.7) {
        const step = this.bfsNext([{ tx: Grid.tileOf(hint.goal.x), ty: Grid.tileOf(hint.goal.y) }], false);
        const aim = step && step.dist > 0 ? step.next : hint.goal;
        const mv = toward(aim);
        if (!w.inDanger({ x: h.pos.x + mv.mx * 24, y: h.pos.y + mv.my * 24 }, h.radius)) return mv;
        return move(0, 0);
      }
      if (hint.interact) return move(0, 0, false, this.interactToggle);
      if (hint.attack) return { ...toward(hint.attack), mx: 0.01 * Math.sign(hint.attack.x - h.pos.x), my: 0.01 * Math.sign(hint.attack.y - h.pos.y), attack: true };
    }
    const dx = b.pos.x - h.pos.x;
    const dy = b.pos.y - h.pos.y;
    const d = Math.hypot(dx, dy) || 1;
    const reach = h.ranged ? 3.5 * TILE : b.radius + 60;
    let mv: HeroInput;
    if (d > reach) mv = move(dx / d, dy / d);
    else if (h.ranged && d < 2 * TILE) mv = move(-dx / d, -dy / d, true);
    else return move((dx / d) * 0.01, (dy / d) * 0.01, !b.invulnerable);
    // Không tự bước vào vùng cam.
    if (w.inDanger({ x: h.pos.x + mv.mx * 28, y: h.pos.y + mv.my * 28 }, h.radius)) return move(0, 0, d <= reach + 20);
    return mv;
  }

  /** Điểm gần nhất không nằm trong vùng cam, đi thẳng tới được. */
  private safeSpot(): Vec | null {
    const w = this.w;
    const h = w.hero;
    const b = w.boss;
    let best: Vec | null = null;
    let bestScore = Infinity;
    for (const r of [0.8, 1.2, 1.7, 2.3, 3, 4, 5]) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const p = { x: h.pos.x + Math.cos(a) * r * TILE, y: h.pos.y + Math.sin(a) * r * TILE };
        if (w.grid.isSolid(Grid.tileOf(p.x), Grid.tileOf(p.y))) continue;
        if (!w.grid.clearPath(h.pos, p, h.radius)) continue;
        if (w.inDanger(p, h.radius + 10)) continue;
        // Gần nhất; hơi ưu tiên chỗ không quá sát boss.
        const nearBoss = b ? Math.max(0, 2 * TILE - Math.hypot(p.x - b.pos.x, p.y - b.pos.y)) : 0;
        const score = r * TILE + nearBoss * 0.5;
        if (score < bestScore) {
          bestScore = score;
          best = p;
        }
      }
      if (best) return best;
    }
    return best;
  }
}
