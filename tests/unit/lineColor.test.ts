import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { skillPopupInfo } from '@/app/skillPopupApi';

// K-260101-27: mọi hệ trong classKit.json phải có màu chữ riêng, đọc rõ trên nền chip `.skp-chip` (skillPopup.css).
const css = (f: string) => readFileSync(new URL(`../../src/ui/${f}`, import.meta.url), 'utf8');
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const CHIP_BG = /\.skp-chip \{[^}]*background: (#[0-9a-f]{6})/i.exec(css('skillPopup.css'))![1]!;
const content = getContent();
const lines = content.classKit.classes.flatMap((c) => c.lines.map((l) => ({ classId: c.id, id: l.id })));

describe('màu tên hệ ở khung giới thiệu chiêu', () => {
  it.each(lines)('$classId · $id', ({ classId, id }) => {
    const sk = content.classKit.skills.find((s) => s.classId === classId && (s as { line?: string }).line === id);
    expect(sk, 'có chiêu thuộc hệ').toBeDefined();
    const color = skillPopupInfo(sk!, { content }).elem!.color;
    expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(contrast(color, CHIP_BG)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('vòng Trấn Phái: mọi hệ của nhánh có màu', () => {
  const els = [...new Set(content.talents.trees.flatMap((t) => t.branches.flatMap((b) => ((b as { el?: string }).el ? [(b as { el?: string }).el!] : []))))];
  it.each(els)('.el-%s', (el) => {
    expect(css('talentRing.css')).toContain(`.tr-book .el-${el} {`);
  });
});
