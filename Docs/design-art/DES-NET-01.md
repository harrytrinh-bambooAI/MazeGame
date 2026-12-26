# DES-NET-01 · Chơi cùng: chọn "Ở nhà" hay "Qua Internet" cho dễ hình dung
Phiên bản: v1.00 · 2026-12-26 · (Designer) Dom · thẻ K-251226-26 · nguồn: Harry 26/12 (DECISIONS UI-01: giữ cả LAN + Internet, xếp lại giao diện); PO-DECISIONS v1.34 (PD-474..477, PM-1..8); `Docs/platform/INTERNET-PLAY.md` §1.3, §1.6, §1.7; DES-BAG-01 v1.01 §3

Nguồn đã đọc (nhánh `fix/0.4.1`, HEAD `fea1ae5`, 26/12): `src/ui/lobby.tsx` (`Lobby`, `LobbyBody`, `ERR_TEXT`), `src/net/session.ts` (`relayEndpoints`, `probeLanPing`, `defaultLanUrl`), `src/ui/screens.tsx` (`journey-party` :325, `pause-party` :805), `src/ui/parentCorner.tsx` (`parent-internet`), `src/ui/styles.css` (`:root`), `src/ui/lobby.css`. Ảnh bản đang chạy: `Docs/design-art/ui-review-01/3x-*.png` (chụp 26/12, dev :5295 + relay cục bộ :5296).

## 1. Vấn đề của bản hiện tại (ảnh `ui-review-01/`)
| # | Thấy gì | Ảnh | Vì sao khó cho bé |
|---|---|---|---|
| N1 | Cách chơi chỉ là một ô emoji 22 px 🏠 / 🌐 trên thanh đầu; nút chuyển 🏠/🌐 nằm lẫn cạnh "Vào phòng" và chỉ hiện ở pha xem phòng | `30-*`, `32-*` | Bé không biết đang chơi kiểu nào, không biết có kiểu khác |
| N2 | Có cả 2 đường nhưng máy chủ ở nhà hỏng: sảnh chọn sẵn LAN rồi đứng ⏳; nút sang Internet không bao giờ hiện vì chưa tới pha xem phòng | `34-sanh-hai-duong-lan-hong-*` | Bé kẹt, tưởng game hỏng (đúng lỗi P7 của June) |
| N3 | Đường không dùng được thì **ẩn** (Internet tắt bởi phụ huynh, không có máy chủ LAN): bé không biết vì sao | `relayEndpoints` | Trái luật "mờ kèm icon lý do, không ẩn" (brief 26/12, AC-PARTY-17-1) |
| N4 | LAN không có phòng: "🏠 ?" giữa màn; Internet: "🌐🔑➜📱📱" | `30-*`, `32-*` | Ký hiệu đố, không nói bước tiếp |
| N5 | Mất mạng: toast chữ "📡 Không nối được" + 📶✖🏠 + 🔄; không có lối "đổi cách" | `39-*` | Chỉ có thử lại; bé ở xa thì mãi 🏠 |
| N6 | Icon Chơi cùng chưa thống nhất: Tạm dừng/Hành trình dùng glyph 3 bé, Thẻ kết thúc ván + hướng dẫn sảnh vẫn 👥 | `12-*`, `19b-*` | Một việc hai hình |

## 2. Luồng mới (mockup `des-net-01/net-667.png`, `net-932.png`, 8 khung đúng cỡ, dải đỏ nhạt = vùng an toàn `--sa-*` thử 47/47/21)
```
Tạm dừng [Chơi cùng] ─┐
Hành trình [chip 3 bé]├─► (A) Chọn cách chơi ──🏠──► (B) Sảnh Ở nhà ──┐
Màn người chơi [Chơi cùng]┘       │            └─🌐──► (C) Sảnh Qua Internet ─┼─► 3-2-1 → ván chung → Hành trình (thẻ Tiếp tục)
                                  │ chỉ 1 cách dùng được → vẫn hiện (A), cách kia mờ + lý do; tự focus cách dùng được
                                  └ lần sau: nhớ cách lần trước (focus), KHÔNG tự bỏ qua (A)
Lỗi trong (B)/(C): 📶✖ → [🔄 thử lại] [⇄ đổi cách] [◀🗺️ về mê cung nếu vào từ Tạm dừng]
```
1. **Điểm vào giữ nguyên** (PD-476, DES-BAG-01 §3.2): nút "Chơi cùng" trong Tạm dừng (mờ khi đánh boss), chip 3 bé ở Hành trình, nút "Chơi cùng" ở màn người chơi. Tất cả mở **(A)**, không mở thẳng sảnh. Mở từ Tạm dừng: 💾✓ 2 s trên thanh đầu của (A) (BUG-041-03 chuyển từ sảnh sang đây).
2. **(A) Chọn cách chơi** (khung 1): hai thẻ lớn chia đôi màn, mỗi thẻ là cả một nút (≥ 250×250 ở 667, ≥ 270×230 ở 932):
   - 🏠 **Ở nhà** · viền `--lime` · tranh: ngôi nhà nét neon có 3 chân dung Bơ/Sữa/Kem + sóng Wi‑Fi + máy tính 💻 góc (máy chạy `npm run lan`) · 4 ô mã rỗng · chữ phụ "cùng Wi‑Fi".
   - 🌐 **Qua Internet** · viền `--cyan` · tranh: quả địa cầu giữa hai ngôi nhà có chân dung, cung nối `--cyan` · 6 ô mã rỗng · chữ phụ "bạn ở xa".
   - Số ô mã trên thẻ là gợi ý thị giác "4 số / 6 số" (PM-2) để bé thấy trước sẽ nhập gì.
   - Đọc to một lần khi mở (PM-8): "Chơi ở nhà, hay với bạn ở xa?". Nút 🔊 trên thanh đầu đọc lại.
3. **(B) Sảnh Ở nhà** (khung 5) và **(C) Sảnh Qua Internet** (khung 6): sảnh có **chip chế độ to** trên thanh đầu (icon + chữ, nền màu chế độ 16 %, viền 3 px) + **dải màu 4 px** dưới thanh đầu (`--lime` Ở nhà, `--cyan` Internet) + nút **⇄ đổi cách** ngay cạnh chip (về (A), rời phòng nếu đang ở phòng: đang có bạn trong phòng thì cần giữ 1 s như nút huỷ đổi đồ).
   - Ở nhà: "Tạo phòng" / "Vào phòng" bên trái, lưới **phòng trong nhà** bên phải (chân dung chủ phòng + mã 4 số + chấm chỗ ●●○). Không có phòng: thay "🏠 ?" bằng tranh 💻➜📱📱 nhỏ + mũi tên chỉ nút Tạo phòng (nhấp nháy nhẹ, tắt khi giảm chuyển động).
   - Internet: **không có danh sách phòng** (PD-474 (1)); trong phòng: mã 6 số to + nút 🔊 "đọc mã cho bạn ở xa" (bé đọc qua điện thoại cho bạn) + 3 hàng thành viên (chân dung, bản đồ đang chọn, ✅/⏳, 👑 chủ phòng).
   - Luồng bản đồ, tự đếm 3-2-1, đổi đồ, Thẻ Đội: giữ như bản đang chạy (PD-476, PD-477).

## 3. Trạng thái khi một cách không dùng được (mờ kèm icon lý do, không ẩn)
| Tình huống | Phát hiện (đã có trong code) | Thẻ | Huy hiệu lý do (góc phải trên, Ø 52, viền `--gold`) | Chạm thẻ mờ | Focus |
|---|---|---|---|---|---|
| Không có máy chủ ở nhà (khung 2) | `probeLanPing` ≠ 204 và không có `?lan=` | 🏠 mờ (phủ `--bg` 50 %) | 💻 + ✖ `--orange` | rung nhẹ + đọc "Cần máy tính ở nhà bật máy chủ"; dòng nhỏ cho bố mẹ dưới thẻ: "Bố mẹ: bật máy chủ ở nhà (npm run lan)" | 🌐 |
| Phụ huynh tắt "Chơi qua Internet" (khung 3) | `settings.internetPlay = false` | 🌐 mờ | 🔒 + 👪 | đọc "Hỏi bố mẹ nhé"; **không** mở góc phụ huynh từ đây (giữ cổng phép tính ở Cài đặt) | 🏠 |
| Bản build không có máy chủ Internet | `VITE_RELAY_URL` trống | 🌐 mờ | 🌐 + ✖ | đọc "Chưa có đường Internet" | 🏠 |
| Mất mạng / cả hai hỏng (khung 4) | `navigator.onLine = false` hoặc 3 lần nối hỏng (INTERNET-PLAY §1.7) | cả hai mờ, lý do riêng từng thẻ | 📶 + ✖ cho Internet | — | nút **🔄 thử lại** (đo lại ping + nối lại) và **◀🗺️ về mê cung** (chỉ khi vào từ Tạm dừng) |
| Đường chọn rồi mới hỏng (N2) | sau 3 lần nối hỏng trong (B)/(C) | sảnh hiện khung 8 | — | **🔄 thử lại** · **⇄ đổi cách** (sáng chỉ khi cách kia dùng được) · **◀🗺️** | 🔄 |

Thẻ mờ vẫn có `role="button"`, `aria-disabled="true"`, tên truy cập kèm lý do (mục 6). Không dùng màu đỏ mới: lỗi = `--orange`, chờ = `--gold` (giữ quy ước DES-BAG-01 §7.4).

## 4. Luồng lỗi
| Lỗi | Ở đâu | Bé thấy | Thoát |
|---|---|---|---|
| Nối hỏng 3 lần | (B)/(C) | khung 8: 📶✖ + 🌐/🏠 theo chế độ, đọc to 1 lần (PM-8) | 🔄 · ⇄ · ◀🗺️ |
| Sai mã Internet 5 lần (PM-3) | bàn phím 6 số | khung 7: bàn phím phủ mờ, vòng ⏳ + số giây đếm lùi `--gold`; mã đã gõ giữ nguyên | tự mở sau 60 s; ← vẫn bấm được |
| Không thấy phòng / mã đã đóng | bàn phím | toast "🔎" trung tính (không nói phòng có hay không) — giữ `ERR_TEXT.nocode` | gõ lại |
| Phòng đầy / đã bắt đầu | bàn phím, thẻ phòng | 🚫 / ⏳ "đội đang chơi" (PM-6) | chờ hoặc phòng khác |
| Phòng đóng (quá 3 giờ, chủ nghỉ, vào từ máy khác) | trong phòng | `lobby-closed` như nay (😴 / 📱↔📱) + nút ✔ về **(A)** thay vì về pha xem phòng | ✔ |
| Rớt mạng giữa ván | ván chung | giữ logic ân hạn 150 s (INTERNET-PLAY §1.7), không đổi | — |

## 5. Bố cục và token
- Vùng chạm: thẻ chọn cách cả khối; nút thanh đầu 44×38 trong thanh 46 px (giữ `lb-btn icon` hiện có ≥ 44 rộng); 🔄 / ⇄ / ◀🗺️ 120×56. Cách viền: `max(8px, var(--sa-l|r))`, đáy `var(--sa-b)`. Không cuộn dọc ở 667×375 và 932×430 (thẻ co theo chiều cao: tranh 56 %, nhãn + ô mã 44 %).
- Màu: `--lime #9bff3c` Ở nhà, `--cyan #2de2ff` Internet, `--card #222750` nền thẻ, `#1a1d3d` khung tranh (giá trị `.slot` sẵn có), `--gold` huy hiệu lý do / khoá, `--orange` dấu ✖. Font: `--font-title` nhãn thẻ, `--font` số mã. Không thêm biến màu.
- Tranh thẻ: dựng bằng CSS/SVG + `Icon atlas="icons_portraits"` (3 chân dung) như `CoopIcon` (DES-BAG-01 §3.1): nét neon, không mặt cười, đúng phong cách "anh hùng ngầu". Không cần asset mới; mockup dùng emoji chỉ để minh hoạ.
- Giảm chuyển động (`prefers-reduced-motion` + cài đặt): tắt nhấp nháy mũi tên, tắt rung, giữ đổi màu viền khi focus.

## 6. Accessible name / selector (cho test)
| Phần tử | role | Tên truy cập | testid |
|---|---|---|---|
| Màn chọn cách | dialog | `Chọn cách chơi cùng` | `net-choose` |
| Thẻ Ở nhà | button | `Ở nhà, cùng Wi-Fi` / `Ở nhà: cần máy chủ ở nhà` (mờ) | `net-pick-lan` (+ `data-state="ok|noserver"`) |
| Thẻ Internet | button | `Qua Internet, bạn ở xa` / `Qua Internet: bố mẹ đã tắt` / `Qua Internet: mất mạng` / `Qua Internet: chưa có` | `net-pick-internet` (+ `data-state="ok|parent|offline|nobuild"`) |
| Chip chế độ (sảnh) | img | `Đang chơi ở nhà` / `Đang chơi qua Internet` | giữ `lobby-kind` (`data-kind`) |
| Đổi cách | button | `Đổi cách chơi` | `lobby-switch` (thay `lobby-path-*`) |
| Đọc mã | button | `Đọc mã phòng` | `lobby-read-code` |
| Thử lại / Về mê cung | button | `Thử lại` / `Quay lại mê cung` | giữ `lobby-retry`, `lobby-back-maze` |

## 7. Việc cho Dev FE (ước lượng)
| # | Việc | Tệp | Giờ |
|---|---|---|---|
| NET-1 | `Lobby`: tính trạng thái từng cách (ok / noserver / parent / nobuild / offline) thay vì lọc bỏ; luôn hiện `NetChooser` (A) trước `LobbyBody`; nhớ cách lần trước (`localStorage mca.lan.kind`) | `lobby.tsx`, `session.ts` (`relayEndpoints` trả cả đường bị chặn kèm lý do) | 3 |
| NET-2 | Component `NetChooser` (2 thẻ, tranh CSS/SVG, huy hiệu lý do, đọc to) + CSS | mới trong `lobby.tsx` / `lobby.css` | 4 |
| NET-3 | Thanh đầu sảnh: chip chế độ + dải màu + `lobby-switch`; bỏ `lb-paths` | `lobby.tsx`, `lobby.css` | 1,5 |
| NET-4 | Khung lỗi 8 (🔄 / ⇄ / ◀🗺️) thay `lobby-offline` + `lobby-closed ✔` về (A); trạng thái rỗng phòng Ở nhà | `lobby.tsx` | 2 |
| NET-5 | Bàn phím khoá 60 s phủ cả bàn phím (giữ `lobby-wait`); nút đọc mã | `lobby.tsx` | 1 |
| NET-6 | Thay 👥 ở Thẻ kết thúc ván + `PartyGuide` bằng `CoopIcon` | `victory.tsx`, `partyGuide.tsx` | 0,5 |
| NET-7 | e2e 667×375 + 932×430: (A) đủ 5 trạng thái, không cuộn, nút ≥ 44, trong `--sa-*`; luồng LAN hỏng → đổi sang Internet không kẹt (N2); cập nhật selector `lobby-path-*` ở `lan_*.spec`, `internet_party.spec` | `tests/e2e/*` | 3 |
Tổng ≈ 15 h. Không đụng `src/sim`, giao thức relay giữ nguyên.

## 8. Ma trận trạng thái (data × UI)
| Khối | ok | mờ (lý do) | đang tải | lỗi | rỗng |
|---|---|---|---|---|---|
| Thẻ Ở nhà | viền lime, chạm vào (B) | 💻✖ | ⏳ nhỏ góc thẻ trong lúc đo ping (≤ 1,5 s, thẻ vẫn chạm được sau khi có kết quả) | — | — |
| Thẻ Internet | viền cyan, chạm vào (C) | 🔒👪 / 📶✖ / 🌐✖ | như trên | — | — |
| Lưới phòng Ở nhà | thẻ phòng | phòng đầy mờ 🚫 | ⏳ | khung 8 | tranh 💻➜📱📱 + mũi tên chỉ Tạo phòng |
| Hàng thành viên | chân dung + ✅/⏳ | — | — | rớt: chân dung mờ 📡 | ô "+" mờ |
| Mã phòng | 4 / 6 ô | khoá ⏳ 60 s | — | toast 🔎 | ô rỗng |

## 9. DQ (câu cần owner chốt, có mặc định đề xuất)
| Mã | Câu hỏi | Mặc định đề xuất | Người chốt |
|---|---|---|---|
| DQ-NET-01 | Khi chỉ một cách dùng được, vẫn hiện màn chọn (A) hay vào thẳng sảnh? | **Vẫn hiện (A)**, cách kia mờ + lý do, focus sẵn cách dùng được (một chạm). Lý do: Harry muốn "dễ hình dung"; ẩn là gốc N2/N3. Đánh đổi: thêm 1 chạm | Harry |
| DQ-NET-02 | Lần sau có bỏ qua (A) và vào thẳng cách lần trước? | **Không**, chỉ focus sẵn cách lần trước | PO (Mia) |
| DQ-NET-03 | Chạm thẻ Internet đang bị phụ huynh tắt có mở cổng phép tính góc phụ huynh không? | **Không** (chỉ đọc "Hỏi bố mẹ nhé"); bố mẹ bật trong Cài đặt → Phụ huynh | PO (Mia) |
| DQ-NET-04 | Tên hai cách: "Ở nhà" / "Qua Internet" hay "Cùng Wi‑Fi" / "Bạn ở xa"? | **"Ở nhà" / "Qua Internet"** làm nhãn chính, "cùng Wi‑Fi" / "bạn ở xa" làm chữ phụ | Harry |
| DQ-NET-05 | Có dòng chữ nhỏ cho bố mẹ ("bật máy chủ ở nhà (npm run lan)") trên màn của bé? | **Có**, chữ nhỏ `--muted` 12 px dưới thẻ mờ; không có lệnh khi bản phát hành dành cho phụ huynh không rành kỹ thuật → thay bằng "xem hướng dẫn" sau | PO (Mia) |

## Căn cứ quyết định
- Đã đọc: code sảnh + phiên mạng (26/12, HEAD `fea1ae5`), PD-474..477, PM-1..8, INTERNET-PLAY §1.3/1.6/1.7, DES-BAG-01 §3; ảnh chụp mới 26/12 (dev + relay cục bộ, font thật).
- Phương án: (1) **màn chọn 2 thẻ lớn trước sảnh** (chọn); (2) giữ một sảnh, thêm thanh tab 🏠/🌐 to — rẻ hơn ~4 h nhưng vẫn phụ thuộc pha xem phòng và không có chỗ cho tranh/lý do; (3) tự chọn đường (không cho bé chọn) — trái Harry "giữ 2 option".
- Giả định TẠM: tranh thẻ dựng bằng CSS/SVG + chân dung atlas đủ "ngầu" (tin cậy vừa); đo ping LAN ≤ 1,5 s (hiện `probeLanPing` không có timeout — Dev thêm). Độ tin cậy chung: trung bình-cao; chưa thử với bé thật.
- Mockup vẽ bằng PIL (Arial thay Baloo/Be Vietnam Pro; emoji Apple thay icon thật), đã mở xem cả 2 tấm: không có ô vuông thiếu chữ.

## Lịch sử
- v1.00 · 2026-12-26 · Tạo mới: 6 vấn đề bản đang chạy, luồng (A) chọn cách → sảnh có chip chế độ, 5 trạng thái mờ kèm lý do, luồng lỗi, token, selector, 7 việc FE, ma trận, 5 DQ; mockup 8 khung × 2 cỡ · (Designer) Dom · K-251226-26
