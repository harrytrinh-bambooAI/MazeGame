# Chuyển hướng: Web app chơi trên điện thoại (M-Mobile)

Ngày: 2026-11-05. Mục tiêu: game mở như một app (cài từ trình duyệt lên màn hình chính, mở toàn màn hình, ngang),
chơi trọn vẹn **chỉ bằng chạm** trên điện thoại, với lớp nút điều khiển phủ trên màn chơi. Máy tính (bàn phím) và tablet
vẫn giữ nguyên chất lượng.

## Hiện trạng (đo 2026-11-05, Playwright 844×390)
Đã có: PWA (manifest, service worker, offline, báo bản mới), cần ảo nổi + J/K/L/Space/E/Balo/Máu/Dừng (DOM, đa chạm),
nhắc xoay ngang, chặn zoom/menu giữ lâu, khung nhìn khi bàn phím ảo hiện, nút ≥ 44px ở các bảng.
Thiếu / chưa chỉn chu trên điện thoại:
1. Canvas cố định 16:9 (1280×720 FIT) → điện thoại 19,5–20:9 bị viền đen hai bên, phí ~15% màn hình.
2. HUD vẽ trong canvas bị thu còn ~0,54× → chữ ~7–8px, khung mục tiêu/bản đồ nhỏ khó đọc.
3. Thao tác chỉ có bàn phím: **G (gợi ý)**; bản đồ nhỏ không phóng to được.
4. Bảng DOM ở chiều cao ~390px: balo bị cắt cột/tab, đăng ký cắt thẻ nghề, nút có lúc ra ngoài khung.
5. Chưa có: nút "Cài app" (Android) / hướng dẫn "Thêm vào MH chính" (iOS), khóa ngang + toàn màn hình khi chơi trên trình
   duyệt, giữ màn hình sáng khi chơi, tự tạm dừng khi chuyển app.
6. Lớp nút: kích thước cố định px, chưa chỉnh được cỡ/độ mờ/tay trái, chưa có rung nhẹ (haptics) đồng bộ.

## Quyết định (đề xuất được chấp nhận theo quy ước dự án)
- **D1 Thiết bị đích**: điện thoại ngang 640×360 → 956×440 (tỉ lệ tới 21:9), tablet/iPad (4:3 → 1376×1032), Galaxy Z Fold
  (mở ~1104×882, màn ngoài ~904×360), máy tính. Dọc: nhắc xoay ngang. **Máy ngang nhưng cửa sổ dọc** (iPad Split View /
  Stage Manager): rộng ≥ 600px → chơi được (khung 16:9 có viền trên/dưới, hàng nút trên + cụm nút nằm trong viền); hẹp hơn
  → tấm "Mở rộng cửa sổ nhé!" (không bảo xoay máy) — `windowAdvice()` trong `src/app/touch.ts`.
  Chiều rộng logic tối đa nâng 1600 → **1680** (21:9 lấp đầy); rộng hơn (màn ngoài Fold ~2,5:1) → viền đen mỏng hai bên.
  **Vùng an toàn** (tai thỏ/Dynamic Island/lỗ camera/thanh home/thanh điều hướng): một nguồn `src/app/safeArea.ts`
  (biến CSS `--sa-t/r/b/l` = env(), ghi đè thử `?sa=t,r,b,l` hoặc `window.__mcaSafeArea(t,r,b,l|null)`); lớp nút cảm ứng,
  HUD canvas (dời khung trạng thái/mục tiêu/đồng hồ/bản đồ nhỏ/bản đồ lớn/thanh boss/dòng nhắc), bảng DOM và thông báo
  đều đọc nó; đổi khi xoay 180° (tai thỏ đổi bên), vào/ra toàn màn hình.
- **D2 Lấp đầy màn hình**: chiều cao logic giữ 720; chiều rộng logic = clamp(720 × tỉ lệ màn, 1280, 1680) (16:9 → 21:9; trước 2026-11-05 là 1600).
  Không viền đen trên điện thoại. HUD neo theo mép phải động; đổi khi xoay/đổi cỡ. Không zoom gần hơn (giữ tầm nhìn ngày/đêm
  đúng luật: đêm ≥ 4,5 ô phải nằm gọn khung dọc).
- **D3 HUD gọn cho màn nhỏ** (chiều cao CSS < 500px): phóng HUD ×~1,4 cho chữ ≥ 11px CSS; khung mục tiêu thu 1 dòng,
  chạm để mở; bản đồ nhỏ chạm để phóng to (tạm dừng khi mở).
- **D4 Lớp nút v2**: cần ảo nổi trong nửa trái (có vòng nghỉ mờ chỉ chỗ); cụm phải: J lớn + K/L/Space xếp cung quanh J,
  E hiện nổi bật khi có thứ tương tác; hàng trên giữa/phải: Dừng, Balo, Gợi ý, (Bản đồ). Kích thước theo chiều cao màn
  (tối thiểu 52px). Cài đặt: cỡ nút (Nhỏ/Vừa/Lớn), độ mờ, đổi bên (tay trái). Rung nhẹ khi bấm nếu máy hỗ trợ và bật rung.
  Nút không che khung HUD (kiểm bằng test chồng lấn).
- **D5 Mọi thao tác bàn phím có đường chạm** (trừ công cụ dev/cheat): test đối chiếu danh sách `Action` + phím tắt HUD.
- **D6 Bảng DOM thích ứng ≤ 430px cao**: đăng ký, balo/cửa hàng/xưởng (1 cột + tab), cài đặt, hội thoại, trạm NPC, tạm dừng,
  splash. Nút ≥ 44px, không cuộn ngang, tôn trọng safe-area (tai thỏ/thanh home).
- **D7 Vỏ web app**: phát hiện chế độ standalone; Android: nút "Cài app" (beforeinstallprompt); iOS Safari: tấm hướng dẫn
  Chia sẻ › Thêm vào MH chính (hiện một lần, tắt được); trên trình duyệt: bấm Bắt đầu → xin toàn màn hình + khóa ngang
  (nếu được); Screen Wake Lock khi đang chơi; tự tạm dừng khi ẩn app / mất focus; mở khóa âm thanh iOS.
- **D8 Cập nhật bản mới**: giữ luồng hiện có (không tự tải lại giữa màn); kiểm lại trong chế độ standalone; hiện số phiên bản.
- **D9 Hiệu năng điện thoại**: giới hạn điểm ảnh canvas (dpr 3 → RES 2 nhưng trần tổng điểm ảnh), không tụt dưới 60 fps
  mục tiêu / 30 fps sàn trên máy tầm trung.
- **D10 Kiểm thử**: Playwright hồ sơ iPhone SE / iPhone 14 / Pixel 7 (ngang) + iPad; ảnh chụp mọi màn ở
  `test-results-touch/`; kiểm kích thước nút, chồng lấn nút–HUD, không cuộn ngang, chơi trọn vòng chỉ bằng chạm.
  **Ma trận thiết bị + vùng an toàn** (`tests/e2e/mobile_shell.spec.ts`, `-g MATRIX`; ảnh `test-results-touch/<họ>-<w>x<h>-*.png`,
  vùng an toàn tô sọc đỏ). Mỗi cỡ: canvas lấp đầy hoặc viền đều; khung HUD + nút cảm ứng + chữ/nút DOM (đăng ký, tạm dừng,
  cài đặt, balo, trạm NPC, hội thoại, thông báo) không vào vùng an toàn; không chồng lấn; chữ HUD ≥ ~11px; nút ≥ 52px.

  | Họ | Máy | CSS ngang | Vùng an toàn t,r,b,l | Canvas |
  |---|---|---|---|---|
  | iPhone | 12/13 mini | 812×375 | 0,50,21,50 | lấp đầy (+ phòng boss) |
  | iPhone | 12/13/14 | 844×390 | 0,47,21,47 | lấp đầy |
  | iPhone | 14 Pro/15/16 | 852×393 | 0,59,21,59 | lấp đầy |
  | iPhone | 16 Pro | 874×402 | 0,62,21,62 | lấp đầy |
  | iPhone | 12–13 Pro Max/14 Plus | 926×428 | 0,47,21,47 | lấp đầy |
  | iPhone | 14 Pro Max/15 Plus/15 Pro Max/16 Plus | 932×430 | 0,59,21,59 | lấp đầy |
  | iPhone | 16 Pro Max | 956×440 | 0,62,21,62 | lấp đầy |
  | iPad | iPad 9 | 1024×768 | 0 | viền trên/dưới 96px |
  | iPad | mini 6 | 1133×744 | 0,0,20,0 | viền 53px |
  | iPad | Air / iPad 10 | 1180×820 | 0,0,20,0 | viền 78px |
  | iPad | Pro 11 | 1194×834 | 0,0,20,0 | viền 81px |
  | iPad | Pro 12.9 | 1366×1024 | 0,0,20,0 | viền 127px |
  | iPad | Pro 13 M4 | 1376×1032 | 0,0,20,0 | viền 129px |
  | iPad | dọc 820×1180 | — | 24,0,20,0 | nhắc xoay ngang |
  | iPad | Split View ½ (máy ngang) | 678×768 | 0,0,20,0 | chơi được, viền trên/dưới |
  | iPad | Split View ⅓ (máy ngang) | 507×768 | 0,0,20,0 | "Mở rộng cửa sổ nhé!" |
  | Android | máy rẻ | 640×360 | 0,48,0,28 | lấp đầy (+ phòng boss; khung HUD thu cho đủ hàng nút trên) |
  | Android | Galaxy S | 732×412 | 0,48,0,28 | lấp đầy |
  | Android | Galaxy S 2,22:1 | 800×360 | 0,48,0,28 | lấp đầy |
  | Android | Pixel 8 Pro | 892×412 | 0,48,0,28 | lấp đầy |
  | Android | Pixel 7 | 915×412 | 0,48,0,28 | lấp đầy |
  | Android | 20:9 / 21:9 | 960×432 | 0,48,0,28 | lấp đầy |
  | Android | Z Fold màn ngoài | 904×360 | 0,48,0,28 | viền trái/phải 32px (nằm dưới vùng an toàn) |
  | Android | Z Fold mở | 1104×882 | 0 | viền trên/dưới 130px |

  Thêm: xoay 180° (lỗ camera ↔ thanh điều hướng đổi bên, cùng cỡ cửa sổ) và Android vào/ra toàn màn hình (cửa sổ rộng ra,
  mất thanh điều hướng) → HUD + nút dời theo, quay về đúng vị trí cũ. Vùng an toàn trong test là số đo điển hình (ghi đè
  `?sa=`) — Chromium không giả lập env(); số thật phải kiểm trên máy (xem "Chỉ kiểm được trên máy thật" bên dưới).
  **Chỉ kiểm được trên máy thật**: giá trị env() thật của từng iPhone/Android (và độ trễ cập nhật sau khi xoay), Samsung
  Internet (toàn màn hình, thanh công cụ), hiệu năng GPU máy rẻ, đổi tư thế máy gập (mở/gập khi đang chơi, chế độ Flex),
  iPad có bàn phím/trackpad (chế độ "Tự động": trackpad báo pointer fine → nút cảm ứng ẩn tới lần chạm đầu tiên).

## Chia việc (tối đa 2 agent song song)
- **Luồng A — Trong game** (`src/game/**`, `src/app/touch.ts`, `src/app/settings.ts`, `src/ui/settings.tsx` phần
  "Nút cảm ứng", khối CSS `.touch-controls`/`.tj-*`/`.tb*` trong `styles.css`): D2, D3, D4, D5, D9.
- **Luồng B — Vỏ app + bảng DOM** (`src/ui/**` trừ `settings.tsx`, phần còn lại của `styles.css`, `src/main.ts`,
  `src/offline.ts`, `index.html`, `public/manifest.webmanifest`, `tools/sw.template.js`, `Docs/platform/RELEASE.md`): D6, D7, D8.
- Lead: kiểm tra tổng (tsc, boundaries, vitest, e2e đầy đủ + offline, release:check), cập nhật PROGRESS.

## Tiêu chí xong
- Trên 667×375 và 844×390: từ splash → tạo nhân vật → mê cung → đánh/kỹ năng/gợi ý/bản đồ → balo/trang bị → làng/NPC →
  hợp đồng → boss, **chỉ bằng chạm**, không viền đen, chữ HUD ≥ 11px CSS, không nút nào bị cắt/chồng.
- Cài được (Android: nút; iOS: hướng dẫn), mở standalone ngang, offline chạy, báo bản mới đúng.
- Bàn phím/máy tính không đổi hành vi; toàn bộ test cũ xanh.
