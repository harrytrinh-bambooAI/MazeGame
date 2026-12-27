# TIARA-R1 · Chạy KIT-UI (18) + KIT-REG (13) · Class Kit
Phiên bản: v1.00 · 2026-12-27
Thẻ: K-251227-118 · (Tester) Tiara (QT-3) · Nguồn TC: `Docs/qa/CLASS-KIT-TC.md` v1.00 (mục 8, 9)
Code chạy: nhánh `feat/0.4.3`, HEAD 790115d → 3245785 trong lúc chạy; cây làm việc còn thay đổi chưa commit của Justin (equipment.ts tốc chạy, classKit.json, skills.ts) nên số liệu là "HEAD + WIP", chạy lại khi Justin commit.
Cách chạy: Playwright cổng 5195, spec `tests/e2e/class_kit_run_ui_reg.spec.ts` (đo `getBoundingClientRect` so khung cắt của cha có overflow, `elementFromPoint` ở tâm nút, KHÔNG scrollIntoView); vitest cho REG 01–07. Quyết định áp dụng: CLASS-UI-FIT, CLASS-PARTY-A, CLASS-AC-10. SPD cấp 50 (BUG-KIT-ST-01) không tính lỗi ở nhóm UI.
Bằng chứng thô: `Docs/qa/class-kit-run/TIARA-R1-evidence.log` · ảnh `Docs/qa/class-kit-run/img-tiara/`

**Tổng: Pass 23 / Fail 8 / Blocked 0 / 31**

| Mã TC | Kết quả | Bằng chứng |
|---|---|---|
| KIT-UI-01 | Pass | Sữa cấp 10: 2 cỡ, 13 nút trong khung cắt, chạm trúng, ≥ 44, không cuộn (scrollH=innerH). Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-01-667x375.png`, `-932x430.png` |
| KIT-UI-02 | Pass | Sữa cấp 30: 2 cỡ, 13 nút trong khung cắt, chạm trúng, ≥ 44, không cuộn (scrollH=innerH). Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-02-667x375.png`, `-932x430.png` |
| KIT-UI-03 | Pass | Sữa cấp 50: 2 cỡ, 13 nút trong khung cắt, chạm trúng, ≥ 44, không cuộn (scrollH=innerH). Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-03-667x375.png`, `-932x430.png` |
| KIT-UI-04 | Fail | Kem cấp 10: nút đều trong khung, ≥ 44, trang không cuộn; nhưng nhãn dòng bị cắt chữ ("Băng…"/"Thực…") ở cả 2 cỡ → BUG-KIT-UI-01; riêng 667×375 `.bag-right` tràn 325>305 (dòng "Chưa có món nào ở đây" bị cắt đáy) → BUG-KIT-UI-02. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-04-667x375.png`, `-932x430.png` |
| KIT-UI-05 | Fail | Kem cấp 30: nút đều trong khung, ≥ 44, trang không cuộn; nhưng nhãn dòng bị cắt chữ ("Băng…"/"Thực…") ở cả 2 cỡ → BUG-KIT-UI-01; riêng 667×375 `.bag-right` tràn 325>305 (dòng "Chưa có món nào ở đây" bị cắt đáy) → BUG-KIT-UI-02. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-05-667x375.png`, `-932x430.png` |
| KIT-UI-06 | Fail | Kem cấp 50: nút đều trong khung, ≥ 44, trang không cuộn; nhưng nhãn dòng bị cắt chữ ("Băng…"/"Thực…") ở cả 2 cỡ → BUG-KIT-UI-01; riêng 667×375 `.bag-right` tràn 325>305 (dòng "Chưa có món nào ở đây" bị cắt đáy) → BUG-KIT-UI-02. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-06-667x375.png`, `-932x430.png` |
| KIT-UI-07 | Fail | Bơ cấp 10: nút đều trong khung, ≥ 44, trang không cuộn; nhưng nhãn dòng bị cắt chữ ("Băng…"/"Thực…") ở cả 2 cỡ → BUG-KIT-UI-01. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-07-667x375.png`, `-932x430.png` |
| KIT-UI-08 | Fail | Bơ cấp 30: nút đều trong khung, ≥ 44, trang không cuộn; nhưng nhãn dòng bị cắt chữ ("Băng…"/"Thực…") ở cả 2 cỡ → BUG-KIT-UI-01. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-08-667x375.png`, `-932x430.png` |
| KIT-UI-09 | Fail | Bơ cấp 50: nút đều trong khung, ≥ 44, trang không cuộn; nhưng nhãn dòng bị cắt chữ ("Băng…"/"Thực…") ở cả 2 cỡ → BUG-KIT-UI-01. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-09-667x375.png`, `-932x430.png` |
| KIT-UI-10 | Pass | Popup Kem ⭐ ở 2 cỡ: nằm trong màn (667: 253,147–533,266), chip 💧14 ⏱3.2 giây, trang không cuộn, nút trong popup (🔊) 44×44. Popup không có nút "Đóng": tự tắt khi rời tay/chuột (đã kiểm hiddenAfter=true) → ghi chú sửa TC, không bug. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-10-667x375.png`, `-932x430.png` |
| KIT-UI-11 | Pass | Kem cấp 50 bậc 1 / bậc 3 / gắn Ấn ở 2 cỡ: mọi nút (nâng bậc, Ấn, Tháo Ấn) trong khung, ≥ 44, ⭐⭐⭐ 3/3, trang không cuộn. Ghi chú: nhãn "Ấn: Ấn Choáng" bị cắt thành "Ấn: …" (xem BUG-KIT-UI-01). Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-11-an-667x375.png` |
| KIT-UI-12 | Pass | Bơ cấp 50: dòng 💥 30% (Balo) + 💥 30%/⏱ −10% (kho) trong màn, 0 chồng nhau, không cuộn, nút ≥ 44. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-12-667x375.png`, `-932x430.png` |
| KIT-UI-13 | Fail | Kem cấp 50, `__mcaSafeArea(24,44,20,44)` + reduced-motion: 932×430 đạt (0 nút ngoài vùng an toàn, 0 animation); 667×375 hàng chiêu Sét cuối (y 312–356) lấn 1 px vào vùng an toàn đáy (356 > 355) → BUG-KIT-UI-03. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-13-667x375.png` |
| KIT-UI-14 | Pass | 3 nghề cấp 50 đủ 35 chiêu (10+15+10), 0 icon trống/placeholder; script đếm `descShort`: 0/35 quá 8 từ, tên dài nhất 16 ký tự. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-14-*.png` |
| KIT-UI-15 | Pass | Sữa cấp 30: 4 chiêu `data-locked=1`, hiện 🔒cấp, mờ 0.55, 44×44, chạm không chọn (aria-pressed=false), đủ 2 cỡ. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-15-667x375.png` |
| KIT-UI-16 | Fail | Đủ `kit-line-<id>` và tên đúng (Sữa Kim/Thổ; Kem Lửa/Băng-Nước/Sét; Bơ Thực vật/Gió) nhưng "Băng-Nước" hiện "Băng…" và "Thực vật" hiện "Thực…" (ô 44 px cắt chữ) ở cả 2 cỡ → BUG-KIT-UI-01. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-16-Kem-932x430.png`, `KIT-UI-16-Bơ-667x375.png` |
| KIT-UI-17 | Pass | Kem: chạm Cầu Lửa → aria-pressed=true, 3 ô `target`, gợi ý "Chạm ô 1, 2 hoặc 3 để đặt Cầu Lửa.", 0 ô nhập chữ, 2 cỡ. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-17-667x375.png` |
| KIT-UI-18 | Pass | Quét chữ trong kho (14 từ khoá: hộp quà, quay, nạp, mua, streak, chuỗi ngày, chat…): 0 trùng, 0 ô nhập; nút chỉ gồm ô chiêu, Nâng bậc, Ấn. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-18-667x375.png` |
| KIT-REG-01 | Pass | `npx vitest run src/sim/golden src/sim/classKit.test.ts`: 46 đạt / 3 bỏ qua (bench), 0 khác biệt golden; không tái tạo golden. `reg01.log` |
| KIT-REG-02 | Pass | `sim/classKit.test.ts` "cờ tắt = bit cũ": cả 2 ca đạt (không roll chí mạng, RNG và sát thương y hệt; Sữa không +15%, không hồi %) |
| KIT-REG-03 | Pass | `git diff --stat bec62af^ HEAD -- classes.json skills.json progression.json src/sim/golden` = rỗng (0 tệp); cây làm việc cũng rỗng |
| KIT-REG-04 | Pass | `npx vitest run src/domain/character src/content src/sim/balance`: 11 tệp, 105/105 đạt |
| KIT-REG-05 | Pass | `node tools/check-boundaries.mjs` = `boundaries: OK`; grep `Math.random|Date.now` trong hero/skills/world/pet.ts = 0 dòng |
| KIT-REG-06 | Pass | `classKit.test.ts` "đường cũ skillsFor không đổi" đạt |
| KIT-REG-07 | Pass | `classKit.test.ts` "cờ tắt / vắng = chỉ số cũ y hệt" đạt |
| KIT-REG-08 | Pass | LAN 3 người (relay thật, 667×375 + 932×430), Sữa cấp 30: ván chung K = `star_shield_intro` (bộ cũ, không `kit_`), HP 532 (một người cùng nhân vật: 736 + K/L/Space `kit_*`), 3 bạn thấy đủ 3 anh hùng, 0 lỗi trang. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-REG-08-A.png`, `-B.png` |
| KIT-REG-09 | Pass | Kiểm tĩnh + máy: `git diff bec62af^ HEAD -- src/net src/party tools` = rỗng, `PROTOCOL_VERSION = 4` không đổi, `vitest src/net` 55/55, e2e REG-08 vào phòng và chơi bình thường. LƯU Ý: không dựng được máy bản cũ thật nên phần "trộn bản" chỉ chứng minh qua giao thức không đổi |
| KIT-REG-10 | Pass | Sữa cấp 50 một người: 3 ô K/L/Space = 3 chiêu đã chọn; HP ván 1136 (kit 1130 + 6 từ đồ khởi đầu kiếm/khiên; Balo cũng hiện 1.136; đường cũ sẽ là 806+6). Ghi chú sửa TC: 1130 chưa tính đồ khởi đầu. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-REG-10.png` |
| KIT-REG-11 | Pass | Bản lưu cũ (`skilltier:star_shield_1:3`, `skillrune:star_shield_1:stun`, không `kitslot`): F5, mở Sách không lỗi, 3 ô tự điền, chiêu mốc `kit_guardian_kim_10` thừa hưởng bậc 3 + Ấn Choáng, vào ván không lỗi, cờ cũ còn nguyên. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-REG-11.png` |
| KIT-REG-12 | Pass | Ván 3D (`?r3d=cel`, vào từ bản lưu cấp 50): HP 1136 (như 2D), 3 ô `kit_*`, 0 lỗi trang. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-REG-12.png` |
| KIT-REG-13 | Pass | Sữa/Kem/Bơ cấp 50: bot + god chơi `boss:forest` tới "Hoàn thành" cả 3 (≈ 20 s mỗi nghề), 0 lỗi trang; rương/vật phẩm +3…+4 và cờ boss lưu; EXP không đổi vì đã chạm trần cấp 50. Console có 403 tải font (worktree ngoài danh sách cho phép của vite, không phải lỗi game). Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-REG-13-*.png` |

Pass 23 / Fail 8 / Blocked 0 / 31

## Bug

| ID | Mức | TC | Mô tả | Tái hiện |
|---|---|---|---|---|
| BUG-KIT-UI-01 | Medium | UI-04..09, UI-16 (UI-11 ghi chú) | Nhãn dòng chiêu bị cắt chữ: "Băng-Nước" hiện "Băng…", "Thực vật" hiện "Thực…" (`.kit-badge b` rộng 44 px, `text-overflow: ellipsis`); nhãn Ấn "Ấn: Ấn Choáng" cũng thành "Ấn: …" (`.kit-rune`). Trái TC "không chữ bị cắt", nhãn dòng UI-16. Cả 667×375 và 932×430 | Kem hoặc Bơ cấp ≥ 10 → Balo → Sách → xem cột trái mỗi dòng. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-16-Kem-932x430.png`, `KIT-UI-09-667x375.png`. Gợi ý: nhãn 2 dòng, hoặc rút ngắn "Băng/Nước", "Cỏ" (chờ PO/Designer chọn) |
| BUG-KIT-UI-02 | Medium | UI-04, 05, 06 (667×375) | Kem ở 667×375: `.bag-right` tràn 325 > 305 (20 px), dòng "Chưa có món nào ở đây" bị cắt đáy, cuộn được 20 px; nút chiêu vẫn nằm trọn nhưng trái CLASS-UI-FIT "không cuộn" | Kem cấp ≥ 10, 667×375, Balo → Sách (chưa chọn chiêu). Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-06-667x375.png` |
| BUG-KIT-UI-03 | Low | UI-13 (667×375) | Với tai thỏ giả lập (`__mcaSafeArea(24,44,20,44)`) hàng chiêu Sét của Kem lấn 1 px vào vùng an toàn đáy (bottom 356 > 355) | Kem cấp 50, 667×375, gọi `__mcaSafeArea(24,44,20,44)`, mở Sách. Ảnh `Docs/qa/class-kit-run/img-tiara/KIT-UI-13-667x375.png` |

Đã biết, không tính lại: BUG-KIT-ST-01 (SPD cấp 50), Justin đang sửa.

## Ghi chú cho QC (sửa TC, không phải bug game)
1. KIT-UI-10: popup chiêu là tooltip, không có nút "Đóng" (tự tắt khi rời tay/chuột; chỉ có nút 🔊 44×44). Đề nghị bỏ "nút đóng ≥ 44 px" khỏi kỳ vọng.
2. KIT-REG-10 / KIT-REG-12 / KIT-PW: HP 1130 là khi không mang đồ; nhân vật tạo trong game có kiếm + khiên khởi đầu nên HP ván và Balo là 1136 (ATK 143, DEF 131).
3. KIT-REG-13: EXP không tăng ở cấp 50 (trần); kiểm EXP nên dùng nhân vật dưới cấp 50.

## Tư duy phía sau
Nguồn: TC v1.00 mục 8–9, DECISIONS (CLASS-UI-FIT, CLASS-PARTY-A, CLASS-AC-10), mẫu đo `class_kit_ui.spec.ts`. Lựa chọn: tự thêm phép đo "chữ cắt" (scrollWidth > clientWidth trên phần tử có overflow) vì TC yêu cầu "không chữ bị cắt" mà test cũ không đo; hệ quả là 6 ca Kem/Bơ rớt dù mọi nút đều trong khung. Giả định: tai thỏ giả lập 24/44/20/44 (điển hình điện thoại ngang); UI-10 Pass dù thiếu nút đóng vì tooltip tự tắt đã kiểm. Độ tin cậy: UI cao (có ảnh + số đo); REG-09 trung bình (không có máy bản cũ thật); số liệu gắn với cây làm việc đang đổi.

## Lịch sử
- v1.00 · 2026-12-27 · Tạo bản chạy đầu: 31 TC, Pass 23 / Fail 8 · (Tester) Tiara, K-251227-118
