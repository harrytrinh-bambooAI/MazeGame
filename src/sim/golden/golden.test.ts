// Kiểm "vàng": n = 1 phải giống bit với mã trước khi tái cấu trúc N-hero (Docs/platform/MULTIPLAYER.md §5, Giai đoạn 1.1).
// PD-418 (Docs/qa/GOLDEN.md): kịch bản `frozen` (Rừng/Làng/lõi) KHÔNG BAO GIỜ tạo lại — khoá bằng `baseline.frozen.lock.json`;
// kịch bản `m4` (Vùng 2–5) chỉ tạo lại qua `npm run golden:update-m4 -- <id…>` (đặt GOLDEN_UPDATE_M4, ghi báo cáo khác biệt).
// KHÔNG sinh lại fixture để cho test qua. GOLDEN_WRITE=1 chỉ dùng khi CHƯA có baseline.json.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FROZEN_IDS, goldenGroup, M4_IDS, runScenario, SCENARIOS, type ScenarioResult } from './scenarios';

const FILE = fileURLToPath(new URL('./baseline.json', import.meta.url));
const LOCK = fileURLToPath(new URL('./baseline.frozen.lock.json', import.meta.url));
const write = process.env.GOLDEN_WRITE === '1';
if (write && existsSync(FILE)) throw new Error('GOLDEN_WRITE=1 bị chặn: baseline.json đã có (PD-418). Kịch bản M4 dùng `npm run golden:update-m4 -- <id…>`.');
const updateIds = (process.env.GOLDEN_UPDATE_M4 ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const update = process.env.GOLDEN_UPDATE_M4 !== undefined;
const REPORT = process.env.GOLDEN_UPDATE_REPORT;
const baseline: Record<string, ScenarioResult> = !write && existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const produced: Record<string, ScenarioResult> = {};

/** Băm khoá của một kịch bản trong baseline (đúng thứ tự khoá như trong tệp). */
const lockHash = (r: ScenarioResult) => createHash('sha256').update(JSON.stringify(r)).digest('hex');

interface FieldDiff {
  field: string;
  before: string;
  after: string;
}
/** So một kịch bản: trường nào đổi (hashes: mốc lệch đầu tiên + số mốc lệch; final; summary.ticks; từng summary.events). */
function diffResult(a: ScenarioResult | undefined, b: ScenarioResult): FieldDiff[] {
  if (!a) return [{ field: '(mới)', before: '-', after: 'kịch bản mới trong baseline' }];
  const out: FieldDiff[] = [];
  const n = Math.max(a.hashes.length, b.hashes.length);
  const bad: number[] = [];
  for (let i = 0; i < n; i++) if (a.hashes[i] !== b.hashes[i]) bad.push(i);
  if (bad.length) out.push({ field: 'hashes', before: `${a.hashes.length} mốc`, after: `${b.hashes.length} mốc, lệch ${bad.length} mốc, đầu tiên mốc ${bad[0]}` });
  if (a.final !== b.final) out.push({ field: 'final', before: a.final, after: b.final });
  if (a.summary.ticks !== b.summary.ticks) out.push({ field: 'summary.ticks', before: String(a.summary.ticks), after: String(b.summary.ticks) });
  const keys = [...new Set([...Object.keys(a.summary.events), ...Object.keys(b.summary.events)])].sort();
  for (const k of keys) {
    const x = a.summary.events[k];
    const y = b.summary.events[k];
    if (x !== y) out.push({ field: `summary.events.${k}`, before: String(x ?? '-'), after: String(y ?? '-') });
  }
  return out;
}

describe('golden nhóm PD-418', () => {
  it('mỗi kịch bản thuộc đúng một nhóm (frozen | m4), danh sách không thừa', () => {
    const ids = SCENARIOS.map((s) => s.id);
    expect(ids.filter((id) => !goldenGroup(id)), 'kịch bản chưa xếp nhóm').toEqual([]);
    expect(FROZEN_IDS.filter((id) => M4_IDS.includes(id)), 'trùng hai nhóm').toEqual([]);
    expect([...FROZEN_IDS, ...M4_IDS].filter((id) => !ids.includes(id)), 'id trong nhóm không có kịch bản').toEqual([]);
  });
  it('frozen-guard: baseline của kịch bản frozen khớp bản khoá', () => {
    if (write) return;
    expect(existsSync(LOCK), 'thiếu src/sim/golden/baseline.frozen.lock.json').toBe(true);
    const lock = JSON.parse(readFileSync(LOCK, 'utf8')) as { ids: Record<string, string> };
    expect(Object.keys(lock.ids).sort(), 'bản khoá phải liệt kê đúng các kịch bản frozen').toEqual([...FROZEN_IDS].sort());
    const bad = FROZEN_IDS.filter((id) => !baseline[id] || lockHash(baseline[id]!) !== lock.ids[id]);
    expect(bad, 'baseline frozen bị sửa (PD-418 cấm) — hoàn tác src/sim/golden/baseline.json').toEqual([]);
  });
});

describe('golden n=1 (bit-identical)', () => {
  if (update) {
    const bad = updateIds.filter((id) => goldenGroup(id) !== 'm4');
    if (!updateIds.length || bad.length) throw new Error(`golden:update-m4 từ chối: ${updateIds.length ? `id không phải M4: ${bad.join(', ')}` : 'không có id'}`);
  }
  it('có fixture', () => {
    expect(write || existsSync(FILE), 'thiếu src/sim/golden/baseline.json').toBe(true);
  });
  for (const sc of SCENARIOS) {
    const run = update ? (updateIds.includes(sc.id) ? it : it.skip) : it;
    run(sc.id, () => {
      const r = runScenario(sc);
      if (write || update) {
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
    if (!update) return;
    const report = updateIds.map((id) => ({ id, fields: produced[id] ? diffResult(baseline[id], produced[id]!) : null }));
    const next: Record<string, ScenarioResult> = {};
    for (const id of Object.keys(baseline)) next[id] = updateIds.includes(id) && produced[id] ? produced[id]! : baseline[id]!;
    for (const id of updateIds) if (produced[id] && !next[id]) next[id] = produced[id]!;
    writeFileSync(FILE, JSON.stringify(next, null, 1) + '\n');
    if (REPORT) writeFileSync(REPORT, JSON.stringify(report, null, 1));
  });
});
