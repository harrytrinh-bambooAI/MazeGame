// K-260101-84 M1: bảng chọn trò (US-102 AC-102A-1-2, 2-1, 2-5, 4-7, 6-2, 6-4). Soát cây vdom, không cần trình duyệt.
import { describe, expect, it, vi } from 'vitest';
import { getContent, type ModeDef } from '@/content';
import { ModePic, ModePicker, pickedMode, type ModePickerProps } from '@/ui/modePicker';

vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, () => {}],
  useRef: (v: unknown) => ({ current: v }),
  useEffect: () => {},
}));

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

const modes = getContent().modes;
const render = (p: Partial<ModePickerProps> = {}) => ModePicker({ modes, on: {}, value: 'free', onPick: () => {}, ...p });
const cards = (v: unknown) => all(v).filter((n) => n.props['role'] === 'radio');
const ids = (v: unknown) => cards(v).map((c) => String(c.props['data-testid']).replace('mode-card-', ''));
const fake = (id: string): ModeDef => ({ ...modes[0]!, id, icon: `i${id}`, name: `Thử ${id}`, card: `${id}_card`, open: true, app: null, min: 1, max: 1 });

describe('AC-102A-4-7 · trò chưa ra mắt hoặc cờ tắt thì không có thẻ', () => {
  it('cờ tắt: chỉ 📜 🌀; bật coop: thêm 🔦; 🏰 💡 chưa ra mắt dù bật cờ', () => {
    expect(ids(render())).toEqual(['story', 'free']);
    expect(ids(render({ on: { coop: true, gate: true, lamp: true } }))).toEqual(['story', 'free', 'coop']);
  });
});

describe('AC-102A-1-2 · đúng một thẻ được chọn, có dấu ✓', () => {
  it('value đổi thì ✓ đổi theo; chạm thẻ báo đúng mục', () => {
    const got: string[] = [];
    const v = render({ value: 'story', onPick: (m) => got.push(m.id) });
    const on = cards(v).filter((c) => c.props['aria-checked'] === true);
    expect(on.map((c) => c.props['data-testid'])).toEqual(['mode-card-story']);
    expect(text(on[0])).toContain('✓');
    expect(text(cards(v)[1])).not.toContain('✓');
    (cards(v)[1]!.props['onClick'] as () => void)();
    (cards(v)[0]!.props['onClick'] as () => void)(); // chạm lại thẻ đang chọn cũng báo (để đọc lại câu)
    expect(got).toEqual(['free', 'story']);
  });
  it('trò đang giữ không còn hiện thì về 🌀, không có 🌀 thì thẻ đầu', () => {
    expect(pickedMode(modes.slice(0, 2), 'coop')?.id).toBe('free');
    expect(pickedMode([modes[0]!], null)?.id).toBe('story');
  });
  it('đang khoá: thẻ có 🔒, chạm không đổi', () => {
    const onPick = vi.fn();
    const v = render({ locked: true, onPick });
    (cards(v)[0]!.props['onClick'] as () => void)();
    expect(onPick).not.toHaveBeenCalled();
    expect(cards(v).every((c) => c.props['aria-disabled'] === true && text(c).includes('🔒'))).toBe(true);
  });
});

describe('AC-102A-2-1 / 2-5 · ảnh, icon trước chữ, số bé', () => {
  it('thẻ có ảnh (thiếu ảnh thì ModePic hiện icon), số bé lấy từ dữ liệu', () => {
    const c = cards(render())[0]!;
    const pic = all(c).find((n) => n.type === ModePic)!;
    expect(pic.props).toMatchObject({ art: 'story_card', icon: '📜' });
    expect(text(c)).toContain('👤 2–6');
    expect(text(c)).toContain('📜Cốt truyện');
    expect(text(cards(render({ modes: [fake('solo')] }))[0])).toContain('👤 1');
  });
});

describe('AC-102A-6-2 / 6-4 · lật trang từ thẻ thứ sáu, thêm trò chỉ cần dữ liệu', () => {
  const five = [...modes.slice(0, 2), fake('a'), fake('b'), fake('c')];
  const six = [...five, fake('d')];
  const pager = (v: unknown) => all(v).filter((n) => /^mode-page-/.test(String(n.props['data-testid'] ?? '')));
  it('5 thẻ một hàng, không ◀ ▶', () => {
    expect(ids(render({ modes: five }))).toHaveLength(5);
    expect(pager(render({ modes: five }))).toHaveLength(0);
  });
  it('6 thẻ: trang đầu 5 thẻ, có ◀ ▶; chọn thẻ thứ 6 thì mở ra đúng trang 2', () => {
    expect(ids(render({ modes: six }))).toEqual(['story', 'free', 'a', 'b', 'c']);
    expect(pager(render({ modes: six })).map((n) => n.props['aria-disabled'])).toEqual([true, false]);
    expect(ids(render({ modes: six, value: 'd' }))).toEqual(['d']);
  });
});

describe('AC-103Q-1-5 · mọi chế độ cùng mở (6 thẻ): lật trang, thẻ nào cũng tới được', () => {
  const every = modes.map((m) => ({ ...m, open: true }));
  const on = { coop: true, gate: true, lamp: true, quiz: true };
  it('trang 1 có 5 thẻ; chọn 🧩 thì mở trang 2 có đúng thẻ Đố Vui, ảnh + icon + 👤 1–6', () => {
    expect(ids(render({ modes: every, on }))).toEqual(['story', 'free', 'coop', 'gate', 'lamp']);
    const v = render({ modes: every, on, value: 'quiz' });
    expect(ids(v)).toEqual(['quiz']);
    const c = cards(v)[0]!;
    expect(all(c).find((n) => n.type === ModePic)!.props).toMatchObject({ art: 'quiz_card', icon: '🧩' });
    expect(text(c)).toContain('👤 1–6');
    expect(text(c)).toContain('🧩Đố Vui');
  });
});
