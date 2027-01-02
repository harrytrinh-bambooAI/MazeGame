// K-260101-249 (US-102 «Giữ Đèn», Đ7): phần thuần của HUD trong ván của Đèn: phía nhóm kế (PD-1051), quái theo số của trò.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
});
vi.mock('phaser', () => ({ default: {}, __esModule: true }));

import { getContent } from '@/content';
import { nextFoes, nextSide } from '@/game/view/holdHudModel';

const content = getContent();
const s = (o: Record<string, unknown> = {}) => ({ ph: 'prep', wave: 0, round: 1, hp: 100, size: 1, sent: 0, ...o }) as never;
const side = (o: Record<string, unknown>) => nextSide(content, 'forest', s(o))?.side ?? null;

describe('mũi phía nhóm kế (PD-1051, AC-102D-4-1, 4-3, 4-6)', () => {
  it('chuẩn bị: phía nhóm đầu của đợt sắp tới', () => {
    expect([0, 1, 2].map((wave) => side({ wave }))).toEqual(['L', 'R', 'L']);
    expect([0, 1, 2].map((wave) => side({ wave, size: 3 }))).toEqual(['L', 'R', 'L']);
  });
  it('đang đánh: phía nhóm kế, đội 2–3 bé đổi phía theo nhóm, nhóm cuối đã ra thì ẩn', () => {
    expect([1, 2, 3].map((sent) => side({ ph: 'wave', wave: 1, size: 2, sent }))).toEqual(['L', 'R', 'L']);
    expect(side({ ph: 'wave', wave: 1, size: 2, sent: 4 })).toBeNull();
    expect(side({ ph: 'wave', wave: 0, sent: 1 })).toBe('L');
    expect(side({ ph: 'wave', wave: 0, sent: 3 })).toBeNull();
  });
  it('trùm: chuẩn bị có vương miện, đang đánh trùm / thắng / thua thì ẩn', () => {
    expect(nextSide(content, 'forest', s({ wave: 3 }))).toEqual({ side: 'R', enemy: 'moss_wolf', boss: true });
    expect(nextSide(content, 'forest', s())).toEqual({ side: 'L', enemy: 'moss_wolf' });
    for (const ph of ['boss', 'won', 'lost']) expect(side({ ph, wave: 3 })).toBeNull();
  });
});

describe('icon quái đợt tới đọc số của trò', () => {
  it('số riêng của Đèn đè số chung', () => {
    const own = { ...content, hold: { ...content.hold, lamp: { ...content.hold.lamp, rushers: { '1': [0, 0, 0] } } } };
    expect(nextFoes(own, 'forest', s(), 'lamp').map((f) => !!f.rush)).toEqual([false]);
    expect(nextFoes(own, 'forest', s()).some((f) => f.rush)).toBe(true);
  });
});
