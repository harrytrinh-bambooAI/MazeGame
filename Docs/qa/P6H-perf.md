# P6H · Hiệu năng qua video + lớp `?perf=1`
Phiên bản: v1.00 · 2026-12-14
Người chạy: Tiara (QT-3) · nhánh `qa/video-perf` (gốc `origin/feat/qa-perf-overlay` 3f421ae) · bản build (`npm run build` + `vite preview` cổng 5244, URL `/?res=1&perf=1&dev`; `?dev` chỉ để có `window.__mca.load/god/autoplay/bossHp`).
**Giới hạn**: số đo Chrome desktop giả lập (Playwright, GPU qua ANGLE/Metal), KHÔNG phải điện thoại thật. FPS bị khóa 60 Hz của màn hình nên 60,0 chỉ nói "không tụt", không nói còn dư bao nhiêu.

## 1. Kết luận ngắn
- **0/26 ca UT là ca hiệu năng**: không ca nào có ngưỡng FPS/trễ trong TC/AC (xem §4). Nên không đổi kết quả TC nào bằng số đo; cột kết quả TC giữ nguyên (UT), ghi nơi chuyển.
- **5 cảnh × cỡ màn đo sạch, tất cả đạt ngưỡng tạm** (FPS ≥ 55, trễ p95 ≤ 100 ms): FPS tb 60,0, p5 ≥ 59,9, 0% khung > 33 ms, max ms/khung ≤ 28,8, trễ p95 ≤ 19,3 ms desktop / ≤ 49,6 ms mobile.
- Đề xuất cho QC: thêm TC `TC-PERF-*` có ngưỡng chính thức (hiện chỉ có TC-FND-04-1/04-2 về 40 quái/HUD).

## 2. Cách đo
- Mỗi cảnh quay 60 s bằng Playwright `recordVideo`; 10 s đầu bỏ (khởi động), 50 mẫu/giây ổn định. Bot `autoplay` + `god` điều khiển bé (không chết, không thoát màn).
- Độ trễ: từ giây 10, 20 lần bấm Space (desktop) hoặc chạm giữa màn (mobile) cách nhau 1 s; lấy `lat` của các mẫu có `inputs>0`. Số đo là "nhận chạm→khung Phaser vẽ xong", chưa gồm trễ màn hình.
- Cảnh: **normal** `gen:forest:e2e` (10 quái); **crowd** `gen:sun_moon_castle:h5` (76 quái, nhiều nhất trong thăm dò 15 màn 5 vùng × 3 độ khó: Rừng 10–14, Mỏ 27–35, Đầm 31–43, Thành Cổ 52–59, Lâu Đài 63–76); **boss2/boss3** `boss:sun_moon_castle` (Rồng Vành Nhật Thực), `bossHp(0.6)` rồi `bossHp(0.25)` ở giây 12 → khung video thấy "Giai đoạn 2"/"Giai đoạn 3"; **race** `race:crystal_mine:1|t=cart` (xe mỏ); **mobile** viewport 667×375 ×2, video 1334×750.
- Công cụ: `tools/qa-video-perf.mjs` (quay + lấy log), `tools/qa-perf-stats.mjs` (tính số). Ngưỡng tạm vì TC không có: FPS ≥ 55 desktop (áp luôn cho mobile giả lập), trễ p95 ≤ 100 ms.
- Đối chiếu video↔JSON: cắt `ffmpeg fps=1`, đọc 4 khung (crowd-1920 giây 35, boss2-1280 và boss3-1280 giây 40, normal-mobile giây 40): đồng hồ ⏱ và FPS/ms/chạm→hình/số quái trên khung khớp mẫu `__perfLog` gần nhất (vd 34548 ms ↔ mẫu t=34515: fps 60, 16,7/18,1, trễ 10,4, quái 76; 39561 ms mobile ↔ 39644: trễ 45,6).

## 3. Kết quả (đo sạch: load 1′ < 8, 0 tiến trình `playwright test` khác, bắt đầu 23:55–00:08)
| Cảnh | Cỡ | n mẫu | FPS tb | FPS p5 | FPS min | ms/khung tb | max ms/khung | % khung >33 ms | Trễ p50 | Trễ p95 | Trễ max | load đầu | quái |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| boss2 | 1280x720 | 50 | 60.0 | 59.9 | 59.9 | 16.68 | 19.3 | 0.00 | 11.8 | 13.4 | 13.4 | 5.2 | 0 |
| boss2 | 1920x1080 | 50 | 60.0 | 59.9 | 59.9 | 16.68 | 19.8 | 0.00 | 16.8 | 18.5 | 18.5 | 4.3 | 0 |
| boss3 | 1280x720 | 49 | 60.0 | 59.9 | 59.9 | 16.69 | 19.1 | 0.00 | 15.1 | 17.0 | 17.0 | 4.3 | 0 |
| boss3 | 1920x1080 | 49 | 60.0 | 59.9 | 59.9 | 16.68 | 19.2 | 0.00 | 15.8 | 19.0 | 19.0 | 3.0 | 0 |
| crowd | 1280x720 | 50 | 60.0 | 59.9 | 59.9 | 16.68 | 28.8 | 0.00 | 4.1 | 19.3 | 19.3 | 7.9 | 76 |
| crowd | 1920x1080 | 49 | 60.0 | 60.0 | 60.0 | 16.70 | 20.4 | 0.00 | 9.9 | 11.2 | 11.2 | 7.5 | 76 |
| crowd | 1334x750 (667×375 ×2) | 49 | 60.0 | 59.9 | 59.9 | 16.69 | 19.4 | 0.00 | 45.2 | 46.3 | 46.3 | 2.3 | 76 |
| normal | 1280x720 | 49 | 60.0 | 59.9 | 59.9 | 16.69 | 19.9 | 0.00 | 12.0 | 14.2 | 14.2 | 7.9 | 10 |
| normal | 1920x1080 | 50 | 60.0 | 60.0 | 59.9 | 16.69 | 21.4 | 0.00 | 15.9 | 17.5 | 17.5 | 7.7 | 10 |
| normal | 1334x750 (667×375 ×2) | 49 | 60.0 | 59.9 | 59.9 | 16.69 | 19.1 | 0.00 | 46.1 | 47.4 | 47.4 | 3.1 | 10 |
| race | 1280x720 | 49 | 60.0 | 59.9 | 59.9 | 16.68 | 18.9 | 0.00 | 16.8 | 18.2 | 18.2 | 4.9 | 0 |
| race | 1920x1080 | 49 | 60.0 | 59.9 | 59.9 | 16.69 | 18.9 | 0.00 | 17.2 | 19.3 | 19.3 | 3.8 | 0 |
| race | 1334x750 (667×375 ×2) | 49 | 60.0 | 59.9 | 59.9 | 16.69 | 19.0 | 0.00 | 47.8 | 49.6 | 49.6 | 3.2 | 0 |

Ngưỡng tạm: FPS tb ≥ 55 · trễ p95 ≤ 100 ms → **Pass 12/12 cảnh×cỡ** (race mobile: 60,0 / 49,6 ms).
Mapping 5 cảnh yêu cầu: mê cung thường = normal; mê cung đông quái = crowd; boss GĐ2/GĐ3 = boss2/boss3; đua = race; điện thoại = dòng "667×375 ×2" của normal/crowd/race. Ghi chú: cột "quái" của boss = 0 vì lớp thông số chỉ đếm quái thường, không đếm boss.

Media (không commit), gốc `/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/perf/`: `video-<cảnh>-<cỡ>/*.webm`, `perflog-<cảnh>-<cỡ>.json`, `frames/video-<…>/out_NNN.png` (1 khung/giây), `stats-clean.md`, `run.log` (load + số Chrome mỗi lượt: load 2,3–7,9; pw=0; Chrome khác 106–120 tiến trình nền).

## 4. Phân loại 26 ca UT (COVERAGE "UT")
Không ca nào đo FPS/trễ. Chuyển, không làm (theo brief):
| Chuyển | Ca | Lý do |
|---|---|---|
| Helen/Anna (nhìn/nghe/người thật) | TC-CORE-11-2 (bé thật), TC-REL-01-2 (offline máy thật), TC-JUICE-05-1 (chậm hình + vỡ mảnh), TC-M4CASTLE-01-2, -08-2, -19-2, TC-M4X-27-2, -32-1, -33-1, TC-MEM-01-2 (nhìn); TC-M4CASTLE-23-1, TC-M4SWAMP-24-2, TC-M4X-12-1, -12-2 (nghe); TC-M4SWAMP-08-2 (đi tay quãng dài), TC-M4MINE-15-3 (bề rộng 2 ô bằng ảnh), TC-QUEST-03-2 (đo nút ≥ 44 px bằng DOM) | 17 ca: cần mắt/tai/người hoặc đo DOM/ảnh, không phải hiệu năng |
| Helen (chạy lại vitest/e2e đã có) | TC-MOBILE-02-1, -04-1, -05-1, TC-PARTY-01-2, -03-1, -04-1, TC-RACE-01-1, -03-1, -06-1 | 9 ca loại Tự động đã trỏ tệp test, chỉ chưa có kết quả chạy |
Số đo hiệu năng cảnh đua và 667×375 (§3) là bằng chứng bổ sung cho nhóm RACE/MOBILE, không đổi trạng thái TC.

## 5. Phát hiện / lưu ý
- **Đo khi máy bận (tham khảo)**: lượt đầu chạy lúc load 1′ 8–34 (≥ 3 `playwright test` khác), cất ở `perf/busy/` (`stats.md`): desktop vẫn 59,9–60,0 FPS, max ms/khung 20–53; **mobile 667×375 ×2 có khung dài khi bận**: normal max 205,9 ms (FPS min 50,5), crowd max 411,3 ms (FPS min 36,9); đo sạch không lặp lại (max 19,4/19,1 ms) → là nhiễu CPU máy, nhưng cho thấy mobile giả lập nhạy với tải nền. Boss lượt bận hỏng (sai mã màn `boss:eclipse_dragon`, đã sửa thành `boss:sun_moon_castle`), không có số bận cho boss.
| Cảnh | Cỡ | n mẫu | FPS tb | FPS p5 | FPS min | ms/khung tb | max ms/khung | % khung >33 ms | Trễ p50 | Trễ p95 | Trễ max | load đầu | quái |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| crowd | 1280x720 | 50 | 60.0 | 59.9 | 59.9 | 16.68 | 30.4 | 0.00 | 12.6 | 22.3 | 22.3 | 23.3 | 76 |
| crowd | 1920x1080 | 49 | 60.0 | 59.9 | 59.9 | 16.68 | 33.1 | 0.03 | 12.2 | 20.5 | 20.5 | 25.0 | 76 |
| crowd | 1334x750 (667×375 ×2) | 50 | 59.5 | 59.9 | 36.9 | 16.90 | 411.3 | 0.03 | 45.2 | 46.5 | 46.5 | 8.3 | 76 |
| normal | 1280x720 | 50 | 59.9 | 59.9 | 55.0 | 16.71 | 53.1 | 0.10 | 16.1 | 18.6 | 18.6 | 34.4 | 10 |
| normal | 1920x1080 | 50 | 60.0 | 59.9 | 59.9 | 16.69 | 21.6 | 0.00 | 16.0 | 18.3 | 18.3 | 33.9 | 10 |
| normal | 1334x750 (667×375 ×2) | 50 | 59.8 | 59.9 | 50.5 | 16.75 | 205.9 | 0.03 | 48.0 | 50.2 | 50.2 | 13.6 | 10 |
| race | 1280x720 | 50 | 60.0 | 59.9 | 59.9 | 16.69 | 27.4 | 0.00 | 12.0 | 13.5 | 13.5 | 15.0 | 0 |
| race | 1920x1080 | 50 | 60.0 | 59.9 | 59.9 | 16.68 | 20.1 | 0.00 | 16.1 | 19.0 | 19.0 | 15.1 | 0 |
| race | 1334x750 (667×375 ×2) | 50 | 60.0 | 59.9 | 59.9 | 16.68 | 19.5 | 0.00 | 48.3 | 51.3 | 51.3 | 7.5 | 0 |
- Trễ chạm→hình ở mobile (45–50 ms) cao gấp ~3 lần desktop (12–19 ms) ở cả 3 cảnh. Chưa rõ do đường chạm giả lập của Playwright hay do game; vẫn trong ngưỡng, cần đo trên máy thật.
- Video mobile của Playwright: nội dung chỉ chiếm góc 667×375 trong khung 1334×750 (phần còn lại xám) — `recordVideo.size` không phóng theo DSF. Muốn video nét 1334×750 phải quay viewport 1334×750 với DSF 1 (khác hình dạng cảm ứng).
- Lớp thông số che HUD góc trên-trái (chủ ý của công cụ QA), không nhận chạm.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-14 | Tạo: 12 lượt đo sạch + 13 lượt bận, phân loại 26 UT | Tiara (QT-3) |
