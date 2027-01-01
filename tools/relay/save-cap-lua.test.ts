// K-260101-15: chạy đúng mã Lua của redisStore trên một redis-server RIÊNG (cổng ngẫu nhiên, không lưu đĩa). Máy không có redis-server thì bỏ qua.
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { connect, createServer, type AddressInfo, type Socket } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { redisStore } from './accounts-store.mjs';

const has = spawnSync('redis-server', ['--version']).status === 0;
if (!has) console.warn('[K-260101-15] bỏ qua bài Lua: máy không có redis-server');

const freePort = () =>
  new Promise<number>((ok, fail) => {
    const s = createServer();
    s.on('error', fail);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as AddressInfo;
      s.close(() => ok(port));
    });
  });

/** Một câu trả lời RESP2 ở đầu `b` → [giá trị, số byte đã dùng]; chưa đủ dữ liệu → null. */
function parse(b: Buffer, at = 0): [unknown, number] | null {
  const end = b.indexOf('\r\n', at);
  if (end < 0) return null;
  const head = b.toString('utf8', at + 1, end);
  const next = end + 2;
  switch (String.fromCharCode(b[at]!)) {
    case '+': return [head, next];
    case '-': return [new Error(head), next];
    case ':': return [Number(head), next];
    case '$': {
      const n = Number(head);
      if (n < 0) return [null, next];
      return b.length < next + n + 2 ? null : [b.toString('utf8', next, next + n), next + n + 2];
    }
    default: {
      const out: unknown[] = [];
      let i = next;
      for (let k = 0; k < Number(head); k++) {
        const r = parse(b, i);
        if (!r) return null;
        out.push(r[0]);
        i = r[1];
      }
      return [out, i];
    }
  }
}

describe.skipIf(!has)('redisStore · mã Lua chạy trên Redis thật', () => {
  let proc: ChildProcess;
  let sock: Socket;
  let buf = Buffer.alloc(0);
  const waiting: ((v: unknown) => void)[] = [];
  const cmd = (args: unknown[]) =>
    new Promise<unknown>((ok) => {
      waiting.push(ok);
      sock.write(`*${args.length}\r\n` + args.map((a) => `$${Buffer.byteLength(String(a))}\r\n${a}\r\n`).join(''));
    });
  /** Giả REST của Upstash: /pipeline → từng lệnh vào Redis thật. */
  const fetch = (async (_url: string, init: { body: string }) => {
    const out: { result?: unknown; error?: string }[] = [];
    for (const c of JSON.parse(init.body) as unknown[][]) {
      const r = await cmd(c);
      out.push(r instanceof Error ? { error: r.message } : { result: r });
    }
    return { ok: true, json: async () => out };
  }) as unknown as typeof globalThis.fetch;
  const store = () => redisStore({ url: 'http://x', token: 't', fetch });

  beforeAll(async () => {
    const port = await freePort();
    expect(port).not.toBe(6379);
    proc = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no'], { stdio: 'ignore' });
    for (let i = 0; i < 200; i++) {
      const s = await new Promise<Socket | null>((ok) => {
        const c = connect(port, '127.0.0.1', () => ok(c));
        c.on('error', () => ok(null));
      });
      if (s) {
        sock = s;
        break;
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    sock.on('data', (d: Buffer) => {
      buf = Buffer.concat([buf, d]);
      for (let r = parse(buf); r; r = parse(buf)) {
        buf = buf.subarray(r[1]);
        waiting.shift()!(r[0]);
      }
    });
    // Đúng máy chủ mình vừa mở (không phải Redis có sẵn nào đó trên máy).
    expect(String(await cmd(['INFO', 'server']))).toContain(`process_id:${proc.pid}`);
  }, 30_000);
  afterAll(() => {
    sock?.destroy();
    proc?.kill();
  });
  beforeEach(async () => {
    await cmd(['FLUSHALL']);
  });

  const rec = (p: string, updatedAt = 1) => ({ id: 'A0001', name: 'Bo', tokens: [] as string[], save: { p }, updatedAt });
  /** Kho không ghi `tokens` vào bản (khoá riêng). */
  const kept = ({ tokens: _t, ...r }: ReturnType<typeof rec>) => r;
  const size = (r: ReturnType<typeof rec>) => Buffer.byteLength(JSON.stringify(kept(r)));

  it('tạo: đủ chỗ thì ghi + đếm + token; ID đã có → false; quá trần → full và không để lại gì', async () => {
    const s = store();
    const a = rec('a');
    expect(await s.createAccount('A0001', { ...a, tokens: ['h1'] }, 1000)).toBe(true);
    expect(await s.createAccount('A0001', rec('b'), 1000)).toBe(false);
    expect(await s.createAccount('A0002', rec('x'.repeat(2000)), 1000)).toBe('full');
    expect(await s.getTokens('A0001')).toEqual(['h1']);
    expect(await s.getAccount('A0002')).toBeNull();
    expect(await s.stats()).toEqual({ count: 1, bytes: size(a) });
  });

  it('ghi đè: đúng bản đã đọc thì ghi; bản đã đổi → false; lớn quá trần → full, giữ bản cũ; thu nhỏ vẫn ghi được khi đã quá trần', async () => {
    const s = store();
    await s.createAccount('A0001', rec('a'.repeat(100)), 10_000);
    const first = (await s.getAccount('A0001'))!;
    const second = rec('b'.repeat(200), 2);
    expect(await s.putAccount('A0001', second, 0, first, 10_000)).toBe(true);
    expect(await s.putAccount('A0001', rec('c'), 0, first, 10_000)).toBe(false);
    const now = (await s.getAccount('A0001'))!;
    expect(await s.putAccount('A0001', rec('d'.repeat(5000), 3), 0, now, 1000)).toBe('full');
    expect(await s.getAccount('A0001')).toEqual(kept(second));
    expect((await s.stats()).bytes).toBe(size(second));
    const small = rec('e', 4);
    expect(await s.putAccount('A0001', small, 0, now, 10)).toBe(true);
    expect((await s.stats()).bytes).toBe(size(small));
  });
});
