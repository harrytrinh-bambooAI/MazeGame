// GT-8 (TECH-099 dòng 193-194, US-099 AC 1-3): mọi bảng ghi theo nghề đều có Người Gọi Thú, đồ nghề không mượn icon.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { attackPopupInfo } from '@/app/skillPopupApi';
import { getContent } from '@/content';
import { ClassId } from '@/content/schemas';
import { CLASS_COLORS, CLASS_GLYPH, portraitFrame } from '@/game/view/partyMarks';
import { heroSpec, type HeroClass } from '@/render3d/models';

vi.mock('@/game/config', () => ({ RES: 2 }));
vi.mock('phaser', () => ({ default: {} }));

const root = process.cwd();
const src = (f: string) => readFileSync(join(root, f), 'utf8');
const frames = (a: string) => Object.keys((JSON.parse(src(`public/assets/atlases/${a}.json`)) as { frames: Record<string, unknown> }).frames);

describe('GT-8 · bảng theo nghề', () => {
  it('màu, ký hiệu, chân dung, mô hình 3D đủ mọi ClassId', () => {
    const portraits = frames('icons_portraits');
    for (const c of ClassId.options) {
      expect(CLASS_COLORS[c], c).toBeDefined();
      expect(CLASS_GLYPH[c], c).toBeTruthy();
      for (const g of ['m', 'f']) if (c !== 'assassin') expect(portraits, c).toContain(portraitFrame(c, g));
      expect(Object.keys(heroSpec(c as HeroClass, 'sword', false).parts).length, c).toBeGreaterThan(0);
    }
    expect(CLASS_COLORS['beastmaster']).toBe(0xe8a43a);
  });

  it('dòng nào kê cả Sát Thủ và Dược Sĩ thì cũng kê Người Gọi Thú', () => {
    // Cây / vòng cây (talentModel, talentRing*) là của GT-7, không quét ở đây.
    const files = ['src/app/skillPopupApi.ts', 'src/game/view/partyMarks.ts', 'src/render3d/run.ts', 'src/render3d/models.ts', 'src/ui/race.tsx', 'src/ui/teamCard.tsx'];
    const missing = files.flatMap((f) =>
      src(f)
        .split('\n')
        .filter((l) => /\bassassin:/.test(l) && /\balchemist:/.test(l) && !/\bbeastmaster:/.test(l) && !/ALCH_|ATK_FRAME/.test(l))
        .map((l) => `${f}: ${l.trim().slice(0, 60)}`),
    );
    expect(missing).toEqual([]);
    expect(src('src/game/assets/AssetLoader.ts')).not.toMatch(/guardian\|/);
  });

  it('popup đòn thường 3 vũ khí: màu nghề, khung icon có thật', () => {
    const own = frames('icons_skills_beastmaster');
    for (const w of ['whistle', 'beaststaff', 'vinewhip']) {
      const p = attackPopupInfo(getContent(), w, 'beastmaster');
      expect(p.color, w).toBe('#E8A43A');
      expect(own, w).toContain(p.frame);
    }
    expect(own).toContain('class_beastmaster');
  });

  it('22 món đồ nghề trỏ icon riêng, không mượn hình nghề khác', () => {
    const own = frames('icons_items_beastmaster');
    const items = [...getContent().itemTemplates.values()].filter((t) => t.cls4Only);
    expect(items).toHaveLength(22);
    for (const t of items) {
      expect(own, t.id).toContain(t.icon);
      expect(t.icon, t.id).toBe(t.setId ? t.id : t.weaponType);
    }
  });
});
