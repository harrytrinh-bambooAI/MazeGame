// K-260101-417: gợi ý đang hiện thì chữ dưới hàng chìa / cửa tối đa 5 dòng, để đáy thẻ không lấn hàng vật phẩm.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
  g['screen'] ??= { width: 932, height: 430 };
  g['addEventListener'] ??= () => {};
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
});
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); } });
  return { default: mk(), __esModule: true };
});

import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { content } from '@/sim/quests/coopKit';
import { hintText } from '@/domain/input/controlHint';
import { teamLines } from '../hudGoals';
import { HudScene } from './HudScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- HUD giả */
const isTeam = (id: string) => content.coopQuests.some((c) => c.id === id);
const world = (id: string) => {
  const q = content.coopQuests.find((x) => x.id === id)!;
  const level = resolveLevel(content, `gen:${q.region}:abc12345|s=${id}`, 30, undefined, 2).level;
  const party = [0, 1].map(() => ({ stats: referenceHeroStats(content, 'guardian', 30) }));
  return new World(level, content, { seed: 's', party, coopQuests: true });
};
const wrap = (text: string, width: number) =>
  text.split('\n').flatMap((p) => p.split(' ').reduce<string[]>((out, word) => {
    const i = out.length - 1;
    if (i >= 0 && `${out[i]} ${word}`.length <= width) out[i] = `${out[i]} ${word}`;
    else out.push(word);
    return out;
  }, []));
const card = (team: string[], main: string, width: number, hint: number) => {
  const t = { text: '', setText(s: string) { this.text = s; return this; }, getWrappedText() { return wrap(this.text, width); } };
  (Object.assign(Object.create(HudScene.prototype), { objective: t }) as any).setTeamGoal(team, main, hint);
  return t.text.split('\n');
};
const MAIN = 'Tìm chìa khoá pha lê mở cổng · còn 2 cửa · có 0 chìa';
const SIZES = [['667×375', 28], ['932×430', 32]] as const;

describe('thẻ đội khi có / không có gợi ý', () => {
  for (const c of content.coopQuests)
    for (const [size, width] of SIZES)
      it(`${c.id} ${size}`, () => {
        const w = world(c.id);
        // đi từ đầu ván tới khi chỉ còn một việc: mỗi chặng đo cả hai trạng thái gợi ý
        for (let done = 0; done < w.quests.length; done++) {
          const team = teamLines(w.quests, isTeam);
          // K-260101-422: câu đã đổi theo cách chơi dài hơn câu gốc; lấy bản dài nhất để đo.
          const hint = Math.max(...(['keyboard', 'touch', 'pad'] as const).map((m) => wrap(`Gợi ý: ${hintText(w.quests[done]!.hint, m)}`, width).length));
          const first = team.find((l) => l.startsWith('◇'))!;
          const off = card(team, MAIN, width, 0);
          expect(off.filter((l) => l !== MAIN), 'không gợi ý: đủ danh sách').toEqual(team);
          const on = card(team, MAIN, width, hint);
          expect(on, 'việc đầu tiên chưa xong luôn còn').toContain(first);
          if (on.length > 1) expect(wrap(on.join('\n'), width).length + hint, `chặng ${done}`).toBeLessThanOrEqual(5);
          if (on.some((l) => l.startsWith('✓'))) expect(on.filter((l) => l.startsWith('◇'))).toEqual(team.filter((l) => l.startsWith('◇')));
          w.quests[done]!.step = 'Hoàn thành!';
        }
      });

  it('thứ tự bỏ: ✓ trước, rồi việc chưa xong từ dưới lên', () => {
    const team = ['✓ một', '◇ hai', '◇ ba', '◇ bốn'];
    expect(card(team, MAIN, 40, 2)).toEqual(['◇ hai', '◇ ba', '◇ bốn']);
    expect(card(team, MAIN, 40, 3)).toEqual(['◇ hai', '◇ ba']);
    expect(card(team, MAIN, 40, 9)).toEqual(['◇ hai']);
  });
});
