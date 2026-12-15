# P6H · Chơi chung LAN (PARTY) · chạy TC cần 2–3 máy bằng 2–4 cửa sổ Chrome riêng + video
Phiên bản: v1.00 · 2026-12-13 · June (QT-4)

Nguồn: `Docs/qa/TC-PARTY.md` v1.00, code `origin/integrate/0.4.0`. Mỗi "máy" = 1 `browser.newContext()` riêng (localStorage riêng, cỡ 667×375 / 932×430 / 1280×720), relay thật `tools/lan-server.mjs` (cổng ngẫu nhiên, 127.0.0.1) + web vite cổng 5240. Spec: `lan_lobby`, `lan_party`, `lan_host_transfer` (có sẵn, chép sang bản tạm có `recordVideo` 1280×720) + `zz_vlan_dup` (mới, 2 máy: máy thứ hai cùng chỗ + hết hạn giữ chỗ). Chạy `--workers=1`, expect timeout 30 s (máy chủ tải 20–30 do tiến trình khác). Không sửa mã game.
Ánh xạ: spec qua → Pass; ca "chỉ máy thật" ghi riêng ở mục 3.

## 1. Tóm tắt
- 10 TC PARTY chạy bằng cửa sổ riêng: Pass 10 · Fail 0 · TBD 0 (PARTY-06-1 và -07-1 chỉ Pass phần chính, xem Ghi chú).
- Bug mới: 0. Lần chạy đầu 3/3 spec rớt vì môi trường (symlink node_modules ngoài danh sách Vite cho phép → trang kẹt "Đang tải…"; sau đó tải nặng làm hết 5 s mặc định) — đã xử lý bằng cấu hình tạm, không phải lỗi game.
- Ghi nhận vận hành (không phải lỗi): ván 3 bé đang chạy + mở thêm trình duyệt thứ 4 trên cùng máy chủ tải 25+ làm trang thứ 4 không tải kịp 30 s; mở sẵn máy thứ 4 trước khi bắt đầu thì Pass.
- Số liệu mạng (log `resyncs`): host 243 ảnh / 38 358 byte, ảnh lớn nhất 1 807 byte (< 15 KB), 6 ảnh đầy đủ, 0 gói cũ bị bỏ, 0 tin quá cỡ; client 241 ảnh, 1 lần xin lại, 0 lỗi áp dụng.

## 2. Kết quả
| Mã TC | Spec › bước | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| TC-PARTY-01-1 | lan_lobby › A tạo phòng thấy mã lớn; B thấy thẻ phòng (host 1/3) bấm vào; C nhập mã bằng bàn phím số (sai rồi xoá) | Pass | 3 cửa sổ, mã 4 số | video `lobby/Bơ|Sữa|Kem`, ảnh `lobby/shots/` |
| TC-PARTY-02-1 | lan_lobby › cả 3 thấy nhau, ✅ sẵn sàng, chỉ host bắt đầu khi đủ → 3 máy vào màn; bạn thứ 4 nhập mã bị 🚫 "Đã bắt đầu"; phòng đã bắt đầu biến khỏi danh sách | Pass | máy thứ 4 mở sẵn trước khi bắt đầu (xem mục 1) | video `lobby/Khách`, `lobby/shots/8-refused` |
| TC-PARTY-03-1 | lan_lobby (Kem đóng app → 📡 ở A và B, mở lại → nút ↩ Về đội, ✅ lại); lan_party (Sữa rớt mạng giữa ván: 📡, nối lại, khớp host < 60 px); zz_vlan_dup (rời sảnh → 📡; chỗ được trả sau 151 s; nút Về đội biến mất) | Pass | hạn giữ chỗ đo được 151 s (đúng 150 s) | video `dup/Bơ`, `dup/shots/4-5-6`, `party/shots/12-13` |
| TC-PARTY-03-2 | zz_vlan_dup › máy thứ hai của Sữa (cùng ngữ cảnh, cùng chỗ đã lưu) bấm ↩ Về đội | Pass | máy mới thắng; máy cũ hiện "Đã vào từ máy khác" (icon 2 điện thoại); phòng vẫn đúng 2 người | video `dup/Sữa` (2 file), `dup/shots/2-3` |
| TC-PARTY-04-1 | lan_party › 3 bé vào cùng màn rừng, đi 3 hướng, Kem (J) đánh → host thấy chỗ 2 vào trạng thái đánh; cả đội ra cổng → 3 máy thắng | Pass | bé ra cổng thiếu 1 người thì chưa qua màn (đúng) | video `party/Bơ|Sữa|Kem`, `party/shots/14-victory` |
| TC-PARTY-05-2 | lan_party › Sữa ngã 💤, camera sang bạn, Kem giữ E ~2 s → dậy ở cả 3 máy | Pass | vòng cứu hiện; dậy đồng bộ | `party/shots/6-7-8` |
| TC-PARTY-06-1 | lan_party › Kem (F) cho Sữa uống bình, Bơ (nút 🤝 cảm ứng) cho Kem; bình bị trừ ở máy người cho; nút hồi chiêu | Pass | chỉ phần bước 1–2; bước 3 (bạn đầy máu/xa/ngã) đã có vitest | `party/shots/9-10-11`, khung "Bạn cho bạn uống bình!" |
| TC-PARTY-07-1 | lan_party › hạ 1 quái → mỗi máy nhận EXP/vàng của riêng mình đúng một lần (kiểm 2 lần cách 1,5 s) | Pass | chỉ phần EXP/đồ riêng; ghi công 14 ô + taunt chưa kiểm bằng 2 máy | log spec |
| TC-PARTY-11-2 | lan_host_transfer › host mất mạng hẳn → 📡 → quá ân hạn Sữa thành host, World tiếp tục; Kem theo host mới; host cũ nối lại bằng token → làm client, khớp host mới | Pass | lần 1 rớt ở toast 🤝 vì tải 30+; chạy lại lúc tải thấp Pass | video `host_transfer/Bơ|Sữa|Kem` |
| TC-PARTY-12-1 | lan_party › host và 2 client thấy nhau cùng chỗ (< 40 px) sau di chuyển; số liệu mạng mục 1 | Pass | nội suy ~100 ms | khung `party_Kem` tile |

Khung ảnh mốc đã xem: `frames/party_Bơ_0d8e62_tile.png` (sảnh → 3 bé vào màn → Chờ cả đội ở cổng), `frames/party_Kem_db1fe9_tile.png` (2 cửa sổ cùng mốc: 3 anh hùng, toast uống bình), `frames/dup_Sữa_c0e13d_tile.png` (sảnh 3401 → "Đã vào từ máy khác"). Mọi tệp trong `/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/lan` (không commit); ffmpeg: bản Jarvis `/opt/homebrew/bin/ffmpeg`.

## 3. Ca không giả lập được / không có
- TC-MOBILE-07-2 (cài app trên máy thật): chỉ máy thật.
- TC-PARTY-11-1 (giới hạn tốc độ, cỡ tin, MIME): không cần 2 máy, giữ vitest `lan-server.test.ts`.
- TC-PARTY-05-1 (tự dậy sau 12 s, nhả E sớm), TC-PARTY-08-1 (chìa chung, trạm an toàn, đạn không bắn bạn): giả lập được bằng 3 cửa sổ nhưng chưa có spec; chuyển Helen/Dev viết spec (khung dùng lại `lan_party`).
- RACE, LOOT, M4X, M4CASTLE: rà `TC-*.md` không có TC Blocked cần 2 máy; các ca Thủ công còn lại là xem mắt 1 máy (không thuộc V-LAN).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo: 10 TC PARTY chạy bằng 2–4 cửa sổ Chrome + video | June (QT-4) |
