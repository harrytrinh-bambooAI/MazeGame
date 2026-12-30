// Cây Trấn Phái kiểu cũ của Hộ vệ (0.9.4, đóng băng) cho test: Pháp sư / Xạ thủ còn dùng đúng mô hình đó tới khi làm lại (TRAN-PHAI-ASCENDANCY v1.07),
// nên các test luật cũ chạy trên bản đóng băng này thay vì cây vòng tròn mới của Hộ vệ. Chỉ dùng trong test.
import { buildContent, RAW_CONTENT, type Content } from '@/content';
import legacyGuardian from './talentsGuardian094.json';

type RawTree = { classId: string; kind: string };

/** `RAW_CONTENT.talents` với cây Hộ vệ kiểu cũ; `over` ghi đè cờ (live, t4Live, earnLive…). */
export function legacyTalents(over: Record<string, unknown> = {}): Record<string, unknown> {
  const raw = RAW_CONTENT.talents as { trees: RawTree[] };
  return { ...raw, trees: raw.trees.map((t) => (t.classId === 'guardian' && t.kind === 'class' ? legacyGuardian : t)), ...over };
}

export const legacyContent = (over: Record<string, unknown> = {}): Content => buildContent({ ...RAW_CONTENT, talents: legacyTalents(over) });
