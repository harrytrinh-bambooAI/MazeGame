// K-260101-282 · đo quái phục ở ga của coop_mine. Chạy bằng Docs/balance/xe-mo/run.sh (chép tạm vào src/ rồi xoá).
// Bỏ qua hai bước vai (đặt bé lên vật rồi nhấn), trả bé về chỗ xuất phát, rồi bot thật dắt xe + đánh + cứu bạn.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { buildContent, getContent, RAW_CONTENT } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from '../bot';
import { TILE } from '../grid';
import { resolveLevel } from '../resolveLevel';
import { NO_INPUT } from '../types';
import { World } from '../world';

const list = (k: string, d: string) => (process.env[k] ?? d).split(',').map(Number);
const OUT = process.env.KA_OUT!;
const NS = list('KA_N', '1,2,3,4,5,6');
const LVS = list('KA_LV', '20,30');
const SEEDS = list('KA_SEEDS', '1,2,3');
const AMBUSH = list('KA_AMBUSH', '2');
const BUDGET_MS = Number(process.env.KA_BUDGET_MS ?? 540_000);
const CAP = 60 * 60 * 10; // trần 10 phút trong game cho phần hộ tống
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const CLS = ['guardian', 'ranger', 'mage'] as const;
const press = (n: number, seat: number) => Array.from({ length: n }, (_, i) => ({ ...NO_INPUT, interact: i === seat }));
const idle = (n: number) => Array.from({ length: n }, () => ({ ...NO_INPUT }));
const mid = (s: { tx: number; ty: number }) => ({ x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 });

function run(ambush: number, n: number, lv: number, seed: number) {
  const raw = structuredClone(RAW_CONTENT) as unknown as { coopQuests: { quests: { id: string; stages: { type: string; ambush?: number }[] }[] } };
  raw.coopQuests.quests.find((q) => q.id === 'coop_mine')!.stages[2]!.ambush = ambush;
  const content = ambush === 2 ? getContent() : buildContent(raw as never);
  const level = resolveLevel(content, `gen:crystal_mine:ka${seed}|s=coop_mine`, lv, undefined, n).level;
  // Nghề ghế 0 xoay theo hạt giống để n = 1 đo đủ ba nghề.
  const cls = Array.from({ length: n }, (_, i) => CLS[(i + seed - 1) % 3]!);
  const party = cls.map((c) => ({ stats: referenceHeroStats(content, c, lv), gear: referenceHeroGear(content, c, lv), kit: kitCombat(content, c, lv) }));
  const w = new World(level, content, { seed: `ka${seed}`, party, coopQuests: true, partyCap: 6, foeRespawn: true, classKit: true, creepLive: true });
  cls.forEach((c, i) => {
    const h = w.heroes[i]!;
    h.skills = skillsFor(content, c, lv);
    h.weapon = WEAPON[c];
    if (c === 'guardian') h.hasShield = true;
  });
  const stops = level.spawns.filter((s) => s.questId === 's3' && s.kind === 'stop');
  const guards = level.spawns.filter((s) => s.questId === 's3' && s.kind === 'enemy');
  const near = (g: { tx: number; ty: number }) => stops.reduce((b, s, i) => (Math.hypot(s.tx - g.tx, s.ty - g.ty) < Math.hypot(stops[b]!.tx - g.tx, stops[b]!.ty - g.ty) ? i : b), 0);
  const home = w.heroes.map((h) => ({ ...h.pos }));
  const put = (i: number, p: { x: number; y: number }) => {
    w.heroes[i]!.pos = { ...p };
    w.heroes[i]!.prev = { ...p };
  };
  for (const [qid, seat] of [['s1', 0], ['s2', n > 1 ? 1 : 0]] as const)
    for (const s of level.spawns.filter((x) => x.questId === qid && x.kind === 'beacon')) {
      put(seat, mid(s));
      for (const h of w.heroes) h.iframesUntil = w.time + 1000;
      w.step(press(n, seat));
      w.step(idle(n));
    }
  home.forEach((p, i) => put(i, p));
  for (const h of w.heroes) h.iframesUntil = w.time;
  w.drainEvents();
  const q = w.quests.find((x) => x.id === 's3')!;
  if (!w.quests.filter((x) => x.id !== 's3').every((x) => x.progress >= x.target)) throw new Error('bước vai chưa xong');
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  const t0 = w.time;
  const sec = () => Math.round((w.time - t0) / 100) / 10;
  // Mỗi ga: xe tới gần (≤ 8 ô) · xe qua · hết quái phục của ga.
  const st = stops.map((_, i) => ({ at: null as number | null, pass: null as number | null, clear: null as number | null, guards: guards.filter((g) => near(g) === i).length, downs: 0, wipes: 0 }));
  let downs = 0;
  let wipes = 0;
  let firstDowns = 0;
  let firstWipes = 0;
  let lastMove = { t: w.time, x: w.cart!.pos.x, y: w.cart!.pos.y };
  let longestWait = 0;
  for (let t = 0; t < CAP && q.progress < q.target; t++) {
    const inputs = bots.map((b) => b.input());
    w.step(n === 1 ? inputs[0]! : inputs);
    const cart = w.cart!.pos;
    st.forEach((s, i) => {
      if (s.at === null && Math.hypot(mid(stops[i]!).x - cart.x, mid(stops[i]!).y - cart.y) <= 8 * TILE) s.at = sec();
      if (s.pass === null && w.questDone.has(stops[i]!.id)) s.pass = sec();
      if (s.clear === null && s.guards > 0 && guards.filter((g) => near(g) === i).every((g) => !w.enemies.some((e) => e.alive && e.spawnId === g.id))) s.clear = sec();
    });
    // Ga "đầu" = ga xe tới trước tiên.
    const open = st.filter((s) => s.at !== null && s.pass === null);
    const firstOpen = st.every((s) => s.pass === null);
    for (const e of w.drainEvents()) {
      if (e.type === 'heroDown') {
        downs++;
        if (firstOpen) firstDowns++;
        for (const s of open) s.downs++;
      } else if (e.type === 'partyWipe') {
        wipes++;
        if (firstOpen) firstWipes++;
        for (const s of open) s.wipes++;
      }
    }
    if (Math.hypot(cart.x - lastMove.x, cart.y - lastMove.y) > TILE) lastMove = { t: w.time, x: cart.x, y: cart.y };
    longestWait = Math.max(longestWait, (w.time - lastMove.t) / 1000);
  }
  return { ambush, n, lv, seed, cls: cls.join('/'), done: q.progress >= q.target, progress: q.progress, secs: sec(), downs, wipes, firstDowns, firstWipes, longestWait: Math.round(longestWait), guards: guards.length, stations: st };
}

it('đo quái phục Xe Mỏ', () => {
  const key = (a: number, n: number, lv: number, s: number) => `${a}:${n}:${lv}:${s}`;
  const have = new Set(existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => { const r = JSON.parse(l); return key(r.ambush, r.n, r.lv, r.seed); }) : []);
  const start = Date.now();
  let left = 0;
  for (const lv of LVS)
    for (const n of NS)
      for (const seed of SEEDS)
        for (const a of AMBUSH) {
          if (have.has(key(a, n, lv, seed))) continue;
          if (Date.now() - start > BUDGET_MS) {
            left++;
            continue;
          }
          const r = run(a, n, lv, seed);
          appendFileSync(OUT, JSON.stringify(r) + '\n');
        }
  console.log(`còn ${left} ván chưa chạy`);
}, 600_000);
