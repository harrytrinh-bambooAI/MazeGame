// K-260101-475 · TC-103L-4-5-2: giọng tạo sẵn của hai câu mới ở Làng (AC-103L-4-5, 4-6).
import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error tệp .mjs không có kiểu
import { collectTexts } from './tts-gen.mjs';

const TIP = 'Đi theo lối sáng nhất tới cổng, hoặc chạm biểu tượng ở giữa nhé!';
const TIP_PLAZA = 'Chạm biểu tượng ở giữa để chọn cổng nhé!';

describe('TC-103L-4-5-2 · giọng tạo sẵn của hai câu mới (AC-4-5, 4-6)', () => {
  it.each([TIP, TIP_PLAZA])('«%s»: đúng 1 mp3, tệp có thật và > 0 byte, chữ nguồn khớp từng ký tự', async (tip) => {
    const line = `Lên đường thôi. ${tip}`;
    const files = (JSON.parse(readFileSync('public/audio/voice/manifest.json', 'utf8')) as { files: Record<string, string> }).files;
    const keys = Object.keys(files).filter((k) => k.includes(tip));
    expect(keys).toEqual([line]);
    expect(files[line]).toMatch(/\.mp3$/);
    expect(statSync(`public/audio/voice/${files[line]}`).size).toBeGreaterThan(0);
    const texts: Map<string, string> = await collectTexts();
    expect(texts.has(line)).toBe(true);
  });
});
