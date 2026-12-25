// Đợt 3A: Sổ Quái (đếm hạ quái), Tí Tách lớn lên (điểm chiến công), rèn theo nhịp (lấp lánh, không đổi chỉ số/giá). Save cũ nạp được.
import { describe, expect, it } from 'vitest';
import { albumRegions, albumTotals, bossSticker, killPatch, monsterSticker, petNextAt, petStage, petStageOf, regionStickers, telegraphShape } from '@/domain/album';
import { beatExpired, beatTimes, forgeDuration, isSparkling, judgeTap } from '@/domain/forge';
import { matKey } from '@/domain/inventory/keys';
import { sellPrice } from '@/domain/items/items';
import { CharacterRecord, ItemRecord } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, harness } from './testkit';

const enemy = (key: string, enemyId = 'moss_wolf', elite = false) => ({ source: { kind: 'enemy', key, enemyId, level: 3, ...(elite ? { elite: true } : {}) } });
const boss = (key = 'run:boss') => ({ source: { kind: 'boss', key, bossId: 'moss_bear', regionId: 'forest', level: 10 } });

describe('Sổ Quái (tem)', () => {
  it('ngưỡng nằm trong dữ liệu; 27 tem = 22 quái (+ Golem Thạch Anh Tím, US-M4MINE-12; + Lính Chốt Búa, US-M4GEAR-09; + Long Vuốt Thép, US-M4CASTLE-09) + 5 boss', () => {
    expect(content.album.stickers).toEqual({ normalKills: 10, eliteKills: 3, bossPurify: 1 });
    const regions = albumRegions(content);
    expect(regions).toHaveLength(5);
    expect(albumTotals(content, { flags: {} })).toEqual({ owned: 0, total: 27 });
    for (const r of regions) expect(regionStickers(content, { flags: {} }, r).at(-1)!.kind).toBe('boss');
  });

  it('tiến độ & mở khóa thuần theo số đếm; tinh anh = viền vàng; boss theo cờ', () => {
    const c = { flags: {} as Record<string, true>, kills: { moss_wolf: 7 }, eliteKills: { moss_wolf: 2 } };
    const s = monsterSticker(content, c, 'moss_wolf')!;
    expect([s.have, s.need, s.unlocked, s.gold]).toEqual([7, 10, false, false]);
    const s2 = monsterSticker(content, { flags: {}, kills: { moss_wolf: 99 }, eliteKills: { moss_wolf: 3 } }, 'moss_wolf')!;
    expect([s2.have, s2.unlocked, s2.gold]).toEqual([10, true, true]);
    expect(bossSticker(content, { flags: {} }, 'forest')!.unlocked).toBe(false);
    expect(bossSticker(content, { flags: { 'boss:moss_bear': true } }, 'forest')!.unlocked).toBe(true);
    expect(monsterSticker(content, c, 'khong_co')).toBeNull();
  });

  it('killPatch cộng dồn, không sửa bản gốc', () => {
    const c = { flags: {}, kills: { a: 1 } };
    expect(killPatch(c, 'a', false)).toEqual({ kills: { a: 2 } });
    expect(killPatch(c, 'a', true)).toEqual({ kills: { a: 2 }, eliteKills: { a: 1 } });
    expect(c.kills).toEqual({ a: 1 });
  });

  it('mọi loài có hình vùng cam', () => {
    for (const e of content.enemies.values()) expect(['line', 'circle', 'cone']).toContain(telegraphShape(e.behavior));
  });

  it('đếm qua lệnh nhận thưởng, chống trùng khóa, bền sau mở lại', async () => {
    const h = await harness(new MemoryStorage());
    for (let i = 0; i < 4; i++) await h.ok('reward.claim', enemy(`k${i}`));
    await h.ok('reward.claim', enemy('k0')); // trùng khóa: không đếm
    await h.ok('reward.claim', enemy('e1', 'moss_wolf', true));
    expect(h.view().character.kills).toEqual({ moss_wolf: 5 });
    expect(h.view().character.eliteKills).toEqual({ moss_wolf: 1 });
    const h2 = await h.reopen();
    expect(h2.view().character.kills).toEqual({ moss_wolf: 5 });
  });
});

describe('Tí Tách lớn lên', () => {
  it('chặng theo ngưỡng dữ liệu (2/8/18), tối đa 3', () => {
    expect([0, 1, 2, 7, 8, 17, 18, 999].map((p) => petStageOf(content, p))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    expect(petNextAt(content, 0)).toBe(2);
    expect(petNextAt(content, 18)).toBeNull();
    expect(petStage(content, { flags: {} }, 'titach')).toBe(0);
    expect(petStage(content, { flags: {}, petDeeds: { titach: 9 } }, 'titach')).toBe(2);
    expect(petStage(content, { flags: {}, petDeeds: { titach: 9 } }, null)).toBe(0);
  });

  it('điểm chỉ tăng khi đang đi cùng pet, theo boss/nhiệm vụ, không đổi thưởng, không trùng khóa', async () => {
    const withPet = await harness(new MemoryStorage());
    const noPet = await harness(new MemoryStorage());
    await withPet.ok('dev.grant', { exp: 200_000 });
    await noPet.ok('dev.grant', { exp: 200_000 });
    await withPet.ok('pet.choose', { petId: 'titach' });
    const a = await withPet.ok<{ exp: number; gold: number }>('reward.claim', boss());
    const b = await noPet.ok<{ exp: number; gold: number }>('reward.claim', boss());
    expect([a.exp, a.gold]).toEqual([b.exp, b.gold]);
    expect(withPet.view().character.petDeeds).toEqual({ titach: 3 });
    expect(noPet.view().character.petDeeds).toBeUndefined();
    await withPet.ok('reward.claim', boss()); // trùng
    expect(withPet.view().character.petDeeds).toEqual({ titach: 3 });
    await withPet.ok('reward.claim', enemy('q1')); // quái thường không tính chiến công
    expect(withPet.view().character.petDeeds).toEqual({ titach: 3 });
    expect(petStage(content, withPet.view().character, 'titach')).toBe(1);
  });
});

describe('Rèn theo nhịp', () => {
  const cfg = content.album.forge;
  it('cửa sổ thời gian: chuẩn trong ±windowMs, trượt ngoài; nhịp sau tính tiếp', () => {
    const { target } = beatTimes(cfg, 0);
    expect(judgeTap(cfg, 0, target).result).toBe('perfect');
    expect(judgeTap(cfg, 0, target + cfg.windowMs).result).toBe('perfect');
    expect(judgeTap(cfg, 0, target - cfg.windowMs).result).toBe('perfect');
    expect(judgeTap(cfg, 0, target + cfg.windowMs + 1).result).toBe('miss');
    expect(judgeTap(cfg, 0, target - cfg.windowMs - 1).result).toBe('miss');
    expect(judgeTap(cfg, 1, target).result).toBe('miss'); // nhịp 1 chưa hiện vòng
    expect(beatTimes(cfg, 1).start).toBe(cfg.closeMs + cfg.gapMs);
    expect(beatExpired(cfg, 0, target + cfg.windowMs)).toBe(false);
    expect(beatExpired(cfg, 0, target + cfg.windowMs + 1)).toBe(true);
    expect(forgeDuration(cfg)).toBeGreaterThan(beatTimes(cfg, cfg.beats - 1).target);
    expect(cfg.windowMs).toBeGreaterThanOrEqual(250); // đủ rộng cho bé 5 tuổi
  });
  it('chỉ 3/3 chuẩn mới lấp lánh', () => {
    expect(isSparkling(cfg, ['perfect', 'perfect', 'perfect'])).toBe(true);
    expect(isSparkling(cfg, ['perfect', 'miss', 'perfect'])).toBe(false);
    expect(isSparkling(cfg, ['perfect', 'perfect'])).toBe(false);
  });

  async function craftOne(sparkle: boolean) {
    const h = await harness(new MemoryStorage(), 'mage');
    await h.ok('dev.grant', { flags: ['workshop_unlocked', 'recipe:moss_weapon'], stacks: { [matKey('moss_shard')]: 5 }, gold: 1_000, exp: 20_000 });
    const r = await h.ok<{ itemId: string; fee: number }>('craft.make', { recipeId: 'moss_weapon' });
    if (sparkle) await h.ok('craft.sparkle', { itemId: r.itemId });
    return { h, r };
  }

  it('lấp lánh KHÔNG đổi chỉ số, độ hiếm, giá bán, vàng, nguyên liệu', async () => {
    const plain = await craftOne(false);
    const shiny = await craftOne(true);
    const a = plain.h.view().items.get(plain.r.itemId)!;
    const b = shiny.h.view().items.get(shiny.r.itemId)!;
    expect(a.sparkle).toBeUndefined();
    expect(b.sparkle).toBe(true);
    const { sparkle: _s, id: _i, acquiredAt: _t, charId: _c, ...bRest } = b;
    const { id: _i2, acquiredAt: _t2, charId: _c2, ...aRest } = a;
    expect(bRest).toEqual(aRest);
    expect(sellPrice(content, b)).toBe(sellPrice(content, a));
    expect(shiny.r.fee).toBe(plain.r.fee);
    expect(shiny.h.view().character.gold).toBe(plain.h.view().character.gold);
    expect(shiny.h.view().stacks.get(matKey('moss_shard'))!.qty).toBe(plain.h.view().stacks.get(matKey('moss_shard'))!.qty);
    expect(ItemRecord.safeParse(b).success).toBe(true);
  });

  it('chỉ món tự rèn của mình; gửi lại không đổi; bền sau mở lại', async () => {
    const { h, r } = await craftOne(true);
    await h.ok('craft.sparkle', { itemId: r.itemId });
    expect((await h.run('craft.sparkle', { itemId: 'khong-co' })).ok).toBe(false);
    const drop = [...h.view().items.values()].find((i) => i.source !== 'CRAFT');
    if (drop) expect((await h.run('craft.sparkle', { itemId: drop.id })).ok).toBe(false);
    expect((await h.reopen()).view().items.get(r.itemId)!.sparkle).toBe(true);
  });
});

describe('save cũ', () => {
  it('nhân vật & món không có trường 3A vẫn hợp lệ, giá trị mặc định = 0 / không', async () => {
    const h = await harness(new MemoryStorage());
    const c = h.view().character;
    const old = { ...c } as Record<string, unknown>;
    delete old.kills;
    delete old.eliteKills;
    delete old.petDeeds;
    expect(CharacterRecord.safeParse(old).success).toBe(true);
    expect(monsterSticker(content, old as never, 'moss_wolf')!.have).toBe(0);
    expect(petStage(content, old as never, 'titach')).toBe(0);
    expect(albumTotals(content, old as never).owned).toBe(0);
  });
});
