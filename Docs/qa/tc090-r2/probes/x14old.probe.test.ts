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

describe('QA090 R2 · TC-090-X-14 (máy cũ 0.8.4 thật)', () => {
  it('B (0.8.4) kéo save có cờ mapskin từ máy chủ, chơi thêm, đẩy lại: cờ vẫn còn trong save máy chủ', async () => {
    const blob = JSON.parse(readFileSync('/Users/harry/.claude/jobs/51cfd598/tmp/h306-out/x14-save.json', 'utf8')) as { character: { id: string; flags: Record<string, true> } };
    srv.set('K4821', { name: 'Kem', save: blob, updatedAt: 500 });
    const B = await machine();
    const lg = await B.store.login('K4821'); expect(lg.ok).toBe(true);
    const id = (lg as { charId: string }).charId;
    const f1 = await flagsOf(B, id);
    await B.svc.openCharacter(id);
    await B.svc.dispatch({ type: 'dev.grant', charId: id, requestId: newRequestId(), exp: 9000 } as never);
    const r = await B.store.sync(id);
    const server = Object.keys(((srv.get('K4821')!.save as { character: { flags: object } }).character.flags)).filter((f) => f.startsWith('mapskin:'));
    console.log('X14OLD B.import cờ=' + f1.join(',') + ' || B.sync=' + r + ' || server cờ=' + server.join(',') + ' updatedAt=' + srv.get('K4821')!.updatedAt);
    expect(f1).toContain('mapskin:forest:neon');
    expect(server).toContain('mapskin:forest:neon');
  });
});
