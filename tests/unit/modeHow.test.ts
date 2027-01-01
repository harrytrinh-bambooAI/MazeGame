// K-260101-84 M2: ba hình cách chơi, đọc câu, phóng to (US-102 AC-102A-2-2, 2-3, 2-4, 3-3). Bộ đọc thật với synth giả.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Speech, VoiceFiles, type UtteranceLike } from '@/app/speech';
import { getContent } from '@/content';
import { ModeBoard, ModeHow, ModeZoom, SayButton, sayLines } from '@/ui/modeHow';
import { ModeRegions, regionLines } from '@/ui/modeRegions';
import { ModePic, ModePicker } from '@/ui/modePicker';

const app = vi.hoisted(() => ({ said: [] as string[], status: 'ready', sets: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('@/app/speech', async (orig) => {
  const real = await orig<typeof import('@/app/speech')>();
  return { ...real, speech: { get status() { return app.status; }, speaking: false, text: '', speak: (t: string) => (app.said.push(t), true), canSay: () => app.status === 'ready', stop: () => {}, onChange: () => () => {} } };
});
vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, (x: unknown) => app.sets.push(x)],
  useRef: (v: unknown) => ({ current: v }),
  useEffect: (f: () => unknown) => void app.effects.push(f),
}));
vi.mock('@/ui/hooks', () => ({ useKeyboardNav: () => ({ current: null }) }));

type Node = { type?: unknown; props: Record<string, unknown> & { children?: unknown } };
const all = (n: unknown, out: Node[] = []): Node[] => {
  if (Array.isArray(n)) n.forEach((x) => all(x, out));
  else if (n && typeof n === 'object' && 'props' in n) {
    out.push(n as Node);
    all((n as Node).props.children, out);
  }
  return out;
};
const text = (n: unknown): string => (Array.isArray(n) ? n.map(text).join('') : typeof n === 'string' || typeof n === 'number' ? String(n) : text((n as Node | null)?.props?.children ?? []));
const byId = (v: unknown, id: string) => all(v).find((n) => n.props['data-testid'] === id);
const arts = (v: unknown) => all(v).filter((n) => n.type === ModePic).map((n) => n.props['art']);

const { modes, regions } = getContent();
const mode = (id: string) => modes.find((m) => m.id === id)!;
const region = (id: string) => regions.find((r) => r.id === id)!;

beforeEach(() => {
  app.said = [];
  app.status = 'ready';
  app.sets = [];
  app.effects = [];
});

describe('AC-102A-2-2 · ba hình theo thứ tự 1 → 3', () => {
  it('đúng tên hình trong dữ liệu, có số, icon làm đồ thay khi thiếu hình', () => {
    const v = ModeHow({ mode: mode('coop'), onSay: () => {}, onZoom: () => {} });
    expect(arts(v)).toEqual(['coop_step_1', 'coop_step_2', 'coop_step_3']);
    expect(all(v).filter((n) => n.type === 'b').map(text)).toEqual(['1', '2', '3']);
    expect(all(v).filter((n) => n.type === ModePic).every((n) => n.props['icon'] === '🔦')).toBe(true);
  });
});

describe('AC-102A-2-2 / 2-3 · chạm thẻ hoặc 🔊 thì đọc câu của trò', () => {
  const board = (readAloud: boolean, onPick = vi.fn()) => ModeBoard({ modes, on: {}, value: 'free', onPick, readAloud });
  const picker = (v: unknown) => all(v).find((n) => n.type === ModePicker)!;
  const how = (v: unknown) => all(picker(v).props.children).find((n) => n.type === ModeHow)!;
  it('chạm thẻ: báo lựa chọn rồi đọc đúng câu; 🔊 đọc lại', () => {
    const onPick = vi.fn();
    const v = board(true, onPick);
    (picker(v).props['onPick'] as (m: unknown) => void)(mode('story'));
    expect(onPick).toHaveBeenCalledWith(mode('story'));
    (how(v).props['onSay'] as () => void)();
    expect(app.said).toEqual([mode('story').line, mode('free').line]);
  });
  it('AC-102A-2-4 · bố mẹ tắt đọc: chạm thẻ không tự đọc, 🔊 vẫn đọc khi chạm', () => {
    const off = board(false);
    (picker(off).props['onPick'] as (m: unknown) => void)(mode('story'));
    expect(app.said).toEqual([]);
    (how(off).props['onSay'] as () => void)();
    expect(app.said).toEqual([mode('free').line]);
  });
});

describe('🔊 giữ trọn câu (K-260101-181)', () => {
  const btn = (onSay = () => {}) => byId(SayButton({ lines: ['Một.', 'Hai.'], onSay }), 'mode-say')!.props;
  it('aria-label đủ câu; không đọc được (cả máy không hỗ trợ) thì 🔇, vẫn bấm được, chạm là mở màn phóng to, không in gì', () => {
    expect(btn()['aria-label']).toBe('Nghe: Một. Hai.');
    for (const status of ['no-voice', 'unsupported']) {
      app.status = status;
      const onSay = vi.fn();
      const onMuted = vi.fn();
      const v = SayButton({ lines: ['Một.', 'Hai.'], onSay, onMuted });
      const p = byId(v, 'mode-say')!.props;
      expect(p['children']).toBe('🔇');
      expect(p['aria-label']).toBe('Xem chữ: Một. Hai.');
      expect(p['aria-disabled']).toBe(false);
      expect(text(v)).toBe('🔇');
      (p['onClick'] as () => void)();
      expect(onMuted).toHaveBeenCalled();
      expect(onSay).not.toHaveBeenCalled();
      expect(all(v).some((n) => n.props['style'])).toBe(false);
    }
  });
  it('giọng nạp xong giữa lúc vẽ và lúc bắt đầu nghe: đọc lại trạng thái, 🔊 không kẹt ở 🔇', () => {
    app.status = 'no-voice';
    SayButton({ lines: ['Một.'], onSay: () => {} });
    app.status = 'ready';
    app.effects.forEach((f) => f());
    expect(app.sets).toContain(true);
  });
});

describe('màn B · chọn vùng', () => {
  it('sáu ô tên ngắn, Làng cuối; không in câu; 🔊 giữ tên vùng + câu, Làng dùng câu cũ', () => {
    const v = ModeRegions({ regions, value: 'forest', readAloud: true, onPick: () => {} });
    expect(all(v).filter((n) => n.props['role'] === 'radio').map((n) => n.props['data-testid'])).toEqual(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle', 'village'].map((i) => `region-${i}`));
    expect(text(v)).not.toContain(region('forest').modeLine);
    expect(all(v).find((n) => n.type === SayButton)!.props['lines']).toEqual(['Rừng Đom Đóm', region('forest').modeLine]);
    expect(regionLines(region('village'))).toEqual(['Làng Đom Đóm', region('village').blurb]);
  });
});

describe('AC-102A-2-6 · màn chọn vùng tự mở được màn phóng to (máy gạt im lặng mà game không biết)', () => {
  it('chạm hình to, hoặc 🔇, thì mở màn phóng to của vùng đang chọn; không in câu ở màn chọn', () => {
    const v = ModeRegions({ regions, value: 'mist_swamp', readAloud: true, onPick: () => {} });
    (byId(v, 'region-zoom')!.props['onClick'] as () => void)();
    (all(v).find((n) => n.type === SayButton)!.props['onMuted'] as () => void)();
    expect(app.sets).toEqual([region('mist_swamp'), region('mist_swamp')]);
  });
});

describe('AC-102A-2-4 · đọc được hay không (Speech.canSay)', () => {
  const files = () => new VoiceFiles(async () => ({ files: { 'Có tệp.': 'a.mp3' } }), () => null, (f) => f);
  const synth = (local: boolean) => ({ speak: () => {}, cancel: () => {}, getVoices: () => [{ lang: 'vi-VN', localService: local }] });
  const net = (online: boolean, done: boolean) => ({ online: () => online, packComplete: () => done });
  const make = () => null;
  it('máy không giọng: chỉ đọc được câu có tệp', async () => {
    const sp = new Speech(null, make, files(), net(true, false));
    await sp.loadFiles();
    expect(sp.canSay('Có tệp.')).toBe(true);
    expect(sp.canSay('Chưa có tệp.')).toBe(false);
  });
  it('mất mạng mà bộ giọng chưa đủ, hoặc giọng máy cần mạng: không', () => {
    expect(new Speech(synth(true), make, null, net(false, false)).canSay('A.')).toBe(false);
    expect(new Speech(synth(false), make, null, net(false, true)).canSay('A.')).toBe(false);
    expect(new Speech(synth(true), make, null, net(false, true)).canSay('A.')).toBe(true);
  });
  it('tắt tiếng trong game (âm lượng giọng 0): không', () => {
    const sp = new Speech(synth(true), make);
    expect(sp.canSay('A.')).toBe(true);
    sp.volume = 0;
    expect(sp.canSay('A.')).toBe(false);
  });
});

describe('AC-102A-3-3 · phóng to: ba hình + câu; 🌀 thêm hình riêng và câu của vùng', () => {
  const zoom = (id: string, r?: string) => ModeZoom({ mode: mode(id), region: r ? region(r) : null, readAloud: true, onClose: () => {} });
  it('Tự do + Đầm Lầy: bốn hình, câu vùng chỉ nằm sau 🔊', () => {
    const v = zoom('free', 'mist_swamp');
    expect(arts(v)).toEqual(['free_step_1', 'free_step_2', 'free_step_3', 'region_mist_swamp']);
    expect(all(v).find((n) => n.type === SayButton)!.props['lines']).toEqual([mode('free').line, 'Đầm Lầy Sương', region('mist_swamp').modeLine]);
    expect(text(v)).toContain('👤 2–6');
  });
  it('PD-1010: câu thành chữ ở màn này; vùng kèm tên; Làng dùng câu cũ', () => {
    const words = (v: unknown) => text(byId(v, 'mode-zoom-text'));
    expect(words(zoom('free', 'mist_swamp'))).toContain(mode('free').line);
    expect(words(zoom('free', 'mist_swamp'))).toContain(`Đầm Lầy Sương: ${region('mist_swamp').modeLine}`);
    expect(words(zoom('free', 'village'))).toContain(region('village').blurb);
    expect(words(zoom('story', 'mist_swamp'))).toBe(mode('story').line);
  });
  it('Làng, hoặc trò không chọn vùng: không thêm hình', () => {
    expect(arts(zoom('free', 'village'))).toHaveLength(3);
    expect(arts(zoom('story', 'mist_swamp'))).toHaveLength(3);
    expect(byId(zoom('free', 'village'), 'mode-zoom-region')).toBeUndefined();
  });
});

describe('đọc lần lượt, không chồng tiếng (AC-102A-2-3, 2-4, 3-3)', () => {
  const rig = () => {
    const spoken: UtteranceLike[] = [];
    const sp = new Speech({ speak: (u) => void spoken.push(u), cancel: () => {}, getVoices: () => [{ lang: 'vi-VN' }] }, (t) => ({ text: t, lang: '', rate: 1, voice: null, onend: null, onerror: null }));
    return { sp, spoken, texts: () => spoken.map((u) => u.text) };
  };
  const tick = () => new Promise((r) => setTimeout(r, 100)); // synth vừa bị cancel thì Speech đợi 80 ms
  it('câu thứ hai chỉ bắt đầu khi câu đầu đọc xong', async () => {
    const { sp, spoken, texts } = rig();
    sayLines(['Một.', 'Hai.'], sp);
    await tick();
    expect(texts()).toEqual(['Một.']);
    spoken[0]!.onend!();
    await tick();
    expect(texts()).toEqual(['Một.', 'Hai.']);
  });
  it('huỷ, hoặc chỗ khác đọc câu mới: câu thứ hai không chen vào', async () => {
    const a = rig();
    const cancel = sayLines(['Một.', 'Hai.'], a.sp);
    cancel();
    await tick();
    expect(a.texts().includes('Hai.')).toBe(false);
    const b = rig();
    sayLines(['Một.', 'Hai.'], b.sp);
    b.sp.speak('Khác.');
    await tick();
    expect(b.sp.text).toBe('Khác.');
    expect(b.texts().includes('Hai.')).toBe(false);
  });
  it('máy không đọc được: không ném lỗi', () => {
    const sp = new Speech(null, () => null);
    expect(() => sayLines(['Một.', 'Hai.'], sp)()).not.toThrow();
  });
});

describe('tắt tiếng khi màn đang mở (K-260101-84 M3)', () => {
  it('đổi âm lượng giọng qua 0 thì báo để 🔊 / 🔇 vẽ lại; đổi to nhỏ thì không báo', () => {
    const sp = new Speech(null, () => null);
    const fn = vi.fn();
    sp.onChange(fn);
    sp.volume = 0.5;
    expect(fn).not.toHaveBeenCalled();
    sp.volume = 0;
    sp.volume = 0.8;
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
