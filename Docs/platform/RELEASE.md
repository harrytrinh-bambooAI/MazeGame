# Phát hành "Mê Cung Ánh Sáng" (E17)

Game là bản web tĩnh (HTML + JS + ảnh), chơi offline nhờ service worker. Không có máy chủ riêng, không tài khoản đám mây.

## 1. Checklist trước mỗi lần phát hành

1. `package.json` → tăng `version` (hiện ở Cài đặt và trong nhật ký lỗi).
2. `npm run check` (typecheck + boundaries + toàn bộ vitest) xanh.
3. `npm run e2e` (Playwright) và `npm run e2e:offline` xanh.
4. `npm run release:check` xanh: typecheck, boundaries, vitest nhẹ, build, rồi soi `dist/` (có `sw.js`, manifest, icon, `_headers`; **không** có URL ngoài như googleapis/gstatic/CDN/analytics; in dung lượng).
5. Qua cổng chơi thử: xem `Docs/engineering/PLAYTEST.md` (phiếu chơi thử với bé thật; cần người thật, chưa thay thế được bằng bot).
6. Thử trên bản đã triển khai: mở bằng HTTPS, tải xong báo "chơi được cả khi không có mạng", tắt mạng, tải lại vẫn chơi được.

## 2. Yêu cầu HTTPS

Service worker, cài app (PWA) và `crypto.randomUUID` chỉ có ở ngữ cảnh an toàn: **HTTPS** hoặc `localhost`. Mở bằng `http://<IP máy>` vẫn chơi được (game có dự phòng) nhưng **không** cài được và **không** offline. GitHub Pages, Netlify, Cloudflare Pages đều có HTTPS sẵn.

## 3. Triển khai (làm tay, chưa làm sẵn)

- **GitHub Pages**: đẩy repo lên GitHub, vào Settings › Pages › Source = "GitHub Actions". Workflow `.github/workflows/pages.yml` tự build và đăng khi push lên `main`. Lưu ý: GitHub Pages **không đọc** `_headers` (cache do GitHub tự đặt, thường 10 phút); service worker dùng "mạng trước" cho trang nên bản mới vẫn tới được.
- **Netlify / Cloudflare Pages**: build `npm run build` (hoặc `npx vite build`), thư mục xuất `dist`. File `public/_headers` (vào `dist/_headers`) đặt: `/build/*` cache vĩnh viễn (tên có mã băm), `index.html`, `sw.js`, `config/*`, `manifest.webmanifest` không cache, đúng kiểu nội dung cho `.webmanifest` và `sw.js`.
- App dùng đường dẫn tương đối (`base: './'`) nên đặt ở thư mục con (`https://tên.github.io/MazeGame/`) vẫn chạy.

## 4. Cài lên điện thoại / máy tính bảng

Game là web app (PWA): cài từ trình duyệt, mở như app (toàn màn hình, ngang, chơi offline). Cần HTTPS (mục 2).

- **Android (Chrome / Edge / Samsung Internet)**: mở link → khi trình duyệt cho phép cài, game hiện nút **"Cài app"** (biểu tượng mũi tên xuống) ở màn mở đầu, màn đăng ký/chọn người chơi và menu Tạm dừng → bấm → "Cài đặt". Nếu chưa thấy nút (trình duyệt chưa đủ điều kiện, hoặc đã từ chối): menu ⋮ › "Cài đặt ứng dụng" / "Thêm vào màn hình chính".
- **iPhone / iPad (Safari, cả Chrome trên iOS)**: lần đầu mở ở màn tiêu đề, game hiện tấm hướng dẫn một lần: nút **Chia sẻ** › **"Thêm vào Màn hình chính"**. Bấm "Đã hiểu" để tắt; xem lại bằng nút "Cài app" (màn tiêu đề / Tạm dừng).
- Đã cài (mở từ biểu tượng): không còn nút cài/tấm hướng dẫn; app mở toàn màn hình, ngang (manifest `display: fullscreen`, `orientation: landscape`).
- Chơi trên trình duyệt (chưa cài) ở máy cảm ứng: bấm **Bắt đầu** (splash / đăng ký / Chơi tiếp) → game xin toàn màn hình + khóa ngang nếu trình duyệt cho (Android Chrome được; iPhone Safari không hỗ trợ → vẫn chơi bình thường, có nhắc xoay ngang khi cầm dọc).
- Khi đang trong mê cung, màn hình được giữ sáng (Screen Wake Lock, nếu máy hỗ trợ); nhả khi tạm dừng, xong màn, về tiêu đề hoặc ẩn app. Chuyển app / kéo thanh thông báo / có cuộc gọi → game **tự tạm dừng**.
- Lần đầu mở cần mạng để tải sẵn ảnh; khi thấy "Đã tải xong — từ giờ chơi được cả khi không có mạng" là xong.
- Bảng giao diện (đăng ký, balo, cửa hàng, xưởng, trạm, cài đặt…) có bố cục riêng cho điện thoại ngang (cao ≤ 500px hoặc rộng ≤ 760px): một cột, nhóm đồ ở thanh trái, chi tiết món trượt từ phải; mọi nút ≥ 44px; tránh tai thỏ/thanh home. Kiểm bằng `tests/e2e/mobile_shell.spec.ts` (ảnh `test-results-touch/mobile-*.png`).

## 5. Cập nhật

Khi có bản mới, trình duyệt tải ngầm. App đã cài có thể chạy ngầm nhiều ngày, nên mỗi lần quay lại app (tối đa 30 phút/lần) game hỏi máy chủ có bản mới không. Khi xong, game hiện thông báo "Có bản mới — tải lại khi xong màn (tiến trình đã được lưu)" kèm nút **Tải lại**. Game **không** tự tải lại giữa màn, và nếu bé đang trong mê cung thì thông báo đợi tới lúc tạm dừng / mở balo / xong màn mới hiện (không che nút điều khiển). Bé bấm tải lại (hoặc đóng/mở lại app). Tiến trình đã được lưu tự động nên tải lại không mất. Cache bản cũ tự bị xóa. Hoạt động giống nhau ở tab trình duyệt và app đã cài (standalone). Số phiên bản hiện ở Cài đặt, menu Tạm dừng và màn chọn người chơi.

## 6. Sao lưu / khôi phục

Tiến trình lưu trong IndexedDB của trình duyệt trên từng máy. **Xóa dữ liệu trình duyệt hoặc gỡ app là mất save.** Để sao lưu/chuyển máy: Cài đặt › Cấu hình dữ liệu có xuất / nhập file save (xem `Docs/engineering/CONFIG.md`). Nên xuất file định kỳ và trước khi đổi máy.

## 7. Nhật ký lỗi và quyền riêng tư

- **Không có gì được gửi đi đâu**: không analytics, không CDN, không font ngoài, không theo dõi. `release:check` chặn các URL ngoài đó trong bản build.
- Lỗi chưa bắt được ghi vào **nhật ký cục bộ** (50 mục cuối, trong localStorage của máy): thời gian, thông báo, stack rút gọn, phiên bản, màn hình, id nhân vật (không có tên). Xem ở Cài đặt › "Nhật ký lỗi" với nút Sao chép / Tải về .json / Xóa. Phụ huynh tự quyết định có gửi file cho nhóm hay không.
- "Thống kê chơi thử" ở Cài đặt cũng chỉ nằm trên máy.
- Khi có lỗi nặng, bé thấy thông báo thân thiện kèm nút "Tải lại".

## 8. Giới hạn đã biết

- Dung lượng bản build khoảng 53 MB (phần lõi ~3 MB, còn lại là atlas ảnh, tải dần theo độ phân giải máy). Lần đầu cần mạng đủ tốt.
- Save gắn với trình duyệt + địa chỉ (origin): đổi tên miền thì như máy mới (dùng xuất/nhập file).
- Safari có thể dọn dữ liệu site nếu không dùng lâu (kể cả IndexedDB) trừ khi đã thêm vào Màn hình chính; hãy sao lưu.
- Chưa có đồng bộ đám mây; chưa có cổng thanh toán; chơi thử bởi người thật (`Docs/engineering/PLAYTEST.md`) vẫn là điều kiện trước khi mở rộng người dùng.
- Chế độ riêng tư của trình duyệt có thể chặn lưu: game vẫn chạy nhưng không giữ tiến trình (có thông báo).

## 9. Nút DEBUG (chỉ bản dev)

- Chip nhỏ "DEBUG" ở giữa mép dưới màn (thu gọn mặc định; mở ra có **Qua màn**, **Quest tiếp theo**, **Hồi đầy HP**) dùng khi dev/QA. Mã ở `src/ui/debug.tsx` + `src/app/debugActions.ts`, chỉ dựng khi `import.meta.env.DEV` (không phải `?dev` hay "chế độ kiểm thử") nên Vite loại hẳn khỏi bản build.
- Cách kiểm: `npm run release:check` soi `dist/*.js|html|map` — fail nếu thấy chuỗi `DEBUG_MARKER` (`MCA_DEBUG_BUILD_ONLY_…`), `debug-chip` hoặc `debug-next-quest`. Đã thử chèn chuỗi vào dist để chắc check bắt được.
- Test: `src/app/debugActions.test.ts` (vitest), `tests/e2e/debug.spec.ts` (Playwright, chạy trên dev server).
- Phiên bản: `npm run release` tự tăng patch (0.1.x) rồi chạy release:check; `release:minor` tăng số giữa. Hiện ở splash (góc phải dưới) và Cài đặt.
