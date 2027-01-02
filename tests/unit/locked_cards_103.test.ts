// TC-103-PHAN-KHOA (K-260101-444): K-1-8-1 (hai câu hẹn không mang số bản / ngày) và K-5-2-1 (khoá «mở bằng chơi» không dùng câu hẹn).
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { bossLine, levelLine, lockSay, lockVoiceTexts, openRegionLine, PREREQ_LINE, questsLine, SOON_MODE, SOON_PART, VERY_HARD_LINE } from '@/domain/lockLines';

const content = getContent();
const voice = Object.keys((JSON.parse(readFileSync('public/audio/voice/manifest.json', 'utf8')) as { files: Record<string, string> }).files);
const DATE = /\d|bản\s*\d|ngày|tháng|thứ (hai|ba|tư|năm|sáu|bảy)|chủ nhật/iu;
const SOON = /phiên bản tiếp theo|hẹn gặp lại/iu;

describe('thẻ khoá', () => {
  it('TC-103K-1-8-1: hai câu hẹn (mã và chữ nguồn giọng) không có chữ số, số bản, ngày, tháng, thứ', () => {
    const spoken = voice.filter((t) => /phiên bản tiếp theo/iu.test(t));
    expect(spoken.sort()).toEqual([SOON_MODE, SOON_PART].map(lockSay).sort());
    for (const line of [SOON_MODE, SOON_PART, ...spoken]) expect(line).not.toMatch(DATE);
  });

  it('TC-103K-5-2-1: mọi chuỗi của khoá mở bằng chơi (hàm dựng câu + dữ liệu) không có câu hẹn', () => {
    const built = [
      PREREQ_LINE,
      VERY_HARD_LINE,
      ...content.regions.flatMap((r) => [openRegionLine(content.regions, r.id), ...(r.bossName ? [bossLine(r.bossName)] : [])]),
      ...Array.from({ length: content.story.quests.length }, (_, i) => questsLine(i + 1)),
      ...Array.from({ length: 60 }, (_, i) => levelLine(i + 1)),
      ...lockVoiceTexts(content).filter((t) => t !== lockSay(SOON_MODE) && t !== lockSay(SOON_PART)),
    ];
    expect(built.length).toBeGreaterThan(70);
    for (const line of built) expect(line).not.toMatch(SOON);
    const dir = 'src/content/data';
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) expect(readFileSync(`${dir}/${f}`, 'utf8'), f).not.toMatch(/phiên bản tiếp theo|hẹn gặp lại nhé/iu);
  });
});
