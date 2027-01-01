Phiên bản: v1.00 · 2027-01-01

# K-251231-897 · Hồi quy nút Dừng mở thẳng màn bản đồ (0.9.8)

Người chạy: (Tester) Tiara, QT-3. Mã: `origin/rc/0.9.8` @ `003f0d44`. Đối chứng: `9b0693ff` (trước màn bản đồ). Chromium Playwright, 1 worker, `--timeout=240000`, máy tải 55–90.

## Kết luận: CHẶN đóng 0.9.8

**BUG-K897-01 · High · chạm nút Dừng bằng ngón tay thì bị đưa sang "Chơi cùng".**

- Bước: điện thoại ngang 667×375 (hoặc 844×390), đang trong map, chạm nút Dừng một lần.
- Mong đợi: màn Dừng mở và đứng lại.
- Thực tế: màn Dừng hiện rồi cùng cú chạm đó bấm luôn nút nằm dưới ngón tay (`pause-party`); vào màn chọn cách chơi chung, `screen = journeys`.
- Chuỗi sự kiện đo được: `pointerdown:touch-pause → pointerup:touch-pause → click:pause-party`.
- Đối chứng `9b0693ff`: 667 / 844 / 932, chạm và giữ 120 / 300 ms đều vẫn `paused` (9/9).
- Phạm vi: 13/13 điện thoại đỏ trong nhóm MATRIX của `mobile_shell` (gồm cả 932×430 có vùng an toàn), `kid_tutorial` 667 (3 ca), `touch` 844 (1 ca). Bảng iPad và Z Fold đạt. 932×430 không vùng an toàn: cú chạm rơi vào khoảng trống của hàng nút nên không sao. Tuỳ khổ màn, cú chạm rơi vào nút khác nhau (`kid_tutorial`: mất nút Học chơi / Đọc to).
- Nguyên nhân (đọc mã, chưa thử bản sửa): `TouchControls.ts:209` gọi `onPause` ngay ở `pointerdown`; hàng nút mới nằm trên cùng, trùng chỗ nút Dừng, nên `click` đến sau rơi vào nó. Bảng cũ nằm giữa màn nên không trùng.
- Gợi ý: mở Dừng ở `click` / `pointerup`, hoặc hàng nút bỏ qua cú bấm của chính lần chạm mở màn.
- `map_pause_098` không bắt được vì mở bằng Esc.

![chạm Dừng: đang chơi, màn Dừng, sau cú chạm](k897/bug-tap.png)

**BUG-K897-02 · Low · bản 3D (`?r3d`): màn Dừng có hai cột trống, không bản đồ, không tên map.** Mọi nút vẫn bấm được. Đọc mã: dữ liệu bản đồ chỉ do `HudScene` (bản 2D) cấp. Ảnh `k897/3d-667.png`. Có chặn hay không do PO quyết; tôi đề xuất không chặn vì 3D là bản thử.

## 10 mục (đạt / tổng, sau khi chạy lại)

| # | Bộ | Đạt / tổng | Do màn mới (lỗi) | Test viết theo màn cũ | Có sẵn (đỏ cả 9b0693ff) |
|---|---|---|---|---|---|
| 1 | rel041 | 8 / 14 | 0 | 0 | 6: P2 balo đếm 12 ô, spec đòi 10 (đối chứng 2 ca Hộ vệ; 4 ca kia cùng thông báo, suy ra) |
| 2 | wave1b | 8 / 12 | 0 | 0 | 4: `firefly-card`, `memory-btn` không hiện. 2 ca "giảm chuyển động" đỏ lượt đầu, chạy lại đạt (tải) |
| 3 | ur_k245_iphone | 24 / 28 | 0 | 2: UR-17 | 2: UR-27 đăng ký (`.register > span` không còn) |
| 4 | dialog_end | 4 / 6 | 0 | 0 | 2: chơi chung, không thấy `victory-village` |
| 5 | mobile_shell | 17 / 30 | 13: MATRIX điện thoại (BUG-01) | 0 | 0 |
| 6 | pause_home | 2 / 2 | | | |
| 7 | maze_finish | 4 / 4 | | | |
| 8 | ui_gaps (bỏ UI-12) | 1 / 4 | 0 | 1: UI-08 | 2: UI-07 đếm 28 thẻ, đòi 29 |
| 9 | core | 7 / 8 | 0 | 0 | 1: E9 trùm Gấu Rêu. E5 lưu giữa màn đỏ lượt đầu, chạy lại đạt (tải) |
| 10 | spec khác có Dừng / Esc | 59 / 83 | 4 | 9 | 11 |
| | **Tổng** | **134 / 191** | **17** | **12** | **28** |

### Mục 10: phạm vi (tìm bằng `git grep`)

Chỉ chạy ca có bấm / mở Dừng hoặc Esc, không chạy cả tệp (trừ `audio_settings`, `dialog_x2`, `reload_button`): accounts, app_update (UPD-02), audio_settings, auto_equip, b287_toast_stack, back_btn_cover_093 (`tam-dung`), cheat, close_x_all (`tam-dung`, `goc-phu-huynh`), dialog_x2, errorlog, gamepad, hud_goals, journey_start (ván tự do), kid_tutorial, lan_lobby (bàn phím), lane_hint (AC-092-6-4), party19, power_chip_matrix (solo), reload_button, responsive_parity, skill_swap_button, touch (iPad, 844), ui_review_top10 (#3 #9), vision_visual, visual_regress, voice_nudge, voice_offline, web_parity.

Không chạy: `touch` 667 và UI-12 (Will, K-866); map_full_098, map_pause_098; ca của K888 / K889; `icon_apply`, `b280_web_pad` (chỉ đo nút HUD, không bấm Dừng).

Đỏ có sẵn ở mục 10: dialog_x2 ×4 (Cảnh kết treo 4′; thẻ chơi chung nút < 44 px), errorlog (`errorlog-open` không thấy), party19 (3 phần tử `team-card`), vision_visual ×2 (đối chứng RES 1), voice_offline, responsive_parity web1366 (nút lệch tỉ lệ; phải chạy kèm phone932 mới có mốc so), touch 844 đăng ký.

Các ca đỏ có sẵn chỉ đối chứng trên `9b0693ff`, **chưa** đối chứng trên tag `v0.9.6`.

### Test viết theo màn cũ: chỗ cần sửa (chưa sửa)

| Spec | Chỗ sửa |
|---|---|
| `ur_k245_iphone` UR-17 (dòng 132–136) | chữ nút nay là "Đổi người" (tên đọc vẫn "Đổi người chơi"); `.pause-extra` không còn, đo `[data-testid=pause-bar] button` |
| `journey_start` dòng 122 | `resume` nay là "▶ Tiếp tục": dùng `toContainText` |
| `close_x_all` `tam-dung` (4 ca) | màn Dừng không có ✕ (AC-098M-9A-1): bỏ khỏi danh sách |
| `ui_gaps` UI-08 | `OVERLAY` thiếu `.mf`. Thêm `.mf` thì treo ở bước focus nút cuối (nút trang của cột bị vẽ lại) nên phần sau UI-08 chưa chạy |
| `visual_regress` UI-09 | chụp lại `pause-667x375`, `pause-932x430`; ca dừng ở ảnh này nên các ảnh sau (trợ giúp, cài đặt) chưa được so |

## Bảng nút × nơi

Đo bằng probe tạm ở 667×375 và 932×430, **mở bằng Esc / bấm chuột** (vì vậy không thấy BUG-01). "✓" = hiện, ≥ 44 px, không bị che, bấm thử có tác dụng; "hiện" = có nhưng không bấm thử ở nơi đó. Bảng cũ lấy từ cùng probe trên `9b0693ff`.

| Nút / công tắc | Cũ | Map (cốt truyện, tự do) | Làng | Trùm | Đua | Chơi chung (chủ, khách) | 3D |
|---|---|---|---|---|---|---|---|
| Tiếp tục / Chơi tiếp | có | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| ✕ góc bảng | có | bỏ (9A-1) | bỏ | bỏ | bỏ | bỏ | bỏ |
| Chơi cùng | có | ✓ | ✓ | mờ | ẩn | ẩn | hiện |
| Cài đặt | có | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Đổi người | có | hiện | hiện | ✓ | hiện | ✓ (chủ) | hiện |
| Học chơi | có | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (về chơi) |
| Đọc to (công tắc) | có | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Tải lại (hỏi, Ở lại) | có | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Về làng | có | ✓ | ẩn | hiện | ✓ | ✓ (khách) | ✓ |
| Đổi chiêu | có | mờ | ✓ | mờ | chưa đo | chưa đo | chưa đo |
| Cài app | có | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Bố mẹ | có | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

"Chưa đo" Đổi chiêu: nhân vật thử ở đua / chơi chung / 3D chưa có dạng chiêu nên nút không hiện ở cả bản cũ lẫn mới (3D: không đo bản cũ). 3D không có bảng đối chứng cũ.

Bàn phím: Tab đi vòng đủ 9 nút đang bật, quay về "Tiếp tục". Tay cầm: ca `gamepad` Options đạt.

Chữ của bảng cũ:

| Chữ cũ | Màn mới |
|---|---|
| "Tạm dừng · tên · map" | bỏ theo 9A-5; tên map ở cột phải |
| "Nghỉ một chút nhé!" | bỏ; **AC không nhắc riêng câu này**, PO xác nhận |
| "Đồng hồ… đã dừng." / "…đã được lưu." | bỏ theo 9A-6 |
| Hàng nhắc phím | bỏ theo 9A-4 |
| "Phiên bản X" | "vX" góc cột phải |
| "về làng để đổi" | còn khi nút có chữ (rộng ≥ 800); 667 chỉ mờ + tên đọc |

![cũ và mới](k897/cu-va-moi.png)

## Chưa kiểm
- Máy thật (iOS / Android): BUG-01 đo trên Chromium giả lập cảm ứng.
- Chạm nút Dừng trong chơi chung, làng, trùm, 3D (cùng một nút nên suy ra cũng bị; chưa đo).
- Nhắc nghỉ (`pause-rest-village`) chỉ qua ca `wave1b` "nhắc nghỉ" (đạt), không có trong bảng nút.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Lượt đầu | (Tester) Tiara |
