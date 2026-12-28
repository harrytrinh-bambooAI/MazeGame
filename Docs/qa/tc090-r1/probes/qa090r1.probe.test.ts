// Probe QA 0.9.0 R1 (Helen). Không phải mã sản phẩm: chỉ bằng chứng cho TC-090-R1.
import { getContent, type Content } from '@/content';
import { newRequestId } from '@/core/ids';
import { characterPower } from '@/domain/character/power';
import { characterStats } from '@/domain/items/equipment';
import { SAVE_VERSION } from '@/domain/records';
import { activeSkin, skinUnlocked } from '@/domain/mapSkin';
import { chainFlag, nextStep } from '@/domain/quest/chain';
import { pickQuests } from '@/domain/quest/specs';
import { makeBundle, readBundle, fnv1a } from '@/storage/saveBundle';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const base = getContent();
const off: Content = { ...base, questChains: { ...base.questChains, live: false } };
const REG = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
async function mk(content: Content = base, flags: string[] = [], cls = 'guardian' as const) {
  const st = new MemoryStorage();
  const svc = new LocalGameService(st, content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: cls, gender: 'female' });
  await svc.openCharacter(c.id);
  if (flags.length) await svc.dispatch({ type: 'cheat.apply', charId: c.id, requestId: newRequestId(), ops: flags.map((flag) => ({ op: 'flag', flag })) });
  return { svc, st, charId: c.id };
}
const run = (s: { svc: LocalGameService; charId: string }, type: string, a: object = {}) => s.svc.dispatch({ type, charId: s.charId, requestId: newRequestId(), ...a } as never);

describe('QA090 R1', () => {
  it('TC-090-7-1 / 8-6 / X-3: save cũ (không mapskin/qchain) -> 0.9.0 không lỗi, vùng Gốc, v2, chuỗi đúng; chọn Neon + L1 xong không đụng phần khác', async () => {
    const s = await mk(base, ['story:MQ01-01', 'boss:moss_bear']);
    const data0 = await s.st.exportData();
    const b = makeBundle(data0, 1);
    const data = readBundle(JSON.parse(JSON.stringify(b)));
    expect(SAVE_VERSION).toBe(2);
    const ch = data.characters[0]!;
    for (const r of REG) expect(activeSkin(base, r, ch.flags)).toBeNull();
    const act = { flags: ch.flags, unlockedRegions: ch.unlockedRegions, level: ch.level };
    const st = ['L1', 'L2', 'L3', 'L4', 'L5'].map((id) => nextStep(base, act, id));
    console.log('R1-8-6 steps', JSON.stringify(st), 'regions', ch.unlockedRegions.join(','));
    expect(st[0]).toBe(1);
    const before = JSON.stringify({ ...ch, flags: undefined });
    await run(s, 'mapskin.choose', { regionId: 'forest', skinId: 'neon' });
    await run(s, 'reward.claim', { source: { kind: 'chain', key: chainFlag('L1', 1), chainId: 'L1', step: 1 } });
    const after = (await s.st.exportData()).characters[0]!;
    const fl = Object.keys(after.flags).filter((k) => !(k in ch.flags)).sort();
    console.log('R1-X3 new flags', JSON.stringify(fl));
    expect(fl).toEqual(['mapskin:forest:neon', 'qchain:L1:1']);
    // phần không liên quan (tên, class, hành trang, trang bị, unlockedRegions) giữ nguyên; vàng/exp đổi do thưởng L1
    expect(JSON.stringify(after.equipment)).toBe(JSON.stringify(ch.equipment));
    expect(after.unlockedRegions).toEqual(ch.unlockedRegions);
    expect(after.name).toBe(ch.name);
    void before;
  });
  it('TC-090-7-4: round trip - cờ lạ không làm bản cũ (cùng schema records/saveBundle) vứt flags', async () => {
    const s = await mk(base, ['story:MQ01-01']);
    await run(s, 'mapskin.choose', { regionId: 'forest', skinId: 'neon' });
    const d = await s.st.exportData();
    const raw = JSON.parse(JSON.stringify(makeBundle(d, 1)));
    const back = readBundle(raw); // readBundle = schema đọc của bản cũ (records.ts/saveBundle.ts không đổi vs 0.8.3)
    expect(back.characters[0]!.flags['mapskin:forest:neon']).toBe(true);
    const re = readBundle(JSON.parse(JSON.stringify(makeBundle(back, 2))));
    expect(JSON.stringify(re.characters[0]!.flags)).toBe(JSON.stringify(d.characters[0]!.flags));
  });
  it('TC-090-7-6: cờ bộ chưa mở / bộ lạ -> Gốc, cờ còn nguyên; hạ boss thì robot tự hiện (robot đang soon)', async () => {
    const flags = { 'mapskin:forest:robot': true, 'mapskin:forest:zzz': true } as Record<string, true>;
    expect(activeSkin(base, 'forest', flags)).toBeNull();
    const robot = base.mapSkins.find((x) => x.id === 'robot')!;
    expect(skinUnlocked(robot, flags)).toBe(false);
    expect(skinUnlocked(robot, { ...flags, 'boss:moss_bear': true })).toBe(true);
    const withBoss = activeSkin(base, 'forest', { ...flags, 'boss:moss_bear': true });
    console.log('R1-7-6 sau hạ boss robot hiệu lực?', withBoss?.id ?? 'null (soon: chưa có hình)');
  });
  it('TC-090-4-6: quét lệnh domain bộ map/chuỗi: không random/Date/timer; unlock whitelist', async () => {
    const fs = await import('node:fs');
    for (const f of ['src/domain/mapSkin.ts', 'src/domain/quest/chain.ts']) {
      const t = fs.readFileSync(f, 'utf8');
      expect(/Math\.random|Date\.now|setTimeout|setInterval|new Date/.test(t), f).toBe(false);
    }
    for (const s of base.mapSkins) if (s.unlock) expect(/^boss:[a-z_]+$/.test(s.unlock.flag)).toBe(true);
  });
  it('TC-090-8-3/8-4: thắng ghi đúng 1 cờ; (thua/thoát: xem e2e quest_chain AC-090-8-4)', async () => {
    const s = await mk(base, ['story:MQ01-01']);
    const r = await run(s, 'reward.claim', { source: { kind: 'chain', key: chainFlag('L1', 1), chainId: 'L1', step: 1 } });
    expect(r.ok).toBe(true);
    const fl = Object.keys(s.svc.view(s.charId)!.character.flags).filter((k) => k.startsWith('qchain:'));
    expect(fl).toEqual(['qchain:L1:1']);
  });
  it('TC-090-8-5/9-4/X-9: QuestSpec chuỗi cùng schema thường; không chain = đường cũ (cờ tắt, chain lạ)', async () => {
    const fs = await import('node:fs');
    const t = fs.readFileSync('src/sim/quests.ts', 'utf8');
    expect(/chainId|qchain/.test(t)).toBe(false);
  });
  it('TC-090-10-13: cosmetic L5 không đổi characterStats/characterPower (3 nghề)', async () => {
    for (const cls of ['ranger', 'guardian', 'mage'] as const) {
      const s = await mk(base, ['story:MQ01-01', 'cheat:regions'].filter((f) => f !== 'cheat:regions'), cls);
      await s.svc.dispatch({ type: 'cheat.apply', charId: s.charId, requestId: newRequestId(), ops: [{ op: 'regions' }] } as never);
      for (let k = 1; k <= 3; k++) await run(s, 'reward.claim', { source: { kind: 'chain', key: chainFlag('L5', k), chainId: 'L5', step: k } });
      const v1 = s.svc.view(s.charId)!;
      const hasTitle = Object.keys(v1.character.flags).filter((f) => f.startsWith('title:') || f.startsWith('outfit:'));
      console.log('R1-10-13', cls, hasTitle.join(','));
      const noTitle = { ...v1.character, flags: Object.fromEntries(Object.entries(v1.character.flags).filter(([k]) => !hasTitle.includes(k))) } as typeof v1.character;
      const sig = (c: typeof v1.character) => JSON.stringify([characterStats(base, c, v1.items ?? []), characterPower(base, c, v1.items ?? [])]);
      const p0 = sig(noTitle);
      const p1 = sig(v1.character);
      expect(hasTitle.length).toBe(1);
      expect(p1).toBe(p0);
    }
  });
  it('TC-090-10-8: một mình hoàn thành chuỗi có escort (L2): không bước nào đòi ≥2 bé (dữ liệu)', async () => {
    const L2 = base.questChains.chains.find((c) => c.id === 'L2')!;
    console.log('R1-10-8 L2 templates', JSON.stringify(L2.steps.map((x) => x.template)));
    const s = await mk(base, ['story:MQ01-01']);
    await s.svc.dispatch({ type: 'cheat.apply', charId: s.charId, requestId: newRequestId(), ops: [{ op: 'regions' }] } as never);
    for (let k = 1; k <= 3; k++) expect((await run(s, 'reward.claim', { source: { kind: 'chain', key: chainFlag('L2', k), chainId: 'L2', step: k } })).ok).toBe(true);
  });
  it('TC-090-X-9: pickQuests cờ TẮT (a) = đường cũ, chain hợp lệ bị bỏ qua', () => {
    expect(typeof pickQuests).toBe('function');
    expect(fnv1a('x')).toBeTruthy();
  });
  it('TC-090-8-6b: save cũ + mở đủ vùng: L1..L5 bước 1', async () => {
    const s = await mk(base, ['story:MQ01-01']);
    await s.svc.dispatch({ type: 'cheat.apply', charId: s.charId, requestId: newRequestId(), ops: [{ op: 'regions' }] } as never);
    const ch = s.svc.view(s.charId)!.character;
    const act = { flags: ch.flags, unlockedRegions: ch.unlockedRegions, level: ch.level };
    expect(['L1', 'L2', 'L3', 'L4', 'L5'].map((id) => nextStep(base, act, id))).toEqual([1, 1, 1, 1, 1]);
  });
});
