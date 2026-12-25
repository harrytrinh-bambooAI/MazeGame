# P6G · Xuyên vùng (TC-M4X + TC-QUEST) · chạy TC Tự động (vitest)
Phiên bản: v1.01 · 2026-12-13 · Tiara (QT-3) + Helen (QT-1)

Nguồn: `Docs/qa/TC-M4X.md` v1.14, `Docs/qa/TC-QUEST.md` v1.06 (cột Loại = Tự động), code `origin/integrate/0.4.0` (7eb6fcb). Chạy từng tệp `npx vitest run <tệp> --maxWorkers=2 --reporter=json` (trần 900 s, perl alarm, chỉ khi load < 20), JSON ở /tmp/p6g-cross/ (01–25), tổng 25 tệp, 310 ca. Không chạy `story.test.ts`/`contracts.test.ts` (không có TC nào trỏ tới), không e2e.
Ánh xạ: mọi ca của tệp qua → Pass; `it.fails`/`it.skip` → Fail/TBD. Kiểm `grep it.fails|it.skip` trên tệp nguồn của các TC này: 0 `it.fails` và 0 `it.skip` trong 25 tệp đã chạy (it.fails còn lại ở safeNight `TC-VIL-04-2`, ngoài TC-M4X; ca safeNight của 06-2 là ca khác, qua). Vì vậy không có Fail/mã BUG mới.

## 1. Tóm tắt
- 67 TC Loại Tự động có ca vitest: Pass 67 · Fail 0 · TBD 0. 310/310 ca xanh, 25/25 tệp thoát 0.
- 02-1 (trước `it.fails`), 23-1/24-1 (trước `it.skip`), 36-2, 35-1, 35-2, 02-3, 02-4, QUEST-02-3 (7/7) đều Pass bằng ca `it` thường.
- Ngoài phạm vi / chờ Harry: X-12 nhạc (12-1, 12-2), X-33 cảnh kết (33-1).
- Cho Helen (e2e / thủ công) và TBD vì thiếu test: 22 TC (mục 3).

## 2. Kết quả vitest
| Mã TC | tệp | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| TC-M4X-01-1 | sim.test.ts | Pass | 2/2 ca | 15.json |
| TC-M4X-01-2 | regionProgress.test.ts | Pass | 1/1 ca | 01.json |
| TC-M4X-02-1 | regionProgress.test.ts | Pass | 2/2 ca | 01.json |
| TC-M4X-02-2 | regionProgress.test.ts | Pass | 4/4 ca | 01.json |
| TC-M4X-02-3 | regionProgress.test.ts | Pass | 4/4 ca | 01.json |
| TC-M4X-02-4 | regionProgress.test.ts | Pass | 1/1 ca | 01.json |
| TC-M4X-03-1 | boss.test.ts | Pass | 1/1 ca | 16.json |
| TC-M4X-03-2 | boss.test.ts, regionProgress.test.ts | Pass | 4/4 ca | 01.json 16.json |
| TC-M4X-04-1 | progress.test.ts | Pass | 2/2 ca; phần e2e → Helen | 02.json |
| TC-M4X-05-1 | progress.test.ts | Pass | 2/2 ca; phần e2e → Helen | 02.json |
| TC-M4X-05-2 | generate.test.ts, progress.test.ts, regionProgress.test.ts | Pass | 6/6 ca | 01.json 02.json 22.json |
| TC-M4X-06-1 | sim.test.ts | Pass | 1/1 ca | 15.json |
| TC-M4X-06-2 | safeNight.test.ts | Pass | 2/2 ca; phần e2e → Helen | 17.json |
| TC-M4X-06-3 | sim.test.ts | Pass | 2/2 ca | 15.json |
| TC-M4X-07-1 | vision.test.ts | Pass | 2/2 ca | 18.json |
| TC-M4X-08-1 | loot.test.ts | Pass | 1/1 ca | 04.json |
| TC-M4X-08-2 | rewards.test.ts | Pass | 2/2 ca | 05.json |
| TC-M4X-09-1 | loot.test.ts, rewards.test.ts | Pass | 3/3 ca | 04.json 05.json |
| TC-M4X-09-2 | rewards.test.ts | Pass | 2/2 ca | 05.json |
| TC-M4X-10-1 | regionBosses.test.ts | Pass | 5/5 ca | 23.json |
| TC-M4X-10-2 | regionBosses.test.ts | Pass | 10/10 ca | 23.json |
| TC-M4X-11-1 | boss.test.ts | Pass | 1/1 ca | 16.json |
| TC-M4X-13-1 | quests.test.ts | Pass | 2/2 ca | 25.json |
| TC-M4X-13-2 | quests.test.ts | Pass | 2/2 ca | 25.json |
| TC-M4X-14-1 | quests.test.ts | Pass | 2/2 ca | 25.json |
| TC-M4X-14-2 | quests.test.ts | Pass | 1/1 ca | 25.json |
| TC-M4X-14-3 | rewards.test.ts | Pass | 2/2 ca | 05.json |
| TC-M4X-15-1 | questItem.test.ts, quests.test.ts | Pass | 6/6 ca | 06.json 25.json |
| TC-M4X-16-1 | craftRegions.test.ts | Pass | 1/1 ca | 07.json |
| TC-M4X-16-2 | economy.test.ts | Pass | 2/2 ca | 08.json |
| TC-M4X-17-1 | craftRegions.test.ts | Pass | 1/1 ca | 07.json |
| TC-M4X-18-1 | craftRegions.test.ts | Pass | 1/1 ca | 07.json |
| TC-M4X-19-1 | craftRegions.test.ts | Pass | 1/1 ca | 07.json |
| TC-M4X-20-1 | economy.test.ts | Pass | 2/2 ca | 08.json |
| TC-M4X-20-2 | craftRegions.test.ts | Pass | 1/1 ca | 07.json |
| TC-M4X-21-1 | economy.test.ts | Pass | 2/2 ca | 08.json |
| TC-M4X-21-2 | craftRegions.test.ts | Pass | 1/1 ca | 07.json |
| TC-M4X-22-1 | craftRegions.test.ts | Pass | 1/1 ca | 07.json |
| TC-M4X-22-2 | craftRegions.test.ts | Pass | 6/6 ca | 07.json |
| TC-M4X-23-1 | npcRescue.test.ts | Pass | 1/1 ca | 21.json |
| TC-M4X-23-2 | npcRescue.test.ts | Pass | 1/1 ca; phần e2e → Helen | 21.json |
| TC-M4X-24-1 | npcRescue.test.ts | Pass | 1/1 ca | 21.json |
| TC-M4X-25-1 | items.test.ts | Pass | 2/2 ca | 09.json |
| TC-M4X-25-2 | items.test.ts | Pass | 2/2 ca | 09.json |
| TC-M4X-26-1 | heroGear.test.ts | Pass | 2/2 ca | 19.json |
| TC-M4X-26-2 | heroGear.test.ts | Pass | 2/2 ca | 19.json |
| TC-M4X-26-3 | heroGear.test.ts | Pass | 2/2 ca | 19.json |
| TC-M4X-27-1 | setWarning.test.ts | Pass | 5/5 ca; phần e2e → Helen | 10.json |
| TC-M4X-28-1 | skillPacks.test.ts | Pass | 6/6 ca | 20.json |
| TC-M4X-28-2 | skillPacks.test.ts | Pass | 2/2 ca | 20.json |
| TC-M4X-29-1 | skillPacks.test.ts | Pass | 2/2 ca | 20.json |
| TC-M4X-29-2 | skillPacks.test.ts | Pass | 1/1 ca | 20.json |
| TC-M4X-30-1 | skillPacks.test.ts | Pass | 5/5 ca | 20.json |
| TC-M4X-30-2 | skillPacks.test.ts | Pass | 2/2 ca | 20.json |
| TC-M4X-31-1 | skills.test.ts | Pass | 2/2 ca | 11.json |
| TC-M4X-31-2 | skills.test.ts | Pass | 1/1 ca | 11.json |
| TC-M4X-34-1 | generate.test.ts, regionProgress.test.ts, replayRegion.test.ts | Pass | 7/7 ca | 01.json 12.json 22.json |
| TC-M4X-35-1 | regionBosses.test.ts | Pass | 3/3 ca | 23.json |
| TC-M4X-35-2 | bossDifficulty.test.ts | Pass | 6/6 ca | 03.json |
| TC-M4X-36-1 | bundles.test.ts | Pass | 7/7 ca; phần e2e → Helen | 13.json |
| TC-M4X-36-2 | boundaries.test.ts | Pass | 5/5 ca | 14.json |
| TC-QUEST-02-1 | quests.test.ts | Pass | 15/15 ca | 25.json |
| TC-QUEST-02-2 | quests.test.ts | Pass | 1/1 ca | 25.json |
| TC-QUEST-02-3 | forestQuests.test.ts | Pass | 7/7 ca | 24.json |
| TC-QUEST-04-1 | quests.test.ts | Pass | 1/1 ca | 25.json |
| TC-QUEST-05-1 | quests.test.ts | Pass | 1/1 ca | 25.json |
| TC-QUEST-06-1 | rewards.test.ts | Pass | 1/1 ca | 05.json |

## 3. Hàng đợi e2e / thủ công / TBD (cho Helen)
| Mã TC | Loại | Ghi chú / spec gợi ý |
|---|---|---|
| TC-M4X-04-1 | Tự động (phần e2e) | phần unit đã Pass; còn e2e tests/e2e/lot8_progress.spec.ts |
| TC-M4X-05-1 | Tự động (phần e2e) | phần unit đã Pass; còn e2e tests/e2e/lot8_progress.spec.ts |
| TC-M4X-06-2 | Tự động (phần e2e) | phần unit đã Pass; còn e2e tests/e2e/safe_night.spec.ts |
| TC-M4X-07-2 | Tự động nhưng chỉ có e2e/skip | e2e `lot8_progress.spec` ca `it.skip` (thiếu hook setWorldTime + cảnh báo ở mê cung thường); chưa có code → TBD · Helen |
| TC-M4X-11-2 | Thiếu | chưa có test; boss reset khi cả đội ngã GĐ1 → TBD · June/Anna (viết test) |
| TC-M4X-11-3 | Thủ công | Thủ công: đặt lại phòng boss (god), xem mắt |
| TC-M4X-11-4 | Thiếu | chưa có test → TBD |
| TC-M4X-11-5 | Thiếu | chưa có test → TBD |
| TC-M4X-12-1 | Thủ công | nhạc: NGOÀI PHẠM VI/CHỜ Harry (X-12) |
| TC-M4X-12-2 | Thủ công | nhạc: NGOÀI PHẠM VI/CHỜ Harry (X-12) |
| TC-M4X-23-2 | Tự động (phần e2e) | phần unit đã Pass; còn e2e tests/e2e/lot8_progress.spec.ts |
| TC-M4X-27-1 | Tự động (phần e2e) | phần unit đã Pass; còn e2e tests/e2e/lot8_progress.spec.ts |
| TC-M4X-27-2 | Thủ công | Thủ công: dải cảnh báo bộ trang bị xem mắt |
| TC-M4X-32-1 | Thủ công | Thủ công |
| TC-M4X-33-1 | Thủ công | cảnh kết: NGOÀI PHẠM VI/CHỜ Harry (X-33) |
| TC-M4X-36-1 | Tự động (phần e2e) | phần unit đã Pass; còn e2e tests/e2e/lot8_progress.spec.ts |
| TC-QUEST-01-1 | Tự động nhưng chỉ có e2e/skip | chỉ có e2e: tests/e2e/quests.spec.ts |
| TC-QUEST-02-4 | Thiếu | chưa có test Rừng cho 2 mẫu → TBD · Dev thêm forestQuests.test.ts |
| TC-QUEST-03-1 | Tự động nhưng chỉ có e2e/skip | chỉ có e2e: tests/e2e/quests.spec.ts |
| TC-QUEST-03-2 | Thủ công | Thủ công |
| TC-QUEST-05-2 | Tự động nhưng chỉ có e2e/skip | chỉ có e2e: tests/e2e/quests.spec.ts |
| TC-QUEST-07-1 | Tự động nhưng chỉ có e2e/skip | chỉ có e2e: tests/e2e/smallfixes.spec.ts |

## 4. Ghi chú
- Bug mới: không. Độ tin cậy: Pass = các ca vitest cùng tên qua; chưa đối chiếu từng assertion với số trong AC. Ánh xạ TC → ca theo tên ca trong cột "Test tự động" (khớp tiền tố khi có `%s`).
- Cột "Kết quả gần nhất" của TC-M4X (61 TC) và TC-QUEST (6 TC) đã cập nhật.
- Không chạy e2e, không sửa code/test (đúng phạm vi).

## 5. Kết quả e2e + nhìn (Helen · QT-1 · 13/12 · cổng 5232, 1 e2e một lúc, nhánh qa/e2e-cross từ integrate/0.4.0)
Chạy `lot8_progress`, `safe_night`, `quests`, `smallfixes` (workers 1, load 7–12): 16 Pass · 1 skip · 1 Fail.
| Mã TC | Kết quả | Ghi chú |
|---|---|---|
| TC-M4X-04-1 / 05-1 / 06-2 / 23-2 / 27-1 / 36-1 | Pass | phần e2e (04-1 3 ca) |
| TC-M4X-07-2 | TBD | e2e là `test.skip`: chưa có code "Trời sắp tối" ở mê cung thường · cần Dev |
| TC-QUEST-01-1 / 03-1 / 05-2 | Fail | `quests.spec` E10 hết 200 s không hiện "Hoàn thành" = BUG-H-08, vẫn tái hiện trên 0.4.0 |
| TC-QUEST-07-1 | Pass | smallfixes: rương "chọn 1", 2 cỡ màn, nút ≥ 44 px, không cuộn |
| TC-M4X-11-3 / 27-2 / 32-1, TC-QUEST-03-2 | TBD · Helen | thủ công chưa nhìn (ưu tiên hình mới bên dưới) |

Nhìn bằng mắt hình mới (ảnh `test-results-helen/`, 667×375 và 932×430):
- X-35 dòng 🔒 `journey-boss-vh-locked` (Lâu Đài, chip Rất khó): HIỆN, nhưng ở 667×375 bị cắt 2 dòng ("· 🔒 Rấ…"), không đọc hết câu; nút Vào cao 93 px; không cuộn dọc. Đề xuất BUG-H-14 (nhỏ): rút gọn câu hoặc cho thẻ boss cao hơn.
- X-22 icon biến thể rèn: 3 chip Tấn công / Chống chịu / Năng lượng CÓ icon, mặc định Chống chịu (Hộ vệ) sáng. Chip cao 41–43 px (< 44) và ở 667×375 khối chỉ số đè lên chip "Năng lượng" (ảnh craft-variant-667x375.png). Đề xuất BUG-H-15 (nhỏ).
- X-02 mũi tên lối thoát: số liệu OK (hạ boss Rừng → cờ `region_gate:crystal_mine`, `exitArrow.visible = true`, mục tiêu HUD "Tìm lối thoát (cổng xanh lá)"), nhưng hộp chọn quà che màn, chưa chụp được mũi tên bằng mắt: TBD · Helen (cần người xem, hoặc lượt sau sau khi đóng hộp quà).
- Nút < 44 px sẵn có ở màn Hành trình (tab 40 px, chip độ khó/vùng 33 px): BUG-H-16 đề xuất (không thuộc thay đổi mới).
- Không có cuộn dọc ở trang Hành trình (667×375, 932×430).

## Lịch sử
- v1.01 · 2026-12-13 · +mục 5 e2e/nhìn, S6-QA · Helen (QT-1)
- v1.00 · 2026-12-13 · tạo, S6-QA xuyên vùng · Tiara (QT-3)
