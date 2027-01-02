// Bot tự chơi (kiểm thử màn chơi): đi theo BFS tới mục tiêu gần nhất (chìa → cửa → rương → lối thoát),
// đánh quái chặn đường. Không gian lận: dùng đúng HeroInput như người chơi.
import type { Enemy } from './enemy';
import type { Hero } from './hero';
import { isComplete, questLogic } from './quests';
import { Grid, Tile, TILE, type Vec } from './grid';
import type { HeroInput } from './types';
import { center, type World } from './world';
import { LAYERS_ID, type LayersInstance } from './mechanisms/layers';
import { REVIVE_RANGE } from './party';
import { HOLD_LAYOUT, holdDoor, holdLayoutOf, holdNumbers } from './holdMap';
import { HOLD_ID, type HoldInstance } from './mechanisms/hold';

export interface BotOptions {
  /** Có mở hết rương không (mặc định có). */
  chests?: boolean;
  /**
   * «Giữ Cổng», bot đo độ khó (BALANCE 2.6, 2.9). `child` = «bé nhỏ»: chỉ đánh thường, thấy quái và vùng cam chậm 1 giây.
   * `forget` = «quên cổng»: chỉ đánh quái phá cổng khi không còn con nào khác.
   * `stick` = «dính nhau», chỉ Giữ Đèn: cả đội đi theo ghế đứng đầu, không chia hai phía.
   */
  holdPersona?: 'child' | 'forget' | 'stick';
}

/** «Bé nhỏ» phản ứng sau chừng này. */
const CHILD_REACT_MS = 1000;

export class Bot {
  private interactToggle = false;
  private lastPos: Vec = { x: 0, y: 0 };
  private stuckTicks = 0;
  private wiggle = 0;
  private readonly opts: BotOptions;
  /** Chỗ của anh hùng bot điều khiển (đội nhiều anh hùng: mỗi bot một chỗ). */
  readonly seat: number;

  /** `new Bot(world)` một mình; `new Bot(world, seat)` hoặc `new Bot(world, opts, seat)` cho đội. */
  constructor(
    private w: World,
    optsOrSeat: BotOptions | number = {},
    seat = 0,
  ) {
    this.opts = typeof optsOrSeat === 'number' ? {} : optsOrSeat;
    this.seat = typeof optsOrSeat === 'number' ? optsOrSeat : seat;
  }

  /** «Bé nhỏ»: mốc lần đầu thấy từng thứ (quái theo nhóm việc, vùng cam); mất đi rồi thấy lại thì đếm lại. */
  private readonly noticed = new Map<string, number>();

  private reacted(key: string, there: boolean): boolean {
    if (this.opts.holdPersona !== 'child') return there;
    if (!there) {
      this.noticed.delete(key);
      return false;
    }
    let at = this.noticed.get(key);
    if (at === undefined) this.noticed.set(key, (at = this.w.time));
    return this.w.time - at >= CHILD_REACT_MS;
  }

  /** «Quên cổng»: còn con khác thì coi như không thấy quái phá cổng. */
  private skips(e: Enemy): boolean {
    return this.opts.holdPersona === 'forget' && e.rusher && this.w.enemies.some((o) => o.targetable && !o.rusher);
  }

  private get h() {
    return this.w.heroes[this.seat]!;
  }

  /** Bạn đang đi cứu: đã nhận thì đi tới cùng (K-260101-113: xét lại ranh 12 ô mỗi bước thì đường vòng làm bot đi qua đi lại). */
  private rescuing: Hero | null = null;

  /** Bạn đồng đội đang ngã gần nhất (đội ≥ 2): bot chạy tới đứng sát và giữ nút cứu. */
  private reviveStep(): HeroInput | null {
    const w = this.w;
    const h = this.h;
    if (w.partyN < 2) return null;
    const dist = (o: Hero) => Math.hypot(o.pos.x - h.pos.x, o.pos.y - h.pos.y);
    const down = (o: Hero) => o !== h && o.state === 'down' && !o.removed;
    let mate = this.rescuing && down(this.rescuing) ? this.rescuing : null;
    if (!mate) {
      let near = 12 * TILE;
      for (const o of w.heroes) if (down(o) && dist(o) < near) (near = dist(o)), (mate = o);
    }
    this.rescuing = mate;
    if (!mate) return null;
    const best = mate.pos;
    const bd = dist(mate);
    if (bd <= REVIVE_RANGE * 0.8) return { mx: 0, my: 0, attack: false, interact: false, revive: true };
    const step = this.bfsNext([{ tx: Grid.tileOf(best.x), ty: Grid.tileOf(best.y) }], true);
    // Ngoài 12 ô mà hết đường (cửa vừa đóng) → thôi, đừng húc tường mãi.
    if (!step && bd >= 12 * TILE) return (this.rescuing = null);
    const aim = step && step.dist > 0 ? step.next : best;
    const dx = aim.x - h.pos.x;
    const dy = aim.y - h.pos.y;
    const len = Math.hypot(dx, dy) || 1;
    if (w.inDanger({ x: h.pos.x + (dx / len) * 28, y: h.pos.y + (dy / len) * 28 }, h.radius)) return null;
    return { mx: dx / len, my: dy / len, attack: false, interact: false, revive: bd <= REVIVE_RANGE };
  }

  /** Số bước đã đứng chờ bẫy chu kỳ (quá 3 s thì đi luôn — chịu chút sát thương còn hơn kẹt). */
  private hazardWait = 0;
  /** Quỹ bước được né vùng cam đòn quái (giảm khi né, hồi ¼ mỗi bước không né). */
  private dodgeBudget = 120;

  /** Đang dẫn xe hộ tống (BUG-ESC-01): xe đi theo trường dòng chảy tầng 0, không lên được cầu tầng trên → bot đi đường sàn khi có. */
  private groundOnly = false;

  private bfsNext(goals: { tx: number; ty: number }[], allowGoalSolid: boolean, avoidBoss = false): { next: Vec; goal: { tx: number; ty: number }; dist: number } | null {
    if (this.groundOnly && this.w.mechs.some((m) => m.id === LAYERS_ID)) {
      this.groundOnly = false;
      const r = this.bfsSearch(goals, allowGoalSolid, avoidBoss, true) ?? this.bfsSearch(goals, allowGoalSolid, avoidBoss, false);
      this.groundOnly = true;
      return r;
    }
    return this.bfsSearch(goals, allowGoalSolid, avoidBoss, false);
  }

  private bfsSearch(goals: { tx: number; ty: number }[], allowGoalSolid: boolean, avoidBoss: boolean, ground: boolean): { next: Vec; goal: { tx: number; ty: number }; dist: number } | null {
    const g = this.w.grid;
    // Đi vòng thân boss (boss to, đứng yên giữa phòng thì đường thẳng xuyên qua bị chặn).
    const b = avoidBoss && this.w.boss?.alive ? this.w.boss : null;
    const bossTile = (x: number, y: number) => !!b && Math.hypot((x + 0.5) * TILE - b.pos.x, (y + 0.5) * TILE - b.pos.y) < b.radius + 30;
    const h = this.h;
    const sx = Grid.tileOf(h.pos.x);
    const sy = Grid.tileOf(h.pos.y);
    const goalSet = new Map(goals.map((p) => [p.ty * g.w + p.tx, p]));
    // Đường nhiều lớp (Lâu Đài): trạng thái = (ô, tầng); không có cầu thì chỉ 1 tầng như cũ.
    const lay0 = this.w.mechs.find((m) => m.id === LAYERS_ID)?.inst as LayersInstance | undefined;
    // Chỉ đi sàn khi bé đang ở tầng 0 (đang trên cầu thì cứ đi hết cầu như thường).
    const lay = ground && lay0 && lay0.layerOf(this.seat) === 0 ? undefined : lay0;
    const LN = lay ? 2 : 1;
    const prev = new Int32Array(g.w * g.h * LN).fill(-2);
    const q = [(sy * g.w + sx) * LN + (lay ? Math.min(1, lay.layerOf(this.seat)) : 0)];
    prev[q[0]!] = -1;
    for (let head = 0; head < q.length; head++) {
      const cs = q[head]!;
      const cur = (cs - (cs % LN)) / LN;
      const L = cs % LN;
      const goal = goalSet.get(cur);
      if (goal) {
        let node = cs;
        let dist = 0;
        while (prev[node] !== -1 && prev[prev[node]!] !== -1) {
          node = prev[node]!;
          dist++;
        }
        const t = (node - (node % LN)) / LN;
        const nx = t % g.w;
        const ny = (t - nx) / g.w;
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
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
        let nl = lay ? lay.step(x, y, L, nx, ny) : g.isSolid(nx, ny) ? -1 : 0;
        if (nl < 0) {
          if ((L === 1 && lay!.kindAt(x, y) !== 2) || (!(allowGoalSolid && goalSet.has(ni)) && !this.w.isSoftWall(nx, ny))) continue;
          nl = 0;
        }
        const ns = ni * LN + nl;
        if (prev[ns] !== -2) continue;
        if (bossTile(nx, ny) && !goalSet.has(ni)) continue;
        prev[ns] = cs;
        q.push(ns);
      }
    }
    return null;
  }

  /**
   * US-102 «Giữ Cổng», khi không có quái trong tầm đánh: quãng chuẩn bị thì ra ô vai của ghế mình rồi đứng yên; đang có đợt thì chạy tới
   * con đang đánh cổng gần mình nhất, không có thì con sắp tới cổng nhất. Màn khác: null.
   */
  private holdStep(): HeroInput | null {
    const w = this.w;
    const h = this.h;
    const hold = w.mechs.find((m) => m.id === HOLD_ID)?.inst as HoldInstance | undefined;
    if (!hold) return null;
    const stay: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
    const walk = (tx: number, ty: number): HeroInput => {
      const step = this.bfsNext([{ tx, ty }], true);
      const aim = step && step.dist > 0 ? step.next : center({ tx, ty });
      const d = Math.hypot(aim.x - h.pos.x, aim.y - h.pos.y);
      return d < 6 ? stay : { ...stay, mx: (aim.x - h.pos.x) / d, my: (aim.y - h.pos.y) / d };
    };
    if (holdLayoutOf(w.level.id) !== HOLD_LAYOUT) return this.lampStep(hold, walk, stay);
    if (hold.ph === 'prep') {
      const zone = Object.values(HOLD_LAYOUT.zones)[this.seat % 3]![0]!;
      const inZone = Object.values(HOLD_LAYOUT.zones).some((z) => z.some((c) => c.tx === Grid.tileOf(h.pos.x) && c.ty === Grid.tileOf(h.pos.y)));
      // Đang đứng sẵn trong ô từ lúc đợt trước: phải bước ra rồi vào lại mới được tính.
      return inZone && !hold.out[this.seat] ? walk(HOLD_LAYOUT.safe.tx, HOLD_LAYOUT.safe.ty) : walk(zone.tx, zone.ty);
    }
    if (hold.ph !== 'wave' && hold.ph !== 'boss') return stay;
    const gate = center(HOLD_LAYOUT.gate[1]!);
    const foes = w.enemies.filter((e) => this.reacted(`go${e.uid}`, e.targetable) && !this.skips(e));
    const atGate = foes.filter((e) => hold.slots.includes(e.uid));
    const from = atGate.length ? h.pos : gate;
    const e = (atGate.length ? atGate : foes).sort((a, b) => Math.hypot(a.pos.x - from.x, a.pos.y - from.y) - Math.hypot(b.pos.x - from.x, b.pos.y - from.y))[0];
    return e ? walk(Grid.tileOf(e.pos.x), Grid.tileOf(e.pos.y)) : walk(HOLD_LAYOUT.stands[1]!.tx - 3, HOLD_LAYOUT.stands[1]!.ty);
  }

  /**
   * US-102 «Giữ Đèn» (BALANCE 2.6), khi không có quái trong tầm đánh: quãng chuẩn bị thì vào vòng sáng ở phía đợt sắp tới; đang có đợt
   * thì chạy về phía có quái, đội từ 2 bé chia hai phía (ghế chẵn trái, ghế lẻ phải); «dính nhau» thì cả đội cùng một con.
   */
  private lampStep(hold: HoldInstance, walk: (tx: number, ty: number) => HeroInput, stay: HeroInput): HeroInput {
    const w = this.w;
    const h = this.h;
    const L = holdLayoutOf(w.level.id);
    const lamp = center(L.face);
    const sideOf = (p: Vec) => (p.x < lamp.x ? 0 : 1);
    const next = holdDoor(holdNumbers(w.content, 'lamp'), hold.size, hold.wave, hold.ph === 'prep' ? 0 : hold.sent, L.doors.length);
    if (hold.ph === 'prep') {
      // Ba ô vòng sáng mỗi phía, mỗi ghế một ô (hai bé chung ô thì đẩy nhau, không bao giờ đứng yên).
      const left = [{ tx: 12, ty: 9 }, { tx: 12, ty: 10 }, { tx: 13, ty: 8 }][this.seat % 3]!;
      const spot = next === 0 ? left : { tx: L.w - 1 - left.tx, ty: L.h - 1 - left.ty };
      const inRing = Object.values(L.zones).some((z) => z.some((c) => c.tx === Grid.tileOf(h.pos.x) && c.ty === Grid.tileOf(h.pos.y)));
      return inRing && !hold.out[this.seat] ? walk(L.safe.tx, L.safe.ty) : walk(spot.tx, spot.ty);
    }
    if (hold.ph !== 'wave' && hold.ph !== 'boss') return stay;
    const stick = this.opts.holdPersona === 'stick';
    let foes = w.enemies.filter((e) => this.reacted(`go${e.uid}`, e.targetable) && !this.skips(e));
    if (!stick && w.heroes.filter((o) => !o.removed).length > 1) {
      const mine = foes.filter((e) => sideOf(e.pos) === this.seat % 2);
      if (mine.length) foes = mine;
    }
    const lead = (stick && w.heroes.find((o) => w.isUp(o))) || h;
    const atLamp = foes.filter((e) => hold.slots.includes(e.uid));
    const from = stick ? lead.pos : atLamp.length ? h.pos : lamp;
    const e = (atLamp.length ? atLamp : foes).sort((a, b) => Math.hypot(a.pos.x - from.x, a.pos.y - from.y) - Math.hypot(b.pos.x - from.x, b.pos.y - from.y))[0];
    if (e) return walk(Grid.tileOf(e.pos.x), Grid.tileOf(e.pos.y));
    // Chưa thấy quái: đứng cạnh Đèn ở phía nhóm kế (mũi tên báo phía, PD-1051).
    return walk(next === 0 ? 12 : L.w - 13, next === 0 ? 9 : L.h - 10);
  }

  input(): HeroInput {
    const w = this.w;
    const h = this.h;
    this.groundOnly = false;
    if (h.state === 'down' || h.removed) return { mx: 0, my: 0, attack: false, interact: false };
    this.interactToggle = !this.interactToggle;

    // 0. Boss: né vùng cam trước, đánh khi an toàn.
    const boss = w.boss;
    if (boss?.alive && boss.state !== 'dormant') return this.fightBoss();

    // 1. Đánh quái ở gần (trong tầm nhìn).
    let target = null as null | { pos: Vec; d: number; enemy: Enemy };
    // Trên mặt cầu tầng trên: quái tầng dưới không với tới, cũng không đuổi đánh được → đi tiếp.
    const upstairs = w.heroSafeFromBelow(h);
    // Đứng trong vùng cam đòn quái (sóng xung kích, chỗ trồi lên, dải tia…) → bước ra chỗ an toàn trước đã.
    // Né có "quỹ" thời gian: tối đa 2 s liền, hồi chậm khi không né → bị bắn liên tục từ bên kia nước/tường thì vẫn
    // đi tiếp làm nhiệm vụ (chịu chút sát thương còn hơn né mãi tại chỗ).
    const danger = this.reacted('danger', !upstairs && w.inDanger(h.pos, h.radius + 4) && w.enemies.some((e) => e.alive && Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) < 9 * TILE));
    this.dodgeBudget = danger ? this.dodgeBudget - 1 : Math.min(120, this.dodgeBudget + 0.25);
    if (danger && this.dodgeBudget > 0) {
      const safe = this.safeSpot();
      if (safe) {
        const dx = safe.x - h.pos.x;
        const dy = safe.y - h.pos.y;
        const len = Math.hypot(dx, dy) || 1;
        return { mx: dx / len, my: dy / len, attack: false, interact: false };
      }
    }
    // Đội: bạn ngã trong tầm → ưu tiên chạy tới cứu (quái đứng sát thì vẫn đánh trước).
    if (w.partyN > 1 && !w.enemies.some((e) => e.targetable && e.aggro && Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) < 2.5 * TILE)) {
      const rev = this.reviveStep();
      if (rev) return rev;
    }
    for (const e of w.enemies) {
      if (!e.targetable || upstairs) continue;
      const d = Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y);
      // Phải đi tới được (nước/hố nhìn qua được nhưng không lội qua): tầm cận chiến cần lối đi thẳng; bắn xa chỉ cần tầm nhìn.
      const walkable = w.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y, !h.ranged);
      // Bắn xa: quái bên kia hố/cầu gãy (thấy nhưng đạn không bay qua, cũng không lội qua) → bỏ qua, đi làm mục tiêu
      // (vd. lắp cầu) thay vì đứng ép mép nước mãi (S3-c, gen:mist_swamp:ea-mage).
      const across = h.ranged && !w.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y, true);
      if (this.reacted(`hit${e.uid}`, d < 3 * TILE && walkable && !across) && !this.skips(e) && (!target || d < target.d)) target = { pos: e.pos, d, enemy: e };
    }
    if (target) {
      const dx = target.pos.x - h.pos.x;
      const dy = target.pos.y - h.pos.y;
      const len = Math.hypot(dx, dy) || 1;
      // Dược Sĩ (S97-16): bình buff sẵn sàng thì ném, quay mặt về bạn gần nhất (chiêu nón / vùng cần hướng; không có bạn thì tự uống); rồi mới tới chiêu Độc ở ô bất kỳ.
      const potion = this.readySkill((s) => s.behavior === 'potion');
      if (potion && h.state !== 'attack' && h.state !== 'cast') {
        const mate = w.heroes
          .filter((o) => o !== h && !o.removed && o.state !== 'down')
          .sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.y - h.pos.y) - Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y))[0];
        const to = mate?.pos ?? target.pos;
        const l = Math.hypot(to.x - h.pos.x, to.y - h.pos.y) || 1;
        return { mx: ((to.x - h.pos.x) / l) * 0.05, my: ((to.y - h.pos.y) / l) * 0.05, attack: false, interact: false, skill: potion };
      }
      const skill = this.readyBeast() ?? this.readySkill((s) => s.element === 'doc' || s.id === 'sleep_bubble_intro') ?? (this.opts.holdPersona !== 'child' && h.skills.K && h.mana >= h.skillCost(h.skills.K) && w.time >= (h.cooldownUntil.K ?? 0) ? ('K' as const) : null);
      if (h.ranged) {
        // Giữ khoảng 2–4 ô, bắn khi nhìn thấy. Quái giáp trước đang chặn: lại gần dụ nó húc, chờ giáp mở rồi bắn.
        const shielded = this.frontBlocked(target.enemy);
        // Mai gương chặn (đang vòng ra cạnh/lưng hoặc không có chỗ): dùng kỹ năng vùng/choáng sẵn sàng (đòn vùng, bẫy, dây trói không bị mai dội).
        if (shielded && target.enemy.def.shield?.deflect === 'mirror' && w.shellKinds(target.enemy) && target.d < 5 * TILE && h.state !== 'attack' && h.state !== 'cast') {
          const area = this.readyAreaSkill();
          if (area) return { mx: (dx / len) * 0.05, my: (dy / len) * 0.05, attack: false, interact: false, skill: area };
        }
        // Mai gương chặn đúng loại đạn của mình (Rùa Long Khó: pháp sư ban đêm, xạ thủ mọi lúc): đổi sang đánh cạnh/lưng thay vì dụ rùa mở mai.
        const flank = shielded ? this.flankSpot(target.enemy, 2.6 * TILE) : null;
        if (flank && target.enemy.def.shield?.deflect === 'mirror' && w.shellKinds(target.enemy)) {
          const fx = flank.x - h.pos.x;
          const fy = flank.y - h.pos.y;
          const fl = Math.hypot(fx, fy) || 1;
          if (fl > 20) return { mx: fx / fl, my: fy / fl, attack: false, interact: false };
        }
        const want = shielded ? 1.5 * 64 : 2.5 * 64;
        // "Thấy" = đường đạn thông (tính cả bề rộng viên đạn), không chỉ tia nhìn.
        const see = w.grid.clearPath(h.pos, target.pos, 9);
        const mv = !see ? 1 : target.d < want ? -1 : target.d > want * 1.6 ? 1 : 0;
        const canShoot = see && !shielded;
        // Lùi mà kẹt tường (quái khiên đứng sát không húc được) → đi vòng ngang một lúc.
        if (Math.hypot(h.pos.x - this.lastPos.x, h.pos.y - this.lastPos.y) < 0.5) this.stuckTicks++;
        else this.stuckTicks = 0;
        this.lastPos = { ...h.pos };
        if (this.stuckTicks > 60 && !canShoot) {
          if (this.stuckTicks > 120) this.stuckTicks = 0;
          return { mx: -dy / len, my: dx / len, attack: false, interact: false };
        }
        // Bắn thì quay mặt về quái (như người chơi thật); giữa hai phát mới lùi/tiến giữ khoảng cách.
        if (canShoot && h.state !== 'attack' && h.state !== 'cast') {
          return { mx: (dx / len) * 0.05, my: (dy / len) * 0.05, attack: true, interact: false, skill };
        }
        return { mx: (dx / len) * mv || (dx / len) * 0.01, my: (dy / len) * mv || (dy / len) * 0.01, attack: false, interact: false };
      }
      if (this.frontBlocked(target.enemy) && target.enemy.def.shield?.deflect === 'mirror' && w.shellKinds(target.enemy)) {
        const flank = this.flankSpot(target.enemy, 1.3 * TILE);
        if (flank) {
          const fx = flank.x - h.pos.x;
          const fy = flank.y - h.pos.y;
          const fl = Math.hypot(fx, fy) || 1;
          if (fl > 20) return { mx: fx / fl, my: fy / fl, attack: false, interact: false };
        }
      }
      const close = target.d < 80;
      return { mx: close ? dx / len * 0.2 : dx / len, my: close ? dy / len * 0.2 : dy / len, attack: target.d < 95, interact: false, skill: target.d < 120 ? skill : null };
    }

    const gateStep = this.holdStep();
    if (gateStep) return gateStep;

    // 2. Mục tiêu theo thứ tự ưu tiên.
    const keys = w.keysOnGround.map((k) => ({ tx: k.tx, ty: k.ty }));
    const doors = w.partyKeys > 0 ? w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door) : [];
    const chests = this.opts.chests === false ? [] : w.chests.filter((c) => !c.opened && !c.hidden).map((c) => c.spawn);
    // Hộ tống: xe chỉ theo khi cách 2–9 ô — đứng chờ xe đuổi kịp, quay lại đón nếu bỏ xa.
    const escort = w.cart && w.quests.some((q) => q.templateId === 'st_escort' && !isComplete(q) && !w.stageLocked(q));
    this.groundOnly = !!escort;
    if (escort && w.cart) {
      const dc = Math.hypot(w.cart.pos.x - h.pos.x, w.cart.pos.y - h.pos.y);
      const cartReach = this.bfsNext([{ tx: Grid.tileOf(w.cart.pos.x), ty: Grid.tileOf(w.cart.pos.y) }], false);
      // Chỉ đứng chờ khi xe có đường tới mình (cửa cơ chế đóng → đi mở trước).
      if (cartReach && cartReach.dist < 12 && dc > 5.5 * TILE && dc < 9 * TILE) return { mx: 0, my: 0, attack: false, interact: false };
      if (dc >= 9 * TILE) {
        const back = this.bfsNext([{ tx: Grid.tileOf(w.cart.pos.x), ty: Grid.tileOf(w.cart.pos.y) }], false);
        if (back) {
          const dx = back.next.x - h.pos.x;
          const dy = back.next.y - h.pos.y;
          const len = Math.hypot(dx, dy) || 1;
          return { mx: dx / len, my: dy / len, attack: false, interact: false };
        }
      }
    }
    const questTargets = w.quests
      .filter((q) => !isComplete(q) && !w.stageLocked(q))
      .flatMap((q) => {
        const left = questLogic(q.templateId).pending(q, w.level.spawns, w.questDone);
        // Gương Nhật Nguyệt: hai đĩa phải do hai bé gạt → đội bot chia đĩa theo thứ tự bé đang có mặt.
        if (q.storyId !== 'coop_castle' || q.templateId !== 'st_together' || q.vals?.['solo'] || left.length < 2) return left;
        return [left[w.heroes.filter((x, i) => i < this.seat && !x.removed).length % left.length]!];
      })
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
    // Bẫy chu kỳ đang báo trước phía trước mặt: đứng chờ (đang đứng trong vùng cam thì đi tiếp cho thoát).
    if (w.inDanger({ x: h.pos.x + dx * 30, y: h.pos.y + dy * 30 }, h.radius) && !w.inDanger(h.pos, h.radius) && this.hazardWait++ < 180) return { mx: 0, my: 0, attack: false, interact: false };
    if (!w.inDanger({ x: h.pos.x + dx * 30, y: h.pos.y + dy * 30 }, h.radius)) this.hazardWait = 0;
    // Nút đặt lại phòng xoay nằm sát cần gạt (BUG-S4C-01): bot không bao giờ cần nút này — đứng giữa hai vật mà E trúng nút
    // thì đĩa quay ngược về đầu, bot gạt lại, mãi không thông. Đang trúng nút thì đi tiếp lại gần cần rồi mới bấm.
    const press = near && this.interactToggle && w.nearbyInteractable()?.kind !== 'rreset';
    return { mx: near && plan.dist === 0 ? dx * 0.3 : dx, my: near && plan.dist === 0 ? dy * 0.3 : dy, attack: false, interact: press };
  }

  /** Boss bất kỳ: đứng trong vùng cam → chạy tới chỗ an toàn gần nhất; còn lại áp sát/giữ tầm và đánh,
   *  không bước vào vùng cam. Boss có cơ chế riêng (công tắc, gương…) gợi ý qua botHint(). */
  private fightBoss(): HeroInput {
    const w = this.w;
    const h = this.h;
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
    // Quái gọi thêm (boss Rất khó) ở gần → hạ trước, rồi quay lại boss.
    const add = w.enemies
      .filter((e) => e.targetable && w.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y, !h.ranged))
      .map((e) => ({ e, d: Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) }))
      .filter((x) => x.d < (h.ranged ? 4 : 2.5) * TILE)
      .sort((p, q) => p.d - q.d)[0];
    if (add) {
      const dx = add.e.pos.x - h.pos.x;
      const dy = add.e.pos.y - h.pos.y;
      const reach = h.ranged ? add.d < 4 * TILE && w.grid.clearPath(h.pos, add.e.pos, 9) : add.d < 90;
      if (reach) return { mx: (dx / add.d) * 0.02, my: (dy / add.d) * 0.02, attack: h.state !== 'attack', interact: false };
      const mv = move(dx / add.d, dy / add.d);
      if (!w.inDanger({ x: h.pos.x + mv.mx * 28, y: h.pos.y + mv.my * 28 }, h.radius)) return mv;
    }
    const rev = this.reviveStep();
    if (rev) return rev;
    // Người Gọi Thú: trùm trong tầm và đường trống → quay mặt về trùm mà gọi thú (nghề khác không có chiêu này nên đi tiếp như cũ).
    const beast = this.readyBeast();
    if (beast && !b.invulnerable && h.state !== 'attack' && h.state !== 'cast') {
      const bd = Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y) || 1;
      if (bd < 5 * TILE && w.grid.clearPath(h.pos, b.pos, 9)) return { ...move(((b.pos.x - h.pos.x) / bd) * 0.05, ((b.pos.y - h.pos.y) / bd) * 0.05), skill: beast };
    }
    const hint = b.hint(w, h);
    if (hint) {
      const d = Math.hypot(hint.goal.x - h.pos.x, hint.goal.y - h.pos.y);
      if (d > TILE * (hint.hold ? 0.25 : 0.7)) {
        const step = this.bfsNext([{ tx: Grid.tileOf(hint.goal.x), ty: Grid.tileOf(hint.goal.y) }], false, true);
        const aim = step && step.dist > 0 ? step.next : hint.goal;
        const mv = toward(aim);
        if (!w.inDanger({ x: h.pos.x + mv.mx * 24, y: h.pos.y + mv.my * 24 }, h.radius)) return mv;
        return move(0, 0);
      }
      if (hint.interact) return move(0, 0, false, this.interactToggle);
      if (hint.hold) return move(0, 0, !!hint.attack);
      if (hint.attack) return { ...toward(hint.attack), mx: 0.01 * Math.sign(hint.attack.x - h.pos.x), my: 0.01 * Math.sign(hint.attack.y - h.pos.y), attack: true };
    }
    const dx = b.pos.x - h.pos.x;
    const dy = b.pos.y - h.pos.y;
    const d = Math.hypot(dx, dy) || 1;
    const reach = h.ranged ? 3.5 * TILE : b.radius + 60;
    let mv: HeroInput;
    // Đánh xa mà cột chắn đường đạn → đi vòng (theo BFS) tới chỗ bắn thẳng được.
    if (h.ranged && d <= reach && !w.grid.clearPath(h.pos, b.pos, 9)) {
      const step = this.bfsNext([{ tx: Grid.tileOf(b.pos.x), ty: Grid.tileOf(b.pos.y) }], true, true);
      if (step && step.dist > 0) {
        const mv2 = toward(step.next);
        if (!w.inDanger({ x: h.pos.x + mv2.mx * 28, y: h.pos.y + mv2.my * 28 }, h.radius)) return mv2;
      }
    }
    if (d > reach) mv = move(dx / d, dy / d);
    else if (h.ranged && d < 2 * TILE) {
      // Lùi giữ tầm; bị dồn vào tường (lùi không được) thì quay mặt về boss mà bắn — không bắn vào tường.
      const back = { x: h.pos.x - (dx / d) * (h.radius + 12), y: h.pos.y - (dy / d) * (h.radius + 12) };
      if (w.grid.isSolid(Grid.tileOf(back.x), Grid.tileOf(back.y))) return move((dx / d) * 0.01, (dy / d) * 0.01, !b.invulnerable);
      mv = move(-dx / d, -dy / d, true);
    }
    else return move((dx / d) * 0.01, (dy / d) * 0.01, !b.invulnerable);
    // Không tự bước vào vùng cam.
    if (w.inDanger({ x: h.pos.x + mv.mx * 28, y: h.pos.y + mv.my * 28 }, h.radius)) return move(0, 0, d <= reach + 20);
    return mv;
  }

  /**
   * Mặt trước quái có chặn đòn của anh hùng lúc này không. Mai gương Rùa Long Khó theo ngày/đêm: đạn loại khác (vd. phép ban ngày)
   * xuyên mai → không coi là bị chặn. Đòn cận chiến luôn tính theo hướng.
   */
  private frontBlocked(e: Enemy): boolean {
    const w = this.w;
    const h = this.h;
    if (!e.shieldBlocks(h.pos, w.time)) return false;
    const kinds = w.shellKinds(e);
    if (kinds && h.ranged) return kinds.includes(h.weapon === 'wand' || h.weapon === 'scepter' || h.weapon === 'beam_cannon' ? 'magic' : 'physical');
    return true;
  }

  /** Ô chiêu đầu tiên khớp `ok` đã đủ mana và hết hồi. */
  private readySkill(ok: (s: NonNullable<World['hero']['skills']['K']>) => boolean): 'K' | 'L' | 'SPACE' | null {
    if (this.opts.holdPersona === 'child') return null;
    const h = this.h;
    for (const k of ['K', 'L', 'SPACE'] as const) {
      const sk = h.skills[k];
      if (sk && ok(sk) && h.mana >= h.skillCost(sk) && this.w.time >= (h.cooldownUntil[k] ?? 0)) return k;
    }
    return null;
  }

  /** Chiêu gọi thú (thú ở lại `beast_call`, thú chớp `beast_rush`) đã sẵn sàng; chỉ Người Gọi Thú có hai kiểu này. */
  private readyBeast() {
    return this.readySkill((s) => s.behavior === 'beast_call' || s.behavior === 'beast_rush');
  }

  /** Kỹ năng L/␣ dạng vùng/choáng đã sẵn sàng (đủ mana, hết hồi chiêu) — không phụ thuộc đạn nên không bị mai gương dội. */
  private readyAreaSkill(): 'L' | 'SPACE' | null {
    const w = this.w;
    const h = this.h;
    for (const k of ['L', 'SPACE'] as const) {
      const sk = h.skills[k];
      if (!sk || !['slow_zone', 'root_zone', 'slam', 'rain'].includes(sk.behavior)) continue;
      if (h.mana >= h.skillCost(sk) && w.time >= (h.cooldownUntil[k] ?? 0)) return k;
    }
    return null;
  }

  /** Điểm cạnh/lưng quái (ngoài cung mặt trước + 15°), gần anh hùng nhất, đi thẳng tới được, bắn thẳng được, ngoài vùng cam. */
  private flankSpot(e: Enemy, radius: number): Vec | null {
    const w = this.w;
    const h = this.h;
    const half = ((e.def.shield?.frontArcDeg ?? 120) / 2 + 15) * (Math.PI / 180);
    let best: Vec | null = null;
    let bestD = Infinity;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      if (Math.acos(Math.max(-1, Math.min(1, ux * e.facing.x + uy * e.facing.y))) < half) continue;
      const p = { x: e.pos.x + ux * radius, y: e.pos.y + uy * radius };
      if (w.grid.isSolid(Grid.tileOf(p.x), Grid.tileOf(p.y)) || w.inDanger(p, h.radius + 6)) continue;
      if (!w.grid.clearPath(h.pos, p, h.radius) || !w.grid.clearPath(p, e.pos, 9)) continue;
      const d = Math.hypot(p.x - h.pos.x, p.y - h.pos.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  /** Điểm gần nhất không nằm trong vùng cam, đi thẳng tới được. */
  private safeSpot(): Vec | null {
    const w = this.w;
    const h = this.h;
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
