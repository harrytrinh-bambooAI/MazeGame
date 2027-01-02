// K-260101-404: ván nhiệm vụ đội — khung mục tiêu thu gọn phải có dòng việc của đội (AC-103M-2-2, 103N-2-10, 2-11).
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
const OPEN: Record<string, number> = { coop_forest: 0, coop_mine: 2, coop_swamp: 3, coop_citadel: 2, coop_castle: 3 };

describe('dòng việc đội', () => {
  it('cả 5 nhiệm vụ: đầu ván có dòng cho mọi việc đang mở, không dòng việc còn khoá', () => {
    expect(content.coopQuests).toHaveLength(5);
    for (const c of content.coopQuests) {
      const w = world(c.id);
      const lines = teamLines(w.quests, isTeam);
      const open = w.quests.filter((q) => !q.after?.length);
      expect(lines.length, c.id).toBe(open.length);
      expect(lines.length, c.id).toBeGreaterThan(0);
      for (const q of open) expect(lines.join('\n'), c.id).toContain(q.goal);
      if (OPEN[c.id]) expect(lines.length, c.id).toBe(OPEN[c.id]);
    }
  });
  it('đổi bước thì chữ đổi; Gương xong ba việc đầu thì đủ 4 dòng; Xe Mỏ chỉ hai việc đang mở', () => {
    const w = world('coop_castle');
    const before = teamLines(w.quests, isTeam).join('\n');
    for (const q of w.quests.slice(0, 3)) q.step = 'Hoàn thành!';
    const after = teamLines(w.quests, isTeam);
    expect(after).toHaveLength(4);
    expect(after.filter((l) => l.startsWith('✓'))).toHaveLength(3);
    expect(after.join('\n')).not.toBe(before);
    const mine = world('coop_mine');
    expect(teamLines(mine.quests, isTeam).join('\n')).not.toContain(mine.quests[2]!.goal);
    mine.quests[0]!.progress = 1;
    expect(teamLines(mine.quests, isTeam)[0]).toContain(`1/${mine.quests[0]!.target}`);
  });
});

const card = (team: string[], main: string, width: number, hint = 0) => {
  const t = {
    text: '',
    setText(s: string) { this.text = s; return this; },
    getWrappedText() {
      return this.text.split('\n').flatMap((p) => p.split(' ').reduce<string[]>((out, word) => {
        const i = out.length - 1;
        if (i >= 0 && `${out[i]} ${word}`.length <= width) out[i] = `${out[i]} ${word}`;
        else out.push(word);
        return out;
      }, []));
    },
  };
  (Object.assign(Object.create(HudScene.prototype), { objective: t }) as any).setTeamGoal(team, main, hint);
  return t;
};

describe('thẻ thu gọn khi có việc đội', () => {
  const main = 'Tìm chìa khoá pha lê mở cổng · còn 2 cửa · có 0 chìa';
  it('việc đội đứng trên, hiện trọn; câu chìa / cửa xuống dưới khi còn chỗ (tổng 4 dòng)', () => {
    const t = card(['◇ việc một', '◇ việc hai'], main, 40);
    expect(t.text.startsWith('◇ việc một\n◇ việc hai\nTìm chìa')).toBe(true);
    expect(t.getWrappedText().length).toBeLessThanOrEqual(4);
  });
  it('gợi ý đang hiện trong thẻ cũng tính vào số dòng, thẻ không phình xuống nút vật phẩm (K-417: trần 5 dòng)', () => {
    expect(card(['◇ việc một', '◇ việc hai'], main, 40, 2).text).toBe('◇ việc một\n◇ việc hai');
  });
  it('việc đội đã chiếm chỗ thì bỏ câu chìa / cửa (hàng hình vẫn báo chìa, cửa), không cắt «…»', () => {
    const team = ['✓ một', '✓ hai', '✓ ba', '◇ Cùng gạt đĩa Mặt Trời, Mặt Trăng'];
    const t = card(team, main, 28);
    expect(t.text).toBe(team.join('\n'));
    expect(t.text).not.toContain('…');
  });
});
