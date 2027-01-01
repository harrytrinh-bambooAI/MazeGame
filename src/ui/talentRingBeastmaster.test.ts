// GT-7 · vòng cây Người Gọi Thú: toạ độ 16 nút (trees.js), khung icon riêng, không Lối, không hình tim (AC-099-8-13).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { getContent } from '@/content';
import { ringModel, talentModel } from './talentModel';
import { RING_LAYOUT } from './talentRingLayout';

const content = getContent();
const c = { classId: 'beastmaster', level: 1, flags: {} } as const;
const ids = () => content.talents.trees.find((t) => t.classId === 'beastmaster')!.branches.flatMap((b) => b.nodes).map((n) => n.id);
const frames = new Set(['icons_skills', 'icons_skills_beastmaster'].flatMap((a) => {
  const j = JSON.parse(readFileSync(`public/assets/atlases/${a}.json`, 'utf8')) as { frames?: object; textures?: { frames: { filename: string }[] }[] };
  return j.textures ? j.textures.flatMap((t) => t.frames.map((f) => f.filename)) : Object.keys(j.frames ?? {});
}));

describe('Người Gọi Thú · cây vòng tròn', () => {
  it('layout đủ 16 nút trong [−1, 1], một điểm rẽ HỆ CHIÊU', () => {
    const L = RING_LAYOUT.beastmaster!;
    expect(Object.keys(L.nodes).sort()).toEqual(ids().sort());
    for (const [x, y] of Object.values(L.nodes)) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    expect(Object.keys(L.joints)).toEqual(['he1']);
  });
  it('nút 44 px trở lên không đè nhau ở khung 667 × 375', () => {
    // Nửa rộng / nửa cao của khung cây đo trên máy 667×375 (như cây Dược Sĩ): toạ độ ± 1 cách mép trong khung.
    const pts = Object.values(RING_LAYOUT.beastmaster!.nodes).map(([x, y]) => [x * 236, y * 118] as const);
    for (const [i, p] of pts.entries()) for (const q of pts.slice(i + 1)) expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeGreaterThanOrEqual(50);
  });
  it('16 nút, không Lối, mỗi nút một khung có thật trong atlas; màu nghề riêng', () => {
    expect([talentModel(content, c)!.laneId, talentModel(content, c)!.lanes.length]).toEqual(['', 0]);
    const rv = ringModel(content, c)!;
    expect(rv.nodes).toHaveLength(16);
    for (const n of rv.nodes) expect(frames.has(n.frame!), `${n.id} → ${n.frame}`).toBe(true);
    expect([...new Set(rv.nodes.filter((n) => n.type === 'V').map((n) => n.weaponName))]).toEqual(['Còi Thú', 'Trượng Bạn Thú', 'Roi Dây Leo']);
    expect(readFileSync('src/ui/talentRing.css', 'utf8')).toMatch(/\.c-beastmaster \{ --cls: #[0-9A-F]{6}; --cls-hi: #E8A43A \}/);
  });
});
