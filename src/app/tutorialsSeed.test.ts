// BUG-041-18 (K-61): thẻ hướng dẫn tạm dừng máy → hook thử bị nuốt cạnh `interact`. Mọi id trong TUTORIALS phải nằm trong danh sách "đã xem" của test e2e
// (tests/e2e/helpers.ts ALL_TUTORIALS), trừ hai thẻ chơi chung do bộ spec TC-041 tự gieo (Docs/qa/tc041-run5/specs/common.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TUTORIALS } from './tutorials';

const PARTY_SEEDED_BY_QA = ['partyHelp', 'partyRevive'];

describe('danh sách thẻ hướng dẫn cho e2e', () => {
  it('ALL_TUTORIALS (e2e) phủ mọi thẻ trừ thẻ chơi chung do QA gieo', () => {
    const src = readFileSync('tests/e2e/helpers.ts', 'utf8');
    const block = /ALL_TUTORIALS = \[([\s\S]*?)\];/.exec(src)![1]!;
    const listed = [...block.matchAll(/'([A-Za-z]+)'/g)].map((m) => m[1]!);
    const missing = Object.keys(TUTORIALS).filter((id) => !listed.includes(id) && !PARTY_SEEDED_BY_QA.includes(id));
    expect(missing).toEqual([]);
  });
  it('hai thẻ chơi chung còn tồn tại (đổi tên thì sửa common.ts của QA)', () => {
    for (const id of PARTY_SEEDED_BY_QA) expect(TUTORIALS[id]).toBeDefined();
  });
});
