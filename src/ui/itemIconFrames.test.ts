// K-251231-737 (BUG-K720-06): quét MỌI mẫu trang bị của mọi nghề theo đúng luật itemIconFrame (kể cả mẫu không khai `icon`)
// → khung phải có thật trong atlas icons_items, không để ô trống ở Balo / búp bê / thẻ món.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';

const one = (file: string) =>
  (JSON.parse(readFileSync(new URL(`../../public/assets/atlases/${file}`, import.meta.url), 'utf8')) as { frames: Record<string, unknown> }).frames;

/** Nhóm icons_items = atlas chung + atlas riêng của Người Gọi Thú (S99-05). */
const frames = (file: string) => ({ ...one(file), ...one(file.replace('icons_items', 'icons_items_beastmaster')) });

let itemIconFrame: typeof import('./icons').itemIconFrame;
beforeAll(async () => {
  vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 932, innerHeight: 430, location: { search: '' } });
  vi.stubGlobal('location', { search: '' });
  ({ itemIconFrame } = await import('./icons'));
});

describe('mọi mẫu trang bị có hình thật', () => {
  const content = getContent();
  const items = [...content.itemTemplates.values()];

  it.each(['icons_items.json', 'icons_items@2x.json'])('khung itemIconFrame trả về có trong %s', (file) => {
    const has = frames(file);
    const missing = items
      .map((t) => ({ id: t.id, frame: itemIconFrame(content, { templateId: t.id, slot: t.slot }) }))
      .filter((m) => !has[m.frame])
      .map((m) => `${m.id} → ${m.frame}`);
    expect(missing).toEqual([]);
  });

  it.each(['doctor_firefly', 'bubble_lab'])('bộ %s: 13 món, mỗi món một khung riêng trùng id', (setId) => {
    const set = items.filter((t) => t.setId === setId);
    expect(set).toHaveLength(13);
    expect(set.filter((t) => t.icon !== t.id).map((t) => t.id)).toEqual([]);
  });
});
