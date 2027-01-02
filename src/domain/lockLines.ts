// US-103-PHAN-KHOA: câu của thẻ khoá. Thuần chuỗi, không import gì: `tools/tts-gen.mjs` đọc thẳng tệp này để tạo giọng.

/** Chờ bản mới (PD-1147): chế độ / phần không phải chế độ. Không số bản, không ngày. */
export const SOON_MODE = 'Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!';
export const SOON_PART = 'Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!';

/** Mở bằng chơi: nói cách mở (bảng 2.2). */
export const bossLine = (boss: string) => `Hạ 👑 ${boss} để mở`;
export const questsLine = (left: number) => `Xong thêm ${left} nhiệm vụ 📜 để mở`;
export const levelLine = (lv: number) => `Lên cấp ${lv} để mở`;
export const PREREQ_LINE = 'Xong nhiệm vụ trước để mở';
export const VERY_HARD_LINE = 'Mở sau khi thanh tẩy Rồng';

type Region = { id: string; index: number; bossId?: string | null | undefined; bossName?: string | null | undefined };

/** Vùng chưa mở: hạ boss vùng liền trước (cùng câu với đường vùng của Hành trình). */
export const openRegionLine = (regions: readonly Region[], regionId: string): string => {
  const at = regions.find((r) => r.id === regionId)?.index ?? 0;
  return bossLine(regions.find((r) => r.index === at - 1)?.bossName ?? 'boss');
};

/** Chữ để loa đọc: bỏ hình 👑 📜 (giữ chữ trên màn như bảng của PO). */
export const lockSay = (line: string): string => line.replace(/[👑📜]/gu, '').replace(/\s+/g, ' ').trim();

/** Mọi câu thẻ khoá có thể đọc — tập hữu hạn, để tạo giọng sẵn. */
export function lockVoiceTexts(c: { regions: readonly Region[]; story: { quests: readonly { kind: string; region: string; minLevel: number }[] }; coopQuests: readonly { minLevel: number }[] }): string[] {
  const path = c.regions.filter((r) => r.index > 0);
  const mains = Math.max(0, ...path.map((r) => c.story.quests.filter((q) => q.kind === 'main' && q.region === r.id).length));
  const levels = [...c.story.quests.filter((q) => q.kind !== 'main'), ...c.coopQuests].map((q) => q.minLevel).filter((n) => n > 1);
  return [
    ...new Set(
      [
        SOON_MODE,
        SOON_PART,
        PREREQ_LINE,
        VERY_HARD_LINE,
        ...path.flatMap((r) => (r.bossName ? [bossLine(r.bossName)] : [])),
        ...Array.from({ length: Math.max(0, mains - 1) }, (_, i) => questsLine(i + 1)),
        ...levels.sort((a, b) => a - b).map(levelLine),
      ].map(lockSay),
    ),
  ];
}
