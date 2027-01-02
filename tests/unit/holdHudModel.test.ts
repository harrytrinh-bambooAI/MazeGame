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
import { HoldVoice, PlateQueue, nextFoes } from '@/game/view/holdHudModel';
import { HOLD_LINES } from '@/domain/holdGate';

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
  const kinds = (o: Record<string, unknown>) => nextFoes(content, 'forest', s(o)).map((f) => (f.rush ? `${f.enemy}+cổng` : f.enemy));
  it('mỗi loại một icon, cận chiến → bắn xa → giáp, không số', () => {
    expect(kinds({})).toEqual(['moss_wolf', 'moss_wolf+cổng']);
    expect(kinds({ wave: 2 })).toEqual(['moss_wolf', 'moss_wolf+cổng', 'leaf_beetle', 'leaf_pangolin']);
  });
  it('AC-102-4-19: quái phá cổng là một icon riêng; đợt không có nó thì không hiện, đợt toàn nó thì bỏ icon thường', () => {
    const with_ = (rush: number) => ({ ...content, hold: { ...content.hold, rushers: { '1': [rush, rush, rush] } } });
    const of = (rush: number) => nextFoes(with_(rush), 'forest', s()).map((f) => !!f.rush);
    expect(of(0)).toEqual([false]);
    expect(of(99)).toEqual([true]);
  });
  it('đang đánh đợt thì là đợt kế; đợt cuối thì boss; đang boss / có kết quả thì không có', () => {
    expect([...new Set(ids({ ph: 'wave', wave: 0 }))]).toEqual(['moss_wolf', 'leaf_beetle']);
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

describe('câu đọc trong ván (US-102 mục 5, AC-102-9-2, C13)', () => {
  it('nguyên văn theo US', () => {
    expect(HOLD_LINES).toEqual({
      V2: 'Chọn chỗ đứng, rồi bấm nút tam giác nhé.',
      V3: 'Quái đến rồi!',
      V4: 'Trùm nhỏ tới. Cùng giữ cổng!',
      V5: 'Cổng yếu rồi, mau về giữ cổng!',
      V6: 'Cổng vẫn sáng. Con giữ giỏi lắm!',
      V7: 'Cổng tối rồi. Mình thử lại nhé!',
      V8: 'Chờ đội trưởng nhé.',
    });
  });
  const run = (v: HoldVoice, frames: Record<string, unknown>[]) => frames.flatMap((f) => v.update(s(f)) ?? []);
  it('mỗi mốc đọc đúng một lần, không lặp theo khung hình', () => {
    const v = new HoldVoice();
    expect(
      run(v, [
        {}, {},
        { ph: 'wave' }, { ph: 'wave' },
        { ph: 'wave', hp: 55 }, { ph: 'wave', hp: 55 }, { ph: 'wave', hp: 70 }, { ph: 'wave', hp: 50 },
        { wave: 1, hp: 50 },
        { ph: 'wave', wave: 1, hp: 50 },
        { ph: 'wave', wave: 1, hp: 20 }, { ph: 'wave', wave: 1, hp: 10 },
        { ph: 'boss', wave: 3, hp: 10 }, { ph: 'boss', wave: 3, hp: 10 },
        { ph: 'boss', wave: 3, hp: 0 }, // cổng vừa về 0, ván chưa kịp kết: không đọc «cổng yếu»
        { ph: 'lost', wave: 3, hp: 0 },
      ]),
    ).toEqual(['V2', 'V3', 'V5', 'V3', 'V5', 'V4']);
  });
  it('🔁 = ván mới: đọc lại V2; vào giữa đợt thì không đọc bù', () => {
    const v = new HoldVoice();
    expect(run(v, [{}, { ph: 'lost', hp: 0 }, { round: 2 }, { round: 2, ph: 'wave' }])).toEqual(['V2', 'V2', 'V3']);
    expect(run(new HoldVoice(), [{ ph: 'wave', wave: 1, hp: 20 }, { ph: 'wave', wave: 1, hp: 20 }])).toEqual([]);
  });
});
