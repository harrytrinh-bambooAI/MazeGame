// K-260101-363 · AC-VP-2-4 và phím / tay cầm của hai ô vật phẩm.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ press: new Set<(b: string) => void>(), release: new Set<(b: string) => void>(), pad: { mx: 0, my: 0, attackHeld: false, lockDpadX: false } }));
vi.mock('phaser', () => ({ default: {}, __esModule: true }));
vi.mock('@/app/gamepad', () => ({
  pad: h.pad,
  pollGamepad: () => {},
  onPadButton: (f: (b: string) => void) => (h.press.add(f), () => h.press.delete(f)),
  onPadRelease: (f: (b: string) => void) => (h.release.add(f), () => h.release.delete(f)),
}));

import { InputMap } from './InputMap';

const CODES: Record<string, number> = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, H: 72, U: 85, A: 65, D: 68 };
function setup() {
  const keys = new Map<string, { keyCode: number; isDown: boolean; on: (e: string, f: () => void) => void; reset: () => void; fire: (e: 'down' | 'up') => void }>();
  const addKey = (c: string) => {
    const on: Record<string, (() => void)[]> = {};
    const k = {
      keyCode: CODES[c] ?? 0,
      isDown: false,
      on: (e: string, f: () => void) => void (on[e] ??= []).push(f),
      reset: () => void (k.isDown = false),
      fire: (e: 'down' | 'up') => ((k.isDown = e === 'down'), on[e]?.forEach((f) => f())),
    };
    keys.set(c, k);
    return k;
  };
  const input = new InputMap({ events: { once: () => {} }, input: { keyboard: { addKey } } } as never);
  const log: string[] = [];
  input.onItem = (i) => log.push(`dùng ${i}`);
  input.picker = { open: (i) => log.push(`mở ${i}`), move: (d) => log.push(`trỏ ${d}`), commit: (i) => log.push(`chốt ${i}`), close: () => log.push('đóng') };
  const pad = (set: Set<(b: string) => void>) => (b: string) => set.forEach((f) => f(b));
  return { input, log, key: (c: string) => keys.get(c)!, press: pad(h.press), release: pad(h.release) };
}

describe('ô vật phẩm: phím và tay cầm', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    h.press.clear();
    h.release.clear();
    h.pad.lockDpadX = false;
  });
  afterEach(() => void vi.useRealTimers());

  it('AC-VP-2-4: H / U nhả trước 0,5 s thì dùng đúng một lần', () => {
    const t = setup();
    for (const c of ['H', 'U']) {
      t.key(c).fire('down');
      vi.advanceTimersByTime(499);
      t.key(c).fire('up');
      vi.advanceTimersByTime(2000);
    }
    expect(t.log).toEqual(['dùng 0', 'dùng 1']);
  });

  it('AC-VP-2-4: giữ ≥ 0,5 s thì mở bảng, nhả là chốt, không dùng món', () => {
    const t = setup();
    t.key('H').fire('down');
    vi.advanceTimersByTime(500);
    t.key('RIGHT').fire('down');
    t.key('H').fire('up');
    expect(t.log).toEqual(['mở 0', 'trỏ 1', 'chốt 0']);
  });

  it('AC-VP-2-4: tay cầm L2 / L1 cũng vậy; D-pad trỏ món và không làm bé đi khi bảng mở', () => {
    const t = setup();
    t.press('l2');
    t.release('l2');
    t.press('l1');
    vi.advanceTimersByTime(500);
    expect(h.pad.lockDpadX).toBe(true);
    t.press('left');
    t.release('l1');
    expect(h.pad.lockDpadX).toBe(false);
    expect(t.log).toEqual(['dùng 0', 'mở 1', 'trỏ -1', 'chốt 1']);
  });

  it('AC-VP-2-5: bảng mở bằng phím thì WASD vẫn đi, ← → không đi', () => {
    const t = setup();
    t.key('RIGHT').isDown = true;
    expect(t.input.consume().mx).toBe(1);
    t.key('U').fire('down');
    vi.advanceTimersByTime(500);
    expect(t.input.consume().mx).toBe(0);
    t.key('A').isDown = true;
    expect(t.input.consume().mx).toBe(-1);
  });

  it('AC-VP-2-6: tạm dừng / Balo / bé ngã khi đang giữ → đóng, không dùng, không chốt', () => {
    const t = setup();
    t.key('H').fire('down');
    vi.advanceTimersByTime(500);
    t.input.clear();
    t.key('H').fire('up');
    t.key('U').fire('down');
    t.input.cancelItems();
    t.key('U').fire('up');
    vi.advanceTimersByTime(2000);
    expect(t.log).toEqual(['mở 0', 'đóng']);
  });
});
