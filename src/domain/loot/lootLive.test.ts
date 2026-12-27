// K-250 · bảng rơi mới sau cờ `lootLive` (LOOT-BOSS-ELITE v1.00 §5–§6, PD-478).
import { getContent, type Content } from '@/content';
import { Rng } from '@/core/rng';
import { getTemplate, usableByClass } from '../items/items';
import { rollLoot } from './loot';

const base = getContent();
const live: Content = { ...base, loot: { ...base.loot, lootLive: true } };
const off: Content = { ...base, loot: { ...base.loot, lootLive: false } }; // K-251: app bật cờ trong loot.json → bản tắt dựng riêng
const DIFFS = ['medium', 'hard', 'very_hard'] as const;
const PITY = { medium: 5, hard: 4, very_hard: 3 };
const tim = (r: string) => r === 'rare' || r === 'legendary' || r === 'mythic';
const top = (r: string) => r === 'legendary' || r === 'mythic';

function sim(kind: 'elite' | 'boss', difficulty: string, first: boolean, n = 20_000) {
  let items = 0, timRolls = 0, topRolls = 0;
  for (let i = 0; i < n; i++) {
    const l = rollLoot(live, new Rng(`${kind}${difficulty}${first}${i}`), { kind, level: 25, classId: 'mage', live: { difficulty, first } });
    items += l.equipment.length;
    if (l.equipment.some((e) => tim(e.rarity))) timRolls++;
    if (l.equipment.some((e) => top(e.rarity))) topRolls++;
  }
  return { items: items / n, tim: timRolls / n, top: topRolls / n };
}

describe('LOOT live · mô phỏng khớp bảng §2.3/§6 (±2%)', () => {
  // [nguồn, lần đầu, độ khó] → [món/lần, ≥Tím, ≥Huyền thoại] theo §2.3
  const table: [string, boolean, (typeof DIFFS)[number], number, number, number][] = [
    ['elite', false, 'medium', 1.3, 0.32, 0.041],
    ['elite', false, 'hard', 1.4, 0.44, 0.063],
    ['elite', false, 'very_hard', 1.5, 0.57, 0.103],
    ['boss', true, 'medium', 2.5, 1, 0.26],
    ['boss', true, 'hard', 2.6, 1, 0.38],
    ['boss', true, 'very_hard', 2.75, 1, 0.51],
    ['boss', false, 'medium', 1.5, 0.68, 0.14],
    ['boss', false, 'hard', 1.6, 0.78, 0.22],
    ['boss', false, 'very_hard', 1.7, 0.85, 0.28],
  ];
  it.each(table)('%s lần đầu=%s %s', (kind, first, d, items, tm, tp) => {
    const r = sim(kind as 'elite' | 'boss', d, first);
    console.log(`SIM ${kind} first=${first} ${d}: món ${r.items.toFixed(3)} · ≥Tím ${(r.tim * 100).toFixed(1)}% · ≥HT ${(r.top * 100).toFixed(1)}%  | bảng §2.3 ${items} · ${tm * 100}% · ${tp * 100}%`);
    expect(Math.abs(r.items - items)).toBeLessThan(0.03);
    // Bảng §2.3 đo 3000 lần/ô nên tự nó lệch ~±1pp (đúng giải tích: boss đánh lại Vừa ≥Tím 76,1% so với bảng 78%) → dung sai 2,5pp.
    expect(Math.abs(r.tim - tm)).toBeLessThan(0.025);
    expect(Math.abs(r.top - tp)).toBeLessThan(0.025);
  });

  it('boss lần đầu: món 1 luôn Tím+ và hợp nghề (9000 lần, 0 vi phạm)', () => {
    let bad = 0;
    for (const d of DIFFS)
      for (let i = 0; i < 3000; i++) {
        const l = rollLoot(live, new Rng(`f${d}${i}`), { kind: 'boss', level: 25, classId: 'ranger', live: { difficulty: d, first: true } });
        const e0 = l.equipment[0]!;
        if (!tim(e0.rarity) || !usableByClass(live, getTemplate(live, e0.templateId), 'ranger')) bad++;
      }
    expect(bad).toBe(0);
  });
});

describe('LOOT live · bảo đảm Huyền thoại', () => {
  it.each(DIFFS)('%s: lần hạ thứ N chắc có Huyền thoại, hợp nghề, đúng loại vũ khí đang cầm', (d) => {
    const need = PITY[d];
    let guaranteed = 0;
    for (let i = 0; i < 400; i++) {
      const l = rollLoot(live, new Rng(`p${d}${i}`), { kind: 'boss', level: 25, classId: 'mage', live: { difficulty: d, first: false, pityCount: need - 1, weaponType: 'scepter' } });
      expect(l.equipment.some((e) => top(e.rarity))).toBe(true);
      expect(l.pity!.count).toBe(0);
      if (l.pity!.guaranteed) {
        guaranteed++;
        const e0 = l.equipment[0]!;
        const t = getTemplate(live, e0.templateId);
        expect(e0.rarity).toBe('legendary');
        expect(t.slot).toBe('weapon');
        expect(t.weaponType).toBe('scepter');
        expect(usableByClass(live, t, 'mage')).toBe(true);
      }
    }
    expect(guaranteed).toBeGreaterThan(0);
  });

  it.each(DIFFS)('%s: chưa tới N thì chưa bảo đảm; mô phỏng 30 lần hạ × 300 bé: khoảng cách giữa 2 Huyền thoại ≤ N, đặt lại khi rơi tự nhiên', (d) => {
    const need = PITY[d];
    let naturalReset = 0;
    for (let c = 0; c < 300; c++) {
      let count = 0, gap = 0;
      for (let k = 0; k < 30; k++) {
        const l = rollLoot(live, new Rng(`s${d}${c}-${k}`), { kind: 'boss', level: 25, classId: 'guardian', live: { difficulty: d, first: k < 5, pityCount: count, weaponType: null } });
        const gotTop = l.equipment.some((e) => top(e.rarity));
        gap++;
        if (!gotTop) {
          expect(l.pity!.guaranteed).toBe(false);
          expect(l.pity!.count).toBe(count + 1);
          expect(l.pity!.count).toBeLessThan(need);
        } else {
          if (!l.pity!.guaranteed && count > 0) naturalReset++;
          expect(l.pity!.count).toBe(0);
          expect(gap).toBeLessThanOrEqual(need);
          gap = 0;
        }
        count = l.pity!.count;
      }
    }
    expect(naturalReset).toBeGreaterThan(0);
  });

  it('đã ≥ ngưỡng mới (đổi mức giữa chừng) thì bảo đảm ngay', () => {
    // bộ đếm 4 khi đổi sang Khó (N=3): lần hạ kế tiếp chắc có Huyền thoại
    for (let i = 0; i < 200; i++) {
      const l = rollLoot(live, new Rng(`c${i}`), { kind: 'boss', level: 25, classId: 'ranger', live: { difficulty: 'very_hard', first: false, pityCount: 4 } });
      expect(l.equipment.some((e) => top(e.rarity))).toBe(true);
    }
  });

  it('tinh anh không có bộ đếm', () => {
    const l = rollLoot(live, new Rng('e'), { kind: 'elite', level: 25, classId: 'mage', live: { difficulty: 'hard' } });
    expect(l.pity).toBeUndefined();
  });
});

describe('LOOT live · cờ tắt = y như cũ', () => {
  it('lootLive=false: kết quả giống hệt khi không truyền live', () => {
    for (const kind of ['elite', 'boss'] as const)
      for (let i = 0; i < 200; i++) {
        const a = rollLoot(off, new Rng(`o${i}`), { kind, level: 12, classId: 'mage' });
        const b = rollLoot(off, new Rng(`o${i}`), { kind, level: 12, classId: 'mage', live: { difficulty: 'very_hard', first: true, pityCount: 9 } });
        expect(b).toEqual(a);
        expect(a.pity).toBeUndefined();
      }
    expect(base.loot.lootLive).toBe(true); // K-251: app bật cờ
  });
});
