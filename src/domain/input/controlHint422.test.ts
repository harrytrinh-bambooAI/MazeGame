// K-260101-422: quét mọi câu trong dữ liệu và mã — chơi chạm hoặc tay cầm không còn tên phím bàn phím.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseSync } from 'vite';
import { describe, expect, it } from 'vitest';
import { hintText, setPadKind } from './controlHint';

const VI = /[àáảãạăâđèéẻẽẹêìíỉĩịòóỏõọôơùúủũụưỳýỷỹỵÀÁẢÃẠĂÂĐÈÉÊÌÍÒÓÔƠÙÚƯỲÝ]/;
/** Tên phím đứng riêng, hoặc chữ «phím». */
const LEAK = /(^|[^\p{L}\p{N}])(E|J|K|L|H|U|M|G|F|Tab|Esc|Space|␣|W A S D)(?![\p{L}\p{N}])|(?<!bàn )[Pp]hím/u;
/** Không phải câu cho bé đang chạm / cầm tay cầm: bảng đổi phím của bàn phím, bảng lệnh thử, bản dựng 3D thử, nhật ký. */
const SKIP = /\.test\.|golden|controlHint|ui\/settings\.tsx|ui\/cheats|render3d|worldLogger|\/dev\/|cheat/;

const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
function codeTexts(file: string): string[] {
  const out: string[] = [];
  const visit = (v: unknown): void => {
    if (!v || typeof v !== 'object') return;
    const n = v as { type?: string; value?: unknown; quasis?: { value: { cooked?: string } }[] };
    if ((n.type === 'Literal' || n.type === 'JSXText') && typeof n.value === 'string') out.push(n.value);
    if (n.type === 'TemplateLiteral') out.push(n.quasis!.map((q) => q.value.cooked ?? '').join('…'));
    else Object.values(v).forEach(visit);
  };
  const res = parseSync(file, readFileSync(file, 'utf8'));
  if (res.errors.length) throw new Error(`${file}: ${res.errors[0]!.message}`);
  visit(res.program);
  return out;
}
/** Bỏ `note` / `_note`: ghi chú nội bộ của tệp dữ liệu, không hiện ra. */
const jsonTexts = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => (/^_?note/.test(k) ? [] : jsonTexts(x))) : []);
const ALL = walk('src')
  .filter((f) => /\.(tsx?|json)$/.test(f) && !SKIP.test(f))
  .flatMap((f) => (f.endsWith('.json') ? jsonTexts(JSON.parse(readFileSync(f, 'utf8'))) : codeTexts(f)))
  .filter((t) => VI.test(t));

describe('không lọt tên phím', () => {
  it('quét được đủ nguồn', () => {
    expect(ALL.length).toBeGreaterThan(500);
    expect(ALL.filter((t) => LEAK.test(t)).length).toBeGreaterThan(30);
  });
  for (const mode of ['touch', 'pad'] as const)
    it(mode, () => {
      expect(ALL.map((t) => hintText(t, mode)).filter((t) => LEAK.test(t))).toEqual([]);
    });
  it('chạm: gọi đúng tên nút trên màn', () => {
    expect(hintText('đứng cạnh và nhấn E.', 'touch')).toBe('đứng cạnh và chạm nút Dùng.');
    expect(hintText('Bấm E gần nhau', 'touch')).toBe('Chạm nút Dùng gần nhau');
    expect(hintText('GIỮ nút E (hoặc phím E) cho tới khi', 'touch')).toBe('GIỮ nút Dùng cho tới khi');
    expect(hintText('Bấm K để dùng kỹ năng', 'touch')).toBe('Chạm nút kỹ năng để dùng kỹ năng');
    expect(hintText('Lại gần rương hoặc cửa, chạm E', 'touch')).toBe('Lại gần rương hoặc cửa, chạm nút Dùng');
    expect(hintText('nút 🤝 (phím F) cho bạn', 'touch')).toBe('nút 🤝 cho bạn');
    expect(hintText('Mở khóa kỹ năng phím K!', 'touch')).toBe('Mở khóa nút kỹ năng!');
  });
  it('tay cầm: tên nút tay cầm; ô phím đơn cũng đổi', () => {
    setPadKind('ps');
    expect(hintText('đứng cạnh và nhấn E.', 'pad')).toBe('đứng cạnh và nhấn R1.');
    expect(hintText('E', 'pad')).toBe('R1');
    expect(hintText('Nhấn J để đánh, E để mở rương', 'pad')).toBe('Nhấn ✕ để đánh, R1 để mở rương');
    setPadKind('unknown');
  });
  it('chữ E / K đứng riêng trong câu thường không bị đổi; bàn phím giữ nguyên', () => {
    for (const t of ['Bạn ở khu E rồi', 'Nhóm K đã về đích', 'Vitamin E giúp bé khoẻ', 'Size L', 'Cấp M'])
      for (const mode of ['touch', 'pad'] as const) expect(hintText(t, mode)).toBe(t);
    expect(hintText('nhấn E', 'keyboard')).toBe('nhấn E');
  });

  it('cần điều khiển thì kéo / gạt, không «bấm» (K-428)', () => {
    expect(hintText('Bấm W A S D để đi, J để đánh.', 'pad')).toMatch(/^Gạt cần trái hoặc D-pad để đi/);
    expect(hintText('Bấm W A S D để đi, J để đánh.', 'touch')).toMatch(/^Kéo cần điều khiển bên trái để đi/);
  });
});
