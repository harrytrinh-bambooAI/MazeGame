import { beforeEach, describe, expect, it } from 'vitest';
import { getSlots, setSlot, SLOT_ITEMS } from './potionPick';

describe('hai ô vật phẩm (K-276, K-260101-363)', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    (globalThis as unknown as { localStorage: Storage }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    } as Storage;
  });
  it('mặc định máu + năng lượng; đúng năm món, không La bàn / Bùa ổn định', () => {
    expect(getSlots('a')).toEqual(['hp_potion', 'mana_potion']);
    expect(getSlots(null)).toEqual(['hp_potion', 'mana_potion']);
    expect(SLOT_ITEMS).toEqual(['hp_potion', 'mana_potion', 'lantern', 'wind_boots', 'bubble_shield']);
  });
  it('AC-VP-1-2: đã chọn «năng lượng» ở bản cũ thì ô 1 là năng lượng, ô 2 là máu', () => {
    store.set('mz.potionPick.a', 'mana_potion');
    expect(getSlots('a')).toEqual(['mana_potion', 'hp_potion']);
  });
  it('AC-VP-2-3: chọn món đang ở ô kia thì hai ô đổi chỗ (cả hai chiều)', () => {
    setSlot('a', 0, 'mana_potion');
    expect(getSlots('a')).toEqual(['mana_potion', 'hp_potion']);
    setSlot('a', 1, 'mana_potion');
    expect(getSlots('a')).toEqual(['hp_potion', 'mana_potion']);
    setSlot('a', 1, 'lantern');
    expect(getSlots('a')).toEqual(['hp_potion', 'lantern']);
  });
  it('AC-VP-4-1: mỗi nhân vật nhớ riêng, đọc lại từ máy; chỉ ghi khoá mz.*, không đụng bản lưu', () => {
    setSlot('a', 0, 'bubble_shield');
    setSlot('b', 1, 'lantern');
    expect(getSlots('a')).toEqual(['bubble_shield', 'mana_potion']);
    expect(getSlots('b')).toEqual(['hp_potion', 'lantern']);
    expect([...store.keys()].every((k) => k.startsWith('mz.'))).toBe(true);
  });
  it('dữ liệu lạ hoặc trùng món vẫn ra hai món khác nhau', () => {
    store.set('mz.potionPick.a', 'mana_potion');
    store.set('mz.itemSlot2.a', 'mana_potion');
    expect(getSlots('a')).toEqual(['mana_potion', 'hp_potion']);
    store.set('mz.itemSlot2.a', 'la_ban');
    expect(getSlots('a')).toEqual(['mana_potion', 'hp_potion']);
  });
});
