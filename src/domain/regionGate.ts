// US-M4X-02: cờ "cổng vùng chờ mở" (region_gate:*) gắn với lượt chơi một mình đã lưu (lượt dở).
// Hạ boss trong lượt dở → cờ chờ; chỉ khi lượt đó tới lối thoát mới mở vĩnh viễn. Ván chung / màn ngắn
// không lưu lượt dở nên không được xoá hay mở hộ cờ chờ của lượt dở; chúng chỉ mở cổng do boss của chính ván đó.

export type RunKind = 'solo' | 'short' | 'party';

/** Bắt đầu một lượt: có bỏ các cờ chờ không? Chỉ bỏ khi lượt dở đã lưu cũng bị bỏ (hoặc không có lượt dở). */
export function dropGatesOnStart(kind: RunKind, o: { resume: boolean; savedRun: boolean }): boolean {
  if (o.resume) return false;
  if (kind === 'solo') return true; // lượt một mình mới thay lượt dở cũ (maze.end) → cờ chờ của lượt cũ bỏ theo
  return !o.savedRun; // ván chung / màn ngắn giữ nguyên lượt dở → giữ cờ chờ của nó
}

/** Tới lối thoát: mở cờ chờ nào? Lượt một mình mở hết; ván chung / màn ngắn chỉ mở cổng do boss của chính ván. */
export function gatesToConfirm(kind: RunKind, runGates: readonly string[]): 'all' | string[] {
  return kind === 'solo' ? 'all' : [...runGates];
}
