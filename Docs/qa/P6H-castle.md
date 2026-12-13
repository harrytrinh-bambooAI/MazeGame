# P6H · Lâu Đài Nhật Nguyệt · chạy 6 TC Thủ công bằng video / ghi âm (V-CASTLE)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

Nguồn: `Docs/qa/P6G-castle.md` mục 3 (6 TC Thủ công), `Docs/qa/TC-M4CASTLE.md` v1.08; code nhánh `qa/video-castle` = `origin/feat/m4-music` (fdf762d, có nhạc Lâu Đài). Chạy: Playwright (cổng 5243, 1 lượt một lúc, chờ tải máy < 20 trước mỗi lượt), vite dev, hero Hộ vệ, bật god để đứng yên khi đo. Media: `/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/castle/` (không commit). Không sửa code.
Giới hạn: đánh giá bằng video + phân tích tín hiệu, KHÔNG phải tai/mắt người ngoài. Máy chạy lúc tải 19–47 nên game chậm (alpha cầu đo theo bước khung hình, không theo giờ tường) và bản ghi âm có rớt tiếng (xem 23-1).

## 1. Tóm tắt
- 6 TC: Pass 5 · Fail 0 · TBD 1 (TC-M4CASTLE-23-1: BPM và crossfade 8 s đạt, phần "không im/không bụp" + lớp GĐ2/GĐ3 chưa kết luận được).
- Bug mới: không (xem mục 4 ghi chú về nhịp lập lịch nhạc khi máy quá tải).

## 2. Kết quả từng TC
| Mã TC | Kết quả | Bằng chứng (thư mục media) | Số đo / quan sát |
|---|---|---|---|
| TC-M4CASTLE-01-1 | Pass | `shot_667x375_01_day_start.png`, `_02_day_floor.png`; video `castle_1280x720.webm`, `castle_1920x1080.webm`; khung `frames_1280/`, `sheet_1280.png` | Tải `gen:sun_moon_castle:vis1` ở 667×375: sàn chàm, kim cương vàng cách 3 ô (đếm trên ảnh 932×430: hai viên cách ~150 px = 3 ô × 50 px), tường đá trắng viền vàng, cờ vàng. `scrollHeight`=`innerHeight`=375 (không cuộn dọc). 0 pageerror. |
| TC-M4CASTLE-01-2 | Pass | `shot_932x430_01_day_start.png` … `_08`, `vis_932x430.json` | Cùng màn ở 932×430: đúng cảnh trên, `scrollHeight`=`innerHeight`=430, 0 pageerror. Không có ảnh mẫu `region-sun_moon_castle` trong repo để so điểm ảnh; đối chiếu bằng mắt theo mô tả AC (độ tin cậy Trung bình). Cũng chạy 1280×720 và 1920×1080: không cuộn, 0 pageerror. |
| TC-M4CASTLE-07-1 | Pass | `shot_*_03_bridge_before / 04_bridge_under / 05_bridge_after.png` (4 cỡ), `sheet_1280.png`, `vis_*.json` (`bridgeUnder` = chuỗi mẫu) | Bé đứng ngay dưới cầu `lb0` (29,6): `mapDump().castle.bridge.deckAlpha` 1 → 0,35 sau 9 bước khung hình đều 0,072 (9 × 1/60 s ≈ 150 ms giờ game, khớp 150 ms); `deckFade`=true; ra khỏi cầu về 1,0. Ảnh: nhân vật còn thấy rõ qua cầu mờ. Giờ tường ~1 s vì máy quá tải (game dt kẹp theo khung). |
| TC-M4CASTLE-08-2 | Pass | `shot_*_06_night_lamp.png`, `_07_night_away.png`, `sheet_1280_night.png` | Đặt `world.time`=400000 ms (đêm): `castle.night`=true, `moonLamps`=6, `moonGlow`=0,4 (ban ngày 0). Bé ở đài trăng: quầng cyan quanh bé cỡ ~2 ô (xem mắt, không đo px); xa đài: không có quầng, tầm nhìn đêm hẹp, toast "Màn đêm buông xuống". Lõi 4,5 ô và 2,5 ô sim: chỉ kiểm bằng vitest (Pass ở P6G), không kiểm ở đây. Chấm mắt quái: `eyes`=[] vì không có quái gần, chưa chứng kiến. |
| TC-M4CASTLE-19-2 | Pass (Hộ vệ) | `castle_audio_bell.webm`, `spec_bell.png`, `audio_bell.json`, `shot_*_08_pillar_lit.png` | Phát lại sự kiện `bossFx pillar_lit` (đúng sự kiện `dragon.ts:128`), nhạc nền tắt tiếng. Phân tích Goertzel: 5 tiếng ở 523 / 659 / 784 / 880 / 1047 Hz, bắt đầu 2,05 · 2,50 · 2,96 · 3,41 · 3,86 s (cách 0,45 s ±0,01), 5 đỉnh năng lượng rõ (-37 … -47 dB RMS) rồi dư âm. Hạn chế: sự kiện được phát lại, chưa đánh bại rồng thật; chỉ Hộ vệ (chuông nằm ở Sfx chung nên không phụ thuộc nghề, 2 nghề kia chưa chạy). |
| TC-M4CASTLE-23-1 | TBD · Anna · cần bản ghi lúc máy rảnh (tải < 10) + hook ép GĐ2/GĐ3 boss | `castle_audio_day_night.webm`, `castle_audio_boss.webm`, `spec_day_night.png`, `spec_crossfade.png`, `spec_boss.png`, `audio_daynight.json`, `audio_boss.json`, bản lần 1 `castle_audio_day_night_take1_dropouts.webm` | Xem 3. |

## 3. TC-M4CASTLE-23-1 · số đo nhạc
| Chỉ số | AC | Đo | Cách đo |
|---|---|---|---|
| Ngày | ~120 BPM (±3) | 120,0 (bước 0,125 s); âm ghi 119,75 | khoảng cách `start()` của nguồn âm do Music lập lịch (bước = 15/BPM); phân tích tự tương quan tín hiệu ghi |
| Đêm | ~96 BPM (±3) | 96,0 (bước 0,15625 s); âm ghi 95,75 | như trên |
| Boss cuối | 140 BPM | 140,0 (bước 0,10714 s); âm ghi 139,75 | như trên |
| Crossfade ngày → đêm | 8,0 s | 8,0 s: bài cũ 0 và bài mới 0,38 cùng `linearRamp` 8 s | log `linearRampToValueAtTime` |
| Chuyển boss | 1,5 s (BOSS_FADE_MS) | 1,5 s, gain bài boss 0,5 | như trên |
| Độ to | không chói | ngày -39,4 LUFS, đêm -36,4, boss -31,9; đỉnh -18,0 dBFS (ngày/đêm), -10,3 (boss), không clip | ffmpeg ebur128 |
| Không im / không bụp lúc crossfade | không im, không bụp | KHÔNG KẾT LUẬN | bản ghi có 20 đoạn "im tuyệt đối" 0,1–0,65 s trong 80 s (kể cả 30,15 s và 32,95 s ngay lúc crossfade bắt đầu), boss 30 đoạn / 6 s trong 60 s; 62 % sự kiện bị lập lịch muộn (tối đa 730 ms) vì tải 24–47. Bước nhảy mẫu lớn nhất vùng crossfade 0,052 (không có "bụp" cỡ lớn). Đoạn im có thể là hiện tượng máy quá tải, chưa phải lỗi nhạc. |
| GĐ2 hai lớp theo pha, GĐ3 chủ đề game | có | chưa chạy | boss ở trạng thái `dormant`, chưa ép pha; lớp nhạc chỉ có logic vitest (`musicSelect`), cần hook ép pha hoặc đánh boss |
Kết quả TBD vì hai chỗ trên. Cần: Anna chạy lại lượt ghi 80 s lúc tải máy < 10, thêm hook đổi pha boss (Dev/QC), rồi đóng TC.

## 4. Ghi chú
- Độ tin cậy: BPM và crossfade cao (đo trực tiếp từ lịch phát của game, khớp với phân tích âm); phần hình Trung bình (không có ảnh mẫu, xem bằng mắt); chuông cao.
- Nhận xét: ở tải máy cao, bộ lập lịch nhạc (nhìn trước 0,12 s, tick 25 ms) bị muộn tới 730 ms nên nhạc đứt quãng; không tính là bug vì điều kiện thử bất thường, nhưng nếu máy yếu thật thì nên xem lại nhìn-trước.
- Ngoài phạm vi: không sửa code; hook tải máy; không ghi bug.
- Lệnh chạy lại: script ở `/tmp/anna-qa/` (vis.mjs, audio.mjs, lib.mjs, an.py, an2.py), không đưa vào repo.

## Lịch sử
- v1.00 · 2026-12-13 · tạo, V-CASTLE · Anna (QT-2)
