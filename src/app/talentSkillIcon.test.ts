// K-251231-731: ô chiêu phụ Trấn Phái không còn trống. Atlas không có khung theo id chiêu (`tal_…`): dùng icon của nút trong cây (`tp_…`), nút chỉ có emoji thì dùng icon tab Lối đang chọn.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { talentLaneOf } from '@/domain/character/talents';
import { kitIconFrame, skillPopupInfo } from './skillPopupApi';

const content = getContent();
const atlas = JSON.parse(readFileSync('public/assets/atlases/icons_skills.json', 'utf8')) as { frames?: Record<string, unknown>; textures?: { frames: { filename: string }[] }[] };
const frames = new Set(atlas.textures ? atlas.textures.flatMap((t) => t.frames.map((f) => f.filename)) : Object.keys(atlas.frames ?? {}));
// Nhóm icons_skills còn atlas riêng của Người Gọi Thú (S99-05).
for (const f of Object.keys((JSON.parse(readFileSync('public/assets/atlases/icons_skills_beastmaster.json', 'utf8')) as { frames: object }).frames)) frames.add(f);
const skills = content.talents.trees.flatMap((t) => t.branches.flatMap((b) => b.nodes.flatMap((n) => (n.skill ? [{ classId: t.classId, sk: n.skill }] : []))));

describe('icon chiêu phụ Trấn Phái', () => {
  it('mọi chiêu phụ của cả 6 nghề (kể cả khi đã đổi Lối) đều có hình thật', () => {
    expect([...new Set(skills.map((s) => s.classId))].sort()).toEqual(['alchemist', 'beastmaster', 'guardian', 'mage', 'ranger']); // Sát Thủ: cây không có chiêu phụ
    for (const { classId, sk } of skills) {
      const lanes = content.talents.trees.find((t) => t.classId === classId)!.branches.flatMap((b) => (b.laneId ? [b.laneId] : []));
      for (const lane of lanes.length ? lanes : [talentLaneOf(content, classId, {})]) {
        const f = kitIconFrame(sk, (x) => frames.has(x), lane);
        expect(f.endsWith('.svg') ? existsSync(`public/${f}`) : frames.has(f), `${sk.id} → ${f}`).toBe(true);
      }
    }
  });

  it('K-732: mỗi chiêu phụ một hình riêng trong atlas, không trùng nhau trong cùng một nghề, dù đang chọn Lối nào', () => {
    for (const t of content.talents.trees) {
      const mine = skills.filter((s) => s.classId === t.classId).map((s) => s.sk);
      for (const lane of [undefined, ...t.branches.flatMap((b) => (b.laneId ? [b.laneId] : []))]) {
        const used = mine.map((sk) => kitIconFrame(sk, (x) => frames.has(x), lane));
        for (const f of used) expect(frames.has(f), `${t.classId} → ${f}`).toBe(true);
        expect(new Set(used).size, `${t.classId}: ${used.join(', ')}`).toBe(mine.length);
      }
    }
  });

  it('K-732: mọi hàng của Kho chiêu (hệ của 5 nghề + hàng Trấn Phái) có huy hiệu `kit_line_<id>` trong atlas', () => {
    // Gọi Thú: huy hiệu dòng chờ GT-8 (nghề ẩn sau ?cls4) — GT-8 bỏ bộ lọc.
    const lines = [...content.classKit.classes.filter((c) => c.id !== 'beastmaster').flatMap((c) => c.lines.map((l) => l.id)), 'talent'];
    expect(lines.filter((id) => !frames.has(`kit_line_${id}`))).toEqual([]);
  });

  it('Dược Sĩ: đúng hình của nút trong cây; 3 nghề chỉ có emoji: icon tab Lối đang chọn', () => {
    expect(kitIconFrame({ id: 'tal_alchemist_loi1_f1' }, undefined, talentLaneOf(content, 'alchemist', {}))).toBe('tp_alchemist_loi1_f1');
    expect(kitIconFrame({ id: 'tal_guardian_he1_f0' }, undefined, 'giao_xuyen_nay')).toBe('icons/talent/giao_xuyen_nay_loi.svg');
  });

  it('pop-up vùng không làm chậm không ghi "Làm chậm 0%"', () => {
    for (const { sk } of skills) expect(skillPopupInfo(sk, { content }).lines?.join(' ') ?? '').not.toContain('Làm chậm 0%');
  });

  it('chiêu kho không đổi khi có Lối', () => {
    expect(kitIconFrame({ id: 'kit_mage_lua_10' }, (x) => frames.has(x), 'set_nhay')).toBe('kit_mage_lua_10');
  });
});
