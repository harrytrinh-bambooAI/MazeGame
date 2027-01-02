// K-260101-295 · #59 Bản đồ: màu cổng + bóng boss ở vùng khoá (AC-103G-59-1..4, PD-1128). Không có DOM: gọi thẳng `Journeys`.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { pathRegions } from '@/domain/story/journeyView';
import type { CharacterRecord } from '@/domain/records';
import { Journeys } from '@/ui/journeys';

vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, () => {}],
  useRef: (v: unknown) => ({ current: v }),
  useMemo: (f: () => unknown) => f(),
  useCallback: (f: unknown) => f,
  useEffect: () => {},
  useLayoutEffect: () => {},
}));
vi.mock('@/ui/hooks', () => ({
  useStore: (store: { get(): unknown }, select: (s: unknown) => unknown) => select(store.get()),
  useKeyboardNav: () => ({ current: null }),
}));

type Node = { type?: unknown; props?: Record<string, unknown> & { children?: unknown } };
const all = (n: unknown, ok: (x: Node) => boolean): Node[] => {
  if (Array.isArray(n)) return n.flatMap((c) => all(c, ok));
  if (!n || typeof n !== 'object') return [];
  const x = n as Node;
  return [...(ok(x) ? [x] : []), ...all(x.props?.children, ok)];
};
const sprites = (n: Node) => all(n, (x) => typeof x.type === 'function' && (x.type as { name: string }).name === 'AtlasSprite');
const text = (n: unknown): string => {
  if (Array.isArray(n)) return n.map(text).join('');
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  return n && typeof n === 'object' ? text((n as Node).props?.children) : '';
};

let character: CharacterRecord;
beforeAll(async () => {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  character = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
});

const toasts: string[] = [];
const sets: object[] = [];
function nodes(c: CharacterRecord) {
  const app = { content, store: { get: () => ({ questDifficulty: 'medium', journeyRegion: null }), set: (s: object) => sets.push(s) }, toast: (t: string) => toasts.push(t), activeMaze: () => null };
  const tree = Journeys({ app: app as never, character: c, onBack: () => {}, onRace: () => {}, onParty: () => {}, partyLive: false });
  return all(tree, (x) => String(x.props?.['data-testid'] ?? '').startsWith('journey-region-'));
}

describe('AC-103G-59 · nút vùng trên bản đồ', () => {
  const path = pathRegions(content);
  it('59-1, 59-5: 4 vùng khoá có bóng boss riêng + 🔒, viền theo gateColor', () => {
    const locked = nodes({ ...character, unlockedRegions: ['village', 'forest'] }).filter((n) => n.props!['data-state'] === 'locked');
    expect(locked).toHaveLength(4);
    locked.forEach((n, i) => {
      const r = path[i + 1]!;
      expect((n.props!.style as Record<string, string>)['--g']).toBe(r.gateColor);
      expect(sprites(n).map((s) => [s.props!.group, s.props!.silhouette, s.props!.still])).toEqual([[`boss_${r.bossId}`, true, true]]);
      expect(text(n)).toContain('🔒');
      // vùng khoá không dùng ảnh mê cung (4 ảnh xám giống nhau, UX-12)
      expect(all(n, (x) => x.props?.class === 'jn-circ')[0]!.props!.style).toBeUndefined();
    });
  });
  it('59-1: CSS vùng khoá không còn xám (#666, grayscale), bóng tô đen', () => {
    const css = readFileSync('src/ui/journeys.css', 'utf8');
    const locked = css.split('\n').filter((l) => l.includes('.jn-node.locked .jn-circ') || l.includes('.jn-node.locked .jn-badge')).join('\n');
    expect(locked).not.toMatch(/grayscale|#666/);
    expect(locked).toContain('var(--g)');
    expect(css).toMatch(/\.jn-circ \.asprite > span \{[^}]*brightness\(0\)/);
  });
  it('59-2, 59-3: dòng cấp + tên vùng trong nhãn đọc; vùng đã mở giữ ảnh, không có bóng', () => {
    const list = nodes({ ...character, unlockedRegions: ['village', 'forest', 'crystal_mine'], flags: { ...character.flags, 'boss:moss_bear': true } });
    list.forEach((n, i) => {
      const r = path[i]!;
      expect(text(n)).toContain(`Cấp ${r.levelRange![0]}–${r.levelRange![1]}`);
      expect(String(n.props!['aria-label'])).toContain(r.name);
    });
    for (const n of list.slice(0, 2)) {
      expect(sprites(n)).toEqual([]);
      expect(JSON.stringify(all(n, (x) => x.props?.class === 'jn-circ')[0]!.props!.style)).toContain('ui/regions/');
    }
    expect([text(list[0]).includes('👑'), text(list[1]).includes('📜')]).toEqual([true, true]);
  });
  it('59-4: chạm vùng khoá vẫn chỉ báo «Hạ 👑 … để mở»', () => {
    toasts.length = sets.length = 0;
    const list = nodes({ ...character, unlockedRegions: ['village', 'forest'] });
    (list[1]!.props!.onClick as () => void)();
    expect(toasts).toEqual([`Hạ 👑 ${path[0]!.bossName} để mở`]);
    expect(sets).toEqual([]);
  });
});
