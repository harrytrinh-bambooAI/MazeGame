// K-250 · bộ đếm bảo đảm Huyền thoại theo từng nhân vật qua reward.claim (cờ `lootLive` bật).
import { getContent, type Content } from '@/content';
import { newRequestId } from '@/core/ids';
import { CharacterRecord } from '@/domain/records';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const base = getContent();
const live: Content = { ...base, loot: { ...base.loot, lootLive: true } };
const off: Content = { ...base, loot: { ...base.loot, lootLive: false } }; // K-251: app bật cờ trong loot.json
const PITY = { medium: 5, hard: 4, very_hard: 3 };
const top = (r: string) => r === 'legendary' || r === 'mythic';

describe('LOOT live · bộ đếm theo từng nhân vật (reward.claim)', () => {
  async function setup(content: Content) {
    const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
    await svc.init();
    const a = await svc.createCharacter({ name: 'A', classId: 'mage', gender: 'female' });
    const b = await svc.createCharacter({ name: 'B', classId: 'guardian', gender: 'male' });
    return { svc, a: a.id, b: b.id };
  }
  const claim = (charId: string, key: string, difficulty?: string) => ({
    type: 'reward.claim', charId, requestId: newRequestId(),
    source: { kind: 'boss', key, bossId: 'moss_bear', regionId: 'forest', level: 10, ...(difficulty ? { difficulty } : {}) },
  });

  it('mỗi bé đếm riêng, nhận lặp không đếm đôi, đủ N thì rơi Huyền thoại và về 0', async () => {
    const { svc, a, b } = await setup(live);
    await svc.openCharacter(a);
    const need = PITY.very_hard;
    let sawGuarantee = false;
    for (let i = 0; i < need; i++) {
      const r = await svc.dispatch<{ pity?: { count: number; need: number; guaranteed: boolean }; items: { rarity: string }[] }>(claim(a, `A${i}`, 'very_hard'));
      if (!r.ok) throw new Error(r.error.message);
      expect(r.value.pity!.need).toBe(need);
      if (r.value.items.some((x) => top(x.rarity))) {
        sawGuarantee = true;
        expect(svc.view(a)!.character.bossPity).toBe(0);
        break;
      }
      expect(svc.view(a)!.character.bossPity).toBe(i + 1);
    }
    expect(sawGuarantee || (svc.view(a)!.character.bossPity ?? 0) < need).toBe(true);
    // nhận lặp cùng khóa: không đếm đôi
    const before = svc.view(a)!.character.bossPity;
    await svc.dispatch(claim(a, 'A0', 'very_hard'));
    expect(svc.view(a)!.character.bossPity).toBe(before);
    // bé B chưa hạ boss: bộ đếm riêng, vẫn 0/vắng
    await svc.openCharacter(b);
    expect(svc.view(b)!.character.bossPity ?? 0).toBe(0);
    const rb = await svc.dispatch<{ pity?: { count: number } }>(claim(b, 'B0', 'very_hard'));
    expect(rb.ok && rb.value.pity!.count).toBeLessThanOrEqual(1);
  });

  it('qua reward.claim: không có chuỗi ≥ N lần hạ liên tiếp thiếu Huyền thoại', async () => {
    const { svc, a } = await setup(live);
    await svc.openCharacter(a);
    // Đường ghi thật: hạ boss Khó nhiều lần, không bao giờ có chuỗi ≥ N lần liên tiếp không Huyền thoại.
    let run = 0, maxRun = 0;
    for (let i = 0; i < 60; i++) {
      const r = await svc.dispatch<{ items: { rarity: string }[] }>(claim(a, `Z${i}`, 'very_hard'));
      if (!r.ok) throw new Error(r.error.message);
      run = r.value.items.some((x) => top(x.rarity)) ? 0 : run + 1;
      maxRun = Math.max(maxRun, run);
    }
    expect(maxRun).toBeLessThanOrEqual(PITY.very_hard - 1);
  });

  it('save cũ (không có bossPity) đọc được; cờ tắt không ghi bộ đếm và không trả pity', async () => {
    const { svc, a } = await setup(off);
    await svc.openCharacter(a);
    const rec = { ...svc.view(a)!.character };
    delete (rec as { bossPity?: number }).bossPity;
    expect(CharacterRecord.safeParse(rec).success).toBe(true);
    const r = await svc.dispatch<{ pity?: unknown }>(claim(a, 'off1'));
    expect(r.ok && r.value.pity).toBeUndefined();
    expect(svc.view(a)!.character.bossPity).toBeUndefined();
  });
});
