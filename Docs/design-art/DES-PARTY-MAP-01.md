# DES-PARTY-MAP-01 · Sảnh tổ đội theo bản đồ: thẻ bạn có bản đồ, 👑 đội trưởng, nút 🚀, thẻ phòng đang chơi, "Vào cùng"
Phiên bản: v1.00 · 2026-12-26 · (Designer) Dom (DES-1) · thẻ K-251226-45 (REL-0.4.2) · khung cho cả 2 đợt

Nguồn đã đọc (26/12/2026, nhánh `feat/0.4.2`): `Docs/platform/PARTY-MAP-PLAN.md` v1.00 §2.B1, §2.B2, §2.C, §4 #1 · `Docs/product/stories/US-BACKLOG.md` v1.09 US-PARTY-25/26 (AC-PARTY-25-1..9, 26-1..7) · `.claude/DECISIONS.md` PARTY-MAP-01 (12:45), PARTY-MAP-02 (12:52) · `Docs/design-art/DES-NET-01.md` v1.00 (chip chế độ, dải màu, quy ước màu) · `src/ui/lobby.tsx` (`MemberRow`, `MapBadge`, `RoomGrid`, `.lb-bottom`; chỉ đọc) · `src/ui/lobby.css`, `src/ui/lobbyNet.css`, `src/ui/styles.css :root` · ảnh vùng `public/ui/regions/*.webp` (288×192) · `src/content/data/regions.json` (tên + `gateColor`).
Mockup: `Docs/design-art/des-party-map-01/` (6 khung × 2 cỡ). Dựng bằng HTML dùng **chính CSS sảnh hiện có** (`lobby.css` + `lobbyNet.css` + biến `:root`) + font thật (Baloo 2, Be Vietnam Pro) + chân dung atlas `icons_portraits@2x` + ảnh vùng thật; chụp Chromium ×2. Khung 932×430 có dải đỏ nhạt = vùng an toàn thử `--sa-l/r 47`, `--sa-b 21`.

## 1. Khung (mockup)
| # | Khung | Tệp (667×375 · 932×430) | Đợt | AC |
|---|---|---|---|---|
| F1 | Sảnh **đội trưởng**, 3 bé (Kem 📡) | `1-host-team-*.png` | 1 | 25-2, 25-4, 25-9, 26-1 |
| F2 | Đội trưởng **một mình**: 🚀 mờ + huy hiệu 👤+ | `2-host-alone-*.png` | 1 | 25-3 |
| F3 | Sảnh **khách** (Internet): chip "👑 ➜ [bản đồ] 🔒" khoá; bạn vừa vào chưa có bản đồ | `3-guest-*.png` | 1 | 25-1, 25-6, 25-9, 26-1, 26-5 |
| F4 | Danh sách phòng LAN: phòng sảnh / phòng **đang chơi** 🎮 + bản đồ / phòng đầy 🚫 | `4-rooms-wave1-*.png` | 1 | 26-2, 26-3, 26-7 |
| F5 | Danh sách phòng LAN Đợt 2: thẻ đang chơi có nút **🤝 Vào cùng**; đội đang đánh boss = nút mờ 💀 | `5-rooms-wave2-*.png` | 2 (0.4.3) | PLAN §2.B2 |
| F6 | Khách vào phòng đang chơi (Đợt 2): ⏳ thay bằng 🎮 + bản đồ của đội + nút **🤝 Vào cùng** | `6-room-jip-*.png` | 2 (0.4.3) | PLAN §2.B2 |

Đo trên cả 12 ảnh (script chụp, `scrollHeight − clientHeight`, phần tử tràn khung, phần tử chạm < 44 px): **cuộn 0 · tràn 0 · nút < 44 px: 0** ở cả 667×375 và 932×430 (có `--sa-*` thử).

## 2. Thành phần và hành vi

### 2.1 Thẻ bạn (`MemberRow`, thay `MapBadge` 🗺 28 px)
Thứ tự trong hàng 52 px: `[chân dung 40 + 👑 góc trái trên nếu là đội trưởng] [tên] [⭐ nếu là mình] [ảnh bản đồ 54×36] [vòng trạng thái Ø 34]`.
- **Ảnh bản đồ**: `public/ui/regions/<id>.webp` làm nền `cover`, viền 3 px màu `gateColor` của vùng (màu là kênh nhận biết chính vì ảnh nhỏ; ảnh là kênh phụ). Chưa có bản đồ (bạn vừa vào, chưa đồng bộ ≤ 1 s) → ô viền đứt + 🗺 mờ 50 %.
- **👑**: luôn ở góc chân dung đội trưởng (20 px, đổ bóng), độc lập với trạng thái → khi chuyển chủ phòng (PARTY-14) vương miện **nhảy sang** chân dung mới, không đổi chỗ hàng.
- **Vòng trạng thái** (chỉ icon, không chữ, AC-26-1): ⏳ viền `--gold` = đang chờ ở sảnh · 🟢 viền `--lime` = đang trong ván · 📡 viền `--orange` = mất sóng (cả hàng mờ 60 %, viền đứt — giữ `.lb-member.away`; ảnh bản đồ xám 70 %).
- Bỏ ✅ Sẵn sàng (AC-25-2). Bỏ 🔀 "khác bản đồ" trong sảnh theo đội trưởng; **chỉ giữ 🔀 cho khách máy cũ** không tự theo (AC-25-7, PARTY-MAP-02).
- Nút đổi đồ (`trade-open-*`, DES-BAG-01) giữ nguyên chỗ cuối hàng khi có; khi có nút đổi đồ thì ảnh bản đồ thu còn 44×30 để hàng không tràn (667 px: hàng rộng ≈ 330 px).

### 2.2 Thanh đáy của **đội trưởng**
- **Chọn bản đồ**: thay nút 🗺 48 px bằng ô ảnh vùng 56×48 (viền `gateColor`), `role="radio"`; ô đang chọn: viền trắng ngoài 3 px + dấu ✓ tròn `--lime` góc phải trên. Chỉ hiện vùng đã mở (`regions` như hiện nay). Tối đa 5 ô + 🚀 260 px = 580 px, vừa 667.
- **🚀 Bắt đầu** (giữ `lb-btn big primary`):
  - Có ≥ 1 bạn đang nối → sáng, chạm → đếm 3-2-1 cho mọi bạn đang nối (bạn 📡 không chặn, AC-25-4).
  - **Một mình** → mờ 45 % + xám 60 %, `aria-disabled="true"` (vẫn focus được để đọc tên), huy hiệu nhỏ **👤+** góc phải trên = "cần thêm bạn"; chạm: rung nhẹ + đọc "Chờ bạn vào nhé" (tắt rung khi giảm chuyển động). Có bạn vào → sáng ngay (AC-25-3).
  - Đang đếm 3-2-1: mọi ô bản đồ `disabled` + 🔒 nhỏ trên ô đang chọn (AC-25-6); 🚀 ẩn sau lớp đếm (`lb-count` như hiện nay).

### 2.3 Thanh đáy của **khách**: chip "theo 👑"
- Thay toàn bộ dãy chọn bản đồ + nút Sẵn sàng bằng **một chip khoá** ≥ 150×56: viền 3 px `--gold`, nền `--gold` 12 % trên `--card`; nội dung `👑 ➜ [ảnh bản đồ của đội trưởng 62×42] 🔒`.
- Chạm: không đổi gì (AC-25-1), rung nhẹ + đọc "Đội trưởng chọn bản đồ". Đội trưởng đổi bản đồ → ảnh trong chip đổi trong ≤ 1 s (chuyển mờ 150 ms; giảm chuyển động: đổi ngay).
- Đội trưởng chưa chọn bản đồ → ô ảnh viền đứt 🗺 (như thẻ bạn trống).
- Khách máy cũ (v4 trước đợt này, không tự theo): giữ giao diện cũ của họ; trên máy đội trưởng hàng của khách đó có 🔀 (AC-25-7).

### 2.4 Thẻ phòng LAN (`RoomGrid` → `lb-card`) — Đợt 1
- Phòng **ở sảnh** (không `p`): như cũ.
- Phòng **đang chơi** (`RoomCard.p` = true, có `r`): viền `--lime`, nền = ảnh vùng phủ gradient tối từ 46 % xuống để số mã + chân dung đọc rõ; góc trái trên nhãn **🎮** (viền `--lime`, nền đen 67 %); góc phải trên ảnh bản đồ 42×28 viền `gateColor`. Số người ●●○ như cũ.
- Chạm thẻ đang chơi (Đợt 1): vào phòng ở dạng chờ như hiện nay (⏳ "đội đang chơi", AC-26-3); khi ván kết thúc / mở khoá → thẻ mất 🎮 và nền ảnh.
- `RoomCard` không có `r` (chủ phòng máy cũ) → phòng khoá **không** hiện trong danh sách như trước (AC-26-4).
- Số mã trong thẻ thu 16 px (ô 16 px tối thiểu) để 4 số vừa thẻ ~125 px ở 667 (bản hiện tại 22 px tràn mép thẻ khi lưới 3 cột hẹp).
- Internet: không có danh sách (AC-26-5) → không có khung này.

### 2.5 "Vào cùng" — Đợt 2 (0.4.3, vẽ sẵn)
- **Trên thẻ phòng** (F5): dưới ●●○ có nút **🤝 Vào cùng** ≥ 120×44 (nền `primary`). Đội đang đánh boss → nút mờ + 💀 thay chữ, `aria-disabled`; đội đủ 3 → thẻ `full` 🚫 như cũ.
- **Trong phòng** (F6, thay khối `lobby-waiting` ⏳): `🎮 + ảnh bản đồ của đội 84×56` + nút lớn **🤝 Vào cùng** ≥ 220×60. Hàng bạn trong ván có 🟢, mình có ⏳. Chạm → spinner trên nút ≤ 5 s → vào ván; bị từ chối (boss / máy v4 trong ván / đủ 3) → nút mờ + icon lý do (💀 / 📱✖ / 🚫), toast trung tính, không chữ dài.

## 3. Ma trận trạng thái × thành phần
| Thành phần | Bình thường | Chưa có dữ liệu | Mờ / khoá | Lỗi / rớt | Đang đổi | Một mình / rỗng |
|---|---|---|---|---|---|---|
| Ảnh bản đồ trên thẻ bạn | ảnh vùng + viền `gateColor` | viền đứt 🗺 50 % (≤ 1 s sau khi vào) | — | bạn 📡: ảnh xám 70 % | đổi ảnh, mờ 150 ms (tắt khi giảm chuyển động) | — |
| 👑 | trên chân dung đội trưởng | — | — | đội trưởng rớt: 👑 chuyển sang chủ mới (PARTY-14) | — | đội trưởng một mình vẫn có 👑 |
| Vòng trạng thái | ⏳ sảnh · 🟢 trong ván | ⏳ | — | 📡 viền cam, hàng mờ đứt | — | ô trống ⬜ đứt |
| Ô chọn bản đồ (đội trưởng) | ảnh + viền; đang chọn: viền trắng + ✓ | chỉ Rừng (chưa mở vùng nào) → ẩn dãy như hiện nay | đang đếm: `disabled` + 🔒 | — | ✓ nhảy ô | vẫn chọn được |
| 🚀 Bắt đầu | sáng | — | một mình: mờ + 👤+, `aria-disabled` | đội trưởng rớt lúc đếm: đếm huỷ, về sảnh (AC-25-5) | đếm 3-2-1 phủ | mờ |
| Chip "theo 👑" (khách) | 👑 ➜ ảnh 🔒 viền vàng | ô ảnh đứt 🗺 | luôn khoá (chạm = đọc nhắc) | đội trưởng rớt: chip đổi sang bản đồ của đội trưởng mới; nếu mình thành đội trưởng → chip đổi thành dãy chọn + 🚀 | ảnh đổi ≤ 1 s | — |
| Thẻ phòng LAN | như cũ | không có `r` khi khoá → không hiện (máy cũ) | đầy: 🚫 mờ | `r` sai dạng → như phòng không bản đồ (AC-26-6) | ván kết thúc → bỏ 🎮 | `rooms-empty` như DES-NET-01 |
| Thẻ phòng đang chơi | viền lime + nền ảnh + 🎮 + ảnh bản đồ | — | Đợt 2: boss → 🤝 mờ 💀 | — | — | — |
| Khối "Vào cùng" (Đợt 2) | 🎮 + ảnh + 🤝 sáng | — | boss 💀 / máy cũ 📱✖ / đủ 🚫 | nối hỏng → khung lỗi 8 của DES-NET-01 | spinner ≤ 5 s | — |

## 4. Token (không thêm biến màu)
- Màu: `--gold` (👑, chip theo đội trưởng, ⏳), `--lime` (🟢, thẻ đang chơi, ✓ chọn), `--orange` (📡), `--line` (viền mặc định), `--card`, `#1a1d3d` nền ô ảnh (giá trị `.slot` sẵn có), `gateColor` từ `regions.json` cho viền ảnh vùng.
- Chữ: `--font-title` 800 cho chip / nút; `--font` cho tên. Kích thước: ảnh bản đồ thẻ bạn 54×36 (44×30 khi có nút đổi đồ), ô chọn 56×48, chip ảnh 62×42, thẻ phòng 42×28, khối Vào cùng 84×56. Vòng trạng thái Ø 34. Bo 9–14 px như `lb-*`.
- Vùng an toàn: giữ padding `.lobby` (`max(8|10px, var(--sa-*))`); không phần tử nào định vị tuyệt đối ngoài `.lobby`.
- Giảm chuyển động: tắt mờ chuyển ảnh, tắt rung; giữ đổi màu viền khi focus.

## 5. Selector / accessible name (cho Will — K-48 đội trưởng, Charlie — B1-UI; QC Tiara/June)
| Phần tử | role | Tên truy cập | testid (đề xuất) |
|---|---|---|---|
| Hàng bạn | group | `<tên>, <bản đồ>, <trạng thái>` (vd. `Kem, Rừng Đom Đóm, mất sóng`); ẩn tên → `Bạn 2` | giữ `member-<seat>` + `data-state="wait|play|away"`, `data-host="0|1"` |
| Ảnh bản đồ của bạn | img | tên vùng (`Rừng Đom Đóm`) / `Chưa chọn bản đồ` | giữ `member-map-<seat>` + `data-region` |
| 👑 | img | `Đội trưởng` | `member-crown-<seat>` |
| Vòng trạng thái | img | `Đang chờ ở sảnh` / `Đang trong ván` / `Mất sóng` | giữ `member-status-<seat>` (nội dung ⏳/🟢/📡) |
| 🔀 khách máy cũ | img | `Khác bản đồ với đội trưởng` | giữ `member-split-<seat>` |
| Dãy chọn bản đồ | radiogroup | `Chọn bản đồ cho cả đội` | `lobby-regions` |
| Ô bản đồ | radio | tên vùng; `aria-checked` | giữ `lobby-region-<id>` (+ `disabled` khi đếm) |
| 🚀 | button | `Bắt đầu cho cả đội` / `Bắt đầu: cần thêm bạn` (`aria-disabled="true"`) | giữ `lobby-start` + `data-alone="0|1"` |
| Chip theo đội trưởng | img | `Theo đội trưởng: <bản đồ>` | `lobby-follow` + `data-region` |
| ✅ Sẵn sàng | — | **bỏ** ở sảnh theo đội trưởng | `lobby-ready` không còn (test cũ đổi theo AC-25-2) |
| Thẻ phòng | button | `Phòng <mã>` / `Phòng <mã>, đang chơi ở <bản đồ>` | giữ `room-card-<mã>` + `data-playing="0|1"`, `data-region` |
| 🎮 trên thẻ phòng | img | `Đang chơi` | `room-playing-<mã>` |
| 🤝 trên thẻ phòng (Đợt 2) | button | `Vào cùng` / `Vào cùng: đội đang đánh boss` | `room-join-<mã>` + `data-reason="boss|old|full"` khi mờ |
| Khối chờ / Vào cùng trong phòng | — | — | giữ `lobby-waiting` + `data-region` |
| 🤝 trong phòng (Đợt 2) | button | `Vào cùng đội ở <bản đồ>` | `lobby-jip` + `data-reason` khi mờ |

## 6. Việc cho Dev (ước lượng, theo PLAN §4)
| # | Việc | Ai (thẻ PLAN) | Tệp | Giờ |
|---|---|---|---|---|
| PM-UI-1 | `RegionThumb` (ảnh vùng + viền `gateColor`, trạng thái rỗng) thay `MapBadge`; vòng trạng thái; 👑 trên chân dung | Charlie (#5) | `lobby.tsx`, `lobby.css` | 1,5 |
| PM-UI-2 | Thẻ phòng đang chơi (🎮 + nền ảnh + ảnh bản đồ), số mã 16 px | Charlie (#5) | `lobby.tsx` `RoomGrid`, `lobby.css` | 1 |
| PM-UI-3 | Dãy chọn bản đồ dạng ảnh (radio), khoá khi đếm; 🚀 mờ một mình + 👤+; chip "theo 👑" cho khách; bỏ `lobby-ready` | Will (#4) | `lobby.tsx` `.lb-bottom`, `lobby.css` | 1,5 |
| PM-UI-4 (Đợt 2) | Nút 🤝 trên thẻ phòng + khối Vào cùng trong phòng, trạng thái mờ có lý do | Will (#9) | `lobby.tsx` | 1,5 |
| PM-UI-5 | e2e 667×375 + 932×430: không cuộn, nút ≥ 44, `data-state` / `data-host` / `data-alone` / `data-playing` | Will + Charlie | `tests/e2e/lan_lobby*.spec.ts`, `party_leader.spec.ts` | 1 |
Không cần asset mới (ảnh vùng đã có trong `public/ui/regions/`, emoji 👑🎮🤝 như phần còn lại của sảnh).

## 7. DQ (mặc định đề xuất, không chặn Dev)
| Mã | Câu hỏi | Mặc định đề xuất | Người chốt |
|---|---|---|---|
| DQ-PM-01 | Ảnh vùng 54×36 có đủ phân biệt vùng không (ảnh là cảnh mê cung nhỏ)? | **Viền `gateColor` là kênh chính**, ảnh là phụ; nếu thử với bé thấy khó → đổi sang icon vùng riêng (thuộc ICON-01, K-251226-43) | PO (Mia) / Dom |
| DQ-PM-02 | Trạng thái "chờ ở sảnh" dùng ⏳ (trùng ⏳ "đội đang chơi" cũ)? | **Giữ ⏳** cho chờ ở sảnh (bé đã quen); khối "đội đang chơi" chuyển sang 🎮 + ảnh bản đồ (F6) nên không còn trùng | PO (Mia) |
| DQ-PM-03 | Chạm 🚀 mờ khi một mình: im hay đọc nhắc? | **Rung nhẹ + đọc "Chờ bạn vào nhé"** (như thẻ mờ DES-NET-01) | PO (Mia) |
| DQ-PM-04 | Đội trưởng có thấy số giây đếm ngược ân hạn 150 s của bạn 📡 không? | **Không** (chỉ 📡), tránh chữ/số thừa; mất 150 s → hàng trống | PO (Mia) |

## Căn cứ quyết định
- Đã đọc: PLAN v1.00, AC-PARTY-25/26 (v1.09), PARTY-MAP-01/02, DES-NET-01 v1.00, `lobby.tsx` + CSS sảnh (26/12).
- Phương án: (1) **ảnh vùng thật + viền `gateColor`** trên thẻ bạn / ô chọn / chip (chọn — không cần asset, nhận ra ngay vùng mình từng chơi); (2) giữ 🗺 tô viền như hiện nay — rẻ nhất nhưng 5 vùng chỉ khác màu viền 3 px, khó với bé; (3) vẽ icon vùng riêng — đẹp nhất, nhưng cần thêm vào bộ ICON-01 (K-43), để sau nếu DQ-PM-01 cần.
- 👑 đặt trên chân dung (không chiếm ô trạng thái) để đội trưởng vẫn hiện được ⏳/🟢/📡 riêng — đáp ứng AC-26-1 (3 trạng thái + 👑) mà không phải chọn một.
- Giả định TẠM: emoji 👑🎮🤝💀 dùng như phần còn lại của sảnh (tin cậy cao); ảnh vùng `webp` 288×192 tải đủ nhanh vì đã có trong bộ đệm PWA (tin cậy vừa — Dev kiểm `sw.template.js` có liệt kê `ui/regions`).
- Độ tin cậy chung: cao cho Đợt 1 (bám đúng CSS và testid hiện có); trung bình cho Đợt 2 (giao thức v5 có thể đổi lý do từ chối).

## Lịch sử
- v1.00 · 2026-12-26 · Tạo mới: 6 khung × 2 cỡ (đội trưởng 3 bé / một mình, khách chip theo 👑, danh sách phòng Đợt 1 / Đợt 2, Vào cùng trong phòng), thành phần thẻ bạn có ảnh bản đồ + 👑 + vòng trạng thái, thanh đáy đội trưởng / khách, thẻ phòng đang chơi, ma trận trạng thái, token, 15 selector, 5 việc Dev, 4 DQ · (Designer) Dom (DES-1) · K-251226-45
