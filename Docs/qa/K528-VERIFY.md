Phiên bản: v1.00 · 2026-12-30
# K528 · shop.test.ts và economy.test.ts: đỏ do tải hay do 0.9.4? (Jennie, QT-5)

Nguồn: `origin/release/0.9.3` = cd999975 (gốc); `origin/release/0.9.4` = 0a2d55b9 (tip). Chạy `npx vitest run <tệp>` tuần tự, 2 worktree detached, máy chung tải 36–49 (uptime load avg 1 phút). Không tạo tải giả.

| Lần | Bản | Tệp | Kết quả | Thời gian | Load 1 phút |
|---|---|---|---|---|---|
| 1 | 0.9.3 | shop | FAIL (SHOP-05 timeout 60000 ms) | 81 s | 42,9 |
| 1 | 0.9.3 | economy | Pass 44/44 | 10 s | 45,2 |
| 1 | 0.9.4 | shop | Pass | 75 s | 44,6 |
| 1 | 0.9.4 | economy | Pass 44/44 | 5 s | 42,7 |
| 2 | 0.9.3 | shop | Pass | 33 s | 40,8 |
| 2 | 0.9.3 | economy | FAIL (SELL-01 `autoSold > 0` nhận 0, dòng 120) | 5 s | 40,6 |
| 2 | 0.9.4 | shop | Pass | 45 s | 40,1 |
| 2 | 0.9.4 | economy | Pass 44/44 | 7 s | 35,9 |
| 3 | 0.9.3 | shop | Pass | 50 s | 40,8 |
| 3 | 0.9.3 | economy | Pass 44/44 | 5 s | 36,6 |
| 3 | 0.9.4 | shop | Pass | 60 s | 39,2 |
| 3 | 0.9.4 | economy | Pass 44/44 | 6 s | 49,2 |

Tổng: 0.9.3 = 4 Pass / 2 Fail; 0.9.4 = 6 Pass / 0 Fail. Log: `/Users/harry/.claude/jobs/51cfd598/tmp/k528-*.log`.

## Kết luận
- shop.test.ts (SHOP-05, χ² 1 triệu ô): **(a)** có sẵn từ trước, chỉ do tải. Thời gian 33–81 s khi load ~40, sát/vượt trần 60 s; lỗi duy nhất là timeout (không sai số), xảy ra trên 0.9.3. Tệp `src/domain/shop/` và test không đổi giữa 0.9.3 và 0.9.4 (git diff trống).
- economy.test.ts (SELL-01): **(c)** có sẵn nhưng là lỗi thật dạng chập chờn, không do tải (chạy 5 s, lỗi là khẳng định `autoSold > 0` sai, không phải timeout). Đỏ 1/3 lần trên 0.9.3, 0/3 trên 0.9.4; mẫu 3 lần quá nhỏ để nói 0.9.4 đã được sửa. Test dựa vào rơi đồ ngẫu nhiên (40 lần nhận thưởng mà không món nào bị tự bán thì đỏ). Đề xuất Charlie xác nhận nguồn ngẫu nhiên/seed của reward.claim rồi cố định seed hoặc bỏ điều kiện bắt buộc có ít nhất một món bị bán.
- Không có bằng chứng (b): `git log origin/release/0.9.3..origin/release/0.9.4 -- src/domain/shop src/services/local src/content` chỉ có cb20da28, 1a04169c, ab03a4c3, không đụng hai tệp test, và 0.9.4 không đỏ lần nào.
- Gợi ý ngoài phạm vi (không sửa code): nâng timeout SHOP-05 hoặc giảm số ô khi máy tải.

Lịch sử: v1.00 · 2026-12-30 · tạo · Jennie (QT-5), thẻ K-251230-528
