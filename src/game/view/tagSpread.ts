// Thẻ tên các bé đứng sát nhau (luật 14, B-K-251229-350): mỗi thẻ nâng lên tới hàng đầu tiên chưa vướng thẻ nào chồng (cả ngang lẫn dọc).
// Trả về độ nâng (px, bội của `h`) theo đúng thứ tự đầu vào; `x` = tâm, `w` = bề rộng thẻ (kể cả cột sóng bên cạnh), `y` = đáy thẻ khi chưa nâng (mặc định 0).
export function spreadTags(tags: readonly { x: number; w: number; y?: number }[], h: number): number[] {
  const lift: number[] = [];
  tags.forEach((t, i) => {
    let up = 0;
    while (tags.slice(0, i).some((u, j) => Math.abs(u.x - t.x) < (u.w + t.w) / 2 && Math.abs((u.y ?? 0) - lift[j]! - ((t.y ?? 0) - up)) < h)) up += h;
    lift.push(up);
  });
  return lift;
}
