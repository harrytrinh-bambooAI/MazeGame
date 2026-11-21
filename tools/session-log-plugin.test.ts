import { EventEmitter } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sessionLogPlugin } from '../vite.config';

function post(handler: (req: unknown, res: unknown) => void, body: unknown, method = 'POST') {
  const req = Object.assign(new EventEmitter(), { method, destroy() {} });
  const res = { statusCode: 0, body: '', end(b?: string) { this.body = b ?? ''; } };
  handler(req, res);
  req.emit('data', Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)));
  req.emit('end');
  return res;
}

describe('Vite middleware nhận nhật ký (dev)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mca-log-'));
  let handler!: (req: unknown, res: unknown) => void;
  const plugin = sessionLogPlugin(dir) as unknown as { configureServer(s: unknown): void };
  plugin.configureServer({ middlewares: { use: (_p: string, h: typeof handler) => (handler = h) } });

  it('nối các lô vào đúng file .ndjson', () => {
    expect(post(handler, { file: 'session-1.ndjson', lines: ['{"a":1}', '{"b":2}'] }).statusCode).toBe(204);
    post(handler, { file: 'session-1.ndjson', lines: ['{"c":3}'] });
    expect(readFileSync(join(dir, 'session-1.ndjson'), 'utf8')).toBe('{"a":1}\n{"b":2}\n{"c":3}\n');
  });

  it('từ chối tên file lạ (path traversal), JSON hỏng, sai method', () => {
    for (const file of ['../x.ndjson', 'a/b.ndjson', 'x.txt', '', '.ndjson/../../etc']) expect(post(handler, { file, lines: ['x'] }).statusCode).toBe(400);
    expect(post(handler, '{không phải json').statusCode).toBe(400);
    expect(post(handler, {}, 'GET').statusCode).toBe(405);
    expect(readdirSync(dir)).toEqual(['session-1.ndjson']);
    expect(existsSync(join(dir, '..', 'x.ndjson'))).toBe(false);
  });
});
