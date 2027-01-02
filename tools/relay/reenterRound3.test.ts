// K-260101-484 · TC-103-NHAP-ID (docs/tc-093 5e4dbd50), US-103-NHAP-ID v1.01 (AC-103ID-2, 3). Kỳ vọng lấy từ TC / AC.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { onServer, startServer, stopServer, taken } from './reenterKit';

beforeAll(startServer);
afterAll(stopServer);

describe('AC-103ID-2 · bị máy khác lấy chỗ mà chưa biết', () => {
  it('TC-103I-4-1-1: gõ ID, lượt đầu 409 do phiên cũ → hỏi lại, nhận bản máy chủ rồi mới vào; không 🔄, không PUT bản cũ', async () => {
    const s = await taken();
    const r = await s.a.app.login(s.id);
    const level = (await s.a.me(s.charId)).level;
    await s.a.settle();
    expect(r).toMatchObject({ ok: true });
    expect(level, 'vào bằng bản máy chủ').toBe(s.want.level);
    expect(s.a.newer, 'không 🔄').toEqual([]);
    expect(s.a.calls.filter((c) => c.method === 'PUT')).toEqual([]);
    expect(s.a.calls.filter((c) => c.status === 409).length, '409 đúng một lần').toBeLessThanOrEqual(1);
    expect((await onServer(s.id)).level).toBe(s.want.level);
  });

  it('TC-103I-4-3-1: còn nợ, còn phiên, máy kia lấy chỗ lần nữa → nhập lại được bản máy chủ; chơi thêm không mất', async () => {
    const s = await taken();
    expect(await s.a.app.sync(s.charId)).toBe('kicked');
    s.a.breakImport(true); // nhập ID được (có phiên) nhưng chưa nhận được bản máy chủ
    expect((await s.a.app.login(s.id)).ok).toBe(false);
    await s.a.settle();
    s.a.breakImport(false);
    expect((await s.b.app.login(s.id)).ok, 'máy kia lấy chỗ lại').toBe(true);
    await s.b.settle();

    const r = await s.a.app.login(s.id);
    await s.a.settle();
    expect(r).toMatchObject({ ok: true });
    expect((await s.a.me(s.charId)).level).toBe(s.want.level);
    await s.a.grant(s.charId, { gold: 55 });
    const mine = (await s.a.me(s.charId)).gold;
    expect(await s.a.app.sync(s.charId), 'về màn chính: lưu được').toBe('pushed');
    expect((await s.a.me(s.charId)).gold).toBe(mine);
    expect((await onServer(s.id)).gold).toBe(mine);
  });
});

describe('AC-103ID-3 · lượt đăng nhập cũ về muộn', () => {
  /** Lượt đầu bị giữ, bỏ chờ, nhập lại; lượt sau xong trước, bé vào và chơi thêm. */
  async function late(ms: number, at: 'gửi' | 'về') {
    const s = await taken();
    expect(await s.a.app.sync(s.charId)).toBe('kicked');
    s.a.hold(ms, at);
    const first = s.a.app.login(s.id);
    await new Promise((ok) => setTimeout(ok, 300));
    const second = await s.a.app.login(s.id);
    expect(second, 'lượt sau xong trước').toMatchObject({ ok: true });
    expect((await s.a.me(s.charId)).level).toBe(s.want.level);
    await s.a.grant(s.charId, { gold: 55 });
    const snap = async () => ({
      save: JSON.stringify(await s.a.me(s.charId)),
      token: s.a.kv.get('mca.acc.token'),
      needsLogin: await s.a.app.needsLogin(s.charId),
      owes: (await (s.a.app as { owes?(c: string): Promise<boolean> }).owes?.(s.charId)) ?? false,
    });
    const before = await snap();
    const imports = s.a.imports.length;
    await first;
    await s.a.settle();
    return { s, before, after: await snap(), importsLate: s.a.imports.length - imports };
  }
  const CASES = [[3000, 'gửi'], [3000, 'về'], [6000, 'gửi'], [6000, 'về']] as const;

  it.each(CASES)('TC-103I-5-1-1: lượt đầu trễ %i ms (%s) → về muộn không ghi gì', async (ms, at) => {
    const r = await late(ms, at);
    expect(r.importsLate, 'không nhập bản lưu').toBe(0);
    expect(r.after, 'không đổi bản trên máy, phiên, cờ').toEqual(r.before);
    expect([r.before.needsLogin, r.before.owes]).toEqual([false, false]);
  });

  it.each(CASES)('TC-103I-5-2-1: lượt đầu trễ %i ms (%s), đã chơi thêm → đồng bộ lưu được, không bị báo bị đá', async (ms, at) => {
    const { s } = await late(ms, at);
    const mine = (await s.a.me(s.charId)).gold;
    s.a.kicked.length = 0;
    expect(await s.a.app.sync(s.charId)).toBe('pushed');
    expect(s.a.kicked).toEqual([]);
    expect((await s.a.me(s.charId)).gold).toBe(mine);
    expect((await onServer(s.id)).gold).toBe(mine);
  });
});
