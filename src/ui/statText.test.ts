// K-251231-931: không khoá chỉ số nào được rơi ra chữ thô cho bé thấy. Thêm chỉ số mới vào dữ liệu mà quên tên → bài này đỏ.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { App } from '@/app/App';
import { getContent } from '@/content';
import { setBonusTable } from '@/domain/items/equipment';
import { effectLabel } from './setBenefits';
import { statValue } from './statText';

const content = getContent();
const app = { content } as App;
const DATA = new URL('../content/data/', import.meta.url);

/** Mọi khoá chỉ số có trong dữ liệu: trường `stat`, bảng `bySet` / `extras12` / `pieces2`, kho dòng món. */
function dataKeys(): Set<string> {
  const keys = new Set<string>();
  const walk = (o: unknown): void => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (k === 'stat' && typeof v === 'string') keys.add(v);
      walk(v);
    }
  };
  for (const f of readdirSync(DATA, { recursive: true, encoding: 'utf8' })) if (f.endsWith('.json')) walk(JSON.parse(readFileSync(new URL(f, DATA), 'utf8')));
  const st = content.setTiers;
  for (const m of Object.values(st.bySet)) for (const r of Object.values(m)) Object.keys(r).forEach((k) => keys.add(k));
  for (const r of Object.values(st.extras12)) Object.keys(r).forEach((k) => keys.add(k));
  Object.values(st.pieces2.stat).forEach((k) => keys.add(k));
  const it = content.itemization;
  [...Object.values(it.slotAffixPool), ...Object.values(it.classStats), ...Object.values(it.craftVariants).map((v) => v.affixes)].forEach((l) => l?.forEach((k) => keys.add(k)));
  return keys;
}

/** Chữ của một cây vnode (bỏ qua hình atlas). */
const text = (n: unknown): string => {
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(text).join('');
  const p = (n as { props?: { children?: unknown } } | null)?.props;
  return p ? text(p.children) : '';
};
// «mana» là chữ của game («Hồi mana»), không phải khoá thô.
const raw = (s: string, keys: Set<string>) => [...keys].filter((k) => k !== 'mana').filter((k) => new RegExp(`(^|[^\\p{L}])${k}([^\\p{L}]|$)`, 'u').test(s));

describe('K-931 dòng chỉ số không có chữ thô', () => {
  const keys = dataKeys();

  it('mọi mốc của mọi bộ (kể cả nghề đang khoá), mọi nấc màu', () => {
    const bad = new Set<string>();
    for (const set of content.sets.values()) {
      for (const tier of content.setTiers.tierOrder) {
        const tierBy = Object.fromEntries(content.setTiers.display.alwaysShowMilestones.map((k) => [k, tier]));
        for (const b of [...setBonusTable(content, set, true, tierBy).bonuses, ...set.bonuses]) {
          for (const e of b.effects) {
            const s = text(effectLabel(app, e as Record<string, unknown>, 1, b.text, set.element));
            for (const k of raw(s, keys)) bad.add(`${k}: ${set.id} mốc ${b.pieces} «${s}»`);
          }
        }
      }
    }
    expect([...bad]).toEqual([]);
  });

  it('mọi khoá trong dữ liệu đều có tên hoặc hình (khung món, so đồ, cửa hàng, rèn, bảng mốc)', () => {
    const bad = [...keys].filter((k) => raw(text(effectLabel(app, { stat: k, kind: 'pct', value: 0.1 }, 1, '')), keys).length);
    expect(bad).toEqual([]);
  });

  it('dòng món (khung món, so đồ, cửa hàng, rèn): khoá nào rơi được lên món đều có tên trong itemization.affixes', () => {
    const it = content.itemization;
    const pool = new Set([...Object.values(it.slotAffixPool), ...Object.values(it.classStats), ...Object.values(it.craftVariants).map((v) => v.affixes)].flatMap((l) => l ?? []));
    for (const [, k] of JSON.stringify(it).matchAll(/"stat":"(\w+)"/g)) pool.add(k as never); // chỉ số gốc theo ô / vũ khí
    expect([...pool].filter((k) => !(it.affixes as Record<string, unknown>)[k])).toEqual([]);
  });

  const line = (stat: string, value: number, el?: string) => text(effectLabel(app, { stat, kind: 'pct', value }, 1, '', el)).replace('\u00a0', ' ');
  it('số âm / dương và phần trăm đúng nghĩa', () => {
    expect(line('skillCost', -0.022)).toBe('💧 Tốn mana −2,2%');
    expect(line('manaRegen', 1)).toBe('💧 Hồi mana +1');
    expect(line('cdr', 0.039)).toBe('⏱ Giảm hồi chiêu +3,9%');
    expect(line('rangedDamage', 0.1)).toBe('🎯 Sát thương bắn +10%');
    expect(line('elementDamage', 0.08, 'am')).toBe('🌙 Chiêu Ám +8%');
    expect(line('elementDamage', 0.08, 'doc')).toBe('🧪 Chiêu Độc dược +8%');
    expect(line('elementDamage', 0.08, 'sinhvat')).toBe('🐾 Chiêu Thú +8%');
  });

  it('dòng món: tốc độ và giảm hồi chiêu hiện phần trăm, không hiện «+0» hay «+0,02»', () => {
    expect(statValue('speed', 0.004)).toBe('0,4%');
    expect(statValue('cdr', 0.022)).toBe('2,2%');
    expect(statValue('manaRegen', 0.24)).toBe('0,24');
    expect(statValue('atk', 52)).toBe('52');
  });
});
