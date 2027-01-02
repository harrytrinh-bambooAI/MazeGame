// K-260101-396 (cổng G16): bản lưu do MÃ 1.0.3 tạo (b212b94e) mở trên bản lùi này, chơi, lưu, xuất lại không mất gì.
import { IDBFactory } from 'fake-indexeddb';
import { writeFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { LocalGameService } from '@/services/local/LocalGameService';
import fixture from '@/services/local/fixtures/save-v103-rollback.json';
import { NO_INPUT } from '@/sim/types';
import { resolveLevel } from '@/sim/resolveLevel';
import { World, type WorldSnapshot } from '@/sim/world';
import { IdbStorage } from '@/storage/idbStorage';
import type { SaveData } from '@/storage/types';
import { App } from '@/app/App';
import { getPotionPick } from '@/app/potionPick';

const content = getContent();
const data = fixture.data as unknown as SaveData;
const local = new Map<string, string>(Object.entries(fixture.local));

/** Mọi bản ghi `a` có trong 1.0.3 vẫn còn trong `b`: không mất bé, đồ, cờ, vàng, cấp, ô đang mặc. */
function nothingLost(a: SaveData, b: SaveData) {
  for (const c of a.characters) {
    const d = b.characters.find((x) => x.id === c.id)!;
    expect(d).toMatchObject({ name: c.name, classId: c.classId, gender: c.gender, equipment: c.equipment });
    expect(d.level).toBeGreaterThanOrEqual(c.level);
    expect(d.gold).toBeGreaterThanOrEqual(c.gold);
    expect(d.flags).toMatchObject(c.flags);
    for (const r of c.unlockedRegions) expect(d.unlockedRegions).toContain(r);
  }
  for (const i of a.items) expect(b.items).toContainEqual(i);
  for (const s of a.stacks) expect(b.stacks).toContainEqual(s);
}

describe('bản lùi mở bản lưu 1.0.3', () => {
  beforeEach(() => {
    vi.stubGlobal('location', new URL('http://localhost/'));
    vi.stubGlobal('localStorage', { getItem: (k: string) => local.get(k) ?? null, setItem: (k: string, v: string) => void local.set(k, v), removeItem: (k: string) => void local.delete(k) });
  });

  it('mở, vào lại lượt, chơi, lưu, xuất: không mất gì', async () => {
    const factory = new IDBFactory();
    // lược đồ IndexedDB của hai bản giống nhau (3 bước); đặt saveVersion 6 như 1.0.3 để lại
    let storage = await IdbStorage.open('rb', factory);
    await storage.replaceAll(structuredClone(data));
    await storage.setMeta('saveVersion', 6);
    storage.close();
    storage = await IdbStorage.open('rb', factory);
    const service = new LocalGameService(storage, content, { allowDev: false });
    const events: string[] = [];
    service.onEvent((e) => void events.push(e.type));
    await service.init();
    expect(events).toEqual([]);
    expect(service.newerData).toBeFalsy();
    expect((await service.listCharacters()).length).toBe(data.characters.length);
    nothingLost(data, await storage.exportData());

    const app = new App(service, content, 'idb', false);
    const started: { levelId: string; resume?: { runId: string; state: unknown } }[] = [];
    app.bus.on('startLevel', (e) => void started.push(e as never));
    let seen = 0;
    for (const m of data.mazes) {
      const c = data.characters.find((x) => x.id === m.charId)!;
      started.length = 0;
      await app.resumeMaze(c.id);
      expect(started).toHaveLength(1);
      const { levelId, resume } = started[0]!;
      if (m.levelId.includes('|s=coop_')) {
        // bốn nhiệm vụ đội mới: bỏ lượt, vào màn mới
        expect([levelId, resume]).toEqual(['forest_01', undefined]);
      } else {
        expect([levelId, resume?.runId]).toEqual([m.levelId, m.runId]);
        seen++;
      }
      // chơi: dựng World thật, khôi phục nếu còn lượt, đi một đoạn, lưu lượt dở
      const lv = service.view(c.id)!.character.level;
      const w = new World(resolveLevel(content, levelId, lv).level, content, { seed: 'run', heroStats: referenceHeroStats(content, c.classId, lv) });
      if (resume) w.restore(resume.state as WorldSnapshot);
      for (let i = 0; i < 60; i++) w.step([{ ...NO_INPUT, mx: 1 }]);
      await app.saveMaze(levelId, resume?.runId ?? `rb-${c.name}`, w.snapshot());
      // hai ô vật phẩm của 1.0.3: bản lùi đọc ra bình máu, không ghi đè lựa chọn đã lưu
      expect(getPotionPick(c.id)).toBe('hp_potion');
    }
    expect(seen).toBe(1);
    expect(Object.fromEntries(local)).toMatchObject(fixture.local);
    const out = await storage.exportData();
    nothingLost(data, out);
    expect(out.mazes).toHaveLength(data.mazes.length);
    expect(await storage.getMeta('saveVersion')).toBe(6);
    if (process.env['ROLLBACK_OUT']) writeFileSync(process.env['ROLLBACK_OUT'], JSON.stringify({ data: out, local: Object.fromEntries(local) }));
  });
});
