// K-260101-129: công tắc «giảm chuyển động» trong game làm đúng việc của cài đặt máy với CSS: các khối
// `@media (prefers-reduced-motion: …)` sẵn có được ép đúng/sai, nên luật CSS viết một lần dùng cho cả hai.
import type { Store } from '@/app/store';

type Calm = Pick<Store<{ settings: { reduceMotion?: boolean } }>, 'get' | 'subscribe'>;
const REDUCE = '(prefers-reduced-motion: reduce)';
const NO_PREF = '(prefers-reduced-motion: no-preference)';
/** Luật đã đổi → chữ gốc, để trả lại khi tắt công tắc. */
const original = new WeakMap<object, string>();

function walk(rules: ArrayLike<unknown>, calm: boolean) {
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i] as { media?: { mediaText: string }; cssRules?: ArrayLike<unknown> };
    if (r.media) {
      const text = original.get(r) ?? r.media.mediaText;
      if (text.includes('prefers-reduced-motion')) {
        original.set(r, text);
        r.media.mediaText = calm ? text.replaceAll(REDUCE, '(min-width: 0px)').replaceAll(NO_PREF, '(max-width: 0px)') : text;
      }
    }
    if (r.cssRules) walk(r.cssRules, calm);
  }
}

export function followCalmCss(store: Calm, doc: Document = document) {
  let calm = false;
  const apply = () => {
    for (const sheet of Array.from(doc.styleSheets)) {
      try {
        walk(sheet.cssRules, calm);
      } catch {
        /* tệp khác nguồn: không đọc được, không phải của game */
      }
    }
  };
  const follow = (s: { settings: { reduceMotion?: boolean } }) => {
    if (calm === !!s.settings.reduceMotion) return;
    calm = !!s.settings.reduceMotion;
    apply();
  };
  store.subscribe(follow);
  follow(store.get());
  // CSS của màn nạp muộn (chunk tách) tới sau: `load` của <link> không nổi bọt nên bắt ở pha capture; <style> thì nhìn <head>.
  const late = () => void (calm && apply());
  doc.addEventListener('load', late, true);
  if (doc.head) new MutationObserver(late).observe(doc.head, { childList: true });
}
