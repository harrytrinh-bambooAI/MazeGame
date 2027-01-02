// K-260101-260 · bài đo tạm (KHÔNG commit vào src). Chép vào worktree đo: src/sim/zzk260.test.ts. Không sửa dữ liệu trên đĩa.
// K_ARMS=base,elem,cross:<id>,lane:<laneId>:<tier> K_CELLS=forest:10:1 (vùng:cấp:số bé 1..6) K_CLS=guardian,mage,ranger
// K_KIND=maze|boss|pack (K-317 pack: 10 đợt 6 quái thường của vùng, trong sân trùm trống (đã bỏ trùm); đo riêng sức đánh, nhanh hơn chạy cả mê cung) K_SEEDS=3 K_SEED0=0 K_MIN=10 K_CAP=0.0015 K_OUT=tệp.jsonl (tuyệt đối)
// K-260101-306 (M1, TECH-103-HE 4.1): dùng hệ THẬT của lõi, không vá. Núm thêm:
//   K_HE=1      bật cờ `elements` cho mọi nhánh của lượt (nhánh `elem` luôn bật)
//   K_ORDER=A|B|C  thứ tự bấm kiểu K-740 (A = SPACE>K>L, B = K>L>SPACE, C = L>K>SPACE): bấm chiêu đầu tiên dùng được; trùm: chỉ khi trong 5 ô; giữ đầy máu bé
//   K_ADDS=1    trận trùm thêm 1 quái 1 máu mỗi 3 s
//   K_POT=hp,mana  (K-412) bé uống bình: máu < 35 % uống máu, năng lượng < 20 % uống năng lượng, mang đúng số bình này; bỏ trống = không uống
//   K_POTCD=shared|split  lượt chờ chung (luật cũ) hay tách (H-78), cùng `potionCooldowns` của game
//   K_SET=khoá=số[,khoá=số]  (K-317) thử số khác cho `params` của tầng Lối đang đo (nhánh lane:), ví dụ burstMul=1.4; không sửa dữ liệu trên đĩa
//   K_BUDGET=1200  giây thật; quá thì không mở ván mới, in «K260 con=N»; chạy lại đúng lệnh là chạy tiếp (bỏ ván đã có trong K_OUT cùng mã)
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { getContent, type ClassId } from '@/content';
import { kitCombat, kitSkillsFor } from '@/domain/character/classKit';
import { potionCooldowns, type PotionCdKind, type PotionCdMode } from '@/domain/potionCd';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { Grid, TILE } from './grid';
import { laneOfLoadout } from './engines/lanes';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const env = process.env;
const content = getContent();
/** Học chéo: số đề xuất [TẠM] (US-103-HOC-CHEO mục 4). */
const CROSS: Record<string, [string, number, number, Record<string, unknown>]> = {
  bong_doc: ['slow_zone', 22, 8000, { aheadTiles: 2.5, radius: 128, durationMs: 3000, slowMul: 0.5, damageMul: 0.8 }],
  mua_doc: ['rain', 44, 20000, { waves: 3, intervalMs: 380, radius: 192, damageMul: 1.1, aheadTiles: 3 }],
  phuoc_nho: ['potion', 20, 9000, { pick: 'nearest', buffDamage: 0.1, buffMs: 5000, rangeTiles: 6, radius: 64 }],
  thuoc_doi: ['potion', 40, 20000, { pick: 'zone', buffDamage: 0.1, buffDef: 0.1, buffMs: 5000, aheadTiles: 0, rangeTiles: 5, radius: 192 }],
  buoc_bong: ['stealth', 18, 8000, { durationMs: 1000, decoyMs: 0 }],
  man_dem: ['slow_zone', 38, 18000, { aheadTiles: 2, radius: 128, durationMs: 4000, slowMul: 0.8, damageMul: 0, veil: true }],
  chim_nho: ['beast_call', 20, 8000, { damageMul: 0, durationMs: 6000, radius: 160, summon: 'bird' }],
  soi_doi: ['beast_rush', 40, 18000, { damageMul: 2.4, projectileSpeed: 640, rangeTiles: 7, radius: 10 }],
};
const EL_OF: Record<string, string> = { bong_doc: 'doc', mua_doc: 'doc', buoc_bong: 'am', man_dem: 'am', chim_nho: 'sinhvat', soi_doi: 'sinhvat' };
const ORDERS = { A: ['SPACE', 'K', 'L'], B: ['K', 'L', 'SPACE'], C: ['L', 'K', 'SPACE'] } as const;
const order = env.K_ORDER ? ORDERS[env.K_ORDER as keyof typeof ORDERS] : null;
if (env.K_ORDER && !order) throw new Error(`K_ORDER lạ: ${env.K_ORDER}`);
const adds = env.K_ADDS === '1';
const pot = env.K_POT ? env.K_POT.split(',').map(Number) : null;
const potCd = (env.K_POTCD ?? 'split') as PotionCdMode;
/** K_SIP=máu,năng lượng: ngưỡng uống (mặc định 0.35,0.2 của US). Nới lên để đo trần: bé bấm bình sớm. */
const sip = (env.K_SIP ?? '0.35,0.2').split(',').map(Number);
const potKey = pot ? `${potCd}:${pot.join('/')}${env.K_SIP ? `@${sip.join('/')}` : ''}` : '';
/** Ngưỡng uống và loại bình (US-NUT-VAT-PHAM mục 7). */
const SIP: [PotionCdKind, 'hp' | 'mana', 'maxHp' | 'maxMana', number][] = [
  ['hp_potion', 'hp', 'maxHp', sip[0]!],
  ['mana_potion', 'mana', 'maxMana', sip[1]!],
];
const ADD_ID: Record<string, string> = { forest: 'moss_wolf', crystal_mine: 'golem_dam', mist_swamp: 'nam_dam', gear_citadel: 'linh_cot', sun_moon_castle: 'long_giap' };
/** Trạng thái trùm bị choáng (cột, quỳ, lật ngửa, kẹt, ngã). */
const STUN = new Set(['stunned', 'kneel', 'flipped', 'stuck', 'fallen']);

/** Một quái 1 máu ở ô trống gần trùm nhất (vành 2..4 ô). */
function addMinion(w: World, region: string) {
  const bx = Grid.tileOf(w.boss!.pos.x);
  const by = Grid.tileOf(w.boss!.pos.y);
  for (let r = 2; r <= 4; r++)
    for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]] as const)
      if (!w.grid.isSolid(bx + dx, by + dy)) {
        const e = w.spawnEnemy(ADD_ID[region]!, bx + dx, by + dy);
        e.hp = e.maxHp = 1;
        return;
      }
}

/** Cờ `elements` của ván theo nhánh. */
function elementsOf(arm: string): boolean {
  const mode = arm.split(':')[0]!;
  if (!['base', 'elem', 'cross', 'lane'].includes(mode)) throw new Error(`Nhánh lạ: ${arm} (phản ứng hệ chưa có mã, chờ P1)`);
  return mode === 'elem' || env.K_HE === '1';
}

const setKnob = env.K_SET ?? '';
const tuned = setKnob ? Object.fromEntries(setKnob.split(',').map((kv) => [kv.split('=')[0]!, Number(kv.split('=')[1])])) : null;

/** K-317: một đợt quái thường (máu thật) ở các ô trống quanh bé. */
function addPack(w: World, region: string, size: number) {
  const hx = Grid.tileOf(w.hero.pos.x);
  const hy = Grid.tileOf(w.hero.pos.y);
  const out: ReturnType<World['spawnEnemy']>[] = [];
  for (let r = 2; r <= 5 && out.length < size; r++)
    for (let dx = -r; dx <= r && out.length < size; dx++)
      for (let dy = -r; dy <= r && out.length < size; dy++)
        if (Math.max(Math.abs(dx), Math.abs(dy)) === r && !w.grid.isSolid(hx + dx, hy + dy)) out.push(w.spawnEnemy(ADD_ID[region]!, hx + dx, hy + dy));
  return out;
}

function one(arm: string, cls: ClassId, region: string, level: number, n: number, seed: string, kind: string) {
  const [mode, a, t] = arm.split(':');
  // K_GIAP=0: trạng thái đang phát hành (`t4Live` tắt → không Giáp, chiêu chuỗi dùng `burstMul`, Lối tối đa tầng 3).
  const giap = mode === 'lane' && env.K_GIAP !== '0';
  (content.talents as any).t4Live = giap;
  if (mode === 'lane' && env.K_CAP) (content.combat.engineArmor as any).capPctBoss = Number(env.K_CAP);
  const elements = elementsOf(arm);
  if (mode === 'lane' && tuned) Object.assign(content.engines.lanes.find((l) => l.id === a)!.tiers[Number(t)]!.params, tuned);
  const team = [...new Set<ClassId>([cls, 'guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'])].slice(0, n);
  const seats = team.map((c) => ({ stats: referenceHeroStats(content, c, level, undefined, undefined, true), petId: null, kit: kitCombat(content, c, level) }));
  const lv = resolveLevel(content, kind === 'boss' || kind === 'pack' ? `boss:${region}` : `gen:${region}:${seed}`, level, undefined, n).level;
  const engines = mode === 'lane' ? { lanes: team.map((_, i) => (i === 0 ? laneOfLoadout(content, { id: a!, t: Number(t), s: 0 }) : null)), ...(giap ? { armor: content.combat.engineArmor } : {}) } : undefined;
  const w = new World(lv, content, { seed, classKit: true, creepLive: true, elements, ...(n > 3 ? { partyCap: n } : {}), ...(engines ? { engines } : {}), ...(n === 1 ? { heroStats: seats[0]!.stats, heroKit: seats[0]!.kit } : { party: seats }) } as any);
  w.heroes.forEach((h, i) => {
    const c = team[i]!;
    h.weapon = content.classes.get(c)!.starterWeapon as typeof h.weapon;
    if (c === 'guardian') h.hasShield = true;
    h.skills = kitSkillsFor(content, c, level, {}, h.weapon);
  });
  if (mode === 'cross') {
    const [behavior, manaCost, cooldownMs, params] = CROSS[a!]!;
    w.hero.skills.K = { id: a!, classId: cls, name: a!, key: 'K', unlock: '', manaCost, cooldownMs, castMs: 250, behavior, params, desc: '', element: EL_OF[a!] } as any;
  }
  const t4skill = mode === 'lane' && Number(t) === 4 ? content.engines.lanes.find((l) => l.id === a)!.tiers[4]!.skill : null;
  if (t4skill) w.hero.skills.K = t4skill as any;
  if (w.heroes.length !== n) throw new Error(`Ô ${n} bé nhưng ván chỉ có ${w.heroes.length}`);
  if (kind === 'pack') {
    // Sân trùm không tường che: bé đứng chỗ trùm, trùm bỏ khỏi trận.
    w.hero.pos = { ...w.boss!.pos };
    w.hero.prev = { ...w.boss!.pos };
    (w as any).boss = null;
  }
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  let won = false;
  let downs = 0;
  let lost = 0;
  let casts = 0;
  /** Số lần bé ghế 0 tung từng chiêu, kể cả chiêu do CHUỖI kích. */
  const sk0: Record<string, number> = {};
  let turn = 0;
  let engaged = -1;
  let stunMs = 0;
  let nextAdd = 0;
  let strong = 0;
  let weak = 0;
  const foeEl = new Map<number, string | undefined>();
  const cd = potionCooldowns(() => content.combat.liveRules.potionCdMs, potCd);
  const stock = pot ? [...pot] : [0, 0];
  const drunk = [0, 0];
  /** Số đợt bé cần bình (đã hết lượt chờ) mà trong túi không còn; tính một lần mỗi đợt thiếu. */
  const empty = [0, 0];
  const wanting = [false, false];
  const max = 60 * 60 * Number(env.K_MIN ?? (kind === 'boss' ? 8 : kind === 'pack' ? 5 : 10));
  let pack: ReturnType<typeof addPack> = [];
  let waves = 0;
  for (let i = 0; i < max && !won; i++) {
    const ins = bots.map((b) => b.input());
    const h = w.hero;
    const sk = h.skills.K;
    const usable = (key: 'K' | 'L' | 'SPACE') => {
      const s = h.skills[key];
      return !!s && h.mana >= h.skillCost(s) && w.time >= (h.cooldownUntil[key] ?? 0);
    };
    if (order) {
      // K_ORDER: thứ tự ưu tiên cố định, thay cả lựa chọn chiêu của bot.
      const b = w.boss;
      const inRange = kind !== 'boss' || (!!b?.alive && Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y) <= 5 * TILE);
      ins[0] = { ...ins[0]!, skill: (inRange ? order.find(usable) : undefined) ?? null };
      h.hp = h.maxHp;
    } else {
      // MỌI nhánh (kể cả base) ép bấm ô K khi đã hồi: so cùng cách dùng, không phụ thuộc bot biết dùng.
      // K_FORCE=all: xoay K → L → SPACE (bé đổi dòng); K_FORCE=0: để bot tự bấm.
      const keys = env.K_FORCE === '0' ? [] : env.K_FORCE === 'all' ? (['K', 'L', 'SPACE'] as const) : (['K'] as const);
      for (let j = 0; j < keys.length; j++) {
        const key = keys[(turn + j) % keys.length]!;
        if (usable(key)) {
          ins[0] = { ...ins[0]!, skill: key };
          turn++;
          break;
        }
      }
    }
    if (ins[0]!.skill === 'K' && sk && w.time >= (h.cooldownUntil.K ?? 0) && h.mana >= h.skillCost(sk)) casts++;
    if (pot && h.state !== 'down' && !h.removed)
      SIP.forEach(([kind, cur, top, under], j) => {
        const low = h[cur] < h[top] * under;
        if (!low) return void (wanting[j] = false);
        if (cd.frac(kind, w.time) > 0) return;
        if (!stock[j]) {
          if (!wanting[j]) empty[j]!++;
          wanting[j] = true;
          return;
        }
        // Như `MazeScene.drinkPotionNow`: hồi theo `amount` của consumables.json.
        const amount = (content.consumables.get(kind)!.effect as { amount: number }).amount;
        h[cur] = Math.min(h[top], h[cur] + Math.round(h[top] * amount));
        stock[j]!--;
        drunk[j]!++;
        cd.start(kind, w.time);
      });
    if (kind === 'pack' && pack.every((e) => e.hp <= 0 || !w.enemies.includes(e))) {
      if (waves === 10) {
        won = true;
        break;
      }
      pack = addPack(w, region, 6);
      waves++;
    }
    w.step(n === 1 ? ins[0]! : ins);
    if (engaged < 0 && w.boss && w.boss.state !== 'dormant') engaged = w.time;
    if (kind === 'boss' && w.boss?.alive) {
      if (STUN.has(w.boss.state)) stunMs += 1000 / 60;
      if (adds && engaged >= 0 && w.time >= Math.max(nextAdd, engaged + 3000)) {
        addMinion(w, region);
        nextAdd = w.time + 3000;
      }
    }
    for (const e of w.enemies) foeEl.set(e.uid, e.def.element);
    for (const e of w.drainEvents() as any[]) {
      if (e.type === 'enemyHit' && e.el) {
        const m = w.elementMul(e.el, { def: { element: foeEl.get(e.uid) } } as any);
        if (m > 1) strong++;
        else if (m < 1) weak++;
      }
      if (e.type === 'heroDown') downs++;
      if (e.type === 'skillCast' && (e.seat ?? 0) === 0) sk0[e.skillId] = (sk0[e.skillId] ?? 0) + 1;
      if (e.type === 'heroHurt' && (e.seat ?? 0) === 0) lost += e.damage;
      if (kind === 'boss' ? e.type === 'bossDefeated' : e.type === 'exitReached' && w.allAtExit()) won = true;
    }
  }
  const secs = +((w.time - (kind === 'boss' ? Math.max(0, engaged) : 0)) / 1000).toFixed(1);
  return { arm, kind, cls, region, level, n, seed, won, secs, downs, hpLostPerMin: +((lost / w.hero.maxHp) * 100 * (60 / Math.max(1, secs))).toFixed(1), casts, strong, weak, stunSecs: +(stunMs / 1000).toFixed(1), he: elements, giap, order: env.K_ORDER ?? '', adds: kind === 'boss' && adds, rev: env.K_REV ?? '', set: mode === 'lane' ? setKnob : '', sk: sk0, pot: potKey, drunkHp: drunk[0], drunkMana: drunk[1], emptyHp: empty[0], emptyMana: empty[1] };
}

/** Khoá một ván: ván đã có trong K_OUT cùng khoá (cùng mã) thì bỏ qua. */
const keyOf = (r: any) => [r.kind, r.arm, r.cls, r.region, r.level, r.n, r.seed, r.order, r.adds, r.he, r.rev, r.pot ?? '', r.set ?? ''].join('|');

describe.runIf(env.K260 === '1')('K-260 đo cặp cùng hạt giống', () => {
  it('đo', () => {
    const arms = (env.K_ARMS ?? 'base,elem').split(',');
    const kind = env.K_KIND ?? 'maze';
    const done = new Set<string>();
    if (env.K_OUT && existsSync(env.K_OUT))
      for (const line of readFileSync(env.K_OUT, 'utf8').split('\n')) {
        try {
          done.add(keyOf(JSON.parse(line)));
        } catch {
          /* dòng trống hoặc cắt dở: chạy lại ván đó */
        }
      }
    const t0 = Date.now();
    const budget = Number(env.K_BUDGET ?? 1200) * 1000;
    let left = 0;
    let ran = 0;
    for (const arm of arms)
      for (const cell of (env.K_CELLS ?? 'forest:10:1').split(','))
        for (const cls of (env.K_CLS ?? 'guardian,mage,ranger').split(',') as ClassId[])
          for (let k = Number(env.K_SEED0 ?? 0), end = k + Number(env.K_SEEDS ?? 3); k < end; k++) {
            const [r, l, n] = cell.split(':') as [string, string, string];
            if (done.has(keyOf({ kind, arm, cls, region: r, level: Number(l), n: Number(n), seed: `k${k}`, order: env.K_ORDER ?? '', adds: kind === 'boss' && adds, he: elementsOf(arm), rev: env.K_REV ?? '', pot: potKey, set: arm.startsWith('lane:') ? setKnob : '' }))) continue;
            if (Date.now() - t0 > budget) {
              left++;
              continue;
            }
            const row = one(arm, cls, r, Number(l), Number(n), `k${k}`, kind);
            ran++;
            appendFileSync(env.K_OUT ?? '/dev/null', JSON.stringify(row) + '\n');
            console.log(JSON.stringify(row));
          }
    console.log(`K260 chay=${ran} con=${left}`);
  }, 3_600_000);
});
