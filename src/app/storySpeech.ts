// Câu thoại nhiệm vụ do App.ts GHÉP từ dữ liệu (bảng nhiệm vụ, rương chọn 1, EP01, thoại dự phòng, câu Hướng dẫn…).
// Một nguồn duy nhất: App.ts dùng các hàm dựng câu này, còn `tools/tts-gen.mjs` dùng `storyComposedTexts` để tạo sẵn
// tệp giọng cho MỌI câu có thể xuất hiện (tập giá trị hữu hạn). Thuần: không import runtime, chạy được ở Node.
// Phiên bản: v1.00 · 2026-12-26 · Mason (Dev FE)
export interface SQuest {
  id: string;
  kind: string;
  region: string;
  title: string;
  giver: string;
  minLevel: number;
  prereq: string[];
  steps: string[];
  guide?: string;
  rewardText?: string;
  grants: { chest?: { rarity: string; level: number } };
}
export interface SStory {
  quests: SQuest[];
  dialogues: Record<string, { intro?: unknown[]; outro?: unknown[] }>;
  npcs: Record<string, { name: string }>;
}

/** Câu đọc to của một lời thoại: `Tên người nói. câu` (người nói đã đổi tên theo npcs.json). */
export const spokenLine = (who: string, text: string) => `${who}. ${text}`;

export const NEXT_PET = 'Tới Bệ Đồng Hành cạnh Trạm sạc để chọn bạn đồng hành!';
export const NEXT_CRAFT = 'Bác Mộc đã sửa xong lò — vào Xưởng chế tạo món đầu tiên miễn phí!';
export const HINT_DONE = 'Chiến dịch đã hoàn tất — hãy làm nhiệm vụ phụ và săn đồ hiếm nhé!';
export const GUIDE_WHO = 'Hướng dẫn';
export const CHEST_WHO = 'Rương chọn 1';
export const OFFLINE_SPEECH = 'Chưa nối được máy chủ. Nhờ bố mẹ bật máy chủ trong nhà nhé!';

export const hintEpilogue = (title: string, steps: string[]) => `${title}: ${steps.join(' ')}`;
export const hintNeedLevel = (title: string, where: string, minLevel: number, level: number) =>
  `Nhiệm vụ chính "${title}" (${where}) cần cấp ${minLevel} — bạn đang cấp ${level}. Làm nhiệm vụ phụ hoặc luyện thêm ở ${where}.`;
export const hintNeedPrereq = (title: string) => `Hãy hoàn thành "${title}" trước.`;
export const hintAvailable = (title: string, where: string, giver: string) => `Nhiệm vụ chính: "${title}" ở ${where}. Mở cổng vùng để nhận từ ${giver}.`;
export const chestPickText = (rarity: string, level: number, rewardText?: string) => `Chọn một món (${rarity} · cấp ${level}). ${rewardText ?? ''}`;
export const epilogueMeetText = (met: boolean, label: string) => `${met ? '✓' : '◇'} Gặp ${label}`;

/** Thoại dự phòng khi kịch bản chưa có phần intro/outro: mục tiêu / phần thưởng từ dữ liệu nhiệm vụ. */
export const fallbackIntro = (q: Pick<SQuest, 'title' | 'steps'>) => q.steps.map((t) => ({ who: q.title, text: t }));
export const fallbackOutro = (q: Pick<SQuest, 'title' | 'rewardText'>) => [{ who: q.title, text: q.rewardText ?? 'Hoàn thành.' }];

export interface ComposedData {
  story: SStory;
  regions: { id: string; name: string }[];
  rarities: { id: string; name: string }[];
  npcs: { id: string; name: string; service?: string }[];
  /** NPC làng trong EP01 (App.EPILOGUE_NPCS). */
  epilogueNpcs: readonly string[];
  /** Tên người nói cũ → mới (App: content.speakerRename). */
  speakerRename: ReadonlyMap<string, string>;
}

/** Mọi câu ghép có thể phát ra → nguồn. Đã gồm tên người nói. Tập hữu hạn: cấp người chơi lấy trong [cấp mốc trước, cấp nhận − 1]. */
export function storyComposedTexts(d: ComposedData): Map<string, string> {
  const out = new Map<string, string>();
  const who = (w: string) => d.speakerRename.get(w) ?? w;
  const add = (w: string, t: string, src: string) => {
    const s = spokenLine(who(w), t);
    if (!out.has(s)) out.set(s, src);
  };
  const region = (id: string) => d.regions.find((r) => r.id === id)?.name ?? '';
  const npcName = (id: string) => d.story.npcs[id]?.name ?? id;
  const byId = new Map(d.story.quests.map((q) => [q.id, q]));
  const boards = d.npcs.filter((n) => n.service === 'board');
  const board = (text: string, src: string) => boards.forEach((n) => add(n.name, text, src));

  // Bảng nhiệm vụ: câu "bước kế" cố định + gợi ý theo trạng thái của MQ kế tiếp.
  board(NEXT_PET, 'board:next');
  board(NEXT_CRAFT, 'board:next');
  board(HINT_DONE, 'board:hint');
  let prevMin = 1;
  for (const q of d.story.quests.filter((x) => x.kind === 'main')) {
    const where = region(q.region);
    for (let lv = prevMin; lv < q.minLevel; lv++) board(hintNeedLevel(q.title, where, q.minLevel, lv), `board:needLevel:${q.id}`);
    for (const p of q.prereq) {
      const t = byId.get(p)?.title;
      if (t) board(hintNeedPrereq(t), `board:needPrereq:${q.id}`);
    }
    board(hintAvailable(q.title, where, npcName(q.giver)), `board:available:${q.id}`);
    prevMin = Math.max(prevMin, q.minLevel);
  }
  for (const q of d.story.quests.filter((x) => x.kind === 'epilogue')) {
    board(hintEpilogue(q.title, q.steps), `board:epilogue:${q.id}`);
    for (const n of d.epilogueNpcs) {
      const label = d.npcs.find((x) => x.id === n)?.name ?? n;
      for (const met of [true, false]) add(q.title, epilogueMeetText(met, label), `epilogue:${q.id}`);
    }
  }

  for (const q of d.story.quests) {
    // Thoại dự phòng (chưa có intro/outro trong kịch bản).
    const dl = d.story.dialogues[q.id];
    if (!dl?.intro?.length) for (const l of fallbackIntro(q)) add(l.who, l.text, `fallback:intro:${q.id}`);
    if (!dl?.outro?.length) for (const l of fallbackOutro(q)) add(l.who, l.text, `fallback:outro:${q.id}`);
    // Câu Hướng dẫn nối sau thoại mở đầu khi nhận nhiệm vụ.
    if (q.guide) add(GUIDE_WHO, q.guide, `guide:${q.id}`);
    // Rương "chọn 1".
    const c = q.grants.chest;
    if (c) add(CHEST_WHO, chestPickText(d.rarities.find((r) => r.id === c.rarity)?.name ?? c.rarity, c.level, q.rewardText), `chest:${q.id}`);
  }
  return out;
}
