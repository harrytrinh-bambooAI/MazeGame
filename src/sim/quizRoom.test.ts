// #66 Phòng Đố Vui (US-103Q): luật phòng trong sim, không cần trình duyệt.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { quizLevelId } from '@/domain/race';
import { emptyFrame, mergeSnap, NetMirror } from './netSnapshot';
import { resetQuiz } from './quizMap';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT, type HeroInput } from './types';
import { World, type PartySeat } from './world';

const content = getContent();
const CLS = ['guardian', 'ranger', 'mage'] as const;
const seats = (n: number): PartySeat[] => Array.from({ length: n }, (_, i) => ({ stats: baseStats(content.classes.get(CLS[i % 3]!)!, content.progression, 5) }));
const mk = (n = 1) => new World(resolveLevel(content, quizLevelId('hat1'), 5, undefined, n).level, content, { seed: 'quiz', party: seats(n), partyCap: 6 });
const put = (w: World, seat: number, id: string) => {
  const s = w.level.spawns.find((x) => x.id === id)!;
  const p = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
  w.heroes[seat]!.pos = { ...p };
  w.heroes[seat]!.prev = { ...p };
};
const idle = (n: number): HeroInput[] => Array.from({ length: n }, () => ({ ...NO_INPUT }));
/** Bé `seat` đứng cạnh vật `id` bấm tương tác một lần. */
const use = (w: World, id: string, seat = 0) => {
  put(w, seat, id);
  w.step(idle(w.heroes.length).map((x, i) => (i === seat ? { ...x, interact: true } : x)));
  w.step(idle(w.heroes.length));
};
const q = (w: World, id: 'mirror' | 'lamp') => w.quests.find((x) => x.id === id)!;
const solve = (w: World) => ['rotor1', 'rotor1', 'rotor2', 'rotor2', 'rotor2', 'node1', 'node2', 'node3'].forEach((id) => use(w, id));
const events = (w: World) => w.drainEvents().map((e) => e.type);

describe('AC-103Q-2-1 · phòng không quái, sáng, không đồng hồ', () => {
  it('2 gương, 3 đèn, 1 cổng; 0 quái, 0 boss, 0 bẫy; máu giữ nguyên sau 60 s', () => {
    const w = mk(1);
    const kinds = w.level.spawns.map((s) => s.kind).sort();
    expect(kinds).toEqual(['exit', 'hero', 'node', 'node', 'node', 'rotor', 'rotor']);
    expect([w.enemies.length, w.boss, w.traps.length, w.hasDayNight]).toEqual([0, null, 0, false]);
    const hp = w.hero.hp;
    for (let i = 0; i < 3600; i++) w.step(idle(1));
    expect([w.hero.hp, w.enemies.length, w.hero.state === 'down']).toEqual([hp, 0, false]);
    for (const s of w.level.spawns) expect(w.vision.isVisible(s.tx * 64 + 32, s.ty * 64 + 32), s.id).toBe(true);
  });
});

describe('AC-103Q-2-2 / 2-3 · gương', () => {
  it('mỗi lần bấm một nấc (4 nấc thì về đầu); tới đích thì khoá, đếm +1, bấm thêm không xoay', () => {
    const w = mk(1);
    use(w, 'rotor1'); // 3 → 0
    expect([q(w, 'mirror').vals!['rotor1'], q(w, 'mirror').progress]).toEqual([0, 0]);
    use(w, 'rotor1'); // 0 → 1 = đích
    expect([w.questDone.has('rotor1'), q(w, 'mirror').progress]).toEqual([true, 1]);
    use(w, 'rotor1');
    expect([q(w, 'mirror').vals!['rotor1'], q(w, 'mirror').progress]).toEqual([1, 1]);
  });
});

describe('AC-103Q-2-4 / 2-5 / 2-6 · đèn theo số, thứ tự hai loại tuỳ ý', () => {
  it('đúng số kế thì sáng; sai thì tắt hết đèn, gương đã khoá không mở lại, làm lại ngay', () => {
    const w = mk(1);
    use(w, 'rotor1');
    use(w, 'rotor1');
    use(w, 'node1');
    use(w, 'node2');
    expect([q(w, 'lamp').progress, w.questDone.has('node2')]).toEqual([2, true]);
    const hp = w.hero.hp;
    use(w, 'node1'); // đã sáng: không tính là sai
    expect(q(w, 'lamp').progress).toBe(2);
    resetQuiz(w);
    use(w, 'rotor1');
    use(w, 'rotor1');
    use(w, 'node1');
    use(w, 'node3'); // sai số
    expect([q(w, 'lamp').progress, w.questDone.has('node1'), w.questDone.has('rotor1'), q(w, 'mirror').progress, w.hero.hp]).toEqual([0, false, true, 1, hp]);
    use(w, 'node1');
    expect(q(w, 'lamp').progress).toBe(1);
  });
  it('đèn trước rồi gương, hay gương trước rồi đèn: xong cả hai thì cổng mở', () => {
    for (const order of [['node1', 'node2', 'node3', 'rotor1', 'rotor1', 'rotor2', 'rotor2', 'rotor2'], ['rotor2', 'rotor2', 'rotor2', 'rotor1', 'rotor1', 'node1', 'node2', 'node3']]) {
      const w = mk(1);
      for (const id of order.slice(0, -1)) use(w, id);
      expect(w.exitSealed).toBe(true);
      events(w);
      use(w, 'exit1');
      expect(events(w)).toContain('exitLocked');
      use(w, order.at(-1)!);
      expect(w.exitSealed).toBe(false);
      events(w);
      use(w, 'exit1');
      expect(events(w)).toContain('exitReached');
    }
  });
});

describe('AC-103Q-2-8 · chơi lại giữa ván', () => {
  it('phòng về trạng thái đầu, cổng đóng, giải lại được', () => {
    const w = mk(1);
    solve(w);
    expect(w.exitSealed).toBe(false);
    resetQuiz(w);
    expect([w.exitSealed, w.questDone.size, q(w, 'mirror').progress, q(w, 'lamp').progress, q(w, 'mirror').done]).toEqual([true, 0, 0, 0, false]);
    solve(w);
    expect(w.exitSealed).toBe(false);
  });
});

describe('AC-103Q-3-1 / 3-2 · đội 2–6 bé, không chia vai', () => {
  it('6 bé: bé nào bấm cũng được; hai bé bấm cùng gương một lượt = hai nấc lần lượt, đã khoá thì không đếm đôi', () => {
    const w = mk(6);
    expect(w.heroes).toHaveLength(6);
    put(w, 4, 'rotor1');
    put(w, 5, 'rotor1');
    w.step(idle(6).map((x, i) => (i >= 4 ? { ...x, interact: true } : x)));
    expect([w.questDone.has('rotor1'), q(w, 'mirror').progress, q(w, 'mirror').vals!['rotor1']]).toEqual([true, 1, 1]);
    use(w, 'rotor1', 3);
    expect(q(w, 'mirror').progress).toBe(1);
  });
  it('hai bé cùng bật một đèn đúng trong một lượt: ghi một lần, không tính là bật sai', () => {
    const w = mk(2);
    for (const [order, id] of ['node1', 'node2'].entries()) {
      put(w, 0, id);
      put(w, 1, id);
      w.drainEvents();
      w.step(idle(2).map((x) => ({ ...x, interact: true })));
      const progress = w.drainEvents().flatMap((e) => (e.type === 'questProgress' ? [e.step] : []));
      expect(progress).toEqual(['Bật đèn theo thứ tự']);
      expect([q(w, 'lamp').progress, w.questDone.has(id)]).toEqual([order + 1, true]);
      w.step(idle(2));
    }
  });
  it('cổng không chờ bé đã rời', () => {
    const w = mk(3);
    solve(w);
    put(w, 0, 'exit1');
    put(w, 1, 'exit1');
    put(w, 2, 'rotor2');
    expect(w.allAtExit()).toBe(false);
    w.removeSeat(2);
    expect(w.allAtExit()).toBe(true);
  });
});

describe('AC-103Q-2-5 / 3-4 · ảnh mạng: máy khách thấy đúng, kể cả đèn TẮT lại', () => {
  it('khách vào muộn thấy gương đã khoá và đèn đang bật; chủ bấm sai thì khách cũng tắt; chủ đặt lại thì khách về đầu', () => {
    const host = mk(2);
    use(host, 'rotor1');
    use(host, 'rotor2');
    use(host, 'rotor1');
    use(host, 'node1');
    const guest = mk(2);
    const mirror = new NetMirror(guest);
    let frame = emptyFrame();
    let first = true;
    /** Như dây thật: ảnh đầy đủ lần đầu, sau đó ảnh delta, qua JSON. */
    const send = () => {
      frame = mergeSnap(frame, JSON.parse(JSON.stringify(first ? host.netFull() : host.netSnapshot())));
      if (first) host.netSnapshot();
      first = false;
      mirror.apply(frame, null, 0, frame.t);
    };
    send();
    const state = (w: World) => [[...w.questDone].sort(), q(w, 'mirror').vals, q(w, 'mirror').progress, q(w, 'lamp').progress, w.exitSealed];
    expect(state(guest)).toEqual(state(host));
    use(host, 'node3');
    send();
    expect([guest.questDone.has('node1'), q(guest, 'lamp').progress]).toEqual([false, 0]);
    resetQuiz(host);
    send();
    expect([guest.questDone.size, guest.exitSealed, q(guest, 'mirror').progress]).toEqual([0, true, 0]);
    expect(q(guest, 'mirror').vals).toEqual({});
  });
});
