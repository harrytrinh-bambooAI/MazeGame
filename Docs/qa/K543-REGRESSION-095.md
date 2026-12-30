# K543 · Hồi quy release/0.9.5 trước phát hành · Tiara (QT-3)
Phiên bản: v1.00 · 2026-12-31 · (Tester) Tiara · thẻ K-251230-543 · nền `origin/release/0.9.5` tip **cfa6a4be** · không sửa `src/`, `tests/` (probe tạm `_k543_probe.spec.ts` chỉ nằm ở worktree tạm, không đưa vào repo)
Cách chạy: worktree detached, `--project=chromium --workers=1`, cổng 5395, Chrome for Testing 1255 qua `executablePath` (cấu hình tạm). Tải máy lúc chạy `uptime` 5–60 (máy chung, không tạo tải giả). Bằng chứng: `Docs/qa/k543/` (6 ảnh khung đỏ, `logs/`).

## 1. Kết luận: **PHÁT HÀNH ĐƯỢC**
0 lỗi thật của 0.9.5. Phần mới (trần quái một mình, cây Trấn Phái vòng 3 nghề, số hiển thị khớp sim, đổi vũ khí giữa màn) đều Pass. Golden 35/35 giữ từng bit. Hai mục đỏ còn lại không do 0.9.5: `KIT-REG-08` là spec cũ (game đổi từ 0.7.10, mục 3), `talent_fx_element` đỏ y hệt trên nền 0.9.4 và a666cc0a (mục 3, TBD cho Brian). Mức tin: cao cho phần mới, vừa cho `talent_fx_element` (chưa rõ nguyên nhân, nhưng đã chứng minh có sẵn từ bản trước).

## 2. Bảng Pass / Fail theo nhóm
| Nhóm | Nội dung | Pass | Fail | Ghi chú |
|---|---|---|---|---|
| 1 | `tsc --noEmit` | 0 lỗi | 0 | |
| 1 | `check-boundaries.mjs` | `boundaries: OK` | 0 | |
| 1 | `check-skillfx.py` | 0/28 bước vi phạm | 0 | |
| 1 | golden n=1 (`golden.test.ts`) | **35 / 35**, `git status` cây sạch (0 tệp đổi) | 0 | |
| 1 | vitest toàn bộ (bỏ `contracts.test.ts`) | 307/313 tệp, **3304 ✓** (5 tệp skipped, 18 ca skipped, 3 expected fail) | 1 timeout 300 s | `sunmoon.test.ts` "bot hết mê cung Lâu Đài" đỏ do tải (0 assertion); chạy riêng lại **3/3 ✓** (87 s) |
| 1 | `contracts.test.ts` (riêng) | **49 / 49** | 0 | |
| 2 | 7 spec e2e đổi trong 0.9.5: `b373_damage_numbers` 2, `kit_display_talent` 2, `kit_weapon_swap` 1, `lane_hint` 21, `talent_ring` 27, `talent_ring_classes` 24, `talent_t4_lock` 1 (khổ spec tự đặt: 667, 932, 812×375 sa21) | **77 / 78** lượt đầu; ca đỏ chạy riêng lại ✓ (9/9), lặp 3 lần ✓ (9/9) | 0 thật | 1 đỏ lượt đầu `talent_ring` Hộ vệ 932 AC-E2-3-9 (`talent-reject` chưa hiện, tải 20): không tái hiện 4 lần sau. `talent_tab.spec.ts` bị xoá trong 0.9.5 (D), không còn để chạy |
| 3 | Cây Trấn Phái 3 nghề: `talent_ring` (Hộ vệ) + `talent_ring_classes` (Pháp sư, Xạ thủ) + `kit_display_talent` + `kit_weapon_swap`, 667 / 932 / 812 sa21 | **54 / 54** (tính trong lượt nhóm 2, cùng bản) | 0 | không cuộn, nút lớn ≥ 56, nhỏ ≥ 44, không chồng, trong vùng an toàn |
| 3 | `KIT-REG-13` Sữa/Kem/Bơ cấp 50 chơi tới boss (bot, god) | **3 / 3** | 0 | |
| 3 | `KIT-REG-08` LAN 3 người, Sữa cấp 30 | | **1 / 1 (đỏ 2 lần liên tiếp)** | assertion `K/L/SPACE không bắt đầu bằng kit_` sai. **Không phải lỗi 0.9.5**: spec viết 27/12 cho "chơi chung giữ bộ cũ (CLASS-PARTY-A)"; commit d2dc5c5a (27/12, từ v0.7.10, CHANGELOG "Chơi chung dùng hệ chiêu mới", IN-61) bật `classKit` cho ván đội. Kết quả `kit_*` là hành vi đúng hiện tại. Ghi BUG-K543-01 (spec lỗi thời) |
| 4 | `dr04_05_094` | **15 / 15** | 0 | |
| 4 | `ui_review_top10` | 14 / 16 | 2 (#8 ở 667 và 932, **BUG-K530-01 đỏ sẵn, không tính**) | |
| 4 | `back_btn_cover_093` | **36 / 36** | 0 | |
| 4 | `talent_fx_element` | 2 / 8 (lượt 1: 4/8, lượt 2: 2/8) | 6 (cùng ca AC-092-17-3 "T1 có icon", theo khổ 667 và 932) | **Có sẵn từ bản trước**: chạy y hệt trên `origin/release/0.9.4` (1f5e8622) cũng 2/8, và trên a666cc0a (tip K530 từng báo 6/6 xanh) cũng 2/8. Không do code 0.9.5. TBD, xem mục 4 |
| 5 | Cây vòng 3 nghề ở 932 | **Pass** | 0 | Hộ vệ 16 nút (10 lớn, 6 nhỏ), Pháp sư 16 (11 lớn, 5 nhỏ), Xạ thủ 14 (11 lớn, 3 nhỏ). Ảnh `ring-guardian-932.png`, `ring-mage-932.png`, `ring-ranger-932.png` (khung đỏ + mũi tên) |
| 5 | Mua 1 nút lớn (Xạ thủ, Cung Căng `vk1.1`, kind `major`, +4,5 % chí mạng, cầm cung) | **Pass** | 0 | Balo 💥 Chí mạng **27 % → 31 %** (đúng +4,5 % làm tròn), nút `owned`, điểm Trấn Phái dùng 2. Ảnh `buy-1-balo-truoc.png`, `buy-2-ring-sau-mua.png`, `buy-3-balo-sau.png`. Chiến lực ⚡ 365 không đổi (chiến lực không tính chí mạng, hợp lý) |
| 5 | Đầm chơi một mình 1 lượt (autoplay ×3, god, 60 s, lấy mẫu mỗi 5 s) | **Pass** | 0 | quái thường sinh ra **45** (= trần PD-634), đang sống tối đa 45, không bao giờ > 45. Ảnh `dam-solo.png`. Thêm vitest `soloCap.test.ts` (Đầm 200 seed ≤ 45) nằm trong nhóm 1 |

## 3. Danh sách bug
| ID | Mức | Tóm tắt | Bước tái hiện |
|---|---|---|---|
| BUG-K543-01 | Low (spec lỗi thời, không chặn phát hành) | Spec `KIT-REG-08` (tests/e2e/class_kit_run_ui_reg.spec.ts:407) vẫn mong ván đội dùng bộ chiêu cũ; từ 0.7.10 ván đội dùng `kit_*` | 1) `npx playwright test class_kit_run_ui_reg -g KIT-REG-08`; 2) `Expected false · Received true` ở dòng 407. Đề nghị Will/Sven sửa spec (đổi mong đợi sang `kit_*`) hoặc PO xác nhận lại PD |
| BUG-K543-02 | Low (có sẵn ≤ 0.9.4, không phải hồi quy 0.9.5), chưa rõ do spec hay game | `talent_fx_element` AC-092-17-3: sau 450 ms chữ gộp ở tầng T1 không bắt đầu bằng icon Lối (`T1 có icon: ` rỗng) ở cả 3 nghề × 2 khổ (6/8 đỏ) | 1) `PW_PORT=… npx playwright test talent_fx_element`; 2) lỗi `T1 có icon:` rỗng; 3) cùng kết quả trên 0.9.4 và a666cc0a nên không do 0.9.5. K530 từng 6/6 xanh trên a666cc0a: nghi phụ thuộc đồng hồ/tải (chữ nổi hết hạn trước 450 ms) |
| BUG-K530-01 | Low (đỏ sẵn) | `ui_review_top10` #8 đăng ký: nút Chơi không vô hiệu | như K530, không tính |

## 4. TBD (PIC + việc cần)
1. `talent_fx_element` 6 ca (BUG-K543-02): PIC Brian, kiểm khi máy rảnh `uptime` < 5 hoặc đo thật chữ nổi T1; đã thử: chạy lại 1 lần, đối chứng trên 0.9.4 và a666cc0a (đều đỏ). Không chặn phát hành vì không thuộc phạm vi đổi của 0.9.5.

## 5. Rủi ro / ghi chú
- Ảnh `ring-guardian-932.png`: thẻ nổi cyan «Khiên Bùng ➜ Balo/Sách» (thông báo mở khoá khi cheat lên cấp 40) che 3 nút phía dưới lúc chụp; đây là thông báo tạm, spec `talent_ring_classes` kiểm hitbox/chồng vẫn Pass. Không phải lỗi.
- Ảnh `dam-solo.png` hiện nhân vật Lv 1 (cheat level chạy khi chưa vào màn); số quái lấy từ sim `world.enemies`, không phụ thuộc cấp.
- 113+ ảnh trong cây `Docs/` của worktree tạm bị spec ghi đè khi chạy; không commit.
- Tệp tạm: `/Users/harry/.claude/jobs/51cfd598/tmp/t543*`; đã dừng vite cổng 5395/5396 của mình, gỡ worktree.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Báo cáo hồi quy 0.9.5 tip cfa6a4be | (Tester) Tiara |
