// S97-19 C0 · B4 (TECH-GIAP-T4-097 §7): `t4Live = false` giống 0.9.6 từng bit ở trận có cỗ máy + boss / tinh anh.
// Ảnh băm `armorParity.v096.json` chụp trên TAG `v0.9.6` trước khi có mã Giáp (như `lanesMinor.fa718cd2.json`), KHÔNG sinh lại trên mã mới.
// Chụp lại (chỉ khi chủ dự án cho phép): chép tệp này vào bản checkout của tag, `ARMOR_PARITY_GEN=<đường dẫn json> npx vitest run src/sim/engines/armorParity.test.ts`.
// `armorParity.weapon.v096.json` (H4, đúng vũ khí từng nghề) chụp cùng cách trên tag `v0.9.6`, biến `ARMOR_PARITY_GEN_WEAPON`.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { kitSkillsFor } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { talentFlag, talentTreeOf } from '@/domain/character/talents';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from '../bot';
import { Enemy } from '../enemy';
import { eventsKey, stateKey } from '../golden/scenarios';
import { resolveLevel } from '../resolveLevel';
import { World } from '../world';
import { engineOptionsFor } from './lanes';

// K-260101-431: tầng 3 Phép Kích Phép nay có `threshold: 2`, ảnh chụp lấy trước đó (không có khoá này) và không được chụp lại.
// Khi so, CHỈ bỏ đúng khoá đó; mọi số khác lấy từ dữ liệu thật. Số thật (2) do chainT3.test.ts khẳng định.
const RAW_OLD_T3 = structuredClone(RAW_CONTENT);
delete (RAW_OLD_T3.engines as { lanes: { id: string; tiers: { params: { threshold?: number } }[] }[] }).lanes.find((l) => l.id === 'phep_kich_phep')!.tiers[3]!.params.threshold;
const off = buildContent({ ...RAW_OLD_T3, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: false } });
const GEN = process.env.ARMOR_PARITY_GEN;
const GEN_SWARM = process.env.ARMOR_PARITY_GEN_SWARM;
const GEN_WEAPON = process.env.ARMOR_PARITY_GEN_WEAPON;
const LANES: [ClassId, string][] = [['guardian', 'khien_day_len'], ['mage', 'phep_kich_phep'], ['ranger', 'dau_chong']];
const ALL_LANES: [ClassId, string][] = [...LANES, ['guardian', 'giao_xuyen_nay'], ['mage', 'set_nhay'], ['ranger', 'ha_mot_no_nhieu']];
const BOSS_LV: [string, number][] = [['forest', 10], ['crystal_mine', 20], ['mist_swamp', 30], ['gear_citadel', 40], ['sun_moon_castle', 50]];

function flagsFor(cls: ClassId, laneId: string, t: number) {
  const f: Record<string, true> = {};
  for (const n of talentTreeOf(off, cls)!.branches.find((x) => x.laneId === laneId)!.nodes) if (n.tier <= t && n.kind === 'major') f[talentFlag(cls, n.id)] = true;
  return f;
}

/** Một trận 3600 tick; băm trạng thái + sự kiện + máu boss + số đòn cỗ máy. `target`: vùng của boss, hoặc `elite` (1 tinh anh cạnh bé, màn rừng). */
function run(cls: ClassId, laneId: string, t: number, target: string, lv: number, c = off, armed = false) {
  const engines = engineOptionsFor(c, [{ classId: cls, flags: flagsFor(cls, laneId, t) }])!;
  const level = resolveLevel(c, target === 'elite' || target === 'swarm' ? 'gen:forest:g1' : `boss:${target}`, lv, undefined, 1).level;
  const w = new World(level, c, { seed: 'ap1', heroStats: referenceHeroStats(c, cls, lv), heroGear: referenceHeroGear(c, cls, lv), petId: null, engines });
  w.heroes[0]!.skills = skillsFor(c, cls, lv);
  if (armed) {
    // H4: đúng vũ khí của nghề + bộ chiêu theo vũ khí (không gán thì cả ba nghề cầm kiếm → đạn / chiêu lên boss không được phủ).
    const h = w.heroes[0]!;
    h.weapon = c.classes.get(cls)!.starterWeapon as typeof h.weapon;
    h.skills = kitSkillsFor(c, cls, lv, flagsFor(cls, laneId, t), h.weapon);
  }
  if (target === 'elite') {
    const h = w.heroes[0]!;
    w.enemies.push(new Enemy(9001, 'elite9001', [...c.enemies.values()][0]!, lv, { x: h.pos.x + 90, y: h.pos.y }, true));
  }
  if (target === 'swarm') {
    // G4: 5 tinh anh sát bé, máu = 4 × công → trần 10 % nhỏ hơn một đòn cỗ máy, nên "Giáp luôn bật" lệch ngay.
    const h = w.heroes[0]!;
    for (let k = 0; k < 5; k++) {
      const e = new Enemy(9100 + k, `swarm${k}`, [...c.enemies.values()][0]!, lv, { x: h.pos.x + 60 + 12 * k, y: h.pos.y }, true);
      e.hp = e.maxHp = h.atk * 4;
      w.enemies.push(e);
    }
  }
  const bot = new Bot(w);
  let ev = 2166136261;
  let hits = 0;
  for (let i = 0; i < 3600; i++) {
    w.step(bot.input());
    const e = w.drainEvents();
    hits += e.filter((x) => x.type === 'enemyHit' && (x as { eng?: boolean }).eng).length;
    ev = Math.imul(ev ^ eventsKey(e).length, 16777619) >>> 0;
  }
  const elite = w.enemies.find((e) => e.uid === 9001);
  return createHash('sha256').update(`${stateKey(w)}|${ev}|${w.boss?.hp ?? '-'}|${elite?.hp ?? '-'}`).digest('hex').slice(0, 16) + ':' + hits;
}

const CASES = LANES.flatMap(([cls, lane]) => [0, 3].flatMap((t) => [...BOSS_LV.map(([r, lv]) => [cls, lane, t, r, lv] as const), [cls, lane, t, 'elite', 10] as const]));

const SWARM = ALL_LANES.flatMap(([cls, lane]) => [0, 3].map((t) => [cls, lane, t, 'swarm', 10] as const));
const WEAPON = ALL_LANES.flatMap(([cls, lane]) => BOSS_LV.map(([r, lv]) => [cls, lane, 3, r, lv] as const));
const keyOf = (c: readonly [ClassId, string, number, string, number]) => `${c[0]}|${c[1]}|T${c[2]}|${c[3]}`;
const load = (f: string) => JSON.parse(readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8')) as Record<string, string>;

if (GEN_WEAPON) {
  it('chụp ảnh băm đúng vũ khí (chỉ chạy trên tag v0.9.6)', () => {
    writeFileSync(GEN_WEAPON, JSON.stringify(Object.fromEntries(WEAPON.map((c) => [keyOf(c), run(...c, off, true)])), null, 1) + '\n');
  }, 1_800_000);
} else if (GEN_SWARM) {
  it('chụp ảnh băm bầy tinh anh (chỉ chạy trên tag v0.9.6)', () => {
    writeFileSync(GEN_SWARM, JSON.stringify(Object.fromEntries(SWARM.map((c) => [keyOf(c), run(...c)])), null, 1) + '\n');
  }, 1_800_000);
} else if (GEN) {
  it('chụp ảnh băm (chỉ chạy trên tag v0.9.6)', () => {
    const out: Record<string, string> = {};
    for (const [cls, lane, t, target, lv] of CASES) out[`${cls}|${lane}|T${t}|${target}`] = run(cls, lane, t, target, lv);
    writeFileSync(GEN, JSON.stringify(out, null, 1) + '\n');
  }, 1_800_000);
} else {
  const snap = JSON.parse(readFileSync(fileURLToPath(new URL('./armorParity.v096.json', import.meta.url)), 'utf8')) as Record<string, string>;
  describe('B4 · t4Live=false: 3 nghề x Lối T0/T3 x boss vùng 1..5 + 1 tinh anh, 3600 tick = ảnh băm v0.9.6', () => {
    const swarm = load('./armorParity.swarm.v096.json');
    it.each(SWARM.map((c) => [keyOf(c), c] as const))('G4 · %s', (key, c) => expect(run(...c)).toBe(swarm[key]), 400_000);
    const weapon = load('./armorParity.weapon.v096.json');
    it.each(WEAPON.map((c) => [keyOf(c), c] as const))('H4 đúng vũ khí · %s', (key, c) => expect(run(...c, off, true)).toBe(weapon[key]), 400_000);
    it('đủ 36 ca trong ảnh chụp', () => expect(Object.keys(snap).length).toBe(CASES.length));
    it.each(CASES.map((c) => [`${c[0]}|${c[1]}|T${c[2]}|${c[3]}`, ...c] as const))('%s', (key, cls, lane, t, target, lv) => {
      expect(run(cls, lane, t, target, lv)).toBe(snap[key]);
    }, 400_000);
    it('B5 · tắt → bật → tắt trong cùng tiến trình: không rò trạng thái Giáp (armor = null khi tắt)', () => {
      const on = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
      const args = ['ranger', 'dau_chong', 3, 'forest', 10] as const;
      expect('armor' in engineOptionsFor(off, [{ classId: 'ranger', flags: flagsFor('ranger', 'dau_chong', 3) }])!).toBe(false);
      const a = run(...args);
      expect(run(...args, on)).not.toBe(a);
      expect(run(...args)).toBe(a);
      expect(a).toBe(snap['ranger|dau_chong|T3|forest']);
    }, 400_000);
  });
}
