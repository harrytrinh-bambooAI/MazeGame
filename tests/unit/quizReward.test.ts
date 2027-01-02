// #66 Đố Vui không thưởng (PD-1117, AC-103Q-2-7): thắng hay nhận gửi bù đều không đổi bản lưu.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { isShortRun, quizLevelId } from '@/domain/race';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { goalIcons, quizIcons } from '@/game/hudGoals';
import type { LateResult } from '@/party/rewardLog';

async function kid() {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Sữa', classId: 'mage', gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  await app.enterVillage(char.id);
  const saved = () => JSON.stringify([service.view(char.id)!.character, [...service.view(char.id)!.items], [...service.view(char.id)!.grants.keys()]]);
  return { app, saved };
}

describe('AC-103Q-2-7 · không EXP, vàng, đồ, danh hiệu, tiến độ', () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
    vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('thắng: chỉ hiện bảng thắng, bản lưu y nguyên', async () => {
    const k = await kid();
    const before = k.saved();
    k.app.quizWin(true);
    expect(k.app.store.get().quizEnd).toEqual({ captain: true });
    expect(k.app.store.get().screen).not.toBe('victory');
    expect(k.saved()).toBe(before);
  });
  it('tải lại trang sau khi ván đóng: gửi bù hợp đồng của phòng đố cũng không trả gì', async () => {
    const k = await kid();
    const before = k.saved();
    const rw = [
      { n: 2, e: { type: 'runFacts', regionId: 'crystal_mine', level: 1, elite: {}, down: [] } },
      { n: 2, e: { type: 'questComplete', questId: 'mirror', templateId: 'st_rotate', difficulty: 'medium', name: 'Xoay gương', credit: [0, 1] } },
    ];
    await k.app.partyResult({ level: quizLevelId('x'), seed: 'x', seat: 1, why: 'win', rw } as unknown as LateResult);
    expect(k.saved()).toBe(before);
  });
  it('không lưu lượt dở', () => expect(isShortRun(quizLevelId('x'))).toBe(true));
});

describe('AC-103Q-2-9 · mục tiêu bằng icon + số', () => {
  const q = (templateId: string, progress: number, target: number) => ({ templateId, progress, target, done: progress >= target });
  it('🪞 0/2 💡 0/3; xong cả hai thì thêm cổng', () => {
    expect(quizIcons([q('st_rotate', 0, 2), q('st_sequence', 0, 3)])).toBe('🪞 0/2  💡 0/3');
    expect(quizIcons([q('st_rotate', 2, 2), q('st_sequence', 3, 3)])).toBe('🪞 2/2  💡 3/3 → 🚪');
    expect(goalIcons({ village: false, boss: false, locked: 0, keys: 0 })).toBe('🏁 🚪');
  });
});
