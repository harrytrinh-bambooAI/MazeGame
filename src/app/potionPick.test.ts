import { beforeEach, describe, expect, it } from 'vitest';
import { getPotionPick, setPotionPick } from './potionPick';

describe('potionPick (K-276)', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    (globalThis as unknown as { localStorage: Storage }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    } as Storage;
  });
  it('mặc định bình hồi phục; nhớ riêng từng nhân vật', () => {
    expect(getPotionPick('a')).toBe('hp_potion');
    expect(getPotionPick(null)).toBe('hp_potion');
    setPotionPick('a', 'mana_potion');
    expect(getPotionPick('a')).toBe('mana_potion');
    expect(getPotionPick('b')).toBe('hp_potion');
  });
});
