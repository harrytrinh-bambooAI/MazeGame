# K507 · Xác nhận fix K495-01 (quái từ Mỏ tới Thành bớt mạnh) bằng Chromium thật
Phiên bản: v1.00 · 2026-12-30 · Helen (Tester, QT-1) · thẻ K-251230-507
Nguồn: code `origin/release/0.9.3` tip `af31bd9f` (Hank, creepLiveScale hp 5→3, atk 2,6→1,6, heavyMul 2→1,3, K-251230-504); ROOT-K495 (Ben, `4e63679b`); `Docs/qa/K495-VERIFY.md` v1.00 (cbe4fa6f); probe `Docs/qa/k495/`; số sim của Hank (30/12).

## Kết luận
- **K495-01: CHƯA đóng theo tiêu chí thẻ.** Trung vị số hạ **ĐẠT** cả 4 vùng (≤ 4) nhưng tiêu chí "không lượt kẹt" **KHÔNG đạt**: 6/24 lượt (Mỏ/Đầm/Thành) chưa xong màn (Mỏ 1 lượt 8 hạ; Đầm 1 lượt hết 900 s; Thành 4 lượt hết 900 s, bé còn sống, hạ 0–5 lần, 22–57/39–64 quái). Nếu Mia/Jarvis định nghĩa "kẹt" chỉ là chạm trần 8 hạ thì chỉ còn 1 lượt (Mỏ Pháp sư s2, 8 hạ) vượt: vẫn cần chốt định nghĩa.
- Trước fix (sim K495, đồ tham chiếu): trung vị Mỏ 7,5 · Đầm 8 · Thành 8 · NN 8 · Rừng5 4 → sau fix (Chromium thật): **Mỏ 0,5 · Đầm 1,5 · Thành 2,5 · NN 8 · Rừng5 1**. Số hạ giảm rõ ở 4 vùng cần đóng.
- Lâu Đài Nhật Nguyệt (cấp 41): 6/6 lượt > 5 hạ, 5/6 chạm trần 8 → khớp Hank (7,5, còn cao) → chuyển thẻ K-505 (0.9.4), không chặn. Pháp sư là nghề yếu nhất ở mọi vùng (xem bảng) → ghi sang K-505.
- Hồi quy `forest_01` bé cấp 1 (Hộ vệ, s1, kiểu "kid"): **0 hạ**, tới (20,11) sau 27,3 s game, hạ 3/10 quái (đạt, như K495: 0 hạ).

## Cách đo
- Chromium thật (Playwright, `chromium_headless_shell`, tốc độ game ×10 / ×4 ở 7 lượt đầu; số hạ đo theo giờ game nên không đổi), app thật qua `app.createCharacter` + `app.play`; bé kiểu "kid" y hệt K495 (đánh quái ≤ 3 ô, máu < 50 % uống bình, < 40 % lùi 1,5 s, chiêu K khi mana > 30 %), đường đi nền là Bot, dừng khi 8 hạ / 900 s game / hạ hết quái / tới cổng ra.
- Đồ tham chiếu đúng cấp: bé cấp 5 Tốt, 11 Hiếm, 21 / 31 / 41 Huyền thoại (BALANCE.md §1), mặc đủ 10 ô qua cheat `item` + `item.equip` (mẫu `<vùng>_<ô>`), rồi bù `cheatStats` để hp/atk/def **khớp đúng** `referenceHeroStats(..., live=true)` (xem cột hp/atk/def; kiểm lúc chạy: hp/atk/def trong thế giới = số tham chiếu cả 30 lượt). Phần chỉ số phụ (hồi chiêu…) lấy từ đồ thật cheat tạo ra (khác nhẹ so với đồ rèn mặc định).
- Mê cung `gen:<vùng>:s1|s2` (`app.nextRunSeed`), 5 màn × 3 nghề × 2 seed = 30 lượt + 1 hồi quy = 31/31 có số. Bình thuốc: bé nhặt thêm trong màn nên số bình dùng không báo.

## Bảng 30 lượt (Chromium)
| Vùng | Cấp | Seed | Nghề | Hạ | Dừng | Giờ game (s) | Hạ quái/tổng | hp/atk/def |
|---|---|---|---|---|---|---|---|---|
| Mỏ Pha Lê | 11 | s1 | Hộ vệ | 0 | hạ hết quái | 241 | 26/26 | 831/73/101 |
| Mỏ Pha Lê | 11 | s1 | Xạ thủ | 1 | hạ hết quái | 222 | 26/26 | 578/96/46 |
| Mỏ Pha Lê | 11 | s1 | Pháp sư | 0 | tới cổng ra | 225 | 24/26 | 519/77/41 |
| Mỏ Pha Lê | 11 | s2 | Hộ vệ | 0 | tới cổng ra | 270 | 31/35 | 831/73/101 |
| Mỏ Pha Lê | 11 | s2 | Xạ thủ | 5 | tới cổng ra | 276 | 29/35 | 578/96/46 |
| Mỏ Pha Lê | 11 | s2 | Pháp sư | 8 | dừng ở 8 hạ | 326 | 29/35 | 519/77/41 |
| Đầm Lầy Sương | 21 | s1 | Hộ vệ | 2 | hạ hết quái | 882 | 34/34 | 1487/165/187 |
| Đầm Lầy Sương | 21 | s1 | Xạ thủ | 0 | hạ hết quái | 211 | 34/34 | 1141/172/89 |
| Đầm Lầy Sương | 21 | s1 | Pháp sư | 6 | hết 900 s | 900 | 20/34 | 951/152/86 |
| Đầm Lầy Sương | 21 | s2 | Hộ vệ | 0 | hạ hết quái | 205 | 17/17 | 1487/165/187 |
| Đầm Lầy Sương | 21 | s2 | Xạ thủ | 1 | hạ hết quái | 204 | 17/17 | 1141/172/89 |
| Đầm Lầy Sương | 21 | s2 | Pháp sư | 3 | hạ hết quái | 303 | 17/17 | 951/152/86 |
| Thành Cổ Bánh Răng | 31 | s1 | Hộ vệ | 2 | hết 900 s | 900 | 25/39 | 2081/236/266 |
| Thành Cổ Bánh Răng | 31 | s1 | Xạ thủ | 0 | hết 900 s | 900 | 22/39 | 1597/246/127 |
| Thành Cổ Bánh Răng | 31 | s1 | Pháp sư | 3 | tới cổng ra | 551 | 35/39 | 1327/217/123 |
| Thành Cổ Bánh Răng | 31 | s2 | Hộ vệ | 5 | hết 900 s | 900 | 27/64 | 2081/236/266 |
| Thành Cổ Bánh Răng | 31 | s2 | Xạ thủ | 2 | hết 900 s | 900 | 57/64 | 1597/246/127 |
| Thành Cổ Bánh Răng | 31 | s2 | Pháp sư | 7 | tới cổng ra | 751 | 56/64 | 1327/217/123 |
| Lâu Đài Nhật Nguyệt | 41 | s1 | Hộ vệ | 8 | dừng ở 8 hạ | 472 | 18/61 | 2677/303/346 |
| Lâu Đài Nhật Nguyệt | 41 | s1 | Xạ thủ | 8 | dừng ở 8 hạ | 463 | 25/61 | 2055/316/166 |
| Lâu Đài Nhật Nguyệt | 41 | s1 | Pháp sư | 8 | dừng ở 8 hạ | 442 | 14/61 | 1705/280/161 |
| Lâu Đài Nhật Nguyệt | 41 | s2 | Hộ vệ | 8 | dừng ở 8 hạ | 604 | 38/74 | 2677/303/346 |
| Lâu Đài Nhật Nguyệt | 41 | s2 | Xạ thủ | 6 | tới cổng ra | 735 | 56/74 | 2055/316/166 |
| Lâu Đài Nhật Nguyệt | 41 | s2 | Pháp sư | 8 | dừng ở 8 hạ | 235 | 10/74 | 1705/280/161 |
| Rừng Đom Đóm | 5 | s1 | Hộ vệ | 1 | hạ hết quái | 120 | 12/12 | 405/36/56 |
| Rừng Đom Đóm | 5 | s1 | Xạ thủ | 1 | hạ hết quái | 73 | 12/12 | 285/51/24 |
| Rừng Đom Đóm | 5 | s1 | Pháp sư | 2 | hạ hết quái | 118 | 12/12 | 272/41/21 |
| Rừng Đom Đóm | 5 | s2 | Hộ vệ | 0 | hạ hết quái | 388 | 15/15 | 405/36/56 |
| Rừng Đom Đóm | 5 | s2 | Xạ thủ | 1 | hạ hết quái | 341 | 15/15 | 285/51/24 |
| Rừng Đom Đóm | 5 | s2 | Pháp sư | 3 | hạ hết quái | 159 | 15/15 | 272/41/21 |

"Hạ quái/tổng" tính đến lúc dừng; "tới cổng ra" = bé tới lối ra trước khi hạ hết quái (màn thắng).

## Chromium so với sim của Hank
| Vùng | Lượt | Trung vị Chromium | Trung vị sim Hank | Trước fix (K495) | Lượt > 5 hạ | Lượt "chưa xong" (8 hạ hoặc hết 900 s) | Hạ cao nhất |
|---|---|---|---|---|---|---|---|
| Mỏ Pha Lê (11) | 6 | **0,5** | 2 | 7,5 | 1 | 1 | 8 |
| Đầm Lầy Sương (21) | 6 | **1,5** | 3 | 8 | 1 | 1 | 6 |
| Thành Cổ Bánh Răng (31) | 6 | **2,5** | 3,5 | 8 | 1 | 4 | 7 |
| Lâu Đài Nhật Nguyệt (41) | 6 | 8 | 7,5 | 8 | 6 | 5 | 8 |
| Rừng cấp 5 | 6 | **1** | 1,5 | 4 | 0 | 0 | 3 |

- Chromium ≤ sim ở 4/4 vùng cần đóng; NN cao ngang sim (8 so với 7,5). Chiều thẻ khớp, số tuyệt đối thấp hơn sim (có thể do bé nhặt thêm bình trong màn, chưa kiểm).
- Theo nghề (hạ s1/s2): Mỏ Hộ vệ 0/0, Xạ thủ 1/5, Pháp sư 0/8; Đầm 2/0, 0/1, 6/3; Thành 2/5, 0/2, 3/7; NN 8/8, 8/6, 8/8; Rừng5 1/0, 1/1, 2/3. Pháp sư cao nhất ở Mỏ s2, Đầm s1, Thành s2 và NN → ghi sang K-505 (không đề xuất số cân bằng).
- 4 lượt Thành "hết 900 s": bé còn sống (hạ 0–5), chưa xong màn (22–57/39–64 quái) trong 15 phút game: kiểu bé dừng đánh theo từng con trong 3 ô nên chậm; K495 sim cũng có 1 lượt hết 900 s ở Thành (s1 Xạ thủ). Cần Mia/Jarvis chốt có tính là "kẹt" hay không.

## Ảnh bằng chứng (khung đỏ: máu + cấp bé; nút bình; mũi tên chỉ ra số)
`Docs/qa/k507/`: `crystal_mine-L11-s1-guardian.jpg` (0 hạ), `mist_swamp-L21-s1-mage.jpg` (6 hạ, hết giờ), `gear_citadel-L31-s2-guardian.jpg` (5 hạ, hết giờ), `sun_moon_castle-L41-s2-mage.jpg` (8 hạ), `forest-L5-s2-mage.jpg` (3 hạ), `reg-forest01-L1-s1-guardian.jpg` (hồi quy 0 hạ). Dữ liệu thô từng lượt: `raw/*.json`; probe: `zz_h507.spec.ts.txt` (Playwright, không commit vào src).

## Độ tin cậy và giới hạn
- Cao cho số hạ ở kiểu "kid" Chromium, 1 lần chạy/ca (2 seed); không có thú cưng, không dụ từng con. Không đụng src/bot/golden. Không đề xuất số cân bằng.
- Sự cố probe (đã sửa, không đổi số): chờ id màn treo ở vài lượt s2; màn kết thúc "victory" khi bé tới cổng ra làm probe treo (ghi là "tới cổng ra"). Các lượt đã chạy lại từ đầu; 7 lượt đầu đo ở ×4, phần còn lại ×10 (số hạ tính theo giờ game).
- Máy tải 15–49 suốt buổi.

## Lịch sử
- v1.00 · 2026-12-30 · Helen · báo cáo đầu: 30 lượt Chromium + 1 hồi quy; trung vị 4 vùng đạt, "không kẹt" chưa đạt (6/24).
