// K-260101-448: công cụ dời khoá `mcas_` giữa hai redis-server riêng.
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { hasRedis, startRedis } from './kv-local.testkit';
import { applyLate, connectLocal, copyAll, main, verify } from './kv-move.mjs';

describe.skipIf(!hasRedis)('kv-move', () => {
  let a: Awaited<ReturnType<typeof startRedis>>;
  let b: Awaited<ReturnType<typeof startRedis>>;
  beforeAll(async () => {
    [a, b] = [await startRedis(), await startRedis()];
  }, 30_000);
  afterAll(() => {
    a?.stop();
    b?.stop();
  });
  const rec = (id: string, updatedAt: number, saveVersion = 6, pad = '') => JSON.stringify({ id, name: 'Bơ', save: { saveVersion, pad }, updatedAt });
  beforeEach(async () => {
    await a.db.cmd('FLUSHALL');
    await b.db.cmd('FLUSHALL');
    for (let i = 0; i < 40; i++) {
      await a.db.cmd('SET', `mcas_acc:B${1000 + i}`, rec(`B${1000 + i}`, 10, 6, i === 0 ? 'x'.repeat(900_000) : 'bé ✨'));
      await a.db.cmd('RPUSH', `mcas_tok:B${1000 + i}`, `h${i}`);
    }
    await a.db.cmd('SET', 'mcas_n', 40);
    await a.db.cmd('SET', 'mcas_b', 5000);
    await a.db.cmd('SET', 'mcas_gl:abc', 1, 'PX', 300_000);
    await a.db.cmd('SET', 'mcas_rh', 3, 'PX', 3_600_000);
    await a.db.cmd('SET', 'khac_sos', 'của SOS GM2'); // không phải tiền tố của game
  });

  it('chép đủ khoá, giữ hạn sống, đối chiếu đạt; khoá tiền tố khác không đụng; chạy lại không chép gì', async () => {
    const r = await copyAll(a.db, b.db);
    expect(r.copied).toBe(84);
    expect(await verify(a.db, b.db)).toMatchObject({ ok: true, source: 84, target: 84, compared: 84, permanent: 82, missing: [], diff: [], extra: [] });
    expect(await b.db.cmd('PTTL', 'mcas_rh')).toBeGreaterThan(3_500_000);
    expect(await b.db.cmd('PTTL', 'mcas_acc:B1000')).toBe(-1);
    expect(await b.db.cmd('EXISTS', 'khac_sos')).toBe(0);
    expect((await copyAll(a.db, b.db)).copied).toBe(0);
    expect(await a.db.cmd('DBSIZE')).toBe(85); // kho cũ không mất gì
  });

  it('đối chiếu bắt được thiếu và lệch', async () => {
    await copyAll(a.db, b.db);
    await b.db.cmd('SET', 'mcas_acc:B1001', rec('B1001', 11));
    await b.db.cmd('DEL', 'mcas_tok:B1002');
    await b.db.cmd('PERSIST', 'mcas_rh');
    expect(await verify(a.db, b.db)).toMatchObject({ ok: false, missing: ['mcas_tok:B1002'], diff: ['mcas_acc:B1001', 'mcas_rh'] });
  });

  it('ghi muộn vào kho cũ: bản mới hơn được chép, bản lùi định dạng bỏ qua, hai bên cùng đổi thì không đè', async () => {
    const { manifest } = await copyAll(a.db, b.db);
    await a.db.cmd('SET', 'mcas_acc:B1001', rec('B1001', 20)); // ghi muộn
    await a.db.cmd('SET', 'mcas_acc:B1002', rec('B1002', 20, 5)); // máy cũ: saveVersion thấp
    await a.db.cmd('SET', 'mcas_acc:B1003', rec('B1003', 20));
    await b.db.cmd('SET', 'mcas_acc:B1003', rec('B1003', 30)); // kho mới cũng đã đổi
    await a.db.cmd('RPUSH', 'mcas_tok:B1004', 'moi'); // đăng nhập muộn
    await a.db.cmd('LTRIM', 'mcas_tok:B1004', -1, -1);
    await a.db.cmd('SET', 'mcas_acc:S2000', rec('S2000', 20)); // bé tạo muộn
    const r = await applyLate(a.db, b.db, manifest);
    expect(r).toEqual({ applied: ['mcas_acc:B1001', 'mcas_acc:S2000', 'mcas_tok:B1004'], conflicts: ['mcas_acc:B1003'], skipped: ['mcas_acc:B1002'] });
    expect(JSON.parse(await b.db.cmd('GET', 'mcas_acc:B1001')).updatedAt).toBe(20);
    expect(JSON.parse(await b.db.cmd('GET', 'mcas_acc:B1003')).updatedAt).toBe(30);
    expect(await b.db.cmd('LRANGE', 'mcas_tok:B1004', 0, -1)).toEqual(['moi']);
    expect(await b.db.cmd('GET', 'mcas_n')).toBe('41');
  });

  it('bước lùi (chép ngược): kho cũ nhận bản mới, giữ lại giá trị bị đè, không xoá khoá', async () => {
    await copyAll(a.db, b.db);
    await b.db.cmd('SET', 'mcas_acc:B1001', rec('B1001', 50));
    const back = await copyAll(b.db, a.db);
    expect(back.copied).toBe(1);
    expect(Object.keys(back.overwritten)).toEqual(['mcas_acc:B1001']);
    expect(await verify(b.db, a.db)).toMatchObject({ ok: true, extra: [] });
    expect(await a.db.cmd('DBSIZE')).toBe(85);
  });

  it('dòng lệnh: chép, ghi tệp băm chỉ chủ đọc được, đối chiếu; cổng 6379 bị từ chối', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'kvmove-'));
    const file = join(dir, 'm.json');
    const lines: string[] = [];
    const args = ['--from', String(a.port), '--to', String(b.port), '--manifest', file];
    expect(await main(args, { out: (s) => lines.push(s) })).toBe(0);
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(await main([...args, '--verify'], { out: (s) => lines.push(s) })).toBe(0);
    expect(await main([...args, '--late'], { out: (s) => lines.push(s) })).toBe(0);
    console.log(lines.join('\n'));
    rmSync(dir, { recursive: true, force: true });
    await expect(connectLocal(6379)).rejects.toThrow('không được phép');
  });
});
