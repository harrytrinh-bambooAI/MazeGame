// Hành động DEBUG (chỉ dev): qua màn, quest tiếp theo, hồi đầy — đi qua đường chính thức, không làm hỏng save.
import { debugCompleteStory, debugHeal, debugNextQuest, debugWinLevel, storyIdOfLevel, type DebugHost } from '@/app/debugActions';
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { nextMain, storyDone, storyFlag } from '@/domain/story/story';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();

async function setup() {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: false });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'male' });
  await svc.openCharacter(c.id);
  const toasts: string[] = [];
  const host: DebugHost = {
    content,
    get character() {
      return svc.view(c.id)!.character;
    },
    cmd: async (type: string, params: Record<string, unknown> = {}) => {
      const r = await svc.dispatch({ type, charId: c.id, requestId: newRequestId(), ...params });
      return r.ok ? (r.value as never) : null;
    },
    claim: async (source: never) => {
      const r = await svc.dispatch({ type: 'reward.claim', charId: c.id, requestId: newRequestId(), source });
      return r.ok ? (r.value as never) : null;
    },
    toast: (t: string) => void toasts.push(t),
  } as unknown as DebugHost;
  return { svc, host, toasts, char: () => svc.view(c.id)!.character };
}

describe('debug · quest tiếp theo', () => {
  it('xong đúng MQ chính kế tiếp, lặp lại thì sang MQ sau; thưởng một lần', async () => {
    const { host, char } = await setup();
    const first = nextMain(content, char())!.quest;
    const done1 = await debugNextQuest(host, null);
    expect(done1).toContain(first.id);
    expect(char().flags[storyFlag(first.id)]).toBe(true);
    expect(char().level).toBeGreaterThanOrEqual(first.minLevel);
    const second = nextMain(content, char())!.quest;
    expect(second.id).not.toBe(first.id);
    const done2 = await debugNextQuest(host, null);
    expect(done2).toContain(second.id);
    // Gọi lại chính nhiệm vụ đã xong: không nhận thưởng lần hai.
    const gold = char().gold;
    expect(await debugCompleteStory(host, first.id)).toEqual([]);
    expect(char().gold).toBe(gold);
  });

  it('chạy hết chiến dịch: mọi MQ xong, tiền đề/cấp hợp lệ, rồi báo hoàn tất', async () => {
    const { host, char, toasts } = await setup();
    for (let i = 0; i < 60 && nextMain(content, char()); i++) {
      const out = await debugNextQuest(host, null);
      expect(out.length).toBeGreaterThan(0);
    }
    expect(nextMain(content, char())).toBeNull();
    for (const q of content.story.quests) if (q.kind === 'main') expect(storyDone(content, char(), q)).toBe(true);
    expect(await debugNextQuest(host, null)).toEqual([]);
    expect(toasts.at(-1)).toMatch(/hoàn tất/);
  });

  it('đang ở màn nhiệm vụ cốt truyện (|s=ID) thì xong chính nhiệm vụ đó', async () => {
    const { host, char } = await setup();
    const q = nextMain(content, char())!.quest;
    expect(storyIdOfLevel(content, `gen:${q.region}:abc|s=${q.id}`)).toBe(q.id);
    expect(storyIdOfLevel(content, 'gen:forest:abc')).toBeNull();
    const out = await debugNextQuest(host, `gen:${q.region}:abc|s=${q.id}`);
    expect(out).toEqual([q.id]);
  });
});

describe('debug · qua màn / hồi', () => {
  const fake = (screen: string) => {
    const emitted: { op: string }[] = [];
    let resumed = 0;
    return {
      emitted,
      get resumed() {
        return resumed;
      },
      app: {
        store: { get: () => ({ screen }) },
        bus: { emit: (_: string, p: { op: string }) => void emitted.push(p) },
        resume: () => void resumed++,
      } as never,
    };
  };
  it('chỉ chạy trong mê cung; đang tạm dừng thì chơi tiếp trước; gửi cheat win (cùng đường exitReached)', () => {
    const t = fake('title');
    expect(debugWinLevel(t.app)).toBe(false);
    expect(debugHeal(t.app)).toBe(false);
    expect(t.emitted).toEqual([]);
    const p = fake('paused');
    expect(debugWinLevel(p.app)).toBe(true);
    expect(p.resumed).toBe(1);
    expect(p.emitted).toEqual([{ op: 'win' }]);
    const g = fake('playing');
    expect(debugHeal(g.app)).toBe(true);
    expect(g.emitted).toEqual([{ op: 'heal' }]);
  });
});
