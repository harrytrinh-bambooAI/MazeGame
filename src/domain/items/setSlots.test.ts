// SET-TIER-COLOR §1.4: 12 ô (thêm Nhẫn 2 + Áo choàng), vũ khí 2 tay của bộ tính 2 món đúng màu, auto equip 2 nhẫn, save cũ nạp được.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { CharacterRecord, type ItemRecord } from '../records';
import { pickAutoEquips } from '../autoequip/autoequip';
import { equipmentBonuses, equipResult, wornSlotOf } from './equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from './items';

const content = getContent();
const SET = 'citadel_gear';
let seq = 0;
const make = (templateId: string, rarity: string, over: Partial<ItemRecord> = {}): ItemRecord => ({
  ...makeItemRecord(craftItemSpec(content, { template: getTemplate(content, templateId), level: 10, rarity: rarity as never, forClass: 'guardian', variant: 'defense' }), { id: `s${++seq}`, charId: 'c1', source: 'DROP', now: seq }),
  ...over,
});
const lookup = (list: ItemRecord[]) => new Map(list.map((i) => [i.id, i]));
const bon = (list: ItemRecord[], equipment: Record<string, string>) => equipmentBonuses(content, { equipment } as never, lookup(list), true);

describe('SET-TIER-COLOR · 2 nhẫn, áo choàng', () => {
  it('2 nhẫn cùng bộ tính 2 món; Nhẫn 2 trống thì 1 món', () => {
    const r1 = make(`set_${SET}_ring`, 'legendary');
    const r2 = make(`set_${SET}_ring`, 'rare');
    expect(bon([r1, r2], { ring: r1.id, ring2: r2.id }).sets[0]!.pieces).toBe(2);
    const s = bon([r1, r2], { ring: r1.id, ring2: r2.id }).sets[0]!;
    expect(s.tiers).toEqual({ 2: 'rare' }); // màu thấp nhất trong 2 món tốt nhất
    expect(bon([r1], { ring: r1.id }).sets[0]!.pieces).toBe(1);
  });

  it('áo choàng vào bộ và có mẫu ở mọi bộ', () => {
    for (const set of content.sets.values()) expect(content.itemTemplates.get(`set_${set.id}_cloak`)?.slot).toBe('cloak');
    const c = make(`set_${SET}_cloak`, 'mythic');
    const b = bon([c], { cloak: c.id });
    expect(b.sets[0]).toMatchObject({ pieces: 1, color: 'mythic' });
  });

  it('equipResult: nhẫn vào ô Nhẫn trống trước, đủ 2 ô thì thay Nhẫn 1, mặc lại đúng ô cũ', () => {
    const [a, b, c] = ['common', 'rare', 'legendary'].map((r) => make('forest_ring', r));
    const e1 = equipResult(content, { equipment: {} }, a!);
    expect(e1.equipment).toEqual({ ring: a!.id });
    const e2 = equipResult(content, { equipment: e1.equipment }, b!);
    expect(e2.equipment).toEqual({ ring: a!.id, ring2: b!.id });
    const e3 = equipResult(content, { equipment: e2.equipment }, c!);
    expect(e3.equipment).toEqual({ ring: c!.id, ring2: b!.id });
    expect(e3.unequipped).toEqual([a!.id]);
    expect(wornSlotOf({ equipment: e2.equipment }, b!)).toBe('ring2');
  });
});

describe('SET-TIER-COLOR · vũ khí 2 tay của bộ', () => {
  const hammer = (rarity: string) => make('forest_hammer', rarity, { setId: SET });
  it('2 tay Huyền thoại = 2 món Huyền thoại (👑👑)', () => {
    const w = hammer('mythic');
    expect(w.slot).toBe('weapon');
    const s = bon([w], { weapon: w.id }).sets[0]!;
    expect(s.pieces).toBe(2);
    expect(s.tiers).toEqual({ 2: 'mythic' });
    expect(s.active).toEqual([2]);
  });
  it('2 tay Hoàng kim + mũ Huyền thoại: 👑★★ → mốc 2 = ★', () => {
    const w = hammer('legendary');
    const h = make(`set_${SET}_helmet`, 'mythic');
    const s = bon([w, h], { weapon: w.id, helmet: h.id }).sets[0]!;
    expect(s.pieces).toBe(3);
    expect(s.tiers![2]).toBe('legendary'); // 👑★★: món thứ 2 = Hoàng kim
    const w2 = hammer('legendary');
    const [a, b] = [make(`set_${SET}_armor`, 'rare'), make(`set_${SET}_belt`, 'rare')];
    expect(bon([w2, a, b], { weapon: w2.id, armor: a.id, belt: b.id }).sets[0]!.tiers).toEqual({ 2: 'legendary', 4: 'rare' }); // ★★⬢⬢
  });
  it('1 tay + khiên của bộ = 2 món (mỗi món đúng màu); 2 tay chiếm cả hai ô nên không đếm khiên cất', () => {
    const sword = make('forest_sword', 'legendary', { setId: SET });
    const shield = make('forest_shield', 'rare', { setId: SET });
    expect(bon([sword, shield], { weapon: sword.id, shield: shield.id }).sets[0]!.tiers).toEqual({ 2: 'rare' });
  });
  it('vũ khí không thuộc bộ không tính món bộ; cờ tắt không đếm đôi', () => {
    const w = make('forest_hammer', 'mythic');
    expect(bon([w], { weapon: w.id }).sets).toEqual([]);
    const h = hammer('mythic');
    expect(equipmentBonuses(content, { equipment: { weapon: h.id } } as never, lookup([h])).sets[0]!.pieces).toBe(1);
  });
});

describe('SET-TIER-COLOR · tự mặc đồ & lưu cũ', () => {
  it('auto equip giữ 2 nhẫn tốt nhất trong 3 nhẫn mới', () => {
    const rings = ['common', 'legendary', 'rare'].map((r) => make('forest_ring', r));
    const ch = { id: 'c1', level: 10, classId: 'guardian' as const, equipment: {} };
    const picked = pickAutoEquips(content, ch, lookup(rings), rings.map((r) => r.id), true);
    expect(picked.length).toBe(2);
    expect(picked).toContain(rings[1]!.id);
    expect(picked).toContain(rings[2]!.id);
  });
  it('bản lưu cũ (không có ring2/cloak) đọc được, đồ giữ nguyên, ô mới trống, mặc thêm không mất đồ', () => {
    const old = { id: 'c1', name: 'Bo', classId: 'guardian', gender: 'male', level: 10, exp: 0, gold: 0, hp: 10, mana: 5, unlockedRegions: [], flags: {}, equipment: { helmet: 'h1', ring: 'r1' }, petId: null, teleports: [], createdAt: 1, updatedAt: 1, contentVersion: 1, autosell: { enabled: false, rarities: ['common'] } };
    const parsed = CharacterRecord.safeParse(old);
    if (!parsed.success) console.log(JSON.stringify(parsed.error.issues.slice(0, 3)));
    expect(parsed.success).toBe(true);
    const eq = parsed.success ? parsed.data.equipment : {};
    expect(eq).toEqual({ helmet: 'h1', ring: 'r1' });
    expect(eq.ring2).toBeUndefined();
    expect(eq.cloak).toBeUndefined();
    const ring2 = make('forest_ring', 'rare');
    expect(equipResult(content, { equipment: eq }, ring2).equipment).toEqual({ helmet: 'h1', ring: 'r1', ring2: ring2.id });
  });
});

describe('SET-TIER-COLOR v1.02 · mẫu tay của bộ (K-202)', () => {
  const hand = (id: string, r: string) => make(id, r);
  it('Búa 2 tay của bộ Hộ vệ = 2 món đúng màu; Súng 1 tay + Khiên = 2 món; mọi mẫu tay đúng loại và bộ', () => {
    const h = hand('set_citadel_gear_hammer', 'legendary');
    expect(h).toMatchObject({ slot: 'weapon', setId: 'citadel_gear' });
    expect(bon([h], { weapon: h.id }).sets[0]!).toMatchObject({ pieces: 2, tiers: { 2: 'legendary' } });
    const g = hand('set_wind_traveler_gun', 'mythic');
    const sh = hand('set_wind_traveler_shield', 'rare');
    expect(bon([g, sh], { weapon: g.id, shield: sh.id }).sets[0]!).toMatchObject({ pieces: 2, tiers: { 2: 'rare' } });
  });
  it('Xạ thủ: Cung, Nỏ, Pháo tia sáng của bộ đều là 2 tay → tính 2 món; Gậy/Quyền trượng/Kiếm/Búa theo dữ liệu', () => {
    for (const [id, two] of [['bow', 2], ['crossbow', 2], ['beam_cannon', 2], ['gun', 1]] as [string, number][]) {
      const w = hand(`set_wind_traveler_${id}`, 'mythic');
      expect(w.slot).toBe('weapon');
      expect(bon([w], { weapon: w.id }).sets[0]!.pieces, id).toBe(two);
    }
    for (const sid of ['forest_moss', 'mine_crystal', 'swamp_mist', 'citadel_gear', 'castle_sunmoon'])
      for (const id of ['sword', 'hammer', 'gun', 'bow', 'crossbow', 'beam_cannon', 'wand', 'scepter']) expect(content.itemTemplates.get(`set_${sid}_${id}`)?.setId, `${sid} ${id}`).toBe(sid);
    for (const [sid, ids] of [['dawn_guard', ['sword', 'hammer']], ['starlight', ['wand', 'scepter']]] as [string, string[]][])
      for (const id of [...ids, 'shield']) expect(content.itemTemplates.get(`set_${sid}_${id}`)?.setId, `${sid} ${id}`).toBe(sid);
  });
  it('mặc 12 món: 10 ô đồ + Búa 2 tay cũng đủ mốc 12', () => {
    const SL = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots', 'necklace', 'ring', 'ring2', 'cloak'];
    const list = SL.map((s) => make(`set_citadel_gear_${s === 'ring2' ? 'ring' : s}`, 'rare'));
    const h = hand('set_citadel_gear_hammer', 'rare');
    const eq = Object.fromEntries([...SL.map((s, i) => [s, list[i]!.id]), ['weapon', h.id]]);
    expect(bon([...list, h], eq).sets[0]!.active).toEqual([2, 4, 6, 8, 10, 12]);
  });
});
