// File tên gọi public/config/ten-goi.json (SKILL-01/NPC-01): áp sạch lên dữ liệu gốc; đổi tên → game đọc tên mới.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tryContentOverrides } from '@/content';

const names = JSON.parse(readFileSync(new URL('../../public/config/ten-goi.json', import.meta.url), 'utf8')) as Record<string, unknown>;

describe('file tên gọi', () => {
  it('nguyên bản áp không lỗi, tên giữ nguyên', () => {
    const r = tryContentOverrides(names);
    expect(r.error).toBeNull();
    expect(r.content.npcs.get('say')!.name).toBe('Bà Sậy');
    expect(r.content.petById.get('titach')!.name).toBe('Tí Tách');
  });

  it('đổi tên kỹ năng, NPC, pet, Ấn → nội dung đổi theo; người nói trong thoại đổi nhãn', () => {
    const edit = structuredClone(names) as {
      skills: { id: string; name: string }[];
      npcs: { id: string; name: string }[];
      pets: { pets: { id: string; name: string }[] };
      progression: { skillBooks: { runes: { id: string; name: string }[] } };
    };
    edit.skills[0]!.name = 'Chiêu Thử';
    edit.npcs.find((n) => n.id === 'hai')!.name = 'Ông Lâm';
    edit.pets.pets.find((p) => p.id === 'titach')!.name = 'Tách Tách';
    edit.progression.skillBooks.runes[0]!.name = 'Ấn Thử';
    const r = tryContentOverrides(edit);
    expect(r.error).toBeNull();
    expect(r.content.skills.get(edit.skills[0]!.id)!.name).toBe('Chiêu Thử');
    expect(r.content.npcs.get('hai')!.name).toBe('Ông Lâm');
    expect(r.content.story.npcs['lam']!.name).toBe('Ông Lâm');
    expect(r.content.speakerRename.get('Bác Lâm')).toBe('Ông Lâm');
    expect(r.content.petById.get('titach')!.name).toBe('Tách Tách');
    expect(r.content.progression.skillBooks.runes[0]!.name).toBe('Ấn Thử');
  });

  it('id lạ (gõ sai) → báo lỗi, dùng dữ liệu gốc', () => {
    const r = tryContentOverrides({ npcs: [{ id: 'khong_co', name: 'X' }] });
    expect(r.error).toMatch(/npcs/);
    expect(r.content.npcs.has('khong_co')).toBe(false);
  });
});
