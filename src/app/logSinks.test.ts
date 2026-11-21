import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { DevPostTransport, IdbLogStore } from './logSinks';
import { createLogRuntime, deviceInfo } from './sessionLogger';
import { trimData } from './App';

const row = (i: number, pad = 0) => JSON.stringify({ k: 'e', i, p: 'x'.repeat(pad) });

describe('IdbLogStore', () => {
  it('ghi theo lô, xuất đúng thứ tự, đọc lại được sau khi mở lại', async () => {
    const f = new IDBFactory();
    const a = new IdbLogStore(f);
    await a.append('s1', [row(1), row(2)]);
    await a.append('s1', [row(3)]);
    const b = new IdbLogStore(f);
    const lines = (await b.exportText()).trim().split('\n').map((l) => JSON.parse(l).i);
    expect(lines).toEqual([1, 2, 3]);
    expect(await b.stats()).toMatchObject({ sessions: 1 });
  });

  it('trần dung lượng: bỏ phiên cũ, không bỏ phiên đang ghi', async () => {
    const s = new IdbLogStore(new IDBFactory(), 3000, 99);
    for (let i = 0; i < 8; i++) await s.append(`s${i}`, [row(i, 600), row(i, 600)]);
    const st = await s.stats();
    expect(st.bytes).toBeLessThanOrEqual(3000 + 1300);
    const txt = await s.exportText();
    expect(txt).toContain('"i":7');
    expect(txt).not.toContain('"i":0,');
  });

  it('trần số phiên + clear', async () => {
    const s = new IdbLogStore(new IDBFactory(), 1e9, 2);
    for (let i = 0; i < 5; i++) await s.append(`s${i}`, [row(i)]);
    expect((await s.stats()).sessions).toBe(2);
    await s.clear();
    expect(await s.exportText()).toBe('');
  });
});

describe('DevPostTransport', () => {
  it('POST {file, lines}; ngừng sau 3 lỗi liên tiếp', async () => {
    const calls: { url: string; body: { file: string; lines: string[] } }[] = [];
    let ok = false;
    const t = new DevPostTransport('/__mca_log', (async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) });
      return { ok } as Response;
    }) as unknown as typeof fetch);
    await t.append('f.ndjson', ['a']);
    expect(calls[0]).toMatchObject({ url: '/__mca_log', body: { file: 'f.ndjson', lines: ['a'] } });
    await t.append('f.ndjson', ['b']);
    await t.append('f.ndjson', ['c']);
    await t.append('f.ndjson', ['d']);
    expect(calls).toHaveLength(3);
  });
});

describe('LogRuntime', () => {
  it('PROD mặc định tắt, bật theo cài đặt; dev luôn bật; xuất + xóa', async () => {
    const prod = createLogRuntime({ dev: false });
    prod.apply(false);
    expect(prod.log.enabled).toBe(false);
    prod.apply(true);
    expect(prod.log.enabled).toBe(true);
    expect(prod.log.profile).toBe('low');
    prod.log.begin({ app: 'a', ver: '1', mode: 'prod', profile: 'low' }, 'p.ndjson');
    prod.log.event('x');
    prod.log.flush();
    expect(await prod.exportText()).toContain('"k":"x"');
    prod.apply(false);
    expect(prod.log.session).toBeNull();
    await prod.clear();
    expect(await prod.exportText()).toBe('');
    const dev = createLogRuntime({ dev: true });
    dev.apply(false);
    expect(dev.log.enabled).toBe(true);
    expect(dev.log.profile).toBe('full');
  });

  it('deviceInfo không ném lỗi trong node; trimData rút gọn dữ liệu lớn', () => {
    expect(typeof deviceInfo()).toBe('object');
    const t = trimData({ s: 'x'.repeat(500), a: Array.from({ length: 50 }, (_, i) => i), u: undefined });
    expect(t.s.length).toBeLessThan(200);
    expect(t.a).toHaveLength(12);
    expect('u' in t).toBe(false);
  });
});
