// K-251231-936 (B2): ghi lỗi (máy đầy) lúc nâng bản lưu không phải là dữ liệu hỏng; chỉ bé hỏng mới lấy bản sao.
import { getContent } from '@/content';
import { SAVE_VERSION } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const content = getContent();
let clock = 1_000;
const now = () => ++clock;

/** Hai bé, một bản sao lưu chụp lúc chưa có vàng, sau đó mỗi bé thêm vàng; kho mang số `version`. */
async function machine(version: number) {
  const disk = new MemoryStorage();
  const svc = new LocalGameService(disk, content, { allowDev: true, now });
  await svc.init();
  const ids: string[] = [];
  for (const name of ['Kem', 'Bơ']) ids.push((await svc.createCharacter({ name, classId: 'guardian', gender: 'male' })).id);
  await svc.backupNow();
  for (const [i, charId] of ids.entries()) {
    await svc.openCharacter(charId);
    await svc.dispatch({ type: 'dev.grant', charId, requestId: `g${i}`, gold: 7 });
  }
  await disk.setMeta('saveVersion', version);
  return { disk, ids };
}

async function reopen(disk: MemoryStorage) {
  const svc = new LocalGameService(disk, content, { allowDev: true, now });
  const events: string[] = [];
  svc.onEvent((e) => events.push(e.type));
  await svc.init();
  return events;
}
const gold = async (disk: MemoryStorage) => (await disk.listCharacters()).map((c) => c.gold).sort();
const full = () => Promise.reject(new Error('QuotaExceededError'));

describe('ghi lỗi lúc nâng bản lưu', () => {
  it.each([4, 5])('số %i → hiện tại: không cần ghi lại cả kho, không bé nào bị lùi', async (v) => {
    const { disk } = await machine(v);
    disk.replaceAll = full;
    expect(await reopen(disk)).toEqual([]);
    expect(await gold(disk)).toEqual([7, 7]);
    expect(await disk.getMeta('saveVersion')).toBe(SAVE_VERSION);
  });

  it('bước có đổi dữ liệu mà ghi lỗi: giữ nguyên kho và số cũ, lần mở sau làm lại', async () => {
    const { disk, ids } = await machine(2);
    disk.replaceAll = full;
    expect(await reopen(disk)).toEqual([]);
    expect(await gold(disk)).toEqual([7, 7]);
    expect(await disk.getMeta('saveVersion')).toBe(2);
    for (const id of ids) expect(await disk.getMeta(`autoRestored:${id}`)).toBeUndefined();
  });

  it('một bé hỏng: chỉ bé đó lấy bản sao', async () => {
    const { disk, ids } = await machine(4);
    const [bad] = (await disk.listCharacters()).filter((c) => c.id === ids[0]);
    await disk.commit([{ store: 'characters', op: 'put', value: { ...bad!, level: -5 } }]);
    expect(await reopen(disk)).toEqual(['save.restored']);
    const after = new Map((await disk.listCharacters()).map((c) => [c.id, c.gold]));
    expect([after.get(ids[0]!), after.get(ids[1]!)]).toEqual([0, 7]);
  });
});
