// K-260101-448: cổng C04, C10, C17 trên kho TRỐNG (redis-server riêng). Đo số lệnh kho mỗi lượt gọi.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAccountApi } from './accounts.mjs';
import { main as check } from './kv-check.mjs';
import { hasRedis, startRedis } from './kv-local.testkit';

describe.skipIf(!hasRedis)('kho trống · C04, C10, C17', () => {
  let redis: Awaited<ReturnType<typeof startRedis>>;
  let base = '';
  let close = () => {};
  beforeAll(async () => {
    redis = await startRedis();
    const api = createAccountApi({ store: redis.store(), originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
    const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
    await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    close = () => void server.close();
  }, 30_000);
  afterAll(() => {
    close();
    redis?.stop();
  });
  const run = async () => {
    const lines: string[] = [];
    const code = await check(['--base', base], { out: (s) => lines.push(s) });
    console.log(lines.join('\n'));
    return code;
  };

  it('C04 + C10: kịch bản HTTP đạt cả', async () => {
    expect(await run()).toBe(0);
  });

  it('C17: kho từ chối ghi nguyên tử (cấm EVAL) vẫn lưu đúng, không đè bản mới', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await redis.db.cmd('ACL', 'SETUSER', 'default', '-eval', '-evalsha');
    try {
      expect(await run()).toBe(0);
      expect(warn.mock.calls.flat().join(' ')).toContain('từ chối ghi nguyên tử');
    } finally {
      await redis.db.cmd('ACL', 'SETUSER', 'default', '+eval', '+evalsha');
      warn.mockRestore();
    }
  });

  it('kho chỉ cho đọc (bước đóng ghi lúc dời): đọc được, ghi trả 503, dữ liệu không đổi', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const call = (path: string, init?: RequestInit) => fetch(`${base}${path}`, init);
    const made = (await (await call('/api/accounts', { method: 'POST', body: JSON.stringify({ name: 'Ro', save: { saveVersion: 6, n: 1 }, updatedAt: 5 }) })).json()) as { id: string; token: string };
    const auth = { Authorization: `Bearer ${made.token}` };
    const before = await redis.db.cmd('GET', `mcas_acc:${made.id}`);
    await redis.db.cmd('ACL', 'SETUSER', 'default', '-@write');
    try {
      expect((await call(`/api/accounts/${made.id}`, { headers: auth })).status).toBe(200);
      expect((await call(`/api/accounts/${made.id}?rev=1`, { headers: auth })).status).toBe(200);
      const put = await call(`/api/accounts/${made.id}`, { method: 'PUT', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ save: { saveVersion: 6, n: 2 }, updatedAt: 9 }) });
      expect(put.status).toBe(503);
      expect((await call(`/api/accounts/${made.id}?login=1`)).status).toBe(503);
    } finally {
      await redis.db.cmd('ACL', 'SETUSER', 'default', '+@write');
      warn.mockRestore();
    }
    expect(await redis.db.cmd('GET', `mcas_acc:${made.id}`)).toBe(before);
  });

  it('số lệnh kho mỗi lượt gọi (làm số liệu ước tiền)', async () => {
    const made = (await (await fetch(`${base}/api/accounts`, { method: 'POST', body: JSON.stringify({ name: 'Dem', save: { saveVersion: 6 }, updatedAt: 5 }) })).json()) as { id: string; token: string };
    const auth = { Authorization: `Bearer ${made.token}`, 'Content-Type': 'application/json' };
    const count = async (path: string, init?: RequestInit) => {
      await redis.db.cmd('CONFIG', 'RESETSTAT');
      expect((await fetch(`${base}${path}`, init)).ok).toBe(true);
      const info = (await redis.db.cmd('INFO', 'commandstats')) as string;
      return Object.fromEntries([...info.matchAll(/cmdstat_([a-z|]+):calls=(\d+)/g)].filter((m) => !/^(config|info)/.test(m[1]!)).map((m) => [m[1], Number(m[2])]));
    };
    const rev = await count(`/api/accounts/${made.id}?rev=1`, { headers: auth });
    const full = await count(`/api/accounts/${made.id}`, { headers: auth });
    const put = await count(`/api/accounts/${made.id}`, { method: 'PUT', headers: auth, body: JSON.stringify({ save: { saveVersion: 6, n: 2 }, updatedAt: 9 }) });
    const login = await count(`/api/accounts/${made.id}?login=1`);
    console.log('LỆNH', JSON.stringify({ rev, full, put, login }));
    const total = (c: Record<string, number>) => Object.values(c).reduce((a, b) => a + b, 0);
    expect(total(rev)).toBeLessThanOrEqual(6);
    expect(total(put)).toBeLessThanOrEqual(12);
  });
});
