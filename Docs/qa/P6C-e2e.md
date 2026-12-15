# P6C · Chạy e2e Playwright cho TC Blocked/TBD của P6B
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

Phạm vi: 49 dòng TC (HoVe, XaThu, PhapSu) từng Blocked/TBD vì cần Chrome/dev server. Chạy `npx playwright test tests/e2e/<spec>.spec.ts -c <config tạm cổng 5231> --project=chromium --workers=1 --reporter=line`, config tạm `outputDir` ngoài repo. Mã nguồn/TC/US/AC không sửa.

## Tổng
Pass 42 · Fail 6 · Blocked 1 · chưa chạy 0 (tổng 49)

## Bảng
| Mã TC | Tệp kết quả cũ | Spec › ca | Kết quả mới | Bằng chứng |
|---|---|---|---|---|
| TC-CORE-06-1 | P6B-HoVe.md | core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng | Pass | core__CORE01: exit 0, 1 passed, 5s, uptime 7.72 10.13 13.64 (cuối 7.18) |
| TC-CORE-08-1 | P6B-HoVe.md | core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng; base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim, xưởng chế tạo | Pass | core__CORE01: exit 0, 1 passed, 5s, uptime 7.72 10.13 13.64 (cuối 7.18) / base: exit 0, 1 passed, 7s, uptime 13.70 8.20 8.30 (cuối ) |
| TC-CORE-09-1 | P6B-HoVe.md | core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng | Pass | core__CORE01: exit 0, 1 passed, 5s, uptime 7.72 10.13 13.64 (cuối 7.18) |
| TC-CORE-09-2 | P6B-HoVe.md | mobile_shell.spec.ts › MOBILE · giữ màn hình sáng khi chơi, nhả khi tạm dừng/ẩn app | Pass | mobile_shell: exit 0, 30 passed, 747s, uptime 13.45 13.71 17.93 (cuối 8.55) |
| TC-CORE-10-2 | P6B-HoVe.md | core.spec.ts › E3 · bot chơi hết forest_01 trong trình duyệt | Pass | core__E3: exit 0, 1 passed, 24s, uptime 7.79 10.01 13.53 (cuối 8.87) |
| TC-CORE-11-1 | P6B-HoVe.md | core.spec.ts › E3 · bot chơi hết forest_01 trong trình duyệt | Pass | core__E3: exit 0, 1 passed, 24s, uptime 7.79 10.01 13.53 (cuối 8.87) |
| TC-CORE-12-1 | P6B-HoVe.md | core.spec.ts › E3 · bot chơi hết forest_01 trong trình duyệt | Pass | core__E3: exit 0, 1 passed, 24s, uptime 7.79 10.01 13.53 (cuối 8.87) |
| TC-CORE-13-1 | P6B-HoVe.md | core.spec.ts › E14 · hướng dẫn theo tình huống | Pass | core__E14: exit 0, 1 passed, 7s, uptime 7.18 9.98 13.56 (cuối 7.79) |
| TC-MAZE-08-1 | P6B-HoVe.md | core.spec.ts › E5 · mê cung ngẫu nhiên trong trình duyệt: bot chơi hết | Pass | core__E5: exit 0, 1 passed, 35s, uptime 8.87 10.08 13.45 (cuối 9.31) |
| TC-VIS-04-1 | P6B-HoVe.md | vision_visual.spec.ts › phòng / hành lang / góc tường × 4 pha | Pass | vision_visual: exit 0, 8 passed, 146s, uptime 13.63 17.26 20.74 (cuối 11.79) |
| TC-VIS-04-2 | P6B-HoVe.md | vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn | Pass | vision_visual: exit 0, 8 passed, 146s, uptime 13.63 17.26 20.74 (cuối 11.79) |
| TC-BAG-04-3 | P6B-HoVe.md | base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ | Pass | base: exit 0, 1 passed, 7s, uptime 13.70 8.20 8.30 (cuối ) |
| TC-BAG-06-1 | P6B-HoVe.md | mobile_shell.spec.ts › MOBILE · ${ph.id} | Pass | mobile_shell: exit 0, 30 passed, 747s, uptime 13.45 13.71 17.93 (cuối 8.55) |
| TC-SHOP-03-3 | P6B-HoVe.md | base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim | Pass | base: exit 0, 1 passed, 7s, uptime 13.70 8.20 8.30 (cuối ) |
| TC-SHOP-09-1 | P6B-HoVe.md | base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim | Pass | base: exit 0, 1 passed, 7s, uptime 13.70 8.20 8.30 (cuối ) |
| TC-SHOP-09-2 | P6B-HoVe.md | touch.spec.ts › TOUCH · iPad ngang: tạo nhân vật, cần ảo, đánh, balo, NPC, mê cung | Pass | touch: exit 0, 9 passed, 134s, uptime 9.20 14.25 18.86 (cuối 13.45) |
| TC-CRAFT-07-1 | P6B-HoVe.md | base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim, xưởng chế tạo; mobile_shell.spec.ts › MOBILE · ${ph.id} | Pass | base: exit 0, 1 passed, 7s, uptime 13.70 8.20 8.30 (cuối ) / mobile_shell: exit 0, 30 passed, 747s, uptime 13.45 13.71 17.93 (cuối 8.55) |
| TC-BOSS-01-2 | P6B-HoVe.md | core.spec.ts › E9 · boss Gấu Rêu: bot thắng, nhận nguyên liệu, mở xưởng | Pass | core__E9: exit 0, 1 passed, 50s, uptime 9.31 10.06 13.31 (cuối 9.52) |
| TC-BOSS-06-1 | P6B-HoVe.md | core.spec.ts › E9 · boss Gấu Rêu: bot thắng, nhận nguyên liệu, mở xưởng | Pass | core__E9: exit 0, 1 passed, 50s, uptime 9.31 10.06 13.31 (cuối 9.52) |
| TC-JRN-01-1 | P6B-HoVe.md | m3.spec.ts › E12 · làng: NPC mở dịch vụ, cổng Rừng mở hành trình; core.spec.ts › E5 · mê cung ngẫu nhiên trong trình duyệt | Pass | m3: exit 1, 2 failed, 1 passed, 447s, uptime 25.19 21.40 15.01 (cuối 39.64) / core__E5: exit 0, 1 passed, 35s, uptime 8.87 10.08 13.45 (cuối 9.31) |
| TC-M4MINE-01-1 | P6B-HoVe.md | regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss | Pass | regions: exit 0, 4 passed, 22s, uptime 11.79 15.28 19.40 (cuối 10.51) |
| TC-M4MINE-01-2 | P6B-HoVe.md | vision_visual.spec.ts › ${region}: phòng / hành lang / góc tường × 4 pha | Pass | vision_visual: exit 0, 8 passed, 146s, uptime 13.63 17.26 20.74 (cuối 11.79) |
| TC-M4MINE-06-1 | P6B-HoVe.md | vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏn | Pass | vision_visual: exit 0, 8 passed, 146s, uptime 13.63 17.26 20.74 (cuối 11.79) |
| TC-M4MINE-06-3 | P6B-HoVe.md | vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏn | Pass | vision_visual: exit 0, 8 passed, 146s, uptime 13.63 17.26 20.74 (cuối 11.79) |
| TC-M4MINE-07-1 | P6B-HoVe.md | regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss | Pass | regions: exit 0, 4 passed, 22s, uptime 11.79 15.28 19.40 (cuối 10.51) |
| TC-M4SWAMP-01-1 | P6B-HoVe.md | regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss | Pass | regions: exit 0, 4 passed, 22s, uptime 11.79 15.28 19.40 (cuối 10.51) |
| TC-M4SWAMP-01-2 | P6B-HoVe.md | vision_visual.spec.ts › ${region}: phòng / hành lang / góc tường × 4 pha | Pass | vision_visual: exit 0, 8 passed, 146s, uptime 13.63 17.26 20.74 (cuối 11.79) |
| TC-M4SWAMP-08-1 | P6B-HoVe.md | vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏn | Pass | vision_visual: exit 0, 8 passed, 146s, uptime 13.63 17.26 20.74 (cuối 11.79) |
| TC-QUEST-01-1 | P6B-XaThu.md | quests.spec.ts › E10 · nhiệm vụ phụ: khung mục tiêu | Fail | quests: exit 1, 1 failed, 211s, uptime 14.60 19.34 22.07 (cuối 15.19) / -> BUG-H-08 |
| TC-QUEST-03-1 | P6B-XaThu.md | quests.spec.ts › E10 · nhiệm vụ phụ: khung mục tiêu, gợi ý 3 mức | Fail | quests: exit 1, 1 failed, 211s, uptime 14.60 19.34 22.07 (cuối 15.19) / -> BUG-H-08 |
| TC-QUEST-05-2 | P6B-XaThu.md | quests.spec.ts › E10 · nhiệm vụ phụ | Fail | quests: exit 1, 1 failed, 211s, uptime 14.60 19.34 22.07 (cuối 15.19) / -> BUG-H-08 |
| TC-QUEST-07-1 | P6B-XaThu.md | smallfixes.spec.ts › rương nhiệm vụ "chọn 1": nút icon trước | Pass | smallfixes: exit 0, 8 passed, 108s, uptime 15.19 16.88 20.35 (cuối 46.19) |
| TC-STORY-01-1 | P6B-XaThu.md | story.spec.ts › STORY · nhận MQ01-01 từ bảng nhiệm vụ | Pass | story: exit 0, 1 passed, 41s, uptime 31.03 21.55 14.71 (cuối ) |
| TC-STORY-03-2 | P6B-XaThu.md | core.spec.ts › E9 · boss Gấu Rêu | Pass | core__E9: exit 0, 1 passed, 50s, uptime 9.31 10.06 13.31 (cuối 9.52) |
| TC-CLASS-02-2 | P6B-XaThu.md | m3.spec.ts › bắn đánh xa + kỹ năng K | Fail | m3__ranger: exit 1, 1 failed, 216s, uptime 19.33 26.95 25.01 (cuối 13.81) / -> BUG-H-09 |
| TC-SKILL-06-1 | P6B-XaThu.md | wave1a.spec.ts › Pin kỹ năng: nhặt → dùng thử phím L | Pass | wave1a: exit 0, 8 passed, 35s, uptime 22.81 29.02 25.30 (cuối 16.61) |
| TC-PET-03-1 | P6B-XaThu.md | smallfixes.spec.ts › tab Pet: nhãn "Đang đi cùng" không đè tên Tí Tách | Pass | smallfixes: exit 0, 8 passed, 108s, uptime 15.19 16.88 20.35 (cuối 46.19) |
| TC-PET-04-1 | P6B-XaThu.md | wave3a.spec.ts › Tí Tách: 3 sao trên thẻ pet | Pass | wave3a: exit 0, 6 passed, 104s, uptime 9.55 20.61 22.47 (cuối 10.97) |
| TC-PET-05-1 | P6B-XaThu.md | art_rua.spec.ts › ART · Rùa Long Khó (ngày/đêm) + hình nhân 4 hướng | Pass | art_rua: exit 0, 1 passed, 8s, uptime 10.97 17.58 21.05 (cuối 11.82) |
| TC-VIL-01-2 | P6B-XaThu.md | m3.spec.ts › E12 · làng: NPC mở dịch vụ | Pass | m3: exit 1, 2 failed, 1 passed, 447s, uptime 25.19 21.40 15.01 (cuối 39.64) |
| TC-VIL-02-1 | P6B-XaThu.md | village.spec.ts › VIL · NPC trạm vùng giao hợp đồng | Pass | village: exit 0, 1 passed, 13s, uptime 27.37 20.44 14.21 (cuối ) |
| TC-VIL-08-1 | P6B-XaThu.md | village.spec.ts › VIL · NPC trạm vùng giao hợp đồng | Pass | village: exit 0, 1 passed, 13s, uptime 27.37 20.44 14.21 (cuối ) |
| TC-FIRE-01-2 | P6B-PhapSu.md | wave1b.spec.ts › giảm chuyển động: thẻ đom đóm hiện đủ ngay | Pass | wave1b: exit 0, 12 passed, 129s, uptime 16.61 26.77 24.63 (cuối 9.55) |
| TC-MEM-01-1 | P6B-PhapSu.md | wave1b.spec.ts › boss: chọn 1 trong 3, món khác xám, thẻ kỷ niệm 📸 tải được | Pass | wave1b: exit 0, 12 passed, 129s, uptime 16.61 26.77 24.63 (cuối 9.55) |
| TC-PARENT-03-1 | P6B-PhapSu.md | wave1b.spec.ts › nhắc nghỉ: hoạt hình không chặn chơi, 🏡 chỉ hiện ở điểm an toàn | Pass | wave1b: exit 0, 12 passed, 129s, uptime 16.61 26.77 24.63 (cuối 9.55) |
| TC-PARENT-04-1 | P6B-PhapSu.md | wave1b.spec.ts › góc phụ huynh: cổng sai/đúng | Pass | wave1b: exit 0, 12 passed, 129s, uptime 16.61 26.77 24.63 (cuối 9.55) |
| TC-M4X-07-2 | P6B-PhapSu.md | (không có) | Blocked | Không có spec e2e nào kiểm icon trăng + chữ "Trời sắp tối" (grep "sắp tối" tests/e2e = 0; safe_night.spec.ts chỉ kiểm tầm nhìn ngày/đêm) · PIC QC viết ca e2e |
| TC-CLASS-02-2 | P6B-PhapSu.md | m3.spec.ts › bắn đánh xa + kỹ năng K | Fail | m3__mage: exit 1, 1 failed, 212s, uptime 13.81 22.64 23.76 (cuối 16.55) / -> BUG-H-09 |
| TC-QUEST-05-2 | P6B-PhapSu.md | quests.spec.ts › E10 · nhiệm vụ phụ | Fail | quests: exit 1, 1 failed, 211s, uptime 14.60 19.34 22.07 (cuối 15.19) / -> BUG-H-08 |

## Ghi chú
- `touch.spec.ts` và `mobile_shell.spec.ts` cứng cổng 5199 (lượt đầu ERR_CONNECTION_REFUSED, lỗi hạ tầng, không tính). Chạy lại bằng bản sao tạm đổi 5199 → 5231 (đã xoá), nội dung ca giữ nguyên: touch 9/9, mobile_shell 30/30 đạt.
- Ca hỏng: quests E10 hỏng 3/3 lần và m3 E11 ranger/mage hỏng khi chạy lại riêng ở load 13–19 → Fail thật, BUG-H-08/09 trong `Docs/qa/bugs/Helen.md` v1.02. Cùng máy các ca bot khác (core E3/E5/E9) đạt trong 23–49 s.
- Ca nhiều spec (CORE-08-1, CRAFT-07-1, JRN-01-1): Pass khi mọi spec trỏ tới đều đạt. `safe_night.spec.ts` không chạy: không TC nào trong danh sách trỏ tới.
- Bằng chứng: tệp `/tmp/p6c/out/*.txt` (không commit).

## Lịch sử
- v1.00 · 2026-12-13 · 49 TC có kết quả mới; +BUG-H-08/09 · Helen (QT-1)
