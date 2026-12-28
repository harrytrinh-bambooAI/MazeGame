// US-091-2 · AC-091-2-7 (TC-091-2-7): cỗ máy KHÔNG rút `rng` — bật Lối LAN + TÍCH, số lần gọi rng và giá trị kế tiếp y như tắt.
import { addEnemy, idle, mkWorld, strike } from './testkit';
import type { EnginesOptions } from './types';

const LANES: EnginesOptions = {
  lanes: [
    { kind: 'spread', params: { jumps: 4, growMul: 1.2, decay: 0.1, range: 6 } },
    { kind: 'stack', params: { threshold: 3, radius: 3, burstMul: 1 } },
  ],
};

function run(seed: string, on: boolean) {
  const w = mkWorld(on ? LANES : undefined, 2, seed);
  const es = Array.from({ length: 8 }, (_, i) => addEnemy(w, i + 1, 300 + i * 40, 300));
  const spy = vi.spyOn(w.rng, 'next');
  for (let t = 0; t < 600; t++) {
    if (t % 6 === 0) strike(w, es[t % 8]!, t % 2);
    idle(w);
  }
  const calls = spy.mock.calls.length;
  spy.mockRestore();
  return { calls, next: w.rng.next(), state: w.rng.state };
}

describe('cỗ máy không rút rng', () => {
  it.each(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'])('seed %s', (seed) => expect(run(seed, true)).toEqual(run(seed, false)));
});
