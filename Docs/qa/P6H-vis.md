# P6H · V-VIS · TC "cần người nhìn" chạy bằng video
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

Nguồn: nhánh `qa/video-vis` từ `origin/integrate/0.4.0` (f852953); cổng 5242, 1 lượt Playwright một lúc, chỉ chạy khi load < 20. Quay `recordVideo` Chromium headless ở 1280×720 (hd) và 1920×1080 (fhd); TC điện thoại thêm 667×375 hoặc 932×430 có cảm ứng (`ph` / `m932`, video 1:1 với màn, phóng ×2 khi đọc bằng ffmpeg). Video: `/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/vis/<tên>_<hd|fhd|ph|m932>.webm`, mốc giờ + số liệu cùng tên `.json`, khung đọc ở `fr/` (không commit; script `lib.mjs`/`s.mjs` cùng thư mục). Đọc khung: ffmpeg của Playwright (`ffmpeg-mac -r 2`) vì ffmpeg hệ thống chưa cài. Không sửa code game; mọi thao tác qua hook `__mca`/UI.

## 1. Tóm tắt
- Pass 9 · Fail 2 · UT 1 · TBD 1 (13 TC) (+ 4 mục nhìn không có mã TC riêng, mục 3). Nhạc, Lâu Đài (Anna), thủ công cần người thật: ngoài lượt này.
- Fail: TC-M4MINE-14-2, TC-M4SWAMP-14-2 (không có điểm an toàn ngay ngoài cửa; trùng BUG-H-02). Bug mới: BUG-H-17 (Low).

## 2. Kết quả theo TC
| Mã TC | Kết quả | Video (độ phân giải) | Mốc giờ video | Bằng chứng / ghi chú |
|---|---|---|---|---|
| TC-M4X-11-3 | Pass | x11_3 (hd, fhd) | hd 8,6 s god bật · 12,6 s ngã · 15,9 s đặt lại | JSON: boss 70% → 100%, bé về (672,992), HP 770/770, đặt lại sau ~3 s. Ngã tạo bằng đòn cưỡng bức (god chặn HP về 0). Công cụ dev, không mở bug |
| TC-M4X-27-2 | Pass | x27_2 (hd, fhd) | hd 17,5 (6→5) · 26,8 (4→3) · 36,3 (2→1) | `fr/x27_2_hd_037.png` dải đỏ "6→5 Vệ Binh Bình Minh" ngang màn, `pointer-events:none`, tự tắt 1,5 s; `fr/x27_2_hero_t14/24/34.png`: 6 món hào quang lục giác, 4 món vòng chân mảnh, 2 món viền rất mờ (khó thấy ở 1280×720) |
| TC-M4X-32-1 | Pass | x32_1 (hd, fhd, ph) | hd 8,8 s mở gói #1 | `fr/x32_1_hd_07.png` lục giác ráp, `fr/x32_1_hd_12.png` icon Lõi Lục Giác (sao-khiên); icon 165–168 px, nút Bỏ qua 48 px (ph) |
| TC-QUEST-03-2 | Pass | quest03_2 (m932 cảm ứng) | 10,1 / 12,2 / 14,5 s bấm gợi ý; 17,5 s tắt | `fr/q032b.png`: gợi ý trong khung (656→915 < 932), nút Gợi ý 65×65, `scrollHeight` = 430 (không cuộn); lần bấm thứ 3 hiện toast "Đã tắt gợi ý" |
| TC-M4MINE-07-2 | Pass | mine07_2 (hd, fhd) | hd 11,7 ngày · 18,9 đêm · 25,7 ngày lại | JSON 24 mẫu/pha: ngày drill_0/drill_1 luân phiên, đêm drill_0 đứng 24/24, ngày lại quay. `fr/m72d_9.40/9.55.png` vs `m72d_17.5.png` (đèn cảnh báo tắt) |
| TC-M4MINE-14-2 | Fail | mine14_2 (hd, fhd, ph) | hd 9,0 s tính đường | Cổng (ô exit 27,3) sáng (light=1), thấy từ cách 2 ngã rẽ (`fr/mn142ph.png`); điểm an toàn gần nhất cách cổng 16 bước, không "ngay ngoài cửa" → trùng BUG-H-02. Định nghĩa cửa = ô exit (gen không có phòng boss riêng; QC cần chốt) |
| TC-M4SWAMP-14-2 | Fail | swamp14_2 (hd, fhd, ph) | hd 14,3 s tính đường | Cổng (33,3) sáng, thấy từ 2 ngã rẽ (`fr/sw142_t20.png`); điểm an toàn gần nhất 18 bước. Cùng ghi chú định nghĩa |
| TC-FND-04-2 | Pass | fnd04_2 (hd, fhd, m932) | hd 10,1 s F3 | JSON HUD: "fps 60 · xử lý p95 0.6ms · khung p95 16.7ms · … quái 10 · đạn 0", cập nhật mỗi giây khi bot chạy; ở 932×430 dòng chữ chạm mép dưới nút E (`fr/f42b.png`), chỉ bản dev |
| TC-FND-01-1 | Pass | (không video) | — | `npm run typecheck` thoát 0; `check-boundaries` OK. Phần vitest của `check` dùng P6B–P6G, không chạy lại (độ tin cậy trung bình) |
| TC-FND-01-2 | Pass | (không video) | — | thêm tạm `import "../ui/screens"` vào `src/sim/grid.ts` → thoát 1 + dòng `lớp "sim" không được import "ui"`; hoàn tác → thoát 0, git sạch |
| TC-BAG-03-1 | Pass | bag03_1 (hd) | 8,6 s bật thang xám | `fr/b31.png`: 5 độ hiếm (Thần thoại ◉, Huyền thoại ✦, Tốt ◆, Thường ■, Hiếm ❋) khác nhau bằng icon hình + tên; khung riêng theo hiếm khó thấy |
| TC-JRN-01-2 | UT | journey ph (video màn Hành trình) | — | Cần bé thật chưa chơi, không thay bằng agent; video để người xem |
| TC-ART-07-2 | TBD | art07_2 (hd) | — | Panel Sách kỹ năng không hiện chip biến thể (fixture chưa mở kỹ năng + sở hữu biến thể). PIC Helen, lượt sau cần cờ mở gói kỹ năng |

## 3. Mục nhìn không có mã TC riêng
| Mục | Kết quả | Bằng chứng |
|---|---|---|
| X-02 mũi tên lối thoát sau hạ boss Rừng | Pass | x02 (hd, fhd). hd: boss hạ 11,8 s → hộp quà 14,5 s → chọn 19 s → đóng 21,5 s → mũi tên cam hiện, hướng về cổng, mục tiêu "Tìm lối thoát (cổng xanh lá)", `exitArrow.visible = true`, cờ `region_gate:crystal_mine`. `fr/x02_hd_026.png`, `x02_hd_034.png`. Lưu ý: lần quay đầu cấp `regions` nên không có cổng chờ; phải để chưa mở vùng 2 |
| TC-M4GEAR-21 (hình, sau sửa H-13) | Một phần | gear21b (hd, fhd): trước gạt cơ cấu đỏ + dấu "!" đỏ nhỏ lệch góc (`fr/g21c_9.8.png`, H-13 ổn); gạt xong có tia lime + toast "Hành lang bẫy: 1/2" nhưng ô cơ cấu không còn hiện trạng thái xanh đứng yên, chưa thấy bẫy tắt mờ trong hành lang (`fr/g21c_29.5.png`) → TBD · Helen (cần ca đứng ở làn bẫy). Cột TC GEAR-21 giữ Fail BUG-S4C-01 của P6G |
| H-14 / H-15 / H-16 | xem `bugs/Helen.md` v1.07 | H-14 còn (`fr/jr_t21.5.png`); H-15 ổn nhưng +H-17; H-16 không tái hiện khi cảm ứng |
| Nhạc (X-12, M4MINE-23…), Lâu Đài | Ngoài phạm vi | nhạc chờ Hank gộp; Lâu Đài Anna làm |

## 4. Ghi chú / độ tin cậy
- Máy tải 14–36 khi bắt đầu nên có lượt chờ; headless ~20–26 fps lúc có bot, nên số đo thời gian lấy từ JSON/hook, hình chỉ để nhìn.
- Hai video điện thoại đầu (`journey_ph`, `quest03_2` lần đầu) nội dung ở góc trên-trái khung lớn vì cấu hình quay cũ; các video sau 1:1.
- TC-M4MINE-14-2 / SWAMP-14-2: Fail phụ thuộc định nghĩa "cửa"; nếu QC chốt "cửa" là thứ khác (ví dụ cổng phòng boss), cần đo lại.
- `fr/` giữ khung bằng chứng; video lớn không vào git.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu V-VIS | Helen (QT-1) |
