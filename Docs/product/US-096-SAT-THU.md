Phiên bản: v1.14 · 2027-01-01

# 0.9.6 · Nghề Sát Thủ (hệ Ám) · User Story + AC Dev-Ready

Thẻ K-251231-548 (S96-01) · (BA) Celine (BA-1) · Sprint 0.9.6 (PD-636: 0.9.6 Sát Thủ → 0.9.7 Dược Sĩ → 0.9.8 Gọi Thú → 1.0.0). Trạng thái: chờ Ben (Tech Lead) soát và Mia (PO) nghiệm thu; chưa có TC (S96-06, Helen).

**Chiêu nhập môn cấp 3 (PD-777, bổ sung sau tệp này):** nghề này có thêm 1 chiêu nhập môn ô K ở cấp 3–9, ngoài 10 chiêu mốc; AC ở `SPRINT-098.md` AC-NM-1..6.
Nguồn (đọc 31/12/2026, nhánh `origin/docs/us-093` @ d140496f):
- `Docs/product/SPRINT-096.md` v1.00 (Mia, 31/12): mục S96-01 và bảng "độ sẵn sàng" (mục 2).
- `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.05: Mục 0B.1 (3 vũ khí Sát Thủ), 0B.2 (bảng 10 chiêu), 3.1 (vai, cảm giác), 3.2 (hệ Ám, vòng khắc chế), 3.4 (bộ Bóng Đêm Sao).
- `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.07: cây Sát Thủ 16 nút (mục "Sát Thủ · 16 nút", build mẫu, AC-TP-2/12/17/18/19) + `Docs/design/TRAN-PHAI-RING.md` (hình "Dao chéo", 27/27 nút đo).
- `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.04: §2.3 phần chung (ClassId, `saveVersion 3`, `cls2`, `elements`) và đoạn "v1.02 · NEW-CLASS-01" (tàng hình, aggro, lướt sau lưng, đòn hiểm, co-op), §3.4 bộ đồ (v1.03). Mã `v0.9.5`: `schemas.ts:12` (`ClassId` 3 nghề), `classKit.json` (35 chiêu, `weaponSkills`), `screens.tsx:616` (`.class-card`).

**Chỉ tài liệu, chưa chạy test, chưa sửa mã.** Mọi số lấy từ nguồn trên; số nguồn gọi là [tạm] vẫn là [tạm] và nằm trong dữ liệu (AC so với dữ liệu hoặc công thức, không so cứng số, trừ số đã có trong PLAN / TP / TECH / PD). Chỗ nguồn không có số: ghi "dữ liệu", kèm câu mở (mục 5) có mặc định. Không có tính năng ngoài PLAN, TRAN-PHAI, TECH (mục 0 liệt kê phần cắt).

## 0. Phạm vi và luật cứng

**Làm (đúng SPRINT-096 S96-01, S96-07..13):**

| # | Cụm | US |
|---|---|---|
| A | Nghề và chọn nghề: `ClassId`, thẻ nghề, lưu, `classKit` | US-096-1 |
| B | Cơ chế riêng: tàng hình · aggro · lướt sau lưng · đòn hiểm | US-096-2, 3, 4, 5 |
| C | Hệ Ám + vòng khắc chế (cờ `elements`) | US-096-6 |
| D | 3 vũ khí · 10 chiêu | US-096-7, 8 |
| E | Bộ Bóng Đêm Sao | US-096-9 |
| F | Cây Trấn Phái 16 nút | US-096-10 |
| G | Co-op | US-096-11 |
| H | HUD | US-096-12 |
| I | Điều kiện chung (cổng mọi thẻ) | US-096-13 |

**Không làm (ngoài phạm vi, không đẻ thêm):** Dược Sĩ (0.9.7), Người Gọi Thú (0.9.8), ván đội 4–6 (1.0.0); **Lối / cỗ máy riêng của Sát Thủ** (cột "Cỗ máy (Lối)" của PLAN 0B.2 và hướng Lối Bóng / Nhát / Lướt: SPRINT-096 không có thẻ Lối cho Sát Thủ; xem Q-PO-4); Phản Ứng Hệ (F1); gán hệ cho từng loại quái (xem Q-PO-3); code (tài liệu này chỉ viết US / AC); TC (Helen); số cân bằng cuối (Ben, Kane: S96-02, S96-03); atlas, icon (Dom, Heather: S96-04, S96-05); khoá Balo co-op và 3 bug spec (đã làm / đang làm, SPRINT-096 mục 4); lỗi nhỏ M-A.

**Luật cứng áp cho mọi US (kiểm bằng máy, xem US-096-13):**
1. Luật mới nằm sau cờ: `cls2` (nghề Sát Thủ, vũ khí, bộ đồ, cây, mạng; bật bằng `?cls2` trên đường dẫn, giống `?coop`; mặc định **tắt** ở `WorldOptions` và ở máy cũ) và `elements` (hệ số Ám, mặc định **tắt**). Cờ tắt = 3 nghề cũ y như 0.9.5.
2. **Golden 0 khác biệt:** `npx vitest run src/sim/golden` đạt 35/35, bitparity 3/3, `git diff --stat v0.9.5 -- src/sim/golden` = 0 dòng; không tạo lại `src/sim/golden/*`. Nhánh tàng hình chỉ chạy khi `stealthUntil > time` (golden luôn 0).
3. `src/sim`: 0 lần `Math.random` / `Date.now`; đòn hiểm không rút `rng`.
4. `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch.
5. Giao diện mới: không cuộn dọc ở **667×375** và **932×430** (kể cả vùng an toàn dưới 21 px); nút ≥ **44 px**; icon trước chữ, chữ ngắn; `--sa-*`; giảm chuyển động.
6. **Luật trẻ em:** không PvP (không chiêu nào gây sát thương lên bé khác), không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không streak; không chữ "giết" ở HUD / thẻ nghề / tên chiêu; hạ quái = quái "ngất" tan thành đom đóm (không máu); phong cách anh hùng ngầu, không dễ thương.
7. Tên nhân vật Bơ / Sữa / Kem giữ nguyên; Hộ vệ `guardian`, Pháp sư `mage`, Xạ thủ `ranger`; nghề mới `assassin`, hiển thị "Sát Thủ" (phụ đề "Ninja Bóng Đêm", icon 🌙🗡).

## 1. Từ điển (dùng đúng chữ này trong code, AC, TC)

| Từ | Nghĩa |
|---|---|
| Sát Thủ | nghề `assassin`, hệ Ám (chính) + Gió (lướt); vai: sát thương mục tiêu đơn, mở đường (PLAN 3.1) |
| `cls2` | cờ bật 3 nghề mới, bật bằng `?cls2` trên đường dẫn giống `?coop` (app + `hello.f` mạng `CLS2_FLAG`); 0.9.6 chỉ dùng cho Sát Thủ |
| Tàng hình | trạng thái `stealthUntil > time` của Sát Thủ (chiêu Hóa Bóng) |
| Mục tiêu (aggro) | bé mà quái đang đuổi, chọn ở `World.pickTarget` |
| Pool | danh sách bé quái được phép chọn làm mục tiêu |
| Lang thang | trạng thái quái mất mục tiêu: đi tuần / đứng canh, không đuổi |
| Quái thường / tinh anh / boss | như `enemies.json`; "boss" = `kind: boss` |
| Sau lưng | trúng quái từ cung sau: góc giữa hướng quái nhìn và hướng quái → bé **> 120°** (TECH v1.02) |
| Đòn hiểm | đòn sau lưng hoặc đánh lúc tàng hình, nhân `backstabMul` = **×2,5**, không RNG |
| Lướt sau lưng | `dash` có tham số `behind: 1`: điểm đến = vị trí quái + **1 ô** ngược hướng quái nhìn |
| Hóa Bóng · Lướt Gió · Nhát Sau Lưng · Lướt Chẻ Đôi · Bóng Đánh Theo · Lốc Dao · Màn Đêm · Lướt Liên Hoàn · Phân Thân Bóng · Bão Dao | 10 chiêu kho (PLAN 0B.2); mốc 10 / 20 / 30 / 40 / 50, mỗi mốc 1 chiêu Ám + 1 chiêu Gió |
| Dạng a / b / c | chiêu chạy hơi khác theo vũ khí đang cầm: a = Song Đoản Đao, b = Phi Tiêu Bóng, c = Móng Vuốt Bóng (cơ chế `weaponSkills` có sẵn) |
| Bóng Đêm Sao | bộ đồ Ám của Sát Thủ (PLAN 3.4) |
| Cây Sát Thủ | cây Trấn Phái 16 nút "Dao chéo" (TRAN-PHAI v1.07) |
| `st` | cờ tùy chọn trong snapshot cho bé đang tàng hình |
| Dấu "?" | icon trên quái đang lang thang vì bé tàng hình (không chữ) |

## 2. Giả định TẠM của BA (không hỏi Harry; PO / Ben soát; độ tin cậy ghi cạnh)

| # | Giả định | Vì sao | Tin cậy |
|---|---|---|---|
| G1 | Thẻ nghề Sát Thủ **ẩn** khi cờ `?cls2` tắt (màn đăng ký 3 thẻ y như 0.9.5, không hiện "Sắp có") | AC-TP-19 cùng tinh thần; n=1 giống từng bit | 70 % |
| G2 | Tàng hình hết khi: (a) đủ 3000 ms, (b) Sát Thủ ra **đòn thường hoặc chiêu gây sát thương**, (c) Sát Thủ **nhận sát thương** từ quái / boss / bẫy. Cast Hóa Bóng không tự làm hết | SPRINT-096 "đánh hoặc trúng đòn thì hết" | 75 % |
| G3 | Đòn hiểm áp mọi quái **kể cả boss**; nhân thêm với chí mạng như luật chí mạng hiện có (backstab × crit) | TECH chỉ nói "×hệ số, không RNG"; chí mạng giữ nguyên | 60 % |
| G4 | Màn Đêm: bé trong vùng được **loại khỏi pool** như tàng hình nhưng **không hết khi đánh**; vùng giữ nguyên 5 s | PLAN "bạn khó bị thấy"; "khó" chưa có số | 55 % |
| G5 | Bản thân Sát Thủ tàng hình cũng hiện mờ **50 %** (giống bạn thấy) + viền bóng + 🌙 để bé không "mất mình" | PLAN 3.1 (rủi ro cho bé), TECH 50 % | 60 % |
| G6 | Vòng phụ khai **đủ 5 hệ** trong `combat.elements` (Gió → Độc dược → Sinh Vật → Ám → Sét → Gió); hệ chưa có chiêu thì chưa xuất hiện trong ván | PLAN 3.2 đã chốt vòng; thêm sau không phải sửa bảng | 65 % |
| G7 | 0.9.6 **chưa gán hệ cho quái** (không có thẻ nào gán); vòng khắc chế kiểm bằng dữ liệu thử + test, chưa thấy trong ván | SPRINT-096 không có thẻ "gán hệ quái" | 60 % |
| G8 | Vũ khí là **3 loại riêng** theo PLAN 0B.1 (Song Đoản Đao `dagger`, Phi Tiêu Bóng `shuriken`, Móng Vuốt Bóng `claw`; TECH-SAT-THU-096 §8.1 đảo Q-Ben-3, không dùng lại `sword` / `bow` / `hammer`); PLAN 3.1 / 3.4 còn ghi 2 vũ khí (Đoản Đao Bóng, Song Đao Dài) là bản cũ, **bỏ** | 0B.1 ghi "tên loại chính thức là bảng này" | 80 % |
| G9 | Nhát Sau Lưng lướt tối đa **3 ô** tới quái (bằng Lướt Gió); không có quái trong 3 ô thì không cast, không trừ mana (AC-096-4-3) | nguồn không ghi tầm và ca không mục tiêu; theo mẫu chiêu lướt có sẵn | 50 % |
| G10 | Chỉ số gốc Sát Thủ (hp, mana, atk, def, tăng trưởng) do Ben / Kane điền; AC chỉ kiểm đủ trường và bảng cân bằng S96-15 | nguồn không có số | 70 % |
| G11 | "Bóng" của Hóa Bóng, Bóng Đánh Theo, Phân Thân Bóng **không phải thực thể mới**: behavior `shadow` trên Hero (`shadowUntil`, đánh quái gần Sát Thủ nhất) + hình vẽ; bóng nhử chỉ là hình (Ben đã trả lời Q-Ben-1 ở TECH-SAT-THU-096 §7.3) | TECH-SAT-THU-096 v1.00 §7.3 | 85 % |

## 3. Thứ tự làm (gợi ý cho Jarvis; Ben chốt)

| Thứ tự | US | Phụ thuộc |
|---|---|---|
| 1 | US-096-1 (nền `cls2`, `ClassId`, lưu) | S96-02 duyệt |
| 2 | US-096-2, 3, 4, 5 (sim: tàng hình, aggro, lướt, đòn hiểm) | 1 |
| 3 | US-096-6 (hệ Ám) | 1 |
| 4 | US-096-7, 8, 9 (vũ khí, chiêu, bộ đồ: dữ liệu) | 1, 2–5; số của Kane (S96-03) |
| 5 | US-096-10 (cây) | 1, 7 (vũ khí) |
| 6 | US-096-11 (co-op) | 2, 3 |
| 7 | US-096-12 (HUD) | 2, 3, 8; atlas / icon (Dom, Heather) |
| Cổng | US-096-13 | mọi thẻ |

---

## 4. Các User Story

Bảng AC: **Mã · Gốc (nguồn) · Cho · Khi · Thì · Kiểm bằng.** "FC" = luật cấm (kiểm quét).

### US-096-1 · Nghề và chọn nghề (A)

**Là** bé, **tôi muốn** chọn nghề Sát Thủ khi tạo nhân vật, **để** chơi nghề ninja bóng đêm.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-1-1 | TECH §2.3 (1) · SPRINT S96-07 | Mã nguồn | `ClassId` thêm giá trị `assassin` | `npx tsc --noEmit` 0 lỗi (mọi `Record<ClassId, …>` có khoá `assassin`: `itemization.json` `classStats` + `defaultVariant`, `recipes.json` mọi `byClass` có dòng Sát Thủ, nếu thiếu thì nạp content lỗi); `classes.json` (`weapons: ["dagger","shuriken","claw"]` (TECH §8.1, hết [TẠM])) + `classKit.json` có lớp `assassin` | tsc + vitest content |
| AC-096-1-2 | G1 · AC-TP-19 | Không có `?cls2` (mặc định, giống `?coop` tắt) | Mở màn đăng ký | Có đúng **3** `.class-card` (Hộ vệ, Pháp sư, Xạ thủ), không thẻ "Sắp có" mới; ảnh màn y như 0.9.5 | e2e `e1_1_vao_game` + ảnh chụp |
| AC-096-1-3 | PLAN 3.1 | Có `?cls2` (giống `?coop`) | Mở màn đăng ký | Có **4** `.class-card`; thẻ thứ 4: tên "Sát Thủ", phụ đề "Ninja Bóng Đêm", icon 🌙🗡 đứng **trước** chữ trong DOM, màu `--class-color` `#8676EA`, không `disabled`, không nhãn "Sắp có" | e2e |
| AC-096-1-4 | mới (theo mã `screens.tsx`) | Bé bấm thẻ Sát Thủ | Chọn | `classId = assassin`; giới tính giữ giá trị đang chọn (nghề này không có preset tên / giới); nút Chơi bật theo luật tên có sẵn | e2e |
| AC-096-1-5 | luật cứng 5 | `cls2` bật, 4 thẻ nghề ở 667×375 (kể cả vùng an toàn dưới 21 px) và 932×430 | Mở màn đăng ký | Không cuộn dọc (`scrollHeight <= clientHeight`); mỗi thẻ ≥ 44 × 44 px | e2e |
| AC-096-1-6 | luật cứng 6 | Chuỗi hiển thị của thẻ nghề (tên, phụ đề, `aria-label`, mô tả ngắn) | Quét | Mô tả ngắn ≤ 12 từ; **0** lần chữ "giết" (không phân biệt hoa thường) | vitest quét chuỗi |
| AC-096-1-7 | TECH-SAT-THU-096 §0, S96-07 | Khoá lưu toàn cục `SAVE_VERSION` (`src/domain/records.ts`) | Ghi bất kỳ bản lưu nào bằng 0.9.6 (có hoặc không có nhân vật Sát Thủ) | `SAVE_VERSION = 4` (từ 3); mọi bundle ghi ra mang `saveVersion = 4`, **không** theo từng nghề | vitest storage |
| AC-096-1-8 | TECH-SAT-THU-096 §1 S96-07 | Bản lưu `saveVersion 3` (0.9.5, 3 nghề) | Mở bằng 0.9.6 | Chạy bước migrate 3→4 (rỗng) trong `src/storage/saveBundle.ts`; cả 3 nhân vật mở đúng, so JSON trước / sau migrate: 0 khoá bị mất, 0 giá trị đổi; bản lưu cũ hơn (2) đi qua chuỗi migrate tới 4 không mất dữ liệu | vitest migrate |
| AC-096-1-9 | TECH-SAT-THU-096 §6 · fail-loud | Trình đọc 0.9.5 (tối đa `saveVersion 3`) gặp bản lưu `saveVersion 4` do 0.9.6 xuất (kể cả không có Sát Thủ) | Đọc | Trả lỗi rõ ràng "hãy cập nhật game" cho **cả bản lưu** (chấp nhận, chốt TẠM lên 4 luôn); không nhập nửa chừng; 0 dữ liệu bị ghi đè | vitest |
| AC-096-1-10 | G10 · SPRINT S96-07 | `classKit.json` lớp `assassin` | Parse bằng zod | Đủ trường như 3 nghề cũ (`baseStats` hp/mana/atk/def, `growth`, `baseSpeed`, `manaRegen`, `hpRegenPct`, `cdr`, `crit`, `basicMul`), 2 dòng `lines`: Ám và Gió; 0 giá trị `NaN` / âm; `git diff v0.9.5 -- ` dữ liệu 3 nghề cũ = 0 dòng | vitest content + git diff |
| AC-096-1-11 | SPRINT S96-04 | Atlas / hình Sát Thủ cho **mỗi giới** | Quét bảng clip | Đủ 5 trạng thái × 3 vũ khí = **15** hình cho mỗi giới (30 cho 2 giới): đứng, chạy, đánh, ngã, tàng hình mờ; thiếu **0** | script quét |
| AC-096-1-12 | SPRINT S96-04 | Hình nghề ở 667×375 và 932×430 | Chụp | Nhìn rõ, không cắt viền; so mẫu Dom ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh] | e2e ảnh chụp |
| FC-096-1-13 | luật cứng 1 | `cls2` tắt hoặc máy cũ | Quét dữ liệu nạp | Dữ liệu `assassin` (lớp, vũ khí, bộ đồ, cây) **luôn được nạp** vào `app.content`; cờ `cls2` chỉ ẩn thẻ nghề và ghế Sát Thủ trên giao diện | vitest |

### US-096-2 · Tàng hình (B)

**Là** bé Sát Thủ, **tôi muốn** hóa bóng để quái không đuổi mình, **để** đi vòng hoặc mở đường cho bạn.

Chiêu **Hóa Bóng** (mốc 10, Ám): tàng hình **3 s**, quái bỏ mục tiêu. Hero thêm `stealthUntil` (mặc định 0). Chiêu behavior `stealth` đặt `stealthUntil = time + durationMs`.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-2-1 | PLAN 0B.2 · SPRINT S96-01 | Sát Thủ có chiêu Hóa Bóng | Cast | `stealthUntil = time + 3000` ms; mana trừ 14; hồi chiêu 8000 ms (8 s) bắt đầu | vitest sim |
| AC-096-2-2 | SPRINT S96-01 · G2 | Sát Thủ đang tàng hình | Đủ 3000 ms | `stealthUntil <= time`; trạng thái tàng hình tắt đúng ở tick đó | vitest sim |
| AC-096-2-3 | SPRINT S96-01 · G2 | Đang tàng hình | Sát Thủ ra **đòn thường** hoặc **chiêu gây sát thương** | `stealthUntil = 0` ngay ở tick ra đòn (đòn đó vẫn là đòn hiểm, AC-096-5-2). Ẩn chỉ mất khi bé tự ra đòn, cast chiêu, hoặc bị đánh; đòn của bóng (Bóng Đánh Theo, nổ Phân Thân Bóng, bóng của Hóa Bóng b / c) **không** làm hết ẩn (TECH §8.5); cast Bóng Đánh Theo / Phân Thân Bóng là hành động của bé nên làm hết ẩn, cast Hóa Bóng thì không | vitest sim |
| AC-096-2-4 | SPRINT S96-01 · G2 | Đang tàng hình | Sát Thủ **nhận sát thương** (quái, boss, bẫy) | `stealthUntil = 0` ngay ở tick bị trúng | vitest sim |
| AC-096-2-5 | G2 | Đang tàng hình | Cast chiêu **không** gây sát thương (Màn Đêm) hoặc di chuyển | Vẫn tàng hình tới hết 3000 ms | vitest sim |
| AC-096-2-6 | G2 | Đang tàng hình | Cast lại Hóa Bóng khi còn hồi chiêu | Không cast được (đang hồi 8 s); `stealthUntil` không đổi | vitest sim |
| AC-096-2-7 | TECH v1.02 · luật cứng 2 | Hero **không** phải Sát Thủ (golden: `stealthUntil` luôn 0) | Mỗi tick | Không bao giờ vào nhánh tàng hình; dòng RNG và vị trí quái giống từng bit 0.9.5 | `npx vitest run src/sim/golden` 35/35, bitparity 3/3 |
| AC-096-2-8 | luật cứng 3 | `src/sim/skills.ts` behavior `stealth` | Quét mã | 0 lần `Math.random` / `Date.now`; không rút `rng` | vitest quét + check-boundaries |
| AC-096-2-9 | save · vào ván mới | Sát Thủ đang tàng hình, bé thoát ván / ván kết thúc | Vào ván mới | `stealthUntil = 0` (không giữ qua ván, không lưu vào bản lưu) | vitest |

### US-096-3 · Aggro: quái bỏ mục tiêu (B)

**Là** bé Sát Thủ, **tôi muốn** quái bỏ rượt khi tôi tàng hình, **để** né hoặc đánh lén; **và là** trẻ chưa biết đọc, **tôi muốn** thấy dấu "?" trên quái để hiểu vì sao nó đứng im.

Trong `World.pickTarget`, bé đang tàng hình bị **bỏ khỏi pool** khi còn bé khác. Nhánh mới đặt **trước** `if (pool.length === 1)` và chỉ chạy khi có bé `stealthUntil > time`.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-3-1 | SPRINT S96-01 · TECH | **n = 1** (một người chơi): quái thường đang đuổi Sát Thủ | Cast Hóa Bóng | Từ tick kế tiếp, mọi quái thường / tinh anh chuyển **lang thang** (không đuổi, không đánh); khoảng cách quái → bé không giảm do đuổi trong 3000 ms | vitest bảng n=1 |
| AC-096-3-2 | SPRINT S96-01 | n = 1, hết tàng hình (AC-096-2-2/3/4) | Tick kế tiếp | Quái trong tầm phát hiện **quay lại đuổi** như luật cũ | vitest bảng n=1 |
| AC-096-3-3 | SPRINT S96-01 · TECH | **n = 2**: Sát Thủ tàng hình, bé B (không tàng hình) còn đứng | Quái chọn mục tiêu | Quái chọn bé B; Sát Thủ không còn trong pool | vitest bảng n=2 |
| AC-096-3-4 | TECH · mọi bé tàng hình | **n = 2** (hoặc 3): mọi bé đứng đều đang tàng hình, hoặc bé còn lại đã ngã | Quái chọn mục tiêu | Pool rỗng → quái lang thang (giống AC-096-3-1) | vitest bảng n=2, n=3 |
| AC-096-3-5 | TECH · bảng n=1/2/3 | **n = 3**: 1 Sát Thủ tàng hình + 2 bé thường | Quái chọn | Quái chọn 1 trong 2 bé thường theo luật chọn hiện có (khoảng cách, `uid` khi hòa); thứ tự và RNG như bé thường | vitest bảng n=3 |
| AC-096-3-6 | SPRINT S96-01 · TECH | **Boss** đang có mục tiêu là Sát Thủ | Sát Thủ tàng hình | Boss **không bỏ mục tiêu**: chỉ giảm ưu tiên Sát Thủ (số trong `combat.json`, Q-Ben-2); khi pool chỉ còn Sát Thủ, boss vẫn đuổi Sát Thủ; không có tick nào boss `target = null` khi còn ≥ 1 bé sống | vitest bảng n=1/2/3 |
| AC-096-3-7 | SPRINT S96-01 · TECH rủi ro | Quái đã bỏ mục tiêu (lang thang) vì tàng hình | Quan sát | Hiện **dấu "?"** (icon, 0 chữ) trên đầu quái; mỗi quái ≤ 1 dấu; dấu **tắt** ngay khi quái đuổi lại | e2e ảnh chụp + vitest cờ |
| AC-096-3-8 | SPRINT S96-01 | Boss (không bỏ mục tiêu) | Sát Thủ tàng hình | **Không** hiện dấu "?" trên boss | vitest |
| AC-096-3-9 | TECH · đường nóng | `pickTarget` khi không ai tàng hình | Mọi ván golden | Nhánh mới không chạy; thứ tự cập nhật thực thể và RNG y như 0.9.5 | golden 35/35 |
| FC-096-3-10 | luật cứng 6 | Quái lang thang vì tàng hình | Quét | Quái không bị đẩy lùi / mất máu / đổi hình chỉ vì mất mục tiêu (không phạt quái) | review PO + vitest |

### US-096-4 · Lướt sau lưng (B)

**Là** bé Sát Thủ, **tôi muốn** lướt ra sau lưng quái, **để** đánh đòn hiểm.

Tham số mới `behind: 1` cho behavior `dash` có sẵn. Chiêu dùng: **Nhát Sau Lưng** (mốc 20, Ám); **Lướt Gió** (mốc 10, Gió) và các chiêu lướt Gió khác là `dash` thường (không `behind`).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-4-1 | TECH v1.02 | `dash` có `behind: 1`, quái nhìn hướng `f`: quái có mục tiêu thì `f` = vector quái → mục tiêu; quái không có mục tiêu thì `f` = hướng di chuyển cuối (`Enemy.facing`), chưa từng đi thì nhìn xuống (0, +1) (TECH §8.5) | Cast Nhát Sau Lưng lên quái Q | Điểm đến = vị trí Q + **1 ô** theo hướng ngược `f` (đứng sau lưng Q) | vitest sim |
| AC-096-4-2 | TECH v1.02 | Điểm đến bị tường chắn (`grid.clearPath` sai) | Cast | Không có chỗ sau lưng → **lướt thường** tới Q; không xuyên tường, không kẹt | vitest sim |
| AC-096-4-3 | G9 · Q-Kane-1 · TECH §7.3 | Quái gần nhất trong tầm Nhát Sau Lưng: dạng a **3 ô**, b **2 ô**, c **2,5 ô** | Cast Nhát Sau Lưng | Chọn quái gần nhất (hòa thì `uid` nhỏ); không quái trong tầm thì không cast, **không trừ mana**, không bắt đầu hồi chiêu; có phản hồi theo AC-096-4-9 (PD-799) | vitest sim |
| AC-096-4-4 | PLAN 0B.2 | Nhát Sau Lưng tới nơi | Đến đích | Gây sát thương ×2,5 (đòn hiểm, AC-096-5-1); mana 18, hồi chiêu 6000 ms | vitest sim |
| AC-096-4-5 | PLAN 0B.2 | Lướt Gió (mốc 10) | Cast | Lướt **3 ô** theo hướng đang nhìn, chém quái trên đường đi; mana 14, hồi chiêu 4000 ms | vitest sim |
| AC-096-4-6 | luật cứng 2 | `dash` của 3 nghề cũ (không `behind`) | Chạy golden | Kết quả y như 0.9.5 | golden 35/35 |
| AC-096-4-7 | luật cứng 3 | Mọi nhánh `behind` | Quét | 0 `Math.random` / `Date.now`; kết quả tất định với cùng đầu vào | vitest 2 lần chạy so bit |
| AC-096-4-8 | PD-800 · G3 | Chỉ có boss (còn sống, đã thức) trong tầm, có đường nhìn | Cast Nhát Sau Lưng dạng a / b / c | Tung được, lướt tới sau lưng boss, đứng ngoài thân boss và không trong tường; boss nhận đòn ×2,5 (boss đang bất khả xâm phạm thì như đòn khác); có cả quái thì vẫn chọn mục tiêu gần nhất | vitest 3 ca |
| AC-096-4-9 | PD-799 | Không có quái / boss trong tầm | Bấm nút chiêu | Toast cảnh báo cùng kiểu «Chưa đủ mana», chữ «🎯 Lại gần quái hơn», 2D và 3D; chỉ bé bấm thấy; chiêu và nghề khác không đổi | vitest + e2e 667×375 |

### US-096-5 · Đòn hiểm (B)

**Là** bé Sát Thủ, **tôi muốn** đòn sau lưng đau gấp rưỡi, **để** thấy mình là ninja.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-5-1 | SPRINT S96-01 · PLAN 0B.2 | Sát Thủ trúng quái từ **sau lưng** (góc hướng quái nhìn `f` ↔ hướng quái → bé **> 120°**; `f` theo AC-096-4-1, quái không có mục tiêu thì `f` = `Enemy.facing`) | Tính sát thương | Sát thương nhân `backstabMul` **×2,5**; đòn của bóng (Bóng Đánh Theo, nổ Phân Thân Bóng, Hóa Bóng c) **không** tính đòn hiểm (hệ số 1, TECH §8.3) | vitest sim |
| AC-096-5-2 | TECH v1.02 | Sát sau lưng **hoặc** đang tàng hình | Đòn đầu tiên trúng | Nhân ×2,5; đòn này làm hết tàng hình (AC-096-2-3). Hai nguồn ẩn không nhân chồng: đòn hiểm tối đa **×2,5** (không ×6,25) | vitest sim |
| AC-096-5-3 | TECH v1.02 | Góc đúng **120°** hoặc nhỏ hơn, không tàng hình | Trúng | **Không** nhân ×2,5 (hệ số 1) | vitest biên 120° / 121° |
| AC-096-5-4 | SPRINT S96-01 · luật cứng 3 | Đòn hiểm | Tính sát thương | **Không RNG**: cùng đầu vào cho cùng sát thương ở 100 % lần chạy; đường tính ×2,5 không rút `rng` (bộ đếm `rng` trước / sau đường này bằng nhau) | vitest 2 lần chạy |
| AC-096-5-5 | G3 | Đòn hiểm trúng **chí mạng** (luật chí mạng `classKit` giữ nguyên, vẫn rút `rng` như cũ) | Tính sát thương | Sát thương = cơ sở × 2,5 × hệ số chí mạng; chí mạng không đổi cách rút `rng` | vitest sim |
| AC-096-5-6 | G3 | Boss, tinh anh | Sát Thủ đánh từ sau lưng | Cũng ×2,5 | vitest sim |
| AC-096-5-7 | TECH v1.02 (trẻ em) | Đòn hiểm trúng | Hiển thị | Hiện **sao vàng**; quái bị đánh văng như mọi nghề; không chữ "giết", không máu | e2e ảnh chụp + quét chuỗi |
| AC-096-5-8 | luật cứng 2 | Hero không phải Sát Thủ | Trúng từ sau lưng | Hệ số 1 (không `backstabMul`); golden không đổi | golden 35/35 |
| AC-096-5-9 | PD-646 · Q-PO-8 | Sát Thủ đứng trong vùng **Màn Đêm** (không tàng hình) | Trúng quái **không** từ sau lưng (góc ≤ 120°) | Hệ số 1 (không `backstabMul`); trúng từ sau lưng (> 120°) vẫn ×2,5 như AC-096-5-1; Màn Đêm không tự cho ×2,5 | vitest biên 120° / 121° trong vùng |

### US-096-6 · Hệ Ám + vòng khắc chế (C)

**Là** bé, **tôi muốn** chiêu Ám có màu và khắc đúng hệ, **để** nhìn màu viền quái mà chọn chiêu.

Hệ Ám: `#1B1F3B` + viền `#B9A7FF`, icon 🌙, họ hình: bóng mờ, trăng lưỡi liềm, khói chàm (PLAN 3.2). Vòng phụ: Gió → Độc dược → Sinh Vật → Ám → Sét → Gió ("mạnh với" hệ kế). Hệ số [tạm] **×1,25** (mạnh) / **×0,8** (yếu); quái không có hệ **×1**. Cờ `elements`.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-6-1 | PLAN 3.2 · SPRINT S96-09 | Dữ liệu | Quét `combat.elements` | Có `Ám`; vòng phụ khai đúng thứ tự Gió → Độc dược → Sinh Vật → Ám → Sét → Gió; hệ số mạnh = 1,25, yếu = 0,8 [tạm], quái không hệ = 1 | vitest content |
| AC-096-6-2 | PLAN 3.2 | `elements` bật; chiêu Ám đánh quái hệ **Sét** (mạnh) | Tính sát thương | ×1,25 | vitest bảng |
| AC-096-6-3 | PLAN 3.2 | `elements` bật; chiêu Ám đánh quái hệ **Sinh Vật** (hệ khắc Ám) | Tính sát thương | ×0,8 | vitest bảng |
| AC-096-6-4 | PLAN 3.2 | `elements` bật; chiêu Ám đánh quái hệ không thuộc cặp (Kim, Lửa…) hoặc không hệ | Tính sát thương | ×1 | vitest bảng |
| AC-096-6-5 | PLAN 3.2 | Mỗi chiêu Sát Thủ | Quét dữ liệu | Chiêu dòng Ám có `element = Ám`; chiêu dòng Gió có `element = Gió` (khớp nhãn dòng hiện có); 10/10 chiêu có hệ | vitest content |
| AC-096-6-6 | SPRINT S96-09 · luật cứng 2 | `elements` **tắt** | Chạy sim 3 nghề cũ | Không đọc trường `element`, không gọi RNG thêm; sát thương giống từng bit | golden 35/35 + test so bit |
| AC-096-6-7 | PLAN 3.2 (trẻ em) | `elements` bật, chiêu "mạnh với" hệ quái | Hiển thị | Chiêu **sáng viền + dấu ▲**; "yếu với": **mờ + dấu ▽**; 0 chữ, 0 số | e2e ảnh chụp |
| AC-096-6-8 | PLAN 3.2 (ART-SYNC-01) | Hiệu ứng chiêu Ám | Hiển thị | Màu chàm đen + viền tím nhạt, **không** dùng vết nứt tím phát sáng (dấu của phản diện Bóng Tối); tắt nhấp nháy khi giảm chuyển động | review Dom + e2e |
| AC-096-6-9 | G7 | 0.9.6 phát hành | Quét `enemies.json` | Nếu 0 quái có `element` thì ghi rõ trong báo cáo phát hành "vòng khắc chế chưa hiện trong ván"; test AC-096-6-2/3 dùng quái thử | vitest + review PO |

### US-096-7 · Ba vũ khí Sát Thủ (D)

**Là** bé Sát Thủ, **tôi muốn** 3 vũ khí khác hẳn nhau, **để** chọn cách đánh hợp mình.

| Vũ khí (G8) | Tay | Đánh thường | Cảm giác |
|---|---|---|---|
| **Song Đoản Đao** | 1 tay × 2 lưỡi | gần: **3 nhát** liên hoàn, mỗi nhát **0,12 s** (120 ms), tầm **60** | vèo vèo, dồn dập |
| **Phi Tiêu Bóng** | 1 tay | xa: ném **2 phi tiêu** quạt hẹp, tầm **5 ô**, **nảy 1 lần** | né xa mà vẫn đánh |
| **Móng Vuốt Bóng** | 2 tay | vùng: vung **vòng cung 120°**, chậm hơn; **mỗi 3 đòn**, đòn thứ 3 là "xé bóng" vùng | nặng, ngầu |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-7-1 | PLAN 0B.1 · SPRINT S96-10 | Dữ liệu vũ khí | Quét | Có đúng 3 vũ khí Sát Thủ với loại tay 1 / 1 / 2 và loại vũ khí mới `dagger` / `shuriken` / `claw` (thêm vào `WeaponType`, `HeroWeapon`, `SeatBase.weapon`); mỗi vũ khí có tên, icon, hình, chỉ số đánh thường > 0 | vitest content |
| AC-096-7-2 | PLAN 0B.1 | Hộ vệ / Pháp sư / Xạ thủ | Thử mặc 3 vũ khí Sát Thủ | Không mặc được (`WRONG_CLASS`): `weapons` của Sát Thủ chỉ gồm `dagger` / `shuriken` / `claw`, 3 nghề cũ không có 3 loại này trong `weapons`; vũ khí 3 nghề cũ không đổi (dữ liệu và golden) | vitest + golden |
| AC-096-7-3 | PLAN 0B.1 | Sát Thủ cầm Song Đoản Đao | Bấm đánh thường 1 lần | Ra đúng **3** nhát, hai nhát liền cách nhau **120 ms**, tầm **60** (đơn vị như tầm của kiếm trong `combat.json`) | vitest sim |
| AC-096-7-4 | PLAN 0B.1 · Q-Ben-3 | Song Đoản Đao | Đọc dữ liệu | Sát thương mỗi nhát > 0 và nằm trong dữ liệu (không cứng trong mã); tổng 3 nhát do S96-03 / S96-15 chốt | vitest content |
| AC-096-7-5 | PLAN 0B.1 | Sát Thủ cầm Phi Tiêu Bóng | Bấm đánh thường 1 lần | Ra đúng **2** phi tiêu, bay quạt hẹp (góc mở theo dữ liệu), tầm tối đa **5 ô** | vitest sim |
| AC-096-7-6 | PLAN 0B.1 | Phi tiêu trúng quái | Trúng | **Nảy đúng 1 lần** sang quái gần nhất khác trong tầm; không nảy lần thứ 2; không quái khác thì tan bóng | vitest sim |
| AC-096-7-7 | PLAN 0B.1 | Sát Thủ cầm Móng Vuốt Bóng | Bấm đánh thường | Quét vòng cung **120°** phía trước; khoảng giữa hai đòn thường **lớn hơn** của Song Đoản Đao và của Phi Tiêu Bóng (so dữ liệu) | vitest sim + content |
| AC-096-7-8 | PLAN 0B.1 | Móng Vuốt Bóng | Đòn thứ **3** liên tiếp (3, 6, 9…) | Là đòn "xé bóng": đánh vùng (bán kính theo dữ liệu); đòn 1, 2 là đòn thường; bộ đếm về 0 khi đổi vũ khí hoặc ngã | vitest sim |
| AC-096-7-9 | PLAN 0B.1 · luật cứng 1 | `cls2` tắt | Đổi / rơi / nạp vũ khí | dữ liệu 3 vũ khí vẫn nạp, nhưng không rơi, không hiện trong Balo; tin `start` tới máy cũ không chứa vũ khí lạ | vitest + `src/net` |
| AC-096-7-10 | PLAN 0B.1 | Đổi vũ khí giữa màn (n=1) | Cast chiêu kế | Dạng a / b / c của chiêu đổi theo vũ khí đang cầm (US-096-8) | vitest sim |
| AC-096-7-11 | SPRINT S96-05 | Icon vũ khí | Quét ma trận | Đủ **3** icon (thay emoji [tạm]); thiếu **0** | script quét |
| FC-096-7-12 | luật cứng 6 | Hình + hiệu ứng 3 vũ khí | Quét / xem | Không PvP; không máu; màu Ám; Móng Vuốt "ngầu như mèo đen", không dễ thương | review PO + Dom |

### US-096-8 · Mười chiêu Sát Thủ (D)

**Là** bé Sát Thủ, **tôi muốn** học thêm chiêu mỗi mốc cấp, **để** chọn 3 chiêu hợp mình.

Khung classKit: 2 dòng (Ám, Gió) × 5 mốc 10 / 20 / 30 / 40 / 50 = **10 chiêu kho**; bé chọn tự do vào **3 ô chiêu** theo luật có sẵn (không đổi luật). Mỗi chiêu có 3 dạng a / b / c theo vũ khí (`weaponSkills`) → **30 ô** dữ liệu.

| Mốc | Dòng | Chiêu | Hiệu ứng (PLAN 0B.2) | 💧 · ⏱ | Dạng a / b / c |
|---|---|---|---|---|---|
| 10 | Ám | Hóa Bóng 🌙👤 | tàng hình 3 s, quái bỏ mục tiêu | 14 · 8 s | để lại 1 bóng / bóng ném phi tiêu / bóng cào vùng |
| 10 | Gió | Lướt Gió 💨🗡 | lướt 3 ô, chém đường đi | 14 · 4 s | 2 nhát / ném 2 phi tiêu khi lướt / vệt vùng |
| 20 | Ám | Nhát Sau Lưng 🌙🗡 | lướt ra sau quái, ×2,5 | 18 · 6 s | nối thêm 1 nhát / ném sau lưng / xé vùng nhỏ |
| 20 | Gió | Lướt Chẻ Đôi 💨🗡 | lướt 2 lần liền | 18 · 6 s | như Lướt Gió (b: ném 1 lượt cho cả chuỗi) |
| 30 | Ám | Bóng Đánh Theo 🌙👥 | bóng chạy theo đánh 6 s | 24 · 10 s | bóng 3 nhát / bóng ném / bóng cào |
| 30 | Gió | Lốc Dao 💨🌀 | xoay vòng quanh mình, hút | 24 · 9 s | nhanh / tia ra xa / vùng lớn |
| 40 | Ám | Màn Đêm 🌙⭕ | vùng bóng 5 s, bạn khó bị thấy | 34 · 14 s | vùng nhỏ / xa / rộng |
| 40 | Gió | Lướt Liên Hoàn 💨🔗 | lướt qua tối đa 3 quái liên tiếp | 34 · 14 s | chém / ném 1 chùm 3 phi tiêu ở cuối chuỗi lướt / cào |
| 50 | Ám | Phân Thân Bóng 🌙✖2 | 2 bóng giả nhử quái 4 s rồi nổ choáng | 44 · 20 s | bóng chém / bóng ném / bóng cào |
| 50 | Gió | Bão Dao 💨🌪 | 4 đợt dao gió vùng 3 ô | 44 · 20 s | a / b / c |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-8-1 | PLAN 0B.2 · SPRINT S96-10 | `classKit.json` lớp `assassin` | Quét | Đúng **10** chiêu kho: 5 dòng Ám + 5 dòng Gió, mốc 10 / 20 / 30 / 40 / 50 mỗi dòng 1 chiêu; `unlock` = `kit_10` … `kit_50`; tên, icon, mana, hồi chiêu khớp bảng trên (mana và hồi chiêu là [tạm]) | vitest content |
| AC-096-8-2 | S96-03 · SPRINT S96-10 | `weaponSkills` Sát Thủ | Quét | **30** ô (10 chiêu × 3 vũ khí), mỗi ô có mana và hồi chiêu; **26 ô gây sát thương** có tầm > 0; **4 ô không sát thương** (Hóa Bóng a, Màn Đêm a / b / c) kiểm theo bảng 8.6 của `TECH-SAT-THU-096.md` (Hóa Bóng a: `durationMs 3000`, `damageMul` vắng hoặc 0, tầm 0; Màn Đêm a: `radius 128`, `durationMs 5000`, `veil 1`; Màn Đêm b: `aheadTiles 6`, `radius 128`; Màn Đêm c: `radius 224`); ô trống **0** | vitest content |
| AC-096-8-3 | SPRINT S96-10 | Sát Thủ cấp ≥ mốc | Mở bảng chiêu | Chiêu mốc 10 mở ở cấp 10 … mốc 50 ở cấp 50; dưới mốc chiêu bị khoá 🔒; chọn tự do vào 3 ô như 3 nghề cũ | vitest + e2e |
| AC-096-8-4 | SPRINT S96-01 · PLAN | **Hóa Bóng** (mốc 10) | Cast ở dạng a / b / c | Tàng hình 3000 ms (AC-096-2-1) + hiệu ứng theo dạng: a để lại 1 bóng; b bóng ném phi tiêu; c bóng cào vùng (G11); mỗi dạng chạy được | vitest 3 ca |
| AC-096-8-5 | SPRINT S96-01 · PLAN | **Lướt Gió** (mốc 10) | Cast ở dạng a / b / c | Lướt 3 ô (AC-096-4-5) + a: 2 nhát / b: ném 2 phi tiêu khi lướt / c: vệt vùng; mỗi dạng chạy được | vitest 3 ca |
| AC-096-8-6 | PLAN 0B.2 | **Nhát Sau Lưng** (mốc 20) | Cast dạng a / b / c | Lướt ra sau quái, ×2,5 (AC-096-4-1, 5-1); a nối thêm 1 nhát; b ném sau lưng; c xé vùng nhỏ | vitest 3 ca |
| AC-096-8-7 | PLAN 0B.2 | **Lướt Chẻ Đôi** (mốc 20) | Cast | Lướt `repeat` **2** lần liền, số ô mỗi lần theo bảng số `SAT-THU-SKILL-NUMBERS.md` v1.03 (không ghi cứng ở đây); mana 18, hồi chiêu 6 s; dạng b ném **1 lượt** phi tiêu cho cả chuỗi lướt (không mỗi lần lướt) | vitest sim |
| AC-096-8-8 | PLAN 0B.2 · TECH §7.3 | **Bóng Đánh Theo** (mốc 30) | Cast | Trong **6 s** (`shadowUntil` trên Sát Thủ), mỗi `intervalMs` (= 6000 / 3, nhát ở giây 2 / 4 / 6) đánh quái gần **Sát Thủ** nhất trong tầm chọn (dạng a: **96 px**, mỗi nhát là vùng `radius 48` đặt tại quái đã chọn; cần thông tầm nhìn) rồi tan; **không có quái thì bỏ nhát đó** (không dời sang tick sau, tối đa 3 nhát); a 3 nhát / b ném (tầm 6 ô) / c cào; "bóng" **không phải thực thể**: không làm mục tiêu cho quái, không có AI riêng; sát thương ghi công cho Sát Thủ; snapshot chỉ thêm `sdu` khi > 0; đòn của bóng không tính đòn hiểm và không làm hết tàng hình (AC-096-2-3, 5-1) | vitest sim |
| AC-096-8-9 | PLAN 0B.2 · TECH §7.1 | **Lốc Dao** (mốc 30) | Cast | a / c: xoay quanh chỗ đứng lúc bấm (tâm cố định), **kéo** quái trúng lại gần tâm (`pull` 160 px/s [TẠM, theo dữ liệu], không kéo quá tâm: dừng ở bán kính quái + 16 px); khoảng cách tới tâm sau < trước; **boss và quái cầm khiên không bị kéo**; b: 3 tia dao ra xa, không kéo | vitest sim |
| AC-096-8-10 | PLAN 0B.2 · G4 · TECH §7.2 | **Màn Đêm** (mốc 40) | Cast | Vùng bóng tồn tại **5 s**; **mọi bé** trong vùng (không riêng Sát Thủ) bị loại khỏi pool như tàng hình (sim đặt `veilUntil` +250 ms mỗi tick, trường riêng, không dùng `stealthUntil` của Hóa Bóng; ẩn = `stealthUntil > time` hoặc `veilUntil > time`, hai nguồn **không cộng dồn**, đòn hiểm tối đa ×2,5), **không hết khi đánh hoặc trúng đòn**; ra khỏi vùng thì 250 ms sau vào lại pool; boss chỉ giảm ưu tiên; không che đường đi / bẫy; a nhỏ / b xa (6 ô) / c rộng | vitest sim + e2e |
| AC-096-8-11 | PLAN 0B.2 | **Lướt Liên Hoàn** (mốc 40) | Cast với ≥ 4 quái liên tiếp | Lướt `repeat` **3** lần, số ô mỗi lần theo bảng số `SAT-THU-SKILL-NUMBERS.md` v1.03 (không ghi cứng ở đây), qua tối đa **3** quái (quái thứ 4 không bị lướt qua); a chém / b ném **1 chùm 3 phi tiêu** (`throwCount` 3, tỏa 12°) ở **cuối chuỗi lướt**, mỗi viên 1,2, tổng 3 × 1,2 = 3,6; KHÔNG phải mỗi lần lướt 1 viên (PD-655, sửa PD-653; code đã chạy đúng như vậy; Chẻ Đôi b giữ 1 lượt, AC-096-8-7) / c cào | vitest sim |
| AC-096-8-12 | PLAN 0B.2 · TECH §7.3 | **Phân Thân Bóng** (mốc 50) | Cast | **2** bóng (`count 2`) cách nhau 3 ô, tồn tại **4 s**, **chỉ là hình** (không phải thực thể, ở 0.9.6 quái **không** chọn bóng làm mục tiêu; theo TECH §7.3; phần bóng nhử quái là việc backlog K-564, ngoài 0.9.6); hết 4 s (giây 4) bóng nổ: **chỉ dạng a gây sát thương** (bán kính 160, 1,8 × `atk`) kèm choáng 1000 ms; **dạng b và c chỉ gây choáng**, không sát thương (b 800 ms, bán kính nổ 160 **[TẠM]**, bảng số chỉ ghi tầm ném 8 ô; c 1000 ms, bán kính 192; choáng nằm trong dữ liệu); b ném 2 phi tiêu mỗi bóng / c cào trước khi nổ; vụ nổ không tính đòn hiểm và không làm hết ẩn (TECH §8.3) | vitest sim |
| AC-096-8-13 | PLAN 0B.2 | **Bão Dao** (mốc 50) | Cast | **4** đợt dao gió, vùng **3 ô**; a / b / c theo vũ khí | vitest sim |
| AC-096-8-14 | SPRINT S96-10 | 10 chiêu × 3 vũ khí | Chạy test dữ liệu | 30 / 30 ca chạy được (không ném lỗi, có hiệu ứng, trừ đúng mana, hồi đúng chiêu) | vitest 30 ca |
| AC-096-8-15 | SPRINT S96-05 | Icon 10 chiêu | Quét ma trận | Đủ **10** icon (thay emoji [tạm]); nút chiêu ≥ 44 px; thiếu **0** | script quét + e2e |
| AC-096-8-16 | PD-505 · luật cứng 1 | `cls2` tắt | Quét kho chiêu | dữ liệu 10 chiêu vẫn nạp, nhưng 3 nghề cũ không thấy chiêu nào của Sát Thủ; kho chiêu 3 nghề cũ y như 0.9.5 (35 chiêu) | vitest |
| AC-096-8-17 | PD-801 · AC-096-8-12 | Cast Phân Thân Bóng, dạng a / b / c | Trong 4 s | Thấy 2 bóng mờ hình bé Sát Thủ tại 2 chỗ sẽ nổ, biến mất khi nổ; không file hình mới; bóng không là mục tiêu của quái; giảm chuyển động thì không nhấp nháy | e2e + ảnh |
| FC-096-8-17 | luật cứng 6 | Mọi chiêu | Quét | Không chiêu nào gây sát thương lên bé khác (không PvP); tên / mô tả 0 chữ "giết" | vitest quét |

### US-096-9 · Bộ đồ Bóng Đêm Sao (E)

**Là** bé Sát Thủ, **tôi muốn** một bộ đồ riêng màu bóng đêm, **để** nhìn thấy mình là ninja.

Bộ **Bóng Đêm Sao** (hệ Ám · Sát Thủ): mũ trùm viền neon tím nhạt có tai nhọn nhỏ, áo choàng khói chàm điểm sao, bao tay móng bạc; màu chàm đen + tím nhạt; hiệu ứng khi đánh: vệt trăng liềm chàm + sao tím (PLAN 3.4).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-9-1 | PLAN 3.4 · TECH v1.03 | `sets.json` | Quét | Có bộ `Bóng Đêm Sao`: `classAffinity = assassin`, `element = Ám` (trường tùy chọn mới); đủ mẫu cho **10 ô đồ mặc** (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn, nhẫn 2, áo choàng) | vitest content |
| AC-096-9-2 | PLAN 3.4 (Q-PO-5) | Vũ khí của bộ | Quét | Mỗi loại trong 3 vũ khí Sát Thủ có ≥ 1 mẫu mang tên / hình / màu Bóng Đêm Sao (3 mẫu vũ khí) | vitest content |
| AC-096-9-3 | TECH v1.03 | `setTiers.json` | Quét | Có mục `bySet` + `display` cho bộ, màu theo hệ Ám qua 4 bậc (uncommon, rare, legendary, mythic); 4 / 4 bậc có màu | vitest content |
| AC-096-9-4 | TECH v1.03 · luật cứng 2 | Mẫu đồ cũ, id `${prefix}_${slot}` của golden | Diff dữ liệu | 0 mẫu cũ bị đổi; không thêm thuộc tính phụ vào bảng dùng chung mà `craftItemSpec` đang rút | `git diff` + golden 35/35 |
| AC-096-9-5 | SPRINT S96-10 | Sát Thủ | Rơi / mặc đồ bộ | Mẫu của bộ nằm trong bảng rơi (Q-PO-5 chốt tỉ lệ) → rơi được ≥ 1 mẫu mỗi ô; Sát Thủ mặc được; đồ hiện ở Balo / búp bê đúng ô | vitest drop + e2e |
| AC-096-9-6 | SPRINT S96-10 · TECH v1.03 | Sát Thủ mặc bộ | Xem Chiến lực | `characterPower` đi qua `characterStats` + thưởng bộ; số hiển thị = số tính lại bằng hàm (sai số 0); thưởng bộ Bóng Đêm Sao mốc **6 món** có thêm **+8% sát thương hệ Ám** (khoá `elementDamage` = 0,08, dòng hiệu ứng cùng mốc 6 với `skillCost` −0,05; PD-652, [TẠM]): `elements` bật → 0,08; `elements` tắt, hoặc dưới 6 món → 0 (Chiến lực không đổi so với trước khi có dòng này) | vitest |
| AC-096-9-7 | TECH v1.03 | `cls2` tắt | Quét bảng rơi và Balo | Dữ liệu bộ Bóng Đêm Sao vẫn nạp, nhưng mẫu không rơi, không hiện trong Balo | vitest |
| AC-096-9-8 | SPRINT S96-04, S96-05 | Hình + icon đồ | Quét | Đủ icon 10 ô + 3 vũ khí; hình đồ theo ý PLAN 3.4; icon 44 px đọc được ở Balo ở 667×375 | script quét + e2e |
| FC-096-9-9 | luật cứng 6 · TECH v1.03 | Rơi bộ | Quét | Không hộp may rủi mới (dùng bảng rơi boss / vùng có sẵn); không ép nạp tiền | review PO |

### US-096-10 · Cây Trấn Phái Sát Thủ 16 nút (F)

**Là** bé Sát Thủ, **tôi muốn** một cây Trấn Phái riêng hình "Dao chéo", **để** tiêu 8 điểm theo cách chơi của mình.

Nguồn: TRAN-PHAI-ASCENDANCY v1.07 + TRAN-PHAI-RING. **16 nút, tổng giá 27, mở hết 23 (rẽ tính 1 nút), 2 rẽ "chọn 1".** Số hiệu ứng là [tạm] (Ben đối chiếu khi nghề lên game). `TL-assassin-N` = cổng Thử Luyện theo cấp N.

| id | Nhánh | Loại · giá | Tên | Icon | Hiệu ứng [tạm] | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Bóng | nhỏ · 1 | Bóng Phụ | 🌙👥 | thêm 1 bóng đánh theo (`jumps` +1) | 10 + TL-assassin-10 | Tâm | |
| `loi1.f0` | Lối Bóng (rẽ) | lớn · 2 | Bóng Nổ | 🌙💥 | bóng hết giờ nổ nhỏ (`radius` +0,5) | 20 + TL-assassin-20 | `loi1.1` | `loi1.f1` |
| `loi1.f1` | Lối Bóng (rẽ) | lớn · 2 | Bóng Lâu | 🌙⏱ | bóng ở lâu +1 s | 20 + TL-assassin-20 | `loi1.1` | `loi1.f0` |
| `loi2.1` | Lối Nhát | nhỏ · 1 | Nhát Nhanh | 🌙🗡 | `cdr` +3 % | 10 + TL-assassin-10 | Tâm | |
| `loi2.2` | Lối Nhát | lớn · 1 | Nhát Sâu | 🌙🗡➕ | `burstMul` +10 % | 20 + TL-assassin-20 | `loi2.1` | |
| `he1.f0` | Hệ (rẽ) | lớn · 2 | Hóa Bóng | 🌙👤 | chiêu phụ Hóa Bóng: tàng hình 3 s | 20 + TL-assassin-20 | Tâm | `he1.f1` |
| `he1.f1` | Hệ (rẽ) | lớn · 2 | Lướt Gió | 💨🗡 | chiêu phụ Lướt Gió: lướt qua tối đa 3 quái | 20 + TL-assassin-20 | Tâm | `he1.f0` |
| `vk1.1` | Vũ khí Song Đoản Đao | nhỏ · 2 | Đao Sắc | ⚔️🌙 | `basicMul` +9 % | 10 + TL-assassin-10 | Tâm | |
| `vk1.2` | Vũ khí Song Đoản Đao | lớn · 2 | Đao Nhanh | ⚔️⏱ | `cdr` +6 % | 20 + TL-assassin-20 | `vk1.1` | |
| `vk2.1` | Vũ khí Phi Tiêu Bóng | nhỏ · 1 | Tiêu Nhanh | ⭐⏱ | tốc độ phi tiêu +5 % | 10 + TL-assassin-10 | Tâm | |
| `vk2.2` | Vũ khí Phi Tiêu Bóng | lớn · 1 | Tiêu Xa | ⭐📏 | `range` +0,5 | 20 + TL-assassin-20 | `vk2.1` | |
| `vk2.3` | Vũ khí Phi Tiêu Bóng | lớn · 2 | Tiêu Nảy | ⭐⤴ | nảy thêm 1 lần | 30 + TL-assassin-30 | `vk2.2` | |
| `vk3.1` | Vũ khí Móng Vuốt Bóng | lớn · 3 | Móng Xé | 🐾🌙 | chiêu theo vũ khí `radius` +1,0 | 30 + TL-assassin-30 | Tâm | |
| `ht1.1` | Hỗ trợ áo (chung) | lớn · 2 | Áo Chàm | 🧥 | `def` +15 % | 10 + TL-assassin-10 | Tâm | |
| `ht2.1` | Hỗ trợ bước (chung) | nhỏ · 1 | Bước Nhẹ | 👟 | `baseSpeed` +4 % | 10 + TL-assassin-10 | Tâm | |
| `ht2.2` | Hỗ trợ bước (chung) | lớn · 2 | Hồi Bóng | 💖🌙 | `hpRegenPct` +0,0075 | 20 + TL-assassin-20 | `ht2.1` | |

Build mẫu (8 điểm đủ tới cấp 30; thêm ở mốc 40 đủ 12): **Bóng Đông** = Bóng Phụ · Bóng Nổ · Nhát Nhanh · Nhát Sâu · Hóa Bóng · Bước Nhẹ (8) + Đao Sắc · Áo Chàm (+4). **Phi Tiêu Gió** = Lướt Gió · Tiêu Nhanh · Tiêu Xa · Tiêu Nảy · Áo Chàm (8) + Bóng Phụ · Nhát Nhanh · Nhát Sâu · Bước Nhẹ (+4). **Vuốt Mèo** = Móng Xé · Hóa Bóng · Đao Sắc · Bước Nhẹ (8) + Hồi Bóng · Áo Chàm (+4). Chiến lực lệch lớn nhất giữa 3 build: **3,1 %** (8 điểm), **2,8 %** (12 điểm), ngưỡng ≤ 12 %.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-10-1 | SPRINT S96-12 · AC-TP-2 | `talents.json` | Quét nút Sát Thủ | Đúng **16** nút, id / giá / cổng cấp / Requires / Excludes **khớp từng dòng** bảng trên (0 lệch); tổng giá 27; tổng mở hết **23** (mỗi rẽ tính 1 nút) | script so bảng + vitest |
| AC-096-10-2 | SPRINT S96-12 | Màn Trấn Phái của Sát Thủ | Mở (cờ `cls2` bật) | `[data-testid=talent-ring]` đúng **1**; số `[data-testid^=talent-node-]` = **16**; hình cây "Dao chéo" khác hình 5 cây nghề khác (AC-TP-2: 0 cặp cây cùng chuỗi cấu trúc) | e2e |
| AC-096-10-3 | AC-TP-19 · SPRINT S96-12 | `cls2` **tắt** | Mở Trấn Phái / nạp `talents.json` | Dữ liệu cây Sát Thủ vẫn nạp (`talents.json`), nhưng cây không hiện; 3 cây cũ y như 0.9.5 | vitest + e2e |
| AC-096-10-4 | SPRINT S96-12 · TP lịch điểm | Sát Thủ ở cấp 10 / 20 / 30 / 40 | Đếm điểm | Điểm kiếm được theo lịch **2 / 3 / 3 / 4** (tổng 12); `earned ≤ 12`; 8 điểm đủ mở xong cấp 30; không kẹt điểm ở mốc 10 / 20 / 30 / 40 (còn ≥ 1 nút mở được cho mỗi mốc) | vitest |
| AC-096-10-5 | SPRINT S96-12 | Build **Bóng Đông** | Mở lần lượt 6 nút | 8 điểm mở **đúng** 6 nút, mỗi nút qua đủ cổng cấp và Requires; không nút nào bị Excludes chặn; điểm còn lại = 0 | vitest + e2e |
| AC-096-10-6 | SPRINT S96-12 | Build **Phi Tiêu Gió** | Mở 5 nút | 8 điểm mở đúng 5 nút, như trên | vitest + e2e |
| AC-096-10-7 | SPRINT S96-12 | Build **Vuốt Mèo** | Mở 4 nút | 8 điểm mở đúng 4 nút, như trên | vitest + e2e |
| AC-096-10-8 | AC-TP-2 · L6 | Hai rẽ (`loi1.f0` / `loi1.f1`, `he1.f0` / `he1.f1`) | Mở 1 nút trong cặp, thử mở nút kia | Bị chặn (Excludes); gỡ nút đã mở thì mở được nút kia; tẩy = gỡ khoá | vitest |
| AC-096-10-9 | AC-TP-18 | Nút nhánh **VŨ KHÍ** `vk1.*` / `vk2.*` / `vk3.*` | Tính chỉ số | Chỉ có hiệu lực khi cầm **đúng** loại (Song Đoản Đao / Phi Tiêu Bóng / Móng Vuốt Bóng); cầm loại khác thì chỉ số y như chưa mở nút | vitest `characterStats` |
| AC-096-10-10 | AC-TP-18 | Mỗi loại trong 3 vũ khí | Quét cây | Mỗi loại có ≥ **1** nhánh vũ khí; cây có ≥ **1** nhánh HỖ TRỢ chung (`ht1`, `ht2`) có hiệu lực mọi vũ khí | vitest quét |
| AC-096-10-11 | AC-TP-12 · PD-604..609 | 3 build 8 điểm **và** 3 build 12 điểm | Đo Chiến lực | Lệch lớn nhất giữa 3 build **≤ 12 %** ở 8 điểm và 12 điểm; ghi số đo (ngưỡng hiện đo 3,1 % / 2,8 %) | vitest / bench QC |
| AC-096-10-12 | TP | Nút nhỏ có số [tạm] | Quét `characterStats` | Hiệu ứng mỗi nút = tham số đúng cột "Hiệu ứng" của bảng; mọi nút kẹp trần chỉ số cây (không đụng số 3 nghề cũ) | vitest |
| AC-096-10-13 | SPRINT S96-12 | Bé đã chọn nút rồi đổi vũ khí / ô chiêu | Lưu và mở lại | Cây và ô chiêu giữ nguyên (save giữ); nghề cũ đọc cây của mình như 0.9.5 | vitest storage |
| AC-096-10-14 | SPRINT S96-05 · RING §195 | Icon 16 nút | Quét ma trận | Đủ **16** icon; nút ≥ 44 px; bảng đo ma trận icon báo thiếu **0** | script quét |
| AC-096-10-15 | luật cứng 5 | Cây ở 667×375 và 932×430 | Mở | Không cuộn dọc; 16 nút ≥ 44 px; icon trước chữ | e2e |
| AC-096-10-16 | PD-638 | Sát Thủ trong ván chơi nhóm | Mở Trấn Phái giữa ván | Khoá 🔒 như 3 nghề cũ (hồi quy) | e2e `coop` |

### US-096-11 · Co-op (G)

**Là** bé chơi nhóm, **tôi muốn** thấy bạn Sát Thủ mờ khi tàng hình và quái chọn đúng bạn, **để** chơi cùng nhau mà không rối.

Cờ `cls2` trong `hello.f`; snapshot thêm cờ tùy chọn `st` cho bé tàng hình, sau `cls2`. Host chạy sim; máy khác chỉ vẽ theo snapshot.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-11-1 | SPRINT S96-13 · TECH | Snapshot | Bé tàng hình | `st = [stealthUntil, veilUntil]`, mỗi phần tử chỉ gửi khi > 0 (không phải cờ 1/0), theo TECH-SAT-THU-096 v1.01; chỉ gửi khi phòng có `cls2` | vitest `src/net` |
| AC-096-11-2 | SPRINT S96-13 | Host + 1 khách (Hộ vệ); Sát Thủ là chủ phòng | Sát Thủ tàng hình | Máy khách vẽ Sát Thủ **mờ 50 %** (độ mờ 0,5); khi hết tàng hình độ mờ 1 | e2e `coop` host + khách |
| AC-096-11-3 | SPRINT S96-13 | Như AC-096-11-2, Sát Thủ tàng hình | Quái chọn mục tiêu | Trên **cả hai** máy quái đuổi khách (pool loại Sát Thủ), cùng mục tiêu theo snapshot | e2e `coop` |
| AC-096-11-4 | SPRINT S96-13 · TECH | Boss; Sát Thủ tàng hình, các bạn còn đứng | Boss chọn mục tiêu | Giảm ưu tiên Sát Thủ; mọi bạn ngã thì boss vẫn đuổi Sát Thủ; 0 tick `target = null` khi còn ≥ 1 bé sống | vitest n=2/3 + e2e |
| AC-096-11-5 | SPRINT S96-13 · TECH (6) | Máy **không có** `cls2` | Vào phòng đã có Sát Thủ | Bị chặn rõ ràng: màn sảnh hiện 🔒 + lời nhắc cập nhật ≤ 12 từ (không im lặng, không treo) | e2e `lan_party` với 1 máy giả `cls2` tắt |
| AC-096-11-6 | TECH (6) | Bé nghề Sát Thủ | Vào phòng có máy **không** `cls2` | Sảnh khoá bé Sát Thủ (🔒 + lời nhắc); các bé khác chơi bình thường | e2e `lan_party` |
| AC-096-11-7 | TECH (6) | Host chọn tính năng theo giao của mọi bé | Gửi tin `start` | Máy không có `cls2` **không bao giờ** nhận nghề / vũ khí lạ (0 tin `start` chứa `assassin` hoặc vũ khí mới tới máy cũ) | vitest `src/net`, `src/party` |
| AC-096-11-8 | G2 · mọi bé tàng hình | Phòng 2 Sát Thủ | Cả hai tàng hình | Mỗi bé có `stealthUntil` riêng; hai bạn thấy nhau mờ 50 %; quái lang thang (US-096-3, AC-096-3-4) | e2e / vitest n=2 |
| AC-096-11-9 | PD-638 | Sát Thủ ở ván nhóm | Mở Balo, đổi chiêu, đổi vũ khí, Trấn Phái giữa ván | Khoá 🔒 như 3 nghề cũ; đồ không tự mặc giữa ván | e2e `coop` |
| AC-096-11-10 | SPRINT S96-13 | Mọi chỗ hiện nghề trong sảnh / HUD đội / thẻ thông tin / màn kết quả | Quét với bé Sát Thủ | Hiện icon nghề + màu `#8676EA` + tên "Sát Thủ"; 0 lỗi console; 0 chỗ rơi về nghề mặc định | e2e + quét console |
| AC-096-11-11 | SPRINT S96-13 | Bot đo cân bằng nghề Sát Thủ | Chạy ván bot solo / 2–3 bé | Bot dùng Hóa Bóng ≥ 1 lần mỗi ván; 0 ngoại lệ khi bạn tàng hình; bench `BENCH=1` chạy xong | vitest bot + bench |
| AC-096-11-12 | luật cứng 6 | Co-op Sát Thủ | Quét | Không chiêu / hiệu ứng nào gây sát thương lên bé khác; không chat chữ; emote là icon | vitest quét + review PO |

### US-096-12 · HUD (H)

**Là** bé chưa biết đọc, **tôi muốn** thấy mình đang tàng hình và thấy quái "đứng im" vì sao, **để** không bị lạc.

HUD là canvas Phaser (kiểm qua vùng / hotspot và ảnh chụp); hook kiểm do Dev FE thêm theo mẫu `buff-hud`, `buff-icon` có sẵn.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-12-1 | SPRINT S96-11 · G5 | Sát Thủ đang tàng hình | Xem màn mình | Hình Sát Thủ **mờ 50 %** + **viền bóng** + icon **🌙** trên đầu / HUD; cả ba tắt đúng tick hết tàng hình | e2e ảnh chụp + vitest cờ |
| AC-096-12-2 | luật cứng 6 · PLAN 3.1 | Icon 🌙 | Quét | Chỉ icon; **0** số / chữ đếm ngược; không nhấp nháy khi giảm chuyển động | vitest + e2e `prefers-reduced-motion` |
| AC-096-12-3 | AC-096-3-7 | Quái lang thang vì tàng hình | Xem | Dấu "?" hiện trên đầu quái, ≤ 1 dấu / quái, 0 chữ; nhìn rõ ở 667×375 (kích thước theo spec Dom, Q-Dom-1) | e2e ảnh chụp |
| AC-096-12-4 | SPRINT S96-01 | Mọi chuỗi HUD, tên chiêu, thẻ nghề, mô tả Sát Thủ | Quét | **0** lần chữ "giết" (không phân biệt hoa thường) | vitest quét chuỗi |
| AC-096-12-5 | SPRINT S96-11 | Ô chiêu Sát Thủ (3 ô, K / L / Space cho phím; nút cảm ứng) | Xem ở 667×375 và 932×430 | Icon chiêu Sát Thủ hiện đúng; nút ≥ 44 px; không cuộn dọc; vùng an toàn `--sa-*` tôn trọng | e2e |
| AC-096-12-6 | SPRINT S96-11 | Hiệu ứng Ám (vệt trăng, khói chàm, bóng mờ) | Giảm chuyển động bật | Tắt nhấp nháy; vòng / hạt Ám ≤ 60 cùng lúc | e2e + vitest |
| AC-096-12-7 | PLAN 3.1 · SPRINT S96-01 | Sát Thủ hạ quái | Xem | Quái "ngất" rồi tan thành **đom đóm tím**; không máu, không chữ | e2e ảnh chụp + review Dom |
| AC-096-12-8 | SPRINT S96-05 | Dấu 🌙 và dấu "?" | Quét ma trận icon | Đủ **2** dấu giao; thiếu **0** | script quét |
| AC-096-12-9 | SPRINT S96-11 | Màn chơi Sát Thủ ở 667×375 và 932×430 | Chụp | So mẫu Dom: ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh]; HUD không cuộn dọc | e2e ảnh chụp |
| FC-096-12-10 | luật cứng 6 | Toàn HUD Sát Thủ | Quét | Không chat chữ, không dữ liệu cá nhân, không đếm ngược gây áp lực | review PO |

### US-096-13 · Điều kiện chung (cổng cho mọi thẻ 0.9.6 của Sát Thủ)

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-096-13-1 | luật cứng 2 · CLAUDE.md | Mọi thẻ code | Sau mỗi bước | `npx vitest run src/sim/golden` đạt **35/35**, bitparity **3/3**; `git diff --stat v0.9.5 -- src/sim/golden` chỉ cho phép **đúng 1 dòng** kiểu dữ liệu ở `scenarios.ts:15` (thêm `assassin` vào map `WEAPON`, Jarvis đã duyệt, không phải tạo lại golden), mọi thứ khác = **0**; không tạo lại `src/sim/golden/*` | lệnh máy |
| AC-096-13-2 | luật cứng 4 | Mọi thẻ code | Trước handoff | `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch; `src/sim` 0 `Math.random` / `Date.now` | lệnh máy |
| AC-096-13-3 | luật cứng 1 | Cờ `cls2` và `elements` | Phát hành 0.9.6 | Mặc định tắt trong `WorldOptions`; tắt cả hai = mọi hành vi 3 nghề cũ giống từng bit 0.9.5 (golden 3 ca n=1) | golden + vitest |
| AC-096-13-4 | SPRINT-096 cổng phát hành | Hồi quy | Trước phát hành | Chỉ chạy phần bị ảnh hưởng (`vitest related`, `mobile_shell`, core, `coop`, `lan_party`); `npm run build` sạch | lệnh máy |
| AC-096-13-5 | SPRINT S96-15 | Bench cân bằng Sát Thủ 5 vùng × 3 seed (cách đo K507 / SPRINT-094 §3) | Đo | Trung vị số lần hạ mỗi vùng **≤** cột Hộ vệ ở SPRINT-094 §3.1 (Nhật Nguyệt ≤ 3; 4 vùng còn lại ≤ 3 [tạm]); 0 lượt kẹt (8 hạ) ở Rừng / Mỏ / Đầm / Thành; trung vị xong màn ≤ 600 s | bench Tester (Helen) |
| AC-096-13-6 | luật cứng 5 | Mọi màn mới (thẻ nghề, cây, HUD) | 667×375 và 932×430 | Không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động | e2e `x1-matrix` mở rộng |
| AC-096-13-7 | luật cứng 6 | Mọi chuỗi và hiệu ứng mới | Quét | 0 chữ "giết"; 0 chat chữ; 0 PvP; 0 hộp may rủi mới; 0 streak | vitest quét + review PO |
| AC-096-13-8 | SPRINT §5 | Phát hành | Trước tag | Hình thật (không [tạm]) cho atlas, 3 vũ khí, 10 chiêu, 16 nút, bộ đồ, 2 dấu; Mia không nhận hình tạm ở bản phát hành | review PO |

---

## 5. Câu hỏi mở (BA không tự đặt; mỗi câu có mặc định, không chặn)

**Mia (PO) đã chốt 8 / 8 (31/12, PD-639..646; TẠM; nhận hết mặc định vì không trái lộ trình đã duyệt, không trái luật trẻ em). Các AC đã viết theo mặc định nay là AC chính thức.**

| # | Chốt | PD | AC chính thức |
|---|---|---|---|
| Q-PO-1 | Tàng hình hết khi: đủ 3 s, đòn thường, chiêu gây sát thương, hoặc nhận bất kỳ sát thương (quái / boss / bẫy). Hóa Bóng và Màn Đêm không làm hết | PD-639 | AC-096-2-2..2-5 |
| Q-PO-2 | Thẻ Sát Thủ **ẩn** khi `cls2` tắt (3 thẻ như 0.9.5), không hiện "Sắp có" | PD-640 | AC-096-1-2, 1-3 |
| Q-PO-3 | 0.9.6 **không** gán hệ cho quái; vòng chốt Ám mạnh với Sét, Sinh Vật mạnh với Ám (PLAN 3.2); kiểm bằng dữ liệu thử; báo cáo phát hành ghi "vòng khắc chế chưa hiện trong ván". Gán hệ quái = thẻ riêng sau | PD-641 | AC-096-6-2..6-4, 6-9 |
| Q-PO-4 | Sát Thủ **không** có Lối / cỗ máy riêng ở 0.9.6; 10 chiêu chạy độc lập. Lối Sát Thủ là thẻ riêng sau (đề xuất Jarvis xếp backlog). **Làm rõ (PD-648):** `loi1` / `loi2` trong cây 16 nút chỉ là tên 2 nhánh (nút thường, không `laneId`), không phải Lối trong `engines.json`; tab Trấn Phái của Sát Thủ phải hiện được mà không cần Lối (Will sửa `talentModel` / `ringModel`, không đụng engines / sim) | PD-642; làm rõ PD-648 | mục 0 "Không làm" |
| Q-PO-5 | Bộ Bóng Đêm Sao = 10 đồ + 3 vũ khí (13 mẫu); rơi theo bảng boss / vùng có sẵn, tỉ lệ như bộ nghề hiện có; không thêm nguồn rơi mới | PD-643 | AC-096-9-1, 9-2, 9-5 |
| Q-PO-6 | Màn Đêm = loại khỏi pool như tàng hình, không hết khi đánh, 5 s | PD-644 | AC-096-8-10 |
| Q-PO-7 | Sát Thủ tàng hình hiện mờ 50 % + viền bóng + 🌙 (kích thước Dom chốt ở Q-Dom-1) | PD-645 | AC-096-12-1, 12-2 |
| Q-PO-8 (từ TECH-SAT-THU-096, Ben `740de10f`) | Đòn hiểm khi đứng trong vùng Màn Đêm: **chỉ tính khi đánh từ sau lưng** (góc > 120°); Màn Đêm **không** cho ×2,5 mọi hướng (chỉ tàng hình thật mới cho, AC-096-5-2) | PD-646 | AC-096-5-9 (mới) |

**3 chỗ nguồn lệch Celine chọn theo PLAN mới nhất: PO xác nhận cả 3 (PD-647):** (1) Sát Thủ dùng **3 vũ khí** (Song Đoản Đao, Phi Tiêu Bóng, Móng Vuốt Bóng; PLAN 0B.1), bản 2 vũ khí ở PLAN 3.1 / 3.4 bỏ (G8); (2) **Ám khắc Sét**, hệ Ánh Sáng đã bỏ (SPRINT-096 mục 2 ghi "Ám khắc Sáng" là chữ cũ); (3) **Cây Trấn Phái 16 nút** theo TRAN-PHAI-ASCENDANCY v1.07, thay cây 5 hướng cũ.

Còn mở: Q-Dom-1 (Dom). Q-Ben-1..5 đã trả lời (TECH-SAT-THU-096 v1.01 mục 8; Q-Ben-3 đảo lại sang 3 loại vũ khí mới). **Q-Kane-1 đã trả lời (v1.02)**, xem bảng dưới.

**Cho Ben (Tech Lead): kỹ thuật và công sức (S96-02)**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Ben-1 (**đã trả lời**, TECH §7.3: bóng không phải thực thể, behavior `shadow`) | Thực thể "bóng" của Hóa Bóng (a/b/c), Bóng Đánh Theo, Phân Thân Bóng: TECH v1.02 phần Sát Thủ không liệt kê thực thể; dựng bằng thực thể mới hay ghép hành vi có sẵn (G11)? Phần này chưa được tính vào ước 4–5 agent-ngày của Sát Thủ | AC viết theo hành vi bé thấy; Ben chọn cách dựng và ước lại |
| Q-Ben-2 (**đã trả lời**, K-251231-567: số trong `combat.json`) | Tham số boss giảm ưu tiên khi Sát Thủ tàng hình (`combat.json`): giá trị? | Ben điền; AC-096-3-6 chỉ kiểm "boss không bỏ mục tiêu" |
| Q-Ben-3 (**đã trả lời, ĐẢO LẠI** ở TECH-SAT-THU-096 v1.01 §8.1: 3 loại vũ khí mới `dagger` / `shuriken` / `claw`, không dùng lại `sword` / `bow` / `hammer`; số trong dữ liệu) | Vũ khí: PLAN 0B.1 (9 loại riêng, nới `HeroWeapon`, `SeatBase.weapon`) khác TECH §3.4 / SPRINT-096 ("dùng lại loại sim `sword` / `wand`, mẫu đồ mới"). Chọn đường nào? Sát thương mỗi nhát Song Đoản Đao, góc quạt Phi Tiêu, bán kính "xé bóng" | AC viết theo hành vi, không phụ thuộc enum; số trong dữ liệu |
| Q-Ben-4 (**đã trả lời**, TECH §7.1, 7.3: `pull 160`; choáng 1000 / 800 / 1000 ms; tầm Nhát Sau Lưng 3 / 2 / 2,5 ô) | Thời gian choáng khi Phân Thân Bóng nổ; lực kéo Lốc Dao; tầm lướt Nhát Sau Lưng (G9) | Dữ liệu do Kane / Ben điền ở S96-03; mặc định tầm Nhát Sau Lưng 3 ô |
| Q-Ben-5 (**đã trả lời**, K-251231-567: giữ mặc định) | `combat.elements` khai đủ vòng phụ 5 hệ hay chỉ hệ đã có nghề (G6) | Khai đủ 5 hệ |

**Cho Kane (BA) / Dom / Heather**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Kane-1 | Số mana / hồi chiêu / tầm 30 ô `weaponSkills` (S96-03): bảng này dùng số PLAN 0B.2 cho 10 chiêu gốc; 20 ô dạng b / c còn trống | **Đã trả lời (Kane, v1.02, [TẠM], Ben soát ở S96-03):** 30 ô đã đủ số (mana, hồi chiêu, tầm, sát thương) trong `SAT-THU-SKILL-NUMBERS.md` v1.01, nằm trong biên 3 nghề cũ cùng cấp, Helen đo S96-15; 20 ô dạng b / c không còn trống. Số lần lướt: Lướt Liên Hoàn `repeat` 3 × 2 ô (tổng 6 ô, mỗi lần ×1,3 / 1,2 / 1,25), Lướt Chẻ Đôi `repeat` 2 × 2,4 ô. Lốc Dao `pull` 160 theo TECH 7.1. Đã đối chiếu TECH mục 7 (bóng = `shadow`, Màn Đêm = `slow_zone` + `veil`): khớp, xem SAT-THU-SKILL-NUMBERS mục 6 |
| Q-Dom-1 | Kích thước và vị trí dấu "?" trên quái; viền bóng và độ mờ tàng hình ở 667×375 | Dom chốt ở spec S96-04 |

## Tư duy phía sau

Nguồn: SPRINT-096 (phạm vi và độ sẵn sàng), PLAN 0B.1 / 0B.2 / 3.1 / 3.2 / 3.4 (số chiêu, vũ khí, hệ, bộ đồ), TRAN-PHAI v1.07 (cây 16 nút, **thay** cây 5 hướng cũ trong PLAN), TECH v1.02 / v1.03 (tàng hình, aggro, lướt, đòn hiểm, co-op, bộ đồ), mã v0.9.5 (`.class-card`, `classKit`, `ClassId`). Lựa chọn: tách theo cụm SPRINT-096 để chia Dev (sim / UI / dữ liệu); mỗi chiêu mốc 10 và mỗi vũ khí có AC riêng; AC dùng số của nguồn, số chưa có thì để trong dữ liệu và ghi câu mở. Nguồn lệch đã chọn bên PLAN mới nhất: 3 vũ khí (không 2), Ám khắc Sét (không Sáng), cây 16 nút của TRAN-PHAI. Giả định chính: G2, G4, G11. Độ tin cậy 65 %: phần sim và cây cao (có số, có bảng), phần "bóng" (Hóa Bóng, Bóng Đánh Theo, Phân Thân Bóng) thấp vì TECH chưa mô tả thực thể.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.14 | 2027-01-01 | AC-096-4-3 sửa; +AC-096-4-8, 4-9, 8-17 (PD-799..801; 0.9.8, Dev 1,25) (K-251231-858) | Mia (PO-1) |
| v1.13 | 2026-12-31 | +1 dòng trỏ PD-777 (chiêu nhập môn cấp 3, AC-NM-1..6); không đổi AC (K-251231-830) | Mia (PO-1) |
| v1.12 | 2026-12-31 | AC-096-8-11 và dòng bảng chiêu mốc 40: Liên Hoàn dạng b ném 1 chùm 3 phi tiêu (tỏa 12°) ở cuối chuỗi lướt, mỗi viên 1,2, tổng 3,6; bỏ ý "mỗi lần lướt 1 viên" của v1.11 (PD-655 theo code Justin 1862352a; tổng sát thương không đổi); thẻ K-251231-637 | (BA) Celine |
| v1.11 | 2026-12-31 | AC-096-8-11 (và dòng bảng chiêu mốc 40): Liên Hoàn dạng b ném 3 phi tiêu, mỗi lần lướt 1, tổng 3,6 (PD-653, thay ý 1 lượt của PD-650 riêng cho Liên Hoàn b; AC-096-8-7 Chẻ Đôi b giữ nguyên); US không ghi số đòn thường nên không đổi (dao 0,7, phi tiêu 0,7, vuốt 1,5 nằm ở bảng số); thẻ K-251231-635 | (BA) Celine |
| v1.10 | 2026-12-31 | AC-096-9-6 có số: Bóng Đêm Sao mốc 6 món +8% sát thương hệ Ám (`elementDamage` 0,08), chỉ hiệu lực khi `elements` bật; thang theo bộ cũ (PD-652, K-251231-618) | Mia (PO-1) |
| v1.09 | 2026-12-31 | AC-096-11-1 sửa chữ cho khớp TECH (`st = [stealthUntil, veilUntil]`, chỉ gửi khi > 0); AC-096-13-1 cho phép đúng 1 dòng kiểu dữ liệu `scenarios.ts:15` (PD-651, K-251231-616); AC-096-12-6 giữ nguyên | Mia (PO-1) |
| v1.08 | 2026-12-31 | AC-096-8-7 và AC-096-8-11 ghi rõ dạng b ném 1 lượt cho cả chuỗi lướt (Chẻ Đôi, Liên Hoàn), trỏ bảng số v1.03; khớp code (PD-650, K-251231-606) | Mia (PO-1) |
| v1.07 | 2026-12-31 | Đổi màu Sát Thủ sang `#8676EA` (màu cũ tím sẫm) ở AC-096-1-3 và AC-096-11-10 (PD-649, K-251231-601; màu cũ chỉ ~1,9:1 trên nền tối, màu mới 4,6–5,0:1); bỏ nhãn [tạm] của màu | Mia (PO-1) |
| v1.06 | 2026-12-31 | Làm rõ Q-PO-4 theo PD-648 (K-251231-580): `loi1` / `loi2` là nhánh thường, tab Trấn Phái hiện không cần Lối trong engines | Mia (PO-1) |
| v1.05 | 2026-12-31 | Khớp TECH-SAT-THU-096 v1.01 mục 8 (K-251231-567): Q-Ben-3 đảo sang `dagger` / `shuriken` / `claw` (G8, AC-096-1-1, 7-1, 7-2); Bóng Đánh Theo tầm chọn 96, `radius 48`, giây 2/4/6, bỏ nhát khi không quái (AC-096-8-8); Phân Thân Bóng nổ giây 4, chỉ dạng a sát thương, b/c chỉ choáng, bán kính b [TẠM] 160 (AC-096-8-12); đòn của bóng không đòn hiểm, không phá ẩn (AC-096-2-3, 5-1); `veilUntil` riêng, không cộng dồn, tối đa ×2,5 (AC-096-8-10, 5-2); `Enemy.facing` (AC-096-4-1, 5-1); AC-096-8-2 26 ô tầm > 0 + 4 ô theo bảng 8.6; Q-Ben-1..5 đã trả lời | (BA) Celine |
| v1.04 | 2026-12-31 | Khớp quyết định Jarvis (K-251231-563): dữ liệu `assassin` luôn nạp, `cls2` chỉ ẩn thẻ nghề và ghế (FC-096-1-13, AC-096-7-9, AC-096-8-16, AC-096-9-7, AC-096-10-3); số ô lướt AC-096-8-7 / 8-11 trỏ bảng số v1.02; AC-096-8-12 ghi phần nhử quái thuộc backlog K-564 | (BA) Celine |
| v1.03 | 2026-12-31 | Khớp TECH-SAT-THU-096: AC-096-1-7/1-8/1-9 (`SAVE_VERSION` 4 toàn cục, migrate 3→4, đọc bản 4 bằng máy cũ báo cập nhật); cờ `?cls2` như `?coop` (luật cứng 1, thuật ngữ, G1, AC-096-1-2/1-3); AC-096-1-1 (3 bảng `Record<ClassId>`); AC-096-4-3 (tầm 3 / 2 / 2,5 ô); AC-096-8-8/8-9/8-10/8-12 (bóng không phải thực thể, `pull`, Màn Đêm mọi bé, Phân Thân Bóng không là mục tiêu); G11, Q-Ben-1/3/4 đã trả lời; thẻ K-251231-561 | (BA) Celine |
| v1.02 | 2026-12-31 | Kane trả lời Q-Kane-1 và chốt số lần lướt Lướt Liên Hoàn (`repeat` 3) / Chẻ Đôi (`repeat` 2); bảng số lên v1.01; thẻ K-251231-557 | (BA) Kane |
| v1.01 | 2026-12-31 | PO chốt 8 câu Q-PO (PD-639..646, nhận hết mặc định; Q-PO-8 đòn hiểm trong Màn Đêm chỉ tính sau lưng, +AC-096-5-9) + xác nhận 3 chỗ nguồn lệch (PD-647); mục 5 thành bảng chốt; Q-Ben, Q-Kane, Q-Dom giữ mở; thẻ K-251231-553 | (PO) Mia |
| v1.00 | 2026-12-31 | Bản đầu: 13 US, AC Gherkin dạng bảng (Cho / Khi / Thì), 11 giả định G1–G11, 14 câu mở (Q-PO 7, Q-Ben 5, Q-Kane/Dom 2); thẻ K-251231-548 (S96-01) | (BA) Celine |
