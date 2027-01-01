// K-260101-53 (TECH-101 T2) · Một con số trần: mặc định 3, `?party=N` kẹp 3..6.
import { expect, it } from 'vitest';
import { PARTY_CAP, partyCapFromQuery } from './cap';

it('mặc định 3; `?party=N` kẹp 3..6, sai thì 3', () => {
  expect(PARTY_CAP).toBe(3);
  expect(['', '?party=4', '?party=6', '?party=9', '?party=2', '?party=x', '?party', '?party6'].map(partyCapFromQuery)).toEqual([3, 4, 6, 6, 3, 3, 3, 3]);
});
