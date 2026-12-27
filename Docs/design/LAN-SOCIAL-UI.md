Phiên bản: v1.00 · 2026-12-28

# Design spec — LAN xã hội 0.8.1: thẻ thông tin, lời mời, cửa sổ giao dịch · REL-0.8.1
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-251228-SOC-D · (Designer) Dom (DES-1) · ưu tiên High.
Mục tiêu / Nguồn (ngày) / Xong khi / Ngoài phạm vi: spec 3 màn (thẻ thông tin, lời mời / yêu cầu đến, cửa sổ giao dịch) cho Dev / `Docs/product/LAN-SOCIAL.md` v1.00 (Celine, 28/12; US-SOC-2/3/4, §6.3 sơ đồ trạng thái, §8 an toàn) + Harry 28/12 (không chat; 20 ô + ô vàng; ✔ → khóa; cả hai ✔ → đếm 10 s; ✖ trong 10 s → mở khóa, xác nhận lại) + token `src/ui/styles.css`, `src/ui/trade.css`, `src/content/data/rarities.json` / 3 màn × 3 khổ × mọi trạng thái có ảnh, nút ≥ 44 px (nút chính ≥ 56 px), không cuộn dọc — đo bằng máy ở §10 / không code game, không chat, không thêm chức năng.
**Khi lệch nhau:** spec này thắng ảnh, mockup và bản xuất từ công cụ; lệch thì sửa ảnh hoặc ghi DQ, không để Dev tự chọn. LAN-SOCIAL.md (BA) thắng spec này về luật / AC.

Mockup chạy được: `Docs/design/lan-social/mockup.html?s=card|req|trade&st=<trạng thái>` (HTML tĩnh, chỉ dùng token có sẵn; icon món là emoji thay chỗ — Dev dùng `Icon atlas="icons_items"` như Balo). 66 ảnh PNG: `Docs/design/lan-social/<màn>-<trạng thái>-<khổ>.png`.

## 0. Khổ màn (một bố cục ngang chung, đổi cỡ theo khổ)
| Khổ | Máy mẫu | `--cell` (ô đồ) | `--btn` (nút chính) | `--gap` | Cỡ chữ |
|---|---|---|---|---|---|
| 667×375 | iPhone SE ngang (nhỏ nhất) | 44 px | 56 px | 4 px | 15 px |
| 932×430 | iPhone 14 Pro Max ngang | 52 px | 60 px | 6 px | 17 px |
| 1180×820 | iPad Air ngang | 72 px | 72 px | 8 px | 22 px |
Chuyển mốc bằng media query `min-width:900px and min-height:420px` → 52/60; `min-width:1100px and min-height:700px` → 72/72. Không đổi bố cục giữa các khổ (cùng 3 cột: mình · giữa · bạn), chỉ đổi cỡ. Đệm ngoài luôn `max(8px, var(--sa-*))`.

## 1. Yêu cầu → màn (mọi yêu cầu / luật hành vi có chỗ hiện ra)
| Yêu cầu (BR / REQ + tên ngắn) | Màn | Ghi chú |
|---|---|---|
| US-SOC-2 chạm bạn → thẻ thông tin (đồ mặc, ⚡, chỉ số) | Màn 1 | AC-SOC-2-1..10 |
| US-SOC-2 🙈 ẩn tên | Màn 1 | trạng thái `card-few` |
| US-SOC-3 ➕ mời vào tổ (đội trưởng) | Màn 1, Màn 2 | nút ➕ ở Màn 1; lời mời đến ở Màn 2 |
| US-SOC-4 🔁 yêu cầu đổi đồ → bên kia ✔ / ✖ | Màn 1, Màn 2 | |
| US-SOC-4 20 ô + ô vàng mỗi bên | Màn 3 | lưới 5×4 + ô 🪙 |
| US-SOC-4 bàn số lớn cho vàng | Màn 3 | trạng thái `trade-gold` |
| US-SOC-4 đồ mặc / khóa ⭐ / nhiệm vụ / pet / đang trong giao dịch không bỏ vào ô | Màn 3 | bộ chọn `trade-picker` |
| US-SOC-4 ✔ → khóa, cả hai ✔ → đếm 10 s, ✖ → mở khóa cả hai | Màn 3 | `melock`, `youlock`, `count`, `cancel` |
| US-SOC-4 bên kia đổi → xóa ✔ bên này (AC-SOC-4-18) | Màn 3 | `trade-reset` |
| US-SOC-4 thành công / thất bại (📡 🎒 🪙 ✖) | Màn 3 | `success`, `net`, `bag` |
| US-SOC-1 thấy nhau mọi nơi | không UI: K-222/223 (Ben, Will) | không trong thẻ này |
| §7 giao thức `iAsk/iCard/tPut/tTake/tGold/tLock` | không UI: Dev BE / Hank | |
| §8 không chat chữ | Màn 1, Màn 2, Màn 3 | không có ô nhập chữ nào; ô vàng chỉ bàn số |

## 2. Luồng (mỗi việc chính một dòng)
| Luồng (ai, muốn gì) | Các bước (màn → thao tác → thấy gì) | Nhánh lỗi / quay lại (hỏng ở đâu, còn giữ gì, đi tiếp thế nào) |
|---|---|---|
| Bé xem bạn | game → chạm hình bạn (vùng ≥ 44 px) → Màn 1 `loading` ⏳ → `full` | quá 3 s / gói sai → `error` ❓ → ✖; chạm ngoài thẻ / ✖ → đóng; kéo cần ảo không mở thẻ |
| Đội trưởng mời | Màn 1 → ➕ → ➕ thành ⏳ Chờ (thanh 30 s) → bạn thấy Màn 2 `invite` → ✔ → bạn vào ván | bạn ✖ / 30 s → `req-declined` toast ✖, ➕ sáng lại; rớt mạng → `req-lost` 📡✖ |
| Bé đề nghị đổi đồ | Màn 1 → 🔁 → bạn thấy Màn 2 `trade` → ✔ → hai máy mở Màn 3 `empty` | ✖ / 30 s → toast ✖ ở bên gửi; 🔁 xám (🔒 phụ huynh tắt, ⏳ đang có giao dịch, ⚔ đang đánh) |
| Đặt đồ | Màn 3 → chạm ô ＋ → `picker` → chạm món → món vào ô, picker đóng | món xám (👕⭐📜🐾🔁) chạm không có tác dụng; ✖ picker → về `edit` không đổi gì; chạm món đã đặt → bỏ ra |
| Đặt vàng | Màn 3 → chạm ô 🪙 → `gold` → bấm số → ✔ | nhập quá → kẹp về vàng khả dụng + viền cam ⚠ rung nhẹ; ✖ trên bàn số = xóa về 0 |
| Chốt đổi | `edit` → ✔ Xác nhận → `melock` (chờ ⏳) → bạn ✔ → `count` 10…1 → `success` ✅ | trong 10 s ✖ → `cancel` (mở khóa cả hai, ✔ lại); khi `melock` ✖ → mở khóa mình về `edit`; bạn đổi đồ → `reset` |
| Hỏng giữa chừng | `count` / `edit` → rớt mạng | `net` 📡✖, đồ nguyên vẹn, ✔ → đóng cửa sổ; balo đầy / thiếu vàng lúc giữ chỗ → `bag` 🎒✖ / 🪙✖ |
Khung chốt Màn 3: K0 `empty` → K1 `edit` → K2 `melock`/`youlock` → K3 `count` → K4 `success` / K4' `cancel` (về K1) / K4'' `net`,`bag` (đóng).

## 3. Token dùng trong spec
| Token (tên ngữ nghĩa) | Giá trị | Nguồn (style / design system) |
|---|---|---|
| `color/bg` | #14122b | styles.css `--bg` |
| `color/card` | #222750 | styles.css `--card` |
| `color/panel` | #1c2045 | trade.css `.tr-top` nền khung |
| `color/line` | #2f3566 | styles.css `--line` |
| `color/text` | #f4f1e8 | styles.css `--text` |
| `color/muted` | #c9c6e0 | styles.css `--muted` |
| `color/cyan` | #2de2ff | styles.css `--cyan` (viền mình, chọn) |
| `color/lime` | #9bff3c | styles.css `--lime` (✔, viền bạn) |
| `color/gold` | #ffd23f | styles.css `--gold` (vàng, vòng đếm) |
| `color/orange` | #ff7a1a | styles.css `--orange` (⚠ cảnh báo) |
| `color/danger` | #ff5a6e | styles.css `--rim` nút nguy hiểm (✖ Hủy) |
| `color/lock` | #8f96d8 | styles.css `--rim` nút xám (nền chấm 🔒, viền nửa đã khóa) |
| `color/rarity-*` | #C9D1DE · #2DE2FF · #B266FF · #FF9F1A · #F2FBFF | rarities.json (Thường · Tốt · Hiếm · Huyền thoại · Thần thoại), qua biến `--rc` như trade.css |
| `size/cell` | 44 / 52 / 72 px | §0 |
| `size/btn` | 56 / 60 / 72 px | §0, LAN-SOCIAL §4.1 + §6.4 (nút ≥ 56 px) |
| `radius/btn` | 14 px | trade.css `.tr-send` |
| `radius/cell` | 10 px | trade.css `.tr-item` |
| `font/body` | 'Be Vietnam Pro' 800 | styles.css `--font` |
Không có token mới ngoài `size/cell`, `size/btn` (chỉ là cỡ theo khổ).

## 4. Cặp màu chữ / nền (máy tính tương phản AA)
| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Chữ thường trên khung | #f4f1e8 | #1c2045 | thường |
| Chữ phụ (tên bạn, ATK…) | #c9c6e0 | #1c2045 | thường |
| Số vàng | #ffd23f | #222750 | lớn |
| Nút ✔ | #10230a | #9bff3c | lớn |
| Nút ✖ Hủy | #2a0008 | #ff5a6e | lớn |
| Chấm 🔒 ✔ | #14122b | #8f96d8 | icon |
| Số đếm | #ffd23f | #1c2045 | lớn |

## 5. Màn → component → token → hành vi → trạng thái
| Màn (frame + node ID) | Component | Token | Hành vi (trigger → kết quả) | Trạng thái (8 trạng thái data × UI) | Role / accessible name (cho selector test) | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Màn 1 `pcard` | khung thẻ giữa màn, nền game vẫn chạy | `color/panel`, `color/line` | chạm ngoài → đóng | `loading/full/few/disabled/wait/error` | dialog "Thẻ bạn" · testid `pcard` | §4.1; không che cần ảo (trái) và nút hành động (phải) — đo ở ảnh 667 |
| Màn 1 | chân dung nghề + tên ≤ 12 + Cấp + ⚡ | `color/cyan`, `color/gold` | — | 🙈 → chỉ 🙈 thay tên | testid `pcard-power` | ⚡ dùng hàm của `charPanel` |
| Màn 1 | lưới đồ mặc 5×2 (10 ô theo 10 loại ô) | `size/cell`, `color/rarity-*` | chạm ô → không làm gì (thẻ chỉ xem) | ô trống: viền đứt, mờ | list "Đồ đang mặc" · testid `pcard-equip`; ô: button "món … cấp n" | DQ-1 (iCard eq ≤ 9 vs 10 loại ô) |
| Màn 1 | danh sách chỉ số ❤ 💧 ATK DEF SPD | `color/muted` | — | — | list "Chỉ số" · testid `pcard-stats` | đúng thứ tự `charPanel` |
| Màn 1 | nút ➕ Mời | `size/btn` | ➕ → gửi mời, nút thành ⏳ Chờ + thanh 30 s | xám + huy hiệu 👑 / 🚫 / 🔄 | button "Mời vào tổ" · `pcard-invite` | AC-SOC-3-1,4,5,6 |
| Màn 1 | nút 🔁 Đổi | `size/btn` | 🔁 → gửi `tOffer`, thẻ đóng, chờ ở toast | xám + 🔒 / ⏳ / ⚔ | button "Đổi đồ" · `pcard-trade` | AC-SOC-4-3,4,5 |
| Màn 1 | nút ✖ Đóng | `size/btn` | đóng thẻ | — | button "Đóng" · `pcard-close` | |
| Màn 2 `req-invite` / `req-trade` | khung lời mời: chân dung người gửi → icon việc → chân dung mình | `color/cyan`, `color/lime` | — | thanh 30 s giảm dần | alertdialog "Đội trưởng mời vào tổ" / "Bạn muốn đổi đồ" | §5, §6.1 bước 1 |
| Màn 2 | nút ✔ (to, xanh) / ✖ (to, đỏ) | `color/lime`, `color/danger`, `size/btn`×1,1 | ✔ → vào ván / mở Màn 3; ✖ → đóng cả hai | hết 30 s = ✖ | button "Đồng ý" `req-accept` · "Không" `req-decline` | §8 từ chối 1 chạm |
| Màn 2 `req-closed` / `req-lost` | toast trên cùng 2 s | `color/panel` | tự tắt | — | status "Bạn không nhận" / "Bạn rớt mạng" | |
| Màn 3 `trade-window` | 3 cột: nửa mình · giữa · nửa bạn | `color/bg`, `color/panel` | — | — | main "Đổi đồ" · `trade-window` | §6.4 |
| Màn 3 | đầu nửa: chân dung + chấm trạng thái ✏️ / 🔒 ✔ | `color/lock` | — | ✏️ đang chỉnh · 🔒 ✔ đã khóa | `trade-my-state` / `trade-your-state` (aria "đang chỉnh" / "đã khóa") | AC-SOC-4-13 |
| Màn 3 | lưới 20 ô (5×4) | `size/cell`, `color/rarity-*` | ô ＋ của mình → mở picker; chạm món mình → bỏ ra; món bạn → không sửa | khóa: cả nửa xám + 🔒 lớn giữa lưới, ô không chạm được; món bạn vừa thêm: viền vàng sáng 2 s | `trade-my-slot-0..19` / `trade-your-slot-0..19` | AC-SOC-4-6, 4-18 |
| Màn 3 | ô vàng 🪙 + số | `color/gold` | chạm (của mình, chưa khóa) → bàn số | của bạn / đã khóa: viền đứt, không mở | button "Vàng của mình n" `trade-my-gold` · `trade-your-gold` (aria-disabled) | AC-SOC-4-10 |
| Màn 3 | giữa: ✔ Xác nhận (to) + 🚪 đóng | `color/lime`, `size/btn`×1,15 | ✔ → `tLock on`; 🚪 → đóng cửa sổ (hủy yêu cầu, chỉ khi chưa khóa) | ✔ xám khi hai bên rỗng (DQ-2) | button "Xác nhận" `trade-confirm` · "Đóng cửa sổ" `trade-close` | |
| Màn 3 | giữa khi mình khóa: ⏳ + chân dung bạn, ✖ Hủy | `color/danger` | ✖ → `tLock off`, mình về chỉnh | — | button "Mở khóa, sửa lại" `trade-unlock` | §6.3 ChờBên → Chỉnh |
| Màn 3 | giữa khi đếm: vòng 10…1 + ✖ Hủy | `color/gold`, `color/danger` | ✖ → mở khóa cả hai | giảm chuyển động: chỉ số, không vòng chạy | timer "còn n giây" `trade-count` · button "Hủy" `trade-cancel` | AC-SOC-4-15,17,34 |
| Màn 3 `trade-picker` | lớp phủ: hàng lọc theo loại ô + lưới balo | `size/cell`, `color/orange` | chạm món được → vào ô, đóng; chạm món xám → không gì | món không đặt được: xám + huy hiệu 👕 ⭐ 📜 🐾 🔁 góc trên trái | dialog "Chọn đồ từ balo" · `pick-filter-0..10` · `pick-item-n` (aria-disabled) · `pick-close` | AC-SOC-4-7,8,9; lọc = dùng lại lọc theo ô của Balo (DQ-3) |
| Màn 3 `trade-keypad` | lớp phủ: ô số + 0–9, ✖ xóa hết, ⌫, ✔ cao | `size/btn`, `color/gold`, `color/orange` | ✔ → ghi vàng (`tGold`) | quá vàng khả dụng: kẹp + viền cam + ⚠🎒🪙 tối đa | dialog "Nhập vàng" · `key-0..9`, `key-clear`, `key-back`, `key-ok`, `keypad-value` | AC-SOC-4-10 |
| Màn 3 `trade-done` / `trade-fail` | lớp phủ kết quả | `color/lime` / `color/danger` | ✔ → đóng cửa sổ | ✅ 🎒＋n · 🪙±; 📡✖ / 🎒✖ / 🪙✖ / ✖ bạn hủy | status "Đổi xong" `trade-done-ok` · alert `trade-fail-ok` | §6.4 Kết thúc |
| Toast Màn 3 | `trade-cancelled` (🛡️ ✖ 🔓), `trade-reset` (🛡️ ✏️ 🔓) | `color/panel` | tự tắt 2 s | — | status | AC-SOC-4-17, 4-18 |

## 6. Ma trận data × UI (đủ 8 trạng thái)
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Thẻ: tên | tên ≤ 12 | 🙈 → icon 🙈 | N/A: thẻ chụp lúc hỏi (AC-SOC-2-6) | cắt 12 ký tự | 🙈 | ⏳ | ❓ | N/A: ai cũng xem được |
| Thẻ: lưới đồ | ô icon + viền độ hiếm + cấp | ô trống viền đứt | N/A: không tự cập nhật | N/A: tối đa 10 ô | 10 ô trống | ⏳ | ❓ (bỏ món sai dạng) | N/A: khối không có trạng thái này |
| Thẻ: ⚡ + chỉ số | số | N/A: luôn có số | N/A: khối không có trạng thái này | số dài: gom "12,3k" như `fmt` | N/A: khối không có trạng thái này | ⏳ | ❓ | N/A: khối không có trạng thái này |
| Thẻ: nút ➕ / 🔁 | sáng | N/A: khối không có trạng thái này | N/A: khối không có trạng thái này | N/A: khối không có trạng thái này | N/A: khối không có trạng thái này | ⏳ Chờ (đã mời) | toast ✖ / 📡 | xám + 👑 🚫 🔄 / 🔒 ⏳ ⚔ |
| Lời mời đến | 2 chân dung + icon + ✔ ✖ | N/A: khối không có trạng thái này | người gửi hủy / rớt → đóng + toast 📡 | N/A: khối không có trạng thái này | N/A: khối không có trạng thái này | thanh 30 s | 📡✖ | N/A: chỉ gửi được khi có quyền |
| Lưới 20 ô mình | món đã đặt | ô ＋ | bỏ món → ô ＋ | N/A: 20 ô là trần, không có ô 21 | 20 ô ＋ | N/A: cục bộ | món bị host bỏ → `tStop` → `net`-kiểu ✖ | đã khóa → xám 🔒 |
| Lưới 20 ô bạn | món bạn đặt | ô trống | bạn bỏ món → ô trống (và xóa ✔ của mình) | N/A: khối không có trạng thái này | ô trống | N/A: khối không có trạng thái này | `ItemWire` sai → không hiện, `tStop` | luôn chỉ xem |
| Ô vàng | 🪙 n | 🪙 0 | về 0 | 999 999 tối đa, kẹp | 🪙 0 | N/A: khối không có trạng thái này | N/A: khối không có trạng thái này | khóa / của bạn → viền đứt |
| Bộ chọn đồ | lưới món, món cấm xám + huy hiệu | balo rỗng: 🎒 + lưới trống | món vừa đặt biến khỏi picker | 200 món: lưới cuộn TRONG lớp phủ, trang không cuộn | 🎒 trống mờ | N/A: cục bộ | N/A: khối không có trạng thái này | món cấm: huy hiệu lý do |
| Vòng đếm | 10…1 | N/A: khối không có trạng thái này | ✖ → biến mất, về chỉnh | N/A: khối không có trạng thái này | N/A: khối không có trạng thái này | N/A: khối không có trạng thái này | rớt mạng → `net` | N/A: khối không có trạng thái này |

## 7. Copy / thông báo
Chữ tối đa 2 từ, luôn sau icon: "Mời", "Đổi", "Đóng", "Chờ", "Xác nhận", "Hủy", "Cấp 14". Mọi trạng thái hiểu được không cần chữ (AC-SOC-4-35). Không câu văn, không ô nhập chữ ở bất kỳ màn nào (§8). aria-label tiếng Việt đầy đủ cho test và đọc to.

## 8. DQ mở (mỗi DQ có mặc định đề xuất + người chốt)
| DQ | Câu hỏi | Mặc định đề xuất (Dev làm theo nếu chưa chốt) | Người chốt |
|---|---|---|---|
| DQ-1 | `iCard.eq` ghi `ItemWire[≤9]` nhưng items.json có 10 loại ô (vũ khí, khiên, mũ, áo, quần, găng, giày, đai, nhẫn, dây chuyền) | nới `eq` lên ≤ 10; thẻ vẽ đủ 10 ô | Celine (BA) |
| DQ-2 | ✔ Xác nhận khi cả hai bên đều rỗng | xám (theo luật "ít nhất một bên có đồ hoặc vàng > 0", §6.2) | Celine (BA) |
| DQ-3 | Bộ chọn 200 món cần lọc? (§6.6 giao Dom/PO) | **dùng lại lọc theo loại ô có sẵn của Balo** (`filter.slot`, 1 hàng icon) — không thêm chức năng mới; lưới cuộn bên trong lớp phủ | Mia (PO) |
| DQ-4 | Nút 🚪 đóng cửa sổ | chỉ hiện ở pha chỉnh (chưa khóa); bấm = hủy yêu cầu (`tStop`), dùng khung mở/đóng cũ của `trade.tsx` | Celine (BA) |

## 9. Bàn giao
**Will (Dev FE) — Màn 1 thẻ thông tin + Màn 2 lời mời** (nối nút mời K-223):
- Thẻ là lớp DOM giữa màn trên canvas, game không dừng; vị trí giữa, rộng vừa nội dung, ở 667×375 không đè cần ảo (trái ≤ 128 px) và cụm nút hành động (phải) — xem `card-full-667x375.png`.
- Nút chính `--btn` (56/60/72), ô đồ `--cell` (44/52/72); huy hiệu lý do xám là chấm tròn góc trên phải nút (👑 🚫 🔄 cho ➕; 🔒 ⏳ ⚔ cho 🔁).
- Trạng thái thẻ: `loading` (⏳ ≤ 3 s) → `full` / `error` ❓; `wait` = ➕ thành ⏳ Chờ + thanh 30 s (AC-SOC-3-1).
- Màn 2 dùng chung một khung cho mời và đổi đồ; chỉ đổi icon giữa (👑➕ / 🔁); thanh 30 s; ✔/✖ ≥ 1,1 × `--btn`. Toast đóng/rớt 2 s ở trên cùng.
- testid / aria theo cột Role ở §5.

**Hank (Dev FE) — Màn 3 cửa sổ giao dịch** (làm lại `src/ui/trade.tsx` + `trade.css`, giữ khung mở/đóng + `TradeEngine` + công tắc phụ huynh):
- 3 cột flex giữa màn: nửa mình (viền chân dung `--cyan`) · cột giữa · nửa bạn (viền `--lime`). Không cuộn trang; chỉ lưới balo trong picker được cuộn.
- Khóa: lớp `.locked` cho nửa (nền #2a2c3a, viền `color/lock`, lưới + ô vàng grayscale) + 🔒 lớn giữa lưới + chấm 🔒 ✔ ở đầu nửa. Ô không chạm được khi khóa.
- Cột giữa theo pha: chỉnh = ⇄ + ✔ Xác nhận + 🚪; mình khóa = ⏳ + chân dung bạn + ✖ Hủy (`tLock off`); đếm = vòng 10…1 (`conic-gradient` theo `count{ms}` của host) + ✖ Hủy đỏ. Giảm chuyển động: chỉ số, không quay.
- `trade-reset`: món bạn vừa thêm viền vàng 2 s + toast 🛡️✏️🔓 khi ✔ của mình bị xóa (AC-SOC-4-18). `trade-cancel`: toast chân dung người hủy + ✖🔓.
- Picker: lớp phủ toàn màn, hàng lọc theo loại ô (dùng lại Balo) + lưới `auto-fill`; món cấm xám + huy hiệu lý do từ `whyNotTradable` (EQUIPPED 👕, LOCKED ⭐, QUEST_ITEM 📜, FORBIDDEN 🐾, HELD 🔁).
- Bàn số: 3×4 phím + ✔ cao cột phải; kẹp về `gold − escrowGold` và viền cam ⚠ khi nhập quá.
- Kết quả: lớp phủ ✅ / 📡✖ / 🎒✖ / 🪙✖ / ✖, một nút ✔ đóng.

## 10. Bảng đo (máy: `/tmp/domsocd/shoot.mjs`, Playwright Chromium, 28/12)
Đo mọi `button` trong từng ảnh: "nút" = cạnh nhỏ nhất của nút thường (yêu cầu ≥ 56), "ô" = cạnh nhỏ nhất của ô đồ / chip lọc (yêu cầu ≥ 44). "Cuộn dọc" = `scrollHeight > innerHeight`. "Ra ngoài màn" = số nút / khung có cạnh vượt viewport (trừ lưới balo cuộn trong picker). `–` = trạng thái không có loại đó.

| Màn-trạng thái | 932×430 nút / ô | 667×375 nút / ô | 1180×820 nút / ô | Cuộn dọc | Ra ngoài màn |
|---|---|---|---|---|---|
| card-loading | 60 / – | 56 / – | 72 / – | không | 0 |
| card-full | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| card-few | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| card-disabled | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| card-wait | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| card-error | 60 / – | 56 / – | 72 / – | không | 0 |
| req-invite | 66 / – | 62 / – | 79 / – | không | 0 |
| req-trade | 66 / – | 62 / – | 79 / – | không | 0 |
| req-declined | – / – | – / – | – / – | không | 0 |
| req-lost | – / – | – / – | – / – | không | 0 |
| trade-empty | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-edit | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-picker | 60 / 44 | 56 / 44 | 72 / 44 | không | 0 |
| trade-gold | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-melock | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-youlock | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-reset | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-count | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-cancel | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-success | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-net | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |
| trade-bag | 60 / 52 | 56 / 44 | 72 / 72 | không | 0 |

Kết quả: 66/66 ảnh; nút nhỏ nhất 56 px (667×375), ô nhỏ nhất 44 px; 0 ảnh cuộn dọc; 0 phần tử ra ngoài màn.

## 11. Trạng thái và ảnh
### Màn 1 · Thẻ thông tin

| Trạng thái | Mô tả | 932×430 | 667×375 | 1180×820 |
|---|---|---|---|---|
| `card-loading` | Đang tải: chờ iCard, vòng ⏳ ≤3 s, ✖ đóng | [ảnh](lan-social/card-loading-932x430.png) | [ảnh](lan-social/card-loading-667x375.png) | [ảnh](lan-social/card-loading-1180x820.png) |
| `card-full` | Có data: đủ 10 ô đồ, ⚡, chỉ số, 3 nút | [ảnh](lan-social/card-full-932x430.png) | [ảnh](lan-social/card-full-667x375.png) | [ảnh](lan-social/card-full-1180x820.png) |
| `card-few` | Thiếu / rỗng một phần + 🙈 ẩn tên: ô trống mờ, chỉ icon nghề | [ảnh](lan-social/card-few-932x430.png) | [ảnh](lan-social/card-few-667x375.png) | [ảnh](lan-social/card-few-1180x820.png) |
| `card-disabled` | Không quyền: ➕ xám 👑 (không phải đội trưởng), 🔁 xám ⚔ (đang đánh) | [ảnh](lan-social/card-disabled-932x430.png) | [ảnh](lan-social/card-disabled-667x375.png) | [ảnh](lan-social/card-disabled-1180x820.png) |
| `card-wait` | Đã mời: ➕ thành ⏳ Chờ + thanh 30 s | [ảnh](lan-social/card-wait-932x430.png) | [ảnh](lan-social/card-wait-667x375.png) | [ảnh](lan-social/card-wait-1180x820.png) |
| `card-error` | Lỗi: iCard sai dạng / quá 3 s → ❓ | [ảnh](lan-social/card-error-932x430.png) | [ảnh](lan-social/card-error-667x375.png) | [ảnh](lan-social/card-error-1180x820.png) |

### Màn 2 · Lời mời / yêu cầu đến

| Trạng thái | Mô tả | 932×430 | 667×375 | 1180×820 |
|---|---|---|---|---|
| `req-invite` | 👑➕ lời mời vào tổ: ✔ / ✖ + thanh 30 s | [ảnh](lan-social/req-invite-932x430.png) | [ảnh](lan-social/req-invite-667x375.png) | [ảnh](lan-social/req-invite-1180x820.png) |
| `req-trade` | 🔁 yêu cầu đổi đồ: ✔ / ✖ + thanh 30 s | [ảnh](lan-social/req-trade-932x430.png) | [ảnh](lan-social/req-trade-667x375.png) | [ảnh](lan-social/req-trade-1180x820.png) |
| `req-declined` | Bên gửi: bạn ✖ hoặc hết 30 s → toast ✖ | [ảnh](lan-social/req-declined-932x430.png) | [ảnh](lan-social/req-declined-667x375.png) | [ảnh](lan-social/req-declined-1180x820.png) |
| `req-lost` | Bên gửi / nhận: rớt mạng → toast 📡✖ | [ảnh](lan-social/req-lost-932x430.png) | [ảnh](lan-social/req-lost-667x375.png) | [ảnh](lan-social/req-lost-1180x820.png) |

### Màn 3 · Cửa sổ giao dịch

| Trạng thái | Mô tả | 932×430 | 667×375 | 1180×820 |
|---|---|---|---|---|
| `trade-empty` | Trống: vừa mở, hai bên rỗng, ✔ xám | [ảnh](lan-social/trade-empty-932x430.png) | [ảnh](lan-social/trade-empty-667x375.png) | [ảnh](lan-social/trade-empty-1180x820.png) |
| `trade-edit` | Đang chỉnh: mình 3 món + 120🪙, bạn 2 món | [ảnh](lan-social/trade-edit-932x430.png) | [ảnh](lan-social/trade-edit-667x375.png) | [ảnh](lan-social/trade-edit-1180x820.png) |
| `trade-picker` | Bộ chọn đồ từ Balo: món không đặt được xám + huy hiệu 👕⭐📜🐾🔁 | [ảnh](lan-social/trade-picker-932x430.png) | [ảnh](lan-social/trade-picker-667x375.png) | [ảnh](lan-social/trade-picker-1180x820.png) |
| `trade-gold` | Bàn số vàng: nhập quá → kẹp về tối đa, viền cam ⚠ | [ảnh](lan-social/trade-gold-932x430.png) | [ảnh](lan-social/trade-gold-667x375.png) | [ảnh](lan-social/trade-gold-1180x820.png) |
| `trade-melock` | Mình khóa: nửa trái xám 🔒, giữa ⏳ chờ bạn + ✖ Hủy (mở khóa) | [ảnh](lan-social/trade-melock-932x430.png) | [ảnh](lan-social/trade-melock-667x375.png) | [ảnh](lan-social/trade-melock-1180x820.png) |
| `trade-youlock` | Bạn khóa: nửa phải xám 🔒, mình vẫn sửa, ✔ sáng | [ảnh](lan-social/trade-youlock-932x430.png) | [ảnh](lan-social/trade-youlock-667x375.png) | [ảnh](lan-social/trade-youlock-1180x820.png) |
| `trade-reset` | Bạn đổi đồ khi mình đã ✔: ✔ của mình bị xóa, món mới viền vàng, toast ✏️🔓 | [ảnh](lan-social/trade-reset-932x430.png) | [ảnh](lan-social/trade-reset-667x375.png) | [ảnh](lan-social/trade-reset-1180x820.png) |
| `trade-count` | Đếm: cả hai 🔒, vòng 10…1 to, ✖ Hủy đỏ | [ảnh](lan-social/trade-count-932x430.png) | [ảnh](lan-social/trade-count-667x375.png) | [ảnh](lan-social/trade-count-1180x820.png) |
| `trade-cancel` | Hủy: cả hai mở khóa, toast ai hủy ✖🔓, ✔ lại từ đầu | [ảnh](lan-social/trade-cancel-932x430.png) | [ảnh](lan-social/trade-cancel-667x375.png) | [ảnh](lan-social/trade-cancel-1180x820.png) |
| `trade-success` | Thành công: ✅ + 🎒＋n · 🪙± | [ảnh](lan-social/trade-success-932x430.png) | [ảnh](lan-social/trade-success-667x375.png) | [ảnh](lan-social/trade-success-1180x820.png) |
| `trade-net` | Lỗi rớt mạng: 📡✖, đồ nguyên vẹn (🎒 = 🎒) | [ảnh](lan-social/trade-net-932x430.png) | [ảnh](lan-social/trade-net-667x375.png) | [ảnh](lan-social/trade-net-1180x820.png) |
| `trade-bag` | Lỗi balo đầy: 🎒✖, không đổi gì | [ảnh](lan-social/trade-bag-932x430.png) | [ảnh](lan-social/trade-bag-667x375.png) | [ảnh](lan-social/trade-bag-1180x820.png) |

## 12. Căn cứ quyết định
Đã đọc: LAN-SOCIAL.md v1.00 (§4–§8), `trade.css` (khung đổi đồ cũ, DES-BAG-01), `styles.css` token, `charPanel.tsx` (thứ tự chỉ số), `rarities.json`, Balo `base.tsx` (lọc theo ô). Phương án: (a) cửa sổ 2 cột + cột giữa điều khiển — chọn; (b) tab mình/bạn — loại vì trẻ phải thấy cả hai bên cùng lúc mới hiểu "đổi". Cột giữa giữ mọi nút quyết định ở một chỗ, ngón cái hai tay đều với tới. Giả định: icon món thật từ atlas thay emoji; ⏳ chờ ≤ 3 s; toast 2 s. Độ tin cậy: cao về bố cục và đo; trung bình về DQ-1..4 (chờ BA/PO).

## Lịch sử
| v1.00 | 2026-12-28 | tạo: 3 màn × 3 khổ × 22 trạng thái (66 ảnh), mockup HTML, bảng đo, bàn giao Will/Hank, DQ-1..4 | (Designer) Dom K-251228-SOC-D |
