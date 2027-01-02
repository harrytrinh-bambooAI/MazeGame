// redis-server RIÊNG cho bài (cổng ngẫu nhiên, không lưu đĩa, tắt sau bài) + giả REST /pipeline của Upstash.
import { spawn, spawnSync } from 'node:child_process';
import { createServer, type AddressInfo } from 'node:net';
import { redisStore } from './accounts-store.mjs';
import { connectLocal, type LocalDb } from './kv-move.mjs';

export const hasRedis = spawnSync('redis-server', ['--version']).status === 0;

const freePort = () =>
  new Promise<number>((ok, fail) => {
    const s = createServer();
    s.on('error', fail);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as AddressInfo;
      s.close(() => ok(port));
    });
  });

export async function startRedis() {
  let port = await freePort();
  while (port === 6379) port = await freePort();
  const proc = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no'], { stdio: 'ignore' });
  let db: LocalDb | undefined;
  for (let i = 0; !db && i < 200; i++) db = await connectLocal(port).catch(() => new Promise<undefined>((r) => setTimeout(r, 50)));
  if (!db) throw new Error('redis-server không lên');
  const fetch = (async (_url: string, init: { body: string }) => {
    const out: { result?: unknown; error?: string }[] = [];
    for (const c of JSON.parse(init.body) as unknown[][]) {
      const r = await db.raw(c);
      out.push(r instanceof Error ? { error: r.message } : { result: r });
    }
    return { ok: true, json: async () => out };
  }) as unknown as typeof globalThis.fetch;
  return {
    port,
    db,
    store: () => redisStore({ url: 'http://x', token: 't', fetch }),
    stop: () => {
      db.close();
      proc.kill();
    },
  };
}
