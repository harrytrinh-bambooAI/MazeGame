// US-103-PHAN-KHOA v1.01 (PD-1154..1161): công tắc `=0`, xám đúng mức, hình của Dom, thẻ khoá có câu riêng (C9), thứ tự câu khoá nhiệm vụ.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { appSwitches, soonModes, switchOn, trialModes } from '@/party/modes';
import { Journeys } from '@/ui/journeys';
import { closeLock, lockState } from '@/ui/lockNote';
import { ModePicker } from '@/ui/modePicker';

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
const content = getContent();
const read = (f: string) => readFileSync(f, 'utf8');
afterEach(() => closeLock());

describe('PD-1156 · bảng công tắc trên đường dẫn: `=0` là tắt', () => {
  it.each([
    ['', false],
    ['?x', true],
    ['?x=', true],
    ['?x=1', true],
    ['?x=abc', true],
    ['?x=0', false],
  ])('%s → %s', (search, want) => {
    expect(switchOn(search, 'x')).toBe(want);
    expect(switchOn(search, 'x', true)).toBe(search === '' ? true : want);
  });
  it.each(['gate', 'lamp', 'quiz', 'petpick', 'party6'] as const)('%s: `=0` tắt, trống thì bật', (name) => {
    const key = name === 'petpick' ? 'petPick' : name;
    expect(appSwitches('', content.modes)[key]).toBe(false);
    expect(appSwitches(`?${name}`, content.modes)[key]).toBe(true);
    expect(appSwitches(`?${name}=0`, content.modes)[key]).toBe(false);
  });
  it('AC-103K-4-2 / 4-1 · chế độ đã phát hành (`open`) thì sáng không cần tham số; `=0` vẫn khoá', () => {
    const released = trialModes(content.modes, ['gate']);
    expect(appSwitches('', released).gate).toBe(true);
    const off = appSwitches('?gate=0', released);
    expect(soonModes(released, off).map((m) => m.id)).toContain('gate');
  });
  it('App đọc công tắc qua bảng chung, không còn `.has(` riêng', () => {
    expect(read('src/app/App.ts')).not.toMatch(/\.has\('(gate|lamp|quiz|petpick|party6|coop)'\)/);
  });
});

describe('AC-103K-1-1 · không màu: grayscale(1), độ đục ≤ 0,6, ổ khoá giữ màu', () => {
  const rule = (file: string, selector: string) => {
    const line = read(file).split('\n').find((l) => l.startsWith(selector));
    expect(line, selector).toBeDefined();
    return line!;
  };
  it.each([
    ['src/ui/modePicker.css', '.mp-card.locked .mp-pic'],
    ['src/ui/lockNote.css', '.is-locked .mp-pic'],
    ['src/ui/kitVault.css', '.kit-skill.locked > '],
    ['src/ui/journeys.css', '.jn-card.jlocked .jn-ico'],
  ])('%s %s', (file, selector) => {
    const l = rule(file, selector);
    expect(l).toContain('grayscale(1)');
    expect(Number(/opacity: (0?\.\d+)/.exec(l)![1])).toBeLessThanOrEqual(0.6);
  });
  it('chữ thẻ khoá cũng xám; ổ khoá không bị lọc màu, ≥ 16 px', () => {
    const css = read('src/ui/lockNote.css');
    expect(css).toMatch(/\.mp-card\.is-locked[^{]*\{[^}]*color: #/);
    expect(css).toMatch(/\.is-locked \.mp-lb[^{]*\{ filter: grayscale\(1\)/);
    expect(css).toMatch(/\.is-locked \.mp-badge\.lock \{ font-size: 16px/);
    expect(read('src/ui/kitVault.css')).not.toMatch(/^\.kit-skill\.locked \{[^}]*(filter|opacity)/m);
    expect(read('src/ui/styles.css')).not.toMatch(/\.ms-card\.locked \{[^}]*opacity/);
  });
});

describe('Hình của Dom (K-337) thay icon tạm', () => {
  it('Đua Kỷ Lục dùng record_card, học chéo dùng khung kit_cross_learn', () => {
    expect(read('src/ui/race.tsx')).toContain('ui/modes/record_card.webp');
    expect(read('src/ui/kitVault.tsx')).toContain('frame="kit_cross_learn"');
    expect(read('src/ui/race.tsx') + read('src/ui/kitVault.tsx')).not.toContain('CHỜ HÌNH');
  });
});

describe('C9 · thẻ khoá mang câu riêng', () => {
  it('bấm nghe đúng câu của thẻ', () => {
    forced.values = [];
    const line = 'Hạ 👑 Gấu Rêu để mở';
    const coop = content.modes.find((m) => m.id === 'coop')!;
    const v = ModePicker({ modes: content.modes, on: {}, value: 'free', onPick: () => {}, soon: [{ ...coop, lockLine: line }] });
    const card = all(v).find((n) => n.props['data-testid'] === 'mode-card-coop')!;
    (card.props['onClick'] as () => void)();
    expect(lockState()).toBe(line);
  });
});

describe('PD-1159 · nhiệm vụ vừa thiếu cấp vừa thiếu nhiệm vụ trước → «Lên cấp {n}»', () => {
  it('mọi hàng khoá còn thiếu cấp đều nói cấp', () => {
    forced.values = [null, { k: 'side' }];
    forced.i = 0;
    const app = { content, coop: false, coopOpen: new Set<string>(), store: { get: () => ({ questDifficulty: 'medium', journeyRegion: 'forest' }), subscribe: () => () => {} } };
    const v = Journeys({ app, character: { id: 'c', name: 'Bé', classId: 'mage', level: 1, flags: {}, unlockedRegions: ['forest'] }, onBack: () => {} } as never);
    const rows = all(v).filter((n) => /^story-start-/.test(String(n.props['data-testid'])) && n.props['aria-disabled'] === true);
    const both = rows.filter((r) => {
      const q = content.storyById.get(String(r.props['data-testid']).slice('story-start-'.length))!;
      return q.minLevel > 1 && q.prereq.length > 0;
    });
    expect(both.length).toBeGreaterThan(0);
    for (const r of both) {
      (r.props['onClick'] as () => void)();
      expect(lockState()).toMatch(/^Lên cấp \d+ để mở$/);
      closeLock();
    }
  });
});
