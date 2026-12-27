Phiên bản: v1.00 · 2026-12-27
# K-251227-230 · Kiểm sau gộp v0.7.9 → feat/0.4.3 (Helen, QT-1)
Merge = origin/merge/079-into-043 @ 822a2a87 · Base = origin/feat/0.4.3 @ 89fa985b · workers=1, PW_PORT=5299, relay 5300. Máy tải 43–65 (10 core).

| # | Kiểm | Merge 822a2a87 | Base 89fa985b | Kết luận |
|---|---|---|---|---|
| 1 | vitest src/sim/contracts.test.ts | Blocked | Blocked | Ca bot chạy vòng đồng bộ, >25 phút chưa xong ở cả hai nhánh (tải 50+); đã dừng, không có kết quả Pass/Fail |
| 2 | vitest src/sim/layers.test.ts | Blocked | Blocked | Không chạy tới được: ca 1 chiếm hết ngân sách; không có dữ kiện so sánh |
| 3 | vitest src/sim/sunmoon.test.ts | Blocked | Blocked | Như trên |
| 4 | e2e power_chip_matrix | Pass (3/3, 2,5 phút) | Blocked | Tệp spec KHÔNG có trên base ("No tests found") → không so được; merge xanh |
| 5 | e2e party_story_mode (relay local) | Fail 5/6 pass; đỏ ca 1920x1080 Cốt truyện (timeout 420 s ở chờ `lobby-create`, 7,0 phút) | Blocked | Spec không có trên base; nghi ngờ do tải (667x375 và 932x430 cùng ca xanh 2,1–2,5 phút, 1920 ca Tự do xanh 51 s); chưa rerun để xác nhận |

Ghi chú:
- Lần chạy đầu 3 vitest lỗi cờ (`--poolOptions`), chạy lại bằng `--no-file-parallelism --maxWorkers=1` nhưng treo như trên.
- Mục 4–5 chỉ có ở merge (v0.7.9 thêm spec) → "đỏ cả hai/chỉ merge" không áp dụng; cần so bằng cách chép spec sang base.
- Việc cần: chạy lại 1–3 trên máy rảnh (hoặc `-t` từng ca), rerun riêng ca 1920 Cốt truyện.
- Log: /Users/harry/.claude/jobs/51cfd598/tmp/k230log/ (k230t-power.log, k230t-party.log, v-t-contracts.log, v-b-contracts.log).

## Lịch sử
- v1.00 · 2026-12-27 · tạo bản đầu · Helen
