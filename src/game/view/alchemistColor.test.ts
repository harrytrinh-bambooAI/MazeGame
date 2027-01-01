// K-260101-150 (D-1): màu giữ luật «Độc = lime (đánh), Y dược = hồng (giúp bạn)», vì bé chưa biết đọc phân biệt bằng màu.
import { describe, expect, it, vi } from 'vitest';
import skillFx from '@/content/data/skillFx.json';
import { getContent } from '@/content';
import { planProg } from './skillProg';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
const { FxView } = await import('./FxView');
const { SkillProgView } = await import('./skillProgView');

const content = getContent();

/** Sắc của màu: 'hong' (Y dược), 'la' (Độc), null = trung tính (trắng, xám, cam). */
function side(c: number): 'hong' | 'la' | null {
  const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (d < 40) return null;
  const h = (60 * (max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360;
  return h >= 300 && h < 355 ? 'hong' : h >= 60 && h < 170 ? 'la' : null;
}
const OTHER = { doc: 'hong', yduoc: 'la' } as const;

const skills = [...content.classKit.skills, ...content.classKit.weaponSkills].filter((s) => s.classId === 'alchemist');
const auxIds = { tal_alchemist_loi1_f0: 'doc', tal_alchemist_loi1_f1: 'yduoc' } as const;

/** Cảnh giả ghi lại màu tô / nét (kèm độ đục) và clip đã phát. */
function harness() {
  const fills: { color: number; alpha: number }[] = [];
  const clips: string[] = [];
  const obj = () => {
    const o: any = new Proxy({ active: true, anims: { stop() {} }, texture: { key: 't' } } as any, {
      get: (t, p) => {
        if (p in t) return t[p];
        if (p === 'play') return (key: string) => (clips.push(key), o);
        if (p === 'fillStyle') return (color: number, alpha = 1) => (fills.push({ color, alpha }), o);
        if (p === 'lineStyle') return (_w: number, color: number, alpha = 1) => (fills.push({ color, alpha }), o);
        return typeof p === 'string' && /^(set|fill|stroke|begin|arc|once|on$|destroy)/.test(p) ? () => o : t[p];
      },
    });
    return o;
  };
  const scene = {
    add: { sprite: obj, graphics: obj },
    anims: { exists: () => true, get: () => ({ repeat: 0, duration: 400, frames: [{ textureKey: 'fx', frame: 'f0' }, { textureKey: 'fx', frame: 'f1' }] }) },
    time: { now: 10_000, delayedCall() {} },
    tweens: { add() {}, addCounter() {} },
  };
  const bursts: number[] = [];
  const prog = new SkillProgView(scene as any, (_x, _y, c) => bursts.push(c), () => false);
  prog.cfg = skillFx as any;
  const fx: any = Object.assign(Object.create(FxView.prototype), { scene, prog, reduceMotion: () => false, burst: () => {} });
  return { fx, prog, fills, clips, bursts };
}

describe('K-150 D-1 · màu hai hệ Dược Sĩ không lẫn nhau', () => {
  it('đủ 10 chiêu × 3 vũ khí', () => expect(skills).toHaveLength(30));

  it('bảng màu skillFx.json của hệ này không có sắc của hệ kia', () => {
    for (const line of ['doc', 'yduoc'] as const) expect(skillFx.elements[line].palette.filter((h) => side(parseInt(h.slice(1), 16)) === OTHER[line]), line).toEqual([]);
  });

  it.each(skills.map((s) => [s.id, s] as const))('%s: vòng, lõi, hạt theo mốc đúng sắc hệ', (id, sk) => {
    const p = planProg(skillFx as any, id, false)!;
    const used = [p.ringColor, p.ringInner, p.coreColor, ...p.burst.map((b) => b.color)].filter((c): c is number => c !== null);
    expect(used.filter((c) => side(c) === OTHER[sk.element as 'doc' | 'yduoc'])).toEqual([]);
  });

  it.each([...Object.entries(auxIds), ['kit_alchemist_doc_40_cauldron', 'doc'] as const])('vùng %s: màu tô và hình nổ đúng sắc hệ', (id, line) => {
    const { fx, fills, clips } = harness();
    fx.skillZone({ x: 0, y: 0, radius: 128, ms: 5000, fx: id });
    expect(fills.filter((f) => side(f.color) === OTHER[line])).toEqual([]);
    // Art đã vẽ sẵn màu: bong bóng nổ là lime, vòng / vệt / khiên buff là hồng.
    const art = line === 'doc' ? /alc_(buff_ring|haste_trail|shield)/ : /alc_bubble_pop/;
    expect(clips.filter((c) => art.test(c))).toEqual([]);
    expect(clips.length).toBeGreaterThan(0);
  });

  it.each(['kit_alchemist_doc_50', 'kit_alchemist_doc_50_bubbler', 'kit_alchemist_doc_50_cauldron'])('%s: đĩa và lõi sáng đủ trong để thấy bé và đòn báo trước', (id) => {
    const { prog, fills } = harness();
    prog.layers(id, 0, 0);
    const solid = fills.slice(0).filter((f) => f.alpha < 0.8); // nét vòng (0,95 / 0,8) giữ nguyên, chỉ đĩa tô đặc
    expect(solid.length).toBeGreaterThanOrEqual(2);
    for (const f of solid) expect(f.alpha).toBeLessThanOrEqual(0.2);
  });
});
