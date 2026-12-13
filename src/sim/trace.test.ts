// Trace kiểm thử (Docs/qa/TRACE.md): tất định, không đổi mô phỏng, và RUNNER không giao diện —
// `TRACE_RUN=1 npx vitest run src/sim/trace -t RUNNER` ghi trace-out/<màn>-<nghề>-<seed>[-L<cấp>][-god].jsonl (đổi bằng TRACE_LEVEL / TRACE_CLS / TRACE_SEED /
// TRACE_TICKS / TRACE_EVERY / TRACE_MAX_LINES / TRACE_LEVEL_HERO / TRACE_LEVEL_MAZE / TRACE_GOD=1). Không chạy trong `npm test` mặc định.
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Bot } from './bot';
import { buildWorld, hashString, stateKey, type Scenario } from './golden/scenarios';
import { mapDump, traceHash, WorldTrace } from './trace';
import type { World } from './world';

const SC = (seed: string, cls: Scenario['cls'] = 'ranger', level = 'gen:forest:trace'): Scenario => ({ id: 'trace', level, cls, seed, mode: 'bot', ticks: 0, heroLevel: 6, mazeLevel: 6 });

/** Kịch bản runner từ biến môi trường (TRACE_LEVEL / TRACE_CLS / TRACE_SEED / TRACE_LEVEL_HERO / TRACE_LEVEL_MAZE). */
function runnerScenario(e: Record<string, string | undefined>): Scenario {
  const sc = SC(e['TRACE_SEED'] || 'sample', (e['TRACE_CLS'] || 'ranger') as Scenario['cls'], e['TRACE_LEVEL'] || 'gen:forest:trace');
  const hero = Number(e['TRACE_LEVEL_HERO'] || 0);
  if (hero > 0) sc.heroLevel = sc.mazeLevel = hero;
  const maze = Number(e['TRACE_LEVEL_MAZE'] || 0);
  if (maze > 0) sc.mazeLevel = maze;
  return sc;
}

function run(sc: Scenario, ticks: number, withTrace: boolean, every = 1, maxLines?: number, god = false): { w: World; tr: WorldTrace | null } {
  const w = buildWorld(sc);
  w.godMode = god;
  const tr = withTrace ? new WorldTrace(w, { everyTicks: every, cls: [sc.cls], meta: { seed: sc.seed }, maxLines }) : null;
  const bot = new Bot(w);
  for (let i = 0; i < ticks; i++) {
    w.step(bot.input());
    const evs = w.drainEvents();
    tr?.afterStep(evs);
    if (evs.some((e) => e.type === 'exitReached')) break;
  }
  return { w, tr };
}

describe('trace', () => {
  it('cùng seed + cùng input → cùng trace (cùng băm); khác seed → khác', () => {
    const a = run(SC('t1'), 1800, true).tr!;
    const b = run(SC('t1'), 1800, true).tr!;
    expect(a.hash()).toBe(b.hash());
    expect(a.lines.length).toBeGreaterThan(1800);
    expect(run(SC('t2'), 1800, true).tr!.hash()).not.toBe(a.hash());
    expect(traceHash('x')).toMatch(/^[0-9a-f]{8}$/);
  });

  it('bật trace không đổi kết quả mô phỏng (trạng thái + rng giống hệt)', () => {
    const a = run(SC('t3', 'guardian'), 2400, false).w;
    const b = run(SC('t3', 'guardian'), 2400, true).w;
    expect(hashString(stateKey(b))).toBe(hashString(stateKey(a)));
  });

  it('định dạng: header + map ở đầu; dòng thực thể có hình tròn; sự kiện dmg/spawn/kill', () => {
    const tr = run(SC('t4'), 3600, true, 2).tr!;
    const rows = tr.lines.map((l) => JSON.parse(l) as Record<string, unknown>);
    expect(rows[0]).toMatchObject({ k: 'header', fmt: 'mca-trace/1', unit: 'px', tile: 64, everyTicks: 2 });
    expect(rows[1]!['k']).toBe('map');
    const ents = rows.filter((r) => typeof r['k'] === 'string' && r['id']);
    for (const k of ['hero', 'enemy']) expect(ents.some((r) => r['k'] === k)).toBe(true);
    for (const r of ents) for (const f of ['t', 'x', 'y', 'r']) expect(typeof r[f], `${r['id']}.${f}`).toBe('number');
    expect(ents.every((r) => (r['t'] as number) % 2 === 0)).toBe(true);
    const evs = new Set(rows.filter((r) => r['ev']).map((r) => r['ev']));
    expect(evs.has('dmg')).toBe(true);
  });

  it('dump bản đồ: hàng ô đúng kích thước, có cửa ra và quái', () => {
    const w = buildWorld(SC('t5'));
    const m = mapDump(w);
    expect(m.rows).toHaveLength(w.grid.h);
    expect(m.rows.every((r) => r.length === w.grid.w)).toBe(true);
    expect(m.spawns.some((s) => s.kind === 'exit')).toBe(true);
    expect(m.enemies.length).toBeGreaterThan(0);
    expect(m.objective).toBe(w.mainObjective());
  });

  it('A-06: mục tiêu đổi giữa màn → sự kiện objective', () => {
    const w = buildWorld(SC('t11', 'ranger', 'gen:crystal_mine:t11'));
    const tr = new WorldTrace(w);
    const d = w.doors[0]!;
    w.grid.set(d.tx, d.ty, 0); // chỉ trong test: giả mở hết cửa khóa
    for (const x of w.doors) w.grid.set(x.tx, x.ty, 0);
    tr.afterStep([]);
    const ev = tr.lines.map((l) => JSON.parse(l) as Record<string, unknown>).find((r) => r['ev'] === 'objective');
    expect(ev).toMatchObject({ text: w.mainObjective() });
  });

  it('ô động: dump có lớp dyn (cửa pha lê ở Mỏ) và mỗi ô đổi phát đúng một tileChange', () => {
    const w = buildWorld(SC('t7', 'guardian', 'gen:crystal_mine:t7'));
    const m = mapDump(w);
    expect(m.dyn.some((d) => d.kind === 'cdoor' && d.ch === '#')).toBe(true);
    const tr = new WorldTrace(w);
    const d = m.dyn.find((x) => x.kind === 'cdoor')!;
    w.grid.set(d.tx, d.ty, 0); // giả cửa mở (chỉ trong test)
    tr.afterStep([]);
    tr.afterStep([]);
    const tc = tr.lines.map((l) => JSON.parse(l) as Record<string, unknown>).filter((r) => r['ev'] === 'tileChange');
    expect(tc).toEqual([expect.objectContaining({ tx: d.tx, ty: d.ty, from: '#', to: '.', kind: 'cdoor', spawn: d.id })]);
  });

  it('cầu tầng trên (Lâu Đài): dump có layers với cầu thang ở hai đầu', () => {
    const m = mapDump(buildWorld(SC('t8', 'guardian', 'gen:sun_moon_castle:t8')));
    expect(m.layers.length).toBeGreaterThan(0);
    for (const b of m.layers) expect([b.tiles[0]![2], b.tiles.at(-1)![2]]).toEqual([2, 2]);
  });

  it('chạm trần dòng: thêm đúng một dòng truncated rồi ngừng; trace-check cảnh báo', async () => {
    const tr = run(SC('t9'), 600, true, 1, 300).tr!;
    expect(tr.truncated).toBe(true);
    expect(tr.lines).toHaveLength(301);
    expect(JSON.parse(tr.lines.at(-1)!)).toMatchObject({ k: 'truncated', maxLines: 300 });
    const { checkTrace } = await import('../../tools/trace-check.mjs');
    expect(checkTrace(tr.text()).truncated).toMatchObject({ maxLines: 300 });
  });

  it('T-06: telegraph có attackId + chủ (quái/bẫy), blocked có lý do, quái không trúng được ghi targetable:false', () => {
    const w = buildWorld(SC('t10', 'guardian', 'gen:mist_swamp:t10'));
    const tr = new WorldTrace(w);
    const e = w.enemies[0]!;
    w.warn({ type: 'circle', from: { ...e.pos }, radius: 40 }, 900, 0, e, e.uid);
    w.warn({ type: 'circle', from: { ...e.pos }, radius: 40 }, 900, 0, { hazard: true }, -1);
    tr.afterStep([...w.drainEvents(), { type: 'blocked', uid: e.uid, x: e.pos.x, y: e.pos.y }]);
    e.hidden = true; // chỉ trong test: giả quái chui đất
    tr.afterStep([]);
    const rows = tr.lines.map((l) => JSON.parse(l) as Record<string, unknown>);
    const tg = rows.filter((r) => r['ev'] === 'telegraph');
    expect(tg[0]).toMatchObject({ id: `e${e.uid}`, attackId: e.def.behavior });
    expect(tg[1]).toMatchObject({ id: 'hazard', attackId: 'hazard' });
    expect(rows.find((r) => r['ev'] === 'blocked')).toMatchObject({ id: `e${e.uid}`, reason: e.def.shield ? (e.def.shield.deflect ?? 'shield') : 'ward' });
    expect(rows.filter((r) => r['id'] === `e${e.uid}` && r['k'] === 'enemy').at(-1)).toMatchObject({ hidden: true, targetable: false });
  });

  it('godMode: đòn chí mạng không làm ngã (máu dừng ở 1), tắt thì ngã như cũ', () => {
    const w = buildWorld(SC('t6', 'mage'));
    w.godMode = true;
    w.damageHero(1e9, { x: w.hero.pos.x + 10, y: w.hero.pos.y }, 0);
    expect(w.hero.hp).toBe(1);
    expect(w.hero.state).not.toBe('down');
    expect(w.drainEvents().some((e) => e.type === 'heroDown')).toBe(false);
    w.godMode = false;
    w.hero.iframesUntil = 0;
    w.damageHero(1e9, { x: w.hero.pos.x + 10, y: w.hero.pos.y }, 0);
    expect(w.hero.state).toBe('down');
  });

  it('runner: TRACE_LEVEL_HERO đặt cấp anh hùng (cấp mê cung theo, đổi riêng bằng TRACE_LEVEL_MAZE), TRACE_GOD=1 bật bất tử', () => {
    const sc = runnerScenario({ TRACE_LEVEL: 'gen:sun_moon_castle:x', TRACE_CLS: 'guardian', TRACE_LEVEL_HERO: '41' });
    expect(sc).toMatchObject({ level: 'gen:sun_moon_castle:x', cls: 'guardian', heroLevel: 41, mazeLevel: 41 });
    expect(runnerScenario({ TRACE_LEVEL_HERO: '41', TRACE_LEVEL_MAZE: '45' }).mazeLevel).toBe(45);
    const lo = buildWorld(runnerScenario({}));
    const hi = buildWorld(runnerScenario({ TRACE_LEVEL_HERO: '41' }));
    expect(hi.hero.maxHp).toBeGreaterThan(lo.hero.maxHp);
    const { w } = run(runnerScenario({ TRACE_GOD: '1' }), 1, false, 1, undefined, true);
    expect(w.godMode).toBe(true);
  });

  // Chỉ chạy khi gọi riêng (TRACE_RUN=1 hoặc có TRACE_LEVEL) — không chạy trong `npm test`, không ghi đè trace-out/ của tester.
  it.runIf(process.env['TRACE_RUN'] || process.env['TRACE_LEVEL'])('RUNNER: ghi trace-out/<màn>-<nghề>-<seed>.jsonl (mặc định Rừng × Xạ thủ)', () => {
    const e = process.env as Record<string, string | undefined>;
    const sc = runnerScenario(e);
    const { tr } = run(sc, Number(e['TRACE_TICKS'] || '5400'), true, Number(e['TRACE_EVERY'] || '1'), Number(e['TRACE_MAX_LINES'] || '400000'), e['TRACE_GOD'] === '1');
    mkdirSync('trace-out', { recursive: true });
    const file = `trace-out/${sc.level.replace(/[^a-z0-9]+/gi, '_')}-${sc.cls}-${sc.seed}${e['TRACE_LEVEL_HERO'] ? `-L${e['TRACE_LEVEL_HERO']}` : ''}${e['TRACE_GOD'] === '1' ? '-god' : ''}.jsonl`;
    writeFileSync(file, tr!.text());
    console.log(`TRACE ${file}: ${tr!.lines.length} dòng, băm ${tr!.hash()}${tr!.truncated ? ' · BỊ CẮT ở trần TRACE_MAX_LINES' : ''}`);
    expect(tr!.lines.length).toBeGreaterThan(100);
  });
});
