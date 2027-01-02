// K-260101-331 (V-1 của K-320; bản lùi K-260101-396): lượt dở loại máy này không biết (lùi bản, máy khác mới hơn) → bỏ lượt đó, giữ bé / đồ / vàng, không ném lỗi.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { App } from './App';

const content = getContent();

describe('resumeMaze với lượt dở lạ', () => {
  beforeEach(() => void vi.stubGlobal('location', new URL('http://localhost/')));
  it.each([
    ['nhiệm vụ đội Xe Mỏ', 'gen:crystal_mine:abc12345|s=coop_mine'],
    ['nhiệm vụ đội Đầm Sương', 'gen:mist_swamp:abc12345|s=coop_swamp'],
    ['nhiệm vụ đội Thành Cổ', 'gen:gear_citadel:abc12345|s=coop_citadel'],
    ['nhiệm vụ đội Lâu Đài', 'gen:sun_moon_castle:abc12345|s=coop_castle'],
    ['phòng boss kèm nhiệm vụ lạ', 'boss:forest|s=coop_chua_co'],
    ['Giữ Cổng', 'hold:gate:forest:abc12345'],
    ['Đố Vui', 'quiz:crystal_mine:abc12345'],
    ['kiểu màn chưa có ở bản này', 'tower:forest:abc12345'],
    ['vùng chưa có ở bản này', 'gen:sky:abc12345'],
  ])('%s', async (_, levelId) => {
    const service = new LocalGameService(new MemoryStorage(), content, { allowDev: false });
    await service.init();
    const c = await service.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' }, { starterKit: true });
    const app = new App(service, content, 'memory', false);
    await service.openCharacter(c.id);
    await service.dispatch({ type: 'maze.save', charId: c.id, requestId: 'r-save', mazeKey: 'active', levelId, seed: levelId, runId: 'run-1', state: { x: 1 } });
    const before = service.view(c.id)!;
    const giu = { vang: before.character.gold, do: [...before.items.keys()].sort(), cap: before.character.level };
    const started: { levelId: string; resume?: unknown }[] = [];
    app.bus.on('startLevel', (e) => void started.push(e));
    await app.resumeMaze(c.id);
    expect(started).toHaveLength(1);
    expect(started[0]!.levelId).toBe('forest_01');
    expect(started[0]!.resume).toBeUndefined();
    expect(app.activeMaze(c.id)).toBeUndefined();
    const after = service.view(c.id)!;
    expect({ vang: after.character.gold, do: [...after.items.keys()].sort(), cap: after.character.level }).toEqual(giu);
  });

  it('lượt dở bản này biết thì vẫn vào lại đúng lượt', async () => {
    const service = new LocalGameService(new MemoryStorage(), content, { allowDev: false });
    await service.init();
    const c = await service.createCharacter({ name: 'Sữa', classId: 'mage', gender: 'female' });
    const app = new App(service, content, 'memory', false);
    await service.openCharacter(c.id);
    const levelId = 'gen:forest:abc12345|s=coop_forest';
    await service.dispatch({ type: 'maze.save', charId: c.id, requestId: 'r-save', mazeKey: 'active', levelId, seed: levelId, runId: 'run-1', state: { x: 1 } });
    const started: { levelId: string; resume?: { runId: string } }[] = [];
    app.bus.on('startLevel', (e) => void started.push(e));
    await app.resumeMaze(c.id);
    expect(started[0]).toMatchObject({ levelId, resume: { runId: 'run-1' } });
    expect(app.activeMaze(c.id)).toBeDefined();
  });
});
