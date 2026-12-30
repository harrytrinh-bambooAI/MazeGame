Phiên bản: v1.03 · 2026-12-30

# DEVREADY-093-D1 · Đợt 1 của 0.9.3 "Vào game dễ": 6 slot thành Dev-Ready (story · AC · ma trận data × UI · ca biên)

Thẻ K-251230-411 (v1.00) · K-251230-419 (v1.01: rà độ phủ so với US gốc, thêm bảng truy vết mục 9) · K-251230-428 (v1.02: sửa AC-E1-1-9, AC-E1-3-10, AC-E1-6-7, AC-E1-6-13) · (BA) Celine (BA-1). Chỉ tài liệu: không đổi `src/`, test, golden, quyết định PO.
Nguồn (đọc 30/12/2026, nhánh `origin/docs/us-093`): `Docs/product/EST-093.md` v1.00 (Ben; bảng đợt 1, mục 3, 5) · `Docs/product/PLAN-093.md` v1.00 (Mia) · `Docs/product/PO-DECISIONS.md` v1.47 (PD-551..567; PD-561 = DR-02, PD-562 = DR-08, PD-559/560 = Trấn Phái) · `Docs/product/US-093-HARRY-1229.md` v1.00 (US-093-2, -6, -8) · `Docs/design/UX-REVIEW-093.md` v1.00 (UX-01/02/04/07/17/18) · `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.01 (AC-TP-1, 2, 3, 4 phần dữ liệu, 9, 11). Mã và dữ liệu đối chiếu bằng grep chỉ đọc trên cùng nhánh: `src/ui/screens.tsx`, `src/game/input/TouchControls.ts`, `src/game/scenes/HudScene.ts`, `src/ui/questBoard.tsx`, `src/domain/loot/loot.ts`, `src/content/data/{loot,story,engines,talents}.json`.
Spec Designer đã có từ K-251230-412 (`Docs/design/SPEC-093-D1.md` v1.00, Dom, commit 32066e2d): DQ-1…DQ-7 do Jarvis + PO chốt (`.claude/DECISIONS.md` dòng K412-DONE); v1.01 đã áp DQ-1, 3, 4, 5, 6, 7 vào AC (đánh dấu "v1.01") và giữ DQ-2 (chữ đầy đủ bật mặc định). Chỗ nào còn **[chờ spec Dom]** là số đo chưa kiểm trên bản Dev.

## 0. Đọc nhanh

| Slot | Việc (EST) | Dev | Tệp chạm (từ EST) | AC | Sẵn sàng nhận | Chờ gì |
|---|---|---|---|---|---|---|
| E1-1 | DR-01 + DR-02 + DR-18 | FE | `src/ui/screens.tsx`, CSS tab Căn cứ | 13 | Nhận ngay (Mason); chưa có commit | Q1–Q3 đã chốt (DQ-1, DQ-6) |
| E1-2 | DR-08 | FE | `src/game/input/TouchControls.ts` | 9 | Nhận ngay (Hank K-418); chưa có commit | Q4 đã chốt (DQ-4) |
| E1-3 | US-093-6 + DR-03 + DR-20 | FE | `src/game/scenes/HudScene.ts` (+ `TouchControls.ts` cho DR-20, xem R1) | 17 | Nhận ngay (Sven); chưa có commit | Q6, Q7 (Q5 đã có spec Dom) |
| E1-4 | US-093-2 | FE | `src/ui/questBoard.tsx` + `.css` | 14 | **Đã làm** `6e156f47` (AC 1–11); AC-12…14 mới là test bổ sung | Q8, Q9 mặc định đã dùng |
| E1-5 | US-093-8 phần số rơi | BE | `src/content/data/loot.json`, `src/domain/loot/loot.ts`, `rewardCommands.ts`, `schemas.ts` | 16 | **Đã làm** `dad0b0bd` (11/12 AC); AC-9 chờ Q10; AC-13…16 mới (EXP boss, shards) | Q10, Q11, Q14, Q15 |
| E1-6 | Ascendancy A: dữ liệu + schema | BE | `src/content/data/talents.json`, `src/content/talentSchemas.ts` | 13 | Nhận ngay (tên 30 nút "tạm"); chưa có commit | Q12, Q13 |
| | **Cộng** | | | | **82** (73 + 9 mới ở v1.01) | | |

**Người quyết các câu mở:** PO = Mia (PO-1) · Designer = Dom (DES-1) · Tech = Ben (TL-1). Mọi mặc định ghi "TẠM, PO ký Default-in-force"; không câu nào chặn slot khác.

### 0.1 Khổ đo chung (mọi AC giao diện)
Ba khổ: **667×375**, **932×430**, **812×375 sa21** (`sa: { t: 0, r: 47, b: 21, l: 47 }` như `tests/e2e/trade6.spec.ts`). Luật cứng (CLAUDE.md): không cuộn dọc cả màn; nút / vùng chạm **≥ 44 CSS px** (cao và rộng); icon trước, chữ ngắn; tôn trọng `--sa-*` và giảm chuyển động; không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi.
"Không cuộn dọc" đo bằng `scrollHeight ≤ clientHeight` của phần tử gốc màn đó (không tính danh sách được thiết kế cuộn trong cột, nếu AC nói rõ).

### 0.2 Điều kiện golden chung (áp cho cả 6 slot)
- **n=1 Rừng / Làng / lõi trùng bit**: `git diff --stat -- src/sim/golden` rỗng; `npx vitest run src/sim/golden` đạt toàn bộ; **không tạo lại** `src/sim/golden/*` (CLAUDE.md, PD-418).
- Không slot nào trong 6 chạm `src/sim` (cột "Golden / sim" của EST = 0 cho E1-1..5, "dữ liệu" cho E1-6). Slot nào lỡ cần sửa `src/sim` thì **dừng và hỏi Ben**, không tự sửa.
- `node tools/check-boundaries.mjs` sạch; `src/sim` không import `ui/game/net`, không dùng `Math.random` / `Date.now`.
- Cờ: E1-1..4 không đổi luật chơi nên **không thêm cờ**; E1-5 xem AC-E1-5-1 và Q11; E1-6 dữ liệu chỉ có hiệu lực sau khi mua nút (cờ `TALENT_LIVE` đã bật từ 0.9.1).

### 0.3 Rủi ro chéo slot (BA phát hiện khi đối chiếu mã)
| # | Phát hiện | Hệ quả | Đề xuất (người quyết) |
|---|---|---|---|
| R1 | EST xếp DR-20 (dời nút Máu + bình khỏi giữa vùng chơi) vào E1-3 "chỉ `HudScene.ts`", nhưng nút Máu / bình là phần tử DOM của `TouchControls.ts` (`potionEl`, dòng 180, bố cục ở `layout()` dòng 516), cùng tệp với E1-2 | Hai slot song song cùng sửa `TouchControls.ts` ⇒ xung đột gộp | DR-20 làm **sau khi E1-2 gộp** (hoặc cùng agent làm E1-2 nhận luôn DR-20). **Ben quyết** |
| R2 | HUD (khung nhân vật, mục tiêu, đồng hồ, đồng hồ cỗ máy, thẻ đội) vẽ bằng Phaser canvas, không phải DOM. Kiểm bằng máy phải qua vùng HUD có sẵn (`HudScene` dòng 846–853 trả danh sách `{id, r}`: `objective`, `clock`, `status`, `map` …) và hotspot `data-testid` (`setHotspot`, dòng 1386–1389) | Tên `team-strip`, `machine-gauge` trong US-093-6 hiện **chưa có** trong mã | Dev thêm **id vùng / hotspot tối thiểu** cho phần tử đã có (không thêm tính năng) để AC đo được; **Ben xác nhận** cách |
| R3 | US-093-6 đề xuất "bỏ ★ khỏi HUD": mã đã làm ở 0.9.2 (`HudScene` dòng 1458, K-394: `gaugeS.setVisible(false)`), nhãn đọc vẫn nói số sao | AC-6-2 phần ★ là **chống hồi quy**, không phải việc mới | Ghi rõ ở AC-E1-3-3 |
| R4 | `story.json`: **24 / 71** tiêu đề quest dài hơn 24 ký tự (dài nhất 31) | AC-093-2 "tên ≤ 24 ký tự" sẽ đỏ trên dữ liệu thật | Q8 (PO) |
| R5 | `loot.json` đang `lootLive: true`: tinh anh = `min 1` + 30–50 % thêm 1 (≈ 1,3–1,5 món), boss lần đầu ≈ 2,5–2,75, lặp ≈ 1,5–1,7. US-093-8 ghi "hiện" tinh anh 0,6 món, boss ≈ 1,25 (là số trước lootLive) và đích 1,2 / 2 món | Đích 1,2 món (tinh anh) **thấp hơn** hiện tại 1,3–1,5; AC-093-8-3 [1,1–1,3] sẽ làm rơi **giảm** | Q10 (PO + Ben) |

## 1. E1-1 · DR-01 + DR-02 + DR-18: vào game bằng một chạm

**Story.** Là bé 5–10 tuổi chưa biết đọc, khi mở game tôi muốn thấy một nút ▶ Chơi to nhất ở thẻ của mình và, khi tạo người mới, bấm Bắt đầu được ngay mà không phải gõ chữ, để tự vào game không cần người lớn.
**Nguồn:** PLAN-093 DR-01 / 02 / 18, PD-561, UX-01 / 02 / 18, EST E1-1 · **Tệp:** `src/ui/screens.tsx` (màn chọn người, dòng ≈ 367–430; `CreateCharacter`, dòng ≈ 500–615), CSS tab Căn cứ · **Phụ thuộc:** E0-6 (spec Dom, danh sách tên 🎲 theo O4) · **Dev:** FE, cỡ 1,0 agent-ngày.

**Hiện trạng đã kiểm (mã):** thẻ nhân vật là `data-testid="continue"` (`account-main`), có chữ "Chơi tiếp ▶" dạng `span.go`; nút `new-player` là `btn primary` (nền cam, to nhất, UX-01). `CreateCharacter`: tên `useState('')`, `problem = app.nameProblem(name)`, nút `start` `disabled={busy || !!problem}`; `HERO_PRESET` = guardian Sữa (nam) · ranger Bơ (nam) · mage Kem (nữ); chọn nghề chỉ đổi giới tính, không đổi tên; ô tên chỉ có placeholder "Ví dụ: …".

### 1.1 Ma trận data × UI
| Dữ liệu | Thẻ nhân vật | `new-player` | Đăng ký: ô tên | Đăng ký: `start` |
|---|---|---|---|---|
| 0 hồ sơ | — (không có màn chọn; vào thẳng đăng ký) | — | điền sẵn `HERO_PRESET[classId].name` (mặc định guardian → "Sữa") | sáng |
| 1 hồ sơ | ▶ Chơi nổi bật (cam, cao ≥ 64 px) | nút phụ (viền, không cam) | — | — |
| ≥ 2 hồ sơ | đúng 1 thẻ nổi bật = lần chơi gần nhất; thẻ khác ▶ thường (≥ 44 px) | nút phụ | — | — |
| Đổi nghề, ô tên chưa bị sửa | — | — | tên đổi theo nghề mới (Bơ / Sữa / Kem) | sáng |
| Đổi nghề, bé đã gõ / đã sửa tên | — | — | **giữ tên đã gõ** | theo luật tên |
| Tên điền sẵn trùng hồ sơ đã có | — | — | giữ (không tự đổi) | **xám** + `register-msg` như cũ (Q1) |
| Có danh sách tên 🎲 (O4) | — | — | nút `name-dice` ≥ 44 px, bấm → tên ∈ danh sách | theo luật tên |
| Không có danh sách tên 🎲 | — | — | **không có** nút 🎲 trong DOM | — |

### 1.2 AC
| Mã | Given | When | Then (kiểm bằng máy) |
|---|---|---|---|
| AC-E1-1-1 | ≥ 1 hồ sơ; 3 khổ đo (mục 0.1) | mở màn chọn người chơi | thẻ nổi bật có nút `continue` với `getBoundingClientRect().height ≥ 64` và `width ≥ 64`; nút nằm trọn trong viewport, `scrollHeight ≤ clientHeight` của màn |
| AC-E1-1-2 | như trên | so `new-player` với nút ▶ Chơi nổi bật | `new-player` **không** có class `primary`; diện tích (rộng × cao) của `new-player` **nhỏ hơn** diện tích nút ▶ Chơi nổi bật; `new-player` vẫn cao và rộng ≥ 44 px |
| AC-E1-1-3 | ≥ 2 hồ sơ có `lastPlayedAt` khác nhau | mở màn chọn | đúng **1** thẻ có chế độ nổi bật, là thẻ có `lastPlayedAt` lớn nhất (bằng nhau hoặc không có: thẻ đầu danh sách); các thẻ còn lại có nút `continue` ≥ 44 px (G1) |
| AC-E1-1-4 | 1 hồ sơ | chạm nút `continue` (nổi bật) | vào Làng / ván đúng như bản 0.9.2: các test e2e hiện dùng `data-testid="continue"` vẫn đạt không sửa; `data-testid` giữ nguyên `continue`, `new-player`, `account-delete` |
| AC-E1-1-5 | hồ sơ mới, nghề mặc định guardian | mở đăng ký, chưa chạm gì | `[data-testid=register-name].value === 'Sữa'` và `[data-testid=start]` **không** `disabled`, trong ≤ 100 ms sau khi màn hiện |
| AC-E1-1-6 | ô tên chưa bị bé sửa (`touched` sai, giá trị = tên điền sẵn) | chọn nghề ranger rồi mage | ô tên lần lượt "Bơ", "Kem" (theo `HERO_PRESET`); `start` vẫn sáng |
| AC-E1-1-7 | bé đã gõ tên "Mít" | đổi nghề | ô tên vẫn "Mít" |
| AC-E1-1-8 | hồ sơ mới, đo 0 phím gõ (không có sự kiện `keydown` / `input` nào do người dùng) | chạm `start` | tạo được hồ sơ và vào game (`app.play` được gọi); số ký tự bé gõ = 0 (đo của PD-561) |
| AC-E1-1-9 (v1.02, DQ-6) | đã có hồ sơ tên "Sữa" | mở đăng ký, nghề guardian | **(a) còn tên trống:** ô tên **không** để "Sữa": điền **tên đầu tiên còn trống** theo thứ tự [`HERO_PRESET[classId].name`, rồi danh sách 🎲 của DQ-1 (Sữa / Bơ / Kem)], "còn trống" = `app.nameProblem(tên) === null`; `start` **không** `disabled`. **(b) hết tên trống** (cả 3 tên Sữa / Bơ / Kem đều trùng hồ sơ có sẵn): ô tên **giữ tên của nghề** (`HERO_PRESET[classId].name`, không để rỗng, không đặt tên mới); `start` `disabled`; `register-msg` hiện **đúng chuỗi** `app.nameProblem(tên nghề)` trả (không chuỗi viết tay); nút 🎲 `disabled` khi số tên còn trống < 2. **Không đổi** `src/domain/character/character.ts` (`git diff --stat` rỗng). Đã làm `84ba3bf9` (K-434, `freeName`) |
| AC-E1-1-10 (v1.01, DQ-1) | danh sách 🎲 = **{Sữa, Bơ, Kem}** (DQ-1: không thêm tên mới) | chạm `[data-testid=name-dice]` 20 lần | nút cao và rộng ≥ 44 px, có `aria-label`; mỗi lần tên ∈ {Sữa, Bơ, Kem}; **không** có tên nào ngoài danh sách; tên đang bị `nameProblem` chặn không được điền (bỏ qua, lấy tên kế) |
| AC-E1-1-11 (v1.01) | **không** có danh sách tên 🎲 dùng được | mở đăng ký | `querySelector('[data-testid=name-dice]') === null` (PD-561). **Không áp dụng** khi DQ-1 giữ nguyên (có 3 tên); chỉ chạy nếu PO rút danh sách |
| AC-E1-1-12 | đăng ký ở 3 khổ | mở đăng ký | `start` nằm trọn trong viewport không cần cuộn, cao và rộng ≥ 44 px; không cuộn dọc cả màn |
| AC-E1-1-13 (DR-18) | màn Căn cứ có tab "đang chọn" và một tab khác nhận focus bàn phím (`Tab`) | để focus ở tab không được chọn | hai tab khác kiểu: tab đang chọn có `aria-selected="true"` (hoặc lớp tương đương hiện có) và **không** có `outline-style: dashed`; tab đang có focus bàn phím có `outline-style: dashed` (viền đứt mảnh) và nền **không** giống nền tab đang chọn; đúng **1** tab có kiểu "đang chọn" tại mọi thời điểm. Chỉ đổi CSS, thứ tự `data-nav` và luật Tab không đổi |

### 1.3 Ca biên và không làm
- Tên điền sẵn trùng hồ sơ có sẵn (AC-E1-1-9): PD-561 nói "không đổi luật kiểm tên" nên **giữ** nút xám; bé vẫn chạm 🎲 (nếu có) hoặc người lớn gõ. Câu mở Q1.
- Nhiều hồ sơ (cỡ tối đa do `characters` cho phép): thẻ nổi bật phải còn trong viewport; danh sách dài cuộn trong vùng danh sách như cũ.
- `idFlowOn()` (đăng ký có ID): luồng `onCreated` giữ nguyên; AC-E1-1-5..8 áp cho cả hai luồng.
- Không đổi dòng phụ của thẻ ("Cấp N · vàng …") sang 3 icon: UX-01 đề xuất nhưng PLAN-093 DR-01 chỉ nhận "▶ Chơi to + nút phụ"; làm thêm là tính năng ngoài PLAN (Q2).
- Không thêm cơ chế đặt tên ngẫu nhiên ngoài danh sách có sẵn; không thêm tên mới (PD-561).
- Test cần cập nhật: các test e2e đang đo `new-player` là nút chính (nếu có) — Dev đổi theo AC-E1-1-2.

### 1.4 Golden
Mục 0.2. Slot chỉ chạm UI / CSS: 0 chạm sim.

## 2. E1-2 · DR-08: nút kỹ năng cảm ứng không chữ phím, nút khoá 🔒 + cấp

**Story.** Là bé cầm điện thoại, tôi muốn nút kỹ năng không in chữ J / K / L và nút chưa mở hiện khoá 🔒 cùng số cấp to, để biết nút nào bấm được và bao giờ mở, không nhầm là nút hỏng.
**Nguồn:** PD-562 (CHỐT), PLAN-093 DR-08, UX-07, EST E1-2 · **Tệp:** `src/game/input/TouchControls.ts` (`setHints` dòng 664; `setSlot` dòng 695; CSS nút `.tb`, `.tb-key`, `.locked`) · **Phụ thuộc:** E0-6 (spec Dom: cỡ chữ cấp, kiểu viền đứt) · **Dev:** FE, cỡ 0,75.

**Hiện trạng đã kiểm:** `setHints(mode)` đặt `dataset.mode`; vòng lặp 4 slot `J / K / L / SPACE`: `t = mode === 'touch' ? glyph : actLabel(act, mode) || glyph` với `glyph` = `J`, `K`, `L`, `␣`, nên **cảm ứng đang hiện chữ phím** (chú thích mã "cảm ứng → như cũ"). `actLabel(…, 'touch')` trả chuỗi rỗng (`src/domain/input/controlHint.ts` dòng 34–38) nên các nút phụ (Dùng, Máu, Đèn, Tạm dừng, Balo, Gợi ý) **đã** ẩn chữ phím ở cảm ứng. `SlotView` có `locked`, `dim`, `label`.

### 2.1 Ma trận data × UI
| Chế độ (`ControlMode`) | Nút chiêu đã mở | Nút chiêu chưa mở (`locked`) | Chữ phím J / K / L / ␣ |
|---|---|---|---|
| `touch` | icon chiêu, không viền đứt | 🔒 + số cấp mở **lớn**, viền **đứt** | **không hiện** (0 ký tự) |
| `keyboard` | như cũ | như cũ | như cũ: `actLabel(act, 'keyboard')` |
| `gamepad` | như cũ | như cũ | như cũ: nhãn nút tay cầm |
| Đổi `mode` giữa chừng (do `setHints` gọi lại) | cập nhật theo bảng trên | cập nhật | cập nhật; **không** thêm cơ chế đoán thiết bị |

### 2.2 AC
| Mã | Given | When | Then (kiểm bằng máy) |
|---|---|---|---|
| AC-E1-2-1 (DQ-4 đã chốt: ẩn cả `␣`) | `dataset.mode = 'touch'`; 3 khổ đo; có chiêu mở và chiêu chưa mở | quét DOM `TouchControls.root` | không có phần tử hiển thị (không `hidden`, `display ≠ none`) nào có `textContent.trim()` ∈ {`J`, `K`, `L`, `␣`, `SPACE`}; đếm = **0** |
| AC-E1-2-2 | `touch`; một nút `locked` (chiêu mở ở cấp N) | đọc nút | nút chứa ký tự `🔒` và số `N` (N = cấp mở của chiêu, cùng nguồn số với nhãn "Cấp N" hiện tại); phần tử số có `font-size ≥ 16 px` [tạm, chờ spec Dom]; số hiển thị lớn hơn mọi chữ khác trong nút |
| AC-E1-2-3 | như AC-E1-2-2 | đọc style nút khoá | `border-style` (hoặc `outline-style`) tính ra là `dashed`; nút đã mở **không** `dashed` |
| AC-E1-2-4 | như AC-E1-2-2 | đo mọi nút của `TouchControls` | mọi nút cao và rộng ≥ 44 px; `getBoundingClientRect` của hai nút bất kỳ **không giao nhau**; nút khoá không che nút khác; không cuộn dọc |
| AC-E1-2-5 | nút khoá | đọc thuộc tính | có `aria-label` chứa số cấp mở (đọc to được); nút đã mở có `aria-label` như hiện tại |
| AC-E1-2-6 | `touch`, chiêu `locked` | bé lên cấp N, `setSlot` gọi lại với `locked=false` | trong lần `setSlot` kế tiếp: bỏ `🔒`, bỏ viền đứt, hiện icon chiêu; không cần tải lại trang |
| AC-E1-2-7 | `dataset.mode = 'keyboard'` | quét 4 slot | `.tb-key` của J / K / L / SPACE hiện đúng `actLabel(act, 'keyboard') \|\| glyph` như bản 0.9.2 (1 TC PC giữ chữ, PD-562) |
| AC-E1-2-8 | `dataset.mode = 'gamepad'` | quét 4 slot | `.tb-key` = nhãn nút tay cầm như 0.9.2 |
| AC-E1-2-9 | diff của `TouchControls.ts` | `git diff` | **không** thêm `addEventListener` mới ngoài danh sách hiện có, không thêm hàm đoán đổi thiết bị; vẫn chỉ dùng `setHints(mode)` đã có (PD-562) |

### 2.3 Ca biên và không làm
- Ký tự `␣` (Space) là chữ phím cùng loại với J / K / L nhưng PD-562 chỉ nêu "J/K/L": mặc định **ẩn cả `␣`** (AC-E1-2-1 đã tính). Q4.
- Chiêu T4 / chiêu lớn đang khoá theo `t4Live: false` (PD-516): hiện 🔒 + cấp theo cùng quy tắc, không hiện cấp ảo.
- Chưa có chiêu ở slot (không có `icon`): không hiện 🔒 (chỉ nút `locked` mới có).
- Giảm chuyển động: viền đứt không nhấp nháy.
- Đổi chế độ giữa ván do người dùng đổi cài đặt `touchControls` (`settings.tsx`): `setHints` đã được gọi lại; không thêm gì.
- Không đổi quyết định nào của Harry; dòng chú thích "cảm ứng → như cũ" trong mã không phải quyết định của Harry (PD-562) — Dev sửa chú thích.

### 2.4 Golden
Mục 0.2. `TouchControls` thuộc lớp game, 0 chạm sim.

## 3. E1-3 · US-093-6 + DR-03 + DR-20: HUD gọn, mục tiêu bằng icon

**Story.** Là bé đang chơi, tôi muốn HUD bên trái chỉ có những thứ cần, mục tiêu hiện bằng icon (chìa → cổng, mặt trời / trăng) và nút Máu / bình không nằm giữa vùng chơi, để thấy mê cung và biết phải làm gì mà không đọc chữ.
**Nguồn:** US-093-6 (AC-093-6-1…5), PLAN-093 DR-03 + DR-20 (gộp), UX-04 + UX-17, PD-556, EST E1-3 · **Tệp:** `src/game/scenes/HudScene.ts` (1659 dòng; tệp nóng, chỉ **một** agent giữ) + `TouchControls.ts` cho DR-20 (R1) · **Phụ thuộc:** E0-6 (spec Dom DR-03 / DR-20), ảnh xác nhận Q5 của Harry (Q6) · **Dev:** FE, cỡ 3,0.

**Hiện trạng đã kiểm (mã):** `stripH = this.maze.party ? 34 : 0` (dòng 318: hàng thẻ đội chỉ cộng chiều cao khi có `maze.party`); đồng hồ cỗ máy `updateGauge` (dòng 1420) nằm `y = 18 + 128 + 1`, cao 18 px, ★ đã ẩn (dòng 1458); mục tiêu `objective` là Text Phaser, bật / tắt `objectiveOpen`, `aria-label` của `[data-testid=touch-objective]` đã chứa câu đầy đủ (dòng 1596); đồng hồ ngày / đêm `clockText` in chuỗi ("Ngày · còn 4:21", "Đêm · trời sáng sau …", dòng 1167); dòng quest dùng tiền tố `★` / `◆` (dòng 1575).

### 3.1 Ma trận data × UI
| Dữ liệu | Hàng thẻ đội | Đồng hồ cỗ máy | Mục tiêu | Ngày / đêm |
|---|---|---|---|---|
| Chơi một mình (không `maze.party`) | **không có**; `stripH = 0`; bản đồ nhỏ không bị đẩy xuống | có nếu có cỗ máy; không ★ | icon: 🗝 `có/cần` → 🚪 (loại "tìm chìa mở cổng"); chữ khi chạm | mặt trời / trăng + vòng đếm, không chữ |
| Tổ 2–6 bé (`maze.party`) | đúng N thẻ (N = bé thật trong ván), `stripH = 34` như cũ | như trên | như trên | như trên |
| Không có cỗ máy (`maze.gauge()` rỗng) | — | **không vẽ** (như cũ) | — | — |
| Mục tiêu loại khác (đua, diệt quái, boss, màn phụ) | — | — | icon theo bảng của Dom **[chờ spec Dom]**; thiếu icon thì **giữ chữ cũ** (không để trống) | — |
| Chạm khung mục tiêu / bật "chữ đầy đủ" | — | — | mở chữ đầy đủ (`objectiveOpen`) + `aria-label` câu đầy đủ | — |
| 667×375 cảm ứng | — | — | — | Máu + bình ở cột phải phía trên cụm nút (DR-20) |

### 3.2 AC
| Mã | Given | When | Then (kiểm bằng máy) |
|---|---|---|---|
| AC-E1-3-1 | chơi một mình; 3 khổ đo | đọc vùng HUD (R2) | không có vùng `team-strip`; toạ độ y của bản đồ nhỏ = `T + 128 + 18` (không cộng `stripH`); kết quả **trùng** bản 0.9.2 (nếu mã đã đúng thì đây là test chống hồi quy) |
| AC-E1-3-2 | tổ 2 bé và tổ 6 bé (`hud6`) | đọc vùng `team-strip` | số thẻ = số bé thật trong ván (heroes.length, theo luật xoay vòng PD-538/541 khi tổ 6); mỗi thẻ có nghề + thanh máu như 0.9.2 |
| AC-E1-3-3 | có cỗ máy | đọc HUD | trong vùng đồng hồ cỗ máy: 0 ký tự `★` / `☆` (test chống hồi quy K-394); phạm vi **chỉ** dải dưới khung nhân vật: tiền tố `★` / `◆` ở dòng quest thuộc DR-03, không thuộc AC này (R3, Q5) |
| AC-E1-3-4 | có cỗ máy (Lối X) | đọc hotspot đồng hồ cỗ máy | có id vùng `machine-gauge`; `aria-label` chứa tên Lối và số sao (nhãn đọc hiện có); vùng chạm ≥ 44 × 44 CSS px (vùng chạm có thể lớn hơn hình vẽ 18 px) |
| AC-E1-3-5 | có cỗ máy | chạm `machine-gauge` | hiện hộp **1 câu** ≤ 60 ký tự: `<tên Lối> · <mô tả>`; chạm ngoài hộp thì đóng; dữ liệu lấy từ `engines.json` (`name`, `desc` của Lối; đã kiểm 6 Lối: dài nhất 15 + 3 + 36 = 54 ≤ 60 ✓); test quét 6 Lối đều ≤ 60 |
| AC-E1-3-6 | có cỗ máy | đo chiều cao dải dưới khung nhân vật | `T + 128` (đáy khung) đến đáy dải ≤ giá trị bản 0.9.2 (so toạ độ); 3 khổ không cuộn dọc |
| AC-E1-3-7 (v1.01, DQ-2) | ván "tìm chìa mở cổng" một mình (0/3 chìa); 3 khổ | đọc vùng `objective` và `aria-label` | **luôn**: hàng icon 🗝 `có/cần` rồi 🚪 (và 🌀 chế độ, 👾 cấp quái, vòng ngày / đêm theo AC-E1-3-11, 12) gộp trong **một hàng**; `aria-label` vẫn chứa câu đầy đủ. Chữ đầy đủ **bật mặc định** (IN-39, Harry 27/12): hàng 2 là câu ≤ 2 dòng; tắt "chữ đầy đủ" ⇒ chỉ còn hàng icon, không có dòng chữ dài (không còn "Tìm chìa khóa hình lá mở cổng", "còn 3 cửa", "có 0 chìa") |
| AC-E1-3-8 (v1.01, DQ-7) | như AC-E1-3-7; 667×375 | đo khung mục tiêu (gồm vòng ngày / đêm) so bản 0.9.2 | chữ đầy đủ **bật**: diện tích ≤ **70 %** bản 0.9.2 (mock 224×81 so 224×118); **tắt**: ≤ **45 %** (mock cao 46 px); bề ngang ≤ bề ngang 0.9.2 (224 px ở 667); không che góc phải trên của vùng chơi; hotspot có cạnh nhỏ ≥ 44 px ở mọi khổ |
| AC-E1-3-9 | khi nhặt được chìa | `onKey` / cập nhật mục tiêu | số `có/cần` tăng đúng 1; icon 🗝 nháy 1 lần (giảm chuyển động: không nháy, chỉ đổi khung sáng) |
| AC-E1-3-10 (v1.02, K417-DONE) | khung mục tiêu | **(a)** chạm khung (PC: `pointerdown` trên khung; cảm ứng: vùng chạm DOM của khung) **(b)** gọi hook `toggleObjective()` | **(a)** mở **bảng nhiệm vụ** (`quest-board` hiện, `openQuestBoard()`) **như 0.9.2**; **không** đổi `objectiveOpen`; cảm ứng không mở hai lần (không bấm đôi). **(b)** `objectiveOpen` đổi **true ⇄ false** (chữ đầy đủ / thu gọn); gọi lại thì về như cũ; đọc `objectiveOpen` qua hook / getter của `HudScene` (không qua chạm); hotspot khung ≥ 44 px. Đã làm `a9d46a70` (K-417, `tests/e2e/hud_e13.spec.ts` AC-E1-3-10) |
| AC-E1-3-11 | pha ngày / hoàng hôn / đêm / bình minh | đọc vùng `clock` | hiện icon mặt trời hoặc trăng + vòng đếm; **không** còn chuỗi "Ngày ·", "Đêm ·", "Sắp tối ·", "Trời tối dần …" in trên HUD; `aria-label` chứa thời gian còn lại dạng `mm:ss`; icon cho hoàng hôn / bình minh theo spec Dom **[chờ spec Dom]** (mặc định: hoàng hôn = mặt trời + vòng đếm, bình minh = trăng + vòng đếm) |
| AC-E1-3-12 (v1.01, DQ-3) | ván có quái | đọc HUD | không còn chuỗi "Quái Lv" in trên HUD; có chip **👾 + số cấp** (chữ vàng; dùng frame icon quái có sẵn trong `icons_ui` nếu có, không vẽ mới); Làng: không chip |
| AC-E1-3-13 | mục tiêu loại khác (đua, diệt, boss) | đọc vùng `objective` | loại **có** icon trong bảng Dom hiện icon; loại **chưa có** hiện chữ cũ (không rỗng, không lỗi) |
| AC-E1-3-14 (v1.01, DQ-5) | khổ áp DR-20: rộng ≤ 700 px (667×375) **hoặc** rộng ≤ 820 px khi vùng an toàn trái / phải > 0 (812×375 sa21: vùng chơi còn 724 px) | đo nút Máu + nút chọn bình | bbox của chúng nằm ở **cột phải phía trên cụm nút kỹ năng** và **không giao** hình chữ nhật trung tâm [25 %…75 % bề ngang] × [25 %…75 % bề cao]; mỗi nút ≥ 44 px; bbox hai nút bất kỳ trong `TouchControls` không giao nhau; tôn trọng `--sa-*` |
| AC-E1-3-15 (v1.01, DQ-5) | 932×430 (ngoài khổ áp DR-20) | đo nút Máu + bình | vị trí **giữ như 0.9.2**; ≥ 44 px, không giao nút khác; tôn trọng `--sa-*` |
| AC-E1-3-16 | giảm chuyển động bật | chơi 10 giây | HUD không có chuyển động mới ngoài bản 0.9.2; golden mục 0.2 |
| AC-E1-3-17 (mới v1.01, US-093-6 ý 3) | mọi icon còn lại của HUD bên trái (đồng hồ cỗ máy, chip cấp quái, vòng ngày / đêm, thẻ đội) | quét vùng HUD (R2) và chạm | mỗi vùng có `aria-label` không rỗng (đọc to được) và vùng chạm ≥ 44 px; chạm hiện hộp giải thích ngắn 1 câu ≤ 60 ký tự, chạm ngoài thì đóng; không thêm icon mới ngoài phần tử HUD đã có |

### 3.3 Ca biên và không làm
- **Không làm "vòng đo quanh icon Lối"** (đề xuất mặc định của Mia trong US-093-6): không nằm trong AC-093-6-1…5, Q5 (độ tin 55 %) còn chờ ảnh của Harry; làm sẽ là thêm hình mới. Q6.
- Q5: nếu ảnh Harry gửi cho thấy dãy icon khác (không phải đồng hồ cỗ máy + thẻ đội), Dev dừng phần US-093-6 và hỏi PO; phần DR-03 / DR-20 không phụ thuộc.
- Có cỗ máy mà chưa mở Lối (`m = null`): không vẽ khung, không lỗi.
- Tổ 6 bé chỉ 3 bé vào ván (PD-541): số thẻ theo bé **vào ván**.
- Đổi cỡ cửa sổ / xoay khi đang chơi: vùng HUD cập nhật theo `toCss`, không để hotspot lệch.
- Tiền tố `★` / `◆` của dòng quest: thuộc DR-03; Dom quyết bỏ hay giữ. Mặc định: giữ cho tới khi có spec (đỡ đổi ngoài yêu cầu).
- Tệp nóng: E1-3 ↔ E2-7 ↔ E3-2 cùng `HudScene.ts` nối tiếp, không song song (EST mục 3).

### 3.4 Golden
Mục 0.2. HUD là lớp game; không thêm RNG; không chạm `src/sim`.

## 4. E1-4 · US-093-2: nhật ký quest 3 cột, thẻ nhiệm vụ đủ 4 ô

**Story.** Là bé mở bản đồ, tôi muốn thấy bên TRÁI các cửa sang màn khác, GIỮA bản đồ màn đang đứng, bên PHẢI nhiệm vụ với đủ ở đâu · ai giao · thưởng gì · làm tiếp thế nào, để biết đi đâu và làm gì mà ít phải đọc.
**Nguồn:** US-093-2 (AC-093-2-1…7), PD-551 (liên quan thẻ Thử Luyện), EST E1-4 · **Tệp:** `src/ui/questBoard.tsx` + `questBoard.css` (và `talentQuest.css` nếu thẻ Thử Luyện đổi chỗ) · **Phụ thuộc:** E0-6 (mockup 093-2 của Dom) · **Dev:** FE, cỡ 2,5.

**Hiện trạng đã kiểm:** `qb-cols` = TRÁI `qb-list` (nhiệm vụ, thẻ Thử Luyện) + PHẢI `qb-map` (canvas bản đồ; nút cửa `qb-door` nằm **dưới** bản đồ; `quest-door-<id>`, `quest-door-go`). Mỗi bước một dòng `x.text` + `n/m`. Dữ liệu `story.json` (71 quest) **đã có**: `giver` (71/71, đều có trong `npcs`), `region` (6 vùng), `exp` (67/71 > 0), `gold` (70/71 > 0), `grants` (50/71 không rỗng), `rewardText` (câu dài). Tiêu đề quest là trường `title`.

### 4.1 Ma trận data × UI
| Dữ liệu | Cột TRÁI | Cột GIỮA | Cột PHẢI |
|---|---|---|---|
| Có bản đồ + có cửa | nút cửa `quest-door-<id>` (icon vùng + tên + huy hiệu cấp), nút `quest-door-go` | canvas bản đồ (`quest-map`) | danh sách nhiệm vụ |
| Có bản đồ, 0 cửa | cột trống gọn (không khung rỗng to) | canvas | như trên |
| Không có bản đồ (`d.map` rỗng) | ẩn cột TRÁI + GIỮA; PHẢI chiếm bảng | — | như trên |
| Nhiệm vụ có `giver` + `exp`/`gold` | — | — | thẻ đủ: 📍 `quest-where` · 🧑 `quest-giver` · 🎁 `quest-reward` · `quest-steps` |
| Nhiệm vụ thiếu `giver` hoặc không có `exp`/`gold`/`grants` | — | — | **ẩn** ô thiếu (không in ô trống), `quest-where` và `quest-steps` luôn có |
| Thẻ Thử Luyện (`trial-card`) được chọn | — | **bản đồ giữ nguyên** | thẻ nằm trong cột PHẢI |
| Danh sách dài | — | — | cuộn **trong cột**, bảng không cuộn |

### 4.2 AC
| Mã | Given | When | Then (kiểm bằng máy) |
|---|---|---|---|
| AC-E1-4-1 | bảng mở, có bản đồ + cửa; 3 khổ đo | đọc toạ độ | x của `[data-testid=quest-doors]` < x của `[data-testid=quest-map]` < x của `[data-testid=quest-list]`; chiều rộng `quest-map` ≥ 40 % chiều rộng panel `qb-panel` |
| AC-E1-4-2 | như trên; ≥ 8 nhiệm vụ | đo | panel: `scrollHeight ≤ clientHeight`; cột `quest-list` có `overflow-y: auto` và cuộn được; cột TRÁI và GIỮA không cuộn |
| AC-E1-4-3 | như trên | đo mọi nút cửa, `quest-door-go`, `quest-board-close`, nút `trial-go` | mỗi nút cao và rộng ≥ 44 px |
| AC-E1-4-4 | nhiệm vụ có `giver` + `region` + thưởng | đọc `[data-testid=quest-story]` | có `quest-where`, `quest-giver`, `quest-reward`, `quest-steps`; ≥ 3 phần tử trong đó có icon (`<img>` hoặc emoji `aria-hidden="true"`) đứng **trước** chữ |
| AC-E1-4-5 | nhiệm vụ không có thưởng (không `exp`, `gold`, `grants`) | đọc thẻ | không có `quest-reward` hiển thị; còn `quest-where`, `quest-steps` |
| AC-E1-4-6 | 71 quest trong `story.json` | test quét dữ liệu | `quest-giver` = tên `npcs[giver].name` với mọi quest (0 quest thiếu); `quest-where` = icon + tên vùng của `region` (6 vùng đều có icon) |
| AC-E1-4-7 | nhiệm vụ có `exp` / `gold` | đọc `quest-reward` | hiện `⭐ <exp>` và `🪙 <gold>` **đúng bằng** `exp`, `gold` trong dữ liệu (sai lệch 0); không dùng và không in `rewardText` (câu dài); quest có `grants` thêm 1 icon 🎁 (không in chuỗi). **Ngoại lệ (PD-619):** thẻ quest đội («Hai Đèn», `coopQuests`) chỉ có 1 icon 🎁, **không** có `⭐` / `🪙` (thưởng tính theo cấp của bé, số trong JSON chỉ là chỗ giữ chỗ); xem AC-E2-10-10 ở D2 |
| AC-E1-4-8 | chọn cửa ở cột TRÁI | chạm `quest-door-go` | đổi màn như bản 0.9.2; các test hiện có `quest-door-*` / `quest-door-go` đạt sau khi đổi vị trí (không sửa test, chỉ đổi toạ độ nếu test đo toạ độ) |
| AC-E1-4-9 | chọn thẻ Thử Luyện | chạm `trial-card` | canvas `quest-map` **không** bị thay; thẻ hiện trong cột PHẢI; `trial-go` ≥ 44 px |
| AC-E1-4-10 | `prefers-reduced-motion` | mở bảng | không có chuyển động trượt khi mở |
| AC-E1-4-11 | tên quest dài (24 / 71 quest > 24 ký tự, dài nhất 31) | đo thẻ ở 667×375 | tên **tối đa 2 dòng** (wrap), không tràn thẻ, không cắt giữa chữ; thẻ không làm panel cuộn dọc (cuộn trong cột); Q8 (mặc định wrap) |
| AC-E1-4-12 (mới v1.01, US-093-2 "huy hiệu cấp") | có bản đồ + ≥ 1 cửa | đọc nút `quest-door-<id>` | mỗi nút có đủ 3 thứ: icon vùng (`aria-hidden`) đứng trước, tên vùng (lấy `regions.json` `name`), huy hiệu cấp dạng `a–b` lấy từ `levelRange` của vùng (không viết tay); số khớp dữ liệu, sai lệch 0; `aria-label` có cả hai |
| AC-E1-4-13 (mới v1.01, US-093-2 "◇ / ✓ và n/m") | nhiệm vụ nhiều bước, một số bước xong | đọc `quest-steps` và `quest-count` | bước xong có `✓`, bước chưa xong có `◇`; `quest-count` = `<số bước xong>/<tổng bước>` đúng; giữ như bản 0.9.2 (chống hồi quy) |
| AC-E1-4-14 (mới v1.01, ma trận 4.1 hàng 2–3) | (a) có bản đồ, 0 cửa; (b) `d.map` rỗng | mở bảng | (a) cột TRÁI không chiếm chiều rộng (`display: none` hoặc rộng 0), không có khung rỗng, GIỮA + PHẢI vẫn đúng AC-E1-4-1 (map ≥ 40 %); (b) cột TRÁI và GIỮA vắng khỏi DOM, `quest-list` chiếm bảng; cả hai: không lỗi console, không cuộn dọc cả bảng |

### 4.3 Ca biên và không làm
- Ô 🧑 dùng `giver` đã có: không cần dữ liệu mới (khác rủi ro EST "có thể thiếu"). 71 / 71 đạt.
- "📍 ở đâu (icon vùng + số màn)" trong US-093-2: dữ liệu quest chỉ có **vùng** (`region`), **không** có "số màn". Mặc định: chỉ icon + tên vùng; không bịa số màn. Q9 (Dom).
- Thưởng: dùng số cấu trúc `exp`, `gold`, cờ `grants`; **không** parse `rewardText`. US-093-8 thêm dòng thưởng ở khung chọn màn: thuộc E2-8, không phải slot này.
- Quest đã xong: giữ dấu ✓ và `n/m` như cũ; thưởng vẫn hiện hay ẩn → giữ như bản 0.9.2 (không đổi).
- Không thêm chữ "đọc to" mới: chữ đầy đủ chỉ hiện khi bật "chữ đầy đủ" nếu tuỳ chọn đó đã có trong cài đặt; nếu chưa có, **giữ** chữ bước như cũ (không thêm tuỳ chọn). Dev-confirm với Ben.
- Tệp nóng `questBoard.tsx`: E1-4 xong rồi E2-8 mới được vào (EST mục 3).

### 4.4 Golden
Mục 0.2. Thuần UI.

## 5. E1-5 · US-093-8 phần số rơi: bảng rơi mới + trang sách từ quái

**Story.** Là người chơi, tôi muốn quái rơi đồ, vàng, bình, và đôi khi trang sách nhiều hơn, đo được bằng mô phỏng, để thấy đánh quái có thưởng mà kinh tế vàng không lệch.
**Nguồn:** US-093-8 (AC-093-8-1…4, 8), PD-558, EST E1-5 · **Tệp:** `src/content/data/loot.json`, `src/domain/loot/loot.ts` (`rollLoot`, dòng 47), `schemas.ts` (zod) · **Phụ thuộc:** không · **Dev:** BE, cỡ 2,0. `rollLoot` ở **domain**, không ở sim (EST).

**Hiện trạng đã kiểm:** `sources.enemy {equipChance 0,2; consumableChance 0,06}`, `elite {0,6; 0,15}`, `boss {1; 0,5}`; `lootLive: true` ⇒ elite / boss đi nhánh `live.*` (n = `min` + 1 với xác suất `bonusChance`), `pity` 5 / 4 / 3; `consumableDrops` trọng số hp 50 · mana 30 · lantern 8 · wind_boots 5 · bubble_shield 4 · firefly_compass 2 (tổng 99; hp + mana = 80,8 %). `rollLoot` rút bằng nhánh RNG `fork('equip')`, `fork('consumable')`, `fork('live-equip')`, `fork('live-pity')`. `LootRoll` có `equipment`, `stacks`, `pity`; chưa có trang sách từ quái. Vàng quái nằm ở `enemies.json` (`gold {min, max, perLevel}`), chưa ở `loot.json`.

### 5.1 Ma trận data × UI
(Slot này không có UI; "ma trận" là nguồn × đầu ra.)
| Nguồn | Đồ (`equipChance` / số món) | Vật tiêu hao | Trang sách | Vàng |
|---|---|---|---|---|
| Quái thường | 0,20 → **0,30** | 0,06 → **0,15** (hp + mana ≥ 70 %) | **0,02** / quái, trần N / màn [tạm] | × **1,5** |
| Tinh anh | **Q10** (đích 1,2 món vs hiện ≈ 1,3–1,5) | như `sources.elite` | **0,25** / con | × 1,5 |
| Boss | **Q10** (đích ≈ 2 món vs hiện lặp ≈ 1,5–1,7, lần đầu ≈ 2,5–2,75); `shards` + 1 | như `sources.boss` | **lần đầu: +1 trang bảo đảm** | × 1,5 (cả EXP boss theo US) |
| Cờ tắt (`lootLive` / cờ số mới, Q11) | số 0.9.2 | số 0.9.2 | 0 | số 0.9.2 |

### 5.2 AC
| Mã | Given | When | Then (kiểm bằng máy) |
|---|---|---|---|
| AC-E1-5-1 | cờ số mới **tắt** (Q11) | chạy `rollLoot` 10 000 lần, seed cố định, cho từng nguồn | kết quả **giống từng bit** bản 0.9.2 (so với bản chụp kết quả cũ); `vitest src/domain/loot` hiện có (`loot.test.ts`, `lootLive.test.ts`) đạt không sửa kỳ vọng |
| AC-E1-5-2 | `loot.json` bản mới | tải qua zod (`schemas.ts`) | hợp lệ; mọi xác suất ∈ [0, 1]; thiếu khoá số mới hoặc xác suất > 1 thì tải **thất bại có lỗi rõ** (fail-loud), không âm thầm về 0 |
| AC-E1-5-3 | `loot.json` bản mới | đọc | `sources.enemy.equipChance = 0,30`, `consumableChance = 0,15`; trang sách quái thường = 0,02; hệ số vàng = 1,5; trang sách tinh anh = 0,25 (khoá tên do Dev chọn, ghi vào `schemas.ts`) |
| AC-E1-5-4 | cờ bật, 10 000 quái thường mỗi vùng có quái trong `regions.json` (Làng loại) | `rollLoot` thật (không mô hình giả) | tỉ lệ có đồ ∈ [0,28; 0,32]; có vật tiêu hao ∈ [0,13; 0,17]; có trang sách ∈ [0,015; 0,025]; (hp + mana) / tổng vật tiêu hao ≥ 0,70 |
| AC-E1-5-5 | cờ bật | đếm trang sách theo màn | ≤ N trang / màn (N = 2 [tạm], Q10b); không vượt N trong 1 000 màn mô phỏng |
| AC-E1-5-6 | cờ bật, boss `first = true` | `rollLoot` 1 000 lần | mọi lần có ≥ 1 trang sách; `first = false`: tỉ lệ trang sách ≠ 100 % (không bảo đảm lần lặp) |
| AC-E1-5-7 | cờ bật, `pity` | mô phỏng boss `medium` / `hard` / `very_hard` | luật pity 5 / 4 / 3 vẫn đúng (`pityCount` đạt `need` ⇒ có Huyền thoại bảo đảm); độ khó cao **không** làm giảm số món so với `medium` |
| AC-E1-5-8 | cờ bật | đo kỳ vọng vàng / quái | kỳ vọng vàng mới / kỳ vọng vàng 0.9.2 ∈ [1,45; 1,55] và ≤ 1,6; giá cửa hàng (dữ liệu shop) **không đổi** (băm tệp shop trước = sau) |
| AC-E1-5-9 | cờ bật | mô phỏng 10 000 tinh anh và 10 000 boss | **[chờ Q10]**: trung bình món tinh anh và boss nằm trong dải PO chốt ở Q10; mặc định BA nếu PO chưa trả lời: **không giảm** so với bản 0.9.2 (tinh anh ≥ 1,3; boss lần lặp ≥ 1,5; lần đầu ≥ 2,5) |
| AC-E1-5-10 | cờ bật | gọi `rollLoot` thêm rút trang sách | trang sách rút bằng nhánh RNG **mới** (`fork('page')` hoặc tên tương đương), không chèn vào nhánh `equip` / `consumable` / `live-*` ⇒ với `pageChance = 0` kết quả đồ / bình / pity **giống từng bit** AC-E1-5-1 |
| AC-E1-5-11 | sách từ quái | kiểm khoá | dùng **cùng** luật `page:skill` hiện có (cố định theo bảng, không bán, không trả tiền); không thêm cơ chế quay, không hộp quà, không xác suất hiện cho người chơi |
| AC-E1-5-12 | mọi slot | chạy lệnh | `git diff --stat -- src/sim src/sim/golden` rỗng; `npx vitest run src/sim/golden` đạt; `node tools/check-boundaries.mjs` sạch; `enemies.json` không đổi (Q11) |
| AC-E1-5-13 (mới v1.01, US-093-8 "EXP boss × 1,5") | cờ `lootLive` **bật**; boss thật mỗi độ khó (`easy`/`medium`/`hard`/`very_hard`) và vài cấp trong `levelRange` | `claimReward` nguồn `boss` | `exp` nhận được = `round(exp bản 0.9.2 × 1,5)` với **đúng** hệ số trong `loot.json` (khoá mới, ví dụ `live.bossExpMultiplier`, zod bắt buộc: thiếu hoặc ≤ 0 ⇒ tải **thất bại có lỗi rõ**); cờ **tắt** ⇒ `exp` giống từng bit 0.9.2; EXP quái thường, tinh anh (`elite.expMultiplier`), kho báu **không đổi**; **không sửa** `enemies.json`; không chạm `src/sim` |
| AC-E1-5-14 (mới v1.01, US-093-8 "vàng boss × 1,5", ma trận 5.1) | cờ bật, mã đã có (`dad0b0bd`: `goldMultiplier` nhân vào quái / tinh anh / boss) | `claimReward` nguồn `boss` và nguồn `enemy` tinh anh, 1 000 lần | `gold` boss = `round(vàng 0.9.2 × 1,5)`; tinh anh = vàng 0.9.2 (đã gồm `elite.goldMultiplier` 2,5) × 1,5; cờ tắt ⇒ giống 0.9.2; **chỉ thêm test** (mã có sẵn), không đổi hành vi |
| AC-E1-5-15 (mới v1.01, US-093-8 "mảnh `shards` + 1") | cờ bật, boss có `materialsByRegion` | `claimReward` nguồn `boss` 1 000 lần | số mảnh nguyên liệu (khoá `matKey(shard)`) = số 0.9.2 (`shards [min,max]` + `shardsPerRegion × (index − 1)`) **+ 1**; huy hiệu (`badges`) và lõi (`coreChance`) **không đổi**; cờ tắt ⇒ giống từng bit 0.9.2; khoá cộng thêm nằm ở `loot.json` (zod), không viết cứng trong mã (Q15) |
| AC-E1-5-16 (mới v1.01, US-093-8 "mỗi quái cấp ≥ vùng") | cờ bật; mặc định Q14: **không** có điều kiện cấp | 10 000 quái thường cấp = `levelRange[0]` và 10 000 cấp = `levelRange[1]` của một vùng | tỉ lệ có trang sách ở **cả hai** cấp ∈ [0,015; 0,025] và ≤ N trang / màn (AC-E1-5-5); nếu PO chốt có điều kiện cấp (Q14) thì thêm khoá `page.minLevel` ở `loot.json` và sửa AC này, **không** tự thêm |

### 5.3 Ca biên và không làm
- Hệ số vàng × 1,5: đặt ở `loot.json` / domain, **không sửa `enemies.json`** (có thể được sim đọc ⇒ nguy cơ đổi golden). Dev-confirm Ben (Q11).
- Cờ: `lootLive` hiện chỉ điều khiển nhánh elite / boss. Quái thường đọc `sources.enemy` không qua cờ. Muốn "tắt cờ = số cũ" cho quái thường phải có chỗ chứa số mới có cờ (Q11, Ben quyết); mặc định BA: khối `live.enemy` chỉ đọc khi `lootLive` = true.
- Lệch baseline elite / boss (R5, Q10) chỉ chặn **AC-E1-5-9**; các AC khác nhận ngay.
- Nếu test `loot.test.ts` / `lootLive.test.ts` đang gắn cứng số cũ, Dev cập nhật số theo khoá cờ, không xoá test.
- Ngoài slot: dòng thưởng ở khung chọn màn (E2-8), cân bằng kinh tế dài hạn (QC), tên mới của vật.
- `rollLoot` ở domain: không import `ui/game/net`; không `Math.random` / `Date.now`.

### 5.4 Golden
Mục 0.2; `rollLoot` không ở `src/sim` ⇒ golden n=1 không đổi; vẫn chạy `src/sim/golden` làm chốt (AC-E1-5-12).

## 6. E1-6 · Ascendancy A: dữ liệu 30 nút mới + schema

**Story.** Là Dev BE, tôi cần `talents.json` có 20 nút mỗi nghề (12 lớn, 8 nhỏ, 4 hướng, 3 cặp khoá nhau) và schema nhận `excludes`, `laneId` tuỳ chọn, `effect`, `skillId`, `icon`, để các slot sau (E2-1 domain, E2-3 giao diện) dựng trên dữ liệu chuẩn mà **không** đổi 30 nút Lối cũ.
**Nguồn:** `TRAN-PHAI-ASCENDANCY.md` v1.01 mục 2 (L1–L11), 4–6, 8, 10 (AC-TP-1, 2, 3, 4 phần dữ liệu, 9, 11); EST mục 5 (B1, B2) · **Tệp:** `src/content/data/talents.json` (440 dòng), `src/content/talentSchemas.ts` · **Phụ thuộc:** E0-5 (chính tài liệu này) · **Dev:** BE, cỡ 2,0; golden "dữ liệu" (chạy `src/sim/golden`).

**Hiện trạng đã kiểm:** `talents.json` khoá gốc `live`, `t4Live`, `budget`, `trees`; 30 nút, mỗi nút `{id, tier, kind: "major", cost, requires[], gate{level}}`; **không có trường `name`** (tên tầng lấy từ nơi khác). 30 nút mới = 3 nghề × (4 nhỏ rẽ T2 của 2 Lối + 2 nhánh phụ × 3 nút) = 6 lớn + 24 nhỏ.

### 6.1 Ma trận dữ liệu (mỗi nghề; số kiểm theo Ascendancy mục 2)
| Hướng (nhánh) | Nút lớn (giá) | Nút nhỏ (giá 1) | Có `laneId` | `excludes` |
|---|---|---|---|---|
| Lối 1 (cũ) | T0 0 · T1 1 · T2 1 · T3 1 · T4 3 | 2 nút rẽ ở T2 (`m2a`, `m2b`) | có | `m2a` ↔ `m2b` |
| Lối 2 (cũ) | T0 0 · T1 1 · T2 1 · T3 1 · T4 3 | 2 nút rẽ ở T2 | có | `m2a` ↔ `m2b` |
| Tuyệt kỹ phụ A | 1 nút lớn (giá 1 hoặc 3) | 2 nút (`b1`, `b2`) | không | A.lớn ↔ B.lớn |
| Tuyệt kỹ phụ B | 1 nút lớn | 2 nút | không | B.lớn ↔ A.lớn |
| **Cộng mỗi nghề** | **12 lớn** | **8 nhỏ** = **20 nút** | 2 nhánh | **3 cặp** |
Giá: Lối trọn = 6 + 1 = **7 ≤ 8**; tuyệt kỹ phụ trọn ∈ {3, 5}; tổng giá cây = **24 > 8**; điểm tối đa bé có = 8 (4 mốc × 2).

### 6.2 AC
| Mã | Given | When | Then (kiểm bằng máy) |
|---|---|---|---|
| AC-E1-6-1 (TP-1) | `talents.json` mới | đếm theo nghề | mỗi nghề đúng 20 nút: 12 `major` + 8 `minor`; đúng 4 nhánh, trong đó đúng 2 nhánh có `laneId` Lối cũ; **tổng 60 nút** (30 cũ + 30 mới) |
| AC-E1-6-2 (TP-1) | bản chụp giá trị 0.9.2 của 30 nút lớn cũ (hằng trong test) | so sánh | `id`, `tier`, `kind`, `cost`, `requires`, `gate` của 30 nút cũ **trùng 100 %**; không nút cũ nào bị xoá / đổi id |
| AC-E1-6-3 (TP-2) | mọi nút | kiểm giá | mọi `major` có `cost ∈ {0, 1, 3}` (0 chỉ ở T0); mọi `minor` có `cost = 1`; tổng giá cây mỗi nghề = 24 (> `budget` 8); giá trọn nhánh Lối = 7; nhánh phụ ∈ {3, 5} |
| AC-E1-6-4 (TP-3) | đồ thị `requires` | duyệt | không vòng; mọi nút đi tới được từ Tâm (gốc); mỗi nhánh có ≥ 1 nút lớn có ≥ 2 nút con và ≥ 2 nút nhỏ; mọi nút nhỏ có `requires` là nút lớn **cùng nhánh** |
| AC-E1-6-5 (TP-4 phần dữ liệu) | trường `excludes` | kiểm | đúng 3 cặp mỗi nghề; **đối xứng** (A liệt kê B thì B liệt kê A); id trong `excludes` đều tồn tại và cùng nghề; không nút nào tự loại mình |
| AC-E1-6-6 (TP-9) | nút lớn phụ (6 nút, 2 / nghề) | kiểm `skillId` | `skillId` ∈ danh sách hành vi **có sẵn** trong `skills.json` (10 hành vi: `ice_wall`, `rain`, `root_zone`, `power_shot`, `dash`, `slow_zone`, `shield`, …); không tạo hành vi mới; theo B1 của EST: Cứu Hộ = `dash` (bỏ "đỡ dậy"), Núi Trấn = **một** hành vi (Q12) |
| AC-E1-6-7 (TP-9; v1.02, PD-571) | nút nhỏ (24 nút) | kiểm `effect {param, delta, cap}` | luật khoá **theo nhánh**: nhánh **có `laneId`** (Lối): `param` ∈ khoá `LaneParams` **của đúng Lối đó** (có trong `tiers[2..3].params` của Lối, kiểm lúc nạp); nhánh **phụ** (không `laneId`): `param` ∈ **{`range`, `radius`, `cdr`, `dur`, `slow`}** = tham số của **chiêu phụ**. **Không** nút nhỏ nào đổi chỉ số cả nhân vật (`characterStats` / `ItemStatId` **bị loại** khỏi `EFFECT_PARAMS` của nút nhỏ); `delta` ≠ 0; |`delta`| ≤ `cap`; **không** nút nhỏ nào đổi cơ chế (không `skillId`). Dữ liệu PD-571: Tường Lâu `dur` +2000, Dây Lâu `dur` +1000, Quái Chậm `slow` −0,1 (sàn 0,1). Nguồn: PD-571, EST §8.2 Q-E2-1, TRAN-PHAI AC-TP-9 |
| AC-E1-6-8 (schema) | `talentSchemas.ts` | tải 4 tệp lỗi giả | zod **từ chối** (thông báo nêu nút lỗi): `excludes` trỏ nút không tồn tại; `minor` có `cost ≠ 1`; `effect` thiếu `cap`; `skillId` không có trong `skills.json`; `branches[].laneId` rỗng nhưng nút có `gate` của Lối |
| AC-E1-6-9 (schema) | tệp hợp lệ | tải | `laneId` tuỳ chọn ở nhánh phụ; `excludes` (mảng chuỗi), `effect`, `skillId`, `icon` tuỳ chọn ở nút; **tương thích ngược**: tệp 0.9.2 (30 nút, không trường mới) vẫn tải được |
| AC-E1-6-10 (TP-11) | 30 nút mới | kiểm tên (nơi lưu tên: Q13) | mọi tên ≤ 2 từ, 100 % tiếng Việt, không chứa `T.B.D` hoặc `[tạm]`; không chứa từ trong danh sách cấm của PoE do QC lập (nếu có); 30 nút cũ **miễn** (giữ tên hiện có) |
| AC-E1-6-11 | nút phụ | kiểm `tier` | nút phụ có `tier` = mốc (1 hoặc 3), **không** dùng 0 và 4 (nodeState coi T0 là "Lối đang chọn", T4 khoá tới 0.9.7); nút nhỏ rẽ T2: `tier 2`, `gate` như T2 (cấp 20), `requires [<lane>.t2]` |
| AC-E1-6-12 (golden) | dữ liệu mới | chạy | `npx vitest run src/sim/golden` đạt toàn bộ; `git diff --stat -- src/sim/golden` rỗng; thêm ca "bật cờ, mua 0 nút mới ⇒ trùng bit" **chỉ là điều kiện cho E2-2**, slot này chỉ cần golden đạt; `node tools/check-boundaries.mjs` sạch; `t4Live` vẫn `false` |
| AC-E1-6-13 (mới v1.01, Ascendancy L5; v1.02 sửa) | 30 nút mới | kiểm `gate` | mỗi nút có `gate.level` và `gate.story` **giống nút cũ cùng `tier` của nghề đó** (`tier 1` ⇒ cấp 10 + `TL-<classId>-10`; `tier 2` ⇒ 20 + `-20`; `tier 3` ⇒ 30 + `-30`); không nút nào có điều kiện mở mới ngoài `gate` và `requires`. **v1.02: BỎ vế "nút nhỏ có `gate` của nút lớn cha"** (tự mâu thuẫn với vế "cùng `tier`": 6 nút nhỏ phụ `cuu_ho.b1/b2`, `tuong_bang.b1/b2`, `bay_day.b1/b2` có `tier 2` ⇒ gate cấp 20, còn nút lớn cha `.a` cấp 10; Tiara lô 2 `c22add4b` RUN-093-D1-L2 đo: "cùng `tier`" đúng **30/30**, "gate của cha" lệch **6**). Dữ liệu và AC-E1-6-11 theo "cùng `tier`", đúng TRAN-PHAI mục 4–6 (nút nhỏ phụ "cấp 20") |

### 6.3 Ca biên và không làm
- **Save 0.9.2:** E1-6 chỉ đổi dữ liệu, giữ id / giá / cổng 30 nút cũ ⇒ save cũ vẫn hợp lệ. Migration `earned = max(earned, spent)` và theo bé thuộc **E2-1**, không làm ở đây.
- **B2 (EST §5):** cờ `tal:<classId>:<nodeId>` đã nằm trong `CharacterRecord.flags` riêng từng người chơi ⇒ **không** đổi khoá cờ, không cần chuyển cờ ở E1-6.
- **Cứu Hộ (`cuu_ho`)**: nút lớn nói "lao tới bạn ngã và đỡ dậy" nhưng EST B1 nói "đỡ dậy" không phải hành vi chiêu ⇒ theo mặc định PO **bỏ đỡ dậy, giữ `dash`**, và nút nhỏ `cuu_ho.b1` "Đỡ Nhanh" (đỡ dậy nhanh hơn ~30 %) mất nghĩa nếu không có tham số `reviveMs` cộng được. Q12 (PO): đổi `b1` hay giữ theo `characterStats`.
- **Núi Trấn (`nui_tran`)**: một chiêu = một hành vi; chọn **một** (mặc định BA: `slow_zone`, hợp với nút nhỏ "Vùng Rộng" / "Quái Chậm"). Q12.
- Tên 30 nút trong tài liệu Ascendancy là **tên tạm** (L11): ghi "tạm" ở tài liệu, không ghi `[tạm]` vào dữ liệu.
- Không thêm hành vi chiêu, không sửa `src/sim`, không sửa `engines.json` (EST: "không đổi").
- Nút nhỏ **chỉ có hiệu lực sau khi mua**; E1-6 không bật hiệu lực nào ⇒ 0 khác biệt golden.

### 6.4 Golden
Mục 0.2, cột EST "dữ liệu": chạy `npx vitest run src/sim/golden` (AC-E1-6-12).

## 7. Câu hỏi mở (người quyết; mặc định đang dùng, PO ký Default-in-force)

| # | Slot | Câu (lời thường) | Người quyết | Mặc định đang dùng | Nếu sai thì |
|---|---|---|---|---|---|
| Q1 | E1-1 | Tên điền sẵn trùng tên hồ sơ đã có thì sao? Bé chưa biết gõ sẽ kẹt (nút Bắt đầu xám) | **PO (Mia)** | giữ luật kiểm tên (xám + thông báo); chỉ 🎲 hoặc người lớn gỡ | PO thêm luật tự đổi tên ⇒ BA viết lại AC-E1-1-9 |
| Q2 | E1-1 | Thẻ nào nổi bật khi có nhiều hồ sơ, và có đổi dòng phụ của thẻ sang 3 icon (UX-01) không? | **Designer (Dom)** + PO nhận | nổi bật = chơi gần nhất; **không** đổi dòng phụ (ngoài PLAN) | đổi dòng phụ thêm AC mới |
| Q3 | E1-1 | Danh sách tên cho nút 🎲 (O4) | **Designer (Dom)** liệt kê, **Mia** kiểm 100 % tiếng Việt | chưa có ⇒ AC-E1-1-11 (không có 🎲) | có danh sách ⇒ AC-E1-1-10 |
| Q4 | E1-2 | Ký tự `␣` của nút Space có ẩn cùng J / K / L không (PD-562 chỉ nêu J / K / L)? | **PO (Mia)** | ẩn cả `␣` | giữ `␣` ⇒ sửa AC-E1-2-1 |
| Q5 | E1-3 | Icon cho mọi loại mục tiêu, hoàng hôn / bình minh, "Quái Lv", tiền tố ★ / ◆, ngưỡng bề ngang khung | **Designer (Dom)** (spec E0-6) | AC-E1-3-8 (≤ 20 %), AC-E1-3-11, AC-E1-3-13 như đã ghi; loại chưa có icon giữ chữ cũ | số / icon của Dom thay mặc định |
| Q6 | E1-3 | "Dãy icon dưới khung nhân vật" của Harry có đúng là đồng hồ cỗ máy + thẻ đội (độ tin 55 %, chờ ảnh); có làm "vòng đo quanh icon Lối" không? | **PO (Mia)** qua Harry (ảnh) | đúng như giả định; **không** làm vòng đo | nếu khác, phần US-093-6 dừng, hỏi PO |
| Q7 | E1-3 | Nút Máu / bình thuộc `TouchControls.ts` (cùng tệp E1-2): làm DR-20 sau E1-2 hay cùng agent? | **Tech (Ben)** | sau khi E1-2 gộp, hoặc cùng agent | song song ⇒ xung đột gộp |
| Q8 | E1-4 | 24 / 71 tên quest dài hơn 24 ký tự; rút gọn, wrap hay viết lại tiêu đề? | **PO (Mia)** | wrap tối đa 2 dòng (AC-E1-4-11); không đổi dữ liệu | PO muốn ≤ 24 ký tự ⇒ viết lại 24 tiêu đề (việc nội dung) |
| Q9 | E1-4 | "Số màn" trong ô 📍 là gì (dữ liệu quest chỉ có vùng)? | **Designer (Dom)** | chỉ icon + tên vùng | Dom nêu nguồn số màn ⇒ thêm AC |
| Q10 | E1-5 | Số "hiện" của tinh anh (0,6 món) và boss (1,25) trong US-093-8 là số trước `lootLive`; đang chạy: tinh anh ≈ 1,3–1,5, boss lặp ≈ 1,5–1,7, lần đầu ≈ 2,5–2,75. Đích 1,2 / 2 món (US) **thấp hơn** hiện tại. Chốt đích nào? Và N trang sách tối đa / màn? | **PO (Mia)** + **Ben** | không giảm so với 0.9.2 (AC-E1-5-9); N = 2 [tạm] | PO chốt dải mới ⇒ BA sửa AC-E1-5-9 / -5 |
| Q11 | E1-5 | Số mới của quái thường nằm ở đâu để tắt cờ = số cũ; hệ số vàng ở đâu (không sửa `enemies.json`) | **Tech (Ben)** | khối `live.enemy` đọc khi `lootLive`; hệ số vàng ở `loot.json` | Ben chọn cách khác ⇒ chỉ đổi AC-E1-5-1 / -3 |
| Q12 | E1-6 | Cứu Hộ bỏ "đỡ dậy" thì nút nhỏ `cuu_ho.b1` "Đỡ Nhanh" đổi thành gì? Núi Trấn chọn `slow_zone` hay `shield`? Tên 30 nút "tạm" duyệt khi nào? | **PO (Mia)** (Ben xác nhận hành vi) | `b1` giữ nếu `reviveMs` cộng được từ `characterStats`, nếu không đổi thành "hồi chiêu −10 %"; Núi Trấn = `slow_zone` | PO đổi ⇒ sửa dữ liệu, AC-E1-6-6 / -7 giữ nguyên |
| Q13 | E1-6 | Tên nút (≤ 2 từ) lưu ở đâu: trường `name` mới trong `talents.json` hay i18n (nút cũ chưa có `name`)? | **Tech (Ben)** | trường `name` tuỳ chọn trong `talents.json` cho 30 nút mới | đặt ở i18n ⇒ AC-E1-6-10 đổi nơi quét |
| Q14 | E1-5 | US-093-8 ghi sách quái "0,02 mỗi quái **cấp ≥ vùng**": "cấp ≥ vùng" là gì (cấp tối thiểu của vùng?) và có cần điều kiện không? Mã đang rơi cho mọi quái, trần 2 trang / màn đã chặn lạm dụng | **PO (Mia)** | không điều kiện cấp (AC-E1-5-16), trần N = 2 / màn | PO chốt điều kiện ⇒ thêm khoá + sửa AC-E1-5-16 |
| Q15 | E1-5 | "Mảnh `shards` + 1" của boss: +1 mảnh cộng vào mỗi lần hạ boss (mọi `kind: boss`); "boss phụ" chưa có nguồn riêng trong `claimReward`; hệ số EXP boss ×1,5 đặt ở `loot.json` | **Tech (Ben)** xác nhận, **PO (Mia)** nếu đổi nghĩa | +1 mảnh mọi lần hạ boss, hệ số EXP + mảnh ở `loot.json` khối `live` | Ben chọn chỗ khác ⇒ chỉ đổi AC-E1-5-13 / -15 |

## 8. Điều kiện nhận việc (DoR) và độ phủ

| Mục | E1-1 | E1-2 | E1-3 | E1-4 | E1-5 | E1-6 |
|---|---|---|---|---|---|---|
| Story + nguồn | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| AC có số đo (px / ms / khổ / ≥ 44 px) | ✓ | ✓ | ✓ (một số chờ Dom) | ✓ | ✓ (tỉ lệ) | ✓ (đếm) |
| Ma trận data × UI | ✓ | ✓ | ✓ | ✓ | ✓ (nguồn × đầu ra) | ✓ |
| Ca biên | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Tệp chạm (từ EST) | ✓ | ✓ | ✓ (+R1) | ✓ | ✓ | ✓ |
| Phụ thuộc | E0-6 | E0-6 | E0-6 · Q5 | E0-6 | — | E0-5 |
| Điều kiện golden | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Câu mở có người quyết | Q1–Q3 (đã chốt) | Q4 (đã chốt) | Q6, Q7 | Q8, Q9 | Q10, Q11, Q14, Q15 | Q12, Q13 |

**Độ phủ đầu vào → AC:** DR-01 → AC-E1-1-1…4 · DR-02 (PD-561) → AC-E1-1-5…12 · DR-18 → AC-E1-1-13 · DR-08 (PD-562) → AC-E1-2-1…9 · US-093-6 (AC-093-6-1…5) → AC-E1-3-1…6 (+ -17) · DR-03 → AC-E1-3-7…13 · DR-20 → AC-E1-3-14…15 · US-093-2 (AC-093-2-1…7) → AC-E1-4-1…10 (+ -11 từ R4, -12…14 từ rà v1.01) · US-093-8 (AC-093-8-1…4, 8) → AC-E1-5-1…12 (+ -13…16 từ rà v1.01) · Ascendancy AC-TP-1, 2, 3, 4 (dữ liệu), 9, 11 → AC-E1-6-1…11 (+ -12 golden, -13 cổng L5). **Số AC: 13 + 9 + 17 + 14 + 16 + 13 = 82** (73 ở v1.00 + 9 mới ở v1.01). Truy vết từng dòng US → AC → trạng thái: mục 9.
Không có AC của AC-093-5 / -7 / -4a (đợt 2), AC-TP-5…8, 10, 12…14 (E2-1…4, E3).

## 9. Bảng truy vết: dòng US → AC → trạng thái (K-251230-419)

Rà ngày 30/12/2026 so với US-093 v1.01, PLAN-093 (DR), TRAN-PHAI-ASCENDANCY v1.01, SPEC-093-D1 v1.00, `.claude/DECISIONS.md` (K412 / K413 / K414-DONE). Trạng thái theo các commit đã có trên `origin/release/0.9.3`: Charlie `6e156f47` (E1-4), Hank `dad0b0bd` (E1-5), Brian `f3d4f8f8` (tab **Pet** BUG-R4-01: **không thuộc** AC nào của D1, không tính). "Đã làm" = mã có trên nhánh; cột ghi chú nói rõ chỗ **thiếu test**. E1-1, E1-2, E1-3, E1-6 chưa có commit nào.

| # | Dòng US / ma trận | AC | Trạng thái | Ghi chú |
|---|---|---|---|---|
| T01 | US-093-2 · AC-093-2-1 bố cục 3 cột, map ≥ 40 % | E1-4-1 | **Đã làm** | `6e156f47`, e2e quest_board_093 |
| T02 | US-093-2 · AC-093-2-2 không cuộn, cuộn trong cột | E1-4-2 | **Đã làm** | `6e156f47` |
| T03 | US-093-2 · AC-093-2-3 nút ≥ 44 px | E1-4-3 | **Đã làm** | `6e156f47` |
| T04 | US-093-2 · AC-093-2-4 4 phần tử, ≥ 3 icon | E1-4-4 | **Đã làm** | `6e156f47` |
| T05 | US-093-2 · AC-093-2-5 thưởng khớp dữ liệu, ẩn khi không có | E1-4-5, -6, -7 | **Đã làm** | `6e156f47` + `questBoard093.test.ts` |
| T06 | US-093-2 · AC-093-2-6 đổi cửa như cũ | E1-4-8 | **Đã làm** | `6e156f47` |
| T07 | US-093-2 · AC-093-2-7 reduced-motion + golden | E1-4-10, mục 0.2 | **Đã làm** | golden 35/35 (K413-DONE) |
| T08 | US-093-2 · ý "⭐ tên ≤ 24 ký tự" | E1-4-11 | **Đã làm** | wrap 2 dòng (`-webkit-line-clamp: 2`); Q8 còn mở |
| T09 | US-093-2 · ý "📍 icon vùng + **số màn**" | Q9 | **Hoãn / ngoài D1** | dữ liệu quest chỉ có vùng; không bịa số màn |
| T10 | US-093-2 · ý nút cửa "icon vùng + tên + **huy hiệu cấp**" | **E1-4-12 (mới)** | **Đã làm** | mã có (`Màn x · a–b`, `6e156f47`); **thiếu test** ⇒ AC mới |
| T11 | US-093-2 · ý bước "◇ / ✓ và tiến độ n/m" | **E1-4-13 (mới)** | **Đã làm** | giữ từ 0.9.2; **thiếu test** ⇒ AC mới |
| T12 | US-093-2 · ý "chữ chỉ hiện khi bật chữ đầy đủ" | ca biên 4.3 | **Hoãn / ngoài D1** | không đổi (giữ chữ bước như cũ); Ben xác nhận |
| T13 | US-093-2 · ý thẻ Thử Luyện không thay bản đồ | E1-4-9 | **Đã làm** | `6e156f47` |
| T14 | US-093-2 · ma trận: 0 cửa / không bản đồ | **E1-4-14 (mới)** | **Đã làm** | CSS `.qb-doors:empty` có; **thiếu test** ⇒ AC mới |
| T15 | US-093-6 · AC-093-6-1 ẩn thẻ đội khi chơi một mình, N thẻ khi tổ | E1-3-1, -2 | **Chưa làm** | Sven; chưa commit |
| T16 | US-093-6 · AC-093-6-2 không ★, có `machine-gauge` | E1-3-3, -4 | **Chưa làm** | ★ đã bỏ ở 0.9.2 (K-394); thiếu id vùng (R2) |
| T17 | US-093-6 · AC-093-6-3 chạm hiện hộp 1 câu ≤ 60 ký tự | E1-3-5 | **Chưa làm** |  |
| T18 | US-093-6 · AC-093-6-4 dải không thêm chiều cao | E1-3-6 | **Chưa làm** |  |
| T19 | US-093-6 · AC-093-6-5 golden | E1-3-16, mục 0.2 | **Chưa làm** |  |
| T20 | US-093-6 · ý "mọi icon còn lại có aria-label, chạm hiện giải thích" | **E1-3-17 (mới)** | **Chưa làm** | trước v1.01 không có AC |
| T21 | US-093-6 · ý "vòng đo quanh icon Lối" | Q6 | **Hoãn / ngoài D1** | không làm (ngoài AC-093-6-1…5) |
| T22 | PLAN DR-03 · mục tiêu bằng icon (khung gọn, DQ-2, DQ-7) | E1-3-7, -8, -9, -10, -13 | **Chưa làm** | v1.01 đã áp DQ-2, DQ-7 |
| T23 | PLAN DR-03 · ngày / đêm thành mặt trời / trăng | E1-3-11 | **Chưa làm** |  |
| T24 | PLAN DR-03 · "Quái Lv" thành 👾 + số (DQ-3) | E1-3-12 | **Chưa làm** |  |
| T25 | PLAN DR-20 · dời Máu + bình (DQ-5) | E1-3-14, -15 | **Chưa làm** | sau E1-2 gộp (R1, Q7) |
| T26 | PLAN DR-01 · ▶ Chơi to, "Người chơi mới" nút phụ | E1-1-1…4 | **Chưa làm** | Mason; chưa commit |
| T27 | PLAN DR-02 · tên điền sẵn, Bắt đầu sáng (PD-561; DQ-6) | E1-1-5…9, -12 | **Chưa làm** | v1.01: AC-9 theo DQ-6 |
| T28 | PLAN DR-02 · 🎲 từ tên có sẵn (DQ-1) | E1-1-10, -11 | **Chưa làm** | danh sách Sữa / Bơ / Kem |
| T29 | PLAN DR-18 · tab Căn cứ focus khác tab chọn | E1-1-13 | **Chưa làm** | thuần CSS (Brian `f3d4f8f8` là tab **Pet**, không phải DR-18) |
| T30 | PLAN DR-08 · cảm ứng ẩn J/K/L/␣, khoá 🔒 + cấp, viền đứt, PC giữ (PD-562; DQ-4) | E1-2-1…9 | **Chưa làm** | Hank (K-418); chưa commit |
| T31 | US-093-8 · AC-093-8-1 số đủ + zod + golden | E1-5-1, -2, -3 | **Đã làm** | `dad0b0bd`; golden 35/35 |
| T32 | US-093-8 · AC-093-8-2 10 000 quái: đồ / bình / sách | E1-5-4 | **Đã làm** | `dad0b0bd` (đo 0,30 / 0,15 / ≈ 0,019) |
| T33 | US-093-8 · AC-093-8-3 tinh anh 1,1–1,3, boss 1,8–2,2 món | E1-5-9 | **Hoãn / ngoài D1** | chờ Q10 (K414: AC-9 hoãn); pity ở E1-5-7 **đã làm** |
| T34 | US-093-8 · AC-093-8-4 vàng/giờ ≤ 1,6×, giá shop không đổi | E1-5-8 | **Đã làm** | `dad0b0bd` |
| T35 | US-093-8 · AC-093-8-5 `reward-row` khớp bảng loot | — | **Hoãn / ngoài D1** | thuộc E2-8 (đợt 2), ngoài D1 |
| T36 | US-093-8 · AC-093-8-6 `reward-row` không cuộn, ≥ 11 px | — | **Hoãn / ngoài D1** | thuộc E2-8 |
| T37 | US-093-8 · AC-093-8-7 không cơ chế quay | E1-5-11 (+ E2-8) | **Đã làm** | phần luật rơi **đã làm**; phần khung chọn ở E2-8 |
| T38 | US-093-8 · AC-093-8-8 sách dùng `page:skill`, trần | E1-5-5, -11 | **Đã làm** | `dad0b0bd` (trần 2 / màn) |
| T39 | US-093-8 · bảng: quái thường đồ 0,30, bình 0,15 | E1-5-3, -4 | **Đã làm** | `dad0b0bd` |
| T40 | US-093-8 · bảng: sách quái 0,02 "cấp ≥ vùng", trần N | E1-5-4, -5, **-16 (mới)** | **Đã làm** | mã rơi mọi cấp; điều kiện cấp = Q14; thiếu test cấp |
| T41 | US-093-8 · bảng: vàng quái × 1,5 | E1-5-3, -8 | **Đã làm** | `dad0b0bd` |
| T42 | US-093-8 · bảng: tinh anh 1,2 món | E1-5-9 | **Hoãn / ngoài D1** | Q10 |
| T43 | US-093-8 · bảng: tinh anh sách 0,25 | E1-5-3, -4 | **Đã làm** | `dad0b0bd` (`page.elite`) |
| T44 | US-093-8 · bảng: boss ≈ 2 món | E1-5-9 | **Hoãn / ngoài D1** | Q10 |
| T45 | US-093-8 · bảng: boss vàng × 1,5 (và tinh anh) | **E1-5-14 (mới)** | **Đã làm** | mã có (`goldMultiplier` nhân cả boss); **thiếu test** ⇒ AC mới |
| T46 | US-093-8 · bảng: boss **EXP × 1,5** | **E1-5-13 (mới)** | **Chưa làm** | mã **chưa** nhân EXP boss (chỉ vàng); lỗi độ phủ v1.00 (Hank phát hiện) |
| T47 | US-093-8 · bảng: boss mảnh `shards` + 1 | **E1-5-15 (mới)** | **Chưa làm** | mã chưa có; Q15 |
| T48 | US-093-8 · bảng: boss lần đầu + 1 trang sách | E1-5-6 | **Đã làm** | `dad0b0bd` (`page.bossFirst = 1`) |
| T49 | Ascendancy L1 / AC-TP-1 · 20 nút, 4 nhánh, 60 nút, 30 nút cũ giữ | E1-6-1, -2 | **Chưa làm** | BE chưa nhận |
| T50 | Ascendancy L2–L4 / AC-TP-2 · giá, tổng 24 > 8, Lối trọn 7 | E1-6-3 | **Chưa làm** |  |
| T51 | Ascendancy AC-TP-3 · đồ thị, ngã rẽ, nút nhỏ ≥ 2 | E1-6-4 | **Chưa làm** |  |
| T52 | Ascendancy L6 / AC-TP-4 (dữ liệu) · 3 cặp `excludes` đối xứng | E1-6-5 | **Chưa làm** | phần "mua B bị từ chối" thuộc E2-2 |
| T53 | Ascendancy L9 / AC-TP-9 · `skillId` có sẵn, nút nhỏ có `cap` | E1-6-6, -7 | **Chưa làm** | Q12 |
| T54 | Ascendancy L11 / AC-TP-11 · tên ≤ 2 từ, tiếng Việt | E1-6-10 | **Chưa làm** | Q13 |
| T55 | Ascendancy L5 · cổng cấp + Thử Luyện của nút mới | E1-6-11, **-13 (mới)** | **Chưa làm** | trước v1.01 chỉ kiểm nút rẽ T2; nhánh phụ chưa có AC |
| T56 | Ascendancy §8 · schema (`excludes`, `laneId`, `effect`, `skillId`, `icon`, tương thích ngược) | E1-6-8, -9 | **Chưa làm** |  |
| T57 | Ascendancy · golden dữ liệu | E1-6-12 | **Chưa làm** |  |
| T58 | Ascendancy L7, L10, AC-TP-5…8, 10, 12…14 | — | **Hoãn / ngoài D1** | E2-1…E2-4 / E3, ngoài D1 |

**Phủ: 58 / 58 dòng US (100 %) đều có AC hoặc lý do hoãn có nguồn.** Đã làm 23 · chưa làm 26 · hoãn / ngoài D1 9. Dòng thiếu AC (hoặc có mã nhưng thiếu test) ở v1.00: **9**, đánh dấu "(mới)" ở cột AC ⇒ **9 AC mới**.

### 9.1 AC mới ở v1.01 (kèm slot và ước lượng)

| AC | Slot | Dev | Việc | Ước |
|---|---|---|---|---|
| AC-E1-5-13 | E1-5 | BE | EXP boss × 1,5: khoá `loot.json` `live` + zod + nhân trong nhánh `boss` của `rewardCommands.ts` + test cờ bật / tắt | **S** (0,25 ngày) |
| AC-E1-5-14 | E1-5 | BE | Test vàng boss / tinh anh × 1,5 (mã đã có) | **S** (0,1) |
| AC-E1-5-15 | E1-5 | BE | Mảnh `shards` + 1 (khoá ở `loot.json`) + test | **S** (0,15) |
| AC-E1-5-16 | E1-5 | BE | Test sách quái không phụ thuộc cấp (Q14) | **S** (0,1) |
| AC-E1-3-17 | E1-3 | FE | `aria-label` + hộp giải thích cho icon HUD còn lại (cùng agent HUD) | **S** (0,25) |
| AC-E1-4-12 / -13 / -14 | E1-4 | FE | Chỉ test (e2e / unit) cho mã đã có; không đổi hành vi | **S** (0,25 gộp) |
| AC-E1-6-13 | E1-6 | BE | Kiểm `gate` của 30 nút mới trong test dữ liệu | **S** (0,1) |

**Việc dev phát sinh: ≈ 1,2 agent-ngày** (toàn S). Thực sự **đổi mã** chỉ 3 việc: AC-E1-5-13, AC-E1-5-15 (Hank, cùng tệp đã sửa) và AC-E1-3-17 (Sven, cùng slot HUD); còn lại là test. **Ngoài phạm vi, không thêm:** hiển thị `reward-row` (E2-8), vòng đo quanh icon Lối (Q6), "số màn" (Q9).

## Tư duy phía sau
v1.01: rà từng dòng US (AC, ý trong lời văn, hàng ma trận) với AC D1 và với mã `origin/release/0.9.3` (diff `dad0b0bd`, `6e156f47`); lỗ hổng lớn nhất là hàng boss của bảng US-093-8 (EXP × 1,5, mảnh + 1, vàng boss) và vài ý trong lời văn US-093-2 / 6. Độ tin cậy 85 %: "Đã làm" dựa trên đọc diff + tên test, chưa chạy lại test.

v1.00: Nguồn: 7 tài liệu 30/12 trên `origin/docs/us-093` + grep có mục tiêu mã và dữ liệu cùng nhánh (đã đo bằng script: 71 quest có `giver`, 24 tiêu đề > 24 ký tự, 6 Lối đều ≤ 60 ký tự, hp + mana = 80,8 % trọng số tiêu hao). Chọn: AC theo mẫu Given / When / Then có số đo; đặt mã `AC-E1-<slot>-n` để QC gắn TC; gom 5 phát hiện lệch giữa tài liệu và mã vào mục 0.3 thay vì đoán cách sửa (R1 tệp chung, R2 HUD là canvas, R3 ★ đã bỏ, R4 tiêu đề dài, R5 baseline rơi). Giả định: sa21 = `{t 0, r 47, b 21, l 47}` theo e2e có sẵn; "thẻ gần nhất" = `lastPlayedAt` lớn nhất (G1, Q2); chưa có spec Dom nên các số ghi [tạm]. Độ tin cậy: cao cho E1-4, E1-5 (AC 1–8), E1-6; trung bình cho E1-1, E1-2; thấp cho phần DR-03 của E1-3 (chờ Dom) và US-093-6 (Q5 55 %).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-30 | K-251230-493: AC-E1-4-7 thêm ngoại lệ thẻ quest đội: chỉ icon 🎁, không `⭐` / `🪙` (PD-619). Tổng AC giữ **82** | (BA) Celine (BA-1) |
| v1.02 | 2026-12-30 | K-251230-428: AC-E1-1-9 tách (a) còn tên trống / (b) hết tên trống giữ tên nghề + `nameProblem` (DQ-6, `84ba3bf9`); AC-E1-3-10 tách (a) chạm khung mở bảng nhiệm vụ như 0.9.2 / (b) `objectiveOpen` đổi qua hook `toggleObjective()` (K417-DONE, `a9d46a70`); AC-E1-6-7 khoá theo nhánh, bỏ `characterStats`, thêm `dur` / `slow` (PD-571); AC-E1-6-13 bỏ vế "gate của nút lớn cha" (mâu thuẫn: 30/30 cùng `tier`, lệch 6 nút; Tiara `c22add4b`). Tổng AC giữ **82** | (BA) Celine (BA-1) |
| v1.01 | 2026-12-30 | Rà độ phủ so với US gốc (K-251230-419): +bảng truy vết mục 9 (58 dòng US, 100 %); +9 AC (E1-3-17, E1-4-12…14, E1-5-13…16, E1-6-13; tổng 82) gồm EXP boss × 1,5 và mảnh + 1; áp DQ-1, 3, 4, 5, 6, 7 vào AC-E1-1-9…11, E1-3-7, -8, -12, -14, -15; +Q14, Q15; trạng thái theo `6e156f47`, `dad0b0bd` | (BA) Celine (BA-1) |
| v1.00 | 2026-12-30 | Bản đầu: 6 slot đợt 1 (E1-1…E1-6) thành Dev-Ready, 73 AC, ma trận data × UI, ca biên, 5 rủi ro chéo (R1–R5), 13 câu mở có người quyết; thẻ K-251230-411 | (BA) Celine (BA-1) |
