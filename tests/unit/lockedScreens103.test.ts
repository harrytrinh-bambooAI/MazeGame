// K-260101-336 (US-103-PHAN-KHOA): khoá «mở bằng chơi» ở Hành trình và Căn cứ, ô T4 Trấn Phái, sảnh, giọng. Soát cây vdom.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { lockVoiceTexts, SOON_PART } from '@/domain/lockLines';
import { Journeys } from '@/ui/journeys';
import { closeLock, lockState } from '@/ui/lockNote';
import { MapSkinTab } from '@/ui/mapSkinTab';
import { ringModel } from '@/ui/talentModel';
// @ts-expect-error tệp .mjs không có kiểu
import { collectTexts } from '../../tools/tts-gen.mjs';

const forced = vi.hoisted(() => ({ values: [] as unknown[], i: 0 }));
vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => {
    const f = forced.values[forced.i++];
    return [f !== undefined ? f : typeof v === 'function' ? (v as () => unknown)() : v, () => {}];
  },
  useRef: (v: unknown) => ({ current: v }),
  useEffect: () => {},
}));
vi.mock('@/ui/icons', () => ({ Icon: () => null, CoopIcon: () => null }));

type Node = { type?: unknown; props: Record<string, unknown> & { children?: unknown } };
const all = (n: unknown, out: Node[] = []): Node[] => {
  if (Array.isArray(n)) n.forEach((x) => all(x, out));
  else if (n && typeof n === 'object' && 'props' in n) {
    out.push(n as Node);
    all((n as Node).props.children, out);
  }
  return out;
};
const byId = (v: unknown, id: string) => all(v).find((n) => n.props['data-testid'] === id)!;
const click = (n: Node) => (n.props['onClick'] as (e?: unknown) => void)();

const content = getContent();
const forest = content.regionById.get('forest')!;
const store = (s: object) => ({ get: () => s, subscribe: () => () => {}, set: () => {} });
afterEach(() => closeLock());

const play = vi.fn();
const journeys = (flags: Record<string, true>, level: number, forcedState: unknown[] = []) => {
  forced.values = forcedState;
  forced.i = 0;
  const app = { content, coop: false, coopOpen: new Set<string>(), store: store({ questDifficulty: 'medium', journeyRegion: 'forest' }), startStory: play, play, toast: () => {} };
  const character = { id: 'c', name: 'Bé', classId: 'mage', gender: 'male', level, flags, unlockedRegions: flags['boss:x'] ? ['forest'] : ['forest'] };
  return Journeys({ app, character, onBack: () => {}, onRace: () => {}, onParty: () => {}, partyLive: false } as never);
};

describe('AC-103K-5-1 · Hành trình: bấm khoá thì nói cách mở (C4, C5, C6)', () => {
  it('thẻ Boss khoá: không disabled, bấm nghe «Xong thêm N nhiệm vụ»', () => {
    const b = byId(journeys({}, 1), 'journey-boss');
    expect(b.props['disabled']).toBeUndefined();
    expect(b.props['aria-disabled']).toBe(true);
    click(b);
    expect(lockState()).toMatch(/^Xong thêm \d+ nhiệm vụ 📜 để mở$/);
  });
  it('mức Khó của boss cuối khoá', () => {
    const last = content.regions.filter((r) => r.index > 0).sort((a, b) => b.index - a.index)[0]!;
    forced.values = [];
    const app = { content, store: store({ questDifficulty: 'medium', journeyRegion: last.id }), play };
    forced.values = [null, { k: 'diff', target: 'boss' }];
    forced.i = 0;
    const v = Journeys({ app, character: { id: 'c', name: 'Bé', classId: 'mage', level: 60, flags: {}, unlockedRegions: ['forest', last.id] }, onBack: () => {} } as never);
    const b = byId(v, 'journey-diff-very_hard');
    expect(b.props['aria-disabled']).toBe(true);
    expect(b.props['disabled']).toBeUndefined();
    play.mockClear();
    click(b);
    expect(play).not.toHaveBeenCalled();
    expect(lockState()).toBe('Mở sau khi thanh tẩy Rồng');
  });
  it('nhiệm vụ phụ khoá cấp / 📜: bấm nghe cách mở, không vào nhiệm vụ', () => {
    const v = journeys({}, 1, [null, { k: 'side' }]);
    const rows = all(v).filter((n) => /^story-start-(?!coop_)/.test(String(n.props['data-testid'])) && n.props['aria-disabled'] === true); // dòng nhiệm vụ đội: AC-103K-4-5, xem lockedK348
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.props['disabled']).toBeFalsy();
      play.mockClear();
      click(r);
      expect(play).not.toHaveBeenCalled();
      expect(lockState()).toMatch(/^(Lên cấp \d+ để mở|Xong nhiệm vụ trước để mở)$/);
      closeLock();
    }
  });
});

describe('AC-103K-5-1 · Căn cứ: bộ map khoá (C7)', () => {
  it('bấm nghe «Hạ 👑 … để mở», không đổi bộ', () => {
    forced.values = [];
    forced.i = 0;
    const cmd = vi.fn();
    const app = { content, cmd, store: store({ rev: 1, charId: 'c' }), service: { view: () => ({ character: { flags: {} } }) } };
    const v = MapSkinTab({ app } as never);
    const locked = all(v).find((n) => /^mapskin-card-/.test(String(n.props['data-testid'])) && n.props['aria-disabled'] === true)!;
    click(locked);
    expect(cmd).not.toHaveBeenCalled();
    expect(lockState()).toBe(`Hạ 👑 ${forest.bossName} để mở`);
  });
});

describe('AC-103K-4-4 · Trấn Phái tầng 4', () => {
  const c = { classId: 'guardian' as const, level: 40, flags: {} };
  it('t4Live tắt: vòng có ô T4 khoá; bật thì về khoá theo cấp / Thử Luyện', () => {
    expect(ringModel(content, c)!.t4).toMatchObject({ state: 'soon' });
    const live = { ...content, talents: { ...content.talents, t4Live: true } };
    expect(['level', 'quest', 'prev', 'owned']).toContain(ringModel(live, c)!.t4!.state);
  });
  it('vòng và hàng dùng đúng câu «Phần này…»', () => {
    for (const f of ['src/ui/talentRing.tsx', 'src/ui/talentTab.tsx']) expect(readFileSync(f, 'utf8')).toContain('lockAttrs(SOON_PART)');
    expect(SOON_PART).toMatch(/^Phần này/);
  });
});

describe('L7 / L8 · mỗi thứ một ô', () => {
  it('Đua Kỷ Lục ở màn Đua, học chéo ở Kho chiêu, dùng khuôn chung', () => {
    expect(readFileSync('src/ui/race.tsx', 'utf8')).toMatch(/<SoonTile testid="race-record"[\s\S]{0,200}?name="Đua Kỷ Lục" line=\{SOON_MODE\}/);
    expect(readFileSync('src/ui/kitVault.tsx', 'utf8')).toMatch(/<SoonTile testid="kit-cross"[\s\S]{0,200}?line=\{SOON_PART\}/);
  });
});

describe('AC-103K-1-6 · giọng', () => {
  it('mọi câu thẻ khoá nằm trong danh sách tạo giọng', async () => {
    const texts: Map<string, string> = await collectTexts();
    expect(lockVoiceTexts(content).filter((t) => !texts.has(t))).toEqual([]);
  });
});
