Phiên bản: v1.00 · 2026-12-26

# P7 · Chơi chung (LAN) trên bản deploy Vercel

Người chạy: June (QT-4) · thẻ K-251226-03 · nhánh fix/0.4.1 · Playwright headless 667×375 · bản deploy hiện "Phiên bản 0.4.0".
Ảnh: `Docs/qa/p7-lan-deploy/`.

## Kết luận
Bản deploy https://me-cung-anh-sang.vercel.app chỉ là trang tĩnh, không có máy chủ chuyển tiếp WebSocket. App nối `wss://me-cung-anh-sang.vercel.app/lan` và nhận 404 (đã kiểm `curl` = 404), nên bé không bao giờ tới được nút "Tạo phòng" hay "Nhập mã". Cùng bản build đó chạy với `tools/lan-server.mjs` thì chơi chung 3 máy hoạt động tốt. Lỗi nằm ở cách triển khai, không phải ở code trò chơi.

## Bảng 4 ca
| # | Ca | Kết quả | Bằng chứng | Ghi chú |
|---|----|---------|-----------|---------|
| 1 | Deploy: đăng ký → mở 👥 → tạo phòng | **Fail** (tái hiện lỗi Harry báo) | `c1-lobby-t1s/t3s/t8s/t20s.png`, `c1-after-create.png` | Sảnh chỉ hiện 📡✖ và nút 🔄; không có nút Tạo phòng (`lobby-create` không tồn tại). 20 s vẫn vậy. |
| 2 | Deploy: vào phòng bằng mã 4 số từ tab 2 | **Fail** (không thực hiện được) | `c2-tab2-no-keypad.png` | `lobby-enter-code` và `keypad` = 0 phần tử, kể cả sau khi bấm 🔄. 7 lần thử nối, 14 lỗi 404 trong ~9 s. |
| 3 | Máy chủ LAN tại nhà (`lan-server --port 4275 --dist <build tạm>`), 3 tab | **Pass** | `c3-host-room.png`, `c3-host-3members.png`, `c3-guest-B.png`, `c3-host-ingame.png`, `c3-guestB-ingame.png`, `c3-guestC-ingame.png` | Chủ phòng tạo mã 6337; 2 tab nhập mã bằng bàn phím số, cả hai sẵn sàng (ping 33 ms ✓), 3 thành viên, bấm 🚀 → cả 3 vào màn chơi (`touch-controls` có, sảnh đã đóng). WebSocket `ws://127.0.0.1:4275/lan`, không lỗi console. |
| 4 | Thông báo cho bé khi không có máy chủ | **Fail** (chỉ icon mơ hồ) | `c1-lobby-t20s.png` | Chỉ có 📡✖ + 🔄. Không có chữ/icon giải thích "cần máy chủ / không có mạng chung", không có thông báo lỗi (`lobby-error` không hiện), tự thử nối lại mãi không dừng. Bé (và phụ huynh) tưởng đang chờ hoặc hỏng. |

## Nguyên nhân (trích tệp:dòng)
- URL relay lấy cùng nguồn với trang: `src/net/session.ts:58-61` (`defaultLanUrl` → `wss://<host>/lan`, hoặc `?lan=host:port` ghi đè); `src/net/protocol.ts:13` `LAN_PATH = '/lan'`.
- Relay chỉ có trong `tools/lan-server.mjs` (WebSocket `/lan` + phục vụ `dist/`, cổng mặc định 4174, dòng 1-5 và `DEFAULTS`). Vercel static không chạy được WebSocket server → 404. Repo không có `vercel.json` hay cấu hình relay.
- Nút Tạo phòng / Nhập mã chỉ hiện ở pha `browsing` (sau khi nối được): `src/ui/lobby.tsx:395-405`; pha `connecting/idle` chỉ vẽ `📡 ✖` + `lobby-retry`: `src/ui/lobby.tsx:383-392`.
- Thông báo lỗi chỉ qua `ERR_TEXT` cho lỗi phòng (`lobby.tsx:27`, `:368`), không có mã lỗi "không tới được máy chủ".
- Nối lại vô hạn khi chưa từng mở: `src/net/connection.ts` (`reconnecting`, dòng ~277).

## Đề xuất
1. **Hướng dẫn Harry (không sửa code)**: chơi chung cần chạy `npm run lan` trên một máy trong nhà, các máy mở `http://<IP>:4174`; hoặc đặt relay trên máy chủ có WebSocket (Fly.io/Render/VPS) rồi build với URL relay khác (cần PO/Tech Lead chốt: thêm biến `VITE_LAN_URL` hoặc ghi cứng).
2. **Bản deploy**: nếu muốn chơi chung từ Vercel, phải có relay ngoài và `defaultLanUrl` trỏ tới đó (hiện chưa có tùy chọn). Tạm thời có thể mở `https://…vercel.app/?lan=<host:port>` nhưng trang https chỉ nối được `wss://` (cần TLS cho relay).
3. **UX cho bé (Dev FE/Designer)**: sau ~3 lần nối hỏng liên tiếp, hiện icon rõ nghĩa (ví dụ 📶✖ + 🏠💻 "cần máy chủ chung"), dừng quay vô hạn, giữ nút 🔄; trên bản deploy có thể ẩn/khoá nút 👥 kèm lời giải thích cho phụ huynh. Tạo bug + US/TC kèm: "sảnh không nối được relay thì có thông báo dễ hiểu, không quay mãi".
4. Thêm TC e2e "relay không tồn tại" (hiện `lan_lobby` chỉ test relay có sẵn).

## Phương pháp và giới hạn
- Vào sảnh qua nút 👥 "Chơi cùng" ở màn Đổi người chơi (`screens.tsx:596`, testid `open-lobby`) vì bản deploy 0.4.0 không có `window.__mca` để mở thẳng màn Hành trình; nút 👥 ở Hành trình (`screens.tsx:320`) mở cùng thành phần `LobbyHost` (`screens.tsx:279`) nên kết quả như nhau (suy ra từ mã, chưa bấm trực tiếp).
- Ca 3 dùng build tạm từ mã nhánh fix/0.4.1 (`/Users/harry/.claude/jobs/51cfd598/tmp/dist-june`), không đụng `dist/`; máy chủ 4275 đã dừng. Chỉ chạy tab cục bộ; không thử trên điện thoại thật.
- Script: `/Users/harry/.claude/jobs/51cfd598/tmp/june/` (case1-3.mjs, ngoài repo).

## Lịch sử
- v1.00 · 2026-12-26 · tạo báo cáo 4 ca · June (QT-4)
