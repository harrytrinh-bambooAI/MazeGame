import { getContent, type RarityId } from '@/content';
import { craftItemSpec, getTemplate, makeItemRecord } from '../items/items';
import type { CharacterRecord, ItemRecord } from '../records';
import { compareEquip, equipPowerDelta, pickAutoEquips } from './autoequip';
import { characterPower } from '../character/power';

const content = getContent();
let n = 0;
function item(templateId: string, level: number, stats: [string, number][], extra: Partial<ItemRecord> = {}, rarity: RarityId = 'common'): ItemRecord {
  const spec = craftItemSpec(content, { template: getTemplate(content, templateId), level, rarity, forClass: 'guardian', variant: 'defense' });
  const rec = makeItemRecord(spec, { id: `a${++n}`, charId: 'c', source: 'DROP', now: n });
  return { ...rec, stats: stats.map(([stat, value]) => ({ stat, value })) as ItemRecord['stats'], affixes: [], ...extra };
}
const hero = (equipment: CharacterRecord['equipment'] = {}, extra: Partial<CharacterRecord> = {}) =>
  ({ id: 'c', level: 10, classId: 'guardian', equipment, ...extra }) as Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'>;
const pick = (c: ReturnType<typeof hero>, all: ItemRecord[], ids: string[], on = true) => pickAutoEquips(content, c, new Map(all.map((x) => [x.id, x])), ids, on);

describe('tự mặc đồ (EQ-AUTO-01)', () => {
  const cur = item('forest_helmet', 5, [['def', 10], ['hp', 20]]);

  it('ô trống → mặc luôn', () => {
    const nw = item('forest_helmet', 5, [['def', 1]]);
    expect(pick(hero(), [nw], [nw.id])).toEqual([nw.id]);
  });
  it('tốt hơn (không giảm, tăng ≥ 1) → mặc', () => {
    const nw = item('forest_helmet', 5, [['def', 10], ['hp', 25]]);
    expect(pick(hero({ helmet: cur.id }), [cur, nw], [nw.id])).toEqual([nw.id]);
  });
  it('bằng hệt → không mặc', () => {
    const nw = item('forest_helmet', 5, [['def', 10], ['hp', 20]]);
    expect(pick(hero({ helmet: cur.id }), [cur, nw], [nw.id])).toEqual([]);
  });
  it('Chiến lực tăng dù một chỉ số giảm → mặc', () => {
    const nw = item('forest_helmet', 5, [['def', 50], ['hp', 5]]);
    expect(pick(hero({ helmet: cur.id }), [cur, nw], [nw.id])).toEqual([nw.id]);
  });
  it('Chiến lực giảm (dù có chỉ số tăng) → không mặc', () => {
    const nw = item('forest_helmet', 5, [['def', 5], ['hp', 90]]);
    expect(pick(hero({ helmet: cur.id }), [cur, nw], [nw.id])).toEqual([]);
  });
  it('thiếu cấp → không mặc', () => {
    const nw = item('forest_helmet', 11, [['def', 99]]);
    expect(pick(hero(), [nw], [nw.id])).toEqual([]);
  });
  it('sai nghề → không mặc', () => {
    const bow = item('forest_bow', 5, [['atk', 9]]);
    expect(pick(hero(), [bow], [bow.id])).toEqual([]);
  });
  it('công tắc tắt → không mặc', () => {
    const nw = item('forest_helmet', 5, [['def', 99]]);
    expect(pick(hero(), [nw], [nw.id], false)).toEqual([]);
  });
  it('món đã là món đang mặc / không tồn tại → bỏ qua', () => {
    expect(pick(hero({ helmet: cur.id }), [cur], [cur.id, 'nope'])).toEqual([]);
  });
  it('hai món cùng ô một lượt: xét lần lượt theo trang bị đã mô phỏng', () => {
    const a = item('forest_helmet', 5, [['def', 5]]);
    const b = item('forest_helmet', 5, [['def', 8]]);
    const c = item('forest_helmet', 5, [['def', 6]]);
    expect(pick(hero(), [a, b, c], [a.id, b.id, c.id])).toEqual([b.id]); // món tăng nhiều nhất trước, hai món còn lại kém hơn
  });
  it('vũ khí 2 tay đẩy khiên nhưng tổng tăng → mặc', () => {
    const shield = item('forest_shield', 5, [['def', 7]]);
    const hammer = item('forest_hammer', 5, [['atk', 30]]);
    expect(pick(hero({ shield: shield.id }), [shield, hammer], [hammer.id])).toEqual([hammer.id]);
  });
  it('vũ khí 2 tay đẩy khiên mà tổng giảm → không mặc', () => {
    const shield = item('forest_shield', 5, [['def', 70]]);
    const hammer = item('forest_hammer', 5, [['atk', 1]]);
    expect(pick(hero({ shield: shield.id }), [shield, hammer], [hammer.id])).toEqual([]);
  });
  it('khiên khi đang cầm vũ khí 2 tay → không mặc (khiên khoá)', () => {
    const hammer = item('forest_hammer', 5, [['atk', 30]]);
    const shield = item('forest_shield', 5, [['def', 7]]);
    expect(pick(hero({ weapon: hammer.id }), [hammer, shield], [shield.id])).toEqual([]);
  });
  it('IN-35: món lẻ khác bộ có tổng cao hơn → mặc thay món bộ đang mặc', () => {
    const setPiece = item('forest_helmet', 5, [['def', 10]], { setId: 'forest_set' as never });
    const nw = item('forest_helmet', 5, [['def', 20]], {}, 'legendary' as RarityId);
    expect(pick(hero({ helmet: setPiece.id }), [setPiece, nw], [nw.id])).toEqual([nw.id]);
  });
  it('IN-35: món lẻ làm tổng giảm → không mặc', () => {
    const setPiece = item('forest_helmet', 5, [['def', 20]], { setId: 'forest_set' as never });
    const nw = item('forest_helmet', 5, [['def', 10]]);
    expect(pick(hero({ helmet: setPiece.id }), [setPiece, nw], [nw.id])).toEqual([]);
  });
});

describe('equipPowerDelta (IN-35)', () => {
  const cur = item('forest_helmet', 5, [['def', 10], ['hp', 20]]);
  const d = (c: ReturnType<typeof hero>, all: ItemRecord[], it: ItemRecord, kit = false) => equipPowerDelta(content, c, new Map(all.map((x) => [x.id, x])), it, kit);
  it('up / same / down', () => {
    const up = item('forest_helmet', 5, [['def', 30]]);
    const same = item('forest_helmet', 5, [['def', 10], ['hp', 20]]);
    const down = item('forest_helmet', 5, [['def', 1]]);
    const all = [cur, up, same, down];
    expect(d(hero({ helmet: cur.id }), all, up)).toBe('up');
    expect(d(hero({ helmet: cur.id }), all, same)).toBe('same');
    expect(d(hero({ helmet: cur.id }), all, down)).toBe('down');
  });
  it('món đang mặc → same; không mặc được (thiếu cấp) → null', () => {
    const hi = item('forest_helmet', 11, [['def', 99]]);
    expect(d(hero({ helmet: cur.id }), [cur, hi], cur)).toBe('same');
    expect(d(hero({ helmet: cur.id }), [cur, hi], hi)).toBeNull();
  });
  it('có và không cờ classKit: def tính ×2 / ×1 nên ngưỡng khác nhau', () => {
    const swap = item('forest_helmet', 5, [['def', 5], ['hp', 80]]); // so cur: def −5, hp +60
    const all = [cur, swap];
    expect(d(hero({ helmet: cur.id }), all, swap, false)).toBe('down'); // −10 + 6... def×2: −10, hp/10: +6 → giảm
    expect(d(hero({ helmet: cur.id }), all, swap, true)).toBe('up'); // def×1: −5, hp +6 → tăng
  });
});

describe('compareEquip (IN-44)', () => {
  const lk = (all: ItemRecord[]) => new Map(all.map((x) => [x.id, x]));
  const cur = item('forest_helmet', 5, [['def', 10], ['hp', 20]]);
  const cmp = (c: ReturnType<typeof hero>, all: ItemRecord[], it: ItemRecord, kit = false) => compareEquip(content, c, lk(all), it, kit);
  const st = (r: ReturnType<typeof compareEquip>, k: string) => r.stats.find((s) => s.key === k)!;

  it('tăng / giảm từng chỉ số, ô cùng loại', () => {
    const nw = item('forest_helmet', 5, [['def', 30], ['hp', 5]]);
    const r = cmp(hero({ helmet: cur.id }), [cur, nw], nw);
    expect(r.slot).toBe('helmet');
    expect(r.currentId).toBe(cur.id);
    expect(st(r, 'def').delta).toBe(20);
    expect(st(r, 'hp').delta).toBe(-15);
    expect(st(r, 'atk').delta).toBe(0);
    expect(r.canEquip).toBe(true);
    expect(r.reason).toBeUndefined();
  });
  it('Chiến lực khớp characterPower (trước / sau) và dấu equipPowerDelta', () => {
    const nw = item('forest_helmet', 5, [['def', 30]]);
    const all = [cur, nw];
    const r = cmp(hero({ helmet: cur.id }), all, nw);
    expect(r.power.before).toBe(characterPower(content, hero({ helmet: cur.id }), lk(all)));
    expect(r.power.after).toBe(characterPower(content, hero({ helmet: nw.id }), lk(all)));
    expect(r.power.delta).toBe(r.power.after - r.power.before);
    expect(equipPowerDelta(content, hero({ helmet: cur.id }), lk(all), nw)).toBe(r.power.rawDelta > 0 ? 'up' : 'down');
  });
  it('ô trống: currentId null', () => {
    const nw = item('forest_helmet', 5, [['def', 7]]);
    const r = cmp(hero(), [nw], nw);
    expect(r.currentId).toBeNull();
    expect(st(r, 'def').delta).toBe(7);
  });
  it('món cửa hàng chưa sở hữu (không có trong items) vẫn so được', () => {
    const shop = item('forest_helmet', 5, [['def', 30]], { state: 'IN_SHOP' as never, charId: 'shop' });
    const r = cmp(hero({ helmet: cur.id }), [cur], shop);
    expect(r.canEquip).toBe(true);
    expect(st(r, 'def').delta).toBe(20);
    expect(r.power.delta).toBeGreaterThan(0);
  });
  it('sai cấp / sai nghề → canEquip=false kèm lý do, vẫn có bảng', () => {
    const hi = item('forest_helmet', 11, [['def', 99]]);
    const r = cmp(hero({ helmet: cur.id }), [cur, hi], hi);
    expect(r.canEquip).toBe(false);
    expect(r.reason).toBe('LEVEL_TOO_LOW');
    expect(st(r, 'def').delta).toBeGreaterThan(0);
    const bow = item('forest_bow', 5, [['atk', 9]]);
    const r2 = cmp(hero(), [bow], bow);
    expect(r2.canEquip).toBe(false);
    expect(r2.reason).toBe('WRONG_CLASS');
  });
  it('2 tay đẩy khiên: chỉ số khiên mất tính vào bảng', () => {
    const sh = item('forest_shield', 5, [['def', 40]]);
    const hm = item('forest_hammer', 5, [['atk', 10]]);
    const r = cmp(hero({ shield: sh.id }), [sh, hm], hm);
    expect(st(r, 'def').delta).toBe(-40);
    expect(st(r, 'atk').delta).toBe(10);
    expect(r.currentId).toBeNull();
  });
  it('phá bộ 2→1 mất mốc 2; thêm bộ 1→2 được mốc 2', () => {
    const a = item('forest_helmet', 5, [['def', 1]], { setId: 'wind_traveler' as never });
    const b = item('forest_armor', 5, [['def', 1]], { setId: 'wind_traveler' as never });
    const plain = item('forest_armor', 5, [['def', 1]]);
    const all = [a, b, plain];
    const broken = cmp(hero({ helmet: a.id, armor: b.id }), all, plain);
    expect(broken.setsBroken).toEqual([{ setId: 'wind_traveler', name: expect.any(String), piecesBefore: 2, piecesAfter: 1, lostTier: 2 }]);
    expect(broken.setsGained).toEqual([]);
    const gained = cmp(hero({ helmet: a.id, armor: plain.id }), all, b);
    expect(gained.setsGained).toEqual([{ setId: 'wind_traveler', name: expect.any(String), piecesBefore: 1, piecesAfter: 2, gainedTier: 2 }]);
    expect(gained.setsBroken).toEqual([]);
  });
  it('cờ classKit đổi hệ số Phòng thủ trong Chiến lực', () => {
    const swap = item('forest_helmet', 5, [['def', 5], ['hp', 80]]);
    const all = [cur, swap];
    expect(cmp(hero({ helmet: cur.id }), all, swap, false).power.rawDelta).toBeLessThan(0);
    expect(cmp(hero({ helmet: cur.id }), all, swap, true).power.rawDelta).toBeGreaterThan(0);
  });
});
