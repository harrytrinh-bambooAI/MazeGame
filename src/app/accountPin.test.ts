import { describe, expect, it } from 'vitest';
import { LOCK_MS, LocalPinVault, MAX_FAILS, PIN_KEY, findNameTaken, hashPin, loosenName, pinRequired, sha256 } from './accountPin';

const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v), m };
};

describe('băm PIN', () => {
  it('sha256 đúng vector chuẩn', () => {
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  });
  it('có muối: cùng PIN muối khác → băm khác; kho không chứa PIN', async () => {
    expect(hashPin('1234', 'a')).not.toBe(hashPin('1234', 'b'));
    expect(hashPin('1234', 'a')).toBe(hashPin('1234', 'a'));
    const kv = mem();
    await new LocalPinVault(kv).set('c1', '4821');
    expect(kv.get(PIN_KEY)).not.toContain('4821');
  });
  it('từ chối PIN không đủ 4 số', async () => {
    await expect(new LocalPinVault(mem()).set('c1', '12a4')).rejects.toThrow();
  });
});

describe('tên trùng chuẩn hoá', () => {
  it('bỏ dấu, hoa/thường, khoảng trắng thừa', () => {
    expect(loosenName('  Bảo   ANH ')).toBe('bao anh');
    expect(loosenName('Đạt')).toBe('dat');
    const list = [{ id: '1', name: 'Sữa' }];
    expect(findNameTaken(' SUA ', list)?.id).toBe('1');
    expect(findNameTaken('Kem', list)).toBeUndefined();
    expect(findNameTaken('   ', list)).toBeUndefined();
  });
});

describe('khoá sai PIN', () => {
  it('đúng PIN vào được; sai 5 lần khoá 60 s, hết giờ mở lại', async () => {
    let t = 1_000;
    const v = new LocalPinVault(mem(), () => t, () => 'salt');
    await v.set('c1', '1234');
    expect(await v.verify('c1', '1234')).toEqual({ ok: true });
    for (let i = 1; i < MAX_FAILS; i++) {
      const r = await v.verify('c1', '0000');
      expect(r).toMatchObject({ ok: false, lockLeftMs: 0, triesLeft: MAX_FAILS - i });
    }
    expect(await v.verify('c1', '0000')).toMatchObject({ ok: false, lockLeftMs: LOCK_MS });
    expect(await v.verify('c1', '1234')).toMatchObject({ ok: false }); // đang khoá: PIN đúng cũng không vào
    t += 30_000;
    expect((await v.lockLeftMs('c1'))).toBe(30_000);
    t += 30_001;
    expect(await v.verify('c1', '1234')).toEqual({ ok: true });
  });
  it('đúng PIN thì đếm lỗi về 0; khoá còn sau khi tải lại', async () => {
    const kv = mem();
    let t = 0;
    const mk = () => new LocalPinVault(kv, () => t, () => 's');
    await mk().set('c1', '1111');
    for (let i = 0; i < 4; i++) await mk().verify('c1', '2222');
    await mk().verify('c1', '1111');
    for (let i = 0; i < 4; i++) expect((await mk().verify('c1', '2222')).ok).toBe(false);
    expect(await mk().lockLeftMs('c1')).toBe(0);
    await mk().verify('c1', '2222');
    expect(await mk().lockLeftMs('c1')).toBe(LOCK_MS);
  });
  it('đặt lại PIN (phụ huynh) xoá khoá; clear xoá hồ sơ', async () => {
    const v = new LocalPinVault(mem(), () => 0, () => 's');
    await v.set('c1', '1111');
    for (let i = 0; i < 5; i++) await v.verify('c1', '9999');
    await v.set('c1', '5555');
    expect(await v.lockLeftMs('c1')).toBe(0);
    expect(await v.verify('c1', '5555')).toEqual({ ok: true });
    await v.clear('c1');
    expect(await v.has('c1')).toBe(false);
  });
});

describe('save cũ không có PIN', () => {
  it('chưa có hồ sơ PIN → has=false (bé đặt PIN lần đầu), dữ liệu nhân vật không đụng tới', async () => {
    const v = new LocalPinVault(mem());
    expect(await v.has('legacy')).toBe(false);
    await v.set('legacy', '1357');
    expect(await v.has('legacy')).toBe(true);
  });
  it('pinRequired: e2e bỏ qua trừ khi ?pin', () => {
    expect(pinRequired('', true)).toBe(false);
    expect(pinRequired('?pin', true)).toBe(true);
    expect(pinRequired('', false)).toBe(true);
  });
});
