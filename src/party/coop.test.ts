// E2-9 AC-E2-9-8 (K-251230-466): cờ `coop` trong hello.f — CHỈ THÊM, không đổi PROTOCOL_VERSION; host bật nhiệm vụ đội khi MỌI bé có cờ.
import { coopForParty } from '@/party/summary';
import { AppMsg, COOP_FLAG, PROTOCOL_VERSION } from '@/net/protocol';

const HERO = { cls: 'guardian', g: 'm', lv: 1 } as const;
const room = (members: { seat: number; f?: string[] }[]) => ({ me: 0, members: members.map((m) => ({ ...m, hero: HERO })) }) as never;

describe('E2-9 cờ coop', () => {
  it('thêm cờ, không đổi giao thức: hello có coop hợp lệ, v6 không cờ vẫn hợp lệ, PROTOCOL_VERSION giữ 6', () => {
    expect(COOP_FLAG).toBe('coop');
    expect(PROTOCOL_VERSION).toBe(6);
    expect(AppMsg.safeParse({ k: 'hello', hero: HERO, f: ['mid', 'vlg', 'soc', 'eng', 'p6', COOP_FLAG] }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'hello', hero: HERO, f: ['mid', 'vlg', 'soc'] }).success).toBe(true);
  });

  it('mọi bé khác có coop → bật', () => {
    expect(coopForParty([0, 1, 2], room([{ seat: 0 }, { seat: 1, f: ['mid', COOP_FLAG] }, { seat: 2, f: [COOP_FLAG] }]), true)).toBe(true);
  });

  it('một máy thiếu coop (giả lập v6) → tắt, không treo', () => {
    expect(coopForParty([0, 1, 2], room([{ seat: 0 }, { seat: 1, f: ['mid', COOP_FLAG] }, { seat: 2, f: ['mid', 'soc'] }]), true)).toBe(false);
    expect(coopForParty([0, 1], room([{ seat: 0 }, { seat: 1 }]), true)).toBe(false);
  });

  it('ván một người (host) → bật được (dạng một người trong sim)', () => {
    expect(coopForParty([0], room([{ seat: 0 }]), true)).toBe(true);
    expect(coopForParty([0], room([{ seat: 0 }]), false)).toBe(false); // host chưa bật tính năng
  });
});

describe('E2-9 máy gửi cờ coop chỉ khi bật tính năng', () => {
  it('hello.f có coop khi session.coop, không có khi mặc định', async () => {
    const { LanSession } = await import('@/net/session');
    const mk = (coop?: boolean) => new LanSession({ url: 'ws://x', kind: 'lan', WebSocketCtor: class {} as never, hero: HERO as never, storage: { getItem: () => null, setItem() {}, removeItem() {} } as never, ...(coop ? { coop } : {}) });
    const f = (s: unknown) => (s as { helloMsg(): { f?: string[] } }).helloMsg().f;
    expect(f(mk())).not.toContain(COOP_FLAG);
    expect(f(mk(true))).toContain(COOP_FLAG);
  });
});
