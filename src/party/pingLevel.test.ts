import { describe, expect, it } from 'vitest';
import { pingLevel } from './pingLevel';

describe('pingLevel', () => {
  it('xanh < 80, vàng 80–200, đỏ > 200, chưa biết', () => {
    expect(pingLevel(0)).toBe('good');
    expect(pingLevel(79)).toBe('good');
    expect(pingLevel(80)).toBe('fair');
    expect(pingLevel(200)).toBe('fair');
    expect(pingLevel(201)).toBe('bad');
    expect(pingLevel(undefined)).toBe('unknown');
    expect(pingLevel(NaN)).toBe('unknown');
  });
});
