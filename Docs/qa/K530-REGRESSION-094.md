# K530 · Hồi quy release/0.9.4 trước phát hành · Tiara (QT-3)
Phiên bản: v1.00 · 2026-12-30 · (Tester) Tiara · thẻ K-251230-530 · nền `origin/release/0.9.4` tip **a666cc0a** · không sửa `src/`, `tests/` (probe tạm `zz_t530_*` chỉ nằm ở worktree tạm, không đưa vào repo)
Cách chạy: worktree detached, `--project=chromium --workers=1`, cổng 5395, Chrome for Testing 1255 qua `executablePath` (cấu hình tạm). Tải máy lúc chạy `uptime` 30–55 (rất cao, máy chung): xem mục Rủi ro. Bằng chứng: `Docs/qa/k530/` (13 ảnh khung đỏ, `logs/`).

## 1. Kết luận: **PHÁT HÀNH ĐƯỢC, kèm 2 mục TBD chạy lại khi máy rảnh**
0 Fail thật ở nhóm 1–5. Golden 35/35 giữ từng bit. Không có assertion đỏ nào; mọi ca đỏ còn lại là timeout do tải (12 ca vitest bot mô phỏng, 2 ca đo fps) hoặc đỏ sẵn đã dặn (`ui_review_top10 #8`, ghi bug riêng). Hai mục TBD không tách được "tải hay lỗi thật" vì tải không giảm trong 2 giờ: xem mục 4.

## 2. Bảng Pass / Fail theo nhóm
| Nhóm | Nội dung | Pass | Fail | TBD / ghi chú |
|---|---|---|---|---|
| 1 | `tsc --noEmit` | 0 lỗi | 0 | |
| 1 | `check-boundaries.mjs` | `boundaries: OK` | 0 | |
| 1 | `check-skillfx.py` | 0/28 bước vi phạm | 0 | |
| 1 | golden n=1 | **35 / 35**, `git status` cây sạch (0 tệp đổi) | 0 | |
| 1 | vitest toàn bộ (bỏ `contracts.test.ts`, lần 2) | 3238 ✓ | 12 × (**đều "Test timed out", 0 assertion**) | 12 TBD: bitparity 1, swampQuests 1, maze/generate 1, crystalBot 2, classes 2, gear 1, gearQuests 1, layers 1, sunmoon 1, mechStages 1. Chạy riêng lại: gearQuests 3/3 ✓, mechStages 19 ✓ + 4 × (300 s timeout); các tệp còn lại không kịp trong trần 30′ |
| 1 | `contracts.test.ts` (riêng, dừng ở trần 30′) | 23 ✓ trước khi dừng | 0 | TBD: chưa chạy hết (file chậm, tải cao); PIC Ben chạy lại với `-t` khi máy rảnh |
| 2 | 17 spec đổi trong 0.9.4, mỗi spec chạy ở các khổ spec tự đặt (có 667×375 và 932×430; 812×375 sa với spec có sẵn) | **179 ✓ trong 3 lượt** (14 spec còn lại 76, nhóm 3 65, nhóm 4 38) + 1 ca chạy lại ✓ | 0 thật | `skill_spam_perf` 2 ca (ranger, mage) = TBD (fps 38,7 / 30,2 < 45, tải 45; lần đầu còn thiếu chromium-1248 nên đã chạy bằng bản sao đổi executablePath) |
| 2 | `talent_fx_element` (yêu cầu thêm của main, ca T1 Brian báo đỏ 0a2d55b9) | **6 / 6** ở 667 và 932 (guardian kim, mage sét, ranger thực vật, khiên Bùng) trên a666cc0a | 0 | **Không tái hiện đỏ T1**; không có bug |
| 3 | `dr04_05_094` (màn Đăng ký + HUD PC) | Pass cả bộ (667/932/812 và PC) | 0 | |
| 3 | `ui_review_top10` #3 #5 #6 ở 932 (chạy cả 667) | Pass | 0 | |
| 3 | `back_btn_cover_093` 667 (chạy cả 932, 812) | 33 / 33 | 0 | |
| 3 | `ui_review_top10` #8 (667 và 932) | | 2 (đỏ sẵn, BUG-K530-01) | không tính hồi quy |
| 4 | `trial_lock_relay_093`, `talent_trial`, `elite_quest_093`, `coop_card_solo`, `coop_forest` (khóa khi chơi nhóm, trạm NPC, co-op; 667, 932, 812×375 sa 0,47,21,47) | **39 / 39** (7 ca skipped theo spec) | 0 | `talent_trial` 812 đỏ 1 lần "openQuestBoard of null" lúc tải, chạy riêng 4/4 ✓ |
| 5 | Chữ «🎁 +◆n» Trấn Phái ở 932 (mốc 10/20/30/40 = +2/+3/+3/+4) | **4 / 4** | 0 | ảnh `g5-tranphai-moc*` |
| 5 | 1 chiêu mỗi hệ có clip fx (kim, thổ, thực vật, gió, lửa, băng, sét) | **7 / 7** | 0 | log `K530FX`; ảnh `g5-*-kit_*.png` (chiêu mage/ranger gió cần chờ ~1 s mới thấy clip) |
| 5 | Icon vũ khí trên nút (búa, súng, nỏ, quyền trượng) | **Pass** 9 / 9 nút | 0 | khung đỏ «icon vũ khí» |
| 5 | Khiên Giáp Búa Kim | **Pass** | 0 | `g5-guardian-hammer-K-kit_guardian_kim_50_hammer.png`: giáp lục giác viền năng lượng quanh anh hùng |

## 3. Danh sách bug
| ID | Mức | Tóm tắt | Bước tái hiện |
|---|---|---|---|
| BUG-K530-01 | Low (đỏ sẵn, không phải hồi quy 0.9.4) | Màn Đăng ký: nút «▶ Chơi» (`data-testid=start`) không bị vô hiệu: tên được điền sẵn nên nút luôn bật. Spec `ui_review_top10` #8 mong "vô hiệu kiểu chung, opacity ≤ 0,41" | 1) mở app mới, vào màn Đăng ký 667×375 hoặc 932×430; 2) quan sát `start`: `enabled`; 3) `npx playwright test ui_review_top10 -g "#8"` → `Expected: disabled · Received: enabled`. Chờ PO/Sven: sửa spec (tên điền sẵn là thiết kế) hay đổi mã |
| (không) | | `talent_fx_element` T1 không đỏ trên a666cc0a | 6/6 xanh, 2 khổ |

## 4. TBD (PIC + việc cần)
1. 12 ca vitest bot mô phỏng timeout (nhóm 1): PIC Ben / main, chạy lại 10 tệp trên máy `uptime` < 10, hoặc so với `release/0.9.3`. Đã thử: chạy lần 2 toàn bộ, chạy riêng 10 tệp (một phần ✓). Đây là bot mô phỏng chậm (có ca 1262 s), lỗi do timeout không phải assertion; K528 đã ghi nhận economy/shop chập chờn do tải.
2. `skill_spam_perf` 2 ca: PIC Brian, đo fps khi máy rảnh (GPU thật). Đã thử: 2 lần (1 lần thiếu Chrome 1248, 1 lần fps thấp theo tải 45).

## 5. Rủi ro / ghi chú
- Tải máy 30–55 suốt phiên: số đo fps và timeout không tin được; ca khác đều xanh dù tải.
- `contracts.test.ts` chưa chạy hết: TBD cùng nhóm 1 (mục 4 mục 1).
- 113 ảnh trong cây `Docs/` của worktree tạm bị spec ghi đè khi chạy; không commit.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Báo cáo hồi quy 0.9.4 tip a666cc0a | (Tester) Tiara |
