// tools/golden-update-m4.mjs (PD-418): đọc đúng hai danh sách tường minh; từ chối khi không có id, id frozen, id lạ.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkIds, readIdList, renderReport } from './golden-update-m4.mjs';

const src = readFileSync(new URL('../src/sim/golden/scenarios.ts', import.meta.url), 'utf8');
const frozen = readIdList(src, 'FROZEN_IDS');
const m4 = readIdList(src, 'M4_IDS');

describe('golden-update-m4', () => {
  it('đọc 14 frozen + 18 m4 từ scenarios.ts', () => {
    expect(frozen).toHaveLength(14);
    expect(m4).toHaveLength(18);
    expect(frozen).toContain('village-script');
    expect(m4).toContain('boss-castle-guardian-hard');
  });
  it('từ chối khi không có id', () => {
    expect(checkIds([], frozen, m4)).toMatch(/không có id/);
  });
  it('từ chối id frozen (kể cả lẫn với id M4)', () => {
    expect(checkIds(['mine-gen-mage-bot', 'boss-forest-guardian'], frozen, m4)).toMatch(/frozen.*boss-forest-guardian/);
  });
  it('từ chối id không phải M4', () => {
    expect(checkIds(['khong-co'], frozen, m4)).toMatch(/không phải kịch bản M4: khong-co/);
  });
  it('nhận id M4', () => {
    expect(checkIds(['mine-gen-mage-bot', 'castle-story-escort-bot'], frozen, m4)).toBeNull();
  });
  it('báo cáo nêu kịch bản + trường đổi', () => {
    const md = renderReport(
      [
        { id: 'boss-mine-ranger', fields: [{ field: 'summary.events.heroHurt', before: '6', after: '7' }] },
        { id: 'mine-gen-mage-bot', fields: [] },
      ],
      '2026-12-13 19:30',
    );
    expect(md).toContain('## 2026-12-13 19:30');
    expect(md).toContain('summary.events.heroHurt: 6 → 7');
    expect(md).toContain('`mine-gen-mage-bot`: không khác biệt');
  });
});
