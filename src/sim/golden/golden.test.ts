// Kiểm "vàng": n = 1 phải giống bit với mã trước khi tái cấu trúc N-hero (Docs/platform/MULTIPLAYER.md §5, Giai đoạn 1.1).
// KHÔNG sinh lại fixture để cho test qua. Chỉ sinh khi chưa có file: `GOLDEN_WRITE=1 npx vitest run src/sim/golden`.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runScenario, SCENARIOS, type ScenarioResult } from './scenarios';

const FILE = fileURLToPath(new URL('./baseline.json', import.meta.url));
const write = process.env.GOLDEN_WRITE === '1';
const baseline: Record<string, ScenarioResult> = !write && existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const produced: Record<string, ScenarioResult> = {};

describe('golden n=1 (bit-identical)', () => {
  it('có fixture', () => {
    expect(write || existsSync(FILE), 'thiếu src/sim/golden/baseline.json').toBe(true);
  });
  for (const sc of SCENARIOS) {
    it(sc.id, () => {
      const r = runScenario(sc);
      if (write) {
        produced[sc.id] = r;
        return;
      }
      const b = baseline[sc.id]!;
      expect(b, `thiếu kịch bản ${sc.id} trong fixture`).toBeTruthy();
      const bad = r.hashes.findIndex((h, i) => h !== b.hashes[i]);
      expect(bad, `lệch ở mốc ${bad} (tick ${(bad + 1) * (sc.every ?? 150)})`).toBe(-1);
      expect(r.final).toBe(b.final);
      expect(r.summary).toEqual(b.summary);
    }, 120_000);
  }
  afterAll(() => {
    if (write) writeFileSync(FILE, JSON.stringify(produced, null, 1) + '\n');
  });
});
