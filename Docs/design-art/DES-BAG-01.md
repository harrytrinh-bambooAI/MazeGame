# DES-BAG-01 · Balo búp bê giấy + icon và lối vào "Chơi cùng" mọi lúc
Phiên bản: v1.01 · 2026-12-26 · (Designer) Dom · thẻ K-251226-02, K-251226-13 · nguồn: Harry 26/12; DECISIONS DES-01; PO-DECISIONS v1.34 (PM-2, PD-477); US-BACKLOG v1.08 (AC-PARTY-23)

Nguồn đã đọc (bản mới nhất trên nhánh `fix/0.4.1`, 26/12): `src/ui/base.tsx` (BagTab), `src/ui/screens.tsx` (Journey :320, Pause :780, Accounts :596), `src/app/App.ts` (`quitToTitle`, `restGoVillage`), `src/content/data/slots.json`, `src/domain/items/items.ts` (`EQUIP_SLOTS`), `src/content/data/classes.json`, `src/ui/styles.css` (`:root`), `Docs/platform/MULTIPLAYER.md` §3. Ảnh "hiện tại" chụp mới 26/12 00:25 (dev :5242, Playwright headless); ảnh cũ ở `test-results-touch/` (13/12) **không dùng** vì cũ hơn code.

## 1. Balo hiện tại và điểm chưa đẹp

| Ảnh | Mô tả |
|---|---|
| `des-bag-01/now-667-bag.png` | 667×375, nhóm Trang bị |
| `des-bag-01/now-667-bag-worn.png` | 667×375, "Đang mặc" |
| `des-bag-01/now-932-bag.png` · `now-932-bag-worn.png` | 932×430 |
| `des-bag-01/now-667-pause.png` · `now-932-pause.png` | bảng Tạm dừng hiện tại |

Điểm chưa đẹp:
1. **Không thấy nhân vật**: 10 ô trang bị xếp lưới 5×2 vuông vức, bé không biết "mũ đội ở đâu, giày ở đâu" — không có cảm giác "mặc đồ cho anh hùng".
2. Ô trống mờ 55 % cả ô → trông như bị khoá; ô có đồ và ô trống khác nhau quá ít.
3. Ở điện thoại "Đang mặc" là một nhóm riêng (icon 🧍) — trang bị và danh sách đồ **không cùng lúc trên màn**, muốn so phải chạm qua lại.
4. Cột chi tiết bên phải chiếm 1/3 màn nhưng phần lớn thời gian chỉ có "👈 Chạm một món để xem" (khoảng trống chết).
5. Bộ lọc dùng `<select>` (Mọi ô / Mới) — chữ, bé chưa biết đọc không dùng được; danh sách đồ là dòng chữ dài thay vì lưới icon.
6. Chỉ số là chữ ("Phòng thủ", "Tốc độ"); tên nội tại màu vàng dài chiếm chỗ.
7. Không có màu riêng theo nhân vật → balo Bơ / Sữa / Kem giống hệt nhau, thiếu chất "anh hùng".

## 2. Spec búp bê giấy

### 2.1 Bố cục (mockup: `des-bag-01/mock-667-*.png`, `mock-932-*.png`)

| Vùng | 667×375 | 932×430 | Ghi chú |
|---|---|---|---|
| Thanh đầu | cao 40, rộng toàn màn | cao 44 | ◀ (quay lại, 44×32), chấm màu nghề + chữ cái tên, `Tên · Nghề · Cấp`, vàng, ✕ Đóng (50×32 → vùng chạm 44 nhờ padding) |
| Khung búp bê | x 8 → 308 (rộng 300), y 48 → H−30 | x 8 → 388 (rộng 380), y 52 → H−30 | viền `--line` 2 px, bo 14; quầng sáng màu nghề (radial, blur 40, alpha ~0.43) sau hình |
| Hình nhân vật | cao = khung − 40, căn giữa ngang, đỉnh cách khung 12 | như trên | sprite `idle_down/00` @2x (xem 2.2); vòng sàn elip cyan dưới chân |
| Ô trang bị | 48×48, 2 cột × 5, khoảng dọc đều (~10) | 56×56 | cột trái cách mép khung 10; cột phải cách mép phải 10 |
| Dải chỉ số | y H−26, cao 20, dưới khung búp bê | như trên | ❤ HP · 💧 Mana (icon `icons_core` heart/mana) · ATK · DEF · SPD (nhãn 9 px + số 13 px) |
| Hàng nhóm | x 316 → 659, 7 ô icon 44×44, cách 4 | ô 48×48 | ⚔ Trang bị · 🧪 Vật phẩm · 📖 Sách · 🪵 Nguyên liệu · ⭐ Yêu thích · 🧾 Đã bán · 💰 Tự bán (bỏ nhóm "Đang mặc": búp bê luôn hiện) |
| Lưới đồ | 6 cột ô 44, cách 6, dưới hàng nhóm 10 | 5 cột ô 48 | viền màu độ hiếm; ▲ xanh lá góc phải = "Phù hợp hơn"; chỉ lưới này cuộn bên trong (trang không cuộn dọc) |
| Chi tiết món | **thay chỗ lưới** (tấm trượt từ phải, cùng khung lưới) | **cột riêng** bên phải lưới (x≈708 → 924) | icon 48/56 viền độ hiếm, tên màu độ hiếm, Cấp, 3 dòng so sánh ▲▼ (xanh/đỏ), nút **Mặc** (cam, ≥44 cao) + **Bán** (icon vàng); ◀ hoặc chạm lại ô để đóng |

Vùng an toàn: mọi toạ độ trên tính **bên trong** `padding: var(--sa-t) var(--sa-r) var(--sa-b) var(--sa-l)` của khung balo (giữ như hiện nay). Ở 667 nếu `--sa-l`/`--sa-r` > 0 (tai thỏ ngang ~44): khung búp bê co lại theo chiều rộng còn lại; hình nhân vật giữ cao, ô giữ 48 (không xuống dưới 44). Không có thanh cuộn dọc trang ở 667×375 và 932×430 (đã kiểm bằng toán: 40 + 8 + 5×48 + 4×10 + 30 ≈ 358 < 375).

### 2.2 Nhân vật theo người đang chơi

| Nhân vật | Nghề (`classId`) | Atlas (giới tính theo `HERO_PRESET`, đổi theo `c.gender`) | Màu nghề (`classes.json`) | Vũ khí khởi đầu |
|---|---|---|---|---|
| Bơ | Xạ thủ `ranger` | `ranger_m` (nữ: `ranger_f`) | `#2E8B57` | bow (2 tay → ô Khiên khoá) |
| Sữa | Hộ vệ `guardian` | `guardian_m` (`guardian_f`) | `#2F6BFF` | sword |
| Kem | Pháp sư `mage` | `mage_f-0` (`mage_m-0`) | `#6A3DE8` | wand |

Frame: `idle_down/00` (tĩnh; nếu không bật Giảm chuyển động có thể chạy vòng `idle_down/00..03` 6 fps). Lấy bằng `AtlasSprite` có sẵn (`src/ui/atlasSprite.tsx`), không thêm asset mới. Tên atlas = `${classId}_${gender==='female'?'f':'m'}` (mage có hậu tố `-0`: dùng manifest như `Icon` đang làm).

### 2.3 Toạ độ ô theo slot (dùng đúng 10 ô của `EQUIP_SLOTS`; `pet` không vào búp bê)

Quy tắc chia bên (cố định cho cả 3 nhân vật, để bé nhớ chỗ): **trái** = Mũ · Áo · Khiên · Quần · Giày; **phải** = Dây chuyền · Bao tay · Vũ khí · Nhẫn · Dây lưng. Thứ tự trên → dưới khớp độ cao bộ phận nên dây nối không cắt nhau (trừ Dây lưng, đi chéo vào eo).

Toạ độ góc trên-trái ô (px, gốc = góc trên-trái khung búp bê) và điểm neo trên thân (phân số theo hộp hình nhân vật: x từ trái, y từ đỉnh):

| Slot (`id` · tên) | 667: ô 48 (x, y) | 932: ô 56 (x, y) | Điểm neo (x, y) | Bộ phận |
|---|---|---|---|---|
| `helmet` · Mũ | 10, 8 | 10, 8 | .50, .10 | đầu |
| `armor` · Áo | 10, 66 | 10, 77 | .50, .40 | ngực |
| `shield` · Khiên | 10, 124 | 10, 146 | .22, .52 | tay trái (phía màn trái) |
| `pants` · Quần | 10, 182 | 10, 215 | .40, .76 | đùi |
| `boots` · Giày | 10, 241 | 10, 284 | .38, .95 | bàn chân |
| `necklace` · Dây chuyền | 242, 8 | 314, 8 | .50, .27 | cổ |
| `gloves` · Bao tay | 242, 66 | 314, 77 | .80, .50 | bàn tay phải |
| `weapon` · Vũ khí | 242, 124 | 314, 146 | .86, .42 | vũ khí cầm tay |
| `ring` · Nhẫn | 242, 182 | 314, 215 | .80, .56 | ngón tay |
| `belt` · Dây lưng | 242, 241 | 314, 284 | .55, .60 | eo |

Công thức (để Dev không chép số cứng): `gap = (khungCao − 16 − 5·S) / 4`; `y_i = 8 + i·(S + gap)`; `x_trái = 10`, `x_phải = khungRộng − 10 − S`. Dây nối: đoạn ngang 12 px từ cạnh ô rồi thẳng tới điểm neo; chấm neo Ø8. Khung búp bê ở 667 cao ≈ 297 → gap ≈ 10,25.

### 2.4 Trạng thái ô

| Trạng thái | Nền | Viền | Nội dung | Dây nối / chấm neo |
|---|---|---|---|---|
| Trống | `#1a1d3d` | `--line` 2 px | icon slot (`icons_items/<slot>`) 60 % cỡ ô, alpha 0.35; dấu `+` cyan góc dưới-phải | `--line`, chấm `--muted` alpha .55 |
| Có đồ | `--card` | **màu độ hiếm** 3 px (`rarities.json`) | icon món 78 % cỡ ô (`itemIconFrame`), Sparkle giữ nguyên | `--cyan` + chấm cyan |
| Đang chọn | như có đồ / trống | thêm vòng ngoài `--cyan` 3 px cách 4 px; nhịp sáng 1,2 s (tắt khi Giảm chuyển động) | — | — |
| Khoá (Khiên khi vũ khí 2 tay, `shieldLocked`) | `#1a1d3d` | `--line` 2 px **nét đứt** (giữ `.slot.locked`) | icon khiên alpha .3 + ổ khoá vàng `--gold` góc dưới-phải (không chữ "2 tay") | `--line` |
| Mới nhận / có đồ tốt hơn cho ô này | như hiện trạng | — | ▲ xanh `--lime` góc trên-phải ô (dùng `isRecommended`) | — |

Hành vi chạm:
- Ô **có đồ** → mở chi tiết món đang mặc (nút **Tháo** thay nút Mặc).
- Ô **trống** → lọc lưới đồ theo slot đó (`filter.slot = slot`), hiện chip lọc `[icon] Quần ✕` dưới lưới; món khác ô mờ 25 %. Chạm ✕ hoặc chạm lại ô = bỏ lọc. (Thay `<select>` "Mọi ô" — bé không cần đọc.) Ảnh: `mock-667-ranger-filter.png`.
- Ô **khoá** → rung nhẹ + bong bóng icon (cung 2 tay → 🚫 khiên) 1,5 s.
- Món trong lưới → chi tiết; **Mặc** xong: icon bay vào ô trên búp bê (200 ms, tắt khi Giảm chuyển động), dây nối chuyển cyan.
- Bàn phím / tay cầm: thứ tự `data-nav` = cột trái trên→dưới, cột phải trên→dưới, rồi hàng nhóm, rồi lưới. Tab vẫn đóng balo trong mê cung (giữ nguyên).

### 2.5 Ma trận trạng thái khối (data × UI)

| Khối | Có data | Rỗng | Quá dài | Lỗi / đang tải |
|---|---|---|---|---|
| Búp bê | 1–10 ô có đồ | cấp 1 chỉ có vũ khí khởi đầu → 9 ô trống có `+` (`mock-667-mage-empty.png`) | — | atlas chưa tải: hiện `icons_portraits/<class>_<gender>` phóng to giữa khung |
| Lưới đồ | ô icon | icon balo rỗng mờ + (đọc to) "Trống" | >36 món: nút "Xem thêm" ở cuối lưới như hiện nay (`PAGE`) | — |
| Tên món | ≤ 1 dòng | — | cắt `…` 1 dòng ở cột chi tiết | — |
| Chỉ số | 5 số | — | số ≥ 10 000: `fmt` hiện tại (1,2 N) | — |
| Bộ / nội tại | dòng nhỏ trong chi tiết món + biểu tượng ⭐n/6 nhỏ trên khung búp bê (góc trên-giữa) | ẩn | — | — |

### 2.6 Token (dùng lại, không thêm biến màu mới)
`--bg #14122b` nền · `--card #222750` ô có đồ · `--line #2f3566` viền/dây trống · `--cyan #2de2ff` chọn/dây có đồ · `--orange #ff7a1a` nút Mặc · `--gold #ffd23f` vàng/ổ khoá · `--lime #9bff3c` ▲ tốt hơn · `--muted #c9c6e0` nhãn. Màu nền ô trống `#1a1d3d` = màu `.slot` hiện có (`#1c2045`, chấp nhận dùng giá trị cũ). Màu nghề + màu độ hiếm đọc từ content (`classes.json`, `rarities.json`). Font: `--font-title` cho tên, `--font` cho số. Bo góc ô 10, khung 14.

### 2.7 Accessible name / selector (cho test)
| Phần tử | role | Tên truy cập | testid |
|---|---|---|---|
| Ô trang bị | button | `<tên slot>: <tên món>` hoặc `<tên slot>: trống` / `Khiên: khoá` | `doll-slot-<slotId>` |
| Khung búp bê | group | `Trang bị của <tên>` | `bag-doll` |
| Chip lọc | button | `Bỏ lọc <tên slot>` | `bag-slot-filter` |
| Ô đồ trong lưới | button | tên món | giữ `.item-line` → đổi thành `bag-item` |
| Nút Mặc / Tháo | button | Mặc / Tháo ra | giữ `equip` |

## 3. Icon "Chơi cùng" + nút vào mọi lúc

### 3.1 Icon
`des-bag-01/icon-choi-cung.png` (bảng so sánh), `icon-choi-cung-256.png` (bản chân dung), `icon-choi-cung-glyph-96.png` (bản glyph).
- Ý: **3 bé anh hùng đứng cạnh nhau + sóng Wi-Fi phía trên** = "các bạn chơi cùng qua mạng". Ba màu đúng 3 nghề (xanh lá Bơ, xanh dương Sữa ở giữa cao hơn, tím Kem), sóng `--cyan`.
- Hai bản: **chân dung** (dùng `icons_portraits`, ≥ 96 px: sảnh, thẻ hướng dẫn) và **glyph** (đầu tròn + kính visor cyan, ≥ 32 px: chip, nút). Ngầu kiểu đội siêu nhân, không mặt cười dễ thương.
- Thay ở: chip `journey-party` (`screens.tsx:320`), nút `open-lobby` (`screens.tsx:596`, giữ "↩" khi `hasSavedSeat()`), tiêu đề sảnh `lobby.tsx`. Không còn dùng emoji 👥.
- Cách làm: một SVG nội tuyến (component `CoopIcon` trong `icons.tsx`, props `size`) cho bản glyph; bản chân dung ghép 3 `Icon atlas="icons_portraits"` trong vòng tròn bằng CSS. Không cần asset mới.

### 3.2 Chỗ đặt nút (đề xuất chọn: bảng Tạm dừng)
Mockup: `des-bag-01/mock-667-pause-choi-cung.png`, `mock-932-pause-choi-cung.png`.
- **Bảng Tạm dừng**: nút lớn "Chơi cùng" (icon glyph 48 + chữ, viền `--cyan` 3 px, cao 56) ngay dưới "Chơi tiếp", cạnh "Cài đặt". Bé đã quen ⏸ (nút HUD luôn có); không thêm nút vào HUD vì HUD điện thoại đã chật và dễ bấm nhầm khi đánh.
- Phương án bỏ: nút riêng trên HUD (chật, chạm nhầm giữa trận); trong balo (sai chỗ, balo là đồ đạc).
- Ẩn nút khi: đang ở ván chơi chung (đã có đội), đang đua (`race`), đang cảnh truyện / ending.
- **Đang đánh boss: nút hiện nhưng MỜ** (alpha 0.4, viền `--line` thay `--cyan`, `aria-disabled="true"`), chạm không tác dụng, chỉ rung nhẹ + bong bóng icon 👑🚫 1,5 s (không chữ). Không vào sảnh giữa trận boss (DECISIONS DES-01, DQ-02 đã chốt). Hết trận boss (thắng / thua / rời) nút sáng lại.

### 3.3 Luồng (đang trong mê cung)
1. Bé chạm ⏸ → bảng Tạm dừng (đồng hồ mê cung đã dừng — như hiện nay).
2. Chạm **Chơi cùng** → **không hỏi xác nhận** (không mất gì): app gọi `saveNow`, ghi giờ chơi, đóng lượt hiện tại như `quitToTitle` nhưng **không** về màn tiêu đề → mở thẳng `LobbyHost` với `region` = vùng của mê cung đang chơi. Thanh đầu sảnh hiện dòng icon "💾 ✓" 2 s (đã lưu).
3. Sảnh (như `MULTIPLAYER.md` §3): **Tạo phòng** (nhận mã phòng, chờ bạn, 🚀 khi ≥ 2 bé sẵn sàng) hoặc **Vào phòng** (chạm thẻ phòng / gõ mã). **Độ dài mã theo kiểu mạng (PM-2):** chơi trong nhà **LAN = 4 số** (giữ như bản đang chạy); chơi **qua Internet = 6 số**. Ô nhập mã hiện đúng số ô theo kiểu đang chọn (4 hoặc 6 ô, mỗi ô ≥ 44 px, bàn phím số to), không trộn: ở 667×375 hàng 6 ô = 6×44 + 5×6 = 294 px, vừa một hàng.
4. Lượt mê cung đang dở: **được giữ** (đã có cơ chế `activeMaze` + thẻ "Tiếp tục mê cung đang dở" ở màn Hành trình). Vàng, đồ, cửa/rương/quái đã hạ đã lưu. Ván chơi chung là ván mới, không trộn vào lượt cũ.
5. Thoát sảnh (✕) hoặc chơi chung xong → về màn **Hành trình** của nhân vật, thẻ "Tiếp tục mê cung đang dở" được tự focus → một chạm là vào lại đúng chỗ (điểm an toàn gần nhất).
6. Nhánh lỗi: không có máy chủ LAN / mất mạng → sảnh hiện 📡✖ + nút **Quay lại mê cung** (gọi `resumeMaze`, không qua Hành trình). Phòng đầy → thẻ mờ 🚫 (như hiện nay).

## 4. Việc cho Dev FE

| # | Việc | Tệp | Ước lượng |
|---|---|---|---|
| FE-1 | Component `PaperDoll` (khung, sprite nghề, 10 ô theo bảng 2.3 tính bằng công thức, dây nối SVG, trạng thái 2.4, testid 2.7) | mới `src/ui/paperDoll.tsx` + `paperDoll.css` | 4–5 h |
| FE-2 | `BagTab`: thay cột `.equip-col` bằng `PaperDoll`; bỏ nhóm "Đang mặc" ở điện thoại; dải chỉ số icon; chạm ô trống = lọc slot; bỏ `<select>` slot (giữ sort thành chip icon) | `src/ui/base.tsx` (BagTab, ~l.185–345), `styles.css` (`.slots`, `.compact-bag`) | 3–4 h |
| FE-3 | Lưới đồ icon (thay dòng `ItemLine` trong nhóm Trang bị), chi tiết: tấm trượt ở 667, cột ở ≥ 900 | `base.tsx` (`ItemLine`, `ItemDetail`), `styles.css` | 3 h |
| FE-4 | `CoopIcon` (SVG glyph + bản chân dung) và thay 👥 ở 3 chỗ | `src/ui/icons.tsx`, `screens.tsx:320, :596`, `lobby.tsx` | 1,5 h |
| FE-5 | Nút "Chơi cùng" trong `Pause` + `App.openPartyFromMaze()` (saveNow, flushPlaytime, endRun(false), store `screen` → sảnh với region hiện tại; trở về Hành trình có focus thẻ tiếp tục; nhánh lỗi "Quay lại mê cung") | `screens.tsx` (Pause ~l.780), `src/app/App.ts`, `lobby.tsx` (prop `onBackToMaze`) | 3 h |
| FE-6 | Test: e2e chụp 667×375 + 932×430 cho 3 nghề (không cuộn dọc, ô ≥ 44, `--sa-*`), luồng ⏸ → Chơi cùng → ✕ → tiếp tục; cập nhật selector `bag-worn` trong `mobile_shell.spec.ts`, `coach.tsx` (`equip` sel) | `tests/e2e/*` | 2–3 h |

Tổng ≈ 16–19 h (2–3 ngày một Dev FE). Không đụng `src/sim`, domain giữ nguyên (`EQUIP_SLOTS`, `equip/unequip`, `shieldLocked`, `isRecommended` đã đủ).

## 5. DQ mở (mặc định đề xuất, chờ owner/PO)
| Mã | Câu hỏi | Mặc định đề xuất | Người chốt |
|---|---|---|---|
| DQ-01 | Chạm ô trống: lọc lưới theo slot (đề xuất) hay mở chi tiết rỗng? | **Đã chốt: Lọc lưới** (DES-01) | PO (Mia) |
| DQ-02 | Trong trận boss có cho Chơi cùng? | **Đã chốt: KHÔNG — nút mờ khi đánh boss** (DES-01, §3.2) | Jarvis |
| DQ-03 | Có cần hỏi xác nhận trước khi rời mê cung sang sảnh? | **Đã chốt: Không** (DES-01) | PO |
| DQ-04 | Hình nhân vật có đổi theo đồ đang mặc (skin) không? | **Đã chốt: chưa ở 0.4.1** — sprite gốc; skin bản sau (DES-01) | Harry |

## 6. Ảnh trong `Docs/design-art/des-bag-01/`
- Hiện tại: `now-667-*.png`, `now-932-*.png` (maze, pause, bag, bag-worn).
- Mockup balo: `mock-667-ranger.png`, `mock-667-guardian.png`, `mock-667-mage.png`, `mock-932-ranger.png`, `mock-932-guardian.png`, `mock-932-mage.png` (đang chọn Giày + chi tiết), `mock-667-ranger-filter.png` (chạm ô Quần trống → lọc; Khiên khoá vì cung 2 tay), `mock-667-mage-empty.png` (cấp đầu, gần như trống).
- Chơi cùng: `icon-choi-cung.png`, `icon-choi-cung-256.png`, `icon-choi-cung-glyph-96.png`, `mock-667-pause-choi-cung.png`, `mock-932-pause-choi-cung.png`.
- Mockup vẽ bằng PIL từ atlas thật; chữ trong mockup dùng Arial thay Baloo/Be Vietnam Pro (font thật lấy theo CSS).

## 7. Màn ĐỔI ĐỒ giữa các bé (PD-477, AC-PARTY-23-1..10)
Mockup (6 khung đúng cỡ màn, ghép một tấm): `des-bag-01/trade-667.png` (667×375), `des-bag-01/trade-932.png` (932×430). Vẽ bằng PIL từ atlas thật (`icons_portraits`, `icons_items`, `icons_core/coin`, `rarity_*`); số vàng là số minh hoạ (Kiếm Hiếm, giá shop 300).

### 7.1 Lối vào và nơi hiện
- Nút **Đổi** (icon 2 mũi tên ngược chiều cyan/cam + đồng xu giữa, ≥ 44 px) trên **ô mỗi bạn** ở **sảnh phòng** (chưa đếm 3-2-1) và **màn kết quả** sau ván chung.
- **Ẩn**: n=1 (chơi một mình), Làng / Căn cứ, phụ huynh tắt "Đổi đồ giữa bạn". **Mờ, chạm không tác dụng**: đang đếm 3-2-1 (AC-PARTY-23-1, -10). Không có trong ván / boss / đua (màn đó không có ô bạn).
- Màn đổi đồ là lớp phủ toàn màn trên sảnh / kết quả; thanh đầu: ◀ · chân dung mình · icon Đổi + "Đổi đồ" · 3 chấm bước · 🪙 vàng của mình · ✕ đóng (= huỷ, không mất gì).

### 7.2 Luồng (6 khung trong mockup)
| Khung | Ai thấy | Nội dung | Chạm |
|---|---|---|---|
| 1 Chọn bạn + món | bé bán | cột trái: thẻ chân dung từng bạn (Sữa / Kem) ≥ 104×80, chọn = viền `--cyan` 3 px; bạn đang có giao dịch mở: phủ tối + huy hiệu đồng hồ cát vàng (AC-23-10). Phải: lưới **chỉ đồ trang bị chưa mặc** (ô 52 / 62, viền màu độ hiếm), chọn 1 món = vòng cyan | chọn bạn, chọn món → nút cam [chân dung bạn ▶] |
| 2 Chọn giá | bé bán | trái: thẻ món (icon 88/110, icon độ hiếm + tên màu độ hiếm, 1 dòng chỉ số) + dòng nhỏ 🏪🪙 giá shop. Giữa: **3 nút giá xếp dọc** (cao ≥ 56): 🪙 = 20 % (sàn, US-SHOP-06) · 🪙🪙 = 60 % · 🪙🪙🪙 = 100 % (= 🏪). Số vàng to 28 px màu `--gold`. Không ô gõ số, không bậc 0 | chọn 1 bậc → nút cam lớn [chân dung bạn + ➤] gửi lời mời |
| 3 Lời mời | bạn (người mua) | thẻ viền cyan: chân dung người mời ➜ món (độ hiếm + chỉ số như balo, ▲ nếu tốt hơn đồ đang mặc) ➜ 🪙 + giá; dưới: vàng của mình + ✔ lime (đủ) hoặc 🪙✖ cam (thiếu → nút ✔ mờ). Hai nút 150×64: **✖** (nền `--card`, viền `--line`) và **✔** (nền `--lime`) | ✖ → bé bán thấy ô "Chưa đổi" (không chữ lý do); ✔ → khung 4 ở bé bán |
| 4 Xác nhận cuối | bé bán | chân dung bạn + huy hiệu ✔ lime (bạn đã đồng ý), món, giá. **Ca ⚠** (độ hiếm ≥ Hiếm VÀ bậc 🪙/🪙🪙): ô cảnh báo nền `#3a2a12` viền `--gold` 3 px: tam giác ⚠ + icon độ hiếm + 🪙↓ ("món mạnh, ít xu"); nút ✔ phải **GIỮ 1,5 s**: viền ngoài chạy vàng theo thời gian giữ, nhả sớm = về 0, chạm nhanh không tác dụng. Ca thường: ✔ chạm bình thường | ✖ huỷ; ✔ (hoặc giữ đủ) → khung 5 |
| 5 Đếm 5 s | cả hai | hai chân dung có ✔, mũi tên về phía người nhận; **vòng đếm** r 62/72, viền 9 px `--cyan` rút dần, số giây 44 px giữa vòng, icon món + xu nhỏ dưới số. Nút **✖** 160×60 viền `--orange` — ai chạm cũng huỷ | ✖ → huỷ cho cả hai, không ai mất gì; hết 5 s → chốt, không hoàn tác |
| 6 Kết quả / lỗi | cả hai | ô icon + 1–2 từ: **Xong** (món + ✔ lime; món bay vào icon balo 300 ms + tiếng nhẹ) · **Thiếu vàng** 🪙✖ · **Balo đầy** 🎒✖ · **Bạn đang đổi** ⏳ · **Chưa đổi** (chân dung + ✖) · **Mất mạng: huỷ** 📡✖. Tự đóng sau 2 s về sảnh / kết quả | chạm bất kỳ = đóng |

### 7.3 Ràng buộc cỡ màn và giảm chuyển động
- Ô chạm nhỏ nhất 44 px (nút giá ≥ 56, ✔/✖ ≥ 60). Không cuộn dọc ở 667×375 và 932×430: lưới món khung 1 là phần DUY NHẤT cuộn bên trong (> 15 món ở 667); mọi khung khác cố định. Toạ độ tính trong `--sa-*` như §2.1.
- **Giảm chuyển động**: vòng đếm nhảy theo giây (không quay mượt), không bay icon ở "Xong" (chỉ hiện ✔), viền giữ-nút vẫn chạy (là phản hồi, không trang trí) nhưng không nhấp nháy.
- Chữ tối đa 2 từ, luôn đi sau icon; mọi trạng thái đọc to được bằng TTS có sẵn (tên truy cập dưới).

### 7.4 Token (dùng lại, không biến mới)
`--bg` nền · `--card` thẻ / ✖ · `--line` viền thường · `--cyan` chọn / vòng đếm / thẻ lời mời · `--orange` nút gửi, ✖ ở khung 5, dấu ✖ lỗi · `--lime` ✔ và huy hiệu đồng ý · `--gold` số vàng, ⚠, viền giữ-nút · `--muted` nhãn. Màu độ hiếm từ `rarities.json`. Duy nhất một màu phụ: nền ô ⚠ `#3a2a12` (= `--gold` trộn `--bg` ~15 %; Dev có thể dùng `color-mix(in srgb, var(--gold) 15%, var(--bg))`).

### 7.5 Ma trận trạng thái (data × UI)
| Khối | Có data | Rỗng | Quá dài | Lỗi |
|---|---|---|---|---|
| Danh sách bạn | 1–2 thẻ | (không xảy ra: nút Đổi chỉ hiện khi có bạn) | 3 bạn (4 bé): thẻ co còn 80 cao, vẫn ≥ 44 | bạn rời phòng: thẻ biến mất; nếu đang chọn → về khung 1 |
| Lưới món chưa mặc | ô icon | icon balo mờ + ✖ nhỏ, nút ▶ mờ (không có gì để đổi) | cuộn trong lưới | — |
| Giá | 3 bậc | — | số ≥ 10 000: `fmt` hiện có | giá shop = 0 (món không bán được): món không có trong lưới |
| Lời mời | 1 | — | lời mời thứ 2 tới bé đang bận → bé gửi thấy ⏳ | rớt mạng / chủ phòng rớt → 📡✖ huỷ; rớt đúng lúc chốt → chờ nối lại (vòng xoay mờ) rồi hiện MỘT kết quả theo chủ phòng (AC-23-8) |

### 7.6 Accessible name / selector
| Phần tử | role | Tên truy cập | testid |
|---|---|---|---|
| Nút Đổi trên ô bạn | button | `Đổi đồ với <tên>` | `trade-open-<seat>` |
| Thẻ bạn | button | `<tên>` / `<tên>: đang đổi` | `trade-friend-<seat>` |
| Ô món | button | `<tên món>, <độ hiếm>` | `trade-item` |
| Nút giá | radio (nhóm `radiogroup` "Giá") | `<số> vàng` | `trade-price-1/2/3` |
| Gửi | button | `Gửi cho <tên>` | `trade-send` |
| Đồng ý / Huỷ | button | `Đồng ý` / `Huỷ` (giữ-nút: `Giữ để đồng ý`) | `trade-accept` / `trade-cancel` |
| Vòng đếm | timer (`aria-live="polite"`) | `Còn <n> giây` | `trade-countdown` |
| Kết quả | status | `Xong` / `Thiếu vàng` / `Balo đầy` / `Bạn đang đổi` / `Chưa đổi` / `Mất mạng` | `trade-result` |

### 7.7 Ngoài phạm vi thiết kế này
Giao dịch hai pha qua chủ phòng, chống nhân đôi, công tắc phụ huynh (Dev FE/BE + Ben, PD-477). Copy lời đọc TTS cho các trạng thái: lấy theo câu đã có, thiếu thì BA bổ sung. Chưa có DQ mới: mọi điểm đã có quyết định ở PD-477.

## Lịch sử
- v1.01 · 2026-12-26 · Sửa §3.2: nút Chơi cùng **mờ** khi đánh boss (trước: hiện, chờ DQ-02) theo DECISIONS DES-01 · §3.3 bước 3: mã phòng LAN 4 số, Internet 6 số (trước: chỉ "mã 4 số") theo PM-2 (PO-DECISIONS v1.34) · §5: đánh dấu DQ-01..04 đã chốt (DES-01) · **Thêm §7** màn Đổi đồ giữa các bé (PD-477, AC-PARTY-23) + mockup `trade-667.png`, `trade-932.png` · dòng Phiên bản đầu tệp · (Designer) Dom · K-251226-13
- v1.00 · 2026-12-26 · Tạo mới: ảnh hiện tại + 7 điểm chưa đẹp, spec búp bê giấy (bố cục, toạ độ 10 slot × 2 cỡ, neo theo nghề, trạng thái, token, selector), icon Chơi cùng + nút trong Tạm dừng + luồng giữ lượt mê cung, 6 việc FE, 4 DQ · (Designer) Dom · K-251226-02
