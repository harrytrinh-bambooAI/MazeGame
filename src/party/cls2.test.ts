// S96-07: cờ `cls2` trong hello.f — CHỈ THÊM, không đổi PROTOCOL_VERSION; phòng có ghế Sát Thủ chỉ chạy khi MỌI máy có cờ.
import { cls2ForParty } from '@/party/summary';
import { AppMsg, CLS2_FLAG, PROTOCOL_VERSION } from '@/net/protocol';

const hero = (cls: string) => ({ cls, g: 'm', lv: 1 });
const room = (members: { seat: number; cls: string; f?: string[] }[]) => ({ me: 0, members: members.map((m) => ({ seat: m.seat, hero: hero(m.cls), ...(m.f ? { f: m.f } : {}) })) }) as never;

describe('S96-07 cờ cls2', () => {
  it('thêm cờ, không đổi giao thức', () => {
    expect(CLS2_FLAG).toBe('cls2');
    expect(PROTOCOL_VERSION).toBe(6);
    expect(AppMsg.safeParse({ k: 'hello', hero: hero('assassin'), f: ['mid', 'vlg', 'soc', CLS2_FLAG] }).success).toBe(true);
  });

  it('khách có cờ cls2 vào được host mới (host bật cờ)', () => {
    expect(cls2ForParty(room([{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'assassin', f: ['mid', CLS2_FLAG] }]), true)).toBe(true);
  });

  it('host không có cờ (0.9.5) thì không nhận ghế Sát Thủ', () => {
    expect(cls2ForParty(room([{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'assassin', f: ['mid', CLS2_FLAG] }]), false)).toBe(false);
  });

  it('khách thiếu cờ mà phòng có Sát Thủ thì không chạy', () => {
    expect(cls2ForParty(room([{ seat: 0, cls: 'assassin' }, { seat: 1, cls: 'mage', f: ['mid', 'soc'] }]), true)).toBe(false);
  });

  it('không có Sát Thủ thì máy cũ vẫn chơi như 0.9.5', () => {
    expect(cls2ForParty(room([{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'mage' }]), false)).toBe(true);
  });

  it('hello.f có cls2 khi session.cls2, không có khi mặc định', async () => {
    const { LanSession } = await import('@/net/session');
    const mk = (cls2?: boolean) => new LanSession({ url: 'ws://x', kind: 'lan', WebSocketCtor: class {} as never, hero: hero('guardian') as never, storage: { getItem: () => null, setItem() {}, removeItem() {} } as never, ...(cls2 ? { cls2 } : {}) });
    const f = (s: unknown) => (s as { helloMsg(): { f?: string[] } }).helloMsg().f;
    expect(f(mk())).not.toContain(CLS2_FLAG);
    expect(f(mk(true))).toContain(CLS2_FLAG);
  });
});
