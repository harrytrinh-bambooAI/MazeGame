// Bộ kịch bản "vàng" (Giai đoạn 1.1 · Mô phỏng N anh hùng): chạy sim với n = 1 và ghi băm trạng thái theo mốc tick.
// Fixture `baseline.json` được sinh MỘT LẦN từ mã trước khi tái cấu trúc N-hero; sau tái cấu trúc, n = 1 phải khớp từng bit.
// Chỉ dùng API tương thích (`world.hero`, `world.pet`, `step(input)`), không đụng tới API N-hero.
import { getContent, type ClassId } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { baseStats } from '@/domain/character/stats';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Rng } from '@/core/rng';
import { Bot } from '../bot';
import { NO_INPUT, type HeroInput } from '../types';
import { resolveLevel } from '../resolveLevel';
import { World } from '../world';

const content = getContent();
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'sword', alchemist: 'wand', beastmaster: 'wand' } as const;

export interface Scenario {
  id: string;
  level: string;
  cls: ClassId;
  seed: string;
  /** Cấp của nhân vật (chỉ số tham chiếu), mặc định = đầu vùng. */
  heroLevel?: number;
  /** Cấp truyền cho resolveLevel (cấp quái). */
  mazeLevel?: number;
  weak?: boolean;
  pet?: string;
  mode: 'bot' | 'script' | 'idle';
  ticks: number;
  /** Mốc băm mỗi `every` tick. */
  every?: number;
}

const gen = (r: string, s: string) => `gen:${r}:${s}`;

export const SCENARIOS: Scenario[] = [
  { id: 'forest-gen-guardian-bot', level: gen('forest', 'g1'), cls: 'guardian', seed: 'a1', mode: 'bot', ticks: 5400 },
  { id: 'forest-gen-ranger-bot-drone', level: gen('forest', 'g2'), cls: 'ranger', seed: 'a2', mode: 'bot', ticks: 5400, pet: 'drone', heroLevel: 10, mazeLevel: 10 },
  { id: 'forest-gen-mage-bot-fox', level: gen('forest', 'g3'), cls: 'mage', seed: 'a3', mode: 'bot', ticks: 5400, pet: 'fox', heroLevel: 10, mazeLevel: 10 },
  { id: 'forest-gen-guardian-script-turtle', level: gen('forest', 'g4'), cls: 'guardian', seed: 'a4', mode: 'script', ticks: 4200, pet: 'turtle', heroLevel: 10, mazeLevel: 10 },
  { id: 'forest-gen-ranger-script-weak-death', level: gen('forest', 'g5'), cls: 'ranger', seed: 'a5', mode: 'script', ticks: 4800, weak: true, pet: 'titach', heroLevel: 1, mazeLevel: 10 },
  { id: 'forest-hand-guardian-bot', level: 'forest_01', cls: 'guardian', seed: 'a6', mode: 'bot', ticks: 4800 },
  { id: 'village-script', level: 'village', cls: 'mage', seed: 'a7', mode: 'script', ticks: 1200, pet: 'drone', heroLevel: 10 },
  { id: 'mine-gen-guardian-bot', level: gen('crystal_mine', 'm1'), cls: 'guardian', seed: 'b1', mode: 'bot', ticks: 5400, heroLevel: 20, mazeLevel: 20 },
  { id: 'mine-gen-mage-bot', level: gen('crystal_mine', 'm2'), cls: 'mage', seed: 'b2', mode: 'bot', ticks: 5400, heroLevel: 20, mazeLevel: 20 },
  { id: 'swamp-gen-ranger-bot', level: gen('mist_swamp', 's1'), cls: 'ranger', seed: 'b3', mode: 'bot', ticks: 5400, heroLevel: 30, mazeLevel: 30 },
  { id: 'swamp-gen-guardian-bot', level: gen('mist_swamp', 's2'), cls: 'guardian', seed: 'b4', mode: 'bot', ticks: 5400, heroLevel: 30, mazeLevel: 30 },
  { id: 'citadel-gen-mage-bot', level: gen('gear_citadel', 'c1'), cls: 'mage', seed: 'b5', mode: 'bot', ticks: 5400, heroLevel: 40, mazeLevel: 40 },
  { id: 'citadel-gen-guardian-bot', level: gen('gear_citadel', 'c2'), cls: 'guardian', seed: 'b6', mode: 'bot', ticks: 5400, heroLevel: 40, mazeLevel: 40 },
  { id: 'castle-gen-ranger-bot', level: gen('sun_moon_castle', 'k1'), cls: 'ranger', seed: 'b7', mode: 'bot', ticks: 5400, heroLevel: 50, mazeLevel: 50 },
  { id: 'castle-gen-guardian-bot', level: gen('sun_moon_castle', 'k2'), cls: 'guardian', seed: 'b8', mode: 'bot', ticks: 5400, heroLevel: 50, mazeLevel: 50 },
  { id: 'boss-forest-guardian', level: 'boss:forest', cls: 'guardian', seed: 'c1', mode: 'bot', ticks: 9000, heroLevel: 10, mazeLevel: 10 },
  { id: 'boss-forest-ranger-drone', level: 'boss:forest', cls: 'ranger', seed: 'c2', mode: 'bot', ticks: 9000, heroLevel: 10, mazeLevel: 10, pet: 'drone' },
  { id: 'boss-forest-weak-death', level: 'boss:forest', cls: 'guardian', seed: 'c3', mode: 'bot', ticks: 3600, weak: true, heroLevel: 1, mazeLevel: 10 },
  { id: 'boss-forest-weak-script', level: 'boss:forest', cls: 'mage', seed: 'c4', mode: 'script', ticks: 6000, weak: true, heroLevel: 3, mazeLevel: 10, pet: 'fox' },
  { id: 'boss-forest-veryhard-guardian', level: 'boss:forest|d=very_hard', cls: 'guardian', seed: 'c5', mode: 'bot', ticks: 9000, heroLevel: 10, mazeLevel: 10 },
  { id: 'boss-mine-ranger', level: 'boss:crystal_mine', cls: 'ranger', seed: 'd1', mode: 'bot', ticks: 9000, heroLevel: 20, mazeLevel: 20 },
  { id: 'boss-swamp-mage', level: 'boss:mist_swamp', cls: 'mage', seed: 'd2', mode: 'bot', ticks: 9000, heroLevel: 30, mazeLevel: 30 },
  { id: 'boss-citadel-guardian', level: 'boss:gear_citadel', cls: 'guardian', seed: 'd3', mode: 'bot', ticks: 9000, heroLevel: 40, mazeLevel: 40 },
  { id: 'boss-castle-ranger', level: 'boss:sun_moon_castle', cls: 'ranger', seed: 'd4', mode: 'bot', ticks: 9000, heroLevel: 50, mazeLevel: 50 },
  { id: 'boss-castle-guardian-hard', level: 'boss:sun_moon_castle|d=hard', cls: 'guardian', seed: 'd5', mode: 'bot', ticks: 9000, heroLevel: 50, mazeLevel: 50 },
  { id: 'boss-swamp-echo-script', level: 'boss:mist_swamp|s=SQ-CANH-03', cls: 'ranger', seed: 'd6', mode: 'script', ticks: 4800, heroLevel: 30, mazeLevel: 30 },
  { id: 'forest-story-escort-bot', level: 'gen:forest:q1|s=MQ01-04', cls: 'guardian', seed: 'e1', mode: 'bot', ticks: 7200, heroLevel: 6, mazeLevel: 6 },
  { id: 'forest-story-spawner-bot', level: 'gen:forest:q2|s=MQ02-03', cls: 'ranger', seed: 'e2', mode: 'bot', ticks: 7200, heroLevel: 8, mazeLevel: 8, pet: 'fox' },
  { id: 'mine-story-escort-bot', level: 'gen:crystal_mine:q3|s=MQ04-02', cls: 'guardian', seed: 'e3', mode: 'bot', ticks: 7200, heroLevel: 20, mazeLevel: 20 },
  { id: 'swamp-story-anchor-bot', level: 'gen:mist_swamp:q4|s=MQ05-02', cls: 'mage', seed: 'e4', mode: 'bot', ticks: 7200, heroLevel: 30, mazeLevel: 30 },
  { id: 'citadel-story-escort-bot', level: 'gen:gear_citadel:q5|s=MQ07-01', cls: 'guardian', seed: 'e5', mode: 'bot', ticks: 7200, heroLevel: 40, mazeLevel: 40 },
  { id: 'castle-story-escort-bot', level: 'gen:sun_moon_castle:q6|s=SQ-BUON-05', cls: 'ranger', seed: 'e6', mode: 'bot', ticks: 7200, heroLevel: 50, mazeLevel: 50 },
];

/**
 * Nhóm golden theo PD-418 (Docs/product/PO-DECISIONS.md, Docs/qa/GOLDEN.md). Danh sách TƯỜNG MINH, không đoán theo tên lúc chạy.
 * - `frozen`: Rừng / Làng / lõi — giữ từng bit, KHÔNG BAO GIỜ tạo lại (khoá bằng `baseline.frozen.lock.json`).
 * - `m4`: Vùng 2–5 (mine / swamp / citadel / castle) — chỉ tạo lại bằng `npm run golden:update-m4 -- <id…>`
 *   khi story đã duyệt + báo cáo khác biệt + Ben soát + 1 dòng PD.
 */
export type GoldenGroup = 'frozen' | 'm4';

export const FROZEN_IDS: readonly string[] = [
  'forest-gen-guardian-bot',
  'forest-gen-ranger-bot-drone',
  'forest-gen-mage-bot-fox',
  'forest-gen-guardian-script-turtle',
  'forest-gen-ranger-script-weak-death',
  'forest-hand-guardian-bot',
  'village-script',
  'boss-forest-guardian',
  'boss-forest-ranger-drone',
  'boss-forest-weak-death',
  'boss-forest-weak-script',
  'boss-forest-veryhard-guardian',
  'forest-story-escort-bot',
  'forest-story-spawner-bot',
];

export const M4_IDS: readonly string[] = [
  'mine-gen-guardian-bot',
  'mine-gen-mage-bot',
  'swamp-gen-ranger-bot',
  'swamp-gen-guardian-bot',
  'citadel-gen-mage-bot',
  'citadel-gen-guardian-bot',
  'castle-gen-ranger-bot',
  'castle-gen-guardian-bot',
  'boss-mine-ranger',
  'boss-swamp-mage',
  'boss-citadel-guardian',
  'boss-castle-ranger',
  'boss-castle-guardian-hard',
  'boss-swamp-echo-script',
  'mine-story-escort-bot',
  'swamp-story-anchor-bot',
  'citadel-story-escort-bot',
  'castle-story-escort-bot',
];

export function goldenGroup(id: string): GoldenGroup | undefined {
  if (FROZEN_IDS.includes(id)) return 'frozen';
  if (M4_IDS.includes(id)) return 'm4';
  return undefined;
}

/**
 * Dựng thế giới + nhân vật như App (kỹ năng theo nghề, vũ khí, khiên, pet). `n` > 1: đội n chỗ — chỗ 0 là `sc.cls`, các chỗ sau là hai nghề còn lại
 * (Sữa hộ vệ / Bơ xạ thủ / Kem pháp sư); chỉ chỗ 0 có pet. n = 1 là đường của kịch bản vàng (không đụng API N-hero).
 */
export function buildWorld(sc: Scenario, n = 1): World {
  const lvl = sc.heroLevel ?? content.regionById.get(/^(?:gen|boss):([a-z_]+)/.exec(sc.level)?.[1] ?? 'forest')?.levelRange?.[0] ?? 1;
  const level = resolveLevel(content, sc.level, sc.mazeLevel ?? lvl, undefined, n).level;
  const order: ClassId[] = [sc.cls, ...(['guardian', 'ranger', 'mage'] as const).filter((c) => c !== sc.cls)];
  const seatDef = (cls: ClassId, i: number) => ({
    stats: sc.weak ? baseStats(content.classes.get(cls)!, content.progression, lvl) : referenceHeroStats(content, cls, lvl),
    gear: sc.weak ? undefined : referenceHeroGear(content, cls, lvl),
    petId: i === 0 ? (sc.pet ?? null) : null,
  });
  const seats = order.slice(0, n).map(seatDef);
  const w =
    n === 1
      ? new World(level, content, { seed: sc.seed, heroStats: seats[0]!.stats, heroGear: seats[0]!.gear, petId: sc.pet ?? null })
      : new World(level, content, { seed: sc.seed, party: seats });
  order.slice(0, n).forEach((cls, i) => {
    const h = w.heroes[i]!;
    h.skills = skillsFor(content, cls, lvl);
    h.weapon = WEAPON[cls];
    if (cls === 'guardian') h.hasShield = true;
    else if (cls === 'mage' && i === 0) h.hasShield = sc.level.startsWith('boss');
  });
  return w;
}

/** Chuỗi input giả lập xác định: đi bộ ngẫu nhiên có seed, đánh, kỹ năng, tương tác. */
export function scriptedInput(seed: string): (tick: number) => HeroInput {
  const r = new Rng(`script:${seed}`);
  let mx = 0;
  let my = 0;
  return (tick) => {
    if (tick % 25 === 0) {
      const a = r.int(0, 8);
      mx = a === 8 ? 0 : Math.round(Math.cos((a * Math.PI) / 4) * 100) / 100;
      my = a === 8 ? 0 : Math.round(Math.sin((a * Math.PI) / 4) * 100) / 100;
    }
    const skill = r.chance(0.04) ? r.pick(['K', 'L', 'SPACE'] as const) : null;
    return { mx, my, attack: r.chance(0.12), interact: r.chance(0.05), skill };
  };
}

// ---- băm trạng thái -------------------------------------------------------------------------------------------------

function fnv(h: number, s: string): number {
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Khóa sự kiện mới thêm ở giai đoạn N-hero — không tính vào băm (n = 1 giữ nguyên bit). */
const SKIP_KEYS = new Set(['seat', 'credit', 'present', 'killer', 'by', 'owner']);

export function eventsKey(events: readonly object[]): string {
  return events.map((e) => JSON.stringify(e, (k, v) => (SKIP_KEYS.has(k) ? undefined : v))).join('|');
}

const v2 = (p: { x: number; y: number }) => `${p.x},${p.y}`;

/** Chuỗi mô tả đầy đủ trạng thái động của world (chỉ dùng thuộc tính tương thích n = 1). */
export function stateKey(w: World): string {
  const h = w.hero;
  const parts: string[] = [
    `t${w.tick}:${w.time}`,
    `rng${w.rng.state.join('.')}`,
    `H${v2(h.pos)}|${v2(h.prev)}|${h.hp}|${h.mana}|${h.state}|${h.keys}|${v2(h.facing)}|${h.iframesUntil}|${v2(h.checkpoint)}|${h.knock.vx},${h.knock.vy},${h.knock.until}|${h.gearShield}|${h.starShieldUntil}|${JSON.stringify(h.cooldownUntil)}|${h.attackAt}|${h.stateSince}`,
  ];
  for (const e of w.enemies) parts.push(`E${e.uid}:${v2(e.pos)}|${e.hp}|${e.state}|${e.aggro ? 1 : 0}|${e.stateUntil}|${e.cooldownUntil}|${e.ward}|${e.hidden ? 1 : 0}|${e.freezeUntil}`);
  if (w.boss) parts.push(`B${v2(w.boss.pos)}|${w.boss.hp}|${w.boss.state}|${w.boss.phase}|${w.boss.stateUntil}`);
  for (const p of w.projectiles) parts.push(`P${p.id}:${v2(p.pos)}|${v2(p.vel)}|${p.damage}`);
  for (const p of w.heroShots) parts.push(`S${p.id}:${v2(p.pos)}|${p.damage}|${p.pierceLeft}|${p.hit.size}`);
  if (w.pet) parts.push(`K${v2(w.pet.pos)}|${w.pet.state}`);
  parts.push(`D${w.dangers.length}`, `Z${w.strikes.length}|${w.barriers.length}|${w.roots.length}|${w.slowZones.length}|${w.heroSlowZones.length}`);
  parts.push(`Q${w.quests.map((q) => `${q.id}:${q.progress}:${q.done ? 1 : 0}:${q.revealed ? 1 : 0}`).join(',')}|${[...w.questDone].join(',')}`);
  let gh = 2166136261;
  for (let i = 0; i < w.grid.tiles.length; i++) gh = Math.imul(gh ^ w.grid.tiles[i]!, 16777619);
  parts.push(`C${w.chests.filter((c) => c.opened).length}|${w.keysOnGround.length}|${gh >>> 0}`);
  parts.push(`M${w.mechs.map((m) => `${m.id}=${JSON.stringify(m.inst.snapshot?.() ?? null)}`).join(';')}`);
  if (w.cart) parts.push(`T${v2(w.cart.pos)}`);
  parts.push(`V${w.vision.version}|${w.visionRadius}`);
  return parts.join('\n');
}

export interface ScenarioResult {
  /** Băm FNV-1a 32-bit (hex) tại mỗi mốc. */
  hashes: string[];
  final: string;
  summary: { ticks: number; events: Record<string, number> };
}

export function runScenario(sc: Scenario): ScenarioResult {
  const w = buildWorld(sc);
  const bot = sc.mode === 'bot' ? new Bot(w) : null;
  const script = sc.mode === 'script' ? scriptedInput(sc.seed) : null;
  const every = sc.every ?? 150;
  const hashes: string[] = [];
  const counts: Record<string, number> = {};
  let evHash = 2166136261;
  for (let i = 0; i < sc.ticks; i++) {
    const input = bot ? bot.input() : script ? script(i) : NO_INPUT;
    w.step(input);
    const ev = w.drainEvents();
    for (const e of ev) counts[e.type] = (counts[e.type] ?? 0) + 1;
    if (ev.length) evHash = fnv(evHash, eventsKey(ev));
    if ((i + 1) % every === 0) hashes.push(fnv(fnv(2166136261, stateKey(w)), String(evHash)).toString(16));
  }
  const final = fnv(fnv(2166136261, stateKey(w)), String(evHash)).toString(16);
  return { hashes, final, summary: { ticks: sc.ticks, events: Object.fromEntries(Object.entries(counts).sort()) } };
}

/** Băm TOÀN BỘ trạng thái động của đội (mọi anh hùng, pet, quái kèm mục tiêu, boss, đạn, rng) — dùng cho test tất định N-hero. */
export function partyStateKey(w: World): string {
  const parts: string[] = [`t${w.tick}:${w.time}`, `rng${w.rng.state.join('.')}`, `pool${w.targetPool.map((h) => h.seat).join('')}`];
  for (const h of w.heroes) {
    parts.push(
      `H${h.seat}:${v2(h.pos)}|${h.hp}|${h.mana}|${h.state}|${h.keys}|${v2(h.facing)}|${h.iframesUntil}|${v2(h.checkpoint)}|${h.downedUntil}|${h.reviveMs}|${h.removed ? 1 : 0}|${h.helpCdUntil}|${JSON.stringify(h.cooldownUntil)}`,
    );
  }
  for (const e of w.enemies) parts.push(`E${e.uid}:${v2(e.pos)}|${e.hp}|${e.state}|${e.aggro ? 1 : 0}|${e.targetSeat}|${e.targetUntil}|${e.hitMask}`);
  if (w.boss) parts.push(`B${v2(w.boss.pos)}|${w.boss.hp}|${w.boss.state}|${w.boss.phase}|${w.boss.targetSeat}`);
  for (const p of w.projectiles) parts.push(`P${p.id}:${v2(p.pos)}|${p.damage}`);
  for (const p of w.heroShots) parts.push(`S${p.id}:${p.ownerSeat}:${v2(p.pos)}|${p.damage}`);
  for (const p of w.pets) parts.push(`K${p.ownerSeat}:${v2(p.pos)}`);
  parts.push(`Q${w.quests.map((q) => `${q.id}:${q.progress}`).join(',')}|${[...w.usedSafes].join(',')}`);
  return parts.join('\n');
}

export function hashString(s: string): number {
  return fnv(2166136261, s);
}
