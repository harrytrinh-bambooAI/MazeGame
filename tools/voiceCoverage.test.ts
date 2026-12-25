// Canh lệch: mọi câu app đọc to phải có tệp giọng tạo sẵn trong manifest (chạy `node tools/tts-gen.mjs` khi thêm/đổi câu).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error tệp .mjs không có kiểu
import { collectTexts, fileOf } from './tts-gen.mjs';
import { TUTORIALS } from '../src/app/tutorials';

const manifest = JSON.parse(readFileSync('public/audio/voice/manifest.json', 'utf8')) as { files: Record<string, string> };

describe('giọng tạo sẵn · độ phủ', () => {
  it('mọi câu gom được đều có trong manifest và đúng tên tệp theo hash', async () => {
    const texts: Map<string, string> = await collectTexts();
    const missing = [...texts.keys()].filter((t) => manifest.files[t] !== fileOf(t));
    expect(missing).toEqual([]);
  });
  it('thẻ hướng dẫn: mỗi thẻ có câu tóm tắt và câu đầy đủ', () => {
    for (const t of Object.values(TUTORIALS)) {
      expect(manifest.files[`${t.title}. ${t.short}`], t.id).toBeTruthy();
      expect(manifest.files[`${t.title}. ${t.body}`], t.id).toBeTruthy();
    }
  });
});
