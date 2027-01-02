// K-260101-129: công tắc «giảm chuyển động» trong game phải tắt hiệu ứng CSS y như cài đặt của máy.
import { describe, expect, it } from 'vitest';
import { createStore } from '@/app/store';
import { followCalmCss } from './motionCss';

const rule = (text: string, cssRules: unknown[] = []) => ({ media: { mediaText: text }, cssRules });
function fakeDoc(sheets: unknown[]) {
  const loads: (() => void)[] = [];
  return { doc: { styleSheets: sheets, addEventListener: (_: string, f: () => void) => void loads.push(f), head: null } as unknown as Document, load: () => loads.forEach((f) => f()) };
}

describe('công tắc giảm chuyển động → luật CSS', () => {
  const reduce = rule('(prefers-reduced-motion: reduce)');
  const noPref = rule('(prefers-reduced-motion: no-preference)');
  const mixed = rule('(prefers-reduced-motion: reduce) and (min-width: 600px)');
  const nested = rule('(prefers-reduced-motion: reduce)');
  const other = rule('(max-height: 420px)');
  const blocked = { get cssRules(): never { throw new Error('khác nguồn'); } };
  const sheets: unknown[] = [blocked, { cssRules: [reduce, noPref, mixed, { cssRules: [nested] }, other, { selectorText: '.a' }] }];
  const { doc, load } = fakeDoc(sheets);
  const store = createStore({ settings: { reduceMotion: false } });
  followCalmCss(store, doc);

  it('tắt công tắc: giữ nguyên, để máy quyết', () => {
    expect(reduce.media.mediaText).toBe('(prefers-reduced-motion: reduce)');
    expect(noPref.media.mediaText).toBe('(prefers-reduced-motion: no-preference)');
  });
  it('bật công tắc: khối reduce luôn áp, khối no-preference không áp, điều kiện khác giữ', () => {
    store.set({ settings: { reduceMotion: true } });
    expect(reduce.media.mediaText).toBe('(min-width: 0px)');
    expect(nested.media.mediaText).toBe('(min-width: 0px)');
    expect(noPref.media.mediaText).toBe('(max-width: 0px)');
    expect(mixed.media.mediaText).toBe('(min-width: 0px) and (min-width: 600px)');
    expect(other.media.mediaText).toBe('(max-height: 420px)');
  });
  it('tệp CSS nạp muộn cũng theo', () => {
    const late = rule('(prefers-reduced-motion: reduce)');
    sheets.push({ cssRules: [late] });
    load();
    expect(late.media.mediaText).toBe('(min-width: 0px)');
  });
  it('tắt lại: trả nguyên văn', () => {
    store.set({ settings: { reduceMotion: false } });
    expect(reduce.media.mediaText).toBe('(prefers-reduced-motion: reduce)');
    expect(mixed.media.mediaText).toBe('(prefers-reduced-motion: reduce) and (min-width: 600px)');
    expect(noPref.media.mediaText).toBe('(prefers-reduced-motion: no-preference)');
  });
});
