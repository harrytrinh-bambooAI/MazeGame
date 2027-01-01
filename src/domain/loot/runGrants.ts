// K-251231-964: sổ phần thưởng `grants` phải gọn, không thì gói nhân vật vượt 512 KB và máy chủ từ chối (413).
// Chỉ khoá THEO LƯỢT CHƠI được dọn; mọi khoá khác (`story:`, `qchain:`, `bossoffer:`, `bosspick:`, khoá lạ) giữ vĩnh viễn.
//   run:<lượt>:<nguồn>  thưởng quái / rương / nhiệm vụ / trùm trong lượt
//   runpg:<lượt>:<n>    trần trang sách quái của lượt
//   ff:<màn>:<giờ>      đom đóm cuối chuyến (mỗi khoá là một chuyến)
// Lượt còn mở = còn mê cung dở trỏ tới, hoặc thuộc nhóm lượt gần nhất (màn ngắn / chơi chung không lưu mê cung dở).
import type { GrantRecord, MazeRecord } from '../records';

/** Số lượt gần nhất luôn giữ (tính riêng cho lượt chơi và cho đom đóm). Lượt nặng nhất đo được ~106 khoá ≈ 19 KB. */
export const RUN_GRANTS_KEPT = 5;

/** Khoá của những lượt đã đóng. */
export function closedRunGrants(grants: Iterable<Readonly<GrantRecord>>, mazes: Iterable<Readonly<MazeRecord>>): string[] {
  const live = new Set([...mazes].map((m) => m.runId));
  const runs = new Map<string, { at: number; keys: string[] }>();
  const fireflies: Readonly<GrantRecord>[] = [];
  for (const g of grants) {
    if (g.key.startsWith('ff:')) fireflies.push(g);
    const id = /^run(?:pg)?:([^:]+):/.exec(g.key)?.[1];
    if (id === undefined) continue;
    const run = runs.get(id) ?? { at: 0, keys: [] };
    run.at = Math.max(run.at, g.at);
    run.keys.push(g.key);
    runs.set(id, run);
  }
  const old = [...runs].sort((a, b) => b[1].at - a[1].at).slice(RUN_GRANTS_KEPT).filter(([id]) => !live.has(id));
  const oldFireflies = fireflies.sort((a, b) => b.at - a.at).slice(RUN_GRANTS_KEPT);
  return [...old.flatMap(([, r]) => r.keys), ...oldFireflies.map((g) => g.key)];
}
