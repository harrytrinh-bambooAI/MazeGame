// K-260101-336 / 310 (US-103-PHAN-KHOA 22 AC): phần chưa mở hiện khoá, bấm được để nghe hẹn; mỗi nhiệm vụ đội một công tắc. Soát cây vdom + logic thuần.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { lockSay, lockVoiceTexts, openRegionLine, SOON_MODE, SOON_PART } from '@/domain/lockLines';
import { appModes, openQuests, peerCodes, shutNeeds, soonModes, trialModes } from '@/party/modes';
import { sideRows } from '@/domain/story/journeyView';
import { closeLock, lockAttrs, lockState, showLock, SoonTile } from '@/ui/lockNote';
import { ModePicker } from '@/ui/modePicker';
import { ModeRegions } from '@/ui/modeRegions';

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
const text = (n: unknown): string => (Array.isArray(n) ? n.map(text).join('') : typeof n === 'string' || typeof n === 'number' ? String(n) : n ? text((n as Node).props?.children ?? []) : '');
const click = (n: Node) => (n.props['onClick'] as (e?: unknown) => void)();
const byId = (v: unknown, id: string) => all(v).find((n) => n.props['data-testid'] === id)!;

const content = getContent();
const { modes, coopQuests, regions } = content;
const NONE = { coop: false, gate: false, lamp: false, quiz: false };
const PEERS = ['coop', 'qmine', 'qswamp', 'qcitadel', 'qcastle'];

afterEach(() => closeLock());

describe('K-310 · mỗi nhiệm vụ đội một công tắc', () => {
  const ids = coopQuests.map((q) => q.id);
  it('đủ năm nhiệm vụ, mặc định TẮT', () => {
    expect(ids).toEqual(['coop_forest', 'coop_mine', 'coop_swamp', 'coop_citadel', 'coop_castle']);
    expect(coopQuests.map((q) => q.open)).toEqual([false, false, false, false, false]);
    expect([...openQuests(coopQuests, '')]).toEqual([]);
  });
  it('?coop mở hết; ?coop=0 tắt hết kể cả nhiệm vụ đã ra mắt', () => {
    expect([...openQuests(coopQuests, '?coop')]).toEqual(ids);
    expect([...openQuests(coopQuests, '?coop=1')]).toEqual(ids);
    const released = coopQuests.map((q) => ({ ...q, open: q.id === 'coop_mine' }));
    expect([...openQuests(released, '')]).toEqual(['coop_mine']);
    expect([...openQuests(released, '?coop=0')]).toEqual([]);
  });
  it('AC-103K-4-3 · hàng phụ của Hành trình chỉ kê nhiệm vụ đội đã mở', () => {
    const c = { level: 50, flags: {} };
    const coop = (set: boolean | ReadonlySet<string>) => sideRows(content, c, 'crystal_mine', set).filter((r) => 'flag' in r.quest).map((r) => r.quest.id);
    expect(coop(new Set(['coop_forest']))).toEqual([]);
    expect(coop(new Set(['coop_mine']))).toEqual(['coop_mine']);
    expect(coop(false)).toEqual([]);
    expect(coop(true)).toEqual(['coop_mine']);
  });
  it('máy đội trưởng chặn đúng cờ của phần chưa mở', () => {
    expect(shutNeeds(modes, NONE, coopQuests, new Set())).toEqual(['gate', 'lamp', 'quiz', ...PEERS]);
    expect(shutNeeds(trialModes(modes, ['gate']), { ...NONE, coop: true, gate: true }, coopQuests, openQuests(coopQuests, '?coop'))).toEqual(['lamp', 'quiz']);
    expect(peerCodes(modes, { coop: true }, coopQuests.filter((q) => q.id === 'coop_mine'))).toEqual(['qmine']);
  });
});

describe('AC-103K-4-1 / 4-2 · công tắc quyết định thẻ khoá, không sửa mã giao diện', () => {
  const soon = (m = modes, on = NONE) => soonModes(m, on).map((x) => x.id);
  it('mặc định khoá bốn trò; bật thử thì đúng trò đó sáng', () => {
    expect(soon()).toEqual(['coop', 'gate', 'lamp', 'quiz']);
    for (const id of ['gate', 'lamp', 'quiz'] as const) {
      const t = trialModes(modes, [id]);
      const on = { ...NONE, [id]: true };
      expect(soon(t, on)).toEqual(['coop', 'gate', 'lamp', 'quiz'].filter((x) => x !== id));
      expect(appModes(t, on).map((x) => x.id)).toContain(id);
    }
    expect(soon(modes, { ...NONE, coop: true })).toEqual(['gate', 'lamp', 'quiz']);
  });
});

describe('AC-103K-1-4 / 1-5 / 1-8 · câu', () => {
  it('đúng từng chữ, không số bản hay ngày', () => {
    expect(SOON_MODE).toBe('Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!');
    expect(SOON_PART).toBe('Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!');
    for (const t of [SOON_MODE, SOON_PART]) expect(t).not.toMatch(/\d|ngày|tháng|năm/);
  });
  it('AC-103K-5-1 / 5-2 · mở bằng chơi: nói cách mở, không dùng câu hẹn', () => {
    expect(openRegionLine(regions, 'crystal_mine')).toBe(`Hạ 👑 ${regions.find((r) => r.id === 'forest')!.bossName} để mở`);
    const how = lockVoiceTexts(content).filter((t) => t !== SOON_MODE && t !== SOON_PART);
    expect(how.length).toBeGreaterThan(10);
    expect(how.filter((t) => /phiên bản|Hẹn gặp/.test(t))).toEqual([]);
    expect(how).toContain('Mở sau khi thanh tẩy Rồng');
    expect(how).toContain('Xong nhiệm vụ trước để mở');
    expect(how).toContain('Xong thêm 7 nhiệm vụ để mở');
    expect(how.filter((t) => /👑|📜/.test(t))).toEqual([]);
    expect(lockSay('Xong thêm 2 nhiệm vụ 📜 để mở')).toBe('Xong thêm 2 nhiệm vụ để mở');
  });
});

describe('AC-103K-1-2 / 1-3 / 1-6 · một khuôn khoá', () => {
  it('thuộc tính khoá: aria-disabled, không disabled; bấm thì hiện đúng một thông báo', () => {
    const a = lockAttrs(SOON_PART);
    expect(a).toMatchObject({ 'aria-disabled': true, 'data-lock': '' });
    expect('disabled' in a).toBe(false);
    expect(lockState()).toBeNull();
    a.onClick();
    a.onClick();
    expect(lockState()).toBe(SOON_PART);
    closeLock();
    expect(lockState()).toBeNull();
  });
  it('AC-103K-1-7 · bấm thì đưa tiêu điểm về đúng nút vừa bấm trước khi mở', () => {
    const focus = vi.fn();
    showLock(SOON_MODE, { focus } as unknown as HTMLElement);
    expect(focus).toHaveBeenCalled();
  });
  it('ô khoá lẻ (Đua Kỷ Lục, học chéo): icon mờ, tên, 🔒', () => {
    const v = SoonTile({ testid: 'x', icon: '🏆', name: 'Đua Kỷ Lục', line: SOON_MODE }) as unknown;
    const b = byId(v, 'x');
    expect(b.props).toMatchObject({ 'aria-disabled': true, class: expect.stringContaining('is-locked') });
    expect(text(b)).toContain('Đua Kỷ Lục');
    expect(text(b)).toContain('🔒');
    click(b);
    expect(lockState()).toBe(SOON_MODE);
  });
});

describe('AC-103K-1-1 / 2-1 · hàng thẻ chọn trò', () => {
  const onPick = vi.fn();
  const v = () => ModePicker({ modes, on: {}, value: 'gate', onPick, soon: soonModes(modes, NONE) });
  const cards = () => all(v()).filter((n) => n.props['role'] === 'radio');
  it('thẻ mở đứng trước, thẻ khoá đứng sau; trò khoá không được chọn sẵn', () => {
    expect(cards().map((c) => c.props['data-testid'])).toEqual(['story', 'free', 'coop', 'gate', 'lamp'].map((x) => `mode-card-${x}`));
    expect(cards().filter((c) => c.props['aria-checked'] === true).map((c) => c.props['data-testid'])).toEqual(['mode-card-free']);
  });
  it('thẻ khoá: mờ, 🔒, không chọn được, bấm nghe câu «Chế độ này…»', () => {
    for (const c of cards().slice(2)) {
      expect(String(c.props['class'])).toContain('is-locked');
      expect(c.props['aria-disabled']).toBe(true);
      expect(c.props['disabled']).toBeUndefined();
      expect(text(c)).toContain('🔒');
    }
    click(cards()[2]!);
    expect(onPick).not.toHaveBeenCalled();
    expect(lockState()).toBe(SOON_MODE);
  });
});

describe('AC-103K-1-5 / 4-3 / C2 · hàng nút vùng', () => {
  const onPick = vi.fn();
  const two = regions.filter((r) => r.id === 'forest' || r.id === 'crystal_mine');
  const v = () => ModeRegions({ regions: two, value: 'crystal_mine', readAloud: false, onPick, locks: new Map([['crystal_mine', SOON_PART]]) });
  it('vùng khoá không được chọn, bấm chỉ hiện câu; vùng kia chọn bình thường', () => {
    const b = byId(v(), 'region-crystal_mine');
    expect(b.props).toMatchObject({ 'aria-disabled': true, 'aria-checked': false });
    expect(byId(v(), 'region-forest').props['aria-checked']).toBe(true);
    click(b);
    expect(onPick).not.toHaveBeenCalled();
    expect(lockState()).toBe(SOON_PART);
  });
});
