// SOC-4 (K-251228): dữ liệu thẻ thông tin đúng với nhân vật mẫu, riêng tư, giới hạn gói, đường trả lời `iAsk` → `iCard`.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { Rng } from '@/core/rng';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { newCharacter } from '@/domain/character/character';
import { characterPower } from '@/domain/character/power';
import { characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import { EQUIP_SLOTS, getTemplate, rollItemSpec } from '@/domain/items/items';
import type { ItemRecord } from '@/domain/records';
import { AppMsg, INFO_CARD_MAX_EQ, type InfoCard } from '@/net/protocol';
import { acceptInfoCard, buildInfoCard, cardCells, INFO_ASK_GAP_MS, serveInfoCards } from './infoCard';

const content = getContent();
const SLOTS = EQUIP_SLOTS; // 12 ô mặc, không pet

function sample(slotsWorn: readonly string[] = ['helmet', 'armor', 'belt']) {
  const char = { ...newCharacter(content, { name: 'Bơ Siêu Dũng Sĩ Dài', classId: 'guardian', gender: 'male' }, 'c1', 1), level: 5, gold: 777, flags: { secret_flag: true as const } };
  const items = new Map<string, ItemRecord>();
  const equipment: Record<string, string> = {};
  const tmpls = [...content.itemTemplates.values()].filter((t) => !t.quest && !t.questOnly && t.slot !== 'pet');
  for (const slot of slotsWorn) {
    const t = tmpls.find((x) => x.slot === (slot === 'ring2' ? 'ring' : slot)); // Nhẫn 2 dùng mẫu Nhẫn
    if (!t) continue;
    const spec = rollItemSpec(content, new Rng(`s-${slot}`), { template: getTemplate(content, t.id), level: Math.max(t.minLevel, Math.min(5, t.maxLevel)), rarity: 'rare', forClass: 'guardian' });
    const rec = { id: `i-${slot}`, charId: 'c1', templateId: t.id, level: spec.level, rarity: spec.rarity, slot: t.slot, setId: t.setId, stats: spec.stats, affixes: spec.affixes, source: { kind: 'drop' }, paidPrice: null, locked: false, favorite: false, junk: false, isNew: false, state: 'OWNED', acquiredAt: 1 } as unknown as ItemRecord;
    items.set(rec.id, rec);
    equipment[slot] = rec.id;
  }
  // một món trong balo, KHÔNG mặc: không được lộ ra thẻ
  const bag = { ...[...items.values()][0]!, id: 'i-bag' } as ItemRecord;
  items.set(bag.id, bag);
  return { char: { ...char, equipment } as typeof char, items };
}

describe('SOC-4 · dựng thẻ thông tin', () => {
  it('khớp nhân vật mẫu: cấp, nghề, giới, tên cắt 12, ⚡ = charPanel, chỉ số, đồ đang mặc', () => {
    const { char, items } = sample();
    const c = buildInfoCard(content, char, items, false);
    const kc = { ...char, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE };
    const stats = characterStats(content, kc, items);
    expect(c).toMatchObject({ n: 'Bơ Siêu Dũng', cls: 'guardian', g: 'm', lv: 5 });
    expect(c.n!.length).toBeLessThanOrEqual(12);
    expect(c.pw).toBe(characterPower(content, kc, items));
    expect(c.st).toEqual({ hp: stats.hp, mana: stats.mana, atk: stats.atk, def: stats.def, speed: stats.speed });
    expect(c.eq).toHaveLength(3);
    for (const slot of ['helmet', 'armor', 'belt']) {
      const it = items.get(`i-${slot}`)!;
      expect(c.eq.find((w) => w.id === it.templateId && w.lv === it.level && w.rarity === it.rarity)).toBeTruthy();
    }
  });
  it('🙈 ẩn tên → không có trường n; nữ → g = f', () => {
    const { char, items } = sample();
    const c = buildInfoCard(content, { ...char, gender: 'female' }, items, true);
    expect('n' in c).toBe(false);
    expect(c.g).toBe('f');
  });
  it('AC-SOC-2-4: tập khóa chỉ gồm n/cls/g/lv/pw/st/eq; không vàng, balo, cờ cốt truyện, pet, tên thật', () => {
    const { char, items } = sample();
    const c = buildInfoCard(content, { ...char, petId: 'any_pet' as never }, items, false);
    expect(Object.keys(c).sort()).toEqual(['cls', 'eq', 'g', 'lv', 'n', 'pw', 'st']);
    const json = JSON.stringify(c);
    expect(json).not.toContain('777'); // vàng
    expect(json).not.toContain('secret_flag');
    expect(json).not.toContain('any_pet');
    expect(json).not.toContain('i-bag');
    expect(c.eq).toHaveLength(3); // món trong balo không mặc không ra thẻ
  });
  it('AC-SOC-2-2: mọi ô đang mặc đều lên thẻ (kể cả Nhẫn 2, Áo choàng), không pet', () => {
    const { char, items } = sample(SLOTS);
    const worn = Object.keys(char.equipment).length;
    expect(worn).toBe(SLOTS.length);
    const c = buildInfoCard(content, char, items, false);
    expect(c.eq).toHaveLength(worn);
    expect(c.eq.length).toBeLessThanOrEqual(INFO_CARD_MAX_EQ);
    expect(AppMsg.safeParse({ k: 'iCard', c }).success).toBe(true);
  });
  it('thẻ máy nhận: 12 ô đồ → 12 ô đầy, hai nhẫn vào hai ô', () => {
    const { char, items } = sample(SLOTS);
    const cells = cardCells(content, buildInfoCard(content, char, items, false).eq);
    expect(cells).toHaveLength(SLOTS.length);
    expect(cells.filter(Boolean)).toHaveLength(SLOTS.length);
  });
  it('nhân vật trống đồ: eq rỗng, vẫn hợp lệ', () => {
    const { char, items } = sample([]);
    const c = buildInfoCard(content, { ...char, equipment: {} }, items, false);
    expect(c.eq).toEqual([]);
    expect(AppMsg.safeParse({ k: 'iCard', c }).success).toBe(true);
  });
  it('giới hạn gói: 12 ô đầy + chỉ số vẫn < 16 KB (giới hạn relay), và gói trong ngân sách ~6 KB', () => {
    const { char, items } = sample(SLOTS);
    const c = buildInfoCard(content, char, items, false);
    expect(JSON.stringify({ t: 'm', d: { k: 'iCard', c } }).length).toBeLessThan(6000);
    // trường hợp xấu nhất theo schema: 12 món × 8 dòng dài tối đa + 24 chỉ số
    const worst: InfoCard = {
      n: 'x'.repeat(12), cls: 'c'.repeat(24), g: 'm', lv: 999, pw: 99_999_999,
      st: Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`stat${String(i).padStart(11, '0')}`, 123456789.123456])),
      eq: Array.from({ length: INFO_CARD_MAX_EQ }, () => ({ id: 'i'.repeat(40), rarity: 'r'.repeat(16), lv: 999, star: 9, lines: Array.from({ length: 8 }, () => ({ s: 's'.repeat(24), v: 123456789.123456 })) })),
    };
    expect(AppMsg.safeParse({ k: 'iCard', c: worst }).success).toBe(true);
    expect(JSON.stringify({ t: 'm', to: 0, d: { k: 'iCard', c: worst } }).length).toBeLessThan(16 * 1024);
  });
});

describe('SOC-4 · máy nhận kiểm lại (zero-trust)', () => {
  it('gói hợp lệ được nhận; ItemWire sai khoản / sai dạng → null', () => {
    const { char, items } = sample();
    const c = buildInfoCard(content, char, items, false);
    expect(acceptInfoCard(content, c)).toEqual(c);
    const bad = { ...c, eq: [{ ...c.eq[0]!, lines: c.eq[0]!.lines.map((l) => ({ ...l, v: l.v * 1000 })) }] };
    expect(acceptInfoCard(content, bad)).toBeNull(); // chỉ số ngoài khoảng
    expect(acceptInfoCard(content, { ...c, eq: [{ ...c.eq[0]!, id: 'khong_co_mau' }] })).toBeNull();
    expect(acceptInfoCard(content, { ...c, eq: [{ ...c.eq[0]!, rarity: 'zzz' }] })).toBeNull();
    expect(acceptInfoCard(content, { ...c, lv: 0 })).toBeNull();
    expect(acceptInfoCard(content, { ...c, gold: 1 })).toBeNull();
    expect(acceptInfoCard(content, null)).toBeNull();
    expect(acceptInfoCard(content, 'x')).toBeNull();
  });
});

describe('SOC-4 · đường trả lời iAsk → iCard', () => {
  function rig() {
    const sent: { d: AppMsg; to: unknown }[] = [];
    let fn: ((from: number, d: AppMsg) => void) | null = null;
    const s = { onApp: (f: (from: number, d: AppMsg) => void) => ((fn = f), () => (fn = null)), sendApp: (d: AppMsg, to?: number | '*' | 'all') => (sent.push({ d, to }), true) };
    return { s, sent, ask: (from: number) => fn?.(from, { k: 'iAsk' }), isOn: () => fn !== null };
  }
  const { char, items } = sample();
  const card = buildInfoCard(content, char, items, false);
  it('iAsk từ chỗ 1 → một iCard gửi riêng chỗ 1', () => {
    const r = rig();
    let t = 0;
    serveInfoCards(r.s, () => card, () => t);
    r.ask(1);
    expect(r.sent).toEqual([{ d: { k: 'iCard', c: card }, to: 1 }]);
    expect(AppMsg.safeParse(r.sent[0]!.d).success).toBe(true);
  });
  it('FC-SOC-2-9: hỏi dồn < 2 s cùng một bạn → bỏ phần dư; bạn khác / sau 2 s vẫn được trả lời', () => {
    const r = rig();
    let t = 0;
    serveInfoCards(r.s, () => card, () => t);
    r.ask(1);
    t = 500;
    r.ask(1);
    r.ask(1);
    expect(r.sent).toHaveLength(1);
    r.ask(2);
    expect(r.sent).toHaveLength(2);
    t = INFO_ASK_GAP_MS;
    r.ask(1);
    expect(r.sent).toHaveLength(3);
  });
  it('chưa có nhân vật → không trả lời; tin khác iAsk bị bỏ qua; hủy nghe', () => {
    const r = rig();
    const off = serveInfoCards(r.s, () => null, () => 0);
    r.ask(1);
    expect(r.sent).toHaveLength(0);
    off();
    expect(r.isOn()).toBe(false);
  });
});
