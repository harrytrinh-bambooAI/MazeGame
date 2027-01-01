// GT-11 (TECH-099, US-099 AC 10-1): Người Gọi Thú không hiện hình mượn: icon, dấu nghề, hiệu ứng đều là của nghề.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { kitIconFrame } from '@/app/skillPopupApi';
import { getContent } from '@/content';
import { CLASS_ICON } from '@/domain/character/packReveal';
import { CLASS_GLYPH } from '@/game/view/partyMarks';
import { isBeastCast, stillFrame, weaponHitClip } from '@/game/view/skillProg';
import { ringModel } from '@/ui/talentModel';

vi.mock('@/game/config', () => ({ RES: 2 }));
vi.mock('phaser', () => ({ default: {} }));

const json = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as Record<string, unknown>;
const own = new Set(Object.keys(json('public/assets/atlases/icons_skills_beastmaster.json').frames as object));
const clips = new Set([0, 1].flatMap((i) => Object.keys(json(`public/assets/atlases/fx_beastmaster-${i}.json`).frames as object)).map((f) => f.replace(/_side\/\d+$/, '')));

/** Mọi chiêu của nghề: 10 chiêu + dạng vũ khí, nhập môn, chiêu phụ Trấn Phái. */
function beastSkills() {
  const c = getContent();
  const out: Parameters<typeof kitIconFrame>[0][] = [...c.classKit.skills, ...c.classKit.weaponSkills, ...c.skills.values()].filter((s) => s.classId === 'beastmaster');
  const walk = (o: unknown) => {
    if (!o || typeof o !== 'object') return;
    const id = (o as { skill?: { id?: string } }).skill?.id;
    if (id?.startsWith('tal_beastmaster_')) out.push((o as { skill: { id: string } }).skill);
    Object.values(o).forEach(walk);
  };
  walk(json('src/content/data/talents.json'));
  return out;
}

describe('GT-11 · không hình mượn', () => {
  it('mọi chiêu và mọi nút cây dùng khung icon của nghề', () => {
    const skills = beastSkills();
    expect(skills.length).toBeGreaterThanOrEqual(33);
    for (const s of skills) expect(own, s.id).toContain(kitIconFrame(s, (f) => own.has(f)));
    const ring = ringModel(getContent(), { classId: 'beastmaster', level: 60, flags: {} })!;
    expect(ring.nodes.length).toBeGreaterThan(0);
    for (const n of ring.nodes) expect(own, n.id).toContain(n.frame);
  });

  it('Dây Siết (chiêu phụ) trói thì quấn dây, không hiện sao choáng', () => {
    expect(isBeastCast('tal_beastmaster_he1_f1')).toBe(true);
    expect(isBeastCast('kit_beastmaster_thucvat_20')).toBe(true);
    expect(isBeastCast('kit_guardian_kim_20')).toBe(false);
  });

  it('dấu nghề là khung riêng thay emoji; nghề cũ giữ nguyên', () => {
    expect(CLASS_ICON).toEqual({ beastmaster: 'class_beastmaster' });
    expect(own).toContain(CLASS_ICON['beastmaster']);
    expect(CLASS_GLYPH['guardian']).toBe('🛡');
  });

  it('Roi Dây Leo trúng có clip riêng; vũ khí nghề cũ giữ nguyên', () => {
    expect(weaponHitClip('vinewhip')).toBe('vinewhip_hit');
    expect(clips).toContain('vinewhip_hit');
    expect([weaponHitClip('sword'), weaponHitClip('hammer'), weaponHitClip('cauldron')]).toEqual(['sword_hit', 'hammer_hit', 'alc_bubble_pop']);
    for (const w of ['bow', 'wand', 'dagger', 'claw', 'whistle', 'beaststaff']) expect(weaponHitClip(w), w).toBeNull();
  });

  it('giảm chuyển động: Roi Hoa đứng khung hoa nở đủ, clip khác như cũ', () => {
    expect(stillFrame('vinewhip_bloom', false)).toBe(3);
    expect(stillFrame('beaststaff_slam', false)).toBe(1);
    expect(stillFrame('kit_beastmaster_thucvat_10', true)).toBe(0);
  });
});
