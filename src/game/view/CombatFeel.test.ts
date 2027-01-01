// K-251231-679 (luật 14, sau review Ben R1): bảng theo nghề của CombatFeel phải có mục cho Dược Sĩ, thiếu thì undefined.
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';

vi.mock('phaser', () => ({ default: {} }));
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 932, innerHeight: 430, addEventListener: () => {}, matchMedia: () => ({ matches: false, addEventListener: () => {} }) }); // các module lớp hình đọc cửa sổ lúc nạp
vi.stubGlobal('location', { search: '', hash: '', hostname: 'localhost', pathname: '/' });

describe('CombatFeel · bảng theo nghề', () => {
  it('hạ quái: Sát Thủ = hệ Ám, Dược Sĩ = hệ Độc dược; hệ có palette 5 màu trong skillFx', async () => {
    const { KILL_ELEMENT } = await import('./CombatFeel');
    const els = getContent().skillFx.elements;
    expect(KILL_ELEMENT.assassin).toBe('am');
    expect(KILL_ELEMENT.alchemist).toBe('doc');
    for (const cls of ['assassin', 'alchemist']) expect(els[KILL_ELEMENT[cls]!]?.palette, cls).toHaveLength(5);
  });
});
