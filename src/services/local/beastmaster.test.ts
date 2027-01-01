// K-251231-924 (GT-1, TECH-099): nền nghề Người Gọi Thú — dữ liệu, đồ của nghề (`cls4Only`), bản lưu 5 → 6.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassId } from '@/content';
import { Rng } from '@/core/rng';
import { kitSkillsFor } from '@/domain/character/classKit';
import { canEquip } from '@/domain/items/equipment';
import { makeItemRecord, pickTemplate, rollItemSpec } from '@/domain/items/items';
import { SAVE_VERSION } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import { fnv1a, readBundle } from '@/storage/saveBundle';
import { content, harness } from './testkit';

const WEAPONS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const AREAS = ['forest', 'craft_moss', 'mine', 'swamp', 'citadel', 'castle'];
const templates = () => [...content.itemTemplates.values()];
const mine = () => templates().filter((t) => t.cls4Only);

describe('dữ liệu nghề (AC-099-1-1, 4-1, PD-822)', () => {
  it('3 vũ khí, 2 dòng, chỉ số gốc theo PD-822', () => {
    const c = content.classes.get('beastmaster');
    expect(c).toMatchObject({ name: 'Người Gọi Thú', weapons: [...WEAPONS], starterWeapon: 'whistle', baseStats: { hp: 90, mana: 100, atk: 14, def: 4 }, growth: { hp: 10, mana: 8, atk: 3, def: 0.9 }, baseSpeed: 205 });
    const kit = content.classKit.classes.find((k) => k.id === 'beastmaster');
    expect(kit).toMatchObject({ manaRegen: 3, cdr: 0.1 });
    expect(kit?.lines.map((l) => l.id)).toEqual(['sinhvat', 'thucvat']);
    expect(WEAPONS.map((w) => content.weaponTypes.get(w)).map((w) => [w?.name, w?.hands, w?.ranged])).toEqual([['Còi Thú', 1, true], ['Trượng Bạn Thú', 2, true], ['Roi Dây Leo', 1, false]]);
    for (const w of WEAPONS) expect(content.itemization.weaponStats[w]?.[0]?.base).toBeGreaterThan(0);
    expect(content.itemization.defaultVariant.beastmaster).toBe('energy');
  });

  it('22 mẫu: 6 Còi theo vùng, 3 guide_, 13 mẫu bộ Bạn Thú Giáp — tất cả và chỉ chúng có cls4Only (AC-099-7-1/8/12/13)', () => {
    const set = content.sets.get('beast_friend');
    expect(set).toMatchObject({ name: 'Bạn Thú Giáp', classAffinity: 'beastmaster', element: 'sinhvat' });
    expect(set?.bonuses.map((b) => b.pieces)).toEqual([2, 4, 6]);
    expect(set?.bonuses[2]?.effects).toEqual([{ stat: 'elementDamage', kind: 'pct', value: 0.08 }]);
    const pieces = templates().filter((t) => t.setId === 'beast_friend');
    expect(pieces).toHaveLength(13);
    expect(pieces.filter((t) => t.slot === 'weapon').map((t) => t.weaponType)).toEqual([...WEAPONS]);
    const ids = mine().map((t) => t.id).sort();
    expect(ids).toEqual([...AREAS.map((a) => `${a}_whistle`), ...WEAPONS.map((w) => `guide_${w}`), ...pieces.map((t) => t.id)].sort());
    const ofClass = templates().filter((t) => (WEAPONS as readonly string[]).includes(t.weaponType ?? '') || t.setId === 'beast_friend');
    expect(ofClass.every((t) => t.cls4Only)).toBe(true);
  });

  it('14 / 14 công thức theo nghề có Gọi Thú: vũ khí ra Còi của vùng, đồ ra đúng ô của Bạn Thú Giáp (AC-099-7-11)', () => {
    const recipes = [...content.recipes.values()].flatMap((r) => ('byClass' in r.output ? [r.output.byClass] : []));
    expect(recipes).toHaveLength(14);
    for (const byClass of recipes) {
      const out = content.itemTemplates.get(byClass.beastmaster ?? '')!;
      const ref = content.itemTemplates.get(byClass.alchemist!)!;
      expect(out.cls4Only).toBe(true);
      expect([out.slot, out.minLevel, out.craftOnly]).toEqual([ref.slot, ref.minLevel, ref.craftOnly]);
      expect(ref.setId ? out.setId : out.id).toBe(ref.setId ? 'beast_friend' : ref.id.replace('flask', 'whistle'));
    }
  });
});

describe('đồ của nghề (AC-099-4-2, 7-13)', () => {
  it('5 nghề cũ và nguồn không theo nghề không bao giờ ra mẫu cls4Only; Gọi Thú không nhận mẫu cls2Only / cls3Only', () => {
    const rng = new Rng('gt1');
    for (const classId of ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', null, 'beastmaster'] as const) {
      for (let i = 0; i < 600; i++) {
        const t = pickTemplate(content, rng, { level: 1 + (i % 50), classId })!;
        if (classId === 'beastmaster') expect([t.id, !!t.cls2Only, !!t.cls3Only]).toEqual([t.id, false, false]);
        else expect([t.id, !!t.cls4Only]).toEqual([t.id, false]);
      }
    }
  });

  it('Gọi Thú mới: cầm Còi Thú; 5 nghề cũ mặc 3 vũ khí bị WRONG_CLASS; mở lại vẫn còn nguyên (AC-099-1-8)', async () => {
    const h = await harness(new MemoryStorage(), 'beastmaster');
    await h.ok('character.starterKit');
    const weapon = h.view().items.get(h.view().character.equipment.weapon!);
    expect(weapon?.templateId).toBe('forest_whistle');
    const before = { character: h.view().character, items: h.view().items };
    const back = await h.reopen();
    expect({ character: back.view().character, items: back.view().items }).toEqual(before);

    const old = await harness(new MemoryStorage(), 'mage');
    for (const w of WEAPONS) {
      const spec = rollItemSpec(content, new Rng(w), { template: content.itemTemplates.get(`guide_${w}`)!, level: 1, rarity: 'common', forClass: 'beastmaster' });
      const item = makeItemRecord(spec, { id: w, charId: old.charId, source: 'STARTER', now: 1 });
      expect(canEquip(content, old.view().character, new Map([[item.id, item]]), item)).toBe('WRONG_CLASS');
    }
  });
});

describe('bản lưu 5 → 6 (AC-099-1-6, 1-7)', () => {
  const bundle = (saveVersion: number, data: unknown) => ({ format: 'mca-save', saveVersion, exportedAt: 1, data, checksum: fnv1a(JSON.stringify(data)) });

  it('lên đúng một số', () => expect(SAVE_VERSION).toBe(6));

  it('bản 4 và 5 nâng lên giống hệt: không mất nhân vật, món, cờ, tiến trình', async () => {
    const h = await harness(new MemoryStorage(), 'alchemist');
    await h.ok('character.starterKit');
    await h.ok('dev.grant', { gold: 77, exp: 5000 });
    const data = await h.storage.exportData();
    for (const v of [4, 5]) expect(readBundle(bundle(v, data))).toEqual(data);
    await h.storage.setMeta('saveVersion', 5);
    await h.reopen();
    expect(await h.storage.exportData()).toEqual(data);
    expect(await h.storage.getMeta('saveVersion')).toBe(6);
  });

  it('bản mới hơn app: báo cập nhật, không nhập nửa chừng', () => {
    expect(() => readBundle(bundle(7, {}))).toThrow('hãy cập nhật game');
  });
});

// TECH-099 5.5: bảng ghi cứng nghề mà tsc không bắt. Thẻ nào sửa xong bảng của mình thì bỏ dòng đó khỏi WAITING (bài kiểm tự đỏ để nhắc).
const DONE = ['ui/screens.tsx', 'domain/character/packReveal.ts', 'domain/testing/heroes.ts', 'sim/golden/scenarios.ts', 'domain/commands/characterCommands.ts', 'domain/story/milestone.ts', 'content/data/classKit.json', 'content/data/skills.json', 'ui/teamCard.tsx', 'ui/race.tsx', 'game/view/partyMarks.ts', 'app/skillPopupApi.ts', 'render3d/run.ts', 'render3d/models.ts', 'ui/talentRingLayout.ts', 'game/view/skillProg.ts'];
const WAITING: Record<string, [token: string, files: string[]]> = {
};
const source = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

describe('quét bảng theo nghề (TECH-099 5.5)', () => {
  it('bảng của GT-1 đủ mọi nghề trong ClassId', () => {
    for (const path of DONE) for (const id of ClassId.options) expect(source(path).includes(id), `${path} thiếu ${id}`).toBe(true);
  });

  it('bảng còn chờ thẻ sau: chưa có Gọi Thú (có rồi thì xoá khỏi WAITING)', () => {
    for (const [card, [token, files]] of Object.entries(WAITING)) for (const path of files) expect(source(path).includes(token), `${card}: ${path}`).toBe(false);
  });
});

// K-260101-11 (K993 BT-4, BT-8 phần mở lại, BT-10 phần dữ liệu).
const OLD_CLASSES = ClassId.options.filter((c) => c !== 'beastmaster');
describe('BT-4 · 5 nghề × 3 vũ khí (AC-099-4-2)', () => {
  it.each(OLD_CLASSES)('%s: cả 3 vũ khí Gọi Thú đều WRONG_CLASS', async (cls) => {
    expect(OLD_CLASSES).toHaveLength(5);
    const h = await harness(new MemoryStorage(), cls);
    const got = WEAPONS.map((w) => {
      const spec = rollItemSpec(content, new Rng(cls + w), { template: content.itemTemplates.get(`guide_${w}`)!, level: 1, rarity: 'common', forClass: 'beastmaster' });
      const item = makeItemRecord(spec, { id: w, charId: h.charId, source: 'STARTER', now: 1 });
      return canEquip(content, h.view().character, new Map([[item.id, item]]), item);
    });
    expect(got).toEqual(['WRONG_CLASS', 'WRONG_CLASS', 'WRONG_CLASS']);
  });
});

describe('BT-8 · lên cấp 10 rồi mở lại (AC-099-5-22, TC-099-5-22)', () => {
  it.each(WEAPONS)('%s: cấp 9 nhập môn → cấp 10 đúng bản Gọi Sói của vũ khí, mở lại vẫn vậy', async (weapon) => {
    const K = (x: Awaited<ReturnType<typeof harness>>) => {
      const c = x.view().character;
      return [c.level, kitSkillsFor(content, 'beastmaster', c.level, c.flags, weapon).K?.id];
    };
    const h = await harness(new MemoryStorage(), 'beastmaster');
    while (h.view().character.level < 9) await h.ok('dev.grant', { exp: 100 });
    expect(K(h)).toEqual([9, 'wolf_call_intro']);
    while (h.view().character.level < 10) await h.ok('dev.grant', { exp: 100 });
    const id = `kit_beastmaster_sinhvat_10${weapon === 'whistle' ? '' : `_${weapon}`}`;
    expect(K(h)).toEqual([10, id]);
    expect(K(await h.reopen())).toEqual([10, id]);
  });
});

describe('BT-10 · vũ khí quà mốc và công thức (AC-099-7-8, 7-11)', () => {
  it('3 guide_: đúng loại, có tên, icon, atk gốc > 0', () => {
    const got = WEAPONS.map((w) => content.itemTemplates.get(`guide_${w}`)!);
    expect(got.map((t) => [t.slot, t.weaponType])).toEqual(WEAPONS.map((w) => ['weapon', w]));
    for (const t of got) {
      expect(t.name.trim(), t.id).not.toBe('');
      expect(t.icon?.trim(), t.id).toBeTruthy();
      expect(content.itemization.weaponStats[t.weaponType!]![0]!.base, t.id).toBeGreaterThan(0);
    }
  });
  it('14 công thức = 6 vũ khí + 8 đồ bộ', () => {
    const out = [...content.recipes.values()].flatMap((r) => ('byClass' in r.output ? [content.itemTemplates.get(r.output.byClass.beastmaster!)!] : []));
    expect([out.filter((t) => t.slot === 'weapon').length, out.filter((t) => t.slot !== 'weapon' && t.setId === 'beast_friend').length]).toEqual([6, 8]);
  });
});
