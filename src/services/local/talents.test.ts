// US-091-8 · AC-091-8-1, 8-2, 8-3, 8-6, 8-7, 8-8, FC-091-8-10 + US-091-9 (ghi ⭐ sau ván) + US-091-11 AC-5 (tẩy → chiêu lớn rời ô): lệnh talent.* và lưu cờ.
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { newRequestId } from '@/core/ids';
import { kitLoadoutIds } from '@/domain/character/classKit';
import { masteryFlag } from '@/domain/character/mastery';
import { storyFlag } from '@/domain/story/story';
import { readBundle } from '@/storage/saveBundle';
import { MemoryStorage } from '@/storage/memoryStorage';
import { talentLaneOf, talentLaneTier } from '@/domain/character/talents';
import { LocalGameService } from './LocalGameService';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const L = 'khien_day_len';
const allQuests = [10, 20, 30, 40].map((x) => storyFlag(`TL-guardian-${x}`));

async function setup(content = live, classId: ClassId = 'guardian', storage = new MemoryStorage()) {
  const svc = new LocalGameService(storage, content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'Bé', classId, gender: 'female' });
  await svc.openCharacter(c.id);
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd });
  const grant = (args: Record<string, unknown>) => run({ type: 'dev.grant', ...args });
  const char = () => svc.view(c.id)!.character;
  return { svc, storage, run, grant, char, id: c.id };
}

describe('lệnh talent.*', () => {
  it('AC-091-8-1 · mua nút đầu Lối ghi đúng cờ, tải lại còn, nghề khác không đổi', async () => {
    const t = await setup();
    await t.grant({ exp: 50_000_000, flags: [allQuests[0]!] });
    expect((await t.run({ type: 'talent.buy', nodeId: 'loi1.1' })).ok).toBe(true);
    expect(t.char().flags['tal:guardian:loi1.1']).toBe(true);
    expect(Object.keys(t.char().flags).filter((f) => f.startsWith('tal:') && !f.startsWith('tal:guardian:'))).toEqual([]);
    const svc2 = new LocalGameService(t.storage, live, { allowDev: true });
    await svc2.init();
    expect((await svc2.openCharacter(t.id)).character.flags['tal:guardian:loi1.1']).toBe(true);
  });

  it('mua bị từ chối đúng lý do và không đổi cờ', async () => {
    const t = await setup();
    const r = await t.run({ type: 'talent.buy', nodeId: 'loi1.2' });
    expect(r.ok).toBe(false);
    expect(Object.keys(t.char().flags).some((f) => f.startsWith('tal:'))).toBe(false);
    await t.grant({ exp: 50_000_000, flags: allQuests });
    expect((await t.run({ type: 'talent.buy', nodeId: 'loi1.1' })).ok).toBe(true);
    const dup = await t.run({ type: 'talent.buy', nodeId: 'loi1.1' });
    expect(!dup.ok && dup.error.code).toBe('ALREADY');
  });

  it('AC-091-8-2 / 8-3 · tẩy ở Làng miễn phí, giữ T0 + ⭐ + vàng; ngoài Làng bị từ chối', async () => {
    const t = await setup();
    await t.grant({ exp: 50_000_000, flags: [...allQuests, masteryFlag('guardian', L, 2)] });
    await t.run({ type: 'talent.pick', laneId: L, levelId: 'village' });
    for (const id of ['loi1.1', 'loi1.2']) expect((await t.run({ type: 'talent.buy', nodeId: id })).ok).toBe(true);
    const gold = t.char().gold;
    for (const where of ['gen:forest:7|s=1', 'boss:forest', 'crystal_mine']) expect((await t.run({ type: 'talent.respec', levelId: where })).ok).toBe(false);
    expect(t.char().flags['tal:guardian:loi1.2']).toBe(true);
    expect((await t.run({ type: 'talent.respec', levelId: 'village' })).ok).toBe(true);
    const f = t.char().flags;
    expect(Object.keys(f).filter((k) => k.startsWith('tal:'))).toEqual([`tal:guardian:${L}.t0`]);
    expect(f[masteryFlag('guardian', L, 2)]).toBe(true);
    expect(t.char().gold).toBe(gold);
  });

  it('AC-092-5-3 / 5-4 · sau đổi Lối chỉ cỗ máy của Lối đang chọn chạy, theo tầng đã mua của Lối đó', async () => {
    const B = 'giao_xuyen_nay';
    const t = await setup();
    await t.grant({ exp: 50_000_000, flags: allQuests });
    for (const id of ['loi1.1', 'loi1.2']) await t.run({ type: 'talent.buy', nodeId: id });
    await t.run({ type: 'talent.buy', nodeId: 'loi2.1' });
    // cỗ máy (engineLoadoutOf, src/sim) lấy đúng hai số này: Lối đang chọn + tầng thật của Lối đó (L5: ≥ 2 nút → T3; 1 nút giá 1 → T2)
    const ld = () => {
      const id = talentLaneOf(live, 'guardian', t.char().flags)!;
      return { id, t: talentLaneTier(live, 'guardian', id, t.char().flags) };
    };
    // `live` ở tệp này bật t4Live: đạt T3 theo nút + xong TL-guardian-40 → T4 tự mở (PD-680 / 682, AC-097G-5-2).
    expect([ld().id, ld().t]).toEqual([L, 4]);
    // Khoá T4 (PD-516, dữ liệu phát hành 0.9.7): cùng cờ đó chỉ tới T3.
    const locked = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: false } });
    expect(talentLaneTier(locked, 'guardian', L, t.char().flags)).toBe(3);
    await t.run({ type: 'talent.pick', laneId: B, levelId: 'village' });
    expect([ld().id, ld().t]).toEqual([B, 2]);
    // tẩy điểm hoàn điểm cả hai Lối, T0 Lối đang chọn giữ
    await t.run({ type: 'talent.respec', levelId: 'village' });
    expect(Object.keys(t.char().flags).filter((k) => k.startsWith('tal:'))).toEqual([`tal:guardian:${B}.t0`]);
  });

  it('AC-092-5-1 / 5-3 · đổi Lối ở Làng: xoá T0 cũ, ghi T0 mới, tầng đã mua + ⭐ cả hai Lối giữ, miễn phí; ngoài Làng từ chối', async () => {
    const B = 'giao_xuyen_nay';
    const t = await setup();
    await t.grant({ exp: 50_000_000, flags: [...allQuests, masteryFlag('guardian', L, 2), masteryFlag('guardian', B, 1)] });
    await t.run({ type: 'talent.pick', laneId: L, levelId: 'village' });
    for (const id of ['loi1.1', 'loi1.2']) await t.run({ type: 'talent.buy', nodeId: id });
    await t.run({ type: 'talent.buy', nodeId: 'loi2.1' });
    const gold = t.char().gold;
    const t0 = (lane: string) => t.char().flags[`tal:guardian:${lane}.t0`];
    expect(t0(L)).toBe(true);
    for (const where of ['gen:forest:7|s=1', 'boss:forest', 'crystal_mine']) expect((await t.run({ type: 'talent.pick', laneId: B, levelId: where })).ok).toBe(false);
    expect(t0(B)).toBeUndefined();
    expect((await t.run({ type: 'talent.pick', laneId: B, levelId: 'village' })).ok).toBe(true);
    expect([t0(L), t0(B)]).toEqual([undefined, true]);
    const f = t.char().flags;
    for (const k of ['loi1.1', 'loi1.2', 'loi2.1']) expect(f[`tal:guardian:${k}`]).toBe(true);
    expect([f[masteryFlag('guardian', L, 2)], f[masteryFlag('guardian', B, 1)]]).toEqual([true, true]);
    expect(t.char().gold).toBe(gold);
    // đổi lại + đổi nhiều lần không giới hạn, không phạt
    expect((await t.run({ type: 'talent.pick', laneId: L, levelId: 'village' })).ok).toBe(true);
    expect([t0(L), t0(B)]).toEqual([true, undefined]);
    // đi qua định dạng save (đường cờ giống tẩy điểm): cờ T0 đã xoá không sống lại
    const text = await t.svc.exportSave();
    const s2 = new LocalGameService(new MemoryStorage(), live, { allowDev: true });
    await s2.init();
    await s2.importSave(text);
    const v = await s2.openCharacter(t.id);
    expect([v.character.flags[`tal:guardian:${L}.t0`], v.character.flags[`tal:guardian:${B}.t0`]]).toEqual([true, undefined]);
  });

  it('AC-092-5-1 · đổi Lối khi cờ tắt: từ chối; chọn đúng Lối đang chọn ngoài Làng: không đổi gì (không lỗi)', async () => {
    const B = 'giao_xuyen_nay';
    const o = await setup(off);
    expect((await o.run({ type: 'talent.pick', laneId: B, levelId: 'village' })).ok).toBe(false);
    const t = await setup();
    expect((await t.run({ type: 'talent.pick', laneId: L, levelId: 'boss:forest' })).ok).toBe(true);
    expect((await t.run({ type: 'talent.pick', laneId: 'khong_co', levelId: 'village' })).ok).toBe(false);
  });

  it('AC-091-8-8 · cờ tắt: lệnh từ chối, cờ có sẵn giữ nguyên trong save', async () => {
    const t = await setup(off);
    await t.grant({ exp: 50_000_000, flags: [allQuests[0]!, 'tal:guardian:loi1.1', masteryFlag('guardian', L, 3)] });
    for (const cmd of [{ type: 'talent.buy', nodeId: 'loi1.2' }, { type: 'talent.respec', levelId: 'village' }, { type: 'talent.mastery', counts: { [L]: 1e6 } }])
      expect((await t.run(cmd)).ok).toBe(false);
    expect(t.char().flags['tal:guardian:loi1.1']).toBe(true);
    expect(t.char().flags[masteryFlag('guardian', L, 3)]).toBe(true);
  });

  it('AC-091-9 · talent.mastery chỉ tăng ⭐ Lối của nghề mình, có trần mỗi ván, không giảm', async () => {
    const t = await setup();
    const r1 = await t.run<{ stars: number }>({ type: 'talent.mastery', counts: { [L]: 1e6, set_nhay: 1e6 } });
    expect(r1.ok && r1.value.stars).toBe(1);
    expect(Object.keys(t.char().flags).filter((f) => f.startsWith('mastery:'))).toEqual([masteryFlag('guardian', L, 1)]);
    const r2 = await t.run<{ stars: number }>({ type: 'talent.mastery', counts: { [L]: 0 } });
    expect(r2.ok && r2.value.stars).toBe(1);
  });

  it('AC-091-11-5 · tẩy: chiêu lớn gắn ô rời ô, ô không rỗng', async () => {
    const t = await setup();
    await t.grant({ exp: 50_000_000, flags: [...allQuests, 'kitslot:1:tal_he1_f0'] });
    await t.run({ type: 'talent.buy', nodeId: 'he1.f0' });
    await t.run({ type: 'talent.respec', levelId: 'village' });
    expect(Object.keys(t.char().flags).some((f) => f.startsWith('kitslot:1:tal_'))).toBe(false);
    expect(kitLoadoutIds(live, 'guardian', t.char().level, t.char().flags).every((x) => x !== null)).toBe(true);
  });

  it('FC-091-8-10 · cờ chỉ true, không dữ liệu cá nhân, tên cờ theo khuôn', async () => {
    const t = await setup();
    await t.grant({ exp: 50_000_000, flags: allQuests });
    await t.run({ type: 'talent.buy', nodeId: 'loi1.1' });
    await t.run({ type: 'talent.mastery', counts: { [L]: 1e6 } });
    for (const [k, v] of Object.entries(t.char().flags)) if (/^(tal|mastery):/.test(k)) {
      expect(v).toBe(true);
      expect(k).toMatch(/^(tal:[a-z]+:[a-z0-9_]+\.[a-z0-9]+|mastery:[a-z]+:[a-z_]+:[1-5])$/);
    }
  });
});

describe('save cũ ⇄ mới (migration, round-trip)', () => {
  it('AC-091-8-6 · save 0.9.0 (không cờ tal / mastery) mở với TALENT_LIVE bật: cây trống, 0 điểm (điểm theo mốc Thử Luyện), mọi nút khoá tới khi xong Thử Luyện, ⭐ 0, đồ giữ nguyên', async () => {
    const old = await setup(off); // 0.9.0 = không có cờ mới
    await old.grant({ exp: 50_000_000 });
    const before = old.char();
    expect(before.level).toBeGreaterThanOrEqual(40);
    const text = await old.svc.exportSave();
    const storage = new MemoryStorage();
    const svc = new LocalGameService(storage, live, { allowDev: true });
    await svc.init();
    await svc.importSave(text);
    const v = await svc.openCharacter(old.id);
    expect({ gold: v.character.gold, level: v.character.level, flags: v.character.flags }).toEqual({ gold: before.gold, level: before.level, flags: before.flags });
    const { talentSpend, talentTreeOf, talentOwned } = await import('@/domain/character/talents');
    const s = talentSpend(live, talentTreeOf(live, 'guardian')!, talentOwned(live, 'guardian', v.character.flags), v.character.level, v.character.flags);
    expect([s.spent, s.left]).toEqual([0, 0]);
    expect(s.nodes.filter((n) => n.tier > 0).every((n) => n.state === 'quest' || n.state === 'prev' || n.state === 'lock')).toBe(true);
    expect(s.nodes.find((n) => n.id === 'loi1.1')!.state).toBe('quest'); // cấp 40+ vẫn không tự mở
  });

  it('AC-091-8-7 · save 0.9.1 có cờ tal / mastery: đi qua định dạng save (không đổi từ v0.9.0) vẫn đủ cờ', async () => {
    const t = await setup();
    await t.grant({ exp: 50_000_000, flags: allQuests });
    await t.run({ type: 'talent.buy', nodeId: 'loi1.1' });
    await t.run({ type: 'talent.mastery', counts: { [L]: 1e6 } });
    const want = Object.keys(t.char().flags).filter((f) => /^(tal|mastery):/.test(f)).sort();
    expect(want.length).toBe(2);
    // v2 → (app 0.9.0 cùng schema records / saveBundle, tệp không đổi từ v0.9.0) → v2
    const text = await t.svc.exportSave();
    const data = readBundle(JSON.parse(text));
    expect(data.characters[0]!.flags['tal:guardian:loi1.1']).toBe(true);
    const s2 = new LocalGameService(new MemoryStorage(), off, { allowDev: true }); // app "cũ": không biết cờ
    await s2.init();
    await s2.importSave(text);
    const text2 = await s2.exportSave();
    const s3 = new LocalGameService(new MemoryStorage(), live, { allowDev: true });
    await s3.init();
    await s3.importSave(text2);
    expect(Object.keys((await s3.openCharacter(t.id)).character.flags).filter((f) => /^(tal|mastery):/.test(f)).sort()).toEqual(want);
  });
});
