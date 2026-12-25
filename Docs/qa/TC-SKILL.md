# TC · SKILL · Kỹ năng, gói 20/40/50 và sách kỹ năng (E11)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-SKILL-01-1 | US-SKILL-01 | Cấp 3 có kỹ năng nhập môn (K), trừ mana, hồi chiêu | Nhân vật cấp 2 rồi 3 | 1) Ở cấp 2 bấm K 2) Lên cấp 3 bấm K | Cấp 2 báo khóa; cấp 3 dùng được, trừ mana, có hồi chiêu | Tự động | `src/sim/classes.test.ts › cấp 2 chưa có K → báo khóa` | TBD · Anna · chưa chạy |
| TC-SKILL-02-1 | US-SKILL-02 (SKILL-01) | Mở đúng gói ở cấp 20/40/50, không quá 3 phím chủ động (§21.1 SKILL-01) | Nhân vật đi qua 20, 40, 50 | 1) Lên cấp 20, 40, 50 2) Đếm kỹ năng chủ động gắn phím | Gói I thay K ở 20, L ở 40, Space ở 50; không có gói thứ tư; không bao giờ hơn ba phím | Tự động | `src/domain/character/skills.test.ts › không bao giờ quá 3 phím chủ động`; `src/sim/skillPacks.test.ts › mở đúng mốc` | TBD · Anna · chưa chạy |
| TC-SKILL-02-2 | US-SKILL-02 | Hiệu lực của các gói | Pháp sư/Xạ thủ/Hộ vệ có gói | 1) Dùng Bẫy Dây Leo, Vòng Băng, Mưa Sao 2) Quan sát | Quái trong vùng chậm, hết hạn thì trở lại; Mưa Sao/Bão Sáng trúng boss | Tự động | `src/sim/skillPacks.test.ts › Mưa Sao/Bão Sáng trúng boss` | TBD · Anna · chưa chạy |
| TC-SKILL-03-1 | US-SKILL-03 | Trang sách nâng bậc 1→2→3 | Có trang sách, gói đã mở | 1) Dùng 2 trang lên bậc 2 2) 4 trang lên bậc 3 3) Thử bậc 4 | Bậc giảm hồi chiêu và tăng hiệu lực; tối đa bậc 3; thiếu trang hoặc gói chưa mở bị từ chối | Tự động | `src/services/local/skillBooks.test.ts › trang nâng bậc 1→2→3` | TBD · Anna · chưa chạy |
| TC-SKILL-04-1 | US-SKILL-04 | Sách biến thể mở dạng thứ hai, đổi dạng miễn phí | Có sách biến thể đúng gói; ở làng | 1) Dùng sách biến thể 2) Đổi qua lại dạng gốc/biến thể 3) Dùng sách sai gói | Dạng thứ hai dùng luôn; đổi miễn phí; sai gói bị từ chối; 6 biến thể cùng nghề/phím/mốc | Tự động | `src/services/local/skillBooks.test.ts › sách biến thể đúng gói mở dạng thứ hai`; `src/sim/skillVariants.test.ts › dữ liệu: 6 biến thể` | TBD · Anna · chưa chạy |
| TC-SKILL-04-2 | US-SKILL-04 | Hành vi riêng từng biến thể | Từng biến thể | 1) Dùng Khiên Neo, Sấm Rền, Tên Chẻ Ba, Dây Trói, Lửa Nảy, Tường Băng | Mỗi biến thể đúng mô tả (ví dụ Lửa Nảy nảy ≥ 3 quái, mỗi lần 70%) | Tự động | `src/sim/skillVariants.test.ts › Lửa Nảy: nảy qua ít nhất 3 quái` | TBD · Anna · chưa chạy |
| TC-SKILL-05-1 | US-SKILL-05 | Chế Ấn và gắn vào kỹ năng bậc 3 | Có mảnh boss + huy hiệu, Xưởng mở | 1) Chế Ấn ở Xưởng 2) Gắn vào kỹ năng bậc 2 3) Gắn vào bậc 3 4) Tháo Ấn | Chỉ gắn khi bậc 3; tháo trả Ấn về túi; trúng thêm choáng/hồi máu; chưa mở Xưởng thì không chế được | Tự động | `src/services/local/skillBooks.test.ts › Ấn: chế ở Xưởng`; `src/sim/skillVariants.test.ts › Cầu Lửa + stunMs/healPct` | TBD · Anna · chưa chạy |
| TC-SKILL-05-2 | US-SKILL-05 | Không có Ấn thì không choáng/hồi thêm | Kỹ năng bậc 3 không Ấn | 1) Dùng kỹ năng trúng quái | Không choáng thêm, không hồi | Tự động | `src/sim/skillVariants.test.ts › không có Ấn thì không choáng thêm` | TBD · Anna · chưa chạy |
| TC-SKILL-06-1 | US-SKILL-06 | Pin kỹ năng thử L/Space 45 giây rồi khóa lại | Chơi một mình, ngoài làng, cấp ≥ 3; 667×375 và 932×430 | 1) Nhặt Pin 🔋 2) Dùng phím L 3) Chờ hết 45 giây | Dùng thử được, hết giờ khóa lại đúng một lần; mốc 20/40/50 không đổi | Tự động | `tests/e2e/wave1a.spec.ts › Pin kỹ năng: nhặt → dùng thử phím L`; `src/game/skillTrial.test.ts › đồng hồ dùng thử hết giờ đúng một lần` | TBD · Anna · chưa chạy |
| TC-SKILL-06-2 | US-SKILL-06 | Điều kiện xuất hiện Pin | Chơi đội hoặc trong làng | 1) Vào màn khi chơi đội/làng | Pin không xuất hiện; vị trí tất định theo hạt giống, không sát vật thể | Tự động | `src/game/skillTrial.test.ts › chỉ một mình, ngoài làng, đủ cấp tối thiểu` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-SKILL-07 trạng thái Dở nên không có TC.
- §21.1 SKILL-01 (mốc 20/40/50, không quá 3 phím chủ động) gắn vào TC-SKILL-02-1.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm SKILL cho P2c | Anna (QT-2) |
