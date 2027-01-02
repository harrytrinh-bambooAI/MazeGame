// US-102 «Giữ Cổng» (thẻ C3, C5, C4): quái đi đường tới cổng, rẽ sang bé rồi quay về, 6 chỗ đứng đánh cổng, chống kẹt;
// máu quái theo sức đánh của đội; chuẩn bị, ô vai, ▶, nhịp đợt, thắng, thua, 🔁.
// Cách B (TECH-102 3.2): module tự lái quái lúc đi đường (`enemyDrive`), lúc giao chiến gọi hành vi sẵn có của loại đó.
// Trường thường của lớp đi vào ảnh mạng và theo chủ phòng mới; trường `#` chỉ chủ phòng giữ (đồng hồ, trạng thái từng con).
import type { HoldDef } from '@/content';
import { holdModeOf, type HoldMode } from '@/domain/race';
import { Enemy, getBehavior, hitReaction, moveToward } from '../enemy';
import { FlowField } from '../flowField';
import { Grid, TILE, type Vec } from '../grid';
import type { Hero } from '../hero';
import { HOLD_LAYOUT, holdDoor, holdLayoutOf, holdNumbers, holdRushGroups, holdWave, type Cell, type HoldLayoutDef } from '../holdMap';
import { basicDps } from '../holdPower';
import type { World } from '../world';
import { registerMechanism, type MechanismInstance, type MechRules } from './registry';

export const HOLD_ID = 'hold';

/** Quái đã hạ quá ngần này thì dọn khỏi danh sách (máy khách đã kịp thấy nó ngã). */
const PURGE_MS = 10_000;

/** Chỗ quái bắn xa của Giữ Cổng, cùng số thứ tự với `HOLD_LAYOUT.stands`. */
export const RANGED_STANDS: readonly Cell[] = HOLD_LAYOUT.ranged;

export type HoldPhase = 'prep' | 'wave' | 'boss' | 'won' | 'lost';
export type FoeKind = 'normal' | 'shield' | 'boss';
export type FoeMode = 'road' | 'fight' | 'slot' | 'wait';

interface Foe {
  fight: boolean;
  waiting: boolean;
  /** Đã đứng đánh bao lâu kể từ lần trừ trước; -1 = chưa tới chỗ. */
  stand: number;
  arrivedAt?: number;
  /** Lần trúng đòn đã xử lý. */
  seen: number;
  /** Số bước còn lại ít nhất từng đạt tới đích, và thời gian chưa gần thêm được. */
  best: number;
  stuck: number;
}

const center = (c: Cell): Vec => ({ x: c.tx * TILE + TILE / 2, y: c.ty * TILE + TILE / 2 });
const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

const kindOf = (e: Enemy): FoeKind => (e.elite ? 'boss' : e.def.role === 'shield' ? 'shield' : 'normal');

export class HoldInstance implements MechanismInstance {
  ph: HoldPhase = 'prep';
  wave = 0;
  round = 1;
  hp: number;
  size = 1;
  sent = 0;
  /** Ghế có bé đang nối lúc đợt bắt đầu: máu quái tính theo các bé này tới hết đợt (vào / rời giữa đợt tính từ đợt sau). */
  crew: boolean[] = [false, false, false];
  counted: boolean[] = [false, false, false];
  /** uid giữ từng chỗ đánh cổng; 0 = trống. */
  slots: number[];
  /** uid lớn nhất đã dùng (không dùng lại: máy khách còn giữ con đã dọn). */
  uid = 0;
  /** Mọi con có uid tới đây đã hạ trước đợt này (đi trong ảnh, cho máy lỡ tin). */
  floor = 0;
  /** Mốc bắt đầu đợt. */
  t0 = 0;
  /** Mốc nhóm gần nhất ra, và mốc sân sạch kể từ đó (-1 = còn quái sống). Đi trong ảnh để chủ mới giữ đúng nhịp. */
  sentAt = 0;
  clearAt = -1;
  /** Từng chỗ: đã ở ngoài mọi ô vai trong quãng chuẩn bị này. */
  out: boolean[] = [false, false, false];
  lightAll = true;

  readonly #w: World;
  /** Trò, bố cục và số của màn (chốt theo mã màn lúc dựng). */
  readonly #mode: HoldMode;
  readonly #L: HoldLayoutDef;
  readonly #n: HoldDef;
  readonly #zones: Cell[][];
  readonly #foes = new Map<number, Foe>();
  /** Bản đồ bước tới 6 chỗ đánh; `#aim` là bản đồ riêng của từng chỗ đứng (gần rồi xa). */
  readonly #road: FlowField;
  readonly #aim = new Map<string, FlowField>();
  readonly #speed: number;
  #rescued = 0;
  /** Từng chỗ: đứng yên trong ô bao lâu, và vị trí bước trước. */
  readonly #still: number[] = [];
  readonly #last: (Vec | undefined)[] = [];

  constructor(w: World) {
    this.#w = w;
    this.#mode = holdModeOf(w.level.id);
    const L = (this.#L = holdLayoutOf(w.level.id));
    this.#n = holdNumbers(w.content, this.#mode);
    this.#zones = Object.values(L.zones);
    this.slots = L.stands.map(() => 0);
    this.hp = this.#n.gate.hp;
    this.#road = this.#field(L.stands);
    this.#speed = this.#pathLength(center(L.doors[0]![1]!)) / this.#n.pathSeconds;
  }

  /** Số lần phải đưa một con kẹt về đường (mục tiêu trên map chuẩn: 0). */
  get rescued() {
    return this.#rescued;
  }

  arrivedAt(uid: number) {
    return this.#foes.get(uid)?.arrivedAt;
  }

  modeOf(uid: number): FoeMode {
    const f = this.#foes.get(uid);
    if (f?.fight) return 'fight';
    if (this.slots.includes(uid)) return 'slot';
    return f?.waiting ? 'wait' : 'road';
  }

  #field(cells: readonly Cell[]) {
    const f = new FlowField(this.#w.grid, 200);
    f.setTargets(cells.map((c) => c.tx), cells.map((c) => c.ty), cells.length);
    return f;
  }

  #aimField(c: Cell) {
    const key = `${c.tx},${c.ty}`;
    let f = this.#aim.get(key);
    if (!f) this.#aim.set(key, (f = this.#field([c])));
    return f;
  }

  #pathLength(from: Vec) {
    let len = 0;
    for (let at = from, i = 0; i < 200; i++) {
      const next = this.#road.nextStep(at.x, at.y);
      if (!next) break;
      len += dist(at, next);
      at = next;
    }
    return len;
  }

  /** Một con quái của ván: công theo phần nghìn máu bé, không nhân hệ số nào của mê cung. */
  spawnFoe(w: World, id: string, tx: number, ty: number, boss = false): Enemy {
    const def = w.content.enemies.get(id);
    if (!def) throw new Error(`Giữ Cổng: quái lạ ${id}`);
    this.uid = w.enemies.reduce((m, e) => Math.max(m, e.uid), this.uid) + 1;
    const e = new Enemy(this.uid, `hold:${this.uid}`, def, w.level.level, center({ tx, ty }), boss);
    e.hp = e.maxHp = this.#foeHp(w, e);
    w.enemies.push(e);
    this.#foe(e);
    return e;
  }

  /** Cỡ đội của đợt: số bé chưa rời hẳn, trần 3. */
  #kids(w: World) {
    return Math.min(3, w.powerN);
  }

  /** Máu = số giây × trung bình sát thương đánh thường mỗi giây của các bé nối lúc đợt bắt đầu (bé ngã vẫn tính). */
  #foeHp(w: World, e: Enemy) {
    const s = this.#n.hpSeconds;
    const kind = kindOf(e);
    const secs = kind === 'boss' ? s.boss[this.#kids(w) - 1]! : s[kind];
    const kids = w.heroes.filter((h) => (this.ph === 'prep' ? !h.removed : this.crew[h.seat]));
    const dps = kids.reduce((sum, h) => sum + basicDps(w, h, e.defense), 0) / Math.max(1, kids.length);
    return Math.max(1, Math.round(secs * dps));
  }

  /** Trạng thái riêng của một con; lần đầu gặp (kể cả sau đổi chủ, ảnh mạng không mang các số này) thì đặt công và nhịp. */
  #foe(e: Enemy): Foe {
    let f = this.#foes.get(e.uid);
    if (f) return f;
    const cfg = this.#n;
    e.atk = cfg.hitPermille[kindOf(e)];
    e.cdScale = e.speedMul = e.sightMul = 1;
    e.teleMs = e.elite ? Math.max(cfg.bossTelegraphMs, e.def.attack.telegraphMs) : e.def.attack.telegraphMs;
    f = { fight: false, waiting: false, stand: -1, seen: -Infinity, best: Infinity, stuck: 0 };
    this.#foes.set(e.uid, f);
    return f;
  }

  #roadDist(e: Enemy) {
    return this.#road.distanceAt(Grid.tileOf(e.pos.x), Grid.tileOf(e.pos.y));
  }

  /** Ô đứng của con giữ chỗ `i`. */
  #spot(e: Enemy, i: number): Cell {
    return (e.def.role === 'ranged' ? this.#L.ranged : this.#L.stands)[i]!;
  }

  /** ▶ của đội trưởng (gọi trên máy chủ phòng): bắt đầu đợt dù chưa bé nào được tính. */
  go(w: World): boolean {
    if (this.ph !== 'prep') return false;
    this.#begin(w);
    return true;
  }

  /** 🔁 ở màn thua: ván mới từ đợt 1 ngay trong World, không về sảnh. Bình đã uống không trả. */
  retry(w: World): boolean {
    if (this.ph !== 'lost') return false;
    // Quái còn sống thành «đã hạ» (không phần thưởng, không sự kiện) để máy khách cũng thấy chúng mất.
    for (const e of w.enemies) if (e.alive) (e.hidden = false), e.setState('dead', w.time);
    w.restartRound();
    this.#foes.clear();
    this.slots = this.slots.map(() => 0);
    this.round++;
    this.hp = this.#n.gate.hp;
    this.wave = 0;
    this.#prepare();
    return true;
  }

  /**
   * Máy khách: chủ phòng dọn quái đã hạ khỏi ảnh, mà máy này có thể lỡ tin hạ (rớt mạng giữa hai đợt) → con đó đứng mãi, và sống lại
   * nếu máy này lên làm chủ.
   */
  netRefresh(w: World) {
    for (const e of w.enemies) if (e.alive && e.uid <= this.floor) (e.hp = 0), e.setState('dead', w.time);
  }

  onRespawn(_w: World, h?: Hero) {
    if (h) this.forgetSeat(h.seat);
  }

  forgetSeat(seat: number) {
    this.counted[seat] = this.out[seat] = false;
    this.#still[seat] = 0;
    this.#last[seat] = undefined;
  }

  #prepare() {
    this.ph = 'prep';
    this.sent = 0;
    for (let i = 0; i < this.counted.length; i++) this.forgetSeat(i);
  }

  /** Quãng chuẩn bị: bé bước từ ngoài vào một ô rồi đứng yên thì được tính; mọi bé đang nối được tính là đợt bắt đầu. */
  #ready(w: World, dt: number) {
    this.size = this.#kids(w);
    let all = true;
    let present = 0;
    for (const h of w.heroes) {
      const i = h.seat;
      if (h.removed) {
        this.forgetSeat(i);
        continue;
      }
      present++;
      const last = this.#last[i];
      const moved = !last || dist(last, h.pos) > 0.5;
      this.#last[i] = { ...h.pos };
      const tx = Grid.tileOf(h.pos.x);
      const ty = Grid.tileOf(h.pos.y);
      const inZone = this.#zones.some((z) => z.some((c) => c.tx === tx && c.ty === ty));
      if (h.state === 'down') this.out[i] = this.counted[i] = false;
      else if (!inZone) (this.out[i] = true), (this.counted[i] = false);
      this.#still[i] = inZone && !moved && h.state !== 'down' ? (this.#still[i] ?? 0) + dt : 0;
      if (this.out[i] && this.#still[i]! >= this.#n.readyHoldMs - 0.01) this.counted[i] = true;
      all &&= !!this.counted[i];
    }
    if (present && all) this.#begin(w);
  }

  /** Bắt đầu đợt `wave`; sau đợt cuối là boss nhỏ. Cỡ đội chốt lúc này. */
  #begin(w: World) {
    // Dọn quái đã hạ từ lâu, để ảnh mạng không phình sau nhiều đợt và nhiều lần 🔁.
    for (let i = w.enemies.length - 1; i >= 0; i--) {
      const e = w.enemies[i]!;
      if (!e.alive && w.time - e.stateSince > PURGE_MS) this.#foes.delete(e.uid), w.enemies.splice(i, 1);
    }
    this.size = this.#kids(w);
    this.floor = this.uid;
    this.t0 = w.time;
    this.crew = this.crew.map((_, i) => !!w.heroes[i] && !w.heroes[i]!.removed);
    this.sent = 0;
    this.counted = this.counted.map(() => false);
    if (this.wave < this.#waves()) {
      this.ph = 'wave';
      this.#send(w);
    } else {
      this.ph = 'boss';
      const door = this.#door(0)[1]!;
      this.spawnFoe(w, this.#n.enemyByRegion[w.level.regionId]![0], door.tx, door.ty, true);
      this.sent = 1;
    }
  }

  /** Cửa của nhóm `group` trong đợt đang tới. */
  #door(group: number): Cell[] {
    const { doors } = this.#L;
    return doors[holdDoor(this.#n, this.size, this.wave, group, doors.length)]!;
  }

  #waves() {
    return this.#n.waves[String(this.size)]!.length;
  }

  /**
   * Nhóm đầu ra ở đầu đợt. Nhóm kế ra ở mốc đến trước (AC-102-4-16): `groupIntervalMs` sau nhóm trước, hoặc `groupClearDelayMs` sau
   * khi sân hết quái sống.
   */
  #send(w: World) {
    const groups = holdWave(w.content, w.level.regionId, this.size, this.wave, this.#mode);
    if (this.sent >= groups.length) return;
    if (w.enemies.some((e) => e.alive)) this.clearAt = -1;
    else if (this.clearAt < 0) this.clearAt = w.time;
    const { groupIntervalMs, groupClearDelayMs } = this.#n;
    const late = w.time >= this.sentAt + groupIntervalMs - 0.01;
    const early = this.clearAt >= 0 && w.time >= this.clearAt + groupClearDelayMs - 0.01;
    if (this.sent && !late && !early) return;
    const group = groups[this.sent]!;
    const door = this.#door(this.sent);
    // Nhóm đông hơn cửa thì xếp thêm cột về phía trong map (cửa bên phải lùi sang trái).
    const inward = door[0]!.tx < this.#L.gate[0]!.tx ? 1 : -1;
    const melee = this.#n.enemyByRegion[w.level.regionId]![0];
    let rush = holdRushGroups(w.content, w.level.regionId, this.size, this.wave, this.#mode)[this.sent]!;
    const foes = group.map((id, i) => this.spawnFoe(w, id, door[i % door.length]!.tx + inward * Math.floor(i / door.length), door[i % door.length]!.ty));
    for (let i = foes.length - 1; i >= 0 && rush > 0; i--) if (group[i] === melee) (foes[i]!.rusher = true), rush--;
    this.sent++;
    this.sentAt = w.time;
    this.clearAt = -1;
  }

  /** Thắng xét trước thua: cùng một nhịp boss ngã và cổng về 0 thì thắng. Trả true khi ván đã có kết quả. */
  #settle(w: World): boolean {
    if (this.ph !== 'won' && this.ph !== 'lost') {
      const clear = !w.enemies.some((e) => e.alive);
      if (this.ph === 'boss' && clear) this.ph = 'won';
      else if (this.hp <= 0) this.ph = 'lost';
      else {
        if (this.ph === 'wave') {
          this.#send(w);
          if (this.sent >= this.#n.groupsPerWave[this.wave]! && !w.enemies.some((e) => e.alive)) {
            this.wave++;
            this.#prepare();
          }
        }
        return false;
      }
      for (const e of w.enemies) if (e.alive) e.state = 'idle';
    }
    // Màn kết quả: đạn và vùng đòn bị xoá, bé không mất máu.
    w.projectiles.length = 0;
    w.clearPending();
    for (const h of w.heroes) h.iframesUntil = Math.max(h.iframesUntil, w.time + 250);
    return true;
  }

  /** Trước vòng quái: kết quả, đợt, chuẩn bị; rồi nhả chỗ của con đã hạ, phát chỗ trống cho con gần cổng nhất (bằng nhau: con ra trước). */
  update(w: World, dt: number) {
    if (this.#settle(w)) return;
    if (this.ph === 'prep') this.#ready(w, dt);
    const byUid = new Map(w.enemies.map((e) => [e.uid, e]));
    this.slots.forEach((uid, i) => {
      if (uid && (!byUid.get(uid)?.alive || this.#foes.get(uid)?.fight)) this.slots[i] = 0;
    });
    if (!this.slots.includes(0)) return;
    const { slotAtTiles } = this.#n;
    const near = w.enemies
      .map((e) => ({ e, d: e.alive ? this.#roadDist(e) : Infinity, f: this.#foes.get(e.uid) }))
      .filter((x) => x.e.alive && !x.f?.fight && !this.slots.includes(x.e.uid) && (x.d <= slotAtTiles || x.f?.waiting))
      .sort((a, b) => a.d - b.d);
    for (const { e } of near) {
      let best = -1;
      let bd = Infinity;
      this.slots.forEach((uid, i) => {
        const d = dist(e.pos, center(this.#L.stands[i]!));
        if (!uid && d < bd) (best = i), (bd = d);
      });
      if (best < 0) return;
      this.slots[best] = e.uid;
      const f = this.#foe(e);
      f.waiting = false;
      f.stand = -1;
      f.best = Infinity;
      f.stuck = 0;
    }
  }

  /** Bé đứng và không tàng hình: mục tiêu được. */
  #seenKids(w: World): Hero[] {
    return w.heroes.filter((h) => w.isUp(h) && !w.isHidden(h));
  }

  enemyDrive(w: World, e: Enemy, dt: number): boolean {
    if (this.ph === 'won' || this.ph === 'lost') return true;
    const f = this.#foe(e);
    const cfg = this.#n.aggro;
    const ranged = e.def.role === 'ranged';
    const hit = e.struckAt > f.seen;
    f.seen = e.struckAt;
    // Quái phá cổng không nhìn bé: đứng gần, chặn đường hay đánh nó cũng không rẽ (AC-102-4-18).
    const kids = e.rusher ? [] : this.#seenKids(w);

    if (f.fight && !(e.state === 'telegraph' || e.state === 'attack' || e.hidden || e.burstLeft > 0)) {
      const leave = (ranged ? cfg.rangedLeaveTiles : cfg.meleeLeaveTiles) * TILE;
      if (!kids.length || (w.time - e.struckAt >= cfg.minChaseMs && kids.every((h) => dist(e.pos, h.pos) > leave))) {
        f.fight = false;
        f.best = Infinity;
        f.stuck = 0;
        f.stand = -1;
        e.aggro = false;
        e.targetSeat = -1;
        if (e.state !== 'hurt' && e.state !== 'transform') e.setState('chase', w.time);
      }
    } else if (!f.fight) {
      const near = kids
        .filter((h) => dist(e.pos, h.pos) <= cfg.enterTiles * TILE && w.grid.lineOfSight(e.pos.x, e.pos.y, h.pos.x, h.pos.y))
        .sort((a, b) => dist(e.pos, a.pos) - dist(e.pos, b.pos))[0];
      const target = near ?? (hit ? kids.find((h) => h.seat === e.struckBy) ?? kids[0] : undefined);
      if (target) {
        f.fight = true;
        f.waiting = false;
        f.stand = -1;
        const slot = this.slots.indexOf(e.uid);
        if (slot >= 0) this.slots[slot] = 0;
        e.targetSeat = target.seat;
        e.targetUntil = w.time + w.scale.stickyMs;
      }
    }

    if (f.fight) {
      e.passing = false;
      // `home` đi theo quái: không bao giờ "về nhà" (hồi đầy máu) như quái mê cung.
      e.home = { ...e.pos };
      e.aggro = true;
      getBehavior(e.def.behavior)(e, w, dt);
      return true;
    }
    e.aggro = false;
    // Bị đánh bật lùi không phải kẹt (AC-102-4-14): đo tiến độ lại từ chỗ nó rơi xuống.
    if (w.time < e.knock.until) (f.best = Infinity), (f.stuck = 0);
    if (!hitReaction(e, w, dt)) this.#walk(w, e, f, dt);
    return true;
  }

  #walk(w: World, e: Enemy, f: Foe, dt: number) {
    const gate = center(this.#L.face);
    const slot = this.slots.indexOf(e.uid);
    // Đang đi thì lách qua nhau (TECH-102 rủi ro 1: lực đẩy làm kẹt ở lối hẹp); đứng đánh, đứng chờ thì vẫn đẩy nhau.
    const face = () => {
      e.passing = false;
      e.state = 'idle';
      e.face(gate.x - e.pos.x, gate.y - e.pos.y);
    };
    let field = this.#road;
    if (slot >= 0) {
      const spot = this.#spot(e, slot);
      const goal = center(spot);
      const d = dist(e.pos, goal);
      if (f.stand >= 0 ? d <= TILE : d <= 8) {
        if (f.stand < 0) {
          f.stand = 0;
          f.arrivedAt = w.time;
        } else f.stand += dt;
        f.stuck = 0;
        if (d > 8) moveToward(e, w, goal, this.#speed, dt, false);
        face();
        this.#strikeGate(w, e, f);
        return;
      }
      f.stand = -1;
      field = this.#aimField(spot);
    } else if (!this.slots.includes(0)) {
      const d = this.#roadDist(e);
      // Chờ: đủ gần cổng, hoặc đã chạm đuôi hàng đang chờ phía trước.
      f.waiting =
        d <= this.#n.waitAtTiles ||
        w.enemies.some((o) => o !== e && o.alive && this.#foes.get(o.uid)?.waiting && this.#roadDist(o) <= d && dist(e.pos, o.pos) <= e.radius + o.radius + 8);
      if (f.waiting) {
        f.stuck = 0;
        face();
        return;
      }
    } else f.waiting = false;

    e.passing = true;
    const tx = Grid.tileOf(e.pos.x);
    const ty = Grid.tileOf(e.pos.y);
    const left = field.distanceAt(tx, ty);
    if (left < f.best) {
      f.best = left;
      f.stuck = 0;
      // Đang bị làm chậm thì đồng hồ kẹt chạy chậm theo: đi lâu hơn một ô không phải là kẹt.
    } else if ((f.stuck += dt * w.slowAt(e.pos) * (e.slowUntil > w.time ? e.slowMul : 1)) >= this.#n.stuckMs) {
      f.stuck = 0;
      f.best = Infinity;
      e.pos = center({ tx, ty });
      w.grid.resolve(e.pos, e.radius);
      this.#rescued++;
      return;
    }
    const goal = left === 0 ? (slot >= 0 ? center(this.#spot(e, slot)) : center({ tx, ty })) : field.nextStep(e.pos.x, e.pos.y);
    if (!goal) return;
    e.state = 'chase';
    moveToward(e, w, goal, this.#speed, dt, false);
  }

  #strikeGate(w: World, e: Enemy, f: Foe) {
    const [points, every] = this.#n.gate.damage[kindOf(e)];
    if (f.stand < every - 0.01) return;
    f.stand = Math.max(0, f.stand - every);
    this.hp = Math.max(0, this.hp - points * (e.rusher ? this.#n.rusherDamageMul : 1));
    w.emit({ type: 'enemyAttack', uid: e.uid });
  }
}

/** Module Giữ Cổng của màn; ném lỗi nếu màn không có. */
export function holdOf(w: World): HoldInstance {
  const m = w.mechs.find((x) => x.id === HOLD_ID);
  if (!m) throw new Error('Màn không phải Giữ Cổng');
  return m.inst as HoldInstance;
}

const RULES: MechRules = {
  maxSeats: 3,
  partyEase: true,
  down: { downedMs: 8000, reviveChannelMs: 1500, reviveHpPct: 0.5, riseHpPct: 0.5 },
  atkPermille: true,
  noEliteLive: true,
  noKillReward: true,
  sendMaxHp: true,
};

registerMechanism({ id: HOLD_ID, kinds: ['hold'], rules: RULES, create: (w) => new HoldInstance(w) });
