// Canh lệch: mọi câu app đọc to phải có tệp giọng tạo sẵn trong manifest (chạy `node tools/tts-gen.mjs` khi thêm/đổi câu).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error tệp .mjs không có kiểu
import { collectTexts, fileOf } from './tts-gen.mjs';
import { TUTORIALS } from '../src/app/tutorials';
import { CHEST_WHO, GUIDE_WHO, HINT_DONE, NEXT_CRAFT, NEXT_PET, OFFLINE_SPEECH, spokenLine } from '../src/app/storySpeech';
import { QUEST_ITEM_REASON } from '../src/domain/items/items';
import story from '../src/content/data/story.json';
import npcs from '../src/content/data/npcs.json';

import voiceKeys from '../src/app/voiceKeys.json';
const manifest = JSON.parse(readFileSync('public/audio/voice/manifest.json', 'utf8')) as { files: Record<string, string> };

describe('giọng tạo sẵn · độ phủ', () => {
  it('mọi câu gom được đều có trong manifest và đúng tên tệp theo hash', async () => {
    const texts: Map<string, string> = await collectTexts();
    const missing = [...texts.keys()].filter((t) => manifest.files[t] !== fileOf(t));
    expect(missing).toEqual([]);
  });
  it('thẻ hướng dẫn: mỗi thẻ có câu tóm tắt và câu đầy đủ', () => {
    for (const t of Object.values(TUTORIALS)) {
      // K-260101-428: tệp mang chữ của câu giọng đọc; chưa tạo thì game phát tệp câu cũ.
      for (const line of [`${t.title}. ${t.short}`, `${t.title}. ${t.body}`])
        expect(manifest.files[(voiceKeys as Record<string, string>)[line] ?? line], t.id).toBeTruthy();
    }
  });
  it('câu ghép của App.ts (bảng nhiệm vụ, Hướng dẫn, rương, EP01, mất mạng, vật nhiệm vụ) có giọng', () => {
    const board = (npcs as { name: string; service?: string }[]).filter((n) => n.service === 'board');
    expect(board.length).toBeGreaterThan(0);
    const must: string[] = [OFFLINE_SPEECH, QUEST_ITEM_REASON];
    for (const n of board) must.push(spokenLine(n.name, NEXT_PET), spokenLine(n.name, NEXT_CRAFT), spokenLine(n.name, HINT_DONE));
    for (const q of story.quests) {
      if (q.guide) must.push(spokenLine(GUIDE_WHO, q.guide));
      if (q.grants.chest) must.push(expect.stringMatching(new RegExp(`^${CHEST_WHO}\\. Chọn một món`)) as never);
    }
    const keys = Object.keys(manifest.files);
    for (const t of must) {
      if (typeof t === 'string') expect(manifest.files[(voiceKeys as Record<string, string>)[t] ?? t], t).toBeTruthy();
      else expect(keys.some((k) => (t as { asymmetricMatch(k: string): boolean }).asymmetricMatch(k))).toBe(true);
    }
    // Mỗi MQ chính có câu "Nhiệm vụ chính: …" cho bảng nhiệm vụ.
    for (const q of story.quests.filter((x) => x.kind === 'main')) {
      expect(keys.some((k) => k.includes(`Nhiệm vụ chính: "${q.title}" ở `)), q.id).toBe(true);
    }
  });
  it('hằng số trùng nguồn: lobby OFFLINE_SPEECH, App.EPILOGUE_NPCS', () => {
    const lobby = readFileSync('src/ui/lobby.tsx', 'utf8');
    expect(lobby).toContain(`const OFFLINE_SPEECH = '${OFFLINE_SPEECH}'`);
    const app = readFileSync('src/app/App.ts', 'utf8');
    expect(app).toContain("EPILOGUE_NPCS = ['bao', 'thiet', 'da'] as const");
  });
});
