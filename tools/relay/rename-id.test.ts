// Test đổi ID tài khoản (K-251227-216) trên Upstash giả qua fetch: chuyển đúng, giữ save + token, từ chối trùng / sai chữ / sai định dạng, chạy thử không ghi.
import { describe, expect, it } from 'vitest';
import { redisPipeline } from './accounts-store.mjs';
import { listAccounts, main, renameId } from './rename-id.mjs';

function fakeUpstash() {
  const kv = new Map<string, string>();
  const lists = new Map<string, string[]>();
  const writes: string[] = [];
  let hook: ((op: string) => void) | null = null;
  const run = (c: (string | number)[]): unknown => {
    const op = String(c[0]).toUpperCase();
    const k = String(c[1]);
    hook?.(op);
    if (['SET', 'RPUSH', 'DEL'].includes(op)) writes.push(op);
    switch (op) {
      case 'GET': return kv.get(k) ?? null;
      case 'SET': {
        const up = c.map((x) => String(x).toUpperCase());
        if (up.includes('NX') && kv.has(k)) return null;
        kv.set(k, String(c[2]));
        return 'OK';
      }
      case 'EXISTS': return kv.has(k) || lists.has(k) ? 1 : 0;
      case 'RPUSH': { const l = lists.get(k) ?? []; l.push(...c.slice(2).map(String)); lists.set(k, l); return l.length; }
      case 'LRANGE': return [...(lists.get(k) ?? [])];
      case 'DEL': { let n = 0; for (const x of c.slice(1).map(String)) { if (kv.delete(x) || lists.delete(x)) n++; } return n; }
      case 'SCAN': {
        const re = new RegExp('^' + String(c[3]).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
        return ['0', [...kv.keys(), ...lists.keys()].filter((x) => re.test(x))];
      }
      default: throw new Error('lệnh lạ ' + op);
    }
  };
  const fetch = (async (_url: string, init: any) => {
    await Promise.resolve();
    const out = (JSON.parse(init.body) as any[]).map((c) => ({ result: run(c) }));
    return { ok: true, json: async () => out };
  }) as unknown as typeof globalThis.fetch;
  const cmd = redisPipeline({ url: 'https://x.upstash.io', token: 'SECRET', fetch });
  const seed = (id: string, name: string, level: number, toks: string[] = []) => {
    kv.set(`mcas_acc:${id}`, JSON.stringify({ id, name, save: { character: { id: `c-${id}`, name, level }, items: [1, 2] }, updatedAt: 42 }));
    if (toks.length) lists.set(`mcas_tok:${id}`, toks);
  };
  return { kv, lists, writes, cmd, fetch, seed, onOp: (f: (op: string) => void) => { hook = f; } };
}

describe('rename-id', () => {
  it('--list: chỉ tài khoản đúng chữ, sắp cấp giảm dần, bỏ khoá khác tiền tố', async () => {
    const f = fakeUpstash();
    f.seed('B1111', 'Bơ', 12); f.seed('B2222', 'Bơ', 31); f.seed('S3333', 'Sữa', 50);
    f.kv.set('other_acc:B9999', 'x'); f.kv.set('mcas_n', '3');
    expect(await listAccounts(f.cmd, 'B')).toEqual([{ id: 'B2222', name: 'Bơ', level: 31 }, { id: 'B1111', name: 'Bơ', level: 12 }]);
  });

  it('chạy thử: không ghi gì', async () => {
    const f = fakeUpstash();
    f.seed('K1234', 'Kem', 20, ['h1']);
    const r = await renameId(f.cmd, 'K1234', 'K2021');
    expect(r).toMatchObject({ applied: false, name: 'Kem', level: 20, tokens: 1 });
    expect(f.writes).toEqual([]);
    expect(f.kv.has('mcas_acc:K2021')).toBe(false);
  });

  it('--apply: chuyển bản ghi + save + token sang ID mới, xoá khoá cũ', async () => {
    const f = fakeUpstash();
    f.seed('B1111', 'Bơ', 31, ['h1', 'h2']);
    const before = JSON.parse(f.kv.get('mcas_acc:B1111')!);
    const r = await renameId(f.cmd, 'B1111', 'B2018', { apply: true });
    expect(r.applied).toBe(true);
    const after = JSON.parse(f.kv.get('mcas_acc:B2018')!);
    expect(after).toEqual({ ...before, id: 'B2018' });
    expect(after.save).toEqual(before.save);
    expect(f.lists.get('mcas_tok:B2018')).toEqual(['h1', 'h2']);
    expect(f.kv.has('mcas_acc:B1111')).toBe(false);
    expect(f.lists.has('mcas_tok:B1111')).toBe(false);
  });

  it('từ chối: ID mới đã có, khác chữ đầu, sai định dạng, ID cũ không có — không ghi gì', async () => {
    const f = fakeUpstash();
    f.seed('S1000', 'Sữa', 9); f.seed('S2019', 'Sóc', 3);
    await expect(renameId(f.cmd, 'S1000', 'S2019', { apply: true })).rejects.toThrow(/đã có/);
    await expect(renameId(f.cmd, 'S1000', 'K2019', { apply: true })).rejects.toThrow(/chữ đầu/);
    await expect(renameId(f.cmd, 'S1000', 'S20190', { apply: true })).rejects.toThrow(/định dạng/);
    await expect(renameId(f.cmd, 'S1000', 's2020', { apply: true })).rejects.toThrow(/định dạng/);
    await expect(renameId(f.cmd, 'S7777', 'S2020', { apply: true })).rejects.toThrow(/Không có/);
    expect(f.writes).toEqual([]);
    expect(JSON.parse(f.kv.get('mcas_acc:S2019')!).name).toBe('Sóc');
  });

  it('ID cũ bị lưu giữa chừng (bé đang chơi): hoàn tác ID mới, giữ ID cũ', async () => {
    const f = fakeUpstash();
    f.seed('K1234', 'Kem', 20, ['h1']);
    let n = 0;
    f.onOp((op) => { if (op === 'RPUSH' && n++ === 0) f.kv.set('mcas_acc:K1234', JSON.stringify({ id: 'K1234', name: 'Kem', save: { character: { level: 21 } }, updatedAt: 43 })); });
    await expect(renameId(f.cmd, 'K1234', 'K2021', { apply: true })).rejects.toThrow(/hoàn tác/);
    expect(f.kv.has('mcas_acc:K2021')).toBe(false);
    expect(f.lists.has('mcas_tok:K2021')).toBe(false);
    expect(JSON.parse(f.kv.get('mcas_acc:K1234')!).save.character.level).toBe(21);
  });

  it('CLI: thiếu env → mã 2; không in URL/token ra đâu cả', async () => {
    const f = fakeUpstash();
    f.seed('B1111', 'Bơ', 31);
    const lines: string[] = [];
    const log = (s: string) => lines.push(s);
    expect(await main(['--list', 'B'], { env: {}, out: log, err: log })).toBe(2);
    const env = { KV_REST_API_URL: 'https://secret-host.upstash.io', KV_REST_API_TOKEN: 'TOPSECRET' };
    expect(await main(['--list', 'b'], { env, fetch: f.fetch, out: log, err: log })).toBe(0);
    expect(await main(['--from', 'B1111', '--to', 'B2018'], { env, fetch: f.fetch, out: log, err: log })).toBe(0);
    expect(f.kv.has('mcas_acc:B1111')).toBe(true);
    expect(await main(['--from', 'B1111', '--to', 'S2018', '--apply'], { env, fetch: f.fetch, out: log, err: log })).toBe(1);
    expect(lines.join('\n')).toContain('B1111 · Bơ · cấp 31');
    expect(lines.join('\n')).not.toMatch(/secret-host|TOPSECRET/);
  });
});
