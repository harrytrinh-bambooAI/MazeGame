// K-260101-276 (phần sót của 129): các chuyển động CSS còn lại cũng dừng khi bật giảm chuyển động (máy hoặc công tắc, motionCss.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Nội dung mọi khối `@media (prefers-reduced-motion: reduce)` của một tệp CSS. */
function calm(file: string) {
  const css = readFileSync(file, 'utf8');
  let out = '';
  for (let at = css.indexOf('@media (prefers-reduced-motion: reduce)'); at >= 0; at = css.indexOf('@media (prefers-reduced-motion: reduce)', at + 1)) {
    let depth = 0;
    let i = css.indexOf('{', at);
    const start = i;
    do depth += css[i] === '{' ? 1 : css[i] === '}' ? -1 : 0;
    while (++i < css.length && depth > 0);
    out += css.slice(start + 1, i - 1) + '\n';
  }
  return out;
}
const rule = (file: string, selector: string) =>
  [...calm(file).matchAll(/([^{}]+)\{([^}]*)\}/g)].filter((m) => m[1]!.split(',').map((s) => s.trim()).includes(selector)).map((m) => m[2]!).join(';');

describe('giảm chuyển động: phần còn sót', () => {
  it.each([
    ['src/ui/styles.css', '.tb', 'transition: none'],
    ['src/ui/styles.css', '.tj-hint', 'transition: none'],
    ['src/ui/tutorial.css', '.coach-tick', 'animation: none'],
    ['src/ui/uiShared.css', '.btn.close-x', 'transition: none'],
    ['src/ui/uiShared.css', '.btn.pc-x', 'transition: none'],
    ['src/ui/uiShared.css', '.rn-btn.rn-x', 'transition: none'],
    ['src/ui/uiShared.css', '.coach-bubble .coach-skip', 'transition: none'],
    ['src/ui/uiShared.css', '.tr-btn.icon.tr-x', 'transition: none'],
  ])('%s %s → %s', (file, selector, want) => expect(rule(file, selector)).toContain(want));

  it('vòng giữ nút là thông tin: vẫn đầy dần theo nấc, không quét liền', () => {
    const r = rule('src/ui/skillPopup.css', '.tb.holding::before');
    expect(r).toContain('animation-timing-function: steps(4, end)');
    expect(r).not.toContain('animation: none');
  });
});
