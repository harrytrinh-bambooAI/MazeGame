# TC · 0.9.8 màn bản đồ to 3 cột · 6 US + 2 điểm H-55 đã chốt (8A, 9A), 61 AC (US v1.07)
Phiên bản: v1.06 · 2027-01-01 · (QC) June (QT-4) · thẻ K-260101-96 (theo US v1.07) · trước đó K-260101-06 (theo US v1.06) · trước đó K-251231-904, K-251231-807, K-251231-800 · trạng thái: chờ QC lead duyệt; đã chạy một lượt theo bản v1.01 (`K895-RUN-BAN-DO-LON.md`)

Nguồn (đọc 01/01/2027, `origin/docs/us-093` @ `0174cf96`): `US-098-BAN-DO-LON.md` v1.06 (61 AC), `MAP-GUIDE-TEXT.md` v1.03, `MAP-FULL-098.md` v1.01, `US-097-DUOC-SI.md` v1.18. Mã đối chiếu `origin/feat/map-full-098` @ `36834b29`: mới có dữ liệu màn (`buildMapScreen`, `paginate`, câu chữ), **chưa có giao diện 3 cột**.

**v1.06:** theo `origin/docs/us-093` @ `875e5b95`, `US-098-BAN-DO-LON.md` v1.07 (PD-948: AC-098M-3-5, 5-8, 6-5).

## 0. Quy ước, dữ liệu, lô chạy

**Cỡ màn:** **P1** 667×375 · **P2** 932×430 tai thỏ `sa {t:0, r:59, b:21, l:59}` · **T** 1366×1024 · **D** 1920×1080. "4 cỡ" = P1, P2, T, D. Điện thoại P1, P2 chạy với `deviceScaleFactor` 2; riêng TC-098M-2-2 và 9A-1 chạy thêm mật độ 1.

**Cách:** `VS` = vitest **có sẵn** của Will (chỉ chạy lại, không viết mới) · `VM` = vitest mới, cần viết · `TB` = trình duyệt một máy (Playwright, `/?res=1`) · `2M` = hai máy (relay `tools/lan-server.mjs`, 2 context). Tệp test: **G** = `src/game/mapScreen.test.ts`, **Dm** = `src/domain/mapScreen.test.ts`; tên trong ngoặc kép là tên `it()`.

**Dữ liệu** (vitest: `buildWorld` / `world(id, cấp)` như G, seed `'s'`; trình duyệt: `__mca.app.play(charId, levelId)`):

| Ca | Level id | Thiết lập | Phải kiểm trước khi đo (sai thì ghi TBD, không ghi Fail) |
|---|---|---|---|
| D1 | `gen:forest:a|s=MQ02-01` | Hộ vệ cấp 10, cờ truyện để 2 việc phụ nhận được, 4 khóa | 3 bước, 1 cửa khóa, 3 loại quái, "Màn 5/8" |
| D2 | `gen:crystal_mine:a|q=repair.very_hard,thief.very_hard` | cấp 20; ép 1 quái `elite`; cờ để nhận được "Lá thư xuyên pha lê", "Đoàn xe qua cầu kính", "Bóng mình trong pha lê", "Ngôi sao dưới lòng đất" + Thử Luyện "Thử Trí"; còn khóa "Pha lê giữ được một lời hứa", "Lớp vỏ của lòng tin" | 8 bước (4 + 4), 5 loại quái, 5 dòng việc phụ, "Còn 2 việc mở sau." |
| D3 | màn thử tối thiểu (hook: giữ 1 bước trong `world.quests`, 1 loại quái, nhân vật `null`; US mục 2 cho phép dựng bằng hook) | | 1 bước, 1 loại, 0 việc phụ, N = 0; nhóm mở cổng vẫn theo 3-7 |
| D4 | `boss:forest` | | trùm Gấu Rêu, "Hang Gấu Rêu" |
| D5 | `village` | | "Làng Đom Đóm" |
| D6 | hai máy, đội 2 bé trên `gen:crystal_mine:net3` seed `n3`, hai bé cách ≥ 10 ô | mỗi ca chạy 2 lượt: bé thao tác là chủ phòng, rồi máy khách | 2 ghế, không ai `removed` |

**Lô chạy**

| Lô | Gồm | Chạy được khi | Trên `feat/map-full-098` @ `36834b29` |
|---|---|---|---|
| V0 | vitest có sẵn: `npx vitest run src/domain/mapScreen.test.ts src/game/mapScreen.test.ts src/app/chainRun.test.ts` | ngay | **chạy được ngay** |
| V1 | vitest mới trên dữ liệu màn (cần người viết test; QC chỉ thiết kế) | ngay | **chạy được ngay** sau khi viết |
| E1 | trình duyệt: mở / đóng, bố cục (US 1, 2) | sau BD-2 | chờ giao diện |
| E2 | trình duyệt: hai cột, chia trang, Làng, phòng trùm, tay cầm, phím (US 3, 4, 5) | sau BD-3 | chờ giao diện |
| M | hai máy (US 6) | sau BD-4 | chờ giao diện (phần dữ liệu của 6-5 nằm ở V1) |
| H | mục 7, 8 (8A, 9A) | sau BD-5 / BD-6 (H-55 đã chốt 01/01) | chờ giao diện |

**Theo tình trạng (tên rút gọn, bỏ tiền tố `TC-098M-`):**
- **Chạy được ngay** (dữ liệu, chưa cần màn; `36834b29`): 3-1, 3-2, 3-3, 3-4, 3-5, 3-6, 3-7, 3-8, 3-14, 3-9, 3-10, 4-1, 4-2, 4-3, 4-4, 4-11, 4-5, 4-6, 4-7, 4-8, 5-3, 5-5, 5-7, 5-8, 6-5, 8A-2, 8A-4, 8A-3. Ca có lô "V0, E2" / "V1, E2" chỉ chạy được phần vitest.
- **Chờ giao diện**: 1-1, 1-2, 1-3, 1-4, 1-5, 1-6, 1-7, 1-8, 1-9, 2-1, 2-2, 2-3, 2-4, 2-5, 2-6, 2-7, 2-8, 3-11, 3-12, 3-13, 3-15, 3-16, 4-9, 4-10, 4-12, 4-13, 4-14, 5-1, 5-2, 5-12, 5-4, 5-6, 5-9, 5-10, 5-11, 6-1, 6-2, 6-3, 6-4, 6-6, X-1, X-2.
- **H-55 đã chốt 8A + 9A** (chạy được khi có giao diện): 8A-1, 8A-5, 9A-1, 9A-2, 9A-3, 9A-4, 9A-5, 9A-6, 9A-8, 9A-7, 9A-9. Phần vitest của phương án 8A (8A-2, 8A-3, 8A-4) nằm ở nhóm chạy ngay, giữ nguyên vì đã chọn 8A. Đã gỡ theo US v1.06: 8B-1, 9B-1, 9B-2.

Vòng chờ và mỗi lệnh Playwright / hai máy đặt trần 900 s; hết trần ghi TBD + lý do. Ngưỡng thời gian trong TC (≤ 1 s, ≤ 0,2 s) là ngưỡng đo của QC cho chữ "ngay" / "tự đóng", trừ AC-098M-3-9 do US ghi. Không tạo tải giả trên máy chung. Ưu: **High** = luật trẻ em, không lộ map, golden, chơi chung, đường đóng màn; **Medium** = chức năng; **Low** = thẩm mỹ.

## 1. US-098M-1 · Mở và đóng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-1-1 | AC-098M-1-1 | D1, P1 và D | Đang `playing`, nhấn M; chờ 500 ms; nhấn M | Lần 1: đúng 1 `map-full`, khung phủ 100 % viewport. Lần 2: 0 `map-full` | TB | E1 | High |
| TC-098M-1-2 | AC-098M-1-2 | D1, D2 (P1 có nút ◀ ▶ `data-nav`), tay cầm giả như `gamepad.spec.ts` (thêm R2 = chỉ số 7) | R2; chờ; R2. Lặp 5 lần | 5 / 5 lần mở rồi đóng, kể cả khi màn có nút `data-nav`; không kẹt, `world.time` chạy tiếp sau khi đóng | TB (+ VM cho ánh xạ R2) | E1 | High |
| TC-098M-1-3 | AC-098M-1-3 | D1, P1 cảm ứng | (a) chạm bản đồ nhỏ; (b) đặt ngón, kéo 11 px rồi nhả; (c) kéo 12 px và 40 px | (a), (b) mở; (c) 0 `map-full`, cần ảo hiện và bé đi | TB | E1 | High |
| TC-098M-1-4 | AC-098M-1-4 | D1, D, chuột, `touchControls` tắt | Bấm bản đồ nhỏ | `map-full` mở | TB | E1 | Medium |
| TC-098M-1-5 | AC-098M-1-5 | D1; bàn phím và tay cầm | Mở; (a) Esc, (b) ○, (c) Options; mỗi ca đọc `state().screen` | 3 / 3 đóng; `screen` vẫn `playing`; 0 `resume` trong DOM. Nhấn Esc lần hai mới mở Dừng | TB | E1 | High |
| TC-098M-1-6 | AC-098M-1-6 | D1, 4 cỡ, chuột và cảm ứng | Mở; đo `map-close`; quét chữ; đếm nút đóng; bấm ✕ | `map-close` ≥ 44×44, `aria-label` "Đóng bản đồ", nằm góc trên phải; 0 chữ "BẢN ĐỒ", 0 "M / Esc / chạm để đóng"; cảm ứng đúng 1 nút đóng, 0 `touch-map-close` hiện; bấm thì đóng | TB | E1 | Medium |
| TC-098M-1-7 | AC-098M-1-7 | D1; D2 (P1) | Chuột: bấm cột trái, bản đồ, cột phải, ◀ ▶; rồi bấm nền tối. Cảm ứng: chạm nền tối | 4 ca trong cột: vẫn mở; nền (chuột): đóng; nền (cảm ứng): vẫn mở. [TẠM] | TB | E1 | Medium |
| TC-098M-1-8 | AC-098M-1-8 | D1, một mình, có quái đang đuổi và đạn đang bay | Mở; giữ phím đi 10 s; đọc `world.time`, vị trí bé, quái, đạn lúc mở và trước khi đóng; đóng | Trong 10 s: Δ`world.time` = 0, Δ vị trí = 0 px (bé, quái, đạn). Sau đóng 1 s: Δ`world.time` ≤ 1,2 s (không nhảy bù) | TB | E1 | High |
| TC-098M-1-9 | AC-098M-1-9 | D1 | Màn mở, lần lượt: (a) đổi `screen` khỏi `playing`, (b) hiện hộp thoại, (c) hiện thẻ hướng dẫn, (d) đổi màn | 4 / 4: màn tự đóng ≤ 1 s; trở lại chơi thì `world.time` tăng (không kẹt dừng) | TB | E1 | High |

## 2. US-098M-2 · Bố cục, cỡ màn, bản đồ

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-2-1 | AC-098M-2-1 | D1, P1 cảm ứng và D | Mở; đọc role / tên / thứ tự; chụp | `map-full` `role=dialog` tên "Bản đồ"; trái `map-info` ("Thông tin map": Quái → Chú ý → Việc phụ theo đúng thứ tự y), giữa bản đồ, phải `map-quests` ("Nhiệm vụ"); HUD (khung mục tiêu, bản đồ nhỏ) và cụm nút cảm ứng không hiển thị (0 phần tử visible) | TB | E1 | High |
| TC-098M-2-2 | AC-098M-2-2 | Rừng 26 ô (D1), 4 cỡ; P1, P2 đo ở mật độ 1 và 2 | Mở; đo cạnh bản đồ, rộng 2 cột, cỡ ô | Cạnh **312 · 390 · 780 · 1040** ở **mọi mật độ** (26 ô × 12 · 15 · 30 · 40); cột **163 · 193 · 266 · 405**; hai cột lệch ≤ 2 px; sai số ± 2 px; cỡ ô = `floor(min(cao/hàng, rộng/cột))`, mật độ ≥ 2 được nửa px, mật độ < 2 chỉ px nguyên | TB | E1 | Medium |
| TC-098M-2-3 | AC-098M-2-3 | D2, 4 cỡ | `getComputedStyle` chữ chính, phụ, tiêu đề cột, tên nhiệm vụ; đo nút, lề, khe | Chữ 12/11 · 13/12 · 17/15 · 26/22; tiêu đề 15/13,5 · 17/15 · 24/20 · 34/30; nút 44 · 44 · 52 · 64; lề và khe 6 · 8 · 12 · 16 (px) | TB | E1 | Medium |
| TC-098M-2-4 | AC-098M-2-4 | D1..D5 × 4 cỡ, mọi trang; thêm P2 đo tai thỏ | Mở, lật hết trang; mỗi trang đo `scrollHeight`/`scrollWidth`, `scrollWidth` từng dòng chữ, giao nhau giữa các hộp, khoảng tới 4 mép | 20 ca × mọi trang: không cuộn (scroll ≤ client), 0 chữ bị cắt hoặc "…", 0 cặp hộp đè nhau; P2: 0 phần tử nội dung trong 59 px trái, 59 px phải, 21 px dưới | TB | E2 | High |
| TC-098M-2-5 | AC-098M-2-5 | D2 mới vào (khám phá một phần), P1 | Đọc `vision.explored`; lấy điểm màu tâm từng ô trên bản đồ to; so với bản đồ nhỏ; quét chữ cột trái | 0 ô chưa khám phá được tô; ô đã khám phá trùng bản đồ nhỏ 100 %; chấm bé + dấu người bán đúng ô; 0 dấu quái / dấu bước trên bản đồ; cột trái 0 số con, 0 vị trí (dữ liệu: G "AC-098M-4-5 vật ở ô chưa khám phá vẫn được nhắc, không kèm vị trí hay số lượng") | TB | E1 | High |
| TC-098M-2-6 | AC-098M-2-6 | D1, mức gợi ý 1 rồi 2 và 3; đích đặt ở ô chưa khám phá | Mở; đọc đối tượng vòng vàng | Mức 1: 0 vòng; mức 2, 3: 1 vòng đúng ô của `nextGoal()` dù ô chưa khám phá | TB | E1 | Medium |
| TC-098M-2-7 | AC-098M-2-7 | D2, mức gợi ý ≥ 2; giảm chuyển động tắt và bật | Mở, chụp 2 ảnh cách 400 ms; lật trang, chụp ngay (< 50 ms) và sau 400 ms; đóng, chụp ngay | Ở cả 2 chế độ: 2 ảnh mỗi cặp khác 0 điểm ảnh; đóng là mất ngay; vòng gợi ý liền, không nháy. [TẠM] | TB | E1 | High |
| TC-098M-2-8 | AC-098M-2-8 | D1, 4 cỡ | Đọc computed style; chụp so `map-full-098/map_v1.png` | Nền cột = `--bg`; viền trái = `--cyan`, phải = `--eyebrow`; số tiến độ `--gold`; tiêu đề `--font-title`, chữ `--font` (so giá trị biến, lệch 0); Heather ký ảnh | TB + người soát | E1 | Low |

## 3. US-098M-3 · Cột phải: nhiệm vụ

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-3-1 | AC-098M-3-1 | D2, D1 | VS: G "AC-098M-3-1 hai hợp đồng 8 bước: đủ 8 dòng, không trùng, gom theo nhóm, giữ thứ tự", "AC-098M-3-1 nhiệm vụ cốt truyện gom theo storyId" | 2 / 2 xanh | VS | V0 | High |
| TC-098M-3-11 | AC-098M-3-1 | D2, 4 cỡ | Lật hết trang phải; gom `map-step` theo nhóm (bỏ nhóm "Mở cổng ra khỏi map") | Đúng 8 dòng duy nhất, 2 nhóm × 4, thứ tự như `world.quests` | TB | E2 | High |
| TC-098M-3-2 | AC-098M-3-2 | D1, D4, `gen:forest:a` | VS: G "AC-098M-3-2 đầu cột: tên map, màn x/y của màn chính; mê cung tự do không có; phòng trùm dùng lairName" | Xanh: "Rừng Đom Đóm" 5/8; mê cung tự do không x/y; "Hang Gấu Rêu" | VS | V0 | Medium |
| TC-098M-3-12 | AC-098M-3-2 | D1 (màn 5/8); chơi lại màn 2/8 của Rừng; `gen:forest:a`; 1 màn phụ | Mở, đọc đầu cột; đọc màu từng vạch, chụp | D1: "Màn 5/8", đúng 8 vạch: **1..4 xanh, 5 vàng có viền, 6..8 tối**. Chơi lại màn 2: "Màn 2/8", vạch 1 xanh, 2 vàng có viền, 3..8 tối (tô theo vị trí màn, không theo màn đã xong). Mê cung tự do và màn phụ: 0 chữ "Màn", 0 vạch | TB | E2 | Medium |
| TC-098M-3-3 | AC-098M-3-3 | `gen:crystal_mine:a|q=find_key.very_hard`; thêm dữ liệu 2 nhóm: 1 bước và 2 bước (PD-813) | VS: G "AC-098M-3-3 tên nhóm kèm xong / tổng; dòng là goal (tên chìa theo vùng) + min(progress,target)/target"; VS: `src/ui/po098.test.ts` "AC-098M-3-3 · nhóm một bước không có số ở đầu nhóm, nhóm nhiều bước vẫn có" | Xanh: 1/3, `progress` 99 hiện = `target`, chữ "chìa khóa pha lê"; nhóm chỉ có 1 bước: đầu nhóm không hiện số (AC-098M-3-3, PD-813) | VS | V0 | Medium |
| TC-098M-3-4 | AC-098M-3-4 | D2 | VS: G "AC-098M-3-4 bốn trạng thái done / next / open / lock" | Xanh: đủ 4 trạng thái | VS | V0 | High |
| TC-098M-3-13 | AC-098M-3-4 | D2 có 1 bước xong, P1 và D | Đọc `data-state` từng dòng; chụp; chụp thêm bản khử màu (grayscale) | done = ✔ nền xanh · next = khung vàng + ▶ + chữ đậm · open = vòng trắng · lock theo khối H-55; ảnh khử màu vẫn phân biệt 4 loại bằng hình dấu | TB | E2 | High |
| TC-098M-3-5 | AC-098M-3-5 | D2, D1, 3 màn tay cửa / chìa / lối ra; thêm D4 khi trùm còn sống và mọi dòng chưa xong đều 🔒 (chỉ còn "Ra cổng") | VS: G "AC-098M-3-5 đúng một dòng next, là dòng chứa đích nextGoal()", "… đích là chìa / cửa / lối ra → dòng tương ứng ở nhóm mở cổng", "… nextGoal() rỗng hoặc đích không thuộc dòng nào → dòng chưa xong, không khóa, đầu tiên; không theo mức gợi ý". Thêm: `npx vitest run src/sim/golden` (vì `nextGoal()` thêm trường `step`) | 3 / 3 xanh, mỗi ca đúng 1 `next`; D4 mọi dòng chưa xong đều khóa: **0** dòng `next`, không có dòng "Hạ trùm"; còn một dòng chưa xong không khóa: đúng 1 (PD-948); golden xanh, `git diff --stat v0.9.6 -- src/sim/golden` tối đa 1 dòng `scenarios.ts` (mốc C8) | VS (+ golden, trần 900 s) | V0 | High |
| TC-098M-3-6 | AC-098M-3-6 | D2, hợp đồng q1 xong | VS: G "AC-098M-3-6 nhiệm vụ xong toàn ✔ xếp sau nhiệm vụ đang làm; nhóm mở cổng cuối" | Xanh: thứ tự q2, q1, mở cổng | VS | V0 | Medium |
| TC-098M-3-7 | AC-098M-3-7 | màn tay 0 / 1 / 2 cửa | VS: G "AC-098M-3-7 map 0 cửa…", "… map 1 cửa…", "… map 2 cửa…" | 3 / 3 xanh: chữ, x/y, khóa đúng | VS | V0 | High |
| TC-098M-3-8 | AC-098M-3-8 | mọi vùng | VS: Dm "AC-098M-3-8 câu ≤ 10 từ, tên mục Chú ý ≤ 3 từ, không mũi tên / mã", "AC-098M-3-8 schema bắt được thiếu câu và câu quá 10 từ" | 2 / 2 xanh | VS | V0 | Medium |
| TC-098M-3-14 | AC-098M-3-8 | bảng `MAP-GUIDE-TEXT` v1.03 mục 2, 3, 4, 5, 6 và nhóm Làng | So bằng (`toEqual`) từng chuỗi trong `content.mapGuide` với bảng: 5 trùm, mọi dòng Chú ý (tên + câu), 4 câu mở cổng, 5 tên chuỗi, 3 câu khi trống | Lệch 0 ký tự; 0 `id`, 0 `L1..L5`, 0 tên trường trong chuỗi hiện (mục 1 quái đã có ở TC-098M-4-2) | VM | V1 | Medium |
| TC-098M-3-9 | AC-098M-3-9 | D1 | VS: G "AC-098M-3-9 dựng lại sau khi xong một bước thì số, ✔, next, khóa đổi theo" | Xanh: `done` 0 → 2 | VS | V0 | Medium |
| TC-098M-3-15 | AC-098M-3-9 | D2, P1 | (a) đóng, hoàn tất 1 bước, mở lại; (b) màn đang mở ở trang 2, đổi tiến độ bằng hook; (c) làm số trang giảm khi đang ở trang cuối | Số / ✔ / next / khóa đúng ≤ 1 s; (b) vẫn trang 2; (c) về trang cuối còn lại, không trang trống. [TẠM] | TB | E2 | Medium |
| TC-098M-3-10 | AC-098M-3-10 | 5 chuỗi L1..L5 + 1 hợp đồng thường | VS: G "AC-098M-3-10 nhóm bước chuỗi mang tên \"Thư tới <vùng>\", hợp đồng thường giữ tên gốc"; `chainRun.test.ts` "trả bước chuỗi đã nhớ theo id màn; màn không có chuỗi → undefined"; Dm "AC-098M-4-3 đủ trùm của mọi vùng; AC-098M-3-10 đủ chuỗi thư" | 3 / 3 xanh | VS | V0 | Medium |
| TC-098M-3-16 | AC-098M-3-10 | nhận thư L1 từ Làng, vào ván có bước đó (đường thật, không hook) | Mở màn | Nhóm tên "Thư tới Rừng"; 0 chữ "L1"; hợp đồng cùng map giữ tên gốc; tiêu đề đúng cả khi chuỗi của vùng khác vùng đang đứng | TB | E2 | Medium |

## 4. US-098M-4 · Cột trái: quái, chú ý, việc phụ

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-4-1 | AC-098M-4-1 | D2 | VS: G "AC-098M-4-1 mỗi loại một dòng theo def.id, kể cả đã hạ; 👑 khi có tinh anh; không số con, không vị trí" | Xanh | VS | V0 | Medium |
| TC-098M-4-9 | AC-098M-4-1 | D2 (5 loại, 1 tinh anh), P1 và D | Lật hết trang trái; đếm dòng quái; kiểm hình | Đúng 5 dòng, mỗi dòng 1 hình vẽ được (không ô trống) + tên + 1 câu; đúng 1 dòng có 👑; hạ hết 1 loại rồi mở lại vẫn 5 dòng [TẠM] | TB | E2 | Medium |
| TC-098M-4-2 | AC-098M-4-2 | `enemies.json` (22) + id lạ | VS: Dm "AC-098M-4-2 đủ 22 quái có câu riêng (quái mới chưa có câu → test này đỏ)", "AC-098M-4-2 22 id ra đúng câu bảng mục 1", "AC-098M-4-2 id lạ: theo hành vi / loại hỗ trợ trước, rồi theo vai" | 3 / 3 xanh; 0 quái mượn câu | VS | V0 | High |
| TC-098M-4-3 | AC-098M-4-3 | 5 phòng trùm | VS: G "AC-098M-4-3 trùm lấy từ world.boss: tên kèm \"trùm\", câu theo bossId (5 trùm)" | Xanh 5 / 5 | VS | V0 | Medium |
| TC-098M-4-10 | AC-098M-4-3 | D4, để trùm gọi quân phụ | Mở trước và sau khi quân phụ ra | Dòng "Gấu Rêu · trùm" có hình + câu; loại quân phụ thêm 1 dòng thường mỗi loại | TB | E2 | Medium |
| TC-098M-4-4 | AC-098M-4-4 | màn tay mỗi loại vật | VS: G "AC-098M-4-4 mỗi hàng bảng: có vật → hiện đúng tên, câu, hình; không có → ẩn", "… ban đêm theo world.hasDayNight", "… cửa khóa ghi \"còn N\", mở hết thì ẩn", "… \"Đòn đỏ\", \"Quầng sáng\" chỉ khi còn tinh anh / trùm và liveRules bật; đúng thứ tự bảng" | 4 / 4 xanh | VS | V0 | High |
| TC-098M-4-11 | AC-098M-4-4 | mọi hàng bảng mục 3 và khung mục 11 thiết kế | Đặt từng vật; so đủ `name`, `line`, `frame` từng hàng (test có sẵn chỉ so đủ cả ba ở Căn cứ, Cửa khóa vùng 4); thêm Cửa khóa 5 vùng; đặt mọi vật của 1 vùng rồi so thứ tự; map không vật nào | 100 % hàng khớp bảng; 5 câu cửa khóa đúng tên chìa; thứ tự = thứ tự bảng; không dòng nào thì `notes` rỗng | VM | V1 | Medium |
| TC-098M-4-12 | AC-098M-4-4 | D2; map không có dòng Chú ý (màn thử) | Mở; mở hết cửa; hạ hết tinh anh | Mỗi dòng hình + tên + câu, hình vẽ được (0 ô trống); mục "Chú ý" rỗng thì ẩn cả tiêu đề; "còn N" giảm và ẩn; "Đòn đỏ", "Quầng sáng" biến mất | TB | E2 | Medium |
| TC-098M-4-5 | AC-098M-4-5 | `gen:forest:a`, `explored` = 0 | VS: G "AC-098M-4-5 vật ở ô chưa khám phá vẫn được nhắc, không kèm vị trí hay số lượng" | Xanh | VS | V0 | High |
| TC-098M-4-6 | AC-098M-4-6 | Rừng, cấp 60 và cấp thấp | VS: G "AC-098M-4-6 việc phụ: dòng available của sideRows + Thử Luyện đúng vùng đang nhận được" | Xanh | VS | V0 | Medium |
| TC-098M-4-13 | AC-098M-4-6 | D1 (có Tí Tách giao nếu có) | Mở; chạm từng dòng việc phụ | Mỗi dòng: hình người giao vẽ được, tên việc, "<tên> giao"; sau chạm: 0 nhiệm vụ mới, `flags` không đổi, màn không đổi | TB | E2 | High |
| TC-098M-4-7 | AC-098M-4-7 | Rừng, cờ N = 4 và N = 0; chuỗi L1 đang làm | VS: G "AC-098M-4-7 việc còn khóa gộp một dòng \"Còn N việc mở sau.\", N = 0 thì không có; chuỗi thư không tính" | Xanh | VS | V0 | Medium |
| TC-098M-4-14 | AC-098M-4-7 | D1 (N = 4) | Mở, đọc mục "Việc phụ" | Đúng 1 dòng 🔒 "Còn 4 việc mở sau."; 0 tên việc khóa; 0 dòng chuỗi thư | TB | E2 | High |
| TC-098M-4-8 | AC-098M-4-8 | 5 vùng + ca không spike | VS: G "AC-098M-4-8 bẫy gai: đúng một dòng, tên / câu / hình theo vùng; map không có spike thì không" | Xanh 5 vùng | VS | V0 | Medium |

## 5. US-098M-5 · Chia trang, khi trống, map đặc biệt, tay cầm

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-5-1 | AC-098M-5-1 | D2 P1; D3 | Lật trái tới cuối, rồi phải | Thanh ◀ "x/y" ▶ cuối cột, nút `map-info-prev/next`, `map-quests-prev/next`, tên "Trang trước" / "Trang sau", ≥ 44 px; lật cột này số trang cột kia không đổi; ◀ mờ ở trang 1, ▶ mờ ở trang cuối [TẠM]; D3: 0 thanh | TB | E2 | Medium |
| TC-098M-5-2 | AC-098M-5-2 | D2 với q1 gần xong để `next` ở trang 2 (P1) | Mở; lật trái sang trang 2, phải về trang 1; đóng; mở lại | Cả 2 lần: cột phải ở đúng trang chứa dòng `next`; cột trái ở trang 1 | TB | E2 | Medium |
| TC-098M-5-3 | AC-098M-5-3 | số giả | VS: Dm "AC-098M-5-3 …" (5 ca: vừa một trang, ngắt giữa nhóm, khe, nhóm cao hơn cột, một dòng cao hơn trang) | 5 / 5 xanh | VS | V0 | Medium |
| TC-098M-5-12 | AC-098M-5-3 | D2 P1; 1 nhiệm vụ ép cao hơn cột (nhân bản bước bằng hook) | Đọc từng trang | Phải: không nhiệm vụ vừa cột nào bị tách; ca quá cao: trang sau lặp tên nhóm + x/y, 0 chữ "(tiếp)". Trái: ngắt giữa ba mục; chỉ tách giữa hai dòng khi riêng mục đó quá cao | TB | E2 | Medium |
| TC-098M-5-4 | AC-098M-5-4 | D1..D5 × 4 cỡ (dữ liệu đúng mục 0; D2: 5 dòng việc phụ + "Còn 2 việc mở sau."; D3: N = 0) | Đọc "x/y" hai cột (không thanh = 1) | Trái/phải theo P1·P2·T·D: D1 2/2 · 2/1 · 1/1 · 1/1; D2 5/3 · 4/3 · 2/1 · 3/1 (cột trái 5·4·2·3, PD-812); D3, D4, D5 1/1 ở cả 4; D3 không khối nào giãn, lệch hay hiện nhóm trống ngoài "Mở cổng ra khỏi map". Lệch: ghi số đo, báo Heather | TB | E2 | Medium |
| TC-098M-5-5 | AC-098M-5-5 | D3 đổi thành 0 quái, 0 việc phụ; N = 0 và N = 4; không dòng Chú ý | Dựng dữ liệu (VM) rồi mở (TB) | "Không có quái." · "Chưa có việc phụ."; N = 4: thêm dòng "Còn 4 việc mở sau."; N = 0: không; "Chú ý" không hiện | VM + TB | V1, E2 | Medium |
| TC-098M-5-6 | AC-098M-5-6 | D1 vừa vào map (0 bước đi) | Mở ngay | Bản đồ chỉ ô quanh bé (số ô tô = số ô `explored`); hai cột đủ 3 bước + 3 loại quái | TB | E2 | Medium |
| TC-098M-5-7 | AC-098M-5-7 | D5, 4 cỡ | VS: G "Làng: tên Làng, một dòng \"Lên đường\", không nhóm mở cổng, không quái"; TB: mở, chụp | VS xanh; màn: tên Làng, nhóm "Lên đường" đúng 1 dòng `next` "Đi tới cổng Rừng (phía trên)", 0 nhóm mở cổng; "Không có quái."; Chú ý "Căn cứ" "Ở gần Đèn Trụ là an toàn."; việc phụ theo 4-6 | VS + TB | V0, E2 | Medium |
| TC-098M-5-8 | AC-098M-5-8 | D4 | VS: G "phòng trùm: dòng cuối \"Ra cổng\", khóa khi trùm còn sống, mở khi trùm hạ; trùm hạ rồi vẫn trong danh sách quái"; TB: mở trước và sau khi hạ trùm; đếm dòng `next` trước và sau khi hạ trùm, trên cả hai máy khi chơi chung | VS xanh; đầu cột "Hang Gấu Rêu"; "Ra cổng" `lock` → `next`; trùm còn sống (hoặc còn cửa khóa) mà không còn dòng nào khác làm được: **0** dòng `next` ở cả hai máy; hạ trùm, không còn dòng khác làm được: "Ra cổng" là `next` (PD-948); trùm còn trong cột trái [TẠM] | VS + TB | V0, E2 | Medium |
| TC-098M-5-9 | AC-098M-5-9 | D2 P1, chỉ tay cầm | Mở bằng R2; đọc viền sáng; D-pad và cần trái đi hết nút; ✕ (cross) trên ▶; ○ | Mở bằng M, R2 hoặc bản đồ nhỏ (3 lượt): viền ở `map-close` [TẠM] (mở bằng Dừng: TC-098M-9A-8); vòng qua đúng ✕ + các nút trang đang bật (nút mờ bị bỏ); cross lật đúng 1 trang; ○ đóng; vị trí bé đổi 0 px; không nút tay cầm mới nào có tác dụng | TB | E2 | High |
| TC-098M-5-10 | AC-098M-5-10 | D2 P1, bàn phím | Tab và mũi tên qua các nút; Enter trên ▶ và ✕ | Tới được 100 % nút bật; viền focus thấy được; Enter lật 1 trang, Enter trên ✕ đóng; bé đứng yên | TB | E2 | High |
| TC-098M-5-11 | AC-098M-5-11 | 1 màn đua + 1 màn chạy nhanh | Mở màn | Cột phải: mọi phần tử `world.quests` (đếm bằng `__mca`) + nhóm "Mở cổng ra khỏi map"; 0 nhóm / màn riêng cho đua | TB | E2 | Medium |

## 6. US-098M-6 · Chơi chung (game không dừng)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-6-1 | AC-098M-6-1 | D6, 2 lượt (chủ phòng, máy khách) | Bé A mở màn, giữ phím đi và đánh 5 s; để quái đánh A tới ngã; A đóng | `world.time` tăng ở cả 2 máy; A dời 0 px, 0 đòn; bạn và quái vẫn chạy; A mất máu và ngã được; màn A không tự đóng, 0 thanh máu / cảnh báo; máy B 0 `map-full`; sau đóng A điều khiển lại trong ≤ 0,2 s (khi còn đứng) | 2M | M | High |
| TC-098M-6-2 | AC-098M-6-2 | D6 | A mở; B đi 5 ô; B rời phòng (ca cuối, giữ A trong ván) | Có chấm B (màu + chân dung nghề như bản đồ nhỏ), vị trí chấm theo B ≤ 1 s; B rời: chấm ẩn | 2M | M | Medium |
| TC-098M-6-3 | AC-098M-6-3 | D6 | A giữ màn mở; B lần lượt: xong 1 bước, nhặt chìa, mở cửa, (ở D4) hạ trùm | Cột phải A cập nhật ≤ 1 s sau mỗi sự kiện; số chìa theo cả đội; số cửa và chìa khớp khung mục tiêu HUD của A (đọc ngay sau khi đóng); dòng `next` là dòng chứa đích `nextGoal()` của máy A (3-5), **không** so với chữ dòng đầu HUD (PD-829) | 2M | M | High |
| TC-098M-6-4 | AC-098M-6-4 | D6 | A giữ màn mở; (a) đội đổi map; (b) A rời phòng | Màn đóng ≤ 1 s cả 2 ca; không kẹt dừng, không khóa điều khiển ở map mới | 2M | M | High |
| TC-098M-6-5 | AC-098M-6-5 | `buildWorld` 2 ghế, `viewSeat` 1, `NetMirror` như test cuối của G; ghế 0 xa đích, ghế 1 gần đích khác; thêm một trạng thái D4 trùm còn sống, chỉ còn "Ra cổng" 🔒 | So `rows.map(id, state)` của host và guest **gồm cả `next`**. Test có sẵn "chơi chung: máy khách dựng từ ảnh đồng bộ…" chỉ so done / lock, **không** so `next` | Mỗi bên đúng 1 `next`, cùng `id` (không còn dòng làm được: cả hai bên **0** dòng, PD-948); done / lock / tiến độ giống; dòng `next` ở mỗi bên chứa đích `nextGoal()` của bên đó, không so chữ khung mục tiêu HUD (PD-829). Đỏ thì báo Dev FE (đổi giao thức thì hỏi Mia / Ben) [TẠM] | VM | V1 | High |
| TC-098M-6-6 | AC-098M-6-5 | D6, 2 bé đứng cách ≥ 10 ô, mỗi bé gần một đích | Chờ đồng bộ 2 s; cả hai mở màn | Danh sách `data-state` 2 máy giống 100 %, đúng 1 `next` cùng dòng; dòng đó chứa đích `nextGoal()` của từng máy (3-5). Không đòi trùng dòng đầu khung mục tiêu HUD (PD-829) | 2M | M | High |

## 7. H-55 (1) đã chốt 8A · bước chưa tới lượt (khối 8B giữ lại để truy vết, đã gỡ)

### 8A · phương án "chữ mờ" (AC 8A) · đã chốt

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-8A-1 | AC-098M-8A-1 | D1 bước 3 khóa, P1 và D | Đọc dòng, computed color; chụp | 🔒 + màu chữ `#9d9ac0` + số tiến độ | TB | H | Medium |
| TC-098M-8A-2 | AC-098M-8A-2 | 17 hàng mục 7 | VS: G "bước khóa trả cả chữ gốc, chữ thay và trạng thái khóa; mở khóa thì hết chữ thay (mục 7, 8)"; Dm "17 hàng chữ thay của bước dễ lộ truyện trỏ đúng bước có thật (MAP-GUIDE-TEXT mục 7)" | 2 / 2 xanh | VS | V0 | High |
| TC-098M-8A-4 | AC-098M-8A-2 | 17 hàng mục 7; 1 bước khóa ngoài bảng; 1 hợp đồng khóa | So từng khóa `storyId:n` → đúng "Câu hiện ra" (test có sẵn chỉ đếm 17 và so 1 hàng) | 17 / 17 khớp; ngoài bảng và hợp đồng: chữ gốc | VM | V1 | High |
| TC-098M-8A-5 | AC-098M-8A-2 | D1 | Mở (khóa), đóng, hoàn tất bước trước, mở lại | Khóa: thấy "Dọn quái, cứu người", không thấy chữ gốc; mở khóa: chữ gốc ngay; `git diff` `story.json` rỗng | TB | H | High |
| TC-098M-8A-3 | AC-098M-8A-3 | Thử Luyện có `bossName` | VS: G "bước Thử Luyện khóa có bossName → \"Hạ quái thử thách\"" | Xanh; không lộ tên quái | VS | V0 | Medium |

### 8B · phương án "?" (AC 8B) · gỡ theo US v1.06

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-8B-1 | AC-098M-8B-1 · **gỡ theo US v1.06** (H-55 Harry 01/01; PD-828, K-251231-932), không chạy; kết quả cũ K-895: N/A | D1 bước khóa; 1 bước Thử Luyện khóa | Đọc chữ, `aria-label`, `textContent` và thuộc tính của dòng; rồi mở khóa | Chỉ 🔒 và "?": 0 chữ gốc, 0 chữ thay, 0 số tiến độ [TẠM] ở mọi nơi trên (cả tên đọc); mở khóa: chữ gốc ngay | TB (+ VM nếu lớp dữ liệu quyết định ẩn) | H | High |

## 8. H-55 (2) đã chốt 9A · nút Dừng (khối 9B giữ lại để truy vết, đã gỡ)

### 9A · phương án "mở thẳng màn này" (AC 9A) · đã chốt

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-9A-1 | AC-098M-9A-1 | D1, 4 cỡ; P1 đo ở mật độ 2 và 1 | Mở bằng nút Dừng, Esc, Options; đo bản đồ; thoát bằng "Tiếp tục", Esc, ○; so với mở bằng M / R2 / bản đồ nhỏ | Hàng nút trên cùng; bản đồ mật độ ≥ 2: **299 · 338 · 780 · 962** ± 2; P1 mật độ 1: **286** ± 2 (26 × 11); ba cỡ còn lại không đổi theo mật độ; 0 `map-close`; 3 cách đều chơi tiếp; mở bằng M / R2 / bản đồ nhỏ: 0 hàng nút | TB | H | High |
| TC-098M-9A-2 | AC-098M-9A-2 | ca: ngoài Làng; trong Làng; phòng trùm; `canInstall()` đúng / sai; một mình và chơi chung | Với từng nút: `data-testid`, `aria-label`, ẩn / mờ, bấm và ghi kết quả; so với bảng Dừng bản 0.9.7 cùng ca | Đủ 11: Tiếp tục/Chơi tiếp (`resume`), Chơi cùng (`pause-party`, mờ ở phòng trùm), Cài đặt, Đổi người (`switch-player`), Học chơi (`replay-coach`), Đọc to (`coach-read-toggle` / `read-aloud-toggle`), Tải lại (`reload-pause`), Về làng (`pause-home` / `pause-rest-village`), Đổi chiêu (`pause-swap`), Bố mẹ (`parent-lock`), Cài app (`install-app`, ngay trước Bố mẹ, chỉ khi `canInstall()`). Hành vi lệch 0 so bản cũ; nút ẩn thì "Tiếp tục" rộng ra | TB | H | High |
| TC-098M-9A-3 | AC-098M-9A-3 | đủ 11 nút, P1 | Đo từng nút | Nút phụ chỉ hình, mỗi nút ≥ 44×44, cùng một hàng (cùng y), `scrollWidth` ≤ `clientWidth`; "Tiếp tục" ≈ 155 px | TB | H | High |
| TC-098M-9A-4 | AC-098M-9A-4 | 4 cỡ | Mở; tìm `pause-version`, hàng nhắc phím | `pause-version` nằm trong cột phải, sát góc; 0 hàng nhắc phím (W A S D…) hiển thị | TB | H | Low |
| TC-098M-9A-5 | AC-098M-9A-5 | màn có dạng chiêu; 4 cỡ (nút chỉ hình và nút có chữ); ngoài và trong Làng | Mở bằng Dừng | 0 `pause-map`, 0 chữ "Tạm dừng ·", 0 câu «Nghỉ một chút nhé!» (PD-828); ngoài Làng `pause-swap` mờ: nút có chữ thì có `pause-swap-note` "về làng để đổi" dưới nút, nút chỉ hình thì không chữ, `aria-label` "Về làng để đổi dạng chiêu"; trong Làng nút bật, 0 chữ nhỏ | TB | H | Medium |
| TC-098M-9A-6 | AC-098M-9A-6 | D1, đã nhặt vàng và đồ | Mở bằng Dừng; quét chữ; tải lại trang | 0 "Đồng hồ trong mê cung đã dừng", 0 "Vàng và đồ bạn nhận đều đã được lưu."; vàng và đồ sau tải lại = trước (lệch 0) | TB | H | Medium |
| TC-098M-9A-8 | AC-098M-5-9 | D1 P1, chỉ tay cầm | Options mở (bảng Dừng); đọc viền sáng; D-pad và cần trái đi hết; cross trên "Tiếp tục"; mở lại, ○ | Lúc mở viền ở `resume` ("Tiếp tục" / "Chơi tiếp"), 0 `map-close`; D-pad tới được 100 % nút đang bật của hàng nút và các nút trang, bỏ nút mờ; cross trên `resume` và ○ đều chơi tiếp; bé đứng yên trong lúc màn mở | TB | H | High |
| TC-098M-9A-9 | AC-098M-9A-7 | mở bằng Dừng, 667×375 và 932×430; máy có và không có giọng Việt | VS: `src/ui/po098.test.ts` "AC-098M-9A-7 · Học chơi dùng help; Đọc to sound_on / sound_off, không còn emoji"; TB: `tests/e2e/po_small_098.spec.ts` "S98-37 · màn Dừng…", xem ảnh | 0 emoji ❓ 🔊 🔇; Học chơi dùng `icons_ui/help`; Đọc to `icons_ui/sound_on`, không giọng Việt thì `sound_off` (cả nút nhỏ trong khung hướng dẫn); `data-testid`, tên đọc, `aria-pressed`, việc làm khi bấm không đổi | VS + TB | H | Medium |
| TC-098M-9A-7 | AC-098M-9A-5 | hồi quy phần bị đụng | Chạy các spec dùng `pause-map`, `resume`, `pause-*` (`pause_home.spec.ts`, ảnh `pause-667x375`, `pause-932x430`), đã sửa theo màn mới | Xanh; ảnh chuẩn mới được người soát ký; 0 spec còn đòi `pause-map` (trần 900 s) | TB | H | Medium |

### 9B · phương án "giữ bảng cũ, thêm nút Bản đồ" (AC 9B) · gỡ theo US v1.06

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-9B-1 | AC-098M-9B-1 · **gỡ theo US v1.06** (H-55 Harry 01/01; PD-828, K-251231-932), không chạy; kết quả cũ K-895: N/A | ca đủ nhiều nút nhất, P1 và P2 | Mở Dừng; so danh sách nút với 0.9.7; đo | Nút cũ giữ nguyên 100 % (`data-testid`, ẩn / mờ, việc làm), thêm đúng 1 nút "Bản đồ" (hình + chữ, ≥ 44 px, `data-nav`); P1 `scrollHeight` ≤ `clientHeight`; hai câu "đã dừng" / "đã được lưu" còn | TB | H | High |
| TC-098M-9B-2 | AC-098M-9B-2 · **gỡ theo US v1.06** (H-55 Harry 01/01; PD-828, K-251231-932), không chạy; kết quả cũ K-895: N/A | D1 một mình | Dừng → "Bản đồ" → đóng bằng ✕, Esc, ○ (3 lượt) | Màn mở không hàng nút; 3 / 3 về bảng Dừng; `world.time` đổi 0 suốt chuỗi [TẠM] | TB | H | High |

## 9. TC chéo

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Lô | Ưu |
|---|---|---|---|---|---|---|---|
| TC-098M-X-1 | AC-098M-1-6 | hồi quy cảm ứng | `touch.spec.ts`, `mobile_shell.spec.ts` đang bấm `touch-map-close`: chạy bản đã đổi sang `map-close` | Xanh; 0 spec còn đòi `touch-map-close` (trần 900 s) | TB | E1 | Medium |
| TC-098M-X-2 | AC-098M-1-2, AC-098M-5-9 | hồi quy tay cầm | `gamepad.spec.ts`, `in40_quest_map.spec.ts` (bảng nhiệm vụ chạm khung mục tiêu) | Xanh; bảng nhiệm vụ cũ mở / đóng như trước (trần 900 s) | TB | E2 | Medium |

## 10. Ma trận AC ↔ TC
**Chung**

| AC | TC | Lô |
|---|---|---|
| AC-098M-1-1 | TC-098M-1-1 | E1 |
| AC-098M-1-2 | TC-098M-1-2, TC-098M-X-2 | E1, E2 |
| AC-098M-1-3 | TC-098M-1-3 | E1 |
| AC-098M-1-4 | TC-098M-1-4 | E1 |
| AC-098M-1-5 | TC-098M-1-5 | E1 |
| AC-098M-1-6 | TC-098M-1-6, TC-098M-X-1 | E1 |
| AC-098M-1-7 | TC-098M-1-7 | E1 |
| AC-098M-1-8 | TC-098M-1-8 | E1 |
| AC-098M-1-9 | TC-098M-1-9 | E1 |
| AC-098M-2-1 | TC-098M-2-1 | E1 |
| AC-098M-2-2 | TC-098M-2-2 | E1 |
| AC-098M-2-3 | TC-098M-2-3 | E1 |
| AC-098M-2-4 | TC-098M-2-4 | E2 |
| AC-098M-2-5 | TC-098M-2-5 | E1 |
| AC-098M-2-6 | TC-098M-2-6 | E1 |
| AC-098M-2-7 | TC-098M-2-7 | E1 |
| AC-098M-2-8 | TC-098M-2-8 | E1 |
| AC-098M-3-1 | TC-098M-3-1, TC-098M-3-11 | V0, E2 |
| AC-098M-3-2 | TC-098M-3-2, TC-098M-3-12 | V0, E2 |
| AC-098M-3-3 | TC-098M-3-3 | V0 |
| AC-098M-3-4 | TC-098M-3-4, TC-098M-3-13 | V0, E2 |
| AC-098M-3-5 | TC-098M-3-5 | V0 |
| AC-098M-3-6 | TC-098M-3-6 | V0 |
| AC-098M-3-7 | TC-098M-3-7 | V0 |
| AC-098M-3-8 | TC-098M-3-8, TC-098M-3-14 | V0, V1 |
| AC-098M-3-9 | TC-098M-3-9, TC-098M-3-15 | V0, E2 |
| AC-098M-3-10 | TC-098M-3-10, TC-098M-3-16 | V0, E2 |
| AC-098M-4-1 | TC-098M-4-1, TC-098M-4-9 | V0, E2 |
| AC-098M-4-2 | TC-098M-4-2 | V0 |
| AC-098M-4-3 | TC-098M-4-3, TC-098M-4-10 | V0, E2 |
| AC-098M-4-4 | TC-098M-4-4, TC-098M-4-11, TC-098M-4-12 | V0, V1, E2 |
| AC-098M-4-5 | TC-098M-4-5 | V0 |
| AC-098M-4-6 | TC-098M-4-6, TC-098M-4-13 | V0, E2 |
| AC-098M-4-7 | TC-098M-4-7, TC-098M-4-14 | V0, E2 |
| AC-098M-4-8 | TC-098M-4-8 | V0 |
| AC-098M-5-1 | TC-098M-5-1 | E2 |
| AC-098M-5-2 | TC-098M-5-2 | E2 |
| AC-098M-5-3 | TC-098M-5-3, TC-098M-5-12 | V0, E2 |
| AC-098M-5-4 | TC-098M-5-4 | E2 |
| AC-098M-5-5 | TC-098M-5-5 | V1, E2 |
| AC-098M-5-6 | TC-098M-5-6 | E2 |
| AC-098M-5-7 | TC-098M-5-7 | V0, E2 |
| AC-098M-5-8 | TC-098M-5-8 | V0, E2 |
| AC-098M-5-9 | TC-098M-5-9, TC-098M-9A-8, TC-098M-X-2 | E2, H |
| AC-098M-5-10 | TC-098M-5-10 | E2 |
| AC-098M-5-11 | TC-098M-5-11 | E2 |
| AC-098M-6-1 | TC-098M-6-1 | M |
| AC-098M-6-2 | TC-098M-6-2 | M |
| AC-098M-6-3 | TC-098M-6-3 | M |
| AC-098M-6-4 | TC-098M-6-4 | M |
| AC-098M-6-5 | TC-098M-6-5, TC-098M-6-6 | V1, M |

**H-55 (1) · 8A "chữ mờ" (đã chốt)**

| AC | TC | Lô |
|---|---|---|
| AC-098M-8A-1 | TC-098M-8A-1 | H |
| AC-098M-8A-2 | TC-098M-8A-2, TC-098M-8A-4, TC-098M-8A-5 | V0, V1, H |
| AC-098M-8A-3 | TC-098M-8A-3 | V0 |

**H-55 (1) · 8B "?" (gỡ theo US v1.06, không tính vào lệnh đếm)**

| AC | TC | Lô |
|---|---|---|
| AC-098M-8B-1 | TC-098M-8B-1 | H |

**H-55 (2) · 9A "mở thẳng" (đã chốt)**

| AC | TC | Lô |
|---|---|---|
| AC-098M-9A-1 | TC-098M-9A-1 | H |
| AC-098M-9A-2 | TC-098M-9A-2 | H |
| AC-098M-9A-3 | TC-098M-9A-3 | H |
| AC-098M-9A-4 | TC-098M-9A-4 | H |
| AC-098M-9A-5 | TC-098M-9A-5, TC-098M-9A-7 | H |
| AC-098M-9A-6 | TC-098M-9A-6 | H |
| AC-098M-9A-7 | TC-098M-9A-9 | H |

**H-55 (2) · 9B "giữ bảng cũ" (gỡ theo US v1.06, không tính vào lệnh đếm)**

| AC | TC | Lô |
|---|---|---|
| AC-098M-9B-1 | TC-098M-9B-1 | H |
| AC-098M-9B-2 | TC-098M-9B-2 | H |

## 11. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess
us=subprocess.check_output(['git','show','origin/docs/us-093:Docs/product/US-098-BAN-DO-LON.md'],text=True)
tc=open('Docs/qa/TC-098-BAN-DO-LON.md',encoding='utf-8').read()
ac=set(re.findall(r'^\| (AC-098M-\w+-\d+) \|',us,re.M))
rows=[r for r in re.findall(r'^\| (TC-098M-\w+-\d+) \| ([^|]+) \|',tc,re.M) if 'gỡ theo US' not in r[1]]
got=set(); orphan=[]
for t,c in rows:
    a=re.findall(r'AC-098M-\w+-\d+',c); got.update(a)
    if not a or set(a)-ac: orphan.append(t)
ids=[t for t,_ in rows]
print(f'AC {len(ac)} · có TC {len(ac&got)} · thiếu {sorted(ac-got)} · TC {len(ids)} · trùng mã {len(ids)-len(set(ids))} · mồ côi {len(orphan)}')
PY
```

Kết quả (01/01/2027, US v1.07 @ `875e5b95`): `AC 61 · có TC 61 · thiếu [] · TC 81 · trùng mã 0 · mồ côi 0`. Ba dòng gỡ (8B-1, 9B-1, 9B-2) còn trong tệp, không tính vào số TC.

## 12. Câu hỏi đã gửi Celine (v1.00) · đã có trả lời

| Mã | AC | Trả lời (US v1.03, v1.04) | Ca đã sửa ở v1.01 |
|---|---|---|---|
| QC-1 | 2-2, 9A-1 | Mật độ < 2 chỉ px nguyên; bốn cạnh của 2-2 không đổi; màn Dừng 667 còn 286 px | 2-2, 9A-1 |
| QC-2 | 5-9 | Mở bằng Dừng: viền sáng ở `resume` (Q-8) | 5-9, thêm 9A-8 |
| QC-3 | 5-4 | D2 = 4 việc phụ + "Thử Trí", N = 2; D3 dựng bằng hook, N = 0 (Q-10) | mục 0, 5-4 |
| QC-4 | 3-2 | 1..`no`−1 xanh, `no` vàng viền, còn lại tối; theo vị trí màn (Q-9) | 3-12 |

Còn mở: chỉ H-55 (Harry).

## 13. Sau K-260101-06: trước / sau và danh sách chạy lại, chấm lại (cho Tester)

Mã ca trong mục này bỏ tiền tố `TC-` để lệnh đếm mục 11 không tính là ca.

**Trước / sau** (ca đổi chữ ở v1.03 và các tệp cùng đợt)

| Ca | Trước | Sau |
|---|---|---|
| 098M-6-3 | dòng `next` và số khớp khung mục tiêu HUD | số cửa / chìa khớp HUD; `next` theo `nextGoal()` (PD-829) |
| 098M-6-5 | host và guest cùng `next` | thêm: `next` chứa đích `nextGoal()` mỗi bên, không so chữ HUD |
| 098M-6-6 | "khớp HUD từng máy" | `next` chứa đích `nextGoal()` từng máy, không đòi trùng HUD |
| 098M-9A-5 | P1 và T; không nhắc câu nghỉ | 4 cỡ, theo loại nút; 0 «Nghỉ một chút nhé!» (PD-828) |
| 098M-3-5 | golden so `origin/feat/duoc-si-097`, diff rỗng | so `v0.9.6`, tối đa 1 dòng `scenarios.ts` |
| 098M-8B-1, 9B-1, 9B-2 | chờ H-55 | gỡ theo US v1.06 (giữ dòng, kết quả cũ N/A) |
| 098-NM-5 | golden diff `102287ac~2..102287ac` rỗng | so `v0.9.6`, tối đa 1 dòng `scenarios.ts` |
| 099-5-24 | golden so `v0.9.8` | so `v0.9.6` (`skills.json` vẫn so `v0.9.8`) |
| 100-X-2 | golden so `v0.9.8` | so `v0.9.6` |

**Chạy lại / chấm lại** (kết quả cũ: `K895-RUN-BAN-DO-LON.md`; Tester ghi kết quả ở tệp của lượt chạy)

| Ca | Việc | Màn hình | Tuyến | Kết quả mong đợi |
|---|---|---|---|---|
| 098M-3-3 | chạy lại (cũ Pass theo US v1.04) | cột phải, `gen:crystal_mine:a` | VS: G và `src/ui/po098.test.ts` | nhóm 1 bước không hiện số; nhóm nhiều bước vẫn hiện xong / tổng |
| 098M-5-4 | đo lại D2 667, chấm lại (cũ Pass*) | hai cột, D2, 667×375 (các cỡ khác chấm từ số cũ) | TB: đọc "x/y" | trái / phải 5/3; 4 cỡ trái 5·4·2·3, phải 3·3·1·1. Lượt k895_gap từng đo trái = 4: ra 4 là không đạt |
| 098M-6-3 | chấm lại; đo nốt phần thiếu (cũ Pass*) | màn mở khi chơi chung, D6, D4 | 2M | số cửa / chìa khớp HUD; `next` theo `nextGoal()`; cập nhật ≤ 1 s, gồm hạ trùm (hai phần này chưa chứng minh) |
| 098M-6-5 | chạy lại (cũ Pass chưa kiểm `nextGoal()`) | dữ liệu màn, host và guest | VM | 1 `next` cùng `id`, chứa đích `nextGoal()` mỗi bên |
| 098M-6-6 | chấm lại (cũ Pass*, vướng HUD) | hai máy, D6 cách ≥ 10 ô | 2M | `data-state` giống nhau, 1 `next` đúng `nextGoal()`; bằng chứng cũ thiếu thì chạy lại |
| 098M-9A-5 | chấm lại trên ảnh 4 cỡ (cũ Pass) | màn Dừng, trong và ngoài Làng | TB, mở bằng Dừng | 0 `pause-map`, 0 "Tạm dừng ·", 0 «Nghỉ một chút nhé!», nút Đổi chiêu như cột Kết quả |
| 098M-9A-7 | chạy (cũ TBD) | màn Dừng, 667×375 và 932×430 | TB: spec `pause_home.spec.ts` và các spec `pause-*` | xanh; 0 spec còn đòi `pause-map`; ảnh chuẩn mới được soát |
| 098M-9A-9 | chạy (chưa có kết quả) | màn Dừng, 667×375 và 932×430, có / không giọng Việt | VS `po098.test.ts`; TB `po_small_098.spec.ts` | 0 emoji; `help`, `sound_on` / `sound_off` |
| 098-NM-5 | chấm lại (cũ Pass theo mốc commit) | không có (lệnh máy) | VS | golden xanh; `git diff --stat v0.9.6 -- src/sim/golden` ≤ 1 dòng |
| 100-X-2 | chạy ở lô L1 của TC-100 (chưa thấy kết quả) | không có (lệnh máy) | VS | golden, bitparity 100 %; diff so `v0.9.6` ≤ 1 dòng |

Không cần chạy lại: TC-098M-3-5 (K-895 đã so `v0.9.6`, 1 dòng), TC-099-5-24 (K-993 đã so `v0.9.6`, Pass).

**K-260101-96 (US v1.07, PD-948): ca đã chạy ở 0.9.8 nay đổi kết quả mong đợi**

| Ca | Kết quả cũ | Đổi gì | Phải chạy lại |
|---|---|---|---|
| 098M-3-5 | Pass (K-895) | +trạng thái mọi dòng khóa: 0 `next` | Có, chỉ phần D4 mới (phần cũ giữ Pass) |
| 098M-5-8 | Pass (K-895) | +đếm `next` ở hai máy trước và sau hạ trùm | Có, đo thêm phần đếm |
| 098M-6-5 | Pass (K-895, K-260101-09) | cho phép 0 / 0 | Không: dữ liệu cũ mỗi bên đúng 1 `next`, vẫn đạt; trạng thái 0 dòng đo cùng 5-8 |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.06 | 2027-01-01 | K-260101-96: PD-948, sửa TC-098M-3-5, 5-8, 6-5 (cho phép 0 dòng `next`); danh sách chạy lại | (QC) June (QT-4) |
| v1.05 | 2027-01-01 | K-260101-06: mã ca ở mục 13 bỏ tiền tố `TC-` (lệnh đếm tính nhầm 13 dòng) | (QC) June (QT-4) |
| v1.04 | 2027-01-01 | K-260101-06: thêm mục 13 (bảng trước / sau, danh sách chạy lại và chấm lại) | (QC) June (QT-4) |
| v1.03 | 2027-01-01 | K-260101-06: theo US-098 v1.06: sửa 6-3, 6-5, 6-6 (PD-829), 9A-5 (PD-828); đánh dấu gỡ 8B-1, 9B-1, 9B-2 (giữ dòng và kết quả cũ); H-55 đã chốt; golden của 3-5 so `v0.9.6` (C8); lệnh đếm bỏ dòng đã gỡ | (QC) June (QT-4) |
| v1.02 | 2027-01-01 | K-251231-904: theo US-098 v1.05: TC-098M-3-3 (nhóm 1 bước không số, PD-813), 5-4 (D2 5/3 · 4/3, PD-812), +TC-098M-9A-9 cho AC-098M-9A-7. Chưa áp US v1.06 (6-3, 6-5, 9A-5) | (QC) June (QT-4) |
| v1.01 | 2027-01-01 | Theo US v1.04 (`6884de89`): AC đổi chữ 2-2, 3-2, 5-9, 9A-1 và dữ liệu D2 / D3; sửa 2-2, 3-12, 5-4, 5-9, 9A-1; thêm 9A-8 (viền sáng khi mở bằng Dừng); đóng QC-1..4. Thẻ K-251231-807 | (QC) Tiara (QT-3) |
| v1.00 | 2026-12-31 | Tạo mới theo US-098 v1.02 (63 AC), mã `36834b29`; 7 lô; hai khối H-55; 4 câu hỏi cho Celine. Thẻ K-251231-800 | (QC) Tiara (QT-3) |
