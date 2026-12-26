import { describe, expect, it } from 'vitest';
import { ID_KEY, LocalAccountStore, idFlowOn, idLetter, isUserId, makeUserId, normalizeId, speakId } from './accountId';
import { LOCK_MS, MAX_FAILS } from './accountPin';

const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};

describe('User ID', () => {
  it('chữ đầu bỏ dấu viết hoa + 4 số', () => {
    expect(idLetter('Kem')).toBe('K');
    expect(idLetter('  đạt')).toBe('D');
    expect(idLetter('Ánh')).toBe('A');
    expect(idLetter('123')).toBe('X');
    const id = makeUserId('Sữa', () => false, () => 0.5);
    expect(id).toBe('S5500');
    expect(isUserId(id)).toBe(true);
    expect(isUserId('K482')).toBe(false);
    expect(normalizeId(' k 4821 ')).toBe('K4821');
    expect(speakId('K4821')).toBe('ID của bạn là K, 4, 8, 2, 1');
  });
  it('duy nhất: trùng thì bốc số khác; gần đầy vẫn tìm ra', () => {
    const seq = [0, 0, 0.9];
    let i = 0;
    expect(makeUserId('Kem', (x) => x === 'K1000', () => seq[i++] ?? 0.9)).toBe('K9100');
    const all = new Set(Array.from({ length: 9000 }, (_, n) => `K${1000 + n}`));
    all.delete('K4242');
    expect(makeUserId('Kem', (x) => all.has(x), () => 0)).toBe('K4242');
  });
});

describe('LocalAccountStore', () => {
  it('cấp ID một lần, giữ nguyên; hai bé cùng chữ đầu có ID khác nhau', async () => {
    const s = new LocalAccountStore(mem(), () => 0, () => 0.1);
    const a = await s.ensure('c1', 'Kem');
    expect(await s.ensure('c1', 'Kem')).toBe(a);
    const b = await s.ensure('c2', 'Kiên');
    expect(b).not.toBe(a);
    expect(a[0]).toBe('K');
    expect(await s.idOf('c2')).toBe(b);
  });
  it('save cũ (chưa có ID): được cấp ID, chưa "đã xem" cho tới khi hiện cho bé', async () => {
    const s = new LocalAccountStore(mem());
    expect(await s.idOf('legacy')).toBeNull();
    await s.ensure('legacy', 'Sữa');
    expect(await s.wasShown('legacy')).toBe(false);
    await s.markShown('legacy');
    expect(await s.wasShown('legacy')).toBe(true);
  });
  it('đăng nhập bằng ID: đúng vào, gõ thường/khoảng trắng vẫn nhận, sai báo trung tính', async () => {
    const s = new LocalAccountStore(mem());
    const id = await s.ensure('c1', 'Kem');
    expect(await s.login(` ${id.toLowerCase()} `)).toEqual({ ok: true, charId: 'c1' });
    expect(await s.login('Z0000')).toEqual({ ok: false, lockLeftMs: 0, triesLeft: MAX_FAILS - 1 });
  });
  it('sai nhiều lần bị chặn 60 s (còn sau khi tải lại), ID đúng lúc đang chặn cũng chưa vào', async () => {
    const kv = mem();
    let t = 0;
    const mk = () => new LocalAccountStore(kv, () => t);
    const id = await mk().ensure('c1', 'Kem');
    for (let i = 0; i < MAX_FAILS - 1; i++) await mk().login('Z0000');
    expect(await mk().login('Z0000')).toMatchObject({ ok: false, lockLeftMs: LOCK_MS });
    expect((await mk().login(id)).ok).toBe(false);
    t += LOCK_MS + 1;
    expect(await mk().login(id)).toEqual({ ok: true, charId: 'c1' });
  });
  it('xoá người chơi gỡ ID; dữ liệu hỏng không làm sập', async () => {
    const kv = mem();
    const s = new LocalAccountStore(kv);
    await s.ensure('c1', 'Kem');
    await s.clear('c1');
    expect(await s.idOf('c1')).toBeNull();
    kv.set(ID_KEY, '{hỏng');
    expect(await s.idOf('c1')).toBeNull();
  });
  it('idFlowOn: e2e bỏ qua trừ khi ?id', () => {
    expect(idFlowOn('', true)).toBe(false);
    expect(idFlowOn('?id', true)).toBe(true);
    expect(idFlowOn('', false)).toBe(true);
  });
});
