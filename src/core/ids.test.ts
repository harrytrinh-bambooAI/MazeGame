import { afterEach, describe, expect, it, vi } from 'vitest';
import { newRequestId } from './ids';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('newRequestId', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('có randomUUID thì dùng', () => {
    expect(newRequestId()).toMatch(UUID);
  });

  it('http://<IP máy> (không có randomUUID) vẫn sinh UUID v4 hợp lệ, không trùng', () => {
    vi.stubGlobal('crypto', { getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto) });
    const ids = new Set(Array.from({ length: 200 }, () => newRequestId()));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(id).toMatch(UUID);
  });

  it('không có cả crypto vẫn chạy', () => {
    vi.stubGlobal('crypto', undefined);
    expect(newRequestId()).toMatch(UUID);
  });
});
