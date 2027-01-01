// C12 (K-260101-209): phần thuần của HUD «Giữ Cổng»: 4 dấu đợt, icon quái đợt tới, đĩa báo, boss ở cửa quái.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
});
vi.mock('phaser', () => ({ default: {}, __esModule: true }));

import { getContent } from '@/content';
import { waveMarks } from '@/domain/holdGate';
import { PlateQueue, nextFoes } from '@/game/view/holdHudModel';

const content = getContent();
const s = (o: Record<string, unknown> = {}) => ({ ph: 'prep', wave: 0, round: 1, hp: 100, size: 1, ...o }) as never;

describe('dấu đợt (AC-102-4-16)', () => {
  it('3 chấm + 1 boss, xong dấu nào đầy dấu đó', () => {
    expect(waveMarks(s(), 3)).toEqual(['next', 'todo', 'todo', 'todo']);
    expect(waveMarks(s({ ph: 'wave', wave: 1 }), 3)).toEqual(['done', 'now', 'todo', 'todo']);
    expect(waveMarks(s({ wave: 3 }), 3)).toEqual(['done', 'done', 'done', 'next']);
    expect(waveMarks(s({ ph: 'boss', wave: 3 }), 3)).toEqual(['done', 'done', 'done', 'now']);
    expect(waveMarks(s({ ph: 'won', wave: 3 }), 3)).toEqual(['done', 'done', 'done', 'done']);
    expect(waveMarks(s({ ph: 'lost', wave: 2 }), 3)).toEqual(['done', 'done', 'now', 'todo']);
  });
});

describe('icon quái đợt tới (AC-102-4-1)', () => {
  const ids = (o: Record<string, unknown>) => nextFoes(content, 'forest', s(o)).map((f) => f.enemy);
  it('mỗi loại một icon, cận chiến → bắn xa → giáp, không số', () => {
    expect(ids({})).toEqual(['moss_wolf']);
    expect(ids({ wave: 2 })).toEqual(['moss_wolf', 'leaf_beetle', 'leaf_pangolin']);
  });
  it('đang đánh đợt thì là đợt kế; đợt cuối thì boss; đang boss / có kết quả thì không có', () => {
    expect(ids({ ph: 'wave', wave: 0 })).toEqual(['moss_wolf', 'leaf_beetle']);
    expect(nextFoes(content, 'forest', s({ ph: 'wave', wave: 2 }))).toEqual([{ enemy: 'moss_wolf', boss: true }]);
    expect(nextFoes(content, 'forest', s({ wave: 3 }))).toEqual([{ enemy: 'moss_wolf', boss: true }]);
    for (const ph of ['boss', 'won', 'lost']) expect(ids({ ph, wave: 3 })).toEqual([]);
  });
});

describe('đĩa báo (V3, V4, V5)', () => {
  it('đợt ra 1,5 s, boss 1,5 s, cổng xuống mức 3 s một lần mỗi mức; yếu thắng boss thắng đợt', () => {
    const q = new PlateQueue();
    expect(q.update(s(), 0)).toBeNull();
    expect(q.update(s({ ph: 'wave' }), 100)).toBe('wave');
    expect(q.update(s({ ph: 'wave' }), 1599)).toBe('wave');
    expect(q.update(s({ ph: 'wave' }), 1601)).toBeNull();
    expect(q.update(s({ ph: 'wave', hp: 55 }), 2000)).toBe('weak');
    expect(q.update(s({ ph: 'boss', hp: 55 }), 2100)).toBe('weak'); // yếu đang hiện thì boss không chen
    expect(q.update(s({ ph: 'boss', hp: 55 }), 5001)).toBeNull();
    expect(q.update(s({ ph: 'boss', hp: 50 }), 6000)).toBeNull(); // cùng mức
    expect(q.update(s({ ph: 'boss', hp: 20 }), 7000)).toBe('weak');
    expect(q.update(s({ ph: 'prep', round: 2 }), 8000)).toBeNull(); // 🔁: xoá đĩa
    expect(q.update(s({ ph: 'boss', round: 2 }), 8100)).toBe('boss');
  });
  it('lần đầu thấy (khách vào giữa ván) không phát dồn', () => {
    expect(new PlateQueue().update(s({ ph: 'boss', hp: 10 }), 0)).toBeNull();
  });
});
