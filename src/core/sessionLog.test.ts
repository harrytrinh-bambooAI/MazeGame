import { LOG_VERSION, LogRing, SessionLog, lineOf, slug } from './sessionLog';

function mk(opts: ConstructorParameters<typeof SessionLog>[0] = {}) {
  let t = 1_000;
  const log = new SessionLog({ flushMs: 0, now: () => (t += 10), ...opts });
  log.enabled = true;
  const ring = new LogRing();
  log.addTransport(ring);
  return { log, ring };
}
const HDR = { app: 'a', ver: '1', mode: 'test', profile: 'full', char: { id: 'c1', name: 'Bảo Nam' }, level: { id: 'forest_01' } } as const;

describe('SessionLog', () => {
  it('dòng đầu là hdr có phiên bản; mọi dòng là JSON hợp lệ; n tăng dần', () => {
    const { log, ring } = mk();
    const name = log.begin(HDR);
    log.event('x', { a: 1 }, 50);
    log.event('y');
    log.end('test');
    const lines = ring.toNdjson().trim().split('\n').map((l) => JSON.parse(l));
    expect(lines[0]).toMatchObject({ k: 'hdr', logVersion: LOG_VERSION, ver: '1', n: 0, w: 0 });
    expect(lines.map((l) => l.n)).toEqual([0, 1, 2, 3]);
    expect(lines[1]).toMatchObject({ k: 'x', a: 1, t: 50 });
    expect(lines[3]).toMatchObject({ k: 'log.end', reason: 'test' });
    expect(name).toMatch(/^session-\d{8}-\d{6}-Bao-Nam-forest_01\.ndjson$|^session-.*-Bao-Nam-forest-01\.ndjson$/);
  });

  it('NaN/Infinity thành chuỗi (vẫn là JSON hợp lệ)', () => {
    expect(JSON.parse(lineOf({ a: Number.NaN, b: Infinity, c: 1 }))).toEqual({ a: 'NaN', b: 'Infinity', c: 1 });
    const circ: Record<string, unknown> = {};
    circ['self'] = circ;
    expect(JSON.parse(lineOf(circ))).toMatchObject({ k: 'log.bad' });
  });

  it('tắt hoặc chưa begin → không ghi gì', () => {
    const { log, ring } = mk();
    log.event('x');
    log.enabled = false;
    log.begin(HDR);
    log.event('y');
    expect(ring.toNdjson()).toBe('');
  });

  it('đẩy lô khi đủ batch hoặc flush tay; lỗi transport không làm hỏng game', () => {
    const batches: string[][] = [];
    const log = new SessionLog({ flushMs: 0, batch: 3 });
    log.enabled = true;
    log.addTransport({ append: () => { throw new Error('hỏng'); } });
    log.addTransport({ append: (_s, l) => void batches.push(l) });
    log.begin(HDR);
    log.event('a');
    expect(batches).toHaveLength(0);
    log.event('b');
    expect(batches).toHaveLength(1);
    expect(batches[0]).toHaveLength(3);
    log.event('c');
    log.flush();
    expect(batches).toHaveLength(2);
  });

  it('trần số dòng: dòng thừa bị bỏ và ghi log.dropped', () => {
    const { log, ring } = mk({ maxLines: 10 });
    log.begin(HDR);
    for (let i = 0; i < 100; i++) log.event('e', { i });
    log.end('t');
    const ks = ring.toNdjson().trim().split('\n').map((l) => JSON.parse(l).k);
    expect(ks.length).toBeLessThanOrEqual(12);
    expect(ks).toContain('log.dropped');
  });

  it('begin lần hai đóng phiên cũ (reason switch)', () => {
    const { log, ring } = mk();
    const a = log.begin(HDR, 'a.ndjson');
    log.begin(HDR, 'b.ndjson');
    log.flush();
    expect([a, ...ring.names()]).toEqual(['a.ndjson', 'a.ndjson', 'b.ndjson']);
    expect(ring.toNdjson()).toContain('"reason":"switch"');
  });

  it('slug bỏ dấu tiếng Việt', () => {
    expect(slug('Đặng Thị Mơ')).toBe('Dang-Thi-Mo');
    expect(slug('???')).toBe('x');
  });
});

describe('LogRing (vòng đệm có trần)', () => {
  const big = 'x'.repeat(1000);
  it('không vượt maxBytes: bỏ phiên cũ nhất trước', () => {
    const r = new LogRing(5000, 99);
    for (let s = 0; s < 6; s++) r.append(`s${s}`, Array.from({ length: 2 }, () => big));
    expect(r.bytes).toBeLessThanOrEqual(5000);
    expect(r.names()).not.toContain('s0');
    expect(r.names()).toContain('s5');
  });

  it('giới hạn số phiên', () => {
    const r = new LogRing(1e9, 3);
    for (let s = 0; s < 7; s++) r.append(`s${s}`, ['a']);
    expect(r.names()).toEqual(['s4', 's5', 's6']);
  });

  it('một phiên quá lớn: cắt dòng cũ, giữ dòng hdr và đánh dấu log.trimmed', () => {
    const r = new LogRing(4000, 8);
    r.append('only', [JSON.stringify({ k: 'hdr' })]);
    for (let i = 0; i < 40; i++) r.append('only', [JSON.stringify({ k: 'e', i, pad: big.slice(0, 300) })]);
    expect(r.bytes).toBeLessThanOrEqual(4000);
    const lines = r.toNdjson().trim().split('\n');
    expect(JSON.parse(lines[0]!).k).toBe('hdr');
    expect(lines.some((l) => JSON.parse(l).k === 'log.trimmed')).toBe(true);
    expect(JSON.parse(lines[lines.length - 1]!).i).toBe(39);
  });

  it('clear', () => {
    const r = new LogRing();
    r.append('a', ['x']);
    r.clear();
    expect(r.toNdjson()).toBe('');
    expect(r.bytes).toBe(0);
  });
});
