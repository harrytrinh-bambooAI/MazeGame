// K-251230-414 · E1-5 US-093-8: bảng rơi mới (đồ / bình / sách / vàng) sau cờ `lootLive` (DEVREADY-093-D1 §5).
import { getContent, type Content, type LootSourceKind } from '@/content';
import { LootSchema } from '@/content/schemas';
import { hashSeed, Rng } from '@/core/rng';
import { queryStacks } from '@/domain/inventory/query';
import { rollLoot } from './loot';

const base = getContent();
// Bản chụp 0.9.2 lấy với bảng món dùng cũ (còn La bàn, Bùa); PD-708 bỏ 2 dòng đó khỏi dữ liệu nên dấu vân tay ghim bảng cũ.
const OLD_DROPS = [...base.loot.consumableDrops.filter((d) => d.id !== 'firefly_compass' && d.id !== 'stabilizer_charm'), { id: 'firefly_compass', weight: 2 }, { id: 'stabilizer_charm', weight: 1 }];
const mk = (patch: Partial<Content['loot']>, livePatch?: object): Content => ({ ...base, loot: { ...base.loot, consumableDrops: OLD_DROPS, ...patch, ...(livePatch ? { live: { ...base.loot.live!, ...livePatch } } : {}) } });
const off = mk({ lootLive: false });
const on = mk({ lootLive: true });
const DIFFS = ['medium', 'hard', 'very_hard'] as const;
const PAGE = 'page:skill';
const REGIONS = base.regions.filter((r) => r.levelRange); // Làng không có levelRange → loại

/** Dấu vân tay kết quả 10 000 lần rollLoot cho từng nguồn (cố định seed). */
function digest(c: Content, n = 10_000): string {
  const parts: string[] = [];
  for (const kind of ['enemy', 'elite', 'boss', 'chest', 'treasure'] as LootSourceKind[]) {
    const rows: unknown[] = [];
    for (let i = 0; i < n; i++) {
      const l = rollLoot(c, new Rng(`e15-${kind}-${i}`), { kind, level: 5 + (i % 40), classId: i % 2 ? 'mage' : 'ranger', live: { difficulty: DIFFS[i % 3], first: i % 2 === 0, pityCount: i % 5 } });
      const { [PAGE]: _p, ...stacks } = l.stacks; // AC-10: trang sách không tính vào dấu vân tay đồ / bình / pity
      rows.push({ e: l.equipment, s: stacks, p: l.pity });
    }
    parts.push(hashSeed(JSON.stringify(rows)).join('.'));
  }
  return parts.join('|');
}
// Chụp từ rollLoot BẢN 0.9.2 (release/0.9.3 f3d4f8f8, trước sửa), cờ tắt / cờ bật nhưng số quái thường cũ.
const SNAP_OFF = '36594244.3018011097.2282325072.763971950|1046901736.763544825.1514756669.2588851784|1867343721.1514023988.2943598590.246278204|1530176235.3078190634.3326222369.2319649934|1748918835.71332908.2760773896.1808886658';
const SNAP_LIVE_OLD = '36594244.3018011097.2282325072.763971950|814244293.3944800136.3934079484.1011478360|1144093680.761639187.2265338350.2216865788|1530176235.3078190634.3326222369.2319649934|1748918835.71332908.2760773896.1808886658';

describe('E1-5 · cờ tắt = 0.9.2 từng bit', () => {
  it('AC-E1-5-1 cờ tắt: 10 000 lần × 5 nguồn giống bản chụp 0.9.2', () => {
    expect(digest(off)).toBe(SNAP_OFF);
  });
  it('AC-E1-5-10 cờ bật, xác suất sách = 0 và số quái thường cũ: đồ / bình / pity giống bản 0.9.2', () => {
    const c = mk({ lootLive: true }, { enemy: { equipChance: 0.2, consumableChance: 0.06 }, page: { enemy: 0, elite: 0, bossFirst: 0, bossRepeat: 0, maxPerRun: 2 } });
    expect(digest(c)).toBe(SNAP_LIVE_OLD);
  });
});

describe('E1-5 · loot.json + zod', () => {
  it('AC-E1-5-3 số đúng bảng', () => {
    const l = base.loot.live!;
    expect(l.enemy).toEqual({ equipChance: 0.3, consumableChance: 0.15 });
    expect(l.page.enemy).toBe(0.02);
    expect(l.page.elite).toBe(0.25);
    expect(l.goldMultiplier).toBe(1.5);
    expect(base.loot.sources.enemy.equipChance).toBe(0.2); // số cũ giữ cho cờ tắt (Q11)
  });
  it('AC-E1-5-2 hợp lệ; thiếu khoá / xác suất > 1 thì tải thất bại có lỗi rõ', () => {
    const raw = JSON.parse(JSON.stringify(base.loot)) as Record<string, any>;
    expect(LootSchema.safeParse(raw).success).toBe(true);
    const bad = (mut: (r: Record<string, any>) => void) => {
      const r = JSON.parse(JSON.stringify(raw)) as Record<string, any>;
      mut(r);
      const res = LootSchema.safeParse(r);
      expect(res.success).toBe(false);
      return res.success ? '' : res.error.issues.map((i) => i.path.join('.')).join(' ');
    };
    expect(bad((r) => delete r.live.page)).toContain('live.page');
    expect(bad((r) => delete r.live.enemy)).toContain('live.enemy');
    expect(bad((r) => delete r.live.goldMultiplier)).toContain('live.goldMultiplier');
    expect(bad((r) => delete r.live.bossExpMultiplier)).toContain('live.bossExpMultiplier'); // AC-E1-5-13
    expect(bad((r) => (r.live.bossExpMultiplier = 0))).toContain('live.bossExpMultiplier');
    expect(bad((r) => delete r.live.bossShardBonus)).toContain('live.bossShardBonus'); // AC-E1-5-15
    expect(bad((r) => (r.live.enemy.equipChance = 1.2))).toContain('live.enemy.equipChance');
    expect(bad((r) => (r.live.page.elite = 1.01))).toContain('live.page.elite');
    expect(bad((r) => (r.live.page.enemy = -0.1))).toContain('live.page.enemy');
  });
});

describe('E1-5 · đo phân phối (rollLoot thật)', () => {
  it.each(REGIONS.map((r) => [r.id, r.levelRange![0] + 2] as const))('AC-E1-5-4 quái thường vùng %s: đồ / bình / sách / hp+mana', (id, level) => {
    const N = 10_000;
    let eq = 0, cons = 0, pg = 0, hpmana = 0;
    for (let i = 0; i < N; i++) {
      const l = rollLoot(on, new Rng(`ac4-${id}-${i}`), { kind: 'enemy', level, classId: 'mage' });
      if (l.equipment.length) eq++;
      pg += l.stacks[PAGE] ? 1 : 0;
      for (const [k, q] of Object.entries(l.stacks)) if (k !== PAGE) { cons += q; if (k === 'use:hp_potion' || k === 'use:mana_potion') hpmana += q; }
    }
    console.log(`AC-4 ${id}: đồ ${(eq / N).toFixed(4)} · bình ${(cons / N).toFixed(4)} · sách ${(pg / N).toFixed(4)} · hp+mana ${(hpmana / cons).toFixed(3)}`);
    expect(eq / N).toBeGreaterThanOrEqual(0.28); expect(eq / N).toBeLessThanOrEqual(0.32);
    expect(cons / N).toBeGreaterThanOrEqual(0.13); expect(cons / N).toBeLessThanOrEqual(0.17);
    expect(pg / N).toBeGreaterThanOrEqual(0.015); expect(pg / N).toBeLessThanOrEqual(0.025);
    expect(hpmana / cons).toBeGreaterThanOrEqual(0.7);
  });

  it('trước / sau (cờ tắt → bật), quái thường 10 000 lần: số đo cho báo cáo', () => {
    const m = (c: Content) => { let e = 0, b = 0, p = 0; for (let i = 0; i < 10_000; i++) { const l = rollLoot(c, new Rng(`ba-${i}`), { kind: 'enemy', level: 5, classId: 'mage' }); e += l.equipment.length ? 1 : 0; b += Object.entries(l.stacks).filter(([k]) => k !== PAGE).length; p += l.stacks[PAGE] ?? 0; } return [e, b, p].map((x) => x / 10_000); };
    console.log('TRƯỚC (đồ, bình, sách)', m(off), 'SAU', m(on));
    expect(m(off)[2]).toBe(0);
  });

  it('AC-E1-5-6 boss lần đầu luôn ≥ 1 trang; lần lặp không bảo đảm', () => {
    let first = 0, rep = 0;
    for (let i = 0; i < 1000; i++) {
      if ((rollLoot(on, new Rng(`bf${i}`), { kind: 'boss', level: 10, classId: 'mage', live: { first: true } }).stacks[PAGE] ?? 0) >= 1) first++;
      if ((rollLoot(on, new Rng(`br${i}`), { kind: 'boss', level: 10, classId: 'mage', live: { first: false } }).stacks[PAGE] ?? 0) >= 1) rep++;
    }
    expect(first).toBe(1000);
    expect(rep / 1000).not.toBe(1);
    console.log(`AC-6: lần đầu ${first}/1000, lặp ${rep}/1000`);
  });

  it('AC-E1-5-7 pity 5 / 4 / 3 vẫn đúng; độ khó cao không giảm số món so với medium', () => {
    const PITY = { medium: 5, hard: 4, very_hard: 3 };
    const avg: Record<string, number> = {};
    for (const d of DIFFS) {
      let items = 0, bad = 0;
      for (let i = 0; i < 5000; i++) {
        const l = rollLoot(on, new Rng(`p${d}${i}`), { kind: 'boss', level: 25, classId: 'mage', live: { difficulty: d, first: false, pityCount: PITY[d] - 1 } });
        items += l.equipment.length;
        if (!l.pity || l.pity.need !== PITY[d] || !l.equipment.some((e) => e.rarity === 'legendary' || e.rarity === 'mythic') || l.pity.count !== 0) bad++;
      }
      expect(bad).toBe(0);
      avg[d] = items / 5000;
    }
    console.log('AC-7 món/boss lặp', avg);
    expect(avg.hard!).toBeGreaterThanOrEqual(avg.medium!);
    expect(avg.very_hard!).toBeGreaterThanOrEqual(avg.medium!);
  });

  it('AC-E1-5-11 sách quái dùng đúng khoá page:skill, không thêm khoá lạ', () => {
    const keys = new Set<string>();
    for (let i = 0; i < 20_000; i++) {
      const l = rollLoot(mk({ lootLive: true }, { page: { enemy: 0.5, elite: 0.5, bossFirst: 1, bossRepeat: 0.5, maxPerRun: 2 } }), new Rng(`k${i}`), { kind: i % 3 === 0 ? 'elite' : i % 3 === 1 ? 'boss' : 'enemy', level: 8, classId: 'mage', live: { first: true } });
      for (const k of Object.keys(l.stacks)) keys.add(k);
    }
    const allowed = new Set([PAGE, ...OLD_DROPS.map((d) => `use:${d.id}`)]);
    expect([...keys].filter((k) => !allowed.has(k))).toEqual([]);
    expect(keys.has(PAGE)).toBe(true);
  });
});


describe('PD-708 · La bàn đom đóm, Bùa ổn định không còn rơi', () => {
  const GONE = ['firefly_compass', 'stabilizer_charm'];
  it('bảng rơi không còn 2 món; định nghĩa vẫn còn nên bé đang có không mất, mở Balo không lỗi', () => {
    expect(base.loot.consumableDrops.map((d) => d.id).filter((id) => GONE.includes(id))).toEqual([]);
    const stacks = new Map(GONE.map((id) => [`use:${id}`, { key: `use:${id}`, qty: 2 }]));
    const list = queryStacks(base, { stacks } as never, 'consumable');
    expect(list.map((s) => [s.key, s.qty, !!s.name]).sort()).toEqual(GONE.map((id) => [`use:${id}`, 2, true]));
  });
  it('5 000 lần × mỗi nguồn, cờ bật và tắt: không rơi 2 món', () => {
    const keys = new Set<string>();
    for (const c of [base, { ...base, loot: { ...base.loot, lootLive: false } }])
      for (const kind of ['enemy', 'elite', 'boss', 'chest', 'treasure'] as LootSourceKind[])
        for (let i = 0; i < 5000; i++) for (const k of Object.keys(rollLoot(c, new Rng(`pd708-${kind}-${i}`), { kind, level: 8, classId: 'mage', live: { first: true } }).stacks)) keys.add(k);
    expect(keys.has('use:hp_potion')).toBe(true);
    expect([...keys].filter((k) => GONE.some((id) => k === `use:${id}`))).toEqual([]);
  });
});
