// K-260101-250: lớp DOM gắn thẳng vào <body> mặc định phải nằm DƯỚI #ui (mọi cửa sổ). Muốn nằm trên thì phải khai ở bảng dưới.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Tệp được tự gắn vào <body> (nằm trên giao diện) và lý do. `underUi.ts` là đường xuống dưới #ui. */
const ON_TOP: Record<string, string> = {
  'src/game/view/underUi.ts': 'nhánh lùi khi trang không có #ui',
  'src/ui/skillPopup.tsx': 'chính là cửa sổ (thẻ chiêu)',
  'src/ui/notice.ts': 'báo lỗi nặng / bản mới, phải hiện cả khi giao diện hỏng',
  'src/ui/voiceOffChip.tsx': 'dấu 🔇 nhỏ ở góc, không nhận chạm',
  'src/game/perf/perfOverlay.ts': 'công cụ đo cho dev',
  'src/ui/errorPanel.tsx': 'thẻ <a> tạm để tải tệp',
  'src/ui/memoryCard.ts': 'thẻ <a> tạm để tải tệp',
  'src/app/logSinks.ts': 'thẻ <a> tạm để tải tệp',
  'src/app/safeArea.ts': 'ô đo vùng an toàn, không thấy',
};

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /(?<!\.test)\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));

describe('lớp gắn thẳng vào <body>', () => {
  it('chỉ tệp đã khai mới được nằm trên các cửa sổ', () => {
    const found = files('src').filter((f) => /document\.body\.(append|appendChild|prepend|insertBefore)\(/.test(readFileSync(f, 'utf8').replace(/else document\.body\.append\(domRoot\)/, '')));
    expect(found.filter((f) => !(f in ON_TOP))).toEqual([]);
  });
  it('dấu HUD và lớp Giữ Cổng không đặt z-index (đứng trước #ui thì z-index sẽ đè cửa sổ)', () => {
    expect(readFileSync('src/game/scenes/HudScene.ts', 'utf8')).not.toMatch(/z-index:\d/);
    expect(readFileSync('src/game/view/holdHud.css', 'utf8')).not.toMatch(/\.hg-(frame|go|plate)[^{]*\{[^}]*z-index/);
  });
});
