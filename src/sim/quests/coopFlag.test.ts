// E2-9 AC-E2-9-1/2/9/13: cờ `coopQuests` tắt → bước co-op không hoạt động, `QuestLogic.on` không nhận `coop`, trùng bit.
import { questLogic, registerQuestLogic, type QuestLogic } from '../quests';
import { NetEncoder } from '../netSnapshot';
import { at, idle, mkCoop, press, quest } from './coopKit';

describe('E2-9 cờ coopQuests', () => {
  it('cờ tắt: bước together KHÔNG tiến dù hai bé cùng gạt (AC-E2-9-1)', () => {
    const w = mkCoop(2, { templateId: 'st_together', target: 2 }, { coopQuests: false });
    at(w, 0, 1);
    at(w, 1, 2);
    w.step(press(2, 0, 1));
    expect(quest(w).progress).toBe(0);
  });

  it('cờ tắt: ctx của QuestLogic.on không có `coop`; cờ bật: có `coop.seat` (AC-E2-9-1)', () => {
    const orig = questLogic('st_visit');
    const seen: unknown[] = [];
    const spy: QuestLogic = { ...orig, on: (q, h, s, ctx) => (seen.push(ctx.coop), orig.on(q, h, s, ctx)) };
    registerQuestLogic('st_visit', spy);
    try {
      for (const flag of [false, true]) {
        seen.length = 0;
        const w = mkCoop(2, { templateId: 'st_visit', target: 1 }, { coopQuests: flag, beacons: 1 });
        at(w, 1, 1);
        w.step(press(2, 1));
        expect(seen).toHaveLength(1);
        if (flag) expect(seen[0]).toMatchObject({ seat: 1 });
        else expect(seen[0]).toBeUndefined();
      }
    } finally {
      registerQuestLogic('st_visit', orig);
    }
  });

  it('cùng seed: cờ tắt và cờ bật (nhiệm vụ không có bước co-op) → ảnh mạng giống từng bit (AC-E2-9-2)', () => {
    const run = (coop: boolean) => {
      const w = mkCoop(2, { templateId: 'st_visit', target: 1 }, { coopQuests: coop, beacons: 1 });
      const out: string[] = [];
      for (let t = 0; t < 300; t++) {
        if (t === 100) at(w, 0, 1);
        w.step(t === 101 ? press(2, 0) : idle(2));
        if (t % 50 === 0) out.push(JSON.stringify(new NetEncoder(w).full()));
      }
      return out;
    };
    expect(run(true)).toEqual(run(false));
  });
});
