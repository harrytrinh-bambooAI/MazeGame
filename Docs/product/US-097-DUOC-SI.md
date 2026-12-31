Phiên bản: v1.00 · 2026-12-31

# 0.9.7 · Nghề Dược Sĩ (hệ Độc dược + Y dược) · User Story + AC Dev-Ready

Thẻ K-251231-648 (S97-01) · (BA) Celine (BA-1) · Sprint 0.9.7 (PD-636: 0.9.6 Sát Thủ → **0.9.7 Dược Sĩ** → 0.9.8 Gọi Thú → 1.0.0). Trạng thái: chờ Ben (Tech Lead) soát và Mia (PO) nghiệm thu; chưa có TC (S97-10, Tiara); chưa có số chiêu (S97-03, Kane); chưa có kế hoạch kỹ thuật (S97-02, Ben).
Nguồn (đọc 31/12/2026, nhánh `origin/docs/us-093` @ 97f8bc9a):
- `Docs/product/SPRINT-097.md` v1.00 (Mia, 31/12): mục 3 (bài học 0.9.6) và thẻ S97-01 ở mục 4.
- `Docs/product/PO-DECISIONS.md` v1.74: PD-656 (phạm vi, cờ `cls3`), PD-657 (nội dung Dược Sĩ), PD-658 (không Lối riêng), PD-659 (bài học 0.9.6 thành cổng), PD-660; PD-640/641/643/647/649/652 (tiền lệ Sát Thủ).
- `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.06 (tệp PLAN): Mục 0B.1 (3 vũ khí), 0B.2 (bảng 10 chiêu), 3.1 / 3.2 / 3.3 "Dược Sĩ chi tiết" (vai, vòng hệ, luật trẻ em), 3.4 (2 bộ đồ), cây NGHỀ "Thuốc Đội".
- `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.07: cây Dược Sĩ 13 nút (mục 7), build mẫu (mục 8), AC-TP-2/12/17/18/19.
- `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.04 (đoạn v1.03 · NEW-CLASS-02: độc bám quái, `Hero.buff`, dự đoán bước đi) và `Docs/tech/TECH-SAT-THU-096.md` (phần chung `cls2`, `SAVE_VERSION`, snapshot, vũ khí mới).
- `Docs/tech/K623-REVIEW3-096.md` (R3-H1 đỡ đòn, R3-M1 buff không áp lên boss ở 3 đường kỹ năng, R3-M2 pet nhận `dmgMul` của chủ).
- Mẫu format: `Docs/product/US-096-SAT-THU.md` v1.12.

**Chỉ tài liệu, chưa chạy test, chưa sửa mã.** Mọi số lấy từ nguồn trên; số nguồn gọi là [tạm] vẫn là [tạm] và nằm trong dữ liệu (AC so với dữ liệu hoặc công thức, không so cứng số, trừ số đã có trong PLAN / TP / TECH / PD). Chỗ nguồn không có số: ghi "dữ liệu", kèm câu mở (mục 5) có mặc định. Không có tính năng ngoài PLAN, TRAN-PHAI, TECH (mục 0 liệt kê phần cắt).

## 0. Phạm vi và luật cứng

**Làm (đúng SPRINT-097 S97-01):**

| # | Cụm | US |
|---|---|---|
| A | Nghề và chọn nghề: `ClassId`, thẻ nghề, cờ `?cls3`, lưu, `classKit` | US-097-1 |
| B | Độc bám quái (chậm + 💤, nhịp, trần lớp) | US-097-2 |
| C | Bình buff 3 loại, ném cho bạn, một mình áp lên mình | US-097-3 |
| D | Buff đi qua đường thật: đỡ đòn, boss, pet, không cộng hai lần | US-097-4 |
| E | Hệ Độc dược + Y dược (cờ `elements`) | US-097-5 |
| F | 3 vũ khí | US-097-6 |
| G | 10 chiêu | US-097-7 |
| H | 2 bộ đồ | US-097-8 |
| I | Cây Trấn Phái 13 nút | US-097-9 |
| J | Co-op và cờ ẩn khi chơi chung | US-097-10 |
| K | HUD và **bảng 10 điểm gắn hình** (0 hình tạm) | US-097-11 |
| L | Điều kiện chung (cổng mọi thẻ) | US-097-12 |

**Không làm (ngoài phạm vi, không đẻ thêm):** Giáp Cỗ Máy và mở T4 (`US-097-GIAP-T4.md`, S97-07); số chiêu (Kane, S97-03); kế hoạch kỹ thuật (Ben, S97-02); **động cơ Lối riêng của Dược Sĩ** (PD-658: nút DÒNG trong cây chỉ đổi tham số chiêu; động cơ Lối là thẻ sau, 0.10); Phản Ứng Hệ (PLAN ghi "nếu duyệt", chưa duyệt, Q-H2 của SPRINT-097); Người Gọi Thú (0.9.8); ván đội 4–6 (1.0.0); gán hệ cho từng loại quái (PD-641, xem G7); code; TC (Tiara); atlas, icon, hiệu ứng (Dom, Heather: S97-04, 05, 06); ngưỡng đo cân bằng (Mia, S97-09); lỗi nhỏ M-A.

**Luật cứng áp cho mọi US (kiểm bằng máy, xem US-097-12):**
1. Luật mới nằm sau cờ: `cls3` (nghề Dược Sĩ, 3 vũ khí, bộ đồ, cây, mạng; bật bằng `?cls3` trên đường dẫn, cùng kiểu `?cls2` / `?coop`; mặc định **tắt** ở `WorldOptions` và ở máy cũ) và `elements` (hệ số Độc dược / Y dược, mặc định **tắt**). Cờ tắt = 4 nghề cũ (Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ) y như 0.9.6. Tên cờ `cls3` là TẠM (PD-656; Ben xác nhận ở S97-02).
2. **Golden 0 khác biệt:** `npx vitest run src/sim/golden` đạt 35/35, bitparity 3/3, `git diff --stat v0.9.6 -- src/sim/golden` = 0 dòng, ngoại lệ **tối đa 1 dòng** kiểu dữ liệu tương tự `scenarios.ts:15` (thêm loại vũ khí Dược Sĩ vào map `WEAPON`, ghi `tệp:dòng`, Jarvis duyệt); không tạo lại `src/sim/golden/*`. Nhánh độc / buff chỉ chạy khi `poisonUntil > time` / `buff.until > time` (golden luôn 0); không nhân thêm ×1 trên đường cũ (dùng `if`).
3. `src/sim`: 0 lần `Math.random` / `Date.now`; độc và buff không rút `rng`.
4. `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch.
5. Giao diện mới: không cuộn dọc ở **667×375** và **932×430** (kể cả vùng an toàn dưới 21 px); nút ≥ **44 px**; icon trước chữ, chữ ngắn; `--sa-*`; giảm chuyển động.
6. **Luật trẻ em:** không PvP (không chiêu nào gây sát thương hay buff xấu lên bé khác), không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không streak; không chữ "giết" ở HUD / thẻ nghề / tên chiêu; hạ quái = quái "ngất" tan thành **đom đóm** (không máu, không đổi màu da, không mặt đau); độc dược **vui, không đáng sợ**; phong cách anh hùng ngầu / bong bóng vui, không máu me.
7. Tên nhân vật Bơ / Sữa / Kem giữ nguyên; nghề mới `alchemist` (mã TẠM, Ben xác nhận), hiển thị "Dược Sĩ" (phụ đề "Thầy Thuốc Bong Bóng", icon 🧪).
8. **3 cổng rút từ 0.9.6 (PD-659) áp cho mọi US:** (a) **0 hình tạm** lúc phát hành: US-097-11 AC-097-11-1..4; (b) buff / khoá mới **qua đường thật** `characterGear → applyGear → applyKit` + rà **mọi** `takeHit` / boss: US-097-4; (c) **cờ ẩn hoạt động cả khi chơi chung**: US-097-10; (d) đổi số thì liệt kê AC / TC bị kéo theo (mọi lần sửa file này ghi vào mục Lịch sử).

## 1. Từ điển (dùng đúng chữ này trong code, AC, TC)

| Từ | Nghĩa |
|---|---|
| Dược Sĩ | nghề `alchemist`, hệ Độc dược + Y dược; vai: gây độc theo thời gian + buff cho đội (PLAN 3.1) |
| `cls3` | cờ bật nghề Dược Sĩ, bật bằng `?cls3` trên đường dẫn giống `?cls2` / `?coop` (app + `hello.f` mạng); TẠM |
| Độc | trạng thái bám **quái**: `Enemy.poisonUntil` / `poisonDmg` / `poisonNextAt`, trừ máu theo nhịp **500 ms** (TECH v1.03), chỉ chạy khi `poisonUntil > time` |
| Lớp độc | số lần độc đang chồng trên một quái; có trần theo dữ liệu (Q-PO-3) |
| Chậm + 💤 | quái đang trong bong bóng: tốc độ nhân hệ số chậm (dữ liệu) và hiện icon 💤; **không** choáng (đứng im là choáng, không phải 💤) |
| Bình buff | bình ném ra vùng buff tại điểm rơi, bé còn sống trong vùng nhận buff |
| Buff | `Hero.buff` có hạn: Sức Mạnh (+20 % sát thương gây ra), Chạy Nhanh (+25 % tốc độ), Giáp (+25 % phòng thủ) |
| Một mình | `n = 1` bé trong ván; bình buff rơi dưới chân, áp lên chính Dược Sĩ (PLAN 3.1) |
| Đường thật | chuỗi dựng chỉ số bé trong game: `characterGear → applyGear → applyKit`; test không dựng Hero giả bằng tay |
| Đỡ đòn | nhánh `heroBlock` khi cờ khiên / tư thế đỡ bật; **không** do hệ số sát thương nhận < 1 (bài R3-H1) |
| Pet | thú / vật đi theo bé đã có (`src/sim/pet.ts`); không phải thực thể mới của Dược Sĩ |
| Bình Ném · Vạc Thuốc · Ống Phun Bong Bóng | 3 vũ khí Dược Sĩ (PLAN 0B.1); dạng chiêu a / b / c theo thứ tự này |
| Bong Bóng Ngủ Gật · Bình Sức Mạnh · Độc Truyền Nhiễm · Bình Chạy Nhanh · Độc Tích Lớp · Bình Giáp · Vạc Bong Bóng Lớn · Phước Vô Tận · Dịch Bùng Phát · Mưa Thuốc Thần | 10 chiêu kho (PLAN 0B.2); mỗi mốc 10 / 20 / 30 / 40 / 50 có 1 chiêu Độc + 1 chiêu Y dược |
| Dạng a / b / c | chiêu chạy hơi khác theo vũ khí đang cầm (cơ chế `weaponSkills` có sẵn): a = Bình Ném, b = Vạc Thuốc, c = Ống Phun Bong Bóng |
| Thầy Thuốc Đom Đóm · Pháp Chế Bong Bóng | 2 bộ đồ (PLAN 3.4): Y dược (hồng đào + trắng) và Độc dược (xanh lime + xám than); màu độ hiếm TÍM (PD-643) |
| Cây Dược Sĩ | cây Trấn Phái 13 nút "Thuốc Đội" (TRAN-PHAI v1.07) |
| Điểm gắn hình | 1 trong 10 chỗ trong game phải có hình thật của Dược Sĩ (bảng ở US-097-11) |

## 2. Giả định TẠM của BA (không hỏi Harry; PO / Ben soát; độ tin cậy ghi cạnh)

| # | Giả định | Vì sao | Tin cậy |
|---|---|---|---|
| G1 | Thẻ Dược Sĩ **ẩn** khi `?cls3` tắt (màn đăng ký như 0.9.6, không hiện "Sắp có"); `cls2` và `cls3` độc lập nhau (chỉ `cls3`: 3 thẻ cũ + Dược Sĩ, **không** có Sát Thủ; cả hai: 5 thẻ) | PD-656, PD-640 | 85 % |
| G2 | Dữ liệu `alchemist` (lớp, vũ khí, bộ đồ, cây) **luôn được nạp**; cờ `cls3` chỉ ẩn thẻ nghề, ghế, rơi đồ, hiển thị | tiền lệ K-251231-563 (US-096 FC-096-1-13); `Record<ClassId, …>` buộc có khoá | 80 % |
| G3 | **3 vũ khí là 3 loại sim mới** (mã loại do Ben chọn ở S97-02; tiền lệ 0.9.6 `dagger` / `shuriken` / `claw`), không dùng lại `wand` (TECH v1.03 đã bị Q-Ben-3 đảo ở 0.9.6); bản 2 vũ khí ở PLAN 3.1 / 3.4 bỏ (PD-657) | PD-657, PD-647 | 75 % |
| G4 | **💤 = icon hiển thị khi quái đang chậm**, không phải choáng: quái vẫn đi, chỉ chậm; hết 2 s thì tắt | PLAN 0B.2 "chậm 2 s + 💤" | 65 % |
| G5 | Độc lên **boss**: có sát thương độc theo trần, **không** chậm / 💤 (boss không bị khoá); tinh anh nhận đủ như quái thường | PLAN không ghi; tránh khoá boss; Q-PO-4 | 55 % |
| G6 | 3 buff là 3 **loại độc lập**, mỗi loại hạn riêng; cùng loại gặp nhau thì lấy **mạnh nhất** và hạn lớn nhất, **không cộng dồn** (TECH v1.03); tối đa **3 icon buff** trên đầu (PLAN rủi ro cho bé) | TECH v1.03, PLAN 3.1, K-592 / K-594 | 75 % |
| G7 | 0.9.7 **không** gán hệ cho quái (như PD-641); vòng Độc dược kiểm bằng dữ liệu thử + test, chưa thấy trong ván | PD-641, PD-657 | 70 % |
| G8 | Sát thương độc mỗi nhịp = `poisonDmg` **chốt lúc áp độc** (đã gồm buff Sức Mạnh nếu bé đang có); không tính lại mỗi nhịp theo buff về sau | giữ đơn giản, tránh đường tính thứ hai | 60 % |
| G9 | Buff Giáp +25 % phòng thủ = chỉ số `def` hiệu lực ×1,25 đi qua công thức giảm sát thương **có sẵn**; **không** là hệ số nhân thẳng lên sát thương nhận (tránh lỗi R3-H1) | TECH v1.03 "dùng lại `teamShieldPct`"; K623 R3-H1 | 60 % |
| G10 | Bình buff bay theo hướng bé đang nhắm tới điểm rơi (tầm theo dữ liệu), nổ vùng bán kính theo dữ liệu; mọi bé còn sống trong vùng nhận (kể cả Dược Sĩ nếu đứng trong vùng); **không** tự nhắm bạn | TECH v1.03 (bình buff = `team_buff` tâm tại điểm rơi, dùng `power_shot` + `aoeRadius`) | 65 % |
| G11 | Đòn thường của Dược Sĩ **không** để lại độc (đó là bước T0 của Lối Độc Lan, đã loại ở PD-658); độc chỉ đến từ chiêu Độc | PLAN 0.3 vs PD-658 | 60 % |
| G12 | 10 chiêu có số mana / hồi chiêu theo PLAN 0B.2; sát thương, chậm (%), tầm, trần lớp, bán kính vùng buff là số **dữ liệu** do Kane điền (S97-03), Ben soát; US không cứng số này | SPRINT-097 S97-03 | 90 % |
| G13 | `SAVE_VERSION` tăng **4 → 5** (toàn cục, như 3 → 4 của 0.9.6), vì `ClassId` thêm `alchemist` | tiền lệ AC-096-1-7..9; Ben xác nhận ở S97-02 | 60 % |
| G14 | Chỉ số gốc Dược Sĩ (hp, mana, atk, def, tăng trưởng) do Ben / Kane điền; AC chỉ kiểm đủ trường và bảng cân bằng S97-23 | nguồn không có số | 70 % |
| G15 | Cổng "Thử Luyện" của cây (`TL-alchemist-10/20/30`) giữ như cơ chế 0.9.6 của Sát Thủ; US này không viết nhiệm vụ Thử Luyện mới | SPRINT-097 không có thẻ Thử Luyện | 55 % |

## 3. Thứ tự làm (gợi ý cho Jarvis; Ben chốt)

| Thứ tự | US | Phụ thuộc |
|---|---|---|
| 1 | US-097-1 (nền `cls3`, `ClassId`, lưu) | S97-02 duyệt |
| 2 | US-097-2, 3, 4 (sim: độc, buff, đường thật) | 1; số Kane (S97-03) |
| 3 | US-097-5 (hệ Độc dược / Y dược) | 1 |
| 4 | US-097-6, 7, 8 (vũ khí, chiêu, bộ đồ: dữ liệu) | 1, 2–4; S97-03, S97-04 |
| 5 | US-097-9 (cây) | 1, 6 (vũ khí) |
| 6 | US-097-10 (co-op) | 2, 3 |
| 7 | US-097-11 (HUD, 10 điểm gắn hình) | 2, 3, 7; atlas / icon / hiệu ứng (S97-04..06) |
| Cổng | US-097-12 | mọi thẻ |

---

## 4. Các User Story

Bảng AC: **Mã · Gốc (nguồn) · Cho · Khi · Thì · Kiểm bằng.** "FC" = luật cấm (kiểm quét).

### US-097-1 · Nghề và chọn nghề (A)

**Là** bé, **tôi muốn** chọn nghề Dược Sĩ khi tạo nhân vật, **để** chơi "bác sĩ phù thủy vui" ném bình bong bóng.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-1-1 | TECH §2.3 · SPRINT S97-12 | Mã nguồn | `ClassId` thêm giá trị `alchemist` | `npx tsc --noEmit` 0 lỗi (mọi `Record<ClassId, …>` có khoá `alchemist`: `itemization.json` `classStats` + `defaultVariant`, `recipes.json` mọi `byClass`, nếu thiếu thì nạp content lỗi); `classes.json` có `weapons` đúng 3 loại vũ khí Dược Sĩ (mã loại [TẠM], Ben chốt); `classKit.json` có lớp `alchemist` | tsc + vitest content |
| AC-097-1-2 | PD-656 · G1 | **Không có** `?cls3` (mặc định) | Mở màn đăng ký | Số `.class-card` **bằng** số của 0.9.6 (3 nếu cũng không `?cls2`; 4 nếu có `?cls2`); **không** thẻ Dược Sĩ, không thẻ "Sắp có"; ảnh màn y như 0.9.6 | e2e `e1_1_vao_game` + ảnh chụp |
| AC-097-1-3 | PLAN 3.1 · PD-656 | Có `?cls3` (không `?cls2`) | Mở màn đăng ký | Có **4** `.class-card`; thẻ Dược Sĩ: tên "Dược Sĩ", phụ đề "Thầy Thuốc Bong Bóng", icon 🧪 đứng **trước** chữ trong DOM, `--class-color` theo Dom (Q-Dom-1; tương phản chữ tên nghề ≥ **4,5 : 1**, PD-649), không `disabled`, không nhãn "Sắp có"; **không** có thẻ Sát Thủ | e2e |
| AC-097-1-4 | G1 | Có cả `?cls2` và `?cls3` | Mở màn đăng ký | Có **5** `.class-card` (3 cũ + Sát Thủ + Dược Sĩ); 0 thẻ trùng | e2e |
| AC-097-1-5 | mã `screens.tsx` | Bé bấm thẻ Dược Sĩ | Chọn | `classId = alchemist`; giới tính giữ giá trị đang chọn (nghề này không có preset tên / giới); nút Chơi bật theo luật tên có sẵn | e2e |
| AC-097-1-6 | luật cứng 5 | `cls3` bật, thẻ nghề ở 667×375 (kể cả vùng an toàn dưới 21 px) và 932×430, với 4 thẻ **và** với 5 thẻ (cả hai cờ) | Mở màn đăng ký | Không cuộn dọc (`scrollHeight <= clientHeight`); mỗi thẻ ≥ 44 × 44 px | e2e |
| AC-097-1-7 | luật cứng 6 | Chuỗi hiển thị của thẻ nghề (tên, phụ đề, `aria-label`, mô tả ngắn) | Quét | Mô tả ngắn ≤ 12 từ; **0** lần chữ "giết" (không phân biệt hoa thường) | vitest quét chuỗi |
| AC-097-1-8 | G13 · TECH-SAT-THU-096 §0 | Khoá lưu toàn cục `SAVE_VERSION` (`src/domain/records.ts`) | Ghi bất kỳ bản lưu nào bằng 0.9.7 (có hoặc không có nhân vật Dược Sĩ) | `SAVE_VERSION = 5` (từ 4); mọi bundle ghi ra mang `saveVersion = 5`, **không** theo từng nghề | vitest storage |
| AC-097-1-9 | G13 | Bản lưu `saveVersion 4` (0.9.6, có hoặc không có Sát Thủ) | Mở bằng 0.9.7 | Migrate 4→5 (rỗng) trong `src/storage/saveBundle.ts`; mọi nhân vật mở đúng; so JSON trước / sau: 0 khoá mất, 0 giá trị đổi; bản lưu cũ hơn (3, 2) đi qua chuỗi migrate tới 5 không mất dữ liệu | vitest migrate |
| AC-097-1-10 | G13 · fail-loud | Trình đọc 0.9.6 (tối đa `saveVersion 4`) gặp bản lưu `saveVersion 5` do 0.9.7 xuất | Đọc | Trả lỗi rõ ràng "hãy cập nhật game" cho cả bản lưu; không nhập nửa chừng; 0 dữ liệu bị ghi đè | vitest |
| AC-097-1-11 | G14 · SPRINT S97-12 | `classKit.json` lớp `alchemist` | Parse bằng zod | Đủ trường như 4 nghề cũ (`baseStats` hp/mana/atk/def, `growth`, `baseSpeed`, `manaRegen`, `hpRegenPct`, `cdr`, `crit`, `basicMul`), 2 dòng `lines`: Độc dược và Y dược; 0 giá trị `NaN` / âm; `git diff v0.9.6 --` dữ liệu 4 nghề cũ = 0 dòng | vitest content + git diff |
| AC-097-1-12 | SPRINT S97-04 | Atlas / hình Dược Sĩ cho **mỗi giới** | Quét bảng clip | Đủ trạng thái **đứng, chạy, đánh, ném bình, ngã, buff** (6) × 3 vũ khí = **18** hình mỗi giới (36 cho 2 giới); thiếu **0** | script quét |
| AC-097-1-13 | SPRINT S97-04 | Hình nghề ở 667×375 và 932×430 | Chụp | Nhìn rõ, không cắt viền; so mẫu Dom ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh] | e2e ảnh chụp |
| FC-097-1-14 | G2 · luật cứng 1 | `cls3` tắt hoặc máy cũ | Quét dữ liệu nạp | Dữ liệu `alchemist` (lớp, vũ khí, bộ đồ, cây) **luôn được nạp** vào `app.content`; cờ `cls3` chỉ ẩn thẻ nghề, ghế Dược Sĩ, rơi đồ và hiển thị | vitest |

### US-097-2 · Độc bám quái (B)

**Là** bé Dược Sĩ, **tôi muốn** quái dính bong bóng thì chậm và ngủ gật 💤, rồi bong bóng nổ "bụp" làm quái yếu dần, **để** đánh quái mà không đau, không máu.

Độc là trạng thái **trên quái** (`Enemy.poisonUntil / poisonDmg / poisonNextAt`), đi theo quái khi nó chạy khỏi vùng. Trừ máu theo nhịp **500 ms** trong bước quái, chỉ chạy khi `poisonUntil > time` (TECH v1.03). Số sát thương, hệ số chậm, trần lớp, trần sát thương độc mỗi quái mỗi giây là **dữ liệu** (G12, Q-PO-3).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-2-1 | TECH v1.03 · SPRINT S97-13 | Quái dính độc (`poisonUntil > time`) | Mỗi **500 ms** (`poisonNextAt`) | Quái mất `poisonDmg × số lớp`; 2 nhịp liền cách đúng 500 ms mô phỏng; `poisonNextAt` tiến lên 500 ms | vitest sim |
| AC-097-2-2 | TECH v1.03 | Quái đang độc, **chạy ra khỏi** vùng bong bóng | Hết thời gian vùng nhưng `poisonUntil > time` | Vẫn mất máu theo nhịp tới `poisonUntil` (độc bám quái, không phải vùng); hết `poisonUntil` thì dừng đúng tick đó | vitest sim |
| AC-097-2-3 | PLAN 0B.2 · G4 | Quái thường / tinh anh trong bong bóng Bong Bóng Ngủ Gật | Trong **2 s** (PLAN 0B.2) | Tốc độ nhân hệ số chậm (dữ liệu, lớn hơn 0 và nhỏ hơn 1); icon 💤 hiện; hết 2 s: tốc độ về bình thường, 💤 tắt cùng tick; quái **không** bị choáng (vẫn di chuyển) | vitest sim + e2e ảnh chụp |
| AC-097-2-4 | G5 | **Boss** (`kind: boss`) trúng độc | Quá trình độc | Boss nhận **sát thương độc** (có trần, AC-097-2-7); boss **không** bị chậm, **không** hiện 💤 | vitest sim |
| AC-097-2-5 | PLAN 0B.2 · SPRINT S97-13 | Quái chịu độc từ **nhiều** chiêu / nhiều bé Dược Sĩ | Áp độc thêm | Chồng **lớp** (Độc Tích Lớp, AC-097-7-6); số lớp **không vượt trần lớp** (dữ liệu, mặc định 5, Q-PO-3); quá trần thì làm mới `poisonUntil`, không thêm lớp | vitest sim |
| AC-097-2-6 | G8 | Áp độc lúc bé có buff Sức Mạnh | Nhịp độc sau đó | `poisonDmg` = giá trị chốt lúc áp (đã gồm +20 % nếu đang buff); buff hết sau đó **không** đổi `poisonDmg` đang chạy | vitest sim |
| AC-097-2-7 | TECH v1.03 (rủi ro 6 bé) | `n = 1, 2, 3` bé Dược Sĩ cùng đánh độc 1 quái | Đo 1 s | Tổng sát thương độc lên 1 quái trong 1 s **≤ trần độc** (dữ liệu); n tăng không làm vượt trần | vitest bảng n = 1/2/3 |
| AC-097-2-8 | PLAN 3.3 · luật cứng 6 | Quái chết vì độc | Hạ quái | Quái "ngất" rồi tan thành **đom đóm** như mọi quái; không máu, không đổi màu da, không mặt đau; bong bóng nổ "bụp" là hiệu ứng duy nhất của sát thương độc | e2e ảnh chụp + review Dom |
| AC-097-2-9 | luật cứng 2 | Ván **không có** Dược Sĩ (golden) | Mỗi tick | Không vào nhánh độc (`poisonUntil` luôn 0 / không có); dòng RNG và vị trí quái giống từng bit 0.9.6 | `npx vitest run src/sim/golden` 35/35, bitparity 3/3 |
| AC-097-2-10 | luật cứng 3 | `src/sim` phần độc | Quét mã | 0 lần `Math.random` / `Date.now`; không rút `rng` | vitest quét + check-boundaries |
| AC-097-2-11 | save · vào ván mới | Quái đang độc, ván kết thúc / thoát | Vào ván mới | Không giữ độc qua ván, không lưu vào bản lưu | vitest |
| FC-097-2-12 | luật cứng 6 | Độc | Quét mọi chiêu | Độc **không bao giờ** gây sát thương lên bé (không PvP); không áp lên pet của bé | vitest quét |

### US-097-3 · Bình buff cho bạn (C)

**Là** bé Dược Sĩ, **tôi muốn** ném bình thuốc cho bạn để bạn mạnh / nhanh / chắc hơn, **để** cả đội cùng thắng; **và là** bé chơi một mình, **tôi muốn** bình rơi dưới chân mình, **để** tự buff cho mình.

3 buff: **Sức Mạnh** (🧪💪, +20 % sát thương gây ra, **6 s**), **Chạy Nhanh** (🧪👟, +25 % tốc độ, **5 s**), **Giáp** (🧪🛡, +25 % phòng thủ, **6 s**) (PLAN 0B.2). Vùng buff, tầm ném: dữ liệu (G10, G12).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-3-1 | PLAN 0B.2 · TECH v1.03 | `n ≥ 2`, Dược Sĩ cast Bình Sức Mạnh | Bình rơi (điểm rơi theo hướng nhắm, G10) | Mọi bé còn sống trong bán kính vùng buff (dữ liệu) nhận buff Sức Mạnh **+20 %** trong **6000 ms**; bé ngoài vùng không nhận | vitest sim n = 2/3 |
| AC-097-3-2 | PLAN 3.1 · SPRINT S97-01 | **Một mình** (`n = 1`), cast bất kỳ bình buff | Cast | Bình rơi **dưới chân** Dược Sĩ; buff áp lên **chính Dược Sĩ**; 0 lỗi "không có đích" | vitest sim n = 1 + e2e |
| AC-097-3-3 | PLAN 0B.2 | Bình Chạy Nhanh | Trúng bé | `speedMul` = 1,25 trong **5000 ms**, hết thì về 1,0 đúng tick | vitest sim |
| AC-097-3-4 | PLAN 0B.2 · G9 | Bình Giáp | Trúng bé | `def` hiệu lực ×1,25 trong **6000 ms**; sát thương nhận giảm theo công thức def có sẵn (không nhân thẳng lên sát thương nhận); hết thì về như cũ | vitest sim |
| AC-097-3-5 | G6 | Bé đang có buff Sức Mạnh, trúng thêm bình Sức Mạnh | Trùng cùng loại | Chỉ **1** buff Sức Mạnh: giá trị = giá trị mạnh nhất (+20 %, **không** +40 %), hạn = hạn lớn nhất; không cộng hai lần | vitest sim |
| AC-097-3-6 | G6 | Bé đang có buff Sức Mạnh, trúng Chạy Nhanh và Giáp | Khác loại | Cả **3** buff cùng chạy, mỗi loại hạn riêng, hết loại nào tắt loại đó; 3 icon trên đầu là **tối đa** (không có icon thứ 4) | vitest sim + e2e |
| AC-097-3-7 | luật cứng 6 · PLAN 3.1 | Bình buff | Quét mọi chiêu Y dược | Chỉ tác dụng lên bé còn sống **cùng đội** (kể cả Dược Sĩ); 0 buff xấu lên bé khác; 0 sát thương lên bé | vitest quét |
| AC-097-3-8 | PLAN 3.3 | Mọi chiêu Y dược (5 chiêu) | Quét dữ liệu | **0** chiêu hồi máu tức thì; "hồi nhẹ" của cây (AC-097-9-9) là hồi theo nhịp, không tức thì; Dược Sĩ không thành "y tá cố định": đánh một mình được nhờ chiêu Độc | vitest quét + review PO |
| AC-097-3-9 | TECH v1.03 (bẫy NET-LAG-02) | Bé nhận buff Chạy Nhanh, chơi nhóm | Máy khách tự đoán bước đi | Công thức tốc độ của `party/predict.ts` **gồm** `speedMul` buff; sai lệch vị trí bé có buff giữa máy khách và host sau 5 s chạy **không lớn hơn** của bé không buff (không giật) | vitest `party/predict` + e2e `coop` |
| AC-097-3-10 | luật cứng 2 | Ván không có Dược Sĩ | Mỗi tick | `Hero.buff` không bao giờ đặt; không có phép nhân ×1 thêm trên đường dmg / speed / def cũ (dùng `if`); golden 0 khác biệt | golden 35/35 + test so bit |
| AC-097-3-11 | save · vào ván mới | Bé đang buff, ván kết thúc | Vào ván mới | `Hero.buff` về rỗng; không lưu vào bản lưu | vitest |

### US-097-4 · Buff đi qua đường thật: đỡ đòn, boss, pet (D)

**Là** người giữ chất lượng, **tôi muốn** buff của Dược Sĩ chạy qua **đúng đường** mọi sát thương trong game, **để** không lặp lại 3 lỗi 0.9.6 (đỡ đòn nhầm, buff mất trên boss, pet thừa hưởng).

Đường thật: `characterGear → applyGear → applyKit` rồi hệ số buff. Bài học: R3-H1 (hệ số nhận sát thương < 1 làm **mọi đòn** thành "đỡ đòn"), R3-M1 (buff không áp lên boss ở `slam`, `dash`, `slow_zone`), R3-M2 (pet nhận hệ số của chủ), K-592 / K-594 (cộng hai lần).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-4-1 | PD-659 (d) · SPRINT S97-13 | Test buff | Dựng bé | Bé dựng bằng chuỗi thật `characterGear → applyGear → applyKit` (có đồ, có nghề, có Kit); **không** dựng `Hero` giả bằng tay; số cuối (dmg, tốc độ, def) so với công thức tính tay | vitest đường thật |
| AC-097-4-2 | R3-H1 · PD-659 | Hộ vệ **không** cầm khiên (Kit `dmgTakenMul 0,5`) nhận buff Giáp, trúng 1 đòn | Nhận sát thương | Có `heroHurt`, `state === 'hurt'`, `knock.until > time`, **không** có `heroBlock`, Lối `khien_day_len` không tăng tầng; buff Giáp **không** biến đòn thành "đỡ đòn" (cờ đỡ đòn tính từ khiên / tư thế, không tính từ hệ số buff) | vitest sim |
| AC-097-4-3 | R3-H1 | Hộ vệ **cầm khiên**, có buff Giáp | Nhận 1 đòn trực diện | Vẫn đỡ đòn như 0.9.6 (`heroBlock`); sát thương nhận = sát thương đỡ đòn × hiệu ứng Giáp **một lần** (thứ tự: cờ đỡ đòn tính trước, rồi `def` ×1,25, rồi Kit); không giảm hai lần | vitest sim |
| AC-097-4-4 | R3-M1 · PD-659 | Bé có buff Sức Mạnh dùng chiêu `slam`, `dash`, `slow_zone` | Trúng **boss** | Sát thương chiêu ×1,2 **giống** khi trúng quái thường; mỗi 3 đường × (quái thường, tinh anh, boss) = **9** ca đều có buff | vitest bảng 9 ca |
| AC-097-4-5 | PD-659 · SPRINT S97-13 | Rà **mọi** đường `takeHit` và đường sát thương lên bé / boss (slam, dash, slow_zone của boss, đạn, bẫy) | Có buff Giáp hoặc Sức Mạnh | Danh sách đường do Ben lập ở S97-02 ("bảng mọi đường takeHit / dmg buff phải đi qua"); **mỗi dòng** của bảng có ≥ 1 test; 0 đường bỏ sót | vitest + review Ben |
| AC-097-4-6 | R3-M2 · PD-659 | Bé có buff Sức Mạnh và đang có pet | Pet đánh quái | Sát thương pet **không** nhân buff của chủ; pet cũng **không** nhận buff khi đứng trong vùng bình; hệ số nghề (`dmgMul` identity) của 0.9.6 giữ nguyên như hiện tại (không đổi hành vi pet 4 nghề cũ) | vitest sim |
| AC-097-4-7 | K-592 / K-594 · PD-659 | Bé có buff Sức Mạnh **và** đồ / Kit / Trấn Phái cùng tăng sát thương | Đánh quái | Hệ số nhân **một lần** mỗi nguồn (đồ, Kit, Trấn Phái, buff); không nguồn nào bị cộng hai lần hay ghi đè nguồn khác; test dựng cả 4 nguồn cùng lúc, so công thức | vitest đường thật |
| AC-097-4-8 | PD-659 | Bé nhận buff **từ Dược Sĩ khác** và từ **chính mình** (`n = 2`) | Hai nguồn cùng loại | Quy tắc "mạnh nhất, không cộng dồn" (AC-097-3-5) áp **bất kể nguồn**; hạn lớn nhất | vitest sim n = 2 |
| AC-097-4-9 | PD-659 · luật cứng 2 | 4 nghề cũ, `cls3` tắt hoặc bật nhưng không có Dược Sĩ trong ván | Chạy đường thật | `characterGear → applyGear → applyKit` cho 4 nghề cũ cho **cùng số** như 0.9.6 (so bảng chỉ số trước / sau); golden 35/35 | vitest + golden |

### US-097-5 · Hệ Độc dược + Y dược (E)

**Là** bé, **tôi muốn** chiêu Độc dược có màu lime và chiêu Y dược có màu hồng, **để** nhìn màu mà hiểu chiêu.

Độc dược nằm **trong** vòng phụ: Gió → Độc dược → Sinh Vật → Ám → Sét → Gió ("mạnh với" hệ kế). **Y dược đứng ngoài vòng** (hệ buff, không khắc / không bị khắc). Hệ số [tạm] **×1,25** (mạnh) / **×0,8** (yếu); quái không hệ ×1. Cờ `elements` (PLAN 3.2). Quái chưa gán hệ (G7).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-5-1 | PLAN 3.2 · SPRINT S97-14 | Dữ liệu | Quét `combat.elements` | Có `Độc dược` và `Y dược`; vòng phụ khai đúng Gió → Độc dược → Sinh Vật → Ám → Sét → Gió; `Y dược` **không** nằm trong vòng nào; hệ số mạnh = 1,25, yếu = 0,8 [tạm], không hệ = 1 | vitest content |
| AC-097-5-2 | PLAN 3.2 | `elements` bật; chiêu Độc dược đánh quái hệ **Sinh Vật** (mạnh) | Tính sát thương | ×1,25 | vitest bảng |
| AC-097-5-3 | PLAN 3.2 | `elements` bật; chiêu Độc dược đánh quái hệ **Gió** (hệ khắc Độc dược) | Tính sát thương | ×0,8 | vitest bảng |
| AC-097-5-4 | PLAN 3.2 | `elements` bật; chiêu Độc dược đánh hệ không thuộc cặp hoặc không hệ; mọi chiêu Y dược đánh bất kỳ quái | Tính sát thương | ×1 | vitest bảng |
| AC-097-5-5 | PLAN 3.2 | Mỗi chiêu Dược Sĩ | Quét dữ liệu | 5 chiêu dòng Độc có `element = Độc dược`; 5 chiêu dòng Y dược có `element = Y dược` (khớp nhãn 2 dòng `lines`); 10 / 10 chiêu có hệ | vitest content |
| AC-097-5-6 | luật cứng 2 | `elements` **tắt** | Chạy sim 4 nghề cũ | Không đọc trường `element`, không gọi RNG thêm; sát thương giống từng bit | golden 35/35 + test so bit |
| AC-097-5-7 | PLAN 3.2 (trẻ em) | `elements` bật, chiêu "mạnh với" hệ quái | Hiển thị | Chiêu **sáng viền + dấu ▲**; "yếu với": **mờ + dấu ▽**; 0 chữ, 0 số | e2e ảnh chụp |
| AC-097-5-8 | PLAN 3.2 | Hiệu ứng chiêu Độc dược | Hiển thị | Bong bóng **xanh lime**, nổ "bụp", 💤; chiêu Y dược: vòng / sương **hồng**; tắt nhấp nháy khi giảm chuyển động | review Dom + e2e |
| AC-097-5-9 | G7 · PD-641 | 0.9.7 phát hành | Quét `enemies.json` | Nếu 0 quái có `element` thì báo cáo phát hành ghi rõ "vòng khắc chế chưa hiện trong ván"; test AC-097-5-2/3 dùng quái thử | vitest + review PO |
| AC-097-5-10 | PLAN 3.2 | Độc (sát thương theo nhịp) và nổ | `elements` bật | Mỗi nhịp độc dùng hệ **Độc dược** của chiêu đã áp độc (chốt lúc áp); hệ số quái đổi giữa chừng không có (quái chưa gán hệ) | vitest sim |

### US-097-6 · Ba vũ khí Dược Sĩ (F)

**Là** bé Dược Sĩ, **tôi muốn** 3 vũ khí khác hẳn nhau, **để** chọn cách ném hợp mình.

| Vũ khí (PLAN 0B.1) | Tay | Đánh thường | Cảm giác |
|---|---|---|---|
| **Bình Ném** | 1 tay | **xa**, ném vòng cung, nổ bong bóng nhỏ vùng **1 ô** | ném bình "bụp", nhìn bong bóng bay |
| **Vạc Thuốc** | 2 tay | **vùng** quanh mình: khuấy vạc rồi bong bóng nở vùng **2 ô** | khuấy vạc như phù thủy vui |
| **Ống Phun Bong Bóng** | 1 tay | **xa**: phun chùm **5** bong bóng nhỏ liên tục, tầm **4 ô** | phun bong bóng như súng nước |

Tên loại chính thức là bảng này; tên "Bình Hồi Sức, Hộp Thuốc Thần, Bình Bong Bóng, Vạc Bong Bóng" ở PLAN 3.4 chỉ là **mẫu hình / màu** của bộ đồ (PD-657).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-6-1 | PLAN 0B.1 · SPRINT S97-15 | Dữ liệu vũ khí | Quét | Có đúng 3 vũ khí Dược Sĩ, tay 1 / 2 / 1, mỗi vũ khí có tên, icon, hình, chỉ số đánh thường > 0; loại sim mới thêm vào `WeaponType`, `HeroWeapon`, `SeatBase.weapon` (mã loại [TẠM], G3) | vitest content |
| AC-097-6-2 | PLAN 0B.1 | 4 nghề cũ | Thử mặc 3 vũ khí Dược Sĩ | Không mặc được (`WRONG_CLASS`): `weapons` của Dược Sĩ chỉ gồm 3 loại này, nghề cũ không có; vũ khí 4 nghề cũ không đổi (dữ liệu và golden) | vitest + golden |
| AC-097-6-3 | PLAN 0B.1 | Dược Sĩ cầm **Bình Ném**, đánh thường 1 lần | Bấm đánh | Ném **1** bình theo vòng cung tới điểm rơi, nổ bong bóng nhỏ bán kính **1 ô**; tầm tối đa theo dữ liệu (> 0) | vitest sim |
| AC-097-6-4 | PLAN 0B.1 | Dược Sĩ cầm **Vạc Thuốc**, đánh thường 1 lần | Bấm đánh | Bong bóng nở **quanh Dược Sĩ** bán kính **2 ô** (không bay đi); thời gian giữa hai đòn thường **lớn hơn** của Bình Ném và Ống Phun (so dữ liệu) | vitest sim + content |
| AC-097-6-5 | PLAN 0B.1 | Dược Sĩ cầm **Ống Phun Bong Bóng**, đánh thường 1 lần | Bấm đánh | Phun đúng **5** bong bóng nhỏ thành chùm, tầm tối đa **4 ô**; bong bóng thứ 6 không có | vitest sim |
| AC-097-6-6 | PLAN 0B.1 · G11 | Đòn thường của 3 vũ khí | Trúng quái | Gây sát thương theo `basicMul` dữ liệu (> 0); **không** để lại độc (độc chỉ từ chiêu Độc, G11) | vitest sim |
| AC-097-6-7 | PLAN 0B.1 | 3 vũ khí | Quét hiệu ứng | Bình Ném: bong bóng **lime** (kiểu Độc) hoặc vòng **hồng** (kiểu Y dược); Vạc: sương hồng / bong bóng lime; Ống: chùm bong bóng, nổ "bụp", 💤 | review Dom + e2e ảnh chụp |
| AC-097-6-8 | PLAN 0B.1 · luật cứng 1 | `cls3` tắt | Đổi / rơi / nạp vũ khí | Dữ liệu 3 vũ khí vẫn nạp, nhưng không rơi, không hiện trong Balo; tin `start` tới máy cũ không chứa vũ khí lạ | vitest + `src/net` |
| AC-097-6-9 | PLAN 0B.1 | Đổi vũ khí giữa màn (n = 1) | Cast chiêu kế | Dạng a / b / c của chiêu đổi theo vũ khí đang cầm (US-097-7) | vitest sim |
| AC-097-6-10 | SPRINT S97-05 | Icon vũ khí | Quét ma trận | Đủ **3** icon (thay emoji [tạm]); thiếu **0** | script quét |
| AC-097-6-11 | luật cứng 2 | Thêm loại vũ khí Dược Sĩ vào map `WEAPON` của golden | `git diff --stat v0.9.6 -- src/sim/golden` | Chỉ **đúng 1 dòng** kiểu dữ liệu `scenarios.ts:15` (ghi `tệp:dòng`, Jarvis duyệt); kịch bản golden: 0 đổi | lệnh máy |
| FC-097-6-12 | luật cứng 6 | Hình + hiệu ứng 3 vũ khí | Quét / xem | Không PvP; không máu; "ngầu, độc dược vui" (không dễ thương quá, không đáng sợ) | review PO + Dom |

### US-097-7 · Mười chiêu Dược Sĩ (G)

**Là** bé Dược Sĩ, **tôi muốn** học thêm chiêu mỗi mốc cấp, **để** chọn 3 chiêu hợp mình.

Khung classKit: 2 dòng (Độc dược, Y dược) × 5 mốc 10 / 20 / 30 / 40 / 50 = **10 chiêu kho**; bé chọn tự do vào **3 ô chiêu** theo luật có sẵn (không đổi luật). Mỗi chiêu có 3 dạng a / b / c theo vũ khí (`weaponSkills`) → **30 ô** dữ liệu (số do Kane, S97-03). Cột "Cỗ máy (Lối)" của PLAN **không dùng** (PD-658).

| Mốc | Dòng | Chiêu | Hiệu ứng (PLAN 0B.2) | 💧 · ⏱ | Dạng a / b / c |
|---|---|---|---|---|---|
| 10 | Độc | **Bong Bóng Ngủ Gật** 🧪🫧 | bong bóng vùng **1 ô**: chậm **2 s** + 💤 + độc nhẹ | **14 · 4 s** | a: bình ném vòng cung · b: vạc vùng · c: chùm bong bóng |
| 10 | Y dược | **Bình Sức Mạnh** 🧪💪 | ném cho bạn +20 % sát thương **6 s** (một mình: cho mình) | **14 · 6 s** | a / b / c |
| 20 | Độc | **Độc Truyền Nhiễm** 🧪🫧↗ | độc nhảy tối đa **3** quái | **20 · 6 s** | a / b / c |
| 20 | Y dược | **Bình Chạy Nhanh** 🧪👟 | bạn +25 % tốc độ **5 s** | **18 · 6 s** | a / b / c |
| 30 | Độc | **Độc Tích Lớp** 🧪🫧➕ | chồng lớp độc, đủ **3** lớp nổ nhỏ | **24 · 8 s** | a / b / c |
| 30 | Y dược | **Bình Giáp** 🧪🛡 | bạn +25 % phòng thủ **6 s** | **24 · 9 s** | a / b / c |
| 40 | Độc | **Vạc Bong Bóng Lớn** 🧪🫧⭕ | vùng **4 ô** 6 s, chậm + độc nhẹ | **34 · 14 s** | a: vạc đặt xuống · b: vạc quanh mình · c: phun vùng |
| 40 | Y dược | **Phước Vô Tận** 🧪❤♾ | phước chồng lên cả đội, bạn càng nhiều càng mạnh (có trần) | **36 · 14 s** | a / b / c |
| 50 | Độc | **Dịch Bùng Phát** 🧪🫧💥 | quái ≥ **5** lớp nổ dây chuyền | **46 · 20 s** | a / b / c |
| 50 | Y dược | **Mưa Thuốc Thần** 🧪🌧 | mưa bình thuốc buff đội **5 s** | **46 · 20 s** | a / b / c |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-7-1 | PLAN 0B.2 · SPRINT S97-15 | `classKit.json` lớp `alchemist` | Quét | Đúng **10** chiêu kho: 5 dòng Độc + 5 dòng Y dược, mốc 10 / 20 / 30 / 40 / 50, tên và icon đúng bảng trên; bé chọn tự do **3 ô** chiêu theo luật có sẵn | vitest content |
| AC-097-7-2 | PLAN 0B.2 · G12 | `weaponSkills` của 10 chiêu | Quét | Đủ **30** ô (10 × 3 dạng); mỗi ô có mana > 0, hồi chiêu > 0, số theo S97-03 (mana · hồi chiêu mốc gốc đúng cột "💧 · ⏱" của bảng trên cho dạng a); 0 ô trống; 4 ô tầm "—" nếu có thì theo bảng số của Kane | vitest content |
| AC-097-7-3 | PLAN 0B.2 · SPRINT S97-01 | Dược Sĩ cast **Bong Bóng Ngủ Gật** (mốc 10) ở **cả 3 vũ khí** | Cast | Mana trừ **14**; hồi chiêu **4000 ms**; vùng bong bóng bán kính **1 ô**; quái thường / tinh anh trong vùng chậm **2000 ms** + 💤 + độc nhẹ (US-097-2); dạng a ném vòng cung, b vạc vùng, c chùm (3 hình dạng khác nhau); boss chỉ nhận độc (G5) | vitest sim × 3 vũ khí |
| AC-097-7-4 | PLAN 0B.2 · US-097-3 | Cast **Bình Sức Mạnh** (mốc 10) ở 3 vũ khí | Cast | Mana **14**; hồi chiêu **6000 ms**; buff +20 % **6000 ms** (AC-097-3-1); một mình áp lên mình (AC-097-3-2); 3 dạng chỉ khác nhau ở **vùng nhận** (dữ liệu), số buff và hạn **giống nhau** (G12) | vitest sim × 3 |
| AC-097-7-5 | PLAN 0B.2 | Cast **Độc Truyền Nhiễm** (mốc 20) | Cast; quái dính độc chết hoặc theo nhịp nhảy | Độc nhảy sang quái kề, **tối đa 3** quái nhận thêm (không tính quái trúng đầu tiên; PLAN 0.3 "nhảy tối đa 3 quái"); không quá 3; không nhảy về quái đã dính; mana **20**, hồi chiêu **6000 ms**; mỗi nhảy chịu trần lớp (AC-097-2-5) | vitest sim × 3 vũ khí |
| AC-097-7-6 | PLAN 0B.2 · PD-658 | Cast **Độc Tích Lớp** (mốc 30) | Cast | Mỗi lần trúng thêm **1 lớp** (có trần AC-097-2-5); khi quái đạt đúng **3** lớp thì **nổ nhỏ** một lần (bán kính, sát thương: dữ liệu) và không nổ lại ở lớp 4 trừ khi về dưới 3 rồi lên lại; mana **24**, hồi chiêu **8000 ms** | vitest sim × 3 |
| AC-097-7-7 | PLAN 0B.2 · US-097-3 | Cast **Bình Chạy Nhanh** (mốc 20) và **Bình Giáp** (mốc 30) | Cast | Chạy Nhanh: mana **18**, hồi chiêu **6000 ms**, +25 % tốc độ **5000 ms**; Giáp: mana **24**, hồi chiêu **9000 ms**, +25 % phòng thủ **6000 ms**; một mình áp lên mình | vitest sim × 3 |
| AC-097-7-8 | PLAN 0B.2 · TECH v1.03 | Cast **Vạc Bong Bóng Lớn** (mốc 40) | Cast | Vùng bán kính **4 ô**, kéo dài **6000 ms**; quái trong vùng chậm + độc nhẹ; mana **34**, hồi chiêu **14000 ms**; dạng a vạc đặt xuống điểm nhắm, b vạc quanh mình (đi theo Dược Sĩ), c phun vùng (3 hình dạng khác nhau); boss: chỉ độc | vitest sim × 3 |
| AC-097-7-9 | PLAN 0B.2 · G12 | Cast **Phước Vô Tận** (mốc 40) với n = 1, 2, 3 bé trong vùng | Cast | Phước **chồng** lên cả đội; càng nhiều bé nhận phước, mỗi bé càng mạnh, nhưng tổng hệ số **không vượt trần** (dữ liệu, Q-PO-5); mana **36**, hồi chiêu **14000 ms**; n = 1 vẫn có tác dụng (một mình) | vitest sim n = 1/2/3 |
| AC-097-7-10 | PLAN 0B.2 · PD-658 | Cast **Dịch Bùng Phát** (mốc 50) | Cast, quái đang ≥ **5** lớp | Quái ≥ 5 lớp **nổ**; nổ lan sang quái kề **dây chuyền** (vùng, sát thương: dữ liệu); mỗi quái nổ **tối đa 1 lần** mỗi cast (không vòng lặp vô hạn); quái dưới 5 lớp không nổ; mana **46**, hồi chiêu **20000 ms** | vitest sim × 3 + test không lặp vô hạn |
| AC-097-7-11 | PLAN 0B.2 · US-097-3 | Cast **Mưa Thuốc Thần** (mốc 50) | Cast | Mưa bình thuốc buff đội trong **5000 ms**; loại buff theo Q-PO-6 (mặc định: áp cả 3 loại, mỗi loại theo số buff gốc, theo luật không cộng dồn G6); mana **46**, hồi chiêu **20000 ms**; một mình áp lên mình | vitest sim × 3 |
| AC-097-7-12 | SPRINT S97-15 | 10 chiêu × 3 vũ khí | Chạy test dữ liệu | **30 / 30** ca chạy được (không ném lỗi, có hiệu ứng, trừ đúng mana, hồi đúng chiêu) | vitest 30 ca |
| AC-097-7-13 | PD-659 (d) · SPRINT S97-15 | Mỗi chiêu mốc **10** (Bong Bóng Ngủ Gật, Bình Sức Mạnh) | Cast ở mỗi vũ khí | Có test riêng cho từng **chiêu mốc 10 × từng vũ khí** (6 ca) và cho từng vũ khí đánh thường (3 ca AC-097-6-3..5); ma trận chiêu × vũ khí **không có ô thiếu test** | vitest + ma trận |
| AC-097-7-14 | SPRINT S97-05 | Icon 10 chiêu | Quét ma trận | Đủ **10** icon (thay emoji [tạm]); nút chiêu ≥ 44 px; thiếu **0** | script quét + e2e |
| AC-097-7-15 | PD-505 · luật cứng 1 | `cls3` tắt | Quét kho chiêu | Dữ liệu 10 chiêu vẫn nạp, nhưng 4 nghề cũ không thấy chiêu nào của Dược Sĩ; kho chiêu 4 nghề cũ y như 0.9.6 | vitest |
| AC-097-7-16 | luật cứng 14 SPRINT §3 | Mọi chỗ giả định theo nghề cũ (nhãn dòng, nút vũ khí, bot, UI sảnh, cây) | Rà ngang | Danh sách "chỗ giả định theo nghề cũ" đã rà được ghi ở thẻ code (S97-12..19); nút vũ khí Dược Sĩ **không** hiện `sword` / `bow` / `hammer` / `wand` cũ (bài K-584) | vitest + review Ben |
| FC-097-7-17 | luật cứng 6 | Mọi chiêu | Quét | Không chiêu nào gây sát thương hoặc buff xấu lên bé khác (không PvP); tên / mô tả 0 chữ "giết"; 0 hồi máu tức thì (AC-097-3-8) | vitest quét |

### US-097-8 · Hai bộ đồ: Thầy Thuốc Đom Đóm, Pháp Chế Bong Bóng (H)

**Là** bé Dược Sĩ, **tôi muốn** hai bộ đồ riêng (hồng đào hoặc xanh lime), **để** nhìn thấy mình là thầy thuốc bong bóng.

PLAN 3.4: **Thầy Thuốc Đom Đóm** (Y dược): mũ tròn có dấu trái tim nhỏ, áo giáp trắng kiểu áo choàng bác sĩ robot, đai gắn bình thuốc; hồng đào + trắng; vũ khí mẫu Bình Hồi Sức / Hộp Thuốc Thần; đánh ra bình bay vòng cung hồng, hạt tim nhỏ. **Pháp Chế Bong Bóng** (Độc dược): kính bảo hộ neon lime, áo giáp xám than có ống dẫn, đai bình bong bóng; xanh lime + xám than; mẫu Bình Bong Bóng / Vạc Bong Bóng; bong bóng lime bay, nổ "bụp", 💤. Mỗi bộ = **10 đồ + 3 mẫu vũ khí = 13 mẫu** (PD-657). Màu độ hiếm **TÍM** (PD-643), bảng mốc tím 2 / 4 / 6 / 8 / 10 / 12 × hệ số 1,2 có sẵn, **không thêm hiệu ứng số mới** ngoài AC-097-8-5.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-8-1 | PLAN 3.4 · PD-657 | `sets.json` | Quét | Có 2 bộ `Thầy Thuốc Đom Đóm` (`element = Y dược`) và `Pháp Chế Bong Bóng` (`element = Độc dược`), `classAffinity = alchemist`; mỗi bộ đủ mẫu cho **10 ô đồ mặc** (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn, nhẫn 2, áo choàng) → **20** mẫu đồ | vitest content |
| AC-097-8-2 | PD-657 | Vũ khí của bộ | Quét | Mỗi loại trong 3 vũ khí Dược Sĩ có ≥ 1 mẫu mang tên / hình / màu của **mỗi** bộ (3 mẫu vũ khí × 2 bộ = **6**); tổng 2 bộ = **26** mẫu | vitest content |
| AC-097-8-3 | PD-643 · SET-TIER-COLOR | `setTiers.json` | Quét | Có `bySet` + `display` cho 2 bộ; màu độ hiếm **tím**; thân đồ + hiệu ứng theo màu hệ (hồng cho Y dược, lime cho Độc dược); thẻ món hiện chấm icon hệ (🧪❤ hoặc 🧪🫧); 4 / 4 bậc có màu | vitest content |
| AC-097-8-4 | luật cứng 2 | Mẫu đồ cũ, id `${prefix}_${slot}` của golden | Diff dữ liệu | 0 mẫu cũ bị đổi; không thêm thuộc tính phụ vào bảng dùng chung mà `craftItemSpec` đang rút | `git diff` + golden 35/35 |
| AC-097-8-5 | PD-652 (tiền lệ) · Q-PO-7 | Dược Sĩ mặc đủ **6 món** bộ Pháp Chế Bong Bóng | Xem Chiến lực | Thưởng mốc 6 món có **+8 % sát thương hệ Độc dược** (`elementDamage` 0,08, [TẠM]) chỉ hiệu lực khi `elements` bật (tắt, hoặc dưới 6 món → 0, Chiến lực không đổi); bộ Thầy Thuốc Đom Đóm: chỉ chỉ số thường theo bảng tím (không `elementDamage`) | vitest |
| AC-097-8-6 | TECH v1.03 | Dược Sĩ mặc bộ | Xem Chiến lực | `characterPower` đi qua `characterStats` + thưởng bộ; số hiển thị = số tính lại bằng hàm (sai số 0) | vitest |
| AC-097-8-7 | R3-L1 | `elementDamage` của bộ Pháp Chế | Đánh boss | Hành vi theo quyết định PO ở Q-PO-7 (mặc định: áp cả boss, cùng đường sát thương với quái thường); ghi rõ 1 trong 2, không để mơ hồ | vitest + review PO |
| AC-097-8-8 | PLAN 3.4 | Dược Sĩ | Rơi / mặc đồ bộ | Mẫu 2 bộ nằm trong bảng rơi boss / vùng / Thử Luyện **có sẵn**, tỉ lệ như bộ nghề hiện có (Q-PO-5 của US-096 đã chốt cùng kiểu); rơi được ≥ 1 mẫu mỗi ô; mặc được; đồ hiện ở Balo / búp bê đúng ô; **không** nguồn rơi mới | vitest drop + e2e |
| AC-097-8-9 | luật cứng 1 | `cls3` tắt | Quét bảng rơi và Balo | Dữ liệu 2 bộ vẫn nạp, nhưng mẫu không rơi, không hiện trong Balo | vitest |
| AC-097-8-10 | SPRINT S97-04, S97-05 | Hình + icon đồ | Quét | Đủ icon **10 ô × 2 bộ + 6 vũ khí = 26**; hình đồ đúng ý PLAN 3.4; icon 44 px đọc được ở Balo ở 667×375 | script quét + e2e |
| AC-097-8-11 | PLAN 3.4 (ART-SYNC) | Mỗi bộ | Đối chiếu | "icon = hình món = hiệu ứng đánh = hệ" khớp từng bộ (ca ART-SYNC); Mia duyệt "ngầu, không máu me, độc dược vui" | review PO + Dom |
| FC-097-8-12 | luật cứng 6 | Rơi bộ | Quét | Không hộp may rủi mới; không ép nạp tiền | review PO |

### US-097-9 · Cây Trấn Phái Dược Sĩ 13 nút (I)

**Là** bé Dược Sĩ, **tôi muốn** một cây Trấn Phái "Thuốc Đội" riêng, **để** tiêu 8 điểm theo cách chơi của mình.

Nguồn: TRAN-PHAI-ASCENDANCY v1.07 mục 7 + 8. **13 nút, tổng giá 25, mở hết 23 (rẽ tính 1 nút), 1 rẽ "chọn 1" (`loi1.f0` / `loi1.f1`).** Số hiệu ứng là [tạm] (Ben đối chiếu). **PD-658: nút "DÒNG" (Lối Độc Lan, Lối Độc Tích) chỉ đổi tham số chiêu; không có động cơ Lối.** `TL-alchemist-N` = cổng Thử Luyện theo cấp N (G15).

| id | Nhánh | Loại · giá | Tên | Icon | Hiệu ứng [tạm] | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Độc Lan (DÒNG) | nhỏ · 1 | Độc Gần | 🧪↗ | `range` +0,5 của chiêu dòng Độc | 10 + TL-alchemist-10 | Tâm | |
| `loi1.2` | Lối Độc Lan (DÒNG) | lớn · 1 | Độc Nảy | 🧪➕ | `jumps` +1 (Độc Truyền Nhiễm) | 20 + TL-alchemist-20 | `loi1.1` | |
| `loi1.f0` | Lối Độc Lan (rẽ) | lớn · 2 | Vạc Độc | 🧪🫧 | chiêu phụ vùng độc nhẹ 5 s (hệ Độc dược) | 30 + TL-alchemist-30 | `loi1.2` | `loi1.f1` |
| `loi1.f1` | Lối Độc Lan (rẽ) | lớn · 2 | Phước Hồng | 🧪❤ | chiêu phụ vùng hồi nhẹ cho bạn 5 s (hệ Y dược) | 30 + TL-alchemist-30 | `loi1.2` | `loi1.f0` |
| `loi2.1` | Lối Độc Tích (DÒNG) | lớn · 2 | Độc Chồng | 🧪🫧➕ | chồng thêm 1 lớp độc (trong trần có sẵn) | 10 + TL-alchemist-10 | Tâm | |
| `vk1.1` | Vũ khí Bình Ném | nhỏ · 1 | Bình Nhanh | 🧪⏱ | khi cầm Bình Ném: `cdr` +3 % | 10 + TL-alchemist-10 | Tâm | |
| `vk1.2` | Vũ khí Bình Ném | lớn · 3 | Bình Nổ | 🧪💥 | khi cầm Bình Ném: bong bóng nổ `radius` +1,0 | 30 + TL-alchemist-30 | `vk1.1` | |
| `vk2.1` | Vũ khí Vạc Thuốc | nhỏ · 2 | Vạc Rộng | 🧪🫧💥 | khi cầm Vạc Thuốc: vùng `radius` +0,5 | 10 + TL-alchemist-10 | Tâm | |
| `vk2.2` | Vũ khí Vạc Thuốc | lớn · 2 | Vạc Lâu | 🧪🫧⏱ | khi cầm Vạc Thuốc: bong bóng ở lâu +1 s | 20 + TL-alchemist-20 | `vk2.1` | |
| `vk3.1` | Vũ khí Ống Phun | lớn · 3 | Ống Dài | 🧪📏 | khi cầm Ống Phun: chùm thêm 1 bong bóng, `range` +0,5 | 30 + TL-alchemist-30 | Tâm | |
| `ht1.1` | Hỗ trợ thuốc (chung) | nhỏ · 2 | Áo Trắng | 🧥 | `def` +15 % | 10 + TL-alchemist-10 | Tâm | |
| `ht1.2` | Hỗ trợ thuốc (chung) | lớn · 2 | Bước Thuốc | 👟 | `baseSpeed` +6 % | 20 + TL-alchemist-20 | `ht1.1` | |
| `ht1.3` | Hỗ trợ thuốc (chung) | lớn · 2 | Hồi Thuốc | 💖 | `hpRegenPct` +0,0075 | 30 + TL-alchemist-30 | `ht1.2` | |

Build mẫu (8 điểm đủ tới cấp 30; thêm ở mốc 40 đủ 12; TRAN-PHAI mục 8): **Độc Lan** = Độc Gần · Độc Nảy · Vạc Độc · Độc Chồng · Vạc Rộng (8) + Bình Nhanh · Bình Nổ (+4). **Thầy Thuốc** = Độc Gần · Độc Nảy · Phước Hồng · Áo Trắng · Bước Thuốc (8) + Hồi Thuốc · Vạc Rộng (+4). **Ống Phun** = Ống Dài · Bình Nhanh · Bình Nổ · Độc Gần (8) + Vạc Rộng · Áo Trắng (+4). Chiến lực lệch lớn nhất giữa 3 build: **5,2 %** (8 điểm), **5,0 %** (12 điểm), ngưỡng ≤ 12 %.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-9-1 | SPRINT S97-17 · AC-TP-2 | `talents.json` | Quét nút Dược Sĩ | Đúng **13** nút, id / giá / cổng cấp / Requires / Excludes **khớp từng dòng** bảng trên (0 lệch); tổng giá **25**; tổng mở hết **23** (rẽ tính 1 nút) | script so bảng + vitest |
| AC-097-9-2 | SPRINT S97-17 | Màn Trấn Phái của Dược Sĩ | Mở (cờ `cls3` bật) | `[data-testid=talent-ring]` đúng **1**; số `[data-testid^=talent-node-]` = **13**; hình cây khác hình 5 cây nghề khác (AC-TP-2: 0 cặp cây cùng chuỗi cấu trúc) | e2e |
| AC-097-9-3 | AC-TP-19 · SPRINT S97-17 | `cls3` **tắt** | Mở Trấn Phái / nạp `talents.json` | Dữ liệu cây Dược Sĩ vẫn nạp, nhưng cây không hiện; 5 cây cũ y như 0.9.6 | vitest + e2e |
| AC-097-9-4 | PD-658 | Nút `loi1.*`, `loi2.1` (DÒNG) | Quét hiệu ứng | Mỗi nút chỉ đổi **tham số chiêu** (`range`, `jumps`, lớp độc, chiêu phụ) trong cột "Hiệu ứng"; **0** nút có `laneId` / động cơ Lối trong `engines.json`; Trấn Phái hiện được **không cần** Lối (Will sửa `talentModel` / `ringModel` nếu còn giả định, bài PD-648) | vitest + `git diff engines.json` = 0 |
| AC-097-9-5 | SPRINT S97-17 · AC-TP-17 | Dược Sĩ ở cấp 10 / 20 / 30 / 40 | Đếm điểm | Điểm kiếm được theo lịch **2 / 3 / 3 / 4** (tổng 12); `earned ≤ 12`; 8 điểm đủ mở xong cấp 30; không kẹt điểm ở mốc 10 / 20 / 30 / 40 (còn ≥ 1 nút mở được cho mỗi mốc) | vitest |
| AC-097-9-6 | SPRINT S97-17 | Build **Độc Lan** | Mở lần lượt 5 nút | 8 điểm mở **đúng** 5 nút (Độc Gần, Độc Nảy, Vạc Độc, Độc Chồng, Vạc Rộng), mỗi nút qua đủ cổng cấp và Requires; không nút nào bị Excludes chặn; điểm còn lại = 0 | vitest + e2e |
| AC-097-9-7 | SPRINT S97-17 | Build **Thầy Thuốc** | Mở 5 nút | 8 điểm mở đúng 5 nút (Độc Gần, Độc Nảy, Phước Hồng, Áo Trắng, Bước Thuốc), như trên | vitest + e2e |
| AC-097-9-8 | SPRINT S97-17 | Build **Ống Phun** | Mở 4 nút | 8 điểm mở đúng 4 nút (Ống Dài, Bình Nhanh, Bình Nổ, Độc Gần), như trên | vitest + e2e |
| AC-097-9-9 | PLAN 3.3 · PD-659 | Nút `loi1.f1` Phước Hồng (chiêu phụ hồi nhẹ) | Dùng chiêu phụ | Hồi **theo nhịp** trong 5 s cho bạn trong vùng (không tức thì); tổng hồi mỗi nhịp theo dữ liệu, không hồi đầy máu một lần | vitest sim |
| AC-097-9-10 | AC-TP-2 · L6 | Rẽ `loi1.f0` / `loi1.f1` | Mở 1 nút trong cặp, thử mở nút kia | Bị chặn (Excludes); gỡ nút đã mở thì mở được nút kia; tẩy = gỡ khoá | vitest |
| AC-097-9-11 | AC-TP-18 | Nút nhánh **VŨ KHÍ** `vk1.*` / `vk2.*` / `vk3.*` | Tính chỉ số | Chỉ có hiệu lực khi cầm **đúng** loại (Bình Ném / Vạc Thuốc / Ống Phun Bong Bóng); cầm loại khác thì chỉ số y như chưa mở nút | vitest `characterStats` |
| AC-097-9-12 | AC-TP-18 | Mỗi loại trong 3 vũ khí | Quét cây | Mỗi loại có ≥ **1** nhánh vũ khí (`vk1`, `vk2`, `vk3`); cây có ≥ **1** nhánh HỖ TRỢ chung (`ht1`) có hiệu lực mọi vũ khí | vitest quét |
| AC-097-9-13 | AC-TP-12 · PD-604..609 | 3 build 8 điểm **và** 3 build 12 điểm | Đo Chiến lực | Lệch lớn nhất giữa 3 build **≤ 12 %** ở 8 điểm và 12 điểm; ghi số đo (ngưỡng hiện đo 5,2 % / 5,0 %) | vitest / bench QC |
| AC-097-9-14 | TP | Nút nhỏ có số [tạm] | Quét `characterStats` | Hiệu ứng mỗi nút = tham số đúng cột "Hiệu ứng"; mọi nút kẹp trần chỉ số cây (không đụng số 4 nghề cũ) | vitest |
| AC-097-9-15 | SPRINT S97-17 · bài K-584 | `talents.json` Dược Sĩ | Rà ngang | 0 giả định vũ khí nghề cũ (`sword` / `bow` / `hammer` / `wand`) trong nhánh Dược Sĩ; ghi danh sách chỗ đã rà ở thẻ code | vitest quét + review Ben |
| AC-097-9-16 | SPRINT S97-17 | Bé đã chọn nút rồi đổi vũ khí / ô chiêu | Lưu và mở lại | Cây và ô chiêu giữ nguyên (save giữ); nghề cũ đọc cây của mình như 0.9.6 | vitest storage |
| AC-097-9-17 | SPRINT S97-05 | Icon 13 nút | Quét ma trận | Đủ **13** icon (thay emoji [tạm]); nút ≥ 44 px; bảng đo ma trận icon báo thiếu **0** | script quét |
| AC-097-9-18 | luật cứng 5 | Cây ở 667×375 và 932×430 | Mở | Không cuộn dọc; 13 nút ≥ 44 px; icon trước chữ | e2e |
| AC-097-9-19 | PD-638 | Dược Sĩ trong ván chơi nhóm | Mở Trấn Phái giữa ván | Khoá 🔒 như 4 nghề cũ (hồi quy) | e2e `coop` |

### US-097-10 · Co-op và cờ ẩn khi chơi chung (J)

**Là** bé chơi nhóm, **tôi muốn** thấy bình buff của bạn Dược Sĩ và quái dính độc trên màn mình, **để** chơi cùng nhau mà không rối; **và là** bé không bật `?cls3`, **tôi muốn** màn của mình y như cũ, **để** không ai thấy nghề chưa mở.

Cờ `cls3` trong `hello.f`; snapshot thêm cờ độc `pz` (quái ánh xanh lục) và dữ liệu buff, sau `cls3`; **byte snapshot `pz` ≤ 2 KB** (Ben xác nhận ở S97-02). Host chạy sim (độc / buff tính trên host); máy khác chỉ vẽ theo snapshot (TECH v1.03). Máy thiếu `cls3` **bị chặn rõ ràng** khỏi phòng có Dược Sĩ.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-10-1 | TECH v1.03 · SPRINT S97-18 | Snapshot | Quái đang độc hoặc bé đang buff | Có `pz` cho quái đang độc và hạn buff cho bé đang buff, mỗi phần tử chỉ gửi khi hạn > 0; chỉ gửi khi phòng có `cls3`; byte của `pz` ≤ **2 KB** ở n = 6 bé × quái tối đa trong ván | vitest `src/net` (đo byte) |
| AC-097-10-2 | SPRINT S97-18 | Host Dược Sĩ + 1 khách (Hộ vệ) | Dược Sĩ ném bình buff vào khách | Máy khách thấy **vòng buff** (hồng) và icon buff trên đầu mình; hiệu ứng buff có thật trên host (sát thương / tốc độ / def của khách đổi) | e2e `coop` host + khách |
| AC-097-10-3 | SPRINT S97-18 | Như AC-097-10-2 | Quái trúng độc | **Cả hai** máy thấy quái ánh xanh lục + 💤 (quái thường / tinh anh) và bong bóng nổ; trừ máu đồng bộ theo nhịp host | e2e `coop` |
| AC-097-10-4 | SPRINT S97-18 | Máy **không có** `cls3` | Vào phòng đã có Dược Sĩ | Bị chặn rõ ràng: sảnh hiện 🔒 + lời nhắc cập nhật ≤ 12 từ (không im lặng, không treo) | e2e `lan_party` với 1 máy giả `cls3` tắt |
| AC-097-10-5 | SPRINT S97-18 | Bé nghề Dược Sĩ | Vào phòng có máy **không** `cls3` | Sảnh khoá bé Dược Sĩ (🔒 + lời nhắc); các bé khác chơi bình thường | e2e `lan_party` |
| AC-097-10-6 | PD-659 (c) · luật cứng 1 | Host **tắt** `?cls3`, khách bật `?cls3` | Khách mở màn chọn nghề trong sảnh phòng | Khách **không** thấy / không chọn được Dược Sĩ (tính năng theo **giao** của mọi máy, như `cls2`); không hiện "Sắp có"; 4 thẻ như 0.9.6 | e2e `lan_party` |
| AC-097-10-7 | PD-659 (c) | Host **bật** `?cls3`, khách tắt | Khách vào phòng chưa có Dược Sĩ | Khách vào được; nhưng ghế Dược Sĩ **không** mở cho khách; nếu host chọn Dược Sĩ cho mình thì khách bị chặn theo AC-097-10-4 | e2e `lan_party` |
| AC-097-10-8 | PD-659 (c) · TECH (6) | Host chọn tính năng theo giao của mọi bé | Gửi tin `start` | Máy không có `cls3` **không bao giờ** nhận nghề / vũ khí / `pz` / buff lạ (0 tin `start` chứa `alchemist`, vũ khí Dược Sĩ tới máy cũ) | vitest `src/net`, `src/party` |
| AC-097-10-9 | PD-659 (c) | Hai cờ trộn: máy A `cls2` + `cls3`, máy B chỉ `cls2`, máy C chỉ `cls3` | Mở sảnh chung | Mỗi nghề mới chỉ hiện khi **mọi** máy trong phòng có cờ tương ứng; Sát Thủ cần `cls2` ở cả ba, Dược Sĩ cần `cls3` ở cả ba; không máy nào treo | vitest `src/party` + e2e |
| AC-097-10-10 | G6 · SPRINT S97-18 | Phòng 2 Dược Sĩ | Cả hai ném bình buff | Mỗi bé có buff riêng; trùng loại lấy mạnh nhất không cộng dồn (AC-097-3-5, 4-8); icon buff ≤ 3 trên đầu mỗi bé | vitest n = 2 + e2e |
| AC-097-10-11 | SPRINT S97-18 | Tổ **3** bé có 1 Dược Sĩ | Vào ván | Ván chạy trọn từ Rừng tới Nhật Nguyệt không lỗi; buff / độc hoạt động; 0 lỗi console | e2e `coop` (3 bé) |
| AC-097-10-12 | PD-638 | Dược Sĩ ở ván nhóm | Mở Balo, đổi chiêu, đổi vũ khí, Trấn Phái giữa ván | Khoá 🔒 như 4 nghề cũ; đồ không tự mặc giữa ván | e2e `coop` |
| AC-097-10-13 | SPRINT S97-18 | Mọi chỗ hiện nghề trong sảnh / HUD đội / thẻ thông tin / màn kết quả | Quét với bé Dược Sĩ | Hiện icon nghề 🧪 + màu nghề + tên "Dược Sĩ"; 0 lỗi console; 0 chỗ rơi về nghề mặc định | e2e + quét console |
| AC-097-10-14 | luật cứng 3 · TECH v1.03 | Buff tốc độ × dự đoán máy khách | Chạy nhóm | Xem AC-097-3-9 (không giật) | e2e `coop` |
| AC-097-10-15 | PD-659 (c) · SPRINT S97-16 | Bot đo cân bằng Dược Sĩ | Chạy ván bot **một mình** | Bot ném bình buff **≥ 1 lần** mỗi ván (một mình: rơi dưới chân) và dùng chiêu Độc **≥ 1 lần**; 0 ngoại lệ; bench `BENCH=1` chạy xong; số đo chốt bằng **Chromium**, không chỉ headless (K-609) | vitest bot (≥ 4 test) + bench |
| AC-097-10-16 | PD-659 (c) | Bot ván 2–3 bé có bạn Dược Sĩ | Chạy | Bot **không** treo / ném lỗi khi trúng bình buff; 0 lượt kẹt do buff | vitest bot + bench |
| FC-097-10-17 | luật cứng 6 | Co-op Dược Sĩ | Quét | Không chiêu / hiệu ứng nào gây sát thương hoặc buff xấu lên bé khác; không chat chữ; emote là icon | vitest quét + review PO |

### US-097-11 · HUD và 10 điểm gắn hình thật (K)

**Là** bé chưa biết đọc, **tôi muốn** thấy icon buff trên đầu bạn và dấu độc / 💤 trên quái, **để** hiểu ai đang được buff và quái nào đang chậm; **và là** chủ dự án, **tôi muốn** 0 hình tạm lúc phát hành, **để** không lặp lại nợ hình của Sát Thủ.

HUD là canvas Phaser (kiểm qua vùng / hotspot và ảnh chụp); hook kiểm do Dev FE thêm theo mẫu `buff-hud`, `buff-icon` có sẵn. **Bảng 10 điểm gắn hình** (SPRINT-097 S97-04): mỗi điểm phải có **hình thật** của Dược Sĩ, không emoji [tạm], không hình của nghề khác.

| # | Điểm gắn hình |
|---|---|
| 1 | Sảnh / thẻ nghề |
| 2 | Chân dung HUD |
| 3 | Chân dung đội |
| 4 | Nút J |
| 5 | Popup đòn thường |
| 6 | Nút chiêu |
| 7 | Đạn của từng vũ khí (Bình Ném, Vạc Thuốc, Ống Phun) |
| 8 | Hiệu ứng trúng |
| 9 | Hạt hạ quái (đom đóm) |
| 10 | Màn kết quả |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-11-1 | PD-659 (a) · SPRINT S97-04, S97-25 | Bảng 10 điểm gắn hình, bản phát hành | Quét từng điểm với bé Dược Sĩ ở 667×375 và 932×430 | **10 / 10** điểm hiện hình **thật** của Dược Sĩ (có trong atlas / `Docs/design/` kèm spec); **0** điểm còn emoji / hình [tạm]; ngoại lệ phải ghi `tệp:dòng` và Mia ký | e2e ảnh chụp + script quét + review PO |
| AC-097-11-2 | PD-659 (a) · K-632 | Đạn 3 vũ khí | Bắn từng vũ khí | Mỗi vũ khí có hình đạn **riêng** (bình, bong bóng vạc, chùm bong bóng); không vẽ "arrow" chung, không dùng clip đạn của nghề khác (bài K-628, K-632) | e2e ảnh chụp |
| AC-097-11-3 | K-640 · K-643 | Quái bị chậm / choáng, hạ quái | Xem | Dấu hiệu quái chậm là **💤** (icon thật, không chữ); **không** có glyph `'★'` còn lại ở sao choáng (K-643 đã gộp S97-06): `grep "'★'"` ở `MazeScene.ts` và `render3d/run.ts` = **0** (ngoại lệ ghi `tệp:dòng`) | grep + e2e ảnh chụp |
| AC-097-11-4 | PD-659 (a) | `grep` emoji [tạm] trong sảnh / HUD / popup của Dược Sĩ | Trước phát hành | 0 dòng hình [tạm] còn ở 10 điểm (ngoại lệ ghi `tệp:dòng`) | grep + review PO |
| AC-097-11-5 | PLAN 3.1 · G6 | Bé đang có buff (3 loại) | Xem màn mình và màn bạn | Icon buff trên đầu: 💪 Sức Mạnh, 👟 Chạy Nhanh, 🛡 Giáp + vòng sáng **hồng** / khiên hồng mờ / vệt hồng; **tối đa 3 icon**; 0 số / chữ đếm ngược | e2e ảnh chụp + vitest |
| AC-097-11-6 | PLAN 3.1 · luật cứng 6 | Icon buff, 💤, dấu độc | Giảm chuyển động bật | Tắt nhấp nháy; vòng / hạt ≤ 60 cùng lúc; giữ khung đầu | e2e `prefers-reduced-motion` + vitest |
| AC-097-11-7 | SPRINT S97-01 | Mọi chuỗi HUD, tên chiêu, thẻ nghề, mô tả Dược Sĩ | Quét | **0** lần chữ "giết" (không phân biệt hoa thường) | vitest quét chuỗi |
| AC-097-11-8 | SPRINT S97-16 | Ô chiêu Dược Sĩ (3 ô, K / L / Space cho phím; nút cảm ứng) | Xem ở 667×375 và 932×430 | Icon chiêu đúng; nút ≥ 44 px; không cuộn dọc; vùng an toàn `--sa-*` tôn trọng | e2e |
| AC-097-11-9 | PLAN 3.3 | Hạ quái bằng độc | Xem | Quái "ngất" rồi tan thành **đom đóm**; không máu, không đổi màu da, không chữ | e2e ảnh chụp + review Dom |
| AC-097-11-10 | SPRINT S97-05 | Dấu độc và 💤 trên quái; icon buff trên đầu bạn | Quét ma trận icon | Đủ **2** dấu (độc, 💤) + icon buff (3); thiếu **0**; bảng đo ma trận icon báo 0 thiếu | script quét |
| AC-097-11-11 | SPRINT S97-16 | Màn chơi Dược Sĩ ở 667×375 và 932×430 | Chụp | So mẫu Dom: ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh]; HUD không cuộn dọc | e2e ảnh chụp |
| AC-097-11-12 | SPRINT S97-06 | Hiệu ứng bong bóng nổ "bụp", vòng hồng buff, vệt hồng chạy nhanh, khiên hồng mờ | Giảm chuyển động bật | Mỗi hiệu ứng có khung atlas; giữ khung đầu; không nhấp nháy | e2e |
| FC-097-11-13 | luật cứng 6 | Toàn HUD Dược Sĩ | Quét | Không chat chữ, không dữ liệu cá nhân, không đếm ngược gây áp lực | review PO |

### US-097-12 · Điều kiện chung (cổng cho mọi thẻ 0.9.7 của Dược Sĩ)

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-12-1 | luật cứng 2 · CLAUDE.md | Mọi thẻ code | Sau mỗi bước | `npx vitest run src/sim/golden` đạt **35/35**, bitparity **3/3**; `git diff --stat v0.9.6 -- src/sim/golden` chỉ cho phép **đúng 1 dòng** kiểu dữ liệu ở `scenarios.ts:15` (thêm loại vũ khí Dược Sĩ vào map `WEAPON`, Jarvis duyệt, không phải tạo lại golden), mọi thứ khác = **0**; không tạo lại `src/sim/golden/*` | lệnh máy |
| AC-097-12-2 | luật cứng 4 | Mọi thẻ code | Trước handoff | `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch; `src/sim` 0 `Math.random` / `Date.now` | lệnh máy |
| AC-097-12-3 | luật cứng 1 | Cờ `cls3` và `elements` | Phát hành 0.9.7 | Mặc định tắt trong `WorldOptions`; tắt cả hai = mọi hành vi 4 nghề cũ giống từng bit 0.9.6 (golden 3 ca n = 1) | golden + vitest |
| AC-097-12-4 | SPRINT-097 cổng phát hành | Hồi quy | Trước phát hành | Chỉ chạy phần bị ảnh hưởng (`vitest related`, `mobile_shell`, core, `coop`, `lan_party`); `npm run build` sạch; story 26/26 + contracts 26/26 (S97-21) | lệnh máy |
| AC-097-12-5 | PD-659 (b) · S97-23 | Bench cân bằng Dược Sĩ 5 vùng × 3 seed, **Chromium**, 2 vòng (giữa Pha B, cuối) | Đo | Từng ngưỡng của `NGUONG-DO-NGHE-AN.md` (S97-09) ghi **Đạt / Không đạt**; Dược Sĩ không phá vòng sát thương Pháp sư > Xạ thủ (CLASS-IDENTITY); 0 lượt kẹt; số [TẠM] sửa theo PD ghi lại; nghề ẩn dưới cờ không chặn phát hành (tiền lệ K-634) | bench Tester (Helen) |
| AC-097-12-6 | luật cứng 5 | Mọi màn mới (thẻ nghề, cây, HUD) | 667×375 và 932×430 | Không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động | e2e `x1-matrix` mở rộng |
| AC-097-12-7 | luật cứng 6 | Mọi chuỗi và hiệu ứng mới | Quét | 0 chữ "giết"; 0 chat chữ; 0 PvP; 0 hộp may rủi mới; 0 streak | vitest quét + review PO |
| AC-097-12-8 | PD-659 (a) · SPRINT S97-25 | Phát hành | Trước tag | **0 hình tạm** (AC-097-11-1); Mia không nhận hình tạm ở bản phát hành; Jarvis xem ảnh 10 điểm | review PO |
| AC-097-12-9 | PD-659 (b) · S97-24 | Phát hành | Soát độc lập diff (lần 2) | Báo cáo của Ben ghi riêng **thứ tự buff / đỡ đòn** (AC-097-4-2, 4-3) và 3 đường boss (AC-097-4-4); 0 lỗi Cao chưa xử lý | báo cáo Ben |
| AC-097-12-10 | PD-659 (d) | Mỗi lần đổi số hoặc đổi AC trong file này | Sửa | Mục Lịch sử liệt kê **AC / TC bị kéo theo**; cổng "= 0 dòng" ghi ngoại lệ `tệp:dòng` | review BA + QC |

---

## 5. Câu hỏi mở (BA không tự đặt; mỗi câu có mặc định TẠM, không chặn)

Mặc định dưới đây đã được dùng để viết AC ở mục 4. PO (Mia) ký "Default-in-force" hoặc đổi; đổi thì BA sửa AC theo cột "AC bị kéo theo".

**Cho Mia (PO)**

| # | Câu (nghĩa lời thường) | Mặc định TẠM (đã dùng ở AC) | AC bị kéo theo nếu đổi |
|---|---|---|---|
| Q-PO-1 | Chọn `?cls3` có kéo theo `?cls2` (Sát Thủ) không? | **Độc lập**: chỉ `cls3` thì thấy Dược Sĩ, không thấy Sát Thủ; cả hai thì thấy 5 thẻ (G1) | AC-097-1-2, 1-3, 1-4, 1-6, 10-9 |
| Q-PO-2 | Bình buff có tự nhắm bạn gần nhất không? | **Không**: bình bay theo hướng bé nhắm tới điểm rơi, nổ vùng, ai trong vùng thì nhận (G10); một mình rơi dưới chân | AC-097-3-1, 3-2 |
| Q-PO-3 | Trần lớp độc mỗi quái và trần sát thương độc mỗi quái mỗi giây bao nhiêu? | Trần lớp **5** [TẠM] (đủ cho Dịch Bùng Phát cần ≥ 5 lớp); trần độc mỗi giây: số **dữ liệu** do Kane điền, Ben soát | AC-097-2-5, 2-7, 7-6, 7-10 |
| Q-PO-4 | Độc có làm **boss** chậm / ngủ gật 💤 không? | **Không**: boss chỉ nhận sát thương độc (có trần); tinh anh nhận đủ như quái thường (G5) | AC-097-2-4, 7-3, 7-8 |
| Q-PO-5 | Phước Vô Tận: "bạn càng nhiều càng mạnh (có trần)": trần bao nhiêu, mạnh theo cách nào? | Số trần là **dữ liệu** (Kane, S97-03); n = 1 vẫn có tác dụng; AC chỉ kiểm tổng không vượt trần | AC-097-7-9 |
| Q-PO-6 | Mưa Thuốc Thần buff đội 5 s: buff **loại nào**? | Áp **cả 3 loại** (Sức Mạnh, Chạy Nhanh, Giáp) theo số gốc, theo luật không cộng dồn (G6); Kane có thể đặt số riêng | AC-097-7-11 |
| Q-PO-7 | Thưởng bộ đồ mốc 6 món: Pháp Chế Bong Bóng +8 % sát thương hệ Độc dược (như PD-652 của Bóng Đêm Sao)? Thầy Thuốc Đom Đóm có thưởng hệ không? Áp lên boss không? | Pháp Chế **có** +8 % (`elementDamage` 0,08, chỉ khi `elements` bật); Thầy Thuốc **không** có thưởng hệ (Y dược không gây sát thương), chỉ chỉ số thường; áp **cả boss** cùng đường sát thương | AC-097-8-5, 8-7 |
| Q-PO-8 | Chốt G3 (3 loại vũ khí sim mới), G11 (đòn thường không để lại độc), G13 (`SAVE_VERSION` 5) | Nhận hết mặc định; Ben xác nhận G3, G13 ở S97-02 | AC-097-1-1, 1-8..1-10, 6-1, 6-6 |

**Cho Ben (Tech Lead): kỹ thuật và công sức (S97-02)**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Ben-1 | Mã `ClassId` (`alchemist`), mã 3 loại vũ khí sim mới, tên cờ `cls3`, `SAVE_VERSION` 4→5 (G13) | AC viết theo hành vi, không phụ thuộc tên; Ben điền, BA đổi tên ở AC khi chốt |
| Q-Ben-2 | `Hero.buff` có **một** `until` chung (TECH v1.03) hay **mỗi loại buff một hạn** (G6, AC-097-3-6)? | AC theo hành vi quan sát được (mỗi loại hạn riêng); Ben chọn cách dựng và ước lại |
| Q-Ben-3 | Bảng "mọi đường `takeHit` / dmg buff phải đi qua" (AC-097-4-5): danh sách đầy đủ | Ben lập ở S97-02; BA thêm AC theo từng dòng nếu có dòng ngoài 9 ca của AC-097-4-4 |
| Q-Ben-4 | Nút DÒNG (`loi1.1`, `loi1.2`, `loi2.1`) có hiệu lực **không cần động cơ Lối** không (PD-658)? `jumps` +1 áp chiêu nào (mặc định: Độc Truyền Nhiễm) | Có hiệu lực qua tham số chiêu; nếu không được thì Ben báo PO, không tự thêm động cơ |
| Q-Ben-5 | Buff Giáp +25 % phòng thủ: dựng bằng `def` ×1,25 hay `teamShieldPct` (G9)? | Kết quả quan sát phải khớp AC-097-3-4 và 4-2 (không biến đòn thành đỡ đòn); cách dựng do Ben |
| Q-Ben-6 | Cơ chế "chiêu phụ" của nút rẽ `loi1.f0` / `loi1.f1` (vùng độc nhẹ / vùng hồi nhẹ 5 s): kích bằng gì | Theo cơ chế chiêu phụ nút rẽ 0.9.6 (Sát Thủ `he1.f0`); Ben xác nhận |
| Q-Ben-7 | Phần nền `cls2` có dùng lại cho `cls3` được không (`classKit`, `elements`, snapshot, khoá Balo co-op) | Dùng lại tối đa (SPRINT S97-02); không đụng golden |

**Cho Kane (BA, S97-03) / Dom / Heather**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Kane-1 | 30 ô `weaponSkills`: mana / hồi chiêu mốc gốc theo PLAN 0B.2; sát thương độc nhẹ, hệ số chậm, bán kính bình buff, tầm ném, trần lớp, trần độc, hình dạng vùng nhận của dạng b / c (chiêu Y dược) | Kane điền theo mẫu `SAT-THU-SKILL-NUMBERS.md`; số nằm trong biên 4 nghề cũ cùng cấp; số [TẠM] gắn nhãn; Ben soát |
| Q-Dom-1 | Màu nghề `--class-color` của Dược Sĩ (hồng đào + lime, PLAN 3.4); kích thước icon buff trên đầu ở 667×375; viền vòng hồng | Dom chốt ở spec S97-04; chữ tên nghề tương phản ≥ 4,5 : 1 (PD-649) |
| Q-Dom-2 | Bộ 26 mẫu (2 bộ × 13) có quá lớn không (PD-657 ghi rủi ro) | Dom báo cỡ ở S97-04; nếu quá lớn, PO đề xuất lại (không tự cắt) |

## Tư duy phía sau

Nguồn: SPRINT-097 (phạm vi S97-01, 3 bài học 0.9.6), PD-656..660 (cờ `cls3`, 3 vũ khí, 13 mẫu / bộ, không Lối riêng, 3 cổng), PLAN 0B.1 / 0B.2 / 3.1 / 3.2 / 3.3 / 3.4 (số chiêu, vũ khí, hệ, bộ đồ, luật trẻ em), TRAN-PHAI v1.07 (cây 13 nút, build mẫu), TECH v1.03 (độc bám quái, `Hero.buff`, bẫy dự đoán bước đi), K623-REVIEW3 (R3-H1 / M1 / M2). Lựa chọn: giữ đúng khuôn US-096 (cụm A..L, bảng 6 cột, giả định G, câu mở); tách US-097-4 riêng cho buff đường thật để Dev và Ben soát có chỗ bám, và để QC (Tiara) có ma trận AC ↔ TC rõ cho 3 lỗi H1; mỗi chiêu có AC riêng với số mana / hồi chiêu / thời gian lấy nguyên từ PLAN 0B.2, số còn lại để ở "dữ liệu" (Kane). Vì sao: bài 0.9.6 cho thấy lỗi nằm ở hình tạm, đo muộn và buff đi sai đường, không nằm ở số. Giả định chính: G3 (loại vũ khí mới), G5 (độc không làm boss chậm), G9 (buff Giáp qua `def`), G13 (`SAVE_VERSION` 5); độ tin cậy 55 đến 85 % như ghi ở mục 2. Nguồn lệch đã chọn theo PD-657: 3 vũ khí ở 0B.1 (bản 2 vũ khí ở 3.1 / 3.4 bỏ), tên loại vũ khí theo 0B.1 (tên ở 3.4 chỉ là mẫu hình), cây 13 nút của TRAN-PHAI v1.07. Phần chưa làm: số cân bằng, atlas, TC, Giáp Cỗ Máy / T4. Độ tin cậy chung: cao về cấu trúc và cổng (bám sát mẫu đã được duyệt ở 0.9.6), trung bình về hành vi chưa có trong nguồn (G4, G5, G8, G10), vì vậy các chỗ đó có câu Q-PO / Q-Ben kèm mặc định.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: 12 US (nghề + cờ `?cls3`, độc bám quái, bình buff, buff đường thật, hệ Độc dược / Y dược, 3 vũ khí, 10 chiêu, 2 bộ đồ, cây 13 nút, co-op + cờ ẩn, HUD + bảng 10 điểm gắn hình, điều kiện chung), AC Gherkin dạng bảng (Cho / Khi / Thì), 15 giả định G1–G15, câu mở Q-PO 8 / Q-Ben 7 / Q-Kane 1 / Q-Dom 2 kèm mặc định TẠM; thẻ K-251231-648 (S97-01) | (BA) Celine |
