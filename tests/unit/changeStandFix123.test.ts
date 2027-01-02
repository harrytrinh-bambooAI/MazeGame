// K-260101-123: C-2 (nút «Thử» khi đang đổi), D-4 (màn đọc trước khi chờ lượt tự mặc). Bài dò của Ben: K-260101-116.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { App } from '@/app/App';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const LOCKED = [...HERO_GATE.locked];
beforeAll(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
});
afterAll(() => {
  vi.unstubAllGlobals();
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

describe('K-260101-123 · Bệ Đổi Nghề', () => {
  it('D-4: rời Làng trong lúc chờ lượt tự mặc thì lệnh đổi nhận màn hiện tại, không phải màn lúc bấm', async () => {
    const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
    await service.init();
    const c = await service.createCharacter({ name: 'Na', classId: 'guardian', gender: 'female' }, { starterKit: true });
    const app = new App(service, content, 'memory' as never, true);
    await app.refreshCharacters();
    await app.enterVillage(c.id);
    HERO_GATE.live = true;
    let free!: () => void;
    (app as unknown as { sweepRun: Promise<void> }).sweepRun = new Promise<void>((r) => (free = r));
    const dispatch = vi.spyOn(service, 'dispatch');
    const done = app.changeHero({ classId: 'ranger' });
    await app.play(c.id, 'gen:forest:s1|t=forest_path|d=medium');
    free();
    await done;
    const sent = dispatch.mock.calls.map((x) => x[0] as { type: string; levelId?: string }).filter((x) => x.type === 'character.change');
    expect(sent.map((x) => x.levelId)).not.toContain('village');
    expect(service.view(c.id)!.character.classId).toBe('guardian');
  });

  it('C-2: nút «Thử» khoá khi lệnh đổi đang ghi', () => {
    expect(readFileSync('src/ui/classPad.tsx', 'utf8')).toMatch(/data-testid="dnp-try"[^\n]*disabled=\{busy\b/); // nhánh nối nút «Thử» có thể bỏ vế !app.tryClass
  });
});
