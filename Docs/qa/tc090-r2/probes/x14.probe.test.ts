// Probe QA 0.9.0 R2 (Helen): TC-090-X-14. Hai "máy" (LocalGameService + MemoryStorage) đồng bộ qua SyncedAccountStore với api giả. Không phải mã sản phẩm.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from '@/services/local/LocalGameService';
import { LocalAccountStore } from './accountId';
import { ApiError, SyncedAccountStore, type AccountApi } from './accountServer';

const mem = () => { const m = new Map<string, string>(); return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) }; };
const srv = new Map<string, { name: string; save: object | null; updatedAt: number }>();
const api = {
  async create(name: string, save?: object, updatedAt?: number) { srv.set('K4821', { name, save: save ?? null, updatedAt: updatedAt ?? 1 }); return { id: 'K4821', name, updatedAt: updatedAt ?? 1 }; },
  async get(id: string) { const x = srv.get(id); if (!x) throw new ApiError(404, 'not_found'); return { id, ...x }; },
  async put(id: string, save: object, updatedAt: number) { const x = srv.get(id)!; if (updatedAt > x.updatedAt) { Object.assign(x, { save, updatedAt }); return { saved: true, updatedAt }; } return { saved: false, save: x.save!, updatedAt: x.updatedAt, name: x.name }; },
} as unknown as AccountApi;
async function machine() {
  const svc = new LocalGameService(new MemoryStorage(), getContent(), { allowDev: true });
  await svc.init();
  const bridge = {
    exportSave: async (c: string) => ({ save: JSON.parse(await svc.exportCharacter(c)) as object, updatedAt: (await svc.listCharacters()).find((x) => x.id === c)!.updatedAt }),
    importSave: async (s: object) => (await svc.importCharacter(JSON.stringify(s))).id,
  };
  const local = new LocalAccountStore(mem());
  return { svc, store: new SyncedAccountStore(local, api, bridge, mem()) };
}
const flagsOf = async (m: { svc: LocalGameService }, id: string) => Object.keys((JSON.parse(await m.svc.exportCharacter(id)) as { character: { flags: object } }).character.flags).filter((f) => f.startsWith('mapskin:'));
describe('QA090 R2 · TC-090-X-14', () => {
  it('A (0.9.0) chọn Neon + đồng bộ; B kéo về, chơi thêm (EXP), đồng bộ; A đồng bộ lại: cờ mapskin còn, không lỗi', async () => {
    const A = await machine(); const B = await machine(); const out: string[] = [];
    const c = await A.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'female' });
    await A.svc.openCharacter(c.id);
    await A.svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), flags: ['boss:moss_bear'] } as never);
    await A.svc.dispatch({ type: 'mapskin.choose', charId: c.id, requestId: newRequestId(), regionId: 'forest', skinId: 'neon' } as never);
    expect(await A.store.ensure(c.id, 'Kem')).toBe('K4821');
    out.push('1 A.sync=' + (await A.store.sync(c.id)) + ' A cờ=' + (await flagsOf(A, c.id)).join(','));
    const lg = await B.store.login('K4821'); expect(lg.ok).toBe(true);
    const bId = (lg as { charId: string }).charId;
    out.push('2 B.login ok; B cờ=' + (await flagsOf(B, bId)).join(','));
    await B.svc.openCharacter(bId);
    await B.svc.dispatch({ type: 'dev.grant', charId: bId, requestId: newRequestId(), exp: 400 } as never); // B chơi thêm: tiến độ cao hơn
    out.push('3 B.sync=' + (await B.store.sync(bId)));
    out.push('4 A.sync=' + (await A.store.sync(c.id)) + ' A cờ=' + (await flagsOf(A, c.id)).join(',') + ' | server cờ=' + Object.keys(((srv.get('K4821')!.save as { character?: { flags?: object } }).character?.flags) ?? {}).filter((f) => f.startsWith('mapskin:')).join(','));
    console.log('X14 ' + out.join(' || '));
    writeFileSync('/Users/harry/.claude/jobs/51cfd598/tmp/h306-out/x14-save.json', JSON.stringify(srv.get('K4821')!.save));
    expect(await flagsOf(A, c.id)).toContain('mapskin:forest:neon');
  });
  it('quan sát: A chọn Neon NHƯNG chưa đồng bộ, B (cùng bé) chơi thêm và đồng bộ trước, rồi A đồng bộ (cả hai đổi, B tiến độ cao hơn)', async () => {
    srv.clear();
    const A = await machine(); const B = await machine();
    const c = await A.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'female' });
    await A.svc.openCharacter(c.id);
    await A.svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), flags: ['boss:moss_bear'] } as never);
    await A.store.ensure(c.id, 'Kem');
    const lg = await B.store.login('K4821'); const bId = (lg as { charId: string }).charId;
    await A.svc.dispatch({ type: 'mapskin.choose', charId: c.id, requestId: newRequestId(), regionId: 'forest', skinId: 'neon' } as never);
    await B.svc.openCharacter(bId);
    await B.svc.dispatch({ type: 'dev.grant', charId: bId, requestId: newRequestId(), exp: 400 } as never);
    const rb = await B.store.sync(bId); const ra = await A.store.sync(c.id);
    console.log('X14B B.sync=' + rb + ' A.sync=' + ra + ' A cờ=[' + (await flagsOf(A, c.id)).join(',') + ']');
  });
});
