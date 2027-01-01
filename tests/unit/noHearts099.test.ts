// S99-16 (PD-819): không còn trái tim ngoài cây kỹ năng — chỉ đổi hình hiển thị. talents.json thuộc S98-40 (AC-TT-1, po098.test.ts).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EMOTES } from '@/net/protocol';
import { BUFFS } from '@/sim/buffs';
import { ensureBuffTextures } from '@/game/view/buffIcons';

const HEART = /[\u{2763}\u{2764}\u{2661}\u{2665}\u{1F48C}\u{1F48B}\u{1F493}-\u{1F49F}\u{1F90D}\u{1F90E}\u{1F9E1}\u{1F5A4}\u{1FA75}-\u{1FA77}\u{1F60D}\u{1F970}]/u;
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? files(join(dir, n)) : [join(dir, n)]));
const src = files('src').filter((f) => /\.(tsx?|json|css)$/.test(f) && !/\.test\./.test(f) && !f.endsWith('talents.json'));

describe('S99-16 · bỏ trái tim', () => {
  it('AC-TT-3: 0 ký tự trái tim và 0 frame "heart" trong src', () => {
    const bad = src.flatMap((f) => readFileSync(f, 'utf8').split('\n').flatMap((l, i) => (HEART.test(l) || /frame=["{']+heart\b/.test(l) ? [`${f}:${i + 1}`] : [])));
    expect(bad).toEqual([]);
  });

  it('AC-TT-4: biểu cảm số 2 hiện 💪 «Cố lên», vẫn đủ 8 và cùng số gửi', () => {
    expect(EMOTES[2]).toBe('💪');
    expect(EMOTES).toHaveLength(8);
    expect(readFileSync('src/ui/partyEmote.tsx', 'utf8')).toContain("['Chào', 'Tuyệt', 'Cố lên',");
  });

  it('PD-819 (c): buff hồi là chiếc lá 🌿, hình vẽ không còn là trái tim', () => {
    expect(BUFFS.regen.icon).toBe('🌿');
    const ops: Record<string, string[]> = {};
    const scene = {
      textures: { exists: () => false },
      make: {
        graphics: () => {
          const log: string[] = [];
          const g: unknown = new Proxy({}, { get: (_t, k: string) => (...a: unknown[]) => (k === 'generateTexture' ? (ops[a[0] as string] = log) : log.push(`${k}:${JSON.stringify(a)}`), g) });
          return g;
        },
      },
    };
    ensureBuffTextures(scene as never);
    // Tim cũ = 2 hình tròn bán kính 12 + tam giác; đĩa nền (bán kính 44) không tính.
    expect(ops['buff_regen']!.filter((o) => /^fillCircle:\[\d+,\d+,12\]/.test(o))).toEqual([]);
    expect(ops['buff_regen']!.some((o) => o.startsWith('fillPoints'))).toBe(true);
  });
});
