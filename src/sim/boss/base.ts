// Khung boss chung: mỗi boss vùng là 1 module đăng ký (registerBoss) — lõi World không biết boss cụ thể.
// Phần chung: ngủ → thức khi thấy người chơi, nhận đòn, chuyển pha theo ngưỡng HP (bất tử lúc biến hình),
// người chơi bị hạ → boss về chỗ nhưng GIỮ mốc pha đã đạt (không bắt đánh lại từ đầu).
import { mitigate } from '@/domain/character/stats';
import { Grid, TILE, type Vec } from '../grid';
import type { Hero } from '../hero';
import type { Facing4, TelegraphShape } from '../types';
import type { World } from '../world';
import { echoTrialFor, type EchoTrial } from './echoTrials';
import { EXTRA_BY_BOSS, PartyExtra } from './partyPatterns';

export type BossDifficulty = 'medium' | 'hard' | 'very_hard';
const DIFF_LABEL: Record<BossDifficulty, string> = { medium: 'Trung bình', hard: 'Khó', very_hard: 'Rất khó' };

export interface BossDef {
  id: string;
  name: string;
  atlas: string;
  /** Vùng của boss (khóa phòng boss / thưởng). */
  regionId: string;
  radius: number;
  hp: { base: number; perLevel: number };
  atk: { base: number; perLevel: number };
  def: { base: number; perLevel: number };
  /** Ngưỡng HP (tỉ lệ) chuyển pha, giảm dần. VD [0.5] = 2 pha; [0.65, 0.3] = 3 pha. */
  phases: readonly number[];
  phaseChangeMs: number;
  /** Lõi lộ → nhân sát thương nhận. */
  exposedDamageMul: number;
  aggroTiles: number;
  /** Tỉ lệ vẽ (khung 128 chung). */
  scale?: number;
  /** Tô màu khi chưa có art riêng. */
  tint?: number;
  /** Màu sau khi được thanh tẩy (chỉ để vẽ; US-M4MINE-18: vỏ/mắt tím-đỏ → cyan). Không đổi mô phỏng. */
  purifyTint?: number;
}

/** Đồ vật trong phòng boss để lớp hiển thị vẽ (ray, công tắc, xe mỏ, đèn, cầu, gương…). Tọa độ px. */
export interface BossProp {
  kind: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  /** Đang sáng / đang bật. */
  on?: boolean;
  /** Tiến độ 0..1 (giữ công tắc, nứt cột, thắp đèn…). */
  p?: number;
  dir?: Vec;
}

/** Clip cho lớp hiển thị (sim chỉ nói "đang làm gì", Phaser tự tra khung). */
export interface BossClip {
  name: string;
  facing?: Facing4;
  /** Phát lại từ đầu khi vừa vào trạng thái này (đòn có báo trước). */
  restart?: boolean;
}

/**
 * Phần trăm công theo ghế (PD-686), tổng đúng 100: ghế không đánh = 0; ghế dưới 1 % giữ 1; còn lại phần nguyên + phần dư lớn nhất (hoà: ghế nhỏ trước);
 * vượt 100 (do các suất 1) thì trừ ghế lớn nhất (hoà: phần dư nhỏ hơn trước, rồi ghế số lớn hơn). `d` là số nguyên nên tính bằng số nguyên, không sai số.
 */
export function damageShare(d: readonly number[]): number[] {
  const total = d.reduce((a, b) => a + b, 0);
  const rem = d.map((n) => (n * 100) % total);
  const out = d.map((n) => (n > 0 ? Math.max(1, Math.floor((n * 100) / total)) : 0));
  let left = 100 - out.reduce((a, b) => a + b, 0);
  const up = d.flatMap((n, i) => (n * 100 >= total ? [i] : [])).sort((a, b) => rem[b]! - rem[a]! || a - b);
  for (let k = 0; left > 0 && k < up.length; k++, left--) out[up[k]!]!++;
  for (; left < 0; left++) {
    let pick = 0;
    for (let i = 1; i < out.length; i++) if (out[i]! > out[pick]! || (out[i] === out[pick] && rem[i]! <= rem[pick]!)) pick = i;
    out[pick]!--;
  }
  return out;
}

export abstract class BossBase {
  pos: Vec;
  prev: Vec;
  home: Vec;
  facing: Vec = { x: 0, y: 1 };
  facing4: Facing4 = 'down';
  flipX = false;
  state = 'dormant';
  stateSince = 0;
  stateUntil = 0;
  phase = 1;
  hp: number;
  maxHp: number;
  atk: number;
  readonly def: number;
  readonly radius: number;
  /** Đội nhiều anh hùng: chỗ đang bị nhắm (chọn theo đe dọa − khoảng cách, dính 2 s — xem `World.pickTarget`). */
  targetSeat = -1;
  targetUntil = 0;

  constructor(
    readonly spec: BossDef,
    readonly level: number,
    pos: Vec,
    readonly spawnId: string,
  ) {
    this.pos = { ...pos };
    this.prev = { ...pos };
    this.home = { ...pos };
    this.radius = spec.radius;
    const at = (s: { base: number; perLevel: number }) => Math.round(s.base + s.perLevel * (level - 1));
    this.hp = this.maxHp = at(spec.hp);
    this.atk = at(spec.atk);
    this.def = at(spec.def);
  }

  get id() {
    return this.spec.id;
  }

  /** Luật creepLive (liveRules): bật khi World dựng boss với cờ live. null = như cũ. */
  live: { lethalMs: number; phaseMs: number; exposedMs: number; lethalRadius: number; teleMul: number; hitPct: number; hitPctParty: number; lethalCdMs: number; d: LiveD } | null = null;
  /** Combo 3 đòn (0.7.11): bước hiện tại (0 = không trong combo), giờ bước gần nhất, giờ được phép mở combo kế. */
  comboStep = 0;
  private comboAt = 0;
  private nextComboAt = 0;
  /** Lần boss hồi máu vì bé ngã gần nhất (đội: cách ≥ 10 s). */
  lastHealAt = -1e9;
  /** Đội: bit i = bé chỗ i đã làm boss hồi máu một lần (mỗi bé 1 lần). */
  healedMask = 0;
  /** PD-901/911 (ván từ 4 bé): tổng máu đã hồi vì bé ngã trong lượt này (≤ 3 × healPct); 1–3 bé luôn 0 nên không vào ảnh mạng. */
  healedHp = 0;
  /** 🛡 Gọi giáp (0.7.12, live): giờ bắt đầu báo trước, giờ giáp hết, giờ được gọi lại. */
  private armorWarnAt = 0;
  private armorUntil = 0;
  private nextArmorAt = 0;
  /** Hồi máu khi yên (0.7.12): giờ nhận sát thương gần nhất, phần lẻ chưa cộng, máu đã hồi chưa báo FE, giờ báo gần nhất. */
  private lastDamagedAt = 0;
  private regenAcc = 0;
  private regenPend = 0;
  private regenEmitAt = 0;
  /** Giờ (World) đòn chí tử được dùng lại; đòn đến sớm hơn chỉ là đòn mạnh (không chí tử). */
  lethalReadyAt = 0;
  private lethalArmed = false;
  /** Cuối pha vô địch: số đòn chí tử, số vòng đỏ đồng thời (Dễ 1/1; Vừa/Khó theo combat.bossDifficulty.ults). */
  ults = { count: 1, conc: 1 };
  private ultSched: { warnAt: number; hitAt: number; warned: boolean; fired: boolean; seat: number; c: Vec | null }[] = [];
  /** Lộ lõi sau pha vô địch (giờ World) và cờ đã báo vòng chí tử cuối pha. */
  liveExposedUntil = 0;

  /** Đòn chí tử (MONSTER-MECHANICS §1): mỗi boss 1 đòn; trạng thái gây sát thương của đòn đó. Chỉ khi cờ live. */
  get lethalNow() {
    return !!this.live && this.lethalArmed && !!LETHAL_STATES[this.spec.id]?.includes(this.state);
  }

  /** Hình vọng ở đấu trường ký ức (SQ-CANH, bible 12.1/12.3): người canh đèn đã được cứu, đây chỉ là bài luyện tập. */
  echo = false;

  /** Biến thể độ khó cao (Journeys chọn "Khó"/"Rất khó" → `boss:<vùng>|d=…`). */
  difficulty: BossDifficulty = 'medium';

  get displayName() {
    const base = this.echo ? `Hình vọng ${this.spec.name}` : this.spec.name;
    return this.difficulty === 'medium' ? base : `${base} · ${DIFF_LABEL[this.difficulty]}`;
  }

  /** Hệ số rút quãng nghỉ / sơ hở theo độ khó (M4: "rút ngắn quãng nghỉ, không rút ngắn báo trước"). */
  get restK() {
    if (this.live) return 1; // live: nhịp đã tính ở `atkSpeed` (set 'recover'), không nhân chồng
    return this.difficulty === 'very_hard' ? 0.6 : this.difficulty === 'hard' ? 0.75 : 1;
  }

  /**
   * Biến thể độ khó cao: đòn mạnh hơn (rất khó thêm chút máu) + mỗi boss thêm đòn/cơ chế riêng (`onDifficulty`). Báo trước giữ nguyên.
   * Rất khó: vào giai đoạn 2 gọi thêm 2 quái của vùng (một lần mỗi trận).
   */
  makeHard(w: World, d: BossDifficulty) {
    if (d === 'medium') return;
    this.difficulty = d;
    const bd = this.live ? w.content.combat.bossDifficulty[d] : undefined;
    if (bd && this.live) {
      // creepLive (BOSS-DIFFICULTY): bảng mới THAY hệ số cũ (không nhân chồng). Tốc / nghỉ giữa đòn giữ qua restK + onDifficulty cũ (khớp ×1,1/1,2 và ×0,75/0,6).
      this.hp = this.maxHp = Math.round(this.maxHp * bd.hp);
      this.atk = Math.round(this.atk * bd.atk);
      Object.assign(this.live, { lethalMs: bd.lethalMs, lethalCdMs: bd.lethalCdMs, exposedMs: bd.exposedMs, teleMul: bd.teleMul, hitPct: bd.hitPct, hitPctParty: bd.hitPctParty, d: bd });
      this.setUlts(bd.ults, w.powerN);
    } else {
      const k = d === 'very_hard' ? { hp: 1.1, atk: 1.2 } : { hp: 1, atk: 1.1 }; // khó hơn nhờ đòn/nhịp, không chỉ dày máu
      this.hp = this.maxHp = Math.round(this.maxHp * k.hp);
      this.atk = Math.round(this.atk * k.atk);
    }
    this.onDifficulty(w, d);
  }

  private setUlts(ults: readonly (readonly number[])[], n: number) {
    const u = ults[Math.min(ults.length, Math.max(1, n)) - 1];
    if (u) this.ults = { count: u[0]!, conc: Math.min(2, u[1]!) };
  }

  /**
   * PD-888 (BALANCE 1.5): lấy sức mạnh của `f` — trùm y hệt nếu dựng lúc này theo số bé còn lại — rồi về mốc đầu pha đang đánh.
   * Chỉ World gọi, khi trùm còn ngủ hoặc sắp đặt lại. Không chia ngược số cũ: trùm nhân máu qua nhiều lần làm tròn.
   */
  refit(f: BossBase) {
    this.maxHp = f.maxHp;
    this.atk = f.atk;
    this.restMul = f.restMul;
    this.partyAdds = f.partyAdds;
    this.ults = f.ults;
    this.extra = f.extra && (this.extra ?? f.extra);
    this.hp = this.phaseHp();
  }

  /** Tốc chạy ×(live, theo mức); 1 khi không live. */
  get moveMul() {
    return this.live?.d.moveSpeed ?? 1;
  }

  /** Loại đòn đang gây sát thương (live): 'heavy' = đòn 3 của combo hoặc đòn chí tử khi còn hồi 💨; 'basic' = đòn thường; còn lại = chiêu. */
  hitKind(): 'basic' | 'skill' | 'heavy' {
    if (this.comboStep >= 3 || LETHAL_STATES[this.spec.id]?.includes(this.state)) return 'heavy';
    return BASIC_STATES.includes(this.state) ? 'basic' : 'skill';
  }

  /** Đội ≥ 2 (`partyScale`): nhân quãng nghỉ giữa đòn (PatternBoss tự nhân vào `restMs`; Gấu Rêu qua `restMul`). */
  restMul = 1;
  /** Số quái phụ gọi ở giai đoạn 2 theo `bossAdds` (0 = chỉ luật Rất khó cũ). */
  partyAdds = 0;
  /** Mẫu đòn phối hợp riêng của boss (đội ≥ 2), null khi một mình. */
  extra: PartyExtra | null = null;

  /** Áp hàng `partyScale` (HP/sát thương đã nhân ở `createBoss`; đây là phần mẫu đòn/quái phụ/nhịp). Hàng n = 1 không đổi gì. */
  applyParty(row: { bossRestMul: number; bossAdds: number; bossExtraPatterns: number }) {
    this.restMul = row.bossRestMul;
    this.partyAdds = row.bossAdds;
    const kind = EXTRA_BY_BOSS[this.spec.id];
    if (row.bossExtraPatterns > 0 && kind) this.extra = new PartyExtra(kind);
    if (row.bossRestMul !== 1) this.onPartyRest(row.bossRestMul);
  }

  /** Module có bảng nhịp riêng (PatternBoss) nhân vào đây. */
  protected onPartyRest(_mul: number) {}

  private addsDone = false;

  /** Rất khó: 2 quái vùng (cận chiến + đánh xa) xuất hiện ở mép phòng, xa người chơi, khi boss sang giai đoạn 2. */
  private spawnAdds(w: World) {
    // Số quái phụ theo số bé đang tính sức mạnh: ván có bé đã rời hoặc từ 4 bé; 1–3 bé không ai rời giữ số lúc dựng màn.
    const party = w.weakened || w.partyN >= 4 ? w.power.bossAdds : this.partyAdds;
    const count = Math.max(this.difficulty === 'very_hard' ? 2 : 0, party);
    if (count === 0 || this.addsDone) return;
    this.addsDone = true;
    const defs = [...w.content.enemies.values()].filter((e) => e.regionId === this.spec.regionId);
    const pick = Array.from({ length: count }, (_, i) => defs.find((e) => e.role === (i % 2 === 0 ? 'melee' : 'ranged'))).filter((e) => !!e);
    const hs = w.heroes.map((x) => x.pos);
    const spots: Vec[] = [];
    for (let ty = 1; ty < w.grid.h - 1; ty++)
      for (let tx = 1; tx < w.grid.w - 1; tx++) {
        const c = { x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE };
        if (w.grid.isSolid(tx, ty) || w.isSoftWall(tx, ty) || hs.some((h) => Math.hypot(c.x - h.x, c.y - h.y) < 5 * TILE) || Math.hypot(c.x - this.pos.x, c.y - this.pos.y) < 3 * TILE) continue;
        if (![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !w.grid.isSolid(tx + dx!, ty + dy!))) continue;
        spots.push(c);
      }
    pick.forEach((def, i) => {
      const s = spots[Math.floor(((i + 0.5) / pick.length) * spots.length)];
      if (!s) return;
      const e = w.spawnEnemy(def.id, Grid.tileOf(s.x), Grid.tileOf(s.y));
      e.aggro = true;
      w.emit({ type: 'bossFx', fx: 'adds', x: s.x, y: s.y });
    });
  }

  /** Bài tập riêng của hình vọng (SQ-CANH-02/03/04, `echoTrials.ts`). */
  trial: EchoTrial | null = null;

  /** Biến thể hình vọng: nhịp nhanh hơn (rút quãng nghỉ), KHÔNG rút ngắn báo trước (M4: độ khó cao); kèm bài tập theo nhiệm vụ. */
  makeEcho(w?: World, questId?: string) {
    this.echo = true;
    if (w && questId) this.trial = echoTrialFor(questId, w, this);
  }

  /** Đồ vật phòng boss + của bài tập (lớp hiển thị gọi hàm này). */
  allProps(w: World): BossProp[] {
    const own = this.props(w);
    return this.trial && this.alive ? [...own, ...this.trial.props(w, this)] : own;
  }

  /** Gợi ý HUD: bài tập đang báo trước thì ưu tiên. */
  allTip(w: World): string | null {
    return (this.trial && this.alive && this.state !== 'dormant' ? this.trial.tip(w, this) : null) ?? this.tip(w);
  }

  /** Gợi ý bot: bài tập đang cần (che gương, trú mưa, mở cửa) thì ưu tiên. */
  hint(w: World, h: Hero = w.hero): { goal: Vec; interact?: boolean; attack?: Vec; hold?: boolean } | null {
    const t = this.trial && this.state !== 'dormant' ? this.trial.botHint(w, this, h) : null;
    return t ?? this.botHint?.(w, h) ?? null;
  }

  get alive() {
    return this.state !== 'defeated';
  }

  /** Bất tử khi ngủ / biến hình / đã hạ, hoặc khi module báo đang có giáp. */
  get invulnerable() {
    return this.state === 'dormant' || this.state === 'phase_change' || this.state === 'defeated' || this.armorOn || this.guarded();
  }

  /** Giáp 🛡 đang bật (đặt lại mỗi lượt `updateLive`). */
  armorOn = false;

  /** 0.7.12 (live): gọi giáp + hồi máu khi yên. Chạy mỗi lượt khi boss còn sống và đã thức. */
  private updateLive(w: World, dt: number) {
    const d = this.live?.d;
    if (!d || this.state === 'dormant' || this.state === 'defeated') return;
    const now = w.time;
    if (this.nextArmorAt === 0) {
      this.nextArmorAt = now + d.armorCdMs;
      this.lastDamagedAt = now;
      this.regenEmitAt = now;
    }
    if (this.armorOn && now >= this.armorUntil) {
      this.armorOn = false;
      w.emit({ type: 'bossArmor', state: 'off', ms: 0, x: this.pos.x, y: this.pos.y });
    }
    if (d.armorMs > 0 && this.state !== 'phase_change') {
      if (this.armorWarnAt > 0 && now >= this.armorWarnAt + d.armorWarnMs) {
        this.armorWarnAt = 0;
        this.armorOn = true;
        this.armorUntil = now + d.armorMs;
        this.nextArmorAt = now + d.armorMs + d.armorCdMs;
        w.emit({ type: 'bossArmor', state: 'on', ms: d.armorMs, x: this.pos.x, y: this.pos.y });
      } else if (this.armorWarnAt === 0 && !this.armorOn && now >= this.nextArmorAt) {
        this.armorWarnAt = now;
        w.emit({ type: 'bossArmor', state: 'warn', ms: d.armorWarnMs, x: this.pos.x, y: this.pos.y });
      }
    }
    if (d.idleHealPct > 0 && this.state !== 'phase_change' && this.hp < this.maxHp && now - this.lastDamagedAt >= d.idleHealAfterMs) {
      this.regenAcc += (this.maxHp * d.idleHealPct * dt) / 1000;
      const whole = Math.min(Math.floor(this.regenAcc), this.maxHp - this.hp);
      if (whole > 0) {
        this.regenAcc -= whole;
        this.hp += whole;
        this.regenPend += whole;
      }
    }
    if (this.regenPend > 0 && now - this.regenEmitAt >= 1000) {
      w.emit({ type: 'bossRegen', amount: this.regenPend, x: this.pos.x, y: this.pos.y });
      this.regenPend = 0;
      this.regenEmitAt = now;
    }
  }

  /** Lõi lộ → nhận thêm sát thương (module quyết định). */
  get exposed() {
    return false;
  }

  /** Giáp tạm thời (VD cua cuộn mình) — đòn bị chặn. */
  protected guarded() {
    return false;
  }

  set(state: string, now: number, ms = 0) {
    this.state = state;
    // Hồi chiêu đòn chí tử: chỉ đòn bắt đầu báo trước khi đã hết hồi mới "armed"; đòn đến sớm → đòn mạnh thường.
    if (this.live && state.startsWith('telegraph_') && LETHAL_STATES[this.spec.id]?.includes(state)) {
      this.lethalArmed = now >= this.lethalReadyAt;
      if (this.lethalArmed) this.lethalReadyAt = now + Math.max(ms, this.live.lethalMs) + this.live.lethalCdMs;
    }
    // Combo 3 đòn (0.7.11, live): mỗi comboEveryMs; đòn 1–2 báo `comboTeleMs` (Dễ 600, Vừa / Khó 400), đòn 3 (💨) báo 800 ms; đòn chí tử không vào combo.
    const d = this.live?.d;
    let combo = false;
    if (d && d.comboEveryMs > 0 && ms > 0 && state.startsWith('telegraph_')) {
      if (this.nextComboAt === 0) this.nextComboAt = now + d.comboEveryMs;
      if (this.lethalNow) this.comboStep = 0;
      else {
        if (this.comboStep > 0 && now - this.comboAt > 5000) this.comboStep = 0;
        if (this.comboStep > 0) this.comboStep++;
        else if (now >= this.nextComboAt) this.comboStep = 1;
        if (this.comboStep > 0) {
          this.comboAt = now;
          ms = this.comboStep >= 3 ? 800 : d.comboTeleMs;
          combo = true;
        }
      }
    }
    if (d && state === 'recover' && ms > 0) {
      if (this.comboStep >= 3) {
        this.comboStep = 0;
        this.nextComboAt = now + d.comboEveryMs;
      } else if (this.comboStep > 0) ms = Math.min(ms, 300);
      ms = Math.round(ms / d.atkSpeed);
    }
    if (!combo) {
      if (this.live && ms > 0 && this.lethalNow) ms = Math.max(ms, this.live.lethalMs); // báo trước đòn chí tử ≥ lethalMs
      else if (this.live && ms > 0 && this.live.teleMul < 1 && state.startsWith('telegraph_')) ms = this.teleScale(ms);
    }
    this.stateSince = now;
    this.stateUntil = now + ms;
  }

  face(dx: number, dy: number) {
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return;
    this.facing = { x: dx / len, y: dy / len };
    if (Math.abs(this.facing.x) >= 0.38) {
      this.facing4 = 'side';
      this.flipX = this.facing.x < 0;
    } else this.facing4 = this.facing.y < 0 ? 'up' : 'down';
  }

  /** Mục tiêu hiện tại của boss (một mình = anh hùng duy nhất). Đòn nhắm (húc, mưa, tia) hướng vào bé này; đòn vùng trúng MỌI bé trong hình. */
  target(w: World): Hero {
    return w.pickTarget(this.pos, this, 0, true);
  }

  faceHero(w: World) {
    const h = this.target(w);
    this.face(h.pos.x - this.pos.x, h.pos.y - this.pos.y);
  }

  distToHero(w: World) {
    const h = this.target(w);
    return Math.hypot(h.pos.x - this.pos.x, h.pos.y - this.pos.y);
  }

  /** Mốc HP của pha hiện tại (để về chỗ không mất tiến độ). */
  phaseHp(phase = this.phase) {
    return phase <= 1 ? this.maxHp : Math.round(this.maxHp * this.spec.phases[phase - 2]!);
  }

  /** Nhận đòn; trả về sát thương thực (0 nếu bất tử). */
  /** 0.9.6: đòn vừa rồi là đòn hiểm (chỉ đọc cho cờ `backstab` của sự kiện bossHit; không vào snapshot, không ảnh hưởng số). */
  backstab = false;
  /** S97-13 độc bám boss (có sát thương, không chậm, không 💤); nghề cũ luôn 0. */
  poisonUntil = 0;
  poisonNextAt = 0;
  poisonDmg = 0;
  poisonStacks = 0;
  poisonSeat = 0;
  takeHit(w: World, atk: number, seat = 0, shadow = false, stealthed = false, noBuff = false): number {
    this.backstab = false;
    if (this.invulnerable) return 0;
    if (this.shieldBlocks(w, w.heroes[seat] ?? w.hero)) {
      w.emit({ type: 'bossFx', fx: 'shield_block', x: this.pos.x + this.facing.x * this.radius, y: this.pos.y + this.facing.y * this.radius });
      return 0; // nơi gọi phát 'blocked'
    }
    const bm = noBuff ? 0 : w.heroes[seat]?.buffAmt('damage', w.time) ?? 0; // K-393 + buff Dược Sĩ, lấy lớn nhất (`noBuff`: nhịp độc đã chốt buff lúc bám, S97-13 D8)
    if (bm > 0) atk *= 1 + bm;
    const bs = shadow ? 1 : w.backstabFor(seat, this, stealthed);
    this.backstab = bs > 1;
    if (!noBuff) atk *= 1 + w.beastMark(this.pos, this.radius); // GT-2 dấu của chim (nhịp độc `noBuff` đã chốt số)
    atk *= bs; // 0.9.6 đòn hiểm (backstabMul = 0 → ×1); phá ẩn chỉ ở đánh thường / bắn / cast / bị trúng (TECH §8.5)
    const dmg = Math.round(mitigate(atk, this.def) * (this.exposed || w.time < this.liveExposedUntil ? this.spec.exposedDamageMul : 1) * (this.trial?.damageMul(w, this) ?? 1));
    return this.applyDamage(w, dmg, seat);
  }

  /** G1: chỗ `seat` đổi sang bé khác → bỏ công trùm, dấu đã hồi máu, mục tiêu và độc của bé cũ. Lớp trùm có nhớ theo chỗ thì ghi đè. */
  forgetSeat(seat: number) {
    if (this.targetSeat === seat) this.targetSeat = -1;
    this.healedMask &= ~(1 << seat);
    if (seat < this.dealt.length) this.dealt[seat] = 0;
    if (this.poisonStacks > 0 && this.poisonSeat === seat) this.poisonStacks = this.poisonDmg = this.poisonUntil = this.poisonNextAt = this.poisonSeat = 0;
  }

  /** Máu thực mỗi ghế đã trừ (chỉ đếm khi có Giáp), để chia `dmgShare` lúc hạ. */
  private readonly dealt: number[] = [];

  /** Uid quy ước của boss làm mục tiêu cỗ máy (như `p.hit.has(-1)`, S97-19 C4 GA5). */
  readonly uid = -1;

  /** Đòn cỗ máy (S97-19 C4, GA3, như `hitEnemy` có `engine`): số trừ máu TRƯỚC trần = `atk` × lộ lõi × thử thách; bỏ buff, đòn hiểm, `mitigate`. 0 khi bất tử / khiên chặn (không tính trần, không vào thanh dư). */
  engineDamage(w: World, atk: number, seat: number): number {
    this.backstab = false;
    if (this.invulnerable || this.shieldBlocks(w, w.heroes[seat] ?? w.hero)) return 0;
    return Math.round(atk * (this.exposed || w.time < this.liveExposedUntil ? this.spec.exposedDamageMul : 1) * (this.trial?.damageMul(w, this) ?? 1));
  }

  /** Đuôi `takeHit` (S97-19 C3, tách nguyên thứ tự): trừ máu, hạ boss / đổi pha; dùng chung cho đòn thường và đòn cỗ máy. Trả `dmg`. */
  applyDamage(w: World, dmg: number, seat: number): number {
    // Lấp 0 cho ghế chưa đánh: mảng thủng không qua được ảnh mạng → chủ phòng mới mất công đã đánh (`dmgShare`).
    while (w.engines?.armor && this.dealt.length < seat) this.dealt.push(0);
    if (w.engines?.armor && seat >= 0) this.dealt[seat] = (this.dealt[seat] ?? 0) + Math.min(dmg, this.hp); // AC-097G-9-2: số trừ thực theo ghế
    this.hp = Math.max(0, this.hp - dmg);
    if (dmg > 0) this.lastDamagedAt = w.time;
    this.onHit(w);
    if (this.hp <= 0) {
      this.set('defeated', w.time);
      if (w.engines?.armor) w.engines.onKill(w, this); // Giáp: xoá dấu TÍCH (uid −1) và trạng thái (AC-097G-2-8), mọi kiểu hạ
      w.clearDangers(this);
      this.onDefeated(w);
      w.emit({ type: 'bossDefeated', bossId: this.spec.id, spawnId: this.spawnId, level: this.level, x: this.pos.x, y: this.pos.y, ...(this.difficulty !== 'medium' ? { difficulty: this.difficulty } : {}), seat, credit: w.creditSeats(this.pos, seat), ...(this.dealt.some((n) => n > 0) ? { dmgShare: damageShare(w.heroes.map((_, i) => this.dealt[i] ?? 0)) } : {}) });
    } else {
      const next = this.spec.phases[this.phase - 1];
      if (next !== undefined && this.hp <= this.maxHp * next) {
        this.phase++;
        w.clearDangers(this);
        this.extra?.cancel();
        const bd = this.live && this.difficulty !== 'medium' ? w.content.combat.bossDifficulty[this.difficulty] : undefined;
        if (bd && (w.weakened || w.partyN >= 4)) this.setUlts(bd.ults, w.powerN); // chiêu cuối theo số bé còn lại, như quái phụ
        this.set('phase_change', w.time, this.spec.phaseChangeMs + (this.live?.phaseMs ?? 0) + (this.ults.count - 1) * this.ultGap);
        w.emit({ type: 'bossPhase', phase: this.phase });
        if (this.phase === 2) this.spawnAdds(w);
      }
    }
    return dmg;
  }

  update(w: World, dt: number) {
    const now = w.time;
    this.updateLive(w, dt);
    switch (this.state) {
      case 'defeated':
        return;
      case 'dormant': {
        // Thức khi BẤT KỲ bé còn đứng thấy được trong tầm.
        const seen = w.targetPool.some((h) => h.state !== 'down' && Math.hypot(h.pos.x - this.pos.x, h.pos.y - this.pos.y) < this.spec.aggroTiles * TILE && w.grid.lineOfSight(this.pos.x, this.pos.y, h.pos.x, h.pos.y));
        if (seen) {
          this.set('recover', now, 1200); // "thức dậy" — chưa đánh ngay
          this.onAwake(w);
          w.emit({ type: 'bossAwake', name: this.displayName });
        }
        return;
      }
      case 'phase_change': {
        // creepLive: cuối pha vô địch có `ults.count` đòn chí tử (vòng đỏ; vòng 0 quanh boss, vòng sau dưới chân bé), rồi lộ lõi ×exposedDamageMul.
        const lv = this.live;
        if (lv) {
          if (this.ultSched.length === 0) {
            const gap = this.ultGap;
            // Từ 4 bé: vòng nhắm bé bắt đầu từ một bé ngẫu nhiên, không cố định hai bé đầu.
            const from = w.partyN >= 4 ? w.rng.int(0, w.heroes.length - 1) : 0;
            for (let k = 0; k < this.ults.count; k++) {
              const hitAt = this.stateUntil - (this.ults.count - 1 - k) * gap;
              this.ultSched.push({ warnAt: hitAt - lv.lethalMs, hitAt, warned: false, fired: false, seat: k && k + from, c: null });
            }
          }
          for (const u of this.ultSched) {
            if (!u.warned && now >= u.warnAt) {
              u.warned = true;
              if (u.seat > 0) {
                const alive = w.heroes.filter((x) => x.state !== 'down' && !x.removed);
                const t = alive[(u.seat - 1) % Math.max(1, alive.length)];
                u.c = t ? { ...t.pos } : { ...this.pos };
              } else u.c = { ...this.pos };
              w.warn({ type: 'circle', from: { ...u.c }, radius: lv.lethalRadius }, lv.lethalMs, 0, this, -1, true);
            }
            if (!u.fired && now >= u.hitAt && u.c) {
              u.fired = true;
              w.lethalCircle(u.c, lv.lethalRadius);
            }
          }
        }
        if (now >= this.stateUntil) {
          if (lv) {
            this.liveExposedUntil = now + lv.exposedMs;
            this.ultSched = [];
          }
          this.onPhase(w, this.phase);
          this.set('recover', now, 900);
        }
        return;
      }
    }
    if (w.targetPool.every((h) => h.state === 'down')) {
      if (this.state !== 'idle') this.set('idle', now);
      return;
    }
    this.trial?.update(w, this);
    this.extra?.update(w, this);
    this.act(w, dt);
  }

  /** Báo trước 1 vùng (cam) gắn với boss này — bot/AI né được; vùng tự hết sau durationMs + lingerMs. */
  /** Báo trước đòn thường theo mức Vừa/Khó: nhân teleMul, sàn 700 ms (không bao giờ dài hơn gốc). */
  /** Cách nhau giữa các đòn chí tử cuối pha: tuần tự 1000 ms, đồng thời lệch 500 ms. */
  get ultGap() {
    return this.ults.conc > 1 ? 500 : 1000;
  }

  private teleScale(ms: number) {
    return this.live && this.live.teleMul < 1 ? Math.min(ms, Math.max(700, Math.round(ms * this.live.teleMul))) : ms;
  }

  warn(w: World, shape: TelegraphShape, durationMs: number, lingerMs = 0) {
    const lethal = this.lethalNow;
    if (!lethal && this.live) durationMs = this.teleScale(durationMs);
    w.warn(shape, lethal && this.live ? Math.max(durationMs, this.live.lethalMs) : durationMs, lingerMs, this, -1, lethal);
  }

  /** Người chơi được giải cứu: boss về chỗ, giữ mốc pha. */
  reset(now: number) {
    if (!this.alive) return;
    this.pos = { ...this.home };
    this.prev = { ...this.home };
    this.hp = this.phaseHp();
    this.healedHp = 0; // PD-911: đặt lại là một lượt trùm mới
    this.targetSeat = -1;
    this.extra?.cancel();
    this.armorOn = false;
    this.armorWarnAt = this.armorUntil = this.nextArmorAt = 0;
    this.regenAcc = this.regenPend = 0;
    this.set('dormant', now);
    this.trial?.onReset();
    this.onReset();
  }

  /** Khôi phục từ bản lưu giữa trận. */
  restorePhase(w: World, phase: number) {
    for (let p = 2; p <= phase; p++) this.onPhase(w, p);
    this.phase = phase;
    this.reset(w.time);
  }

  /** Gợi ý cho bot test: tới điểm nào / tương tác / đánh vật gì (boss có cơ chế phòng). */
  botHint?(w: World, h: Hero): { goal: Vec; interact?: boolean; attack?: Vec; hold?: boolean } | null;

  /** Đồ vật phòng boss để vẽ (mặc định không có). */
  props(_w: World): BossProp[] {
    return [];
  }

  /** Giới hạn tầm nhìn (ô) khi phòng tối/sương; null = không giới hạn. */
  visionCap(_w: World): number | null {
    return null;
  }

  /** Nguồn sáng thêm (đèn đã thắp). */
  lights(_w: World): { pos: Vec; radius: number }[] {
    return [];
  }

  /** Vận tốc (px/s) kéo anh hùng `h` (sàn xoay…); null = không. Tính riêng từng bé theo vị trí của bé. */
  heroPush(_w: World, _h: Hero): Vec | null {
    return null;
  }

  /** Khiên chặn đòn của người chơi (VD đánh từ phía trước). */
  protected shieldBlocks(_w: World, _attacker: Hero): boolean {
    return false;
  }

  /** Hệ số tốc độ người chơi tại điểm p (bùn tím…). */
  heroSpeedMul(_w: World, _p: Vec): number {
    return 1;
  }

  /** Dòng gợi ý cơ chế cho HUD (VD "Giẫm công tắc cùng hàng ray!"). */
  tip(_w: World): string | null {
    return null;
  }

  /** Hành vi theo trạng thái riêng (đã lọc ngủ/biến hình/hạ/người chơi bị hạ). */
  protected abstract act(w: World, dt: number): void;
  abstract clip(): BossClip;
  protected onAwake(_w: World) {}
  protected onHit(_w: World) {}
  protected onDefeated(_w: World) {}
  /** Vừa sang pha mới (sau biến hình) — đổi phòng, bật vùng chậm… */
  protected onPhase(_w: World, _phase: number) {}
  /** Biến thể độ khó cao: module chỉnh đòn riêng (thêm lượt bổ nhào, nhịp tường…). */
  protected onDifficulty(_w: World, _d: BossDifficulty) {}
  protected onReset() {}
}

type PartyBossRow = { bossHpMul: number; bossDamageMul: number; bossRestMul: number; bossAdds: number; bossExtraPatterns: number };
type BossCtor = new (level: number, pos: Vec, spawnId: string) => BossBase;
/** Trạng thái gây sát thương của đòn chí tử mỗi boss (vòng ĐỎ, không né = chết). */
/** Số liệu 0.7.11 trong `combat.bossDifficulty[mức]` (sát thương theo % máu bé, hồi máu boss, combo, tốc). */
export interface LiveD {
  hitBasicPct: number;
  hitSkillPct: number;
  hitHeavyPct: number;
  healPct: number;
  comboEveryMs: number;
  comboTeleMs: number;
  atkSpeed: number;
  moveSpeed: number;
  armorMs: number;
  armorCdMs: number;
  armorWarnMs: number;
  idleHealPct: number;
  idleHealAfterMs: number;
}

/** Trạng thái gây sát thương của đòn thường (cận chiến); mọi đòn khác là chiêu. */
const BASIC_STATES: readonly string[] = ['telegraph_slam', 'charge', 'lunge', 'sweep', 'telegraph_sweep', 'telegraph_tail'];

const LETHAL_STATES: Record<string, readonly string[]> = {
  moss_bear: ['telegraph_cannon'],
  crystal_crab: ['telegraph_clamp'],
  giant_mushroom: ['telegraph_wave'],
  mech_knight: ['telegraph_spin'],
  eclipse_dragon: ['telegraph_breath', 'open'],
};

const REGISTRY = new Map<string, { def: BossDef; ctor: BossCtor }>();

export function registerBoss(def: BossDef, ctor: BossCtor) {
  REGISTRY.set(def.id, { def, ctor });
}

export function createBoss(id: string, level: number, pos: Vec, spawnId: string, scale?: { hp: number; atk: number; def: number }, party?: PartyBossRow, live?: { bossHp: number; bossAtk: number; lethalMs: number; bossPhaseMs: number; exposedMs: number; lethalRadius: number; hitPct: number; hitPctParty: number; lethalCdMs: number; d: LiveD } | null): BossBase {
  const b = REGISTRY.get(id);
  if (!b) throw new Error(`Boss chưa đăng ký: ${id}`);
  const boss = new b.ctor(level, pos, spawnId);
  // Hệ số cân bằng từ content (combat.bossScale — ghi đè được lúc chạy, Docs/balance/BALANCE.md).
  if (scale) {
    const m = boss as { hp: number; maxHp: number; atk: number; def: number };
    m.hp = m.maxHp = Math.round(m.maxHp * scale.hp);
    m.atk = Math.round(m.atk * scale.atk);
    m.def = Math.round(m.def * scale.def);
  }
  // creepLive: boss dày máu / đau hơn + đòn chí tử + bất tử đổi pha dài hơn (liveRules).
  if (live) {
    const m = boss as { hp: number; maxHp: number; atk: number };
    m.hp = m.maxHp = Math.round(m.maxHp * live.bossHp);
    m.atk = Math.round(m.atk * live.bossAtk);
    if (live.lethalMs > 0) boss.live = { lethalMs: live.lethalMs, phaseMs: live.bossPhaseMs, exposedMs: live.exposedMs, lethalRadius: live.lethalRadius, teleMul: 1, hitPct: live.hitPct, hitPctParty: live.hitPctParty, lethalCdMs: live.lethalCdMs, d: live.d };
  }
  // Cân bằng theo số người: dày máu/đòn thêm và mẫu đòn phối hợp. Hàng n = 1 (nhân 1, 0 mẫu) không đổi gì.
  if (party) {
    const m = boss as { hp: number; maxHp: number; atk: number };
    if (party.bossHpMul !== 1) m.hp = m.maxHp = Math.round(m.maxHp * party.bossHpMul);
    if (party.bossDamageMul !== 1) m.atk = Math.round(m.atk * party.bossDamageMul);
    boss.applyParty(party);
  }
  return boss;
}

export function bossDef(id: string): BossDef | undefined {
  return REGISTRY.get(id)?.def;
}

export function registeredBosses(): BossDef[] {
  return [...REGISTRY.values()].map((b) => b.def);
}
