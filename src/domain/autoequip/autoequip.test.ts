import { getContent, type RarityId } from '@/content';
import { craftItemSpec, getTemplate, makeItemRecord } from '../items/items';
import type { CharacterRecord, ItemRecord } from '../records';
import { pickAutoEquips } from './autoequip';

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
  it('vũ khí 2 tay không mặc khi đang cầm khiên (sẽ mất khiên)', () => {
    const shield = item('forest_shield', 5, [['def', 7]]);
    const hammer = item('forest_hammer', 5, [['atk', 30]]);
    expect(pick(hero({ shield: shield.id }), [shield, hammer], [hammer.id])).toEqual([]);
  });
  it('khiên khi đang cầm vũ khí 2 tay → không mặc', () => {
    const hammer = item('forest_hammer', 5, [['atk', 30]]);
    const shield = item('forest_shield', 5, [['def', 7]]);
    expect(pick(hero({ weapon: hammer.id }), [hammer, shield], [shield.id])).toEqual([]);
  });
  it('thay món bộ bằng món không cùng bộ → không mặc', () => {
    const setPiece = item('forest_helmet', 5, [['def', 10]], { setId: 'forest_set' as never });
    const nw = item('forest_helmet', 5, [['def', 20]]);
    expect(pick(hero({ helmet: setPiece.id }), [setPiece, nw], [nw.id])).toEqual([]);
  });
});
