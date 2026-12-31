Phiên bản: v1.18 · 2027-01-01

# 0.9.7 · Nghề Dược Sĩ (hệ Độc dược + Y dược) · User Story + AC Dev-Ready

Thẻ K-251231-648 (S97-01) · (BA) Celine (BA-1) · Sprint 0.9.7 (PD-636: 0.9.6 Sát Thủ → **0.9.7 Dược Sĩ** → 0.9.8 Gọi Thú → 1.0.0). Trạng thái: chờ Ben (Tech Lead) soát và Mia (PO) nghiệm thu; đã có TC (`Docs/qa/TC-097-DUOC-SI.md`, Tiara, nhánh `docs/tc-093`), số chiêu (`DUOC-SI-SKILL-NUMBERS.md` v1.02, Kane) và kế hoạch kỹ thuật (`TECH-DUOC-SI-097.md` v1.03, Ben). **v1.01 (K-251231-662) sửa theo review của Kane + PD-666..673 + TECH §11 + 6 điểm mơ hồ của Tiara + luật K-393 của Jarvis; bảng xử lý từng phát hiện ở mục 6.**

**Chiêu nhập môn cấp 3 (PD-777, bổ sung sau tệp này):** nghề này có thêm 1 chiêu nhập môn ô K ở cấp 3–9, ngoài 10 chiêu mốc; AC ở `SPRINT-098.md` AC-NM-1..6.
Nguồn (đọc 31/12/2026, nhánh `origin/docs/us-093` @ 97f8bc9a):
- `Docs/product/SPRINT-097.md` v1.00 (Mia, 31/12): mục 3 (bài học 0.9.6) và thẻ S97-01 ở mục 4.
- `Docs/product/PO-DECISIONS.md` v1.77: PD-656 (phạm vi, cờ `cls3`), PD-657 (nội dung Dược Sĩ), PD-658 (không Lối riêng), PD-659 (bài học 0.9.6 thành cổng; nhãn (a) hình, (b) cân bằng, (c) bot, (d) đường thật, (e) đổi số), PD-660, **PD-661 (ngưỡng đo nghề ẩn)**, **PD-666..673 (cộng dồn buff, trần lớp 6, bình a ném 1 bạn, số Mưa / Phước, 5 câu Q-PO, O1..O3, câu chuyển Ben, nhãn PD-659)**; PD-640/641/643/647/649/652 (tiền lệ Sát Thủ).
- `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.06 (tệp PLAN): Mục 0B.1 (3 vũ khí), 0B.2 (bảng 10 chiêu), 3.1 / 3.2 / 3.3 "Dược Sĩ chi tiết" (vai, vòng hệ, luật trẻ em), 3.4 (2 bộ đồ), cây NGHỀ "Thuốc Đội".
- `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.07: cây Dược Sĩ 13 nút (mục 7), build mẫu (mục 8), AC-TP-2/12/17/18/19.
- `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.04 (đoạn v1.03 · NEW-CLASS-02: độc bám quái, `Hero.buff`, dự đoán bước đi) và `Docs/tech/TECH-SAT-THU-096.md` (phần chung `cls2`, `SAVE_VERSION`, snapshot, vũ khí mới).
- `Docs/tech/K623-REVIEW3-096.md` (R3-H1 đỡ đòn, R3-M1 buff không áp lên boss ở 3 đường kỹ năng, R3-M2 pet nhận `dmgMul` của chủ).
- **Mới ở v1.04:** `Docs/design/TECH-DUOC-SI-097.md` v1.04 mục 11.5 (Ben, K-251231-684 @44d7bfed): B2a..B2f (vùng độc đếm nhịp riêng từ lúc đặt, không lớp lúc đặt); `Docs/product/DUOC-SI-SKILL-NUMBERS.md` v1.03 (Kane, K-251231-689 @41d60575): nhịp Vạc 950 / 1150 ms, tổng 8,9 / 7,4 / 7,4; quyết định Jarvis 31/12 (B2, D1, N1, N2); bảng xử lý ở mục 6.8.
- **Mới ở v1.13:** `569660a1` (`origin/feat/duoc-si-097`, Will, K-251231-744 U1) và test `src/sim/alchemistPoisonZone.test.ts`: Vạc Độc đủ 12 nhịp, 2,3 × ATK ở mọi pha; phát hiện U1 của `Docs/design/REVIEW-DUOC-SI-C12.md` (161f0881).
- **Mới ở v1.03:** `Docs/design/TECH-DUOC-SI-097.md` v1.03 mục 11.4 (Ben, K-673 @393bbf4f): B11, B12a, B12b, B12c; `Docs/qa/REVIEW-TC-097-V102.md` v1.00 (Helen, K-680 @cd76ae70, nhánh `docs/tc-093`): A1, A1b (điều kiện chạy sau commit C11), A2, A3, B1, B2; bảng xử lý ở mục 6.7.
- **Mới ở v1.02:** `Docs/product/DUOC-SI-SKILL-NUMBERS.md` v1.02 (Kane, K-251231-668 @1b99dceb): δ tầm 0,05, mục 3.1 hai chiêu phụ, `spreadDeg`, Vạc 40 theo tổng lớp, số một lần dùng; bảng xử lý ở mục 6.6. TECH v1.03 (Ben, K-673) lúc đó chưa có: B11, B12 ghi [TẠM]; **đã áp ở v1.03**.
- **Mới ở v1.01:** `Docs/product/REVIEW-US-097-DUOC-SI.md` v1.00 (Kane, 34 phát hiện); `Docs/product/DUOC-SI-SKILL-NUMBERS.md` v1.01 (Kane, 30 ô số, luật độc / buff / trần); `Docs/design/TECH-DUOC-SI-097.md` v1.02 mục 11 (Ben, trả lời 17 câu Q-Ben + B1..B10); `Docs/qa/TC-097-DUOC-SI.md` mục 4.3 (Tiara, nhánh `docs/tc-093`, 6 AC mơ hồ); quyết định của Jarvis 31/12 về buff Dược Sĩ và vật bổ trợ K-393.
- Mẫu format: `Docs/product/US-096-SAT-THU.md` v1.12.

**Chỉ tài liệu, chưa chạy test, chưa sửa mã.** Mọi số lấy từ nguồn trên; **số chiêu, độc, buff, trần lấy từ `DUOC-SI-SKILL-NUMBERS.md` v1.02 (mọi số [TẠM] đến khi Helen đo S97-23)**: AC ghi số thật và dạng a / b / c, hoặc trỏ đúng hàng của bảng số mục 3 / 7 (kiểm máy: so dữ liệu với bảng). Số của nút cây `loi1.f0` / `loi1.f1` đã có ở bảng số v1.02 mục 3.1 (Q-Kane-2 đã đóng, AC-097-9-9, 9-22). Không có tính năng ngoài PLAN, TRAN-PHAI, TECH (mục 0 liệt kê phần cắt).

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
1. Luật mới nằm sau cờ: `cls3` (nghề Dược Sĩ, 3 vũ khí, bộ đồ, cây, mạng; bật bằng `?cls3` trên đường dẫn, cùng kiểu `?cls2` / `?coop`; mặc định **tắt** ở `WorldOptions` và ở máy cũ) và `elements` (hệ số Độc dược / Y dược, mặc định **tắt**). Cờ tắt = 4 nghề cũ (Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ) y như 0.9.6. Tên cờ `cls3` do Ben chốt (PD-656, TECH §11 Q-Ben-1).
2. **Golden 0 khác biệt:** `npx vitest run src/sim/golden` đạt 35/35, bitparity 3/3, `git diff --stat v0.9.6 -- src/sim/golden` = 0 dòng, ngoại lệ **tối đa 1 dòng** kiểu dữ liệu tương tự `scenarios.ts:15` (thêm loại vũ khí Dược Sĩ vào map `WEAPON`, ghi `tệp:dòng`, Jarvis duyệt); không tạo lại `src/sim/golden/*`. Nhánh độc / buff chỉ chạy khi `poisonUntil > time` / `buff.until > time` (golden luôn 0); không nhân thêm ×1 trên đường cũ (dùng `if`).
3. `src/sim`: 0 lần `Math.random` / `Date.now`; độc và buff không rút `rng`.
4. `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch.
5. Giao diện mới: không cuộn dọc ở **667×375** và **932×430** (kể cả vùng an toàn dưới 21 px); nút ≥ **44 px**; icon trước chữ, chữ ngắn; `--sa-*`; giảm chuyển động.
6. **Luật trẻ em:** không PvP (không chiêu nào gây sát thương hay buff xấu lên bé khác), không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không streak; không chữ "giết" ở HUD / thẻ nghề / tên chiêu; hạ quái = quái "ngất" tan thành **đom đóm** (không máu, không đổi màu da, không mặt đau); độc dược **vui, không đáng sợ**; phong cách anh hùng ngầu / bong bóng vui, không máu me.
7. Tên nhân vật Bơ / Sữa / Kem giữ nguyên; nghề mới `alchemist` (Ben chốt, Q-Ben-1), hiển thị "Dược Sĩ" (phụ đề "Thầy Thuốc Bong Bóng", icon 🧪).
8. **Bài học 0.9.6 (PD-659, nhãn chuẩn theo PD-673) áp cho mọi US:** **(a) hình**: 0 hình tạm lúc phát hành (S97-25): AC-097-11-1..3; **(b) cân bằng**: ngưỡng định trước, đo 2 vòng, Chromium (S97-23, PD-661): AC-097-12-5; **(c) bot** biết ném bình / uống buff: AC-097-10-15, 10-16; **(d) buff / khoá qua đường thật** `characterGear → applyGear → applyKit` + rà **mọi** `takeHit` / boss (S97-13, S97-24): US-097-4; **(e) đổi số** thì liệt kê AC / TC bị kéo theo (mục Lịch sử, AC-097-12-10). "3 cổng" của SPRINT-097 §4 = (a) hình + (b) đo 2 vòng + (d) đường thật. **Cờ ẩn hoạt động cả khi chơi chung** là yêu cầu riêng (gốc PD-656 + PD-640), **không** thuộc (a)..(e): US-097-10.

## 1. Từ điển (dùng đúng chữ này trong code, AC, TC)

| Từ | Nghĩa |
|---|---|
| Dược Sĩ | nghề `alchemist`, hệ Độc dược + Y dược; vai: gây độc theo thời gian + buff cho đội (PLAN 3.1) |
| `cls3` | cờ bật nghề Dược Sĩ, bật bằng `?cls3` trên đường dẫn giống `?cls2` / `?coop` (app + `hello.f` mạng); TẠM |
| Độc | trạng thái bám **quái**: `Enemy.poisonUntil` / `poisonDmg` / `poisonNextAt`, trừ máu theo nhịp **500 ms** (TECH v1.03), chỉ chạy khi `poisonUntil > time` |
| Lớp độc | số lần độc đang chồng trên một quái; **trần 6** (PD-667) |
| Chậm + 💤 | quái đang trong bong bóng: tốc độ nhân `slowMul` **0,45** và hiện icon 💤; **không** choáng (đứng im là choáng, không phải 💤) |
| Bình buff | chiêu Y dược buff bạn (PD-668): dạng a ném tới **1 bạn gần nhất**; b vùng quanh mình; c chùm; bình bay chỉ là hình, người nhận chốt lúc thả chiêu |
| Buff | trạng thái có hạn theo **nguồn** (ghế × chiêu): Sức Mạnh (+20 % sát thương gây ra), Chạy Nhanh (+25 % tốc độ di chuyển), Giáp (+25 % `def`); số trên là dạng a, dạng b / c theo AC-097-7-4, 7-7; mỗi loại cộng dồn mọi nguồn Dược Sĩ **kẹp +30 %**, gặp vật bổ trợ K-393 cùng loại thì lấy lớn nhất |
| Một mình | `n = 1` bé trong ván; bình dạng a, b buff lên chính Dược Sĩ (PLAN 3.1, PD-668); dạng c không có tác dụng (AC-097-3-14) |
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
| G1 | Thẻ Dược Sĩ **ẩn** khi `?cls3` tắt (màn đăng ký như 0.9.6, không hiện "Sắp có"); `cls2` và `cls3` độc lập nhau (chỉ `cls3`: 3 thẻ cũ + Dược Sĩ, **không** có Sát Thủ; cả hai: 5 thẻ). **Đã nhận ở PD-670 (Q-PO-1)** | PD-656, PD-640, PD-670 | 90 % |
| G2 | Dữ liệu `alchemist` (lớp, vũ khí, bộ đồ, cây) **luôn được nạp**; cờ `cls3` chỉ ẩn thẻ nghề, ghế, rơi đồ, hiển thị | tiền lệ K-251231-563 (US-096 FC-096-1-13); `Record<ClassId, …>` buộc có khoá | 80 % |
| G3 | **3 vũ khí là 3 loại sim mới** `flask` / `cauldron` / `bubbler` (Ben chốt, TECH §11 Q-Ben-1; tiền lệ 0.9.6 `dagger` / `shuriken` / `claw`), không dùng lại `wand`; bản 2 vũ khí ở PLAN 3.1 / 3.4 bỏ (PD-657). **Đã chốt PD-657, PD-670** | PD-657, PD-647, PD-670 | 90 % |
| G4 | **💤 = icon hiển thị khi quái đang chậm**, không phải choáng: quái vẫn đi, chỉ chậm; hết 2 s thì tắt | PLAN 0B.2 "chậm 2 s + 💤" | 65 % |
| G5 | Độc lên **boss**: có sát thương độc theo trần, **không** chậm / 💤 (boss không bị khoá); tinh anh nhận đủ như quái thường | PLAN không ghi; tránh khoá boss; Q-PO-4 | 55 % |
| G6 | 3 buff là 3 **loại độc lập**; mỗi loại **cộng dồn từ mọi nguồn Dược Sĩ trong tổ, kẹp +30 %, không nhân**; cùng nguồn (ghế × chiêu) không chồng, chỉ làm mới hạn; **gặp vật bổ trợ K-393 cùng loại thì lấy lớn nhất, không nhân** (Jarvis 31/12, TECH §11 Mia-1); tối đa **3 icon buff** trên đầu (PLAN rủi ro cho bé). (v1.00 viết "mạnh nhất, không cộng dồn": **bỏ**, PD-666) | PD-666, TECH §11 Q-Ben-2, PLAN 3.1, K-592 / K-594 | 80 % |
| G7 | 0.9.7 **không** gán hệ cho quái (như PD-641); vòng Độc dược kiểm bằng dữ liệu thử + test, chưa thấy trong ván | PD-641, PD-657 | 70 % |
| G8 | Sát thương độc mỗi nhịp = `poisonDmg` **chốt lúc áp độc** (đã gồm buff Sức Mạnh nếu bé đang có); không tính lại mỗi nhịp theo buff về sau | giữ đơn giản, tránh đường tính thứ hai | 60 % |
| G9 | Buff Giáp = `def` hiệu lực × (1 + g) đưa vào `mitigate(atk, def × (1 + g))`, **sau** cờ đỡ đòn, **trước** `mul` (khiên, Kit); **không** `teamShieldPct`, **không** hệ số < 1 lên sát thương nhận (tránh R3-H1). **Ben chốt (PD-672)** | TECH §11 Q-Ben-5; K623 R3-H1 | 85 % |
| G10 | Bình buff (PD-668, theo PLAN 0B.2 "ném cho bạn"): dạng a ném tới **1 bạn gần nhất** trong tầm (không pet, không bạn ngã, thấy được), hết bạn thì rơi lên chính mình; dạng b vùng quanh mình; dạng c chùm, bạn trúng chùm nhận; người nhận chốt lúc thả chiêu, bình bay chỉ là hình. **Không** có "vùng nổ tại điểm rơi, mọi bé trong vùng nhận" (bỏ, ngoài nguồn) | PD-668, TECH §11 B5 | 75 % |
| G11 | Đòn thường của Dược Sĩ **không** để lại độc (đó là bước T0 của Lối Độc Lan, đã loại ở PD-658); độc chỉ đến từ chiêu Độc. **Đã nhận ở PD-670** | PLAN 0.3 vs PD-658, PD-670 | 85 % |
| G12 | 10 chiêu có mana, hồi chiêu, tầm, sát thương, số buff, độc theo **`DUOC-SI-SKILL-NUMBERS.md` v1.02 (Kane)**, mọi số [TẠM] đến khi Helen đo (S97-23); số nằm trong biên 4 nghề cũ | SPRINT-097 S97-03, PD-669, PD-673 | 90 % |
| G13 | `SAVE_VERSION` tăng **4 → 5** (toàn cục, như 3 → 4 của 0.9.6), vì `ClassId` thêm `alchemist`. **Đã nhận ở PD-670; Ben xác nhận (Q-Ben-1)** | tiền lệ AC-096-1-7..9; PD-670 | 90 % |
| G14 | Chỉ số gốc Dược Sĩ (hp, mana, atk, def, tăng trưởng) do Ben / Kane điền; AC chỉ kiểm đủ trường và bảng cân bằng S97-23 | nguồn không có số | 70 % |
| G15 | Cổng "Thử Luyện" của cây (`TL-alchemist-10/20/30`) giữ như cơ chế 0.9.6 của Sát Thủ; US này không viết nhiệm vụ Thử Luyện mới | SPRINT-097 không có thẻ Thử Luyện | 55 % |
| G16 | **Nhịp độc đầu tiên tại T0 + 500 ms** (T0 = tick áp độc; tại T0 không trừ máu); thêm lớp giữa hai nhịp không dời nhịp (BA làm rõ điểm mơ hồ Tiara 4.3 #1; Ben xác nhận ở S97-13) | TECH §3, TC 4.3 #1 | 70 % |
| G17 | Khoảng cách trong vùng buff đo **tâm–tâm** (tâm bé tới tâm vùng hoặc tâm Dược Sĩ), bằng bán kính thì nhận (BA làm rõ điểm mơ hồ Tiara 4.3 #2; Ben xác nhận ở S97-13) | TECH §11 B5, TC 4.3 #2 | 70 % |
| G18 | Độc Truyền Nhiễm **nảy ngay lúc đạn trúng** (đạn nảy `bounce_shot`), không theo nhịp độc, không khi quái chết (Ben B3; điểm mơ hồ Tiara 4.3 #4) | TECH §11 B3 | 80 % |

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
| AC-097-1-1 | TECH §2.3 · TECH-DUOC-SI-097 §11 Q-Ben-1 · SPRINT S97-12 | Mã nguồn | `ClassId` thêm giá trị `alchemist` | `npx tsc --noEmit` 0 lỗi (mọi `Record<ClassId, …>` có khoá `alchemist`: `itemization.json` `classStats` + `defaultVariant`, `recipes.json` mọi `byClass`, nếu thiếu thì nạp content lỗi); `classes.json` có `weapons` đúng 3 loại vũ khí Dược Sĩ **`flask`** (Bình Ném), **`cauldron`** (Vạc Thuốc), **`bubbler`** (Ống Phun Bong Bóng) (Ben chốt Q-Ben-1); `classKit.json` có lớp `alchemist` | tsc + vitest content |
| AC-097-1-2 | PD-656 · G1 | **Không có** `?cls3` (mặc định) | Mở màn đăng ký | Số `.class-card` **bằng** số của 0.9.6 (3 nếu cũng không `?cls2`; 4 nếu có `?cls2`); **không** thẻ Dược Sĩ, không thẻ "Sắp có"; ảnh màn y như 0.9.6 | e2e `e1_1_vao_game` + ảnh chụp |
| AC-097-1-3 | PLAN 3.1 · PD-656 | Có `?cls3` (không `?cls2`) | Mở màn đăng ký | Có **4** `.class-card`; thẻ Dược Sĩ: tên "Dược Sĩ", phụ đề "Thầy Thuốc Bong Bóng", icon 🧪 đứng **trước** chữ trong DOM, `--class-color` theo Dom (Q-Dom-1; tương phản chữ tên nghề ≥ **4,5 : 1**, PD-649), không `disabled`, không nhãn "Sắp có"; **không** có thẻ Sát Thủ | e2e |
| AC-097-1-4 | G1 | Có cả `?cls2` và `?cls3` | Mở màn đăng ký | Có **5** `.class-card` (3 cũ + Sát Thủ + Dược Sĩ); 0 thẻ trùng | e2e |
| AC-097-1-5 | mã `screens.tsx` | Bé bấm thẻ Dược Sĩ | Chọn | `classId = alchemist`; giới tính giữ giá trị đang chọn (nghề này không có preset tên / giới); nút Chơi bật theo luật tên có sẵn | e2e |
| AC-097-1-6 | luật cứng 5 | `cls3` bật, thẻ nghề ở 667×375 (kể cả vùng an toàn dưới 21 px) và 932×430, với 4 thẻ **và** với 5 thẻ (cả hai cờ) | Mở màn đăng ký | Không cuộn dọc (`scrollHeight <= clientHeight`); mỗi thẻ ≥ 44 × 44 px | e2e |
| AC-097-1-7 | luật cứng 6 · A9 | Chuỗi hiển thị của thẻ nghề (tên, phụ đề, `aria-label`, mô tả ngắn) | Quét | Mô tả ngắn ≤ 12 từ. Quét chữ "giết": chỉ đo ở **AC-097-12-7** (một nơi quét toàn bộ chuỗi, không lặp ở đây) | vitest quét chuỗi |
| AC-097-1-8 | G13 · PD-670 · TECH-SAT-THU-096 §0 | Khoá lưu toàn cục `SAVE_VERSION` (`src/domain/records.ts`) | Ghi bất kỳ bản lưu nào bằng 0.9.7 (có hoặc không có nhân vật Dược Sĩ) | `SAVE_VERSION = 5` (từ 4; G13 đã nhận ở PD-670); mọi bundle ghi ra mang `saveVersion = 5`, **không** theo từng nghề | vitest storage |
| AC-097-1-9 | G13 · PD-670, PD-671 (O2) | Bản lưu `saveVersion 4` (0.9.6, có hoặc không có Sát Thủ) | Mở bằng 0.9.7 | Migrate 4→5 (rỗng) trong `src/storage/saveBundle.ts`; mọi nhân vật mở đúng; so JSON trước / sau: 0 khoá mất, 0 giá trị đổi. (Chuỗi migrate cũ hơn 3, 2 là hồi quy có sẵn, **không** viết AC riêng, PD-671) | vitest migrate |
| AC-097-1-10 | G13 · fail-loud | Trình đọc 0.9.6 (tối đa `saveVersion 4`) gặp bản lưu `saveVersion 5` do 0.9.7 xuất | Đọc | Trả lỗi rõ ràng "hãy cập nhật game" cho cả bản lưu; không nhập nửa chừng; 0 dữ liệu bị ghi đè | vitest |
| AC-097-1-11 | G14 · SPRINT S97-12 | `classKit.json` lớp `alchemist` | Parse bằng zod | Đủ trường như 4 nghề cũ (`baseStats` hp/mana/atk/def, `growth`, `baseSpeed`, `manaRegen`, `hpRegenPct`, `cdr`, `crit`, `basicMul`), 2 dòng `lines`: Độc dược và Y dược; 0 giá trị `NaN` / âm; `git diff v0.9.6 --` dữ liệu 4 nghề cũ = 0 dòng | vitest content + git diff |
| AC-097-1-12 | SPRINT S97-04 · A5 | Atlas / hình Dược Sĩ cho **mỗi giới mà Dom chốt có** (Q-Dom-3) | Quét bảng clip | Mỗi giới có đủ trạng thái **đứng, chạy, đánh, ném bình, ngã, buff** (6) × 3 vũ khí = **18** hình; tổng = 18 × số giới Dom chốt ở S97-04 (36 nếu 2 giới, 18 nếu 1 giới; AC-097-1-5 nói nghề này không có preset tên / giới); thiếu **0** | script quét |
| AC-097-1-13 | SPRINT S97-04 | Hình nghề ở 667×375 và 932×430 | Chụp | Nhìn rõ, không cắt viền; so mẫu Dom ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh] | e2e ảnh chụp |
| FC-097-1-14 | G2 · luật cứng 1 | `cls3` tắt hoặc máy cũ | Quét dữ liệu nạp | Dữ liệu `alchemist` (lớp, vũ khí, bộ đồ, cây) **luôn được nạp** vào `app.content`; cờ `cls3` chỉ ẩn thẻ nghề, ghế Dược Sĩ, rơi đồ và hiển thị; nhân vật Dược Sĩ đã tạo thì **không** bị giấu (PD-697) | vitest |

### US-097-2 · Độc bám quái (B)

**Là** bé Dược Sĩ, **tôi muốn** quái dính bong bóng thì chậm và ngủ gật 💤, rồi bong bóng nổ "bụp" làm quái yếu dần, **để** đánh quái mà không đau, không máu.

Độc là trạng thái **trên quái** (`Enemy.poisonUntil / poisonDmg / poisonNextAt`), đi theo quái khi nó chạy khỏi vùng. Trừ máu theo nhịp **500 ms** trong bước quái, chỉ chạy khi `poisonUntil > time` (TECH v1.03). Số: nhịp 500 ms, 0,1 hệ số mỗi lớp mỗi nhịp, `slowMul` 0,45, trần 6 lớp, trần sát thương độc mỗi quái mỗi giây 1,2 × ATK (bảng số mục 7, PD-667; G12).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-2-1 | TECH v1.03 · SPRINT S97-13 · G16 · Tiara 4.3 #1 | Quái dính độc (`poisonUntil > time`), độc áp ở tick **T0** | Mỗi **500 ms** (`poisonNextAt`) | **Nhịp đầu tại T0 + 500 ms** (tại T0 **không** trừ máu); nhịp thứ k tại T0 + 500 × k; mỗi nhịp quái mất `poisonDmg` = làm tròn(số lớp × **0,1** × ATK hiệu lực, chốt lúc bám, TECH §11 B9); `poisonNextAt` tiến đúng 500 ms. Ca đo: 1 lớp, độc 5 s → trừ máu ở T0+500 … T0+5000 (10 nhịp), 0 nhịp ở T0, 0 nhịp sau T0+5000 | vitest sim |
| AC-097-2-2 | TECH v1.03 | Quái đang độc, **chạy ra khỏi** vùng bong bóng | Hết thời gian vùng nhưng `poisonUntil > time` | Vẫn mất máu theo nhịp tới `poisonUntil` (độc bám quái, không phải vùng); hết `poisonUntil` thì dừng đúng tick đó | vitest sim |
| AC-097-2-3 | PLAN 0B.2 · G4 · bảng số mục 3, 7 | Quái thường / tinh anh dính Bong Bóng Ngủ Gật (dạng a, c: bị đạn trúng; dạng b: đứng trong vùng) | Đang chậm | Tốc độ quái × **`slowMul` 0,45** (đúng 0,45, bảng số mục 7); icon 💤 **đi theo trạng thái chậm** (chậm thì hiện, hết chậm thì tắt cùng tick); quái **không** bị choáng (vẫn di chuyển; cần trường chậm trên quái `slowUntil` / `slowMul`, Ben B1). **Dạng a, c:** chậm đủ **2000 ms** tính từ lúc trúng, ra khỏi chỗ trúng vẫn chậm; hết 2000 ms thì tốc độ về 1,0. **Dạng b là VÙNG** kéo dài **2000 ms**: chỉ chậm khi quái còn trong vùng; ra khỏi vùng (hoặc vùng tắt) thì tốc độ về 1,0 ngay. Vạc Bong Bóng Lớn (AC-097-7-8) cũng dùng `slowMul` 0,45 trong vùng 6000 ms | vitest sim + e2e ảnh chụp |
| AC-097-2-4 | G5 | **Boss** (`kind: boss`) trúng độc | Quá trình độc | Boss nhận **sát thương độc** (có trần, AC-097-2-7); boss **không** bị chậm, **không** hiện 💤 | vitest sim |
| AC-097-2-5 | PLAN 0B.2 · SPRINT S97-13 · PD-667 | Quái chịu độc từ **nhiều** chiêu / nhiều bé Dược Sĩ | Áp độc thêm | Chồng **lớp** (Độc Tích Lớp, AC-097-7-6); số lớp **tối đa 6** (PD-667; Vạc Bong Bóng Lớn dạng a lên tới 6, dạng b, c tới 5; ngưỡng nổ Dịch Bùng Phát ≥ 5 chừa 1 lớp); quá trần thì làm mới `poisonUntil`, **không** thêm lớp. **Ngoại lệ:** lớp do **vùng** thêm (Vạc Bong Bóng Lớn, Vạc Độc) khi quái đã ở trần của vùng thì **không** làm mới (AC-097-7-8, 9-22). Ca đo: áp 7 lần liên tiếp → `poisonStacks` = 6 | vitest sim |
| AC-097-2-6 | G8 · TECH §11 B9 | Áp độc lúc bé có buff Sức Mạnh | Nhịp độc sau đó | `poisonDmg` = giá trị chốt lúc áp (đã gồm buff Sức Mạnh +20 % nếu đang có, hệ số hệ Độc dược khi `elements` bật; **không** đòn hiểm, không rút `rng`); buff hết sau đó **không** đổi `poisonDmg` đang chạy | vitest sim |
| AC-097-2-7 | TECH v1.03 (rủi ro 6 bé) · PD-667 · bảng số mục 7 | `n = 1, 2, 3` bé Dược Sĩ cùng đánh độc 1 quái | Đo 1 s | Tổng sát thương độc lên 1 quái trong 1 s **≤ 1,2 × ATK hiệu lực** (6 lớp × 0,1 ÷ 0,5 s = hệ số 1,2 / s, trước giảm `defense`); n tăng không làm vượt (một mốc `poisonUntil` + một `poisonStacks` chung, nhiều bé cùng quái giữ `poisonDmg` lớn nhất, B2 / B9) | vitest bảng n = 1/2/3 |
| AC-097-2-8 | bỏ (v1.01) | — | — | **Bỏ ở v1.01** (trùng AC-097-11-9: đom đóm kiểm ở 11-9, A8). Giữ số để TC của Tiara truy vết. | — |
| AC-097-2-9 | luật cứng 2 · A10 | Ván **không có** Dược Sĩ | Mỗi tick | Không vào nhánh độc (`poisonUntil` luôn 0); vòng nhịp độc không chạy (`anyPoison` sai) và không rút `rng`. Cổng golden 35/35 đo ở AC-097-12-1 | vitest sim (golden: AC-097-12-1) |
| AC-097-2-10 | luật cứng 3 | `src/sim` phần độc | Quét mã | 0 lần `Math.random` / `Date.now`; không rút `rng` | vitest quét + check-boundaries |
| AC-097-2-11 | save · vào ván mới | Quái đang độc, ván kết thúc / thoát | Vào ván mới | Không giữ độc qua ván, không lưu vào bản lưu | vitest |
| FC-097-2-12 | luật cứng 6 | Độc | Quét mọi chiêu | Độc **không bao giờ** gây sát thương lên bé (không PvP); không áp lên pet của bé | vitest quét |
| AC-097-2-13 | G16 · Tiara 4.3 #1 | Quái đang độc, đã có `poisonNextAt` | Bé thêm lớp (chiêu thứ hai) giữa hai nhịp | Thêm lớp **làm mới** `poisonUntil` nhưng **không** dời `poisonNextAt` (nhịp 500 ms vẫn rơi đúng mốc cũ); không có nhịp "thêm" ngay lúc thêm lớp | vitest sim |

### US-097-3 · Bình buff cho bạn (C)

**Là** bé Dược Sĩ, **tôi muốn** ném bình thuốc cho bạn để bạn mạnh / nhanh / chắc hơn, **để** cả đội cùng thắng; **và là** bé chơi một mình, **tôi muốn** bình rơi dưới chân mình, **để** tự buff cho mình.

3 buff (số dạng a, PLAN 0B.2): **Sức Mạnh** (🧪💪, +20 % sát thương gây ra, **6 s**), **Chạy Nhanh** (🧪👟, +25 % tốc độ di chuyển, **5 s**), **Giáp** (🧪🛡, +25 % `def`, **6 s**). Dạng b: giá trị 80 %; dạng c: thời gian 70 % (bảng số mục 3). Người nhận theo PD-668 (G10). Mỗi loại cộng dồn mọi nguồn Dược Sĩ kẹp **+30 %**, gặp K-393 lấy lớn nhất (G6).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-3-1 | PLAN 0B.2 · PD-668 · TECH §11 B5 · G17 · Tiara 4.3 #2 · bảng số mục 7 (K1) | `n ≥ 2`, Dược Sĩ cast Bình Sức Mạnh (mốc 10) | Cast (người nhận chốt **lúc thả chiêu**; bình bay chỉ là hình) | Dạng **a** (Bình Ném): nhận **1 bạn gần nhất** khác mình, còn sống, không `removed`, trong tầm 7 ô và thấy được (`lineOfSight`); hoà khoảng cách thì ghế nhỏ hơn; +**20 %** sát thương **6000 ms**; bé khác **không** nhận. Dạng **b** (Vạc): mọi bé trong bán kính **144** quanh mình (gồm mình), +**16 %** 6000 ms. Dạng **c** (Ống Phun): mọi bé (trừ mình) trong tầm 4 ô và trong nón chùm quanh hướng nhìn **nửa góc 30°** (`spreadDeg` 60 [TẠM], góc toàn phần: rộng hơn chùm độc toàn phần 3° để trúng bạn; bạn lệch 29° nhận, 31° không), +**20 %** **4200 ms**; không ai trúng thì không buff. Khoảng cách đo **tâm bé tới tâm vùng / tâm Dược Sĩ** (tâm–tâm): bằng đúng bán kính thì nhận, lệch +1 px thì không. Pet không bao giờ nhận | vitest sim n = 2/3, 3 dạng |
| AC-097-3-2 | PLAN 3.1 · PD-668 · SPRINT S97-01 | **Một mình** (`n = 1`), cast bình buff dạng **a** hoặc **b** | Cast | Dạng a: không có bạn thì buff rơi lên **chính Dược Sĩ** (một mình luôn buff mình); dạng b: Dược Sĩ nằm trong vùng của chính mình nên nhận; 0 lỗi "không có đích". Dạng c: xem AC-097-3-14 | vitest sim n = 1 + e2e |
| AC-097-3-3 | PLAN 0B.2 · TECH §11 B6 · bảng số mục 3 | Bình Chạy Nhanh (mốc 20) trúng bé | Nhận buff | Buff **tốc độ di chuyển** (`baseSpeed`, không phải tốc độ đánh): `speedMul` a **1,25** · 5000 ms; b **1,20** · 5000 ms; c **1,25** · **3500 ms**; hết thì về 1,0 đúng tick (nhân cạnh buff K-393, host `world.ts:1071` và máy khách đoán bước đi, AC-097-3-9) | vitest sim |
| AC-097-3-4 | PLAN 0B.2 · G9 · TECH §11 Q-Ben-5 · PD-672 | Bình Giáp (mốc 30) trúng bé | Nhận 1 đòn có `atk` | `def` hiệu lực × (1 + g) đưa vào `mitigate(atk, def × (1 + g))`: g a **0,25** · 6000 ms; b **0,20** · 6000 ms; c **0,25** · **4200 ms**; thứ tự: cờ đỡ đòn → `def` × (1 + g) → `mul` (khiên, Kit); **không** dùng `teamShieldPct`, **không** hệ số < 1 lên sát thương nhận. Ca đo (`mitigate = d × 50 / (50 + def)`): `def` 10 → sát thương nhận giảm ≈ 4 %; `def` 60 → ≈ 12 %; sàn boss live (`floorDmg`) đứng ngoài `mitigate` nên **không** đổi | vitest sim |
| AC-097-3-5 | G6 · PD-666 · TECH §11 Q-Ben-2 | Bé đã có buff Sức Mạnh từ **bình A**, trúng thêm bình Sức Mạnh từ **nguồn khác** (bé khác, hoặc chiêu khác) | Cùng loại, khác nguồn | **Cộng dồn** `amt` các nguồn còn hạn, kẹp **+30 %** (không nhân): +20 % + 20 % → **+30 %** (không +40 %); **cùng nguồn** (cùng ghế × cùng chiêu) thì không chồng, chỉ làm mới hạn. Mỗi nguồn giữ hạn riêng; hết nguồn nào thì trừ nguồn đó. Trần và bảng 1 / 2 / 3 nguồn: AC-097-3-12 | vitest sim |
| AC-097-3-6 | G6 | Bé đang có buff Sức Mạnh, trúng Chạy Nhanh và Giáp | Khác loại | Cả **3** buff cùng chạy, mỗi loại hạn riêng, hết loại nào tắt loại đó; 3 icon trên đầu là **tối đa** (không có icon thứ 4) | vitest sim + e2e |
| AC-097-3-7 | luật cứng 6 · PLAN 3.1 | Bình buff | Quét mọi chiêu Y dược | Chỉ tác dụng lên bé còn sống **cùng đội** (kể cả Dược Sĩ); 0 buff xấu lên bé khác; 0 sát thương lên bé | vitest quét |
| AC-097-3-8 | PLAN 3.3 | Mọi chiêu Y dược (5 chiêu) | Quét dữ liệu | **0** chiêu hồi máu tức thì; "hồi nhẹ" của cây (AC-097-9-9) là hồi theo nhịp, không tức thì; Dược Sĩ không thành "y tá cố định": đánh một mình được nhờ chiêu Độc | vitest quét + review PO |
| AC-097-3-9 | TECH v1.03 (bẫy NET-LAG-02) · TECH §11 D10 · Helen A1b | Bé nhận buff Chạy Nhanh, chơi nhóm | Máy khách tự đoán bước đi | Công thức tốc độ của `party/predict.ts` (`link.ts:691`) **gồm** `speedMul` buff Dược Sĩ; với buff tốc độ **+25 %** gắn **ở host**, ở **cả RTT 80 ms và 220 ms**: (1) thả cần thì bé trên máy khách trượt thêm **≤ 6 px**; (2) khi đang chạy đều, máy khách **không bị host kéo lùi** (dẫn host **không âm**). Nguồn số: `REVIEW-DUOC-SI-C3C11.md` mục "Câu 1". AC này là nơi đo duy nhất (đã bỏ AC-097-10-14) **Điều kiện chạy (Helen A1b): kiểm sau commit C11** (cần snapshot `ab` / `pz`, TECH §11.4 bảng C11); không đổi hành vi. | vitest `party/predict` + e2e `coop` |
| AC-097-3-10 | luật cứng 2 · A10 | Ván không có Dược Sĩ | Mỗi tick | `alchBuff` không bao giờ đặt; không có phép nhân ×1 thêm trên đường dmg / speed / def cũ (dùng `if`). Cổng golden 35/35 đo ở AC-097-12-1 | vitest so bit (golden: AC-097-12-1) |
| AC-097-3-11 | save · vào ván mới | Bé đang buff, ván kết thúc | Vào ván mới | `Hero.buff` về rỗng; không lưu vào bản lưu | vitest |
| AC-097-3-12 | PD-666 · PD-659 (d) · bảng số mục 7 | 1, 2 hoặc 3 nguồn Dược Sĩ (bình đơn, Mưa Thuốc Thần, Phước Vô Tận) cùng buff **một loại** lên 1 bé | Đọc buff tại chỗ dùng | Tổng buff mỗi loại (sát thương, tốc độ, giáp) = **min(0,30, tổng `amt` còn hạn)**: 1 bình +20 % → +20 %; 2 bình +20 % + 20 % → **+30 %** (không +40 %); 3 nguồn (bình +20 %, Mưa +15 %, Phước +6 %) → **+30 %**; mỗi loại kẹp riêng; mọi nguồn trong tổ cộng chung một trần; không nhân. Bảng đo n = 1 / 2 / 3 Dược Sĩ | vitest bảng n = 1/2/3 |
| AC-097-3-13 | Jarvis 31/12 · TECH §11 Mia-1 | Bé có buff Dược Sĩ **và** vật bổ trợ K-393 cùng loại (`buffDrops` bật: sát thương 0,30, tốc độ 0,25) | Đọc buff tại chỗ dùng | Mỗi loại lấy **lớn nhất** giữa giá trị K-393 và tổng Dược Sĩ đã kẹp 0,30; **không nhân, không cộng**. Ca đo: sát thương K-393 0,30 + Dược Sĩ 0,20 → **0,30** (không 0,50, không ×1,2 × 1,3); tốc độ K-393 0,25 + Dược Sĩ 0,30 → **0,30**; Dược Sĩ 0,20, K-393 tắt (`buffDrops` tắt) → 0,20. Loại không có trong K-393 (giáp) chỉ tính Dược Sĩ | vitest đường thật |
| AC-097-3-14 | PD-668 · TECH §11 B5 · bảng số mục 7 (K1) | **Một mình** (`n = 1`), cast Bình Sức Mạnh / Chạy Nhanh / Giáp dạng **c** (Ống Phun) | Cast | Không có bạn trong chùm (nón `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM]) → **không buff, không lỗi**; ba chiêu này ở dạng c một mình không có tác dụng (khác a, b). AC này chỉ cho chiêu **chùm nhắm bạn** (`pick` = `cone`; Phước Vô Tận dạng c cũng là chùm). **Không** áp cho Mưa Thuốc Thần dạng c: chiêu đó là **vùng** (`pick` = `zone`) gồm cả mình (AC-097-7-11). Ghi nhận ở Q-PO-9 (cần PO xác nhận) | vitest sim n = 1 |

### US-097-4 · Buff đi qua đường thật: đỡ đòn, boss, pet (D)

**Là** người giữ chất lượng, **tôi muốn** buff của Dược Sĩ chạy qua **đúng đường** mọi sát thương trong game, **để** không lặp lại 3 lỗi 0.9.6 (đỡ đòn nhầm, buff mất trên boss, pet thừa hưởng).

Đường thật: `characterGear → applyGear → applyKit` rồi hệ số buff. Bài học: R3-H1 (hệ số nhận sát thương < 1 làm **mọi đòn** thành "đỡ đòn"), R3-M1 (buff không áp lên boss ở `slam`, `dash`, `slow_zone`), R3-M2 (pet nhận hệ số của chủ), K-592 / K-594 (cộng hai lần).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-4-1 | PD-659 (d) · SPRINT S97-13 | Test buff | Dựng bé | Bé dựng bằng chuỗi thật `characterGear → applyGear → applyKit` (có đồ, có nghề, có Kit); **không** dựng `Hero` giả bằng tay; số cuối (dmg, tốc độ, def) so với công thức tính tay | vitest đường thật |
| AC-097-4-2 | R3-H1 · PD-659 | Hộ vệ **không** cầm khiên (Kit `dmgTakenMul 0,5`) nhận buff Giáp, trúng 1 đòn | Nhận sát thương | Có `heroHurt`, `state === 'hurt'`, `knock.until > time`, **không** có `heroBlock`, Lối `khien_day_len` không tăng tầng; buff Giáp **không** biến đòn thành "đỡ đòn" (cờ đỡ đòn tính từ khiên / tư thế, không tính từ hệ số buff) | vitest sim |
| AC-097-4-3 | R3-H1 · TECH §11 Q-Ben-5 | Hộ vệ **cầm khiên**, có buff Giáp | Nhận 1 đòn trực diện | Vẫn đỡ đòn như 0.9.6 (`heroBlock`); thứ tự: cờ đỡ đòn tính trước (từ khiên / tư thế, `world.ts:2123`), rồi `mitigate(atk, def × (1 + g))` (`:2132`), rồi `mul` Kit; ca đo công thức tay: `def` 10, g 0,25 → giảm thêm ≈ 4 %, **một lần**; không giảm hai lần | vitest sim |
| AC-097-4-4 | R3-M1 · PD-659 | Bé có buff Sức Mạnh dùng chiêu `slam`, `dash`, `slow_zone` | Trúng **boss** | Sát thương chiêu ×1,2 **giống** khi trúng quái thường; mỗi 3 đường × (quái thường, tinh anh, boss) = **9** ca đều có buff | vitest bảng 9 ca |
| AC-097-4-5 | PD-659 · SPRINT S97-13 · TECH §2 D1..D15 + §11 Q-Ben-3 D16..D18 · A12 | Mọi đường sát thương / buff / hồi máu của bảng Ben **D1..D18** | Có buff Giáp hoặc Sức Mạnh | Bảng Ben đã có (`TECH-DUOC-SI-097.md` §2 và §11.1): **mỗi dòng D1..D18 có ≥ 1 test** (đếm máy: 18 dòng → ≥ 18 test; D4 phủ bởi 9 ca AC-097-4-4); riêng D2, D5, D7, D8, D10, D11, D12, D13, D16, D17, D18 mỗi dòng 1 test riêng; 0 đường bỏ sót | vitest + review Ben |
| AC-097-4-6 | R3-M2 · PD-659 | Bé có buff Sức Mạnh và đang có pet | Pet đánh quái | Sát thương pet **không** nhân buff của chủ; pet cũng **không** nhận buff khi đứng trong vùng bình; hệ số nghề (`dmgMul` identity) của 0.9.6 giữ nguyên như hiện tại (không đổi hành vi pet 4 nghề cũ) | vitest sim |
| AC-097-4-7 | K-592 / K-594 · PD-659 | Bé có buff Sức Mạnh **và** đồ / Kit / Trấn Phái cùng tăng sát thương | Đánh quái | Hệ số nhân **một lần** mỗi nguồn (đồ, Kit, Trấn Phái, buff); không nguồn nào bị cộng hai lần hay ghi đè nguồn khác; test dựng cả 4 nguồn cùng lúc, so công thức | vitest đường thật |
| AC-097-4-8 | PD-659 · PD-666 | Bé nhận buff **từ Dược Sĩ khác** và từ **chính mình** (`n = 2`) | Hai nguồn cùng loại | Luật cộng dồn kẹp +30 % (AC-097-3-5, 3-12) áp **bất kể nguồn**; mỗi nguồn hạn riêng; không nhân | vitest sim n = 2 |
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
| AC-097-5-6 | luật cứng 2 · A10 | `elements` **tắt** | Chạy sim 4 nghề cũ | Không đọc trường `element`, không gọi RNG thêm. Cổng golden 35/35 đo ở AC-097-12-1 | test so bit (golden: AC-097-12-1) |
| AC-097-5-7 | PLAN 3.2 (trẻ em) · Tiara 4.3 #6 | `elements` bật, chiêu "mạnh với" hệ quái | Hiển thị | Chiêu **sáng viền + dấu ▲**; "yếu với": **mờ + dấu ▽**. ▲ / ▽ là **hình** (icon), **không** tính là chữ; 0 chữ, 0 số | e2e ảnh chụp |
| AC-097-5-8 | PLAN 3.2 | Hiệu ứng chiêu Độc dược | Hiển thị | Bong bóng **lime** `#B6F03C`, nổ "bụp", 💤; chiêu Y dược: vòng / sương **hồng** `#FF4F9A`; tắt nhấp nháy khi giảm chuyển động | review Dom + e2e |
| AC-097-5-9 | G7 · PD-641 · S3 | 0.9.7 phát hành | Quét `enemies.json` | `enemies.json` có **0** quái mang trường `element` (đếm máy = 0); AC-097-5-2/3 dùng quái thử; báo cáo phát hành ghi "vòng khắc chế chưa hiện trong ván" | vitest content (đếm `element` = 0) |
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
| AC-097-6-1 | PLAN 0B.1 · TECH §11 Q-Ben-1 · SPRINT S97-15 | Dữ liệu vũ khí | Quét | Có đúng 3 vũ khí Dược Sĩ **`flask`** / **`cauldron`** / **`bubbler`**, tay 1 / 2 / 1, mỗi vũ khí có tên, icon, hình, chỉ số đánh thường > 0; thêm vào `WeaponType`, `HeroWeapon`, `SeatBase.weapon`; `combat.json`: `flask`, `bubbler` ở khoá `ranged` (thêm khoá tuỳ chọn `aoeRadius` / `aoeMul`, vắng = 0), `cauldron` cạnh `hammer` | vitest content |
| AC-097-6-2 | PLAN 0B.1 · A10 | 4 nghề cũ | Thử mặc 3 vũ khí Dược Sĩ | Không mặc được (`WRONG_CLASS`): `weapons` của Dược Sĩ chỉ gồm 3 loại này, nghề cũ không có; dữ liệu vũ khí 4 nghề cũ không đổi (`git diff` = 0 dòng). Golden đo ở AC-097-12-1 | vitest + git diff |
| AC-097-6-3 | PLAN 0B.1 · bảng số mục 6 · C14 | Dược Sĩ cầm **Bình Ném**, đánh thường 1 lần | Bấm đánh | Ném **1** bình theo vòng cung tới điểm rơi, nổ bong bóng nhỏ bán kính **64** (1 ô); tầm tối đa **6 ô**; `damageMul` 0,95 × 1 đòn; `windupMs` 200 + `recoverMs` 200 | vitest sim |
| AC-097-6-4 | PLAN 0B.1 · bảng số mục 6 · C14 | Dược Sĩ cầm **Vạc Thuốc**, đánh thường 1 lần | Bấm đánh | Bong bóng nở **quanh Dược Sĩ** bán kính **128** (2 ô) (không bay đi); **Tầm đo từ tâm bé tới mép quái** (quái thật bán kính va chạm **15 px**): mép quái cách tâm bé ≤ 128 px (tâm quái ≤ 143 px) thì trúng, xa hơn thì không; `damageMul` 1,35 × 1 đòn; `windupMs` 333 + `recoverMs` 340 (= 673 ms, **lớn hơn** Bình Ném 400 ms và Ống Phun 300 ms). Vạc ngoài biên bán kính đòn gần cũ theo PLAN, ghi để Helen thấy (bảng số mục 6) | vitest sim + content |
| AC-097-6-5 | PLAN 0B.1 · bảng số mục 6 · A2 · bảng số mục 7 (K1) | Dược Sĩ cầm **Ống Phun Bong Bóng**, đánh thường 1 lần | Bấm đánh | Phun đúng **5** bong bóng thành chùm: **5 viên lệch nhau tối đa 3°** (đo góc vận tốc: viên lớn nhất − viên nhỏ nhất ≤ 3°); dữ liệu `spreadDeg` = **0,75** là góc **giữa hai viên kề nhau** (−1,5°, −0,75°, 0°, +0,75°, +1,5°); **5 / 5** bong bóng cùng trúng 1 quái ở 2–4 ô (góc rộng hơn thì 0,14 × 5 chỉ là trần, không phải số thật) (chưa mở nút Ống Dài `vk3.1`); đạn bay **4 ô tính từ điểm bắn** (đạn sinh trước mặt bé `h.radius` + 6 px, như mọi vũ khí bắn xa), nên tầm thật từ tâm bé tới mép quái tới **khoảng 4,5 ô**: không phải lỗi; `damageMul` 0,14 × 5 = 0,7; `windupMs` 100 + `recoverMs` 200; bong bóng thứ 6 **không có** khi chưa mở Ống Dài; mở Ống Dài thì **6** (AC-097-9-21; mức 3° ở trên chỉ cho chùm 5 viên). Tầm 4 ô ngoài biên vũ khí xa cũ theo PLAN, ghi để Helen thấy | vitest sim |
| AC-097-6-6 | PLAN 0B.1 · G11 · PD-670 · bảng số mục 6 | Đòn thường của 3 vũ khí | Trúng quái | Gây sát thương theo hàng bảng số mục 6 (Bình Ném 0,95 · Vạc 1,35 · Ống 0,7 hệ số / lần phun; mỗi con số > 0); **không** để lại độc (G11 đã nhận ở PD-670; độc chỉ từ chiêu Độc) | vitest sim |
| AC-097-6-7 | PLAN 0B.1 · bảng số mục 7 (K1) | 3 vũ khí | Quét hiệu ứng | Bình Ném: bong bóng **lime** `#B6F03C` (kiểu Độc) hoặc vòng **hồng** `#FF4F9A` (kiểu Y dược); Vạc: sương hồng / bong bóng lime; Ống: chùm bong bóng lime (Độc dược) hoặc hồng (Y dược); độ xòe đo ở AC-097-6-5 (đạn) và AC-097-3-1 (chùm buff), không đo lại ở đây, nổ "bụp", 💤 | review Dom + e2e ảnh chụp |
| AC-097-6-8 | PLAN 0B.1 · luật cứng 1 · Helen A1 | `cls3` tắt | Đổi / rơi / nạp vũ khí | Dữ liệu 3 vũ khí vẫn nạp, nhưng không rơi, không hiện trong Balo; tin `start` tới máy cũ không chứa vũ khí lạ **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | vitest + `src/net` |
| AC-097-6-9 | PLAN 0B.1 | Đổi vũ khí giữa màn (n = 1) | Cast chiêu kế | Dạng a / b / c của chiêu đổi theo vũ khí đang cầm (US-097-7) | vitest sim |
| AC-097-6-10 | SPRINT S97-05 | Icon vũ khí | Quét ma trận | Đủ **3** icon (thay emoji [tạm]); thiếu **0** | script quét |
| AC-097-6-11 | bỏ (v1.01) | — | — | **Bỏ ở v1.01** (trùng AC-097-12-1: ngoại lệ 1 dòng `scenarios.ts:15` đo ở 12-1, A11). Giữ số để TC của Tiara truy vết. | — |
| FC-097-6-12 | luật cứng 6 | Hình + hiệu ứng 3 vũ khí | Quét / xem | Không PvP; không máu; "ngầu, độc dược vui" (không dễ thương quá, không đáng sợ) | review PO + Dom |

### US-097-7 · Mười chiêu Dược Sĩ (G)

**Là** bé Dược Sĩ, **tôi muốn** học thêm chiêu mỗi mốc cấp, **để** chọn 3 chiêu hợp mình.

Khung classKit: 2 dòng (Độc dược, Y dược) × 5 mốc 10 / 20 / 30 / 40 / 50 = **10 chiêu kho**; bé chọn tự do vào **3 ô chiêu** theo luật có sẵn (không đổi luật). Mỗi chiêu có 3 dạng a / b / c theo vũ khí (`weaponSkills`) → **30 ô** dữ liệu (số: `DUOC-SI-SKILL-NUMBERS.md` v1.01 mục 3). Bảng dưới là số của **dạng a**; dạng b, c ở các AC 7-3..7-11. Cột "Cỗ máy (Lối)" của PLAN **không dùng** (PD-658).

| Mốc | Dòng | Chiêu | Hiệu ứng (PLAN 0B.2) | 💧 · ⏱ (dạng a) | Dạng a / b / c |
|---|---|---|---|---|---|
| 10 | Độc | **Bong Bóng Ngủ Gật** 🧪🫧 | bong bóng vùng **1 ô**: chậm **2 s** + 💤 + độc nhẹ | **14 · 4 s** | a: bình ném vòng cung · b: vạc vùng · c: chùm bong bóng |
| 10 | Y dược | **Bình Sức Mạnh** 🧪💪 | ném cho bạn +20 % sát thương **6 s** (một mình: cho mình) | **14 · 6 s** | a / b / c |
| 20 | Độc | **Độc Truyền Nhiễm** 🧪🫧↗ | độc nhảy tối đa **3** quái | **20 · 6 s** | a / b / c |
| 20 | Y dược | **Bình Chạy Nhanh** 🧪👟 | bạn +25 % tốc độ **5 s** | **18 · 6 s** | a / b / c |
| 30 | Độc | **Độc Tích Lớp** 🧪🫧➕ | chồng lớp độc, đủ **3** lớp nổ nhỏ (không nút; có Độc Chồng: 4, AC-097-7-6) | **24 · 8 s** | a / b / c |
| 30 | Y dược | **Bình Giáp** 🧪🛡 | bạn +25 % phòng thủ **6 s** | **24 · 9 s** | a / b / c |
| 40 | Độc | **Vạc Bong Bóng Lớn** 🧪🫧⭕ | vùng **4 ô** 6 s, chậm + độc nhẹ | **34 · 14 s** | a: vạc đặt xuống · b: vạc quanh mình · c: phun vùng |
| 40 | Y dược | **Phước Vô Tận** 🧪❤♾ | phước chồng lên cả đội, bạn càng nhiều càng mạnh (có trần) | **36 · 14 s** | a / b / c |
| 50 | Độc | **Dịch Bùng Phát** 🧪🫧💥 | quái ≥ **5** lớp nổ dây chuyền (không nút; có Độc Chồng: 6, AC-097-7-10) | **46 · 20 s** | a / b / c |
| 50 | Y dược | **Mưa Thuốc Thần** 🧪🌧 | mưa bình thuốc buff đội **5 s** | **46 · 20 s** | a / b / c |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-7-1 | PLAN 0B.2 · SPRINT S97-15 | `classKit.json` lớp `alchemist` | Quét | Đúng **10** chiêu kho: 5 dòng Độc + 5 dòng Y dược, mốc 10 / 20 / 30 / 40 / 50, tên và icon đúng bảng trên; bé chọn tự do **3 ô** chiêu theo luật có sẵn | vitest content |
| AC-097-7-2 | PLAN 0B.2 · bảng số mục 3 · C13 · A1 | `weaponSkills` của 10 chiêu | Quét | Đủ **30** ô (10 × 3 dạng); mỗi ô có mana, hồi chiêu, tầm, sát thương **bằng đúng hàng tương ứng** của `DUOC-SI-SKILL-NUMBERS.md` v1.05 mục 3 (test so dữ liệu với bảng, 0 lệch); 0 ô trống; **30 / 30 ô có tầm > 0**; **15 ô Y dược** có sát thương "—" (buff, không gây sát thương); mana · hồi chiêu dạng a khớp cột "💧 · ⏱" của bảng 10 chiêu ở trên | vitest content so bảng số |
| AC-097-7-3 | PLAN 0B.2 · bảng số mục 3 (hàng mốc 10 · Độc) · C1 · bảng số mục 7 (K1) | Dược Sĩ cast **Bong Bóng Ngủ Gật** (mốc 10), từng dạng | Cast | Dạng **a** Bình Ném: mana **14**, hồi chiêu **4000 ms**, tầm 7 ô, bình nổ bán kính **64** (1 ô). Dạng **b** Vạc: mana **16**, **4400 ms**, bong bóng nở quanh mình bán kính **144** (2,25 ô), mọi quái trong vùng. Dạng **c** Ống Phun: mana **16**, **4500 ms**, chùm 5 bong bóng × 0,2 tầm 4 ô, `spreadDeg` **0,75** (góc giữa hai viên kề nhau; chùm 5 bong bóng tỏa **3°** toàn phần), **chỉ bong bóng giữa mang độc** (tối đa 1 lớp độc mỗi lần phun, không thêm trạng thái theo lần phun). Cả 3 dạng: chậm (`slowMul` 0,45) kèm 💤 + độc 1 lớp × 5 s (US-097-2). **Dạng a, c:** chậm đủ **2000 ms** từ lúc trúng. **Dạng b là VÙNG** kéo dài **2000 ms**: chậm khi quái còn trong vùng, ra khỏi vùng thì hết chậm; 💤 đi theo trạng thái chậm (AC-097-2-3); 3 hình dạng vùng khác nhau; boss chỉ nhận độc (G5) | vitest sim × 3 vũ khí |
| AC-097-7-4 | PLAN 0B.2 · PD-668 · bảng số mục 3 (hàng mốc 10 · Y dược) · C2, C6 · bảng số mục 7 (K1) | Cast **Bình Sức Mạnh** (mốc 10), từng dạng | Cast | Dạng **a**: mana **14**, hồi chiêu **6000 ms**, +20 % sát thương 6000 ms cho **1 bạn gần nhất**. Dạng **b**: mana **16**, **6600 ms**, +**16 %** 6000 ms cho mọi bé trong bán kính 144 quanh mình. Dạng **c**: mana **16**, **6800 ms**, +20 % **4200 ms** cho bạn trúng chùm tầm 4 ô, `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM]. Người nhận theo AC-097-3-1; một mình theo AC-097-3-2 / 3-14. Ba dạng **khác nhau** ở người nhận, số buff, hạn, mana, hồi chiêu | vitest sim × 3 |
| AC-097-7-5 | PLAN 0B.2 · TECH §11 B3 · bảng số mục 3 (hàng mốc 20 · Độc) · C7 · Tiara 4.3 #4 · bảng số mục 7 (K1) | Cast **Độc Truyền Nhiễm** (mốc 20), từng dạng | Cast; đạn trúng quái | Nhảy xảy ra **ngay lúc đạn trúng** (đạn nảy `bounce_shot`), **không** theo nhịp độc; **độc không** nhảy khi quái chết (bong bóng mang độc làm quái chết thì không nảy; quái chết vì nhịp độc không làm độc nhảy). Bong bóng **không** mang độc (bong bóng bên của dạng c) vẫn nảy như cũ, kể cả khi quái nó trúng chết (CR-1). Dạng **a**: mana **20**, **6000 ms**, tầm 7, độc 1 lớp × 6 s; nảy sang quái gần nhất trong **192** (3 ô); tối đa **3** quái nhận độc **gồm** quái trúng đầu (`bounces` 2); bỏ qua quái viên này đã trúng. Dạng **b**: mana **22**, **6600 ms**, vùng 160 (2,5 ô), mọi quái trong vùng 1 lớp, **không nảy**. Dạng **c**: mana **22**, **6800 ms**, chùm 5 × 0,2 tầm 4, `spreadDeg` **0,75** (góc giữa hai viên kề nhau; chùm 5 bong bóng tỏa **3°** toàn phần), chỉ bong bóng giữa mang độc; mỗi bong bóng nảy tối đa **1 lần** (độc tới tối đa 2 quái). Mỗi quái nhận chịu trần lớp (AC-097-2-5) | vitest sim × 3 vũ khí |
| AC-097-7-6 | PLAN 0B.2 · TECH §11 B4 · bảng số mục 3 (hàng mốc 30 · Độc) · C8 · bảng số mục 3 (K3), 7 (K1) | Cast **Độc Tích Lớp** (mốc 30), từng dạng | Cast | **Không nút:** mỗi lần dùng cho **2 lớp**, quái đạt ≥ **3** lớp thì nổ. **Có nút Độc Chồng:** mỗi lần dùng cho **3 lớp**, đạt ≥ **4** lớp mới nổ (dạng c: số lớp mỗi lần phun tối đa 2, có nút 3). Đủ lớp thì **nổ nhỏ** bán kính **96** × hệ số 1,0, **một lần mỗi lần đủ lớp**, rồi **lớp về 0**. **Mỗi quái** đủ lớp nổ một lần của riêng nó, **không gộp** giữa các quái và **không** dùng trần 3 lần nổ của AC-097-7-10. Ca đo trên quái 0 lớp. **Không nút:** lần 1 → 2 lớp, không nổ; lần 2 → đủ 3 → nổ, lớp = 0. **Có nút:** lần 1 → 3 lớp, không nổ; lần 2 → đủ 4 → nổ, lớp = 0. Dạng **a**: mana **24**, **8000 ms**, tầm 6; **b**: mana **26**, **8800 ms**, vùng 160; **c**: mana **26**, **9000 ms**, tầm 4, chùm 5 × 0,12 `spreadDeg` **0,75** (góc giữa hai viên kề nhau; chùm 5 bong bóng tỏa **3°** toàn phần), chỉ bong bóng giữa mang độc. Sát thương tổng một mục tiêu: **combo đủ nổ** a **3,6**, b **3,5**, c **3,6**; **một lần dùng** không nút a **2,6**, b **2,5**, c **2,6**; có nút a **3,6**, b **3,5**, c **3,6** (bảng số v1.07 mục 3.2). **Chữ mô tả (không ghi số lớp):** `src/content/data/classKit.json`, khoá `desc` của `kit_alchemist_doc_30`: «Bong bóng chồng độc; đủ lớp thì nổ nhỏ.»; `src/content/data/classKit.json`, khoá `desc` của `kit_alchemist_doc_30_cauldron`: «Vạc chồng độc mọi quái trong vùng; đủ lớp thì nổ nhỏ.»; `src/content/data/classKit.json`, khoá `desc` của `kit_alchemist_doc_30_bubbler`: «Chùm bong bóng, bong bóng giữa chồng độc; đủ lớp thì nổ nhỏ.» (`descShort` giữ nguyên) | vitest sim × 3 |
| AC-097-7-7 | PLAN 0B.2 · bảng số mục 3 (hàng mốc 20, 30 · Y dược) · C2 · bảng số mục 7 (K1) | Cast **Bình Chạy Nhanh** (mốc 20) và **Bình Giáp** (mốc 30), từng dạng | Cast | **Chạy Nhanh**: a mana **18**, **6000 ms**, +25 % tốc độ 5000 ms, 1 bạn; b mana **20**, **6600 ms**, +20 % 5000 ms, vùng 160; c mana **20**, **6800 ms**, +25 % **3500 ms**, chùm tầm 4 `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM]. **Giáp** (`def` × 1,25 / 1,20 / 1,25, AC-097-3-4): a mana **24**, **9000 ms**, 6000 ms; b mana **26**, **9900 ms**, 6000 ms, vùng 160; c mana **26**, **10100 ms**, 4200 ms, chùm tầm 4 `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM]. Người nhận theo AC-097-3-1; một mình theo 3-2 / 3-14 | vitest sim × 3 |
| AC-097-7-8 | PLAN 0B.2 · bảng số mục 3 (hàng mốc 40 · Độc) · C9 · bảng số mục 1, 3 (K4) · TECH §11.4 B12c · Helen B1 · TECH §11.5 B2a, B2b, B2e, B2f (D1) · bảng số v1.03 mục 3 | Cast **Vạc Bong Bóng Lớn** (mốc 40), từng dạng | Cast | Vùng kéo dài **6000 ms**, quái trong vùng chậm (`slowMul` 0,45) + thêm 1 lớp độc theo chu kỳ. Dạng **a**: mana **34**, **14000 ms**, đặt cách người 2 ô, bán kính **256** (4 ô), +1 lớp mỗi **950 ms**, tối đa **6** lớp (lớp k ở +k × 950 ms: lớp 1 ở +950, lớp 6 ở +5700 ms). Dạng **b**: mana **36**, **15400 ms**, quanh người (đi theo Dược Sĩ) bán kính **224** (3,5 ô), mỗi **1150 ms**, tối đa 5 (lớp 1 ở +1150, lớp 5 ở +5750 ms). Dạng **c**: mana **36**, **15800 ms**, phun cách người 1 ô, bán kính **192** (3 ô), mỗi **1150 ms**, tối đa 5. 3 hình dạng khác nhau. **Nhịp thêm lớp (B2a, B2b, B2e):** đếm **riêng từ lúc đặt vùng** (không theo mốc chung `floor(time / 500)`, không làm tròn lên bội 500); đặt vạc lệch pha 250 ms (lúc đặt không trùng bội 500 ms) vẫn đếm nhịp từ lúc đặt; **không có lớp lúc đặt**; mốc trùng đúng lúc vùng tắt (+6000 ms) thì bỏ. Nhịp sát thương 500 ms của quái đếm từ lần dính độc đầu. **Sát thương tổng** lên 1 quái đứng trong vùng hết 6000 ms (∫ số lớp × 0,1 ÷ 500 ms, gồm độc chạy tiếp sau khi vùng tắt): a **8,9**, b **7,4**, c **7,4** (cách tính theo bảng số v1.03: a nhịp sát thương từ +1450 ms, 19 nhịp ở 1 / 2 / 3 / 4 / 5 / 6 lớp = 1 / 2 / 2 / 2 / 2 / 10 nhịp, (1 + 4 + 6 + 8 + 10 + 60) × 0,1 = 8,9; b / c: (2 + 4 + 6 + 12 + 50) × 0,1 = 7,4); quái ra khỏi vùng sớm thì thấp hơn; boss: chỉ độc. **Độc Chồng không đổi vùng này:** không nút và có nút cho cùng nhịp, cùng trần lớp, cùng tổng (a 8,9, b 7,4, c 7,4). **Trần của vùng (B12c), cả 3 dạng:** quái đã ở trần của vùng (a **6**, b / c **5** lớp) thì nhịp vùng **không** thêm lớp và **không** làm mới hạn độc (`poisonUntil` không đổi), kể cả dạng a có trần vùng bằng trần chung 6 (tổng 8,9 chỉ đúng khi không làm mới). Lớp do **chiêu thường** (không phải nhịp vùng) ở trần chung 6 thì vẫn làm mới (AC-097-2-5). Đo **số lớp theo mốc** (tổng không phân biệt được lớp đầu ở +0 hay +950 ms): `poisonStacks` = 0 ở [0, +950) ms rồi tăng 1 lớp mỗi nhịp tới 6 (a) / 5 (b, c). | vitest sim × 3 |
| AC-097-7-9 | PLAN 0B.2 · PD-669 · TECH §11 B10 · bảng số mục 3, 7 (K1) · C12 | Cast **Phước Vô Tận** (mốc 40), n = 1, 2, 5, 6 bé trong vòng (gồm mình, không tính pet) | Cast; số bé chốt lúc ném | Mỗi bé trong vòng +**6 %** sát thương và +**6 %** giáp mỗi bạn (dạng b **5 %**), đếm tối đa **5** bạn: n = 1 → +6 %; n = 5 → **+30 %**; n = 6 vẫn **+30 %**; kẹp trần chung +30 % (AC-097-3-12). Dạng **a**: mana **36**, **14000 ms**, tầm 6, vòng **192** quanh bạn được chọn, 6000 ms; **b**: mana **38**, **15400 ms**, vòng **224** quanh mình; **c**: mana **38**, **15800 ms**, chùm tầm 4 `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM], vòng 192 quanh bạn trúng (trúng nhiều bạn thì **một vòng**, tâm là bạn **số ghế nhỏ nhất** trong các bạn trúng, không xét gần hay xa), **4200 ms**. n = 1 (một mình) vẫn có tác dụng (dạng a, b) | vitest sim n = 1/2/5/6 |
| AC-097-7-10 | PLAN 0B.2 · PD-658 · TECH §11 B4 · bảng số mục 3 (hàng mốc 50 · Độc) · C11 · bảng số mục 3 (K3), 7 (K1) | Cast **Dịch Bùng Phát** (mốc 50), từng dạng | Cast; quái đang đủ lớp (không nút ≥ **5**; có nút ≥ **6**) | **Không nút:** cho **2 lớp** độc × 5 s, quái ≥ **5** lớp thì nổ. **Có nút Độc Chồng:** cho **3 lớp**, quái ≥ **6** lớp (= trần chung) mới nổ. (Dạng c: số lớp mỗi lần phun tối đa 2, có nút 3.) Quái đủ lớp **nổ** bán kính **192** (3 ô) × hệ số **3,5**; quái kề nhận cùng số lớp (2; có nút 3), đủ ngưỡng (5; có nút 6) thì nổ tiếp. Hai giới hạn **cùng áp**: mỗi quái nổ **tối đa 1 lần** mỗi lần dùng chiêu **và** cả lần dùng chiêu **tối đa 3 lần nổ**, **gồm lần nổ đầu**, dù trúng bao nhiêu quái; áp cho **mọi dạng a / b / c** (không mở chuỗi riêng cho từng quái trúng; không vòng lặp vô hạn); quái dưới ngưỡng không nổ. Dạng c: chùm 5 × 0,16 `spreadDeg` **0,75** (góc giữa hai viên kề nhau; chùm 5 bong bóng tỏa **3°** toàn phần), chỉ bong bóng giữa mang độc. Sát thương tổng một mục tiêu: **combo đủ nổ** a **6,5**, b **6,3**, c **6,3**; **một lần dùng** (quái 0 lớp, không nổ) không nút a **3,0**, b **2,8**, c **2,8**; có nút a **4,0**, b **3,8**, c **3,8** (bảng số v1.07 mục 3.2). **Chữ mô tả (không ghi số lớp):** `src/content/data/classKit.json`, khoá `desc` của `kit_alchemist_doc_50`: «Quái đủ lớp độc nổ dây chuyền, tối đa 3 lần nổ.»; `src/content/data/classKit.json`, khoá `desc` của `kit_alchemist_doc_50_cauldron`: «Vạc nở độc vùng lớn; quái đủ lớp nổ dây chuyền.»; `src/content/data/classKit.json`, khoá `desc` của `kit_alchemist_doc_50_bubbler`: «Chùm bong bóng; quái đủ lớp nổ dây chuyền.». Dạng **a**: mana **46**, **20000 ms**, tầm 6; **b**: mana **48**, **22000 ms**, vùng 256 (4 ô), 2 lớp mọi quái trong vùng; **c**: mana **48**, **22600 ms**, tầm 4 | vitest sim × 3 (mỗi dạng, không nút và có nút: 10 quái đứng gần, sẵn đủ lớp → đúng 3 lần nổ) + test không lặp vô hạn |
| AC-097-7-11 | PLAN 0B.2 · PD-666, PD-669 · bảng số mục 3, 7 · C10 | Cast **Mưa Thuốc Thần** (mốc 50), từng dạng | Cast | Áp **cả 3 loại** buff (sát thương, tốc độ, giáp), mỗi loại +**15 %** trong **5000 ms** (dạng b +**12 %**; dạng c 15 % trong **3500 ms**); cộng dồn với bình đơn **kẹp +30 %** mỗi loại (AC-097-3-12), không nhân. Dạng **a**: mana **46**, **20000 ms**, tầm 5, vùng **192** đặt trước người 2 ô; **b**: mana **48**, **22000 ms**, vùng **256** quanh mình; **c**: mana **48**, **22600 ms**, vùng 192 đặt trước người 1 ô. Mọi bé trong vùng nhận, **gồm cả Dược Sĩ**. Một mình (n = 1): **cả 3 dạng** Dược Sĩ vẫn tự nhận 3 buff (dạng c không theo AC-097-3-14 vì là vùng, không phải chùm nhắm bạn) | vitest sim × 3 |
| AC-097-7-12 | SPRINT S97-15 | 10 chiêu × 3 vũ khí | Chạy test dữ liệu | **30 / 30** ca chạy được (không ném lỗi, có hiệu ứng, trừ đúng mana, hồi đúng chiêu) | vitest 30 ca |
| AC-097-7-13 | PD-659 (d) · SPRINT S97-15 | Mỗi chiêu mốc **10** (Bong Bóng Ngủ Gật, Bình Sức Mạnh) | Cast ở mỗi vũ khí | Có test riêng cho từng **chiêu mốc 10 × từng vũ khí** (6 ca) và cho từng vũ khí đánh thường (3 ca AC-097-6-3..5); ma trận chiêu × vũ khí **không có ô thiếu test** | vitest + ma trận |
| AC-097-7-14 | SPRINT S97-05 | Icon 10 chiêu | Quét ma trận | Đủ **10** icon (thay emoji [tạm]); nút chiêu ≥ 44 px; thiếu **0** | script quét + e2e |
| AC-097-7-15 | PD-505 · luật cứng 1 | `cls3` tắt | Quét kho chiêu | Dữ liệu 10 chiêu vẫn nạp, nhưng 4 nghề cũ không thấy chiêu nào của Dược Sĩ; kho chiêu 4 nghề cũ y như 0.9.6 | vitest |
| AC-097-7-16 | bài K-584 · A4 | Mọi chỗ giả định theo nghề cũ (nhãn dòng, nút vũ khí, bot, UI sảnh, cây) | Quét mã dữ liệu Dược Sĩ | Nút vũ khí và nhãn của Dược Sĩ **không** chứa `sword` / `bow` / `hammer` / `wand` cũ (`grep` = 0 dòng, ngoại lệ ghi `tệp:dòng`); kiểm máy cùng AC-097-9-15 | vitest quét (grep) |
| FC-097-7-17 | luật cứng 6 | Mọi chiêu | Quét | Không chiêu nào gây sát thương hoặc buff xấu lên bé khác (không PvP); tên / mô tả 0 chữ "giết"; 0 hồi máu tức thì (AC-097-3-8) | vitest quét |

### US-097-8 · Hai bộ đồ: Thầy Thuốc Đom Đóm, Pháp Chế Bong Bóng (H)

**Là** bé Dược Sĩ, **tôi muốn** hai bộ đồ riêng (hồng đào hoặc xanh lime), **để** nhìn thấy mình là thầy thuốc bong bóng.

PLAN 3.4: **Thầy Thuốc Đom Đóm** (Y dược): mũ có dấu cộng nhỏ (PD-696), áo giáp trắng kiểu áo choàng bác sĩ robot, đai gắn bình thuốc; hồng đào + trắng; vũ khí mẫu Bình Hồi Sức / Hộp Thuốc Thần; đánh ra bình bay vòng cung hồng, hạt dấu cộng nhỏ (PD-696). **Pháp Chế Bong Bóng** (Độc dược): kính bảo hộ neon lime, áo giáp xám than có ống dẫn, đai bình bong bóng; xanh lime + xám than; mẫu Bình Bong Bóng / Vạc Bong Bóng; bong bóng lime bay, nổ "bụp", 💤. Mỗi bộ = **10 đồ + 3 mẫu vũ khí = 13 mẫu** (PD-657). Màu độ hiếm **TÍM** (PD-643), bảng mốc tím 2 / 4 / 6 / 8 / 10 / 12 × hệ số 1,2 có sẵn, **không thêm hiệu ứng số mới** ngoài AC-097-8-5.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-8-1 | PLAN 3.4 · PD-657 | `sets.json` | Quét | Có 2 bộ `Thầy Thuốc Đom Đóm` (`element = Y dược`) và `Pháp Chế Bong Bóng` (`element = Độc dược`), `classAffinity = alchemist`; mỗi bộ đủ mẫu cho **10 ô đồ mặc** (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn, nhẫn 2, áo choàng) → **20** mẫu đồ | vitest content |
| AC-097-8-2 | PD-657 | Vũ khí của bộ | Quét | Mỗi loại trong 3 vũ khí Dược Sĩ có ≥ 1 mẫu mang tên / hình / màu của **mỗi** bộ (3 mẫu vũ khí × 2 bộ = **6**); tổng 2 bộ = **26** mẫu | vitest content |
| AC-097-8-3 | PD-643 · SET-TIER-COLOR · PD-694 | `setTiers.json` | Quét | Có `bySet` + `display` cho 2 bộ; màu độ hiếm **tím**; thân đồ + hiệu ứng theo màu hệ (hồng `#FF4F9A` cho Y dược, lime `#B6F03C` cho Độc dược); **không** thêm chấm icon hệ trên thẻ món: bé nhận hệ qua hình món (Thầy Thuốc Đom Đóm: dấu cộng; Pháp Chế Bong Bóng: giọt / bong bóng lime), màu và tên bộ; 4 / 4 bậc có màu | vitest content |
| AC-097-8-4 | luật cứng 2 | Mẫu đồ cũ, id `${prefix}_${slot}` của golden | Diff dữ liệu | 0 mẫu cũ bị đổi; không thêm thuộc tính phụ vào bảng dùng chung mà `craftItemSpec` đang rút | `git diff` + golden 35/35 |
| AC-097-8-5 | PD-652 (tiền lệ) · Q-PO-7 | Dược Sĩ mặc đủ **6 món** bộ Pháp Chế Bong Bóng | Xem Chiến lực | Thưởng mốc 6 món có **+8 % sát thương hệ Độc dược** (`elementDamage` 0,08, [TẠM]) chỉ hiệu lực khi `elements` bật (tắt, hoặc dưới 6 món → 0, Chiến lực không đổi); bộ Thầy Thuốc Đom Đóm: chỉ chỉ số thường theo bảng tím (không `elementDamage`) | vitest |
| AC-097-8-6 | TECH v1.03 | Dược Sĩ mặc bộ | Xem Chiến lực | `characterPower` đi qua `characterStats` + thưởng bộ; số hiển thị = số tính lại bằng hàm (sai số 0) | vitest |
| AC-097-8-7 | R3-L1 · PD-670 (Q-PO-7) · A7 | `elementDamage` 0,08 của bộ Pháp Chế Bong Bóng (`elements` bật) | Đánh **boss** và đánh quái thường, cùng đòn Độc dược | **Áp cả boss**: `elementDamage` nhân lên boss **giống** quái thường (cùng đường sát thương); đo bằng vitest: sát thương lên boss có bộ / không bộ = ×1,08 (± làm tròn), bằng tỉ lệ ở quái thường; `elements` tắt → ×1 | vitest |
| AC-097-8-8 | PLAN 3.4 | Dược Sĩ | Rơi / mặc đồ bộ | Mẫu 2 bộ nằm trong bảng rơi boss / vùng / Thử Luyện **có sẵn**, tỉ lệ như bộ nghề hiện có (Q-PO-5 của US-096 đã chốt cùng kiểu); rơi được ≥ 1 mẫu mỗi ô; mặc được; đồ hiện ở Balo / búp bê đúng ô; **không** nguồn rơi mới | vitest drop + e2e |
| AC-097-8-9 | luật cứng 1 | `cls3` tắt | Quét bảng rơi và Balo | Dữ liệu 2 bộ vẫn nạp, nhưng mẫu không rơi, không hiện trong Balo | vitest |
| AC-097-8-10 | SPRINT S97-04, S97-05 | Hình + icon đồ | Quét | Đủ icon **10 ô × 2 bộ + 6 vũ khí = 26**; hình đồ đúng ý PLAN 3.4; icon 44 px đọc được ở Balo ở 667×375 | script quét + e2e |
| AC-097-8-11 | PLAN 3.4 (ART-SYNC) | Mỗi bộ | Đối chiếu | "icon = hình món = hệ" khớp từng bộ (ca ART-SYNC); ở 0.9.7 hiệu ứng đánh thường theo vũ khí, chung cho mọi bộ (PD-717); Mia duyệt "ngầu, không máu me, độc dược vui" | review PO + Dom |
| AC-097-8-12 | PD-695 | Dược Sĩ nhận quà mốc có món bộ, hoặc mở rương «chọn 1» có `set:<ô>` | Nhận | Món là của bộ **Thầy Thuốc Đom Đóm**, nhãn rương ghi đúng tên bộ; món **Pháp Chế Bong Bóng** chỉ ra từ bốc ngẫu nhiên: rơi đồ có sẵn (AC-097-8-8) và lựa chọn rương «Món ở ô đang trống» (PD-706), không bao giờ từ quà mốc hay `set:<ô>`; không thêm lựa chọn | vitest `milestoneSpecs` / `chestPick` |
| AC-097-8-13 | PD-696 | `items.json`, 2 bộ Dược Sĩ | Quét `name` | 4 tên mới: «Mũ Bác Sĩ Robot», «Áo Giáp Bác Sĩ Robot», «Dây Chuyền Cánh Hồng», «Ống Phun Thuốc Hồng»; **0** tên món của 2 bộ có chữ «Tim»; id và số không đổi | vitest content |
| FC-097-8-12 | luật cứng 6 | Rơi bộ | Quét | Không hộp may rủi mới; không ép nạp tiền | review PO |

### US-097-9 · Cây Trấn Phái Dược Sĩ 13 nút (I)

**Là** bé Dược Sĩ, **tôi muốn** một cây Trấn Phái "Thuốc Đội" riêng, **để** tiêu 8 điểm theo cách chơi của mình.

Nguồn: TRAN-PHAI-ASCENDANCY v1.07 mục 7 + 8. **13 nút, tổng giá 25, mở hết 23 (rẽ tính 1 nút), 1 rẽ "chọn 1" (`loi1.f0` / `loi1.f1`).** Số hiệu ứng là [tạm] (Ben đối chiếu). **PD-658: nút "DÒNG" (Lối Độc Lan, Lối Độc Tích) chỉ đổi tham số chiêu; không có động cơ Lối.** `TL-alchemist-N` = cổng Thử Luyện theo cấp N (G15).

| id | Nhánh | Loại · giá | Tên | Icon | Hiệu ứng [tạm] | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Độc Lan (DÒNG) | nhỏ · 1 | Độc Xa | 🧪↗ | `range` +0,5 (TRAN-PHAI) → áp **× (1 + 0,05)** của chiêu dòng Độc (AC-097-9-4) | 10 + TL-alchemist-10 | Tâm | |
| `loi1.2` | Lối Độc Lan (DÒNG) | lớn · 1 | Độc Nảy | 🧪➕ | `jumps` +1 (Độc Truyền Nhiễm) | 20 + TL-alchemist-20 | `loi1.1` | |
| `loi1.f0` | Lối Độc Lan (rẽ) | lớn · 2 | Vạc Độc | 🧪🫧 | chiêu phụ vùng độc nhẹ 5 s (hệ Độc dược) | 30 + TL-alchemist-30 | `loi1.2` | `loi1.f1` |
| `loi1.f1` | Lối Độc Lan (rẽ) | lớn · 2 | Vùng Hồi | 🧪❤ | chiêu phụ vùng hồi nhẹ cho bạn 5 s (hệ Y dược) | 30 + TL-alchemist-30 | `loi1.2` | `loi1.f0` |
| `loi2.1` | Lối Độc Tích (DÒNG) | lớn · 2 | Độc Chồng | 🧪🫧➕ | chồng thêm 1 lớp độc (trong trần có sẵn); chiêu có nổ thì ngưỡng nổ cũng +1; vùng tăng lớp dần không đổi (AC-097-9-4) | 10 + TL-alchemist-10 | Tâm | |
| `vk1.1` | Vũ khí Bình Ném | nhỏ · 1 | Bình Nhanh | 🧪⏱ | khi cầm Bình Ném: `cdr` +3 % | 10 + TL-alchemist-10 | Tâm | |
| `vk1.2` | Vũ khí Bình Ném | lớn · 3 | Bình Nổ | 🧪💥 | khi cầm Bình Ném: bong bóng nổ `radius` +1,0. Bình Nổ chỉ tăng vùng nổ của chiêu, không tăng đòn thường | 30 + TL-alchemist-30 | `vk1.1` | |
| `vk2.1` | Vũ khí Vạc Thuốc | nhỏ · 2 | Vạc Rộng | 🧪🫧💥 | khi cầm Vạc Thuốc: vùng `radius` +0,5 | 10 + TL-alchemist-10 | Tâm | |
| `vk2.2` | Vũ khí Vạc Thuốc | lớn · 2 | Vạc Lâu | 🧪🫧⏱ | khi cầm Vạc Thuốc: bong bóng ở lâu +1 s | 20 + TL-alchemist-20 | `vk2.1` | |
| `vk3.1` | Vũ khí Ống Phun | lớn · 3 | Ống Dài | 🧪📏 | khi cầm Ống Phun: chùm thêm 1 bong bóng, `range` +0,5 (TRAN-PHAI) → áp **× (1 + 0,05)** (AC-097-9-21) | 30 + TL-alchemist-30 | Tâm | |
| `ht1.1` | Hỗ trợ thuốc (chung) | nhỏ · 2 | Áo Trắng | 🧥 | `def` +15 % | 10 + TL-alchemist-10 | Tâm | |
| `ht1.2` | Hỗ trợ thuốc (chung) | lớn · 2 | Bước Thuốc | 👟 | `baseSpeed` +6 % | 20 + TL-alchemist-20 | `ht1.1` | |
| `ht1.3` | Hỗ trợ thuốc (chung) | lớn · 2 | Hồi Thuốc | 💖 | `hpRegenPct` +0,0075 | 30 + TL-alchemist-30 | `ht1.2` | |

Build mẫu (8 điểm đủ tới cấp 30; thêm ở mốc 40 đủ 12; TRAN-PHAI mục 8): **Độc Lan** = Độc Xa · Độc Nảy · Vạc Độc · Độc Chồng · Vạc Rộng (8) + Bình Nhanh · Bình Nổ (+4). **Thầy Thuốc** = Độc Xa · Độc Nảy · Vùng Hồi · Áo Trắng · Bước Thuốc (8) + Hồi Thuốc · Vạc Rộng (+4). **Ống Phun** = Ống Dài · Bình Nhanh · Bình Nổ · Độc Xa (8) + Vạc Rộng · Áo Trắng (+4). Chiến lực lệch lớn nhất giữa 3 build: **5,2 %** (8 điểm), **5,0 %** (12 điểm), ngưỡng ≤ 12 %.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-9-1 | SPRINT S97-17 · AC-TP-2 | `talents.json` | Quét nút Dược Sĩ | Đúng **13** nút, id / giá / cổng cấp / Requires / Excludes **khớp từng dòng** bảng trên (0 lệch); tổng giá **25**; tổng mở hết **23** (rẽ tính 1 nút) | script so bảng + vitest |
| AC-097-9-2 | SPRINT S97-17 | Màn Trấn Phái của Dược Sĩ | Mở (cờ `cls3` bật) | `[data-testid=talent-ring]` đúng **1**; số `[data-testid^=talent-node-]` = **13**; hình cây khác hình 5 cây nghề khác (AC-TP-2: 0 cặp cây cùng chuỗi cấu trúc) | e2e |
| AC-097-9-3 | AC-TP-19 · SPRINT S97-17 · PD-656 · S5 | `cls3` **tắt**, máy **chưa có** nhân vật Dược Sĩ | Mở Trấn Phái / nạp `talents.json` | Dữ liệu cây Dược Sĩ vẫn nạp, nhưng cây không hiện; 5 cây cũ y như 0.9.6. **Máy đã có nhân vật Dược Sĩ:** nhân vật đó vẫn chơi đủ, gồm cả cây Trấn Phái của nó (PD-697, không lấy mất gì của bé). (AC-TP-19 của TRAN-PHAI v1.07 viết `cls2`; áp với **`cls3`** theo PD-656; đồng bộ ở TRAN-PHAI v1.08, Mia) | vitest + e2e |
| AC-097-9-4 | PD-658 · TECH §11 Q-Ben-4 · A3 · bảng số mục 7 (Q-Kane-2) | Nút `loi1.*`, `loi2.1` (DÒNG) | Quét hiệu ứng | Mỗi nút chỉ đổi **tham số chiêu**; **0** nút có `laneId` / động cơ Lối trong `engines.json` (`git diff engines.json` = 0); có hiệu lực **không cần** động cơ Lối (`talentEffectsOf` tính nhánh `dir: 'L'` không `laneId`; thêm nhánh `alchemist` ở `lineFx`). `loi1.1` Độc Xa: `range` là **× (1 + 0,05)** của `rangeTiles` (δ **0,05** = +5 % tầm, **không** +0,5 ô; 7 → 7,35 ô, 6 → 6,3, 4 → 4,2; +50 % cũ vượt biên cấp 10 / 20 / 30 / 50) [TẠM]; `loi1.2` Độc Nảy: `jumps` +1 → `bounces` +1 của đạn nảy; `loi2.1` Độc Chồng: **không nút** thì mọi số như gốc; **có nút** thì chiêu Độc đặt lớp **mỗi lần dùng** được `poisonStacks` **+1** (trong trần 6), chiêu có nổ thì `burstAt` cũng **+1** (Độc Tích Lớp 3 → 4, Dịch Bùng Phát 5 → 6); vùng **tăng lớp dần** (có `poisonEveryMs`: Vạc Bong Bóng Lớn) **không đổi**; chiêu phụ Vạc Độc không nhận (AC-097-9-22). (δ 0,05 [TẠM]: Helen đo S97-23 xem bé có thấy được, không đổi đường) | vitest + `git diff engines.json` = 0 |
| AC-097-9-5 | SPRINT S97-17 · AC-TP-17 | Dược Sĩ ở cấp 10 / 20 / 30 / 40 | Đếm điểm | Điểm kiếm được theo lịch **2 / 3 / 3 / 4** (tổng 12); `earned ≤ 12`; 8 điểm đủ mở xong cấp 30; không kẹt điểm ở mốc 10 / 20 / 30 / 40 (còn ≥ 1 nút mở được cho mỗi mốc) | vitest |
| AC-097-9-6 | SPRINT S97-17 | Build **Độc Lan** | Mở lần lượt 5 nút | 8 điểm mở **đúng** 5 nút (Độc Xa, Độc Nảy, Vạc Độc, Độc Chồng, Vạc Rộng), mỗi nút qua đủ cổng cấp và Requires; không nút nào bị Excludes chặn; điểm còn lại = 0 | vitest + e2e |
| AC-097-9-7 | SPRINT S97-17 | Build **Thầy Thuốc** | Mở 5 nút | 8 điểm mở đúng 5 nút (Độc Xa, Độc Nảy, Vùng Hồi, Áo Trắng, Bước Thuốc), như trên | vitest + e2e |
| AC-097-9-8 | SPRINT S97-17 | Build **Ống Phun** | Mở 4 nút | 8 điểm mở đúng 4 nút (Ống Dài, Bình Nhanh, Bình Nổ, Độc Xa), như trên | vitest + e2e |
| AC-097-9-9 | PLAN 3.3 · PD-659 · TECH §11 Q-Ben-6 · bảng số mục 3.1 (Q-Kane-2) · TECH §11.4 B12a, B12b · Helen A3 · TECH §11.5 B2a, N1 | Nút `loi1.f1` Vùng Hồi (chiêu phụ hồi nhẹ) | Mở nút rồi dùng chiêu phụ | Chiêu phụ vào **kho chiêu** (cơ chế nút mang `skill`, `talentSkillsOf`); bé **gắn vào ô K / L / Space** như chiêu mở thêm; **không tự kích**, chưa gắn ô thì không dùng được. Hồi **theo nhịp 500 ms** trong 5 s cho bạn trong vùng (không tức thì); cấp 30, mana **22**, hồi chiêu **9000 ms**, tầm 2,5 ô; vùng quanh mình bán kính **160** (2,5 ô) trong 5 s, mọi bạn trong vùng (gồm mình, không tính pet). **Mỗi nhịp** gọi **một** lần `skillHeal` với dữ liệu `healTeamPct` = **0,01** (tỉ lệ `maxHp` cho MỘT lần hồi), và nhịp hồi **bỏ qua khoá 1 s** của Ấn Hồi (`ignoreLock` đặt **trong mã** `updateHealZones`, **không** phải trường dữ liệu của `talents.json`; như Hộ Thần; thiếu thì khoá nuốt nửa số nhịp): hồi `min(maxHp − hp, max(1, round(maxHp × 0,01)))`, **10 nhịp ≈ 10 % `maxHp`**; không hồi đầy máu một lần. **So khớp công thức (N1):** mỗi nhịp lượng hồi **đúng bằng** `min(maxHp − hp, max(1, round(maxHp × 0,01)))`, không có dung sai cố định; tổng 10 nhịp = 10 × `max(1, round(maxHp × 0,01))` khi bé thiếu máu đủ. Ví dụ: `maxHp` 100 → 1 HP mỗi nhịp = 10 HP (10 %); 200 → 2 HP = 20 HP (10 %); 150 → `round(1,5)` = 2 HP = 20 HP (13 %); 40 → `round(0,4)` = 0, sàn 1 HP mỗi nhịp = 10 HP (25 %, sàn 1 là chủ ý, không phải lỗi). **Bé ngã (`down`) và bé đầy máu: hồi 0.** **Chồng vùng (B12b):** nhịp vùng hồi chạy theo **mốc chung** `floor(time / 500)`, không theo pha riêng từng vùng (khác vùng độc đếm từ lúc đặt, TECH §11.5 B2a: có chủ ý); mỗi nhịp mỗi bé nhận **một** lần hồi với `pct` **lớn nhất** trong các vùng Vùng Hồi đang phủ bé, không cộng (2 Dược Sĩ, 2 vùng chồng: bé ở giữa nhận 10 % sau 5 s, không 20 %); một Dược Sĩ không tự chồng được (hồi chiêu 9 s > vùng 5 s); hồi khác nguồn (Hộ Thần, Ấn Hồi, hút máu) giữ đường riêng, không gộp. | vitest sim |
| AC-097-9-10 | AC-TP-2 · L6 | Rẽ `loi1.f0` / `loi1.f1` | Mở 1 nút trong cặp, thử mở nút kia | Bị chặn (Excludes); gỡ nút đã mở thì mở được nút kia; tẩy = gỡ khoá | vitest |
| AC-097-9-11 | AC-TP-18 | Nút nhánh **VŨ KHÍ** `vk1.*` / `vk2.*` / `vk3.*` | Tính chỉ số | Chỉ có hiệu lực khi cầm **đúng** loại (Bình Ném / Vạc Thuốc / Ống Phun Bong Bóng); cầm loại khác thì chỉ số y như chưa mở nút | vitest `characterStats` |
| AC-097-9-12 | AC-TP-18 | Mỗi loại trong 3 vũ khí | Quét cây | Mỗi loại có ≥ **1** nhánh vũ khí (`vk1`, `vk2`, `vk3`); cây có ≥ **1** nhánh HỖ TRỢ chung (`ht1`) có hiệu lực mọi vũ khí | vitest quét |
| AC-097-9-13 | AC-TP-12 · PD-604..609 | 3 build 8 điểm **và** 3 build 12 điểm | Đo Chiến lực | Lệch lớn nhất giữa 3 build **≤ 12 %** ở 8 điểm và 12 điểm; ghi số đo (ngưỡng hiện đo 5,2 % / 5,0 %) | vitest / bench QC |
| AC-097-9-14 | TP | Mọi nút có số [tạm], nhỏ và lớn (Bình Nổ `vk1.2` là nút **lớn**) | Quét `characterStats` | Hiệu ứng mỗi nút = tham số đúng cột "Hiệu ứng"; mọi nút kẹp trần chỉ số cây (không đụng số 4 nghề cũ) | vitest |
| AC-097-9-15 | SPRINT S97-17 · bài K-584 · A4 | `talents.json` Dược Sĩ | Quét nút | 0 giả định vũ khí nghề cũ (`sword` / `bow` / `hammer` / `wand`) trong nhánh Dược Sĩ (`grep` = 0 dòng); kiểm máy cùng AC-097-7-16 | vitest quét (grep) |
| AC-097-9-16 | SPRINT S97-17 | Bé đã chọn nút rồi đổi vũ khí / ô chiêu | Lưu và mở lại | Cây và ô chiêu giữ nguyên (save giữ); nghề cũ đọc cây của mình như 0.9.6 | vitest storage |
| AC-097-9-17 | SPRINT S97-05 | Icon 13 nút | Quét ma trận | Đủ **13** icon (thay emoji [tạm]); nút ≥ 44 px; bảng đo ma trận icon báo thiếu **0** | script quét |
| AC-097-9-18 | luật cứng 5 | Cây ở 667×375 và 932×430 | Mở | Không cuộn dọc; 13 nút ≥ 44 px; icon trước chữ | e2e |
| AC-097-9-19 | bỏ (v1.01) | — | — | **Bỏ ở v1.01** (trùng AC-097-10-12: khoá 🔒 giữa ván đo ở 10-12, A11). Giữ số để TC của Tiara truy vết. | — |
| AC-097-9-20 | TECH §11 Q-Ben-4 · bảng số mục 3 · A3 | Nút `loi1.2` Độc Nảy (`jumps` +1) | Cầm từng vũ khí, cast Độc Truyền Nhiễm | Dạng **a**: tối đa **4** quái nhận độc (3 + 1); dạng **c**: tối đa **3** (2 + 1); dạng **b** (Vạc, không nảy): nút **vô hiệu**, số quái như chưa mở nút | vitest sim × 3 |
| AC-097-9-21 | PLAN 0B.1 · A2 · bảng số mục 7 (Q-Kane-2) | Nút `vk3.1` Ống Dài, cầm Ống Phun | Đánh thường | Chùm **6** bong bóng (5 + 1; `spreadDeg` giữ 0,75 giữa hai viên nên 6 viên tỏa **3,75°** toàn phần) và `rangeTiles` × (1 + **0,05**) (δ = +5 %: đạn bay 4 → **4,2** ô **tính từ điểm bắn**, như AC-097-6-5) [TẠM]; hệ số trực tiếp của chiêu dạng c tăng 6 ÷ 5 (+20 %), vẫn trong biên (bảng số mục 7); cầm vũ khí khác: nút không có tác dụng (AC-097-9-11) | vitest sim |
| AC-097-9-22 | TECH §11 Q-Ben-6 · B7 · bảng số mục 3.1 (Q-Kane-2) · TECH §11.4 B11, B12c · Helen A2, B1 · TECH §11.5 B2a..B2d · bảng số v1.03 mục 3.1 | Nút `loi1.f0` Vạc Độc (chiêu phụ vùng độc nhẹ 5 s) | Mở nút rồi dùng chiêu phụ | Chiêu phụ vào kho rồi gắn ô K / L / Space, **không tự kích**; vùng độc chạy **5 s** theo nhịp 500 ms (`slow_zone` + tham số độc, `poisonEveryMs` / `poisonMax`); chịu trần lớp 6 (AC-097-2-5); cấp 30, mana **20**, hồi chiêu **8000 ms**, tầm 3 ô; vùng đặt cách người 1 ô, bán kính **128** (2 ô), thêm 1 lớp mỗi **1000 ms** **đếm riêng từ lúc đặt vùng** (lớp 1 ở +1000, lớp 2 ở +2000 ms; **không có lớp lúc đặt**; không theo mốc chung `floor(time / 500)`), tối đa **2** lớp (dưới ngưỡng nổ 3 của Độc Tích Lớp); tổng sát thương lên 1 quái đứng yên trong vùng hết 5 s, `defense` 0, **đo tới khi độc hết (+7000 ms), gồm độc chạy tiếp sau khi vùng tắt, không dừng đo ở +5000 ms**: **2,3** hệ số ATK ở mọi pha tung (đúng **12 nhịp** độc: 1 nhịp 1 lớp × 0,1 + 11 nhịp 2 lớp × 0,2; làm tròn 1 chữ số; 2,1 là thiếu 1 nhịp, không đạt). **Đo lớp theo mốc (bắt buộc, vì tổng không phân biệt được lớp đầu ở +0 hay +1000 ms):** `poisonStacks` = 0 ở [0, +1000) ms, = 1 ở [+1000, +2000) ms, = 2 từ +2000 ms, tính từ lúc đặt vùng. **Không làm chậm (B11):** dữ liệu chiêu ghi **`slowMul` = 1** (vắng `slowMul` thì `slow_zone` mặc định 0,5 là bản sai; không dùng 0,6); đo bằng đọc dữ liệu `loi1.f0` (`slowMul` = 1) và `slowAt` tại điểm trong vùng = 1 (tốc độ quái = gốc); chồng với vùng chậm khác (Vạc Bong Bóng Lớn, 0,45) thì `slowAt` = 0,45 (vùng Vạc Độc không chậm thêm, không bớt chậm); `fx` của vùng ghi rõ, ≠ `ice` (mặc định là băng). **Mốc độc khi ở trần (B12c):** (1) trần chung 6 lớp: **chiêu thường** (không phải nhịp vùng) áp độc khi quái đã 6 lớp thì **làm mới** `poisonUntil`, không thêm lớp (như AC-097-2-5); (2) trần **riêng** của vùng (`poisonMax` = 2): chỉ thêm lớp khi lớp hiện tại < 2; quái đã ≥ 2 lớp (**gồm quái đang 6 lớp**) đứng trong vùng thì nhịp vùng **không** làm mới mốc, nên lớp và `poisonUntil` **không đổi** qua các nhịp vùng tới khi hết (bản sai làm mới ở trần cho tổng khoảng 3,1, khác 2,3 nên vẫn đỏ; B2d). Ca đo không cần đặt vùng đúng bội 500 ms. | vitest sim |

### US-097-10 · Co-op và cờ ẩn khi chơi chung (J)

**Là** bé chơi nhóm, **tôi muốn** thấy bình buff của bạn Dược Sĩ và quái dính độc trên màn mình, **để** chơi cùng nhau mà không rối; **và là** bé không bật `?cls3`, **tôi muốn** màn của mình y như cũ, **để** không ai thấy nghề chưa mở.

Cờ `cls3` trong `hello.f`; snapshot thêm cờ độc `pz` (quái ánh lime `#B6F03C`) và dữ liệu buff, sau `cls3`; **byte snapshot `pz` ≤ 2 KB** (Ben xác nhận ở S97-02). Host chạy sim (độc / buff tính trên host); máy khác chỉ vẽ theo snapshot (TECH v1.03). Máy thiếu `cls3` **bị chặn rõ ràng** khỏi phòng có Dược Sĩ.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-10-1 | TECH v1.03 · SPRINT S97-18 · Helen A1 | Snapshot | Quái đang độc hoặc bé đang buff | Có `pz` cho quái đang độc và hạn buff cho bé đang buff, mỗi phần tử chỉ gửi khi hạn > 0; chỉ gửi khi phòng có `cls3`; byte của `pz` ≤ **2 KB** ở n = 6 bé × quái tối đa trong ván **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | vitest `src/net` (đo byte) |
| AC-097-10-2 | SPRINT S97-18 · Helen A1b | Host Dược Sĩ + 1 khách (Hộ vệ) | Dược Sĩ ném bình buff vào khách | Máy khách thấy **vòng buff** (hồng) và icon buff trên đầu mình; hiệu ứng buff có thật trên host (sát thương / tốc độ / def của khách đổi) **Điều kiện chạy (Helen A1b): kiểm sau commit C11** (cần snapshot `ab` / `pz`, TECH §11.4 bảng C11); không đổi hành vi. | e2e `coop` host + khách |
| AC-097-10-3 | SPRINT S97-18 · Helen A1b | Như AC-097-10-2 | Quái trúng độc | **Cả hai** máy thấy quái ánh lime `#B6F03C` + 💤 (quái thường / tinh anh) và bong bóng nổ; trừ máu đồng bộ theo nhịp host **Điều kiện chạy (Helen A1b): kiểm sau commit C11** (cần snapshot `ab` / `pz`, TECH §11.4 bảng C11); không đổi hành vi. | e2e `coop` |
| AC-097-10-4 | SPRINT S97-18 · PD-656 · PD-671 (O3) · Helen A1 | Máy **không có** `cls3` | Vào phòng đã có Dược Sĩ | Bị chặn rõ ràng: sảnh hiện **icon 🔒** trên ghế Dược Sĩ (bé chưa biết đọc: **không** thêm câu chữ, PD-671); không im lặng, không treo **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | e2e `lan_party` với 1 máy giả `cls3` tắt |
| AC-097-10-5 | SPRINT S97-18 · PD-671 · Helen A1 | Bé nghề Dược Sĩ | Vào phòng có máy **không** `cls3` | Sảnh khoá bé Dược Sĩ bằng icon 🔒 (không thêm chữ); các bé khác chơi bình thường **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | e2e `lan_party` |
| AC-097-10-6 | PD-656 · PD-640 · luật cứng 1 · Helen A1 | Host **tắt** `?cls3`, khách bật `?cls3` | Khách mở màn chọn nghề trong sảnh phòng | Khách **không** thấy / không chọn được Dược Sĩ (tính năng theo **giao** của mọi máy, như `cls2`); không hiện "Sắp có"; 4 thẻ như 0.9.6 **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | e2e `lan_party` |
| AC-097-10-7 | PD-656 · PD-640 · Helen A1 | Host **bật** `?cls3`, khách tắt | Khách vào phòng chưa có Dược Sĩ | Khách vào được; nhưng ghế Dược Sĩ **không** mở cho khách; nếu host chọn Dược Sĩ cho mình thì khách bị chặn theo AC-097-10-4 **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | e2e `lan_party` |
| AC-097-10-8 | PD-656 · TECH §5 · Helen A1 | Host chọn tính năng theo giao của mọi bé | Gửi tin `start` | Máy không có `cls3` **không bao giờ** nhận nghề / vũ khí / `pz` / buff lạ (0 tin `start` chứa `alchemist`, vũ khí Dược Sĩ tới máy cũ) **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | vitest `src/net`, `src/party` |
| AC-097-10-9 | PD-656 · PD-640 · Helen A1 | Hai cờ trộn: máy A `cls2` + `cls3`, máy B chỉ `cls2`, máy C chỉ `cls3` | Mở sảnh chung | Thẻ nghề mới hiện theo cờ của chính máy đó; phòng chỉ bắt đầu ván có nghề mới khi **mọi** máy có cờ tương ứng, thiếu thì khoá 🔒 và 0 tin `start` (PD-707); Sát Thủ cần `cls2` ở cả ba, Dược Sĩ cần `cls3` ở cả ba; không máy nào treo **Điều kiện chạy (Helen A1): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | vitest `src/party` + e2e |
| AC-097-10-10 | PD-666 · SPRINT S97-18 · Jarvis 31/12 (N2) | Phòng 2 Dược Sĩ | Cả hai ném bình buff lên cùng 1 bé | Cộng dồn kẹp **+30 %** theo AC-097-3-5 / 3-12 / 4-8 (+20 % + 20 % → +30 %); mỗi nguồn hạn riêng; icon buff ≤ 3 trên đầu mỗi bé. **Điều kiện chạy (N2): kiểm sau commit C11 (TECH mục 6, S97-18: `cls3ForParty` / `cls3HostLock`, sảnh 🔒, snapshot `ab` / `pz`);** trước C11 không bật `?cls3` trong phòng 2 Dược Sĩ có khách 0.9.6 hoặc bundle thật (R2). Không đổi hành vi. | vitest n = 2 + e2e |
| AC-097-10-11 | SPRINT S97-18 · Helen A1b | Tổ **3** bé có 1 Dược Sĩ | Vào ván | Ván chạy trọn từ Rừng tới Nhật Nguyệt không lỗi; buff / độc hoạt động; 0 lỗi console **Điều kiện chạy (Helen A1b): kiểm sau commit C11** (cần snapshot `ab` / `pz`, TECH §11.4 bảng C11); không đổi hành vi. | e2e `coop` (3 bé) |
| AC-097-10-12 | PD-638 · Helen A1b | Dược Sĩ ở ván nhóm | Mở Balo, đổi chiêu, đổi vũ khí, Trấn Phái giữa ván | Khoá 🔒 như 4 nghề cũ; đồ không tự mặc giữa ván **Điều kiện chạy (Helen A1b): kiểm sau commit C11** (cần snapshot `ab` / `pz`, TECH §11.4 bảng C11); không đổi hành vi. | e2e `coop` |
| AC-097-10-13 | SPRINT S97-18 | Mọi chỗ hiện nghề trong sảnh / HUD đội / thẻ thông tin / màn kết quả | Quét với bé Dược Sĩ | Hiện chân dung Dược Sĩ + màu nghề (PD-810; không đòi icon 🧪 hay chữ tên); 0 lỗi console; 0 chỗ rơi về nghề mặc định | e2e + quét console |
| AC-097-10-14 | bỏ (v1.01) | — | — | **Bỏ ở v1.01** (trùng AC-097-3-9: dự đoán bước đi đo ở 3-9, A11). Giữ số để TC của Tiara truy vết. | — |
| AC-097-10-15 | PD-659 (c) · PD-661 · SPRINT S97-16 | Bot đo cân bằng Dược Sĩ | Chạy ván bot **một mình** | Bot ném bình buff **≥ 1 lần** mỗi ván (một mình: dạng a / b rơi lên mình) và dùng chiêu Độc **≥ 1 lần**; 0 ngoại lệ; bench `BENCH=1` chạy xong; số đo chốt bằng **Chromium**, không chỉ headless (K-609). Chơi một mình: **buff không có thước đo riêng** (PD-661 ý 5) | vitest bot (≥ 4 test) + bench |
| AC-097-10-16 | PD-659 (c) | Bot ván 2–3 bé có bạn Dược Sĩ | Chạy | Bot **không** treo / ném lỗi khi trúng bình buff; 0 lượt kẹt do buff | vitest bot + bench |
| FC-097-10-17 | luật cứng 6 | Co-op Dược Sĩ | Quét | Không chiêu / hiệu ứng nào gây sát thương hoặc buff xấu lên bé khác; không chat chữ; không có nút emote (gỡ từ 0.6.0, IN-02; PD-713) | vitest quét + review PO |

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
| AC-097-11-4 | PD-659 (a) · A11 | Điểm gắn hình | Quét emoji [tạm] | **Bỏ ở v1.01** (trùng AC-097-11-1: cùng đo 0 hình tạm ở 10 điểm). Giữ số để TC truy vết. | — |
| AC-097-11-5 | PLAN 3.1 · G6 · A6 | Bé đang có buff (3 loại) | Xem màn mình và màn bạn | 3 buff có **3 icon khác nhau** (💪 Sức Mạnh, 👟 Chạy Nhanh, 🛡 Giáp); **tối đa 3 icon**; 0 số / chữ đếm ngược. Màu và kiểu vòng sáng / khiên / vệt: **Dom chốt ở S97-04** (Q-Dom-1), AC không cứng màu hồng | e2e ảnh chụp + vitest |
| AC-097-11-6 | PLAN 3.1 · luật cứng 6 · PD-671 (O1) · tiền lệ AC-096-12-6 | Icon buff, 💤, dấu độc | Giảm chuyển động bật | Tắt nhấp nháy; vòng / hạt ≤ **60** cùng lúc (ràng buộc hiệu năng điện thoại, nguồn: tiền lệ AC-096-12-6, **không** phải tính năng; Dom chỉnh số nếu đo khác); giữ khung đầu | e2e `prefers-reduced-motion` + vitest |
| AC-097-11-7 | bỏ (v1.01) | — | — | **Bỏ ở v1.01** (quét chữ "giết" gộp vào AC-097-12-7, A9). Giữ số để TC của Tiara truy vết. | — |
| AC-097-11-8 | SPRINT S97-16 | Ô chiêu Dược Sĩ (3 ô, K / L / Space cho phím; nút cảm ứng) | Xem ở 667×375 và 932×430 | Icon chiêu đúng; nút ≥ 44 px; không cuộn dọc; vùng an toàn `--sa-*` tôn trọng | e2e |
| AC-097-11-9 | PLAN 3.3 | Hạ quái bằng độc | Xem | Quái "ngất" rồi tan thành **đom đóm**; không máu, không đổi màu da, không chữ | e2e ảnh chụp + review Dom |
| AC-097-11-10 | SPRINT S97-05 | Dấu độc và 💤 trên quái; icon buff trên đầu bạn | Quét ma trận icon | Đủ **2** dấu (độc, 💤) + icon buff (3); thiếu **0**; bảng đo ma trận icon báo 0 thiếu | script quét |
| AC-097-11-11 | SPRINT S97-16 | Màn chơi Dược Sĩ ở 667×375 và 932×430 | Chụp | So mẫu Dom: ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh]; HUD không cuộn dọc | e2e ảnh chụp |
| AC-097-11-12 | SPRINT S97-06 | Hiệu ứng bong bóng nổ "bụp", vòng hồng buff, vệt hồng chạy nhanh, khiên hồng mờ | Giảm chuyển động bật | Mỗi hiệu ứng có khung atlas; giữ khung đầu; không nhấp nháy | e2e |
| FC-097-11-13 | luật cứng 6 | Toàn HUD Dược Sĩ | Quét | Không chat chữ, không dữ liệu cá nhân, không đếm ngược gây áp lực | review PO |

### US-097-12 · Điều kiện chung (cổng cho mọi thẻ 0.9.7 của Dược Sĩ)

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097-12-1 | luật cứng 2 · CLAUDE.md · A10, A11 | Mọi thẻ code | Sau mỗi bước | `npx vitest run src/sim/golden` đạt **35/35**, bitparity **3/3**; `git diff --stat v0.9.6 -- src/sim/golden` chỉ cho phép **đúng 1 dòng** kiểu dữ liệu ở `scenarios.ts:15` (thêm loại vũ khí Dược Sĩ vào map `WEAPON`, Jarvis duyệt, không phải tạo lại golden), mọi thứ khác = **0**; không tạo lại `src/sim/golden/*`. Đây là **cổng golden duy nhất**: các AC 2-9, 3-10, 5-6, 6-2 chỉ ghi phần riêng và dẫn về đây | lệnh máy |
| AC-097-12-2 | luật cứng 4 | Mọi thẻ code | Trước handoff | `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch; `src/sim` 0 `Math.random` / `Date.now` | lệnh máy |
| AC-097-12-3 | luật cứng 1 | Cờ `cls3` và `elements` | Phát hành 0.9.7 | Mặc định tắt trong `WorldOptions`; tắt cả hai = mọi hành vi 4 nghề cũ giống từng bit 0.9.6 (golden 3 ca n = 1) | golden + vitest |
| AC-097-12-4 | SPRINT-097 cổng phát hành | Hồi quy | Trước phát hành | Chỉ chạy phần bị ảnh hưởng (`vitest related`, `mobile_shell`, core, `coop`, `lan_party`); `npm run build` sạch; story 26/26 + contracts 26/26 (S97-21) | lệnh máy |
| AC-097-12-5 | PD-659 (b) · PD-661 · S97-23 | Bench cân bằng Dược Sĩ 5 vùng × **≥ 3 seed** mỗi ô, **Chromium**, 2 vòng (giữa Pha B, cuối) | Đo | Từng ngưỡng của `NGUONG-DO-NGHE-AN.md` (S97-09) ghi **Đạt / Không đạt**: **N4** bằng bot (cả nghề ≤ +20 %, mỗi vũ khí ≤ +30 % Pháp sư); **N5** (trung vị số hạ tối đa theo ô ≤ 3, Nhật Nguyệt ≤ 4); **N4-D** (gồm độc, sàn ≥ 60 % Pháp sư); **B-D** (chiêu + độc ≤ 70 % tổng). Luật nhiễu: một lượt vượt thì đo thêm 3 seed, vượt ≥ 2/6 = Không đạt, 1/6 = Đạt\*. Buff một mình không có thước riêng. Dược Sĩ không phá vòng sát thương Pháp sư > Xạ thủ (CLASS-IDENTITY); 0 lượt kẹt; số [TẠM] sửa theo PD ghi lại; nghề ẩn dưới cờ không chặn phát hành (tiền lệ K-634) | bench Tester (Helen) |
| AC-097-12-6 | luật cứng 5 | Mọi màn mới (thẻ nghề, cây, HUD) | 667×375 và 932×430 | Không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động | e2e `x1-matrix` mở rộng |
| AC-097-12-7 | luật cứng 6 · A9 | Mọi chuỗi và hiệu ứng mới (thẻ nghề, HUD, tên chiêu, mô tả, tên tệp) | Quét | 0 chữ "giết" (không phân biệt hoa thường; **nơi quét duy nhất**, AC-097-1-7 và 11-7 dẫn về đây); 0 chat chữ; 0 PvP; 0 hộp may rủi mới; 0 streak | vitest quét + review PO |
| AC-097-12-8 | PD-659 (a) · SPRINT S97-25 | Phát hành | Trước tag | **0 hình tạm** (AC-097-11-1); Mia không nhận hình tạm ở bản phát hành; Jarvis xem ảnh 10 điểm | review PO |
| AC-097-12-9 | PD-659 (b) · S97-24 | Phát hành | Soát độc lập diff (lần 2) | Báo cáo của Ben ghi riêng **thứ tự buff / đỡ đòn** (AC-097-4-2, 4-3) và 3 đường boss (AC-097-4-4); 0 lỗi Cao chưa xử lý | báo cáo Ben |
| AC-097-12-10 | PD-659 (d) | Mỗi lần đổi số hoặc đổi AC trong file này | Sửa | Mục Lịch sử liệt kê **AC / TC bị kéo theo**; cổng "= 0 dòng" ghi ngoại lệ `tệp:dòng` | review BA + QC |
| AC-097-12-11 | PD-705 · luật an toàn trẻ | Mô tả chiêu, đồ, thẻ nghề Dược Sĩ | Đọc | Không chuỗi nào bảo bé tự uống: `kit_alchemist_yduoc_10.desc` kết bằng «(một mình thì dùng cho mình).»; 0 chữ «tự uống» trong `src/content/data` | vitest quét chuỗi + review PO |

---

## 5. Câu hỏi: đã chốt, đã trả lời, còn mở

v1.01: 8 câu Q-PO đã chốt ở PD-666..670; 7 câu Q-Ben đã trả lời ở `TECH-DUOC-SI-097.md` v1.02 mục 11.1; Q-Kane-1 đã trả lời bằng `DUOC-SI-SKILL-NUMBERS.md` v1.01. Còn mở: 1 câu cho Mia (Q-PO-9), 1 cho Kane (Q-Kane-2), 3 cho Dom (Q-Dom-1..3). **v1.02: Q-Kane-2 đã đóng** (bảng số v1.02); còn mở 1 cho Mia, 3 cho Dom, 2 chỗ chờ Ben (B11, B12). **v1.03: B11, B12 đã đóng** bằng TECH v1.03 mục 11.4; còn mở 1 cho Mia, 3 cho Dom, 1 cho Ben (Q-Ben-8, B2). **v1.04: Q-Ben-8 đã đóng** bằng TECH v1.04 mục 11.5 B2a; còn mở 1 cho Mia, 3 cho Dom, 0 cho Ben. Mặc định TẠM dưới đây đã được dùng để viết AC ở mục 4; đổi thì BA sửa AC theo cột "AC kéo theo".

**Cho Mia (PO)**

| # | Câu (nghĩa lời thường) | Trạng thái v1.01 | AC kéo theo nếu đổi |
|---|---|---|---|
| Q-PO-1 | Chọn `?cls3` có kéo theo `?cls2` (Sát Thủ) không? | **Đã chốt (PD-670):** độc lập (G1) | AC-097-1-2, 1-3, 1-4, 1-6, 10-9 |
| Q-PO-2 | Bình buff có tự nhắm bạn gần nhất không? | **Đã chốt (PD-668):** dạng a ném tới 1 bạn gần nhất, hết bạn thì lên mình; b vùng quanh mình; c chùm; bỏ "vùng nổ tại điểm rơi" (G10) | AC-097-3-1, 3-2, 3-14, 7-4 |
| Q-PO-3 | Trần lớp độc mỗi quái và trần độc mỗi giây? | **Đã chốt (PD-667):** trần **6 lớp**; trần độc mỗi quái mỗi giây 1,2 × ATK (bảng số mục 7) | AC-097-2-5, 2-7, 7-6, 7-10 |
| Q-PO-4 | Độc có làm **boss** chậm / 💤 không? | **Đã chốt (PD-670):** không; boss chỉ nhận độc có trần; tinh anh nhận đủ (G5) | AC-097-2-4, 7-3, 7-8 |
| Q-PO-5 | Phước Vô Tận: trần bao nhiêu, mạnh theo cách nào? | **Đã chốt (PD-669):** +6 % sát thương và giáp mỗi bạn (dạng b 5 %), tối đa 5 bạn = +30 %; tính cả mình, không pet; n = 5 và n = 6 đều +30 % | AC-097-7-9 |
| Q-PO-6 | Mưa Thuốc Thần buff loại nào? | **Đã chốt (PD-669):** cả 3 loại, mỗi loại +15 % 5 s (b 12 %, c 3,5 s), kẹp +30 % cùng bình đơn | AC-097-7-11 |
| Q-PO-7 | Thưởng bộ 6 món: Pháp Chế +8 %? Thầy Thuốc có thưởng hệ không? Áp boss không? | **Đã chốt (PD-670):** Pháp Chế +8 % `elementDamage` (chỉ khi `elements` bật), Thầy Thuốc không có, **áp cả boss** | AC-097-8-5, 8-7 |
| Q-PO-8 | Chốt G3, G11, G13 | **Đã chốt (PD-670):** G3 chốt từ PD-657; G11, G13 nhận; Ben xác nhận G13 (S97-02) | AC-097-1-1, 1-8, 1-9, 1-10, 6-1, 6-6 |
| **Q-PO-9** (mới) | Ba chiêu Y dược dạng c (Ống Phun, chùm) khi **chơi một mình** không có bạn trong chùm: không có tác dụng. PD-668 chỉ nói dạng a rơi lên mình. Chấp nhận? | **Mở.** Mưa Thuốc Thần dạng c ngoài câu này: là vùng, tự nhận (v1.11, AC-097-7-11). Mặc định TẠM: giữ (Ben B5: "dạng c một mình không có tác dụng"); AC-097-3-14. PO ký "Default-in-force" hoặc đổi (đổi thì sửa AC-097-3-2, 3-14, 7-4, 7-7) | AC-097-3-2, 3-14, 7-4, 7-7 |

**Cho Ben (Tech Lead)**: tất cả **đã trả lời** ở `TECH-DUOC-SI-097.md` v1.02 mục 11.1

| # | Câu | Trả lời của Ben (tóm tắt) → AC |
|---|---|---|
| Q-Ben-1 | Mã `ClassId`, vũ khí, cờ, `SAVE_VERSION` | `alchemist`; `flask` / `cauldron` / `bubbler`; `cls3`; 4 → 5 → AC-097-1-1, 1-8..1-10, 6-1 |
| Q-Ben-2 | Buff một hạn hay mỗi loại một hạn | Mỗi loại một danh sách nguồn (ghế × chiêu), đọc = min(0,30, tổng còn hạn) → AC-097-3-5, 3-6, 3-12 |
| Q-Ben-3 | Bảng mọi đường `takeHit` | Bảng D1..D18 → AC-097-4-5 |
| Q-Ben-4 | Nút DÒNG không cần động cơ Lối; `jumps` áp chiêu nào | Có hiệu lực; `jumps` → `bounces` (dạng a, c); `range` là × (1 + δ) → AC-097-9-4, 9-20 |
| Q-Ben-5 | Giáp dựng thế nào | `def` × (1 + g) trong `mitigate`, sau cờ đỡ đòn, trước `mul` → AC-097-3-4, 4-3 |
| Q-Ben-6 | Chiêu phụ nút rẽ kích bằng gì | Chiêu phụ vào kho, bé **gắn ô** K / L / Space, không tự kích → AC-097-9-9, 9-22 |
| Q-Ben-7 | Dùng lại nền `cls2` cho `cls3` | Dùng lại được; golden không đụng trừ `scenarios.ts:15` → AC-097-12-1 |
| Q-Ben-8 (v1.03) | Pha nhịp vùng độc / hồi: mốc 1000 ms (Vạc Độc, Vạc Bong Bóng Lớn) bám mốc chung `floor(time / 500)` hay tính từ lúc đặt vùng (Helen B2) | **Đã trả lời (v1.04, TECH §11.5 B2a, Jarvis 31/12):** vùng độc đếm riêng từ lúc đặt, không theo mốc chung (mốc chung chỉ cho vùng hồi, B12b); gỡ [TẠM-B2]; mặc định 65 % cũ sai → AC-097-9-22, 9-9, 7-8 |
| B11, B12a..c (số Kane v1.02) | Vạc Độc không chậm; Vùng Hồi hồi tròn, chồng vùng; mốc độc ở trần | **Đã trả lời** (TECH v1.03 mục 11.4) → AC-097-9-22, 9-9, 7-8 |
| B1..B10 (số Kane) | Hành vi 💤, độc, nảy, nổ, người nhận, tốc độ, vạc độc, đòn thường, hệ, đếm bạn | Đã vào AC-097-2-1, 2-3, 2-6, 3-1, 3-3, 7-5, 7-6, 7-9, 7-10, 6-1 |

**Cho Kane (BA) / Dom / Heather**

| # | Câu | Trạng thái v1.01 |
|---|---|---|
| Q-Kane-1 | 30 ô `weaponSkills` | **Đã trả lời** bằng `DUOC-SI-SKILL-NUMBERS.md` v1.01 (số [TẠM], Helen đo S97-23) |
| **Q-Kane-2** | Bảng số chưa có dòng cho nút cây: số lớp / bán kính của chiêu phụ Vạc Độc (`loi1.f0`), tổng hồi mỗi nhịp của Vùng Hồi (`loi1.f1`); và δ của `loi1.1` Độc Xa và `vk3.1` Ống Dài (+50 % vượt biên, Ben Q-Ben-4) | **Đã trả lời (v1.02)** bằng `DUOC-SI-SKILL-NUMBERS.md` v1.02 mục 3.1 (Vạc Độc: mana 20, 8000 ms, tầm 3, bán kính 128, tối đa 2 lớp, tổng 2,2; Vùng Hồi: mana 22, 9000 ms, bán kính 160, hồi 1 % `maxHp` × 10 nhịp = 10 %) và mục 7 (δ **0,05**). Còn [TẠM-B11] (vùng không chậm) và [TẠM-B12] (`healTeamPct`, chồng vùng) chờ TECH v1.03 (Ben, K-673); AC 9-4, 9-9, 9-21, 9-22 đã điền số |
| Q-Dom-1 | Màu nghề `--class-color`; kích thước icon buff; kiểu vòng sáng 3 buff | **Mở** (Dom chốt ở S97-04); AC-097-11-5 chỉ kiểm 3 icon khác nhau |
| Q-Dom-2 | Bộ 26 mẫu có quá lớn không | **Mở** (Dom báo cỡ ở S97-04) |
| **Q-Dom-3** (mới) | Dược Sĩ có 2 giới không (review A5)? | **Mở.** AC-097-1-12: 18 hình mỗi giới × số giới Dom chốt |

## 6. Bảng xử lý review v1.01 (K-251231-662)

Quy ước: **Đã sửa** · **Không sửa** (kèm lý do) · **Chuyển** (sang ai). Số AC: đổi 59, thêm 7, bỏ 6; AC cũ giữ mã, AC bỏ ghi "bỏ" (không xoá số), AC mới đánh số tiếp.

### 6.1 34 phát hiện của `REVIEW-US-097-DUOC-SI.md` (Kane)

| # | Mức | Trạng thái | Chỗ sửa / lý do |
|---|---|---|---|
| C1 | Cao | Đã sửa | AC-097-7-3 tách a / b / c: mana 14 / 16 / 16, hồi chiêu 4000 / 4400 / 4500 ms, vùng 64 / 144 / chùm tầm 4 |
| C2 | Cao | Đã sửa | AC-097-7-4, 7-7: bỏ "số buff giống nhau"; b +16 % 6 s, c +20 % 4,2 s; Chạy Nhanh, Giáp theo dạng |
| C3 | Cao | Đã sửa | Trần lớp **6** (PD-667): AC-097-2-5, 2-7, 7-6, 7-10, Q-PO-3, G12 |
| C4 | Cao | Đã sửa | Cộng dồn kẹp +30 % (PD-666): G6, AC-097-3-5, 4-8, 7-11, 10-10; **thêm** AC-097-3-12 (bảng n = 1 / 2 / 3), AC-097-3-13 (K-393 lấy lớn nhất) |
| C5 | Cao | Chuyển (Kane, Ben) | Lỗi nằm ở bảng số: Kane đã sửa ở v1.01, Ben chốt `def` × (1 + g) (Q-Ben-5). US vốn đúng; chỉ ghi G9 chốt, AC-097-3-4, 4-3 thêm công thức và ca đo |
| C6 | Cao | Đã sửa | Bình a ném 1 bạn gần nhất, b vùng quanh mình, c chùm (PD-668): G10, AC-097-3-1, 3-2, 7-4; thêm AC-097-3-14 (dạng c một mình) |
| C7 | Trung | Đã sửa | AC-097-7-5: tối đa 3 quái **gồm** quái đầu (a 3 / b không nảy / c 2); nảy lúc đạn trúng (G18) |
| C8 | Trung | Đã sửa | AC-097-7-6: 2 lớp mỗi lần, nổ ở ≥ 3 lớp, lớp về 0 |
| C9 | Trung | Đã sửa | AC-097-7-8 tách a / b / c: vùng 256 / 224 / 192, 34 / 36 / 36 mana, chu kỳ lớp 1000 / 1200 / 1200 ms (v1.04: 950 / 1150 / 1150 ms, mục 6.8), tối đa 6 / 5 / 5 |
| C10 | Trung | Đã sửa | AC-097-7-11: +15 % mỗi loại 5 s (b 12 %, c 3,5 s), Q-PO-6 chốt |
| C11 | Trung | Đã sửa | AC-097-7-10: mỗi quái ≤ 1 lần **và** tổng ≤ 3 lần nổ mỗi lần dùng, gồm lần đầu (v1.06); bán kính 192 × 3,5 |
| C12 | Trung | Đã sửa | AC-097-7-9: +6 % mỗi bạn (b 5 %), tối đa 5 = +30 %; ca n = 1, 2, 5, 6; không tính pet |
| C13 | Thấp | Đã sửa | AC-097-7-2: 15 ô Y dược sát thương "—", 30 / 30 ô có tầm > 0 |
| C14 | Thấp | Đã sửa | AC-097-6-3..6-6: Bình Ném tầm 6 ô; số `damageMul`, `windupMs`, `recoverMs`; ghi chú ngoài biên cho Helen ở 6-4, 6-5 |
| S1 | Trung | Đã sửa | Luật cứng 8 viết lại theo nhãn PD-659 (a)..(e); AC-097-10-6..10-9 đổi gốc thành PD-656 + PD-640; cờ ẩn co-op gỡ khỏi chữ "3 cổng" |
| S2 | Trung | Đã sửa | Nguồn thêm PD-661, PD-666..673 (v1.77); AC-097-12-5 dẫn N4, N5, N4-D, B-D, 3 seed, luật nhiễu; AC-097-10-15 ghi buff một mình không thước riêng |
| S3 | Trung | Đã sửa | AC-097-5-9: đo máy `enemies.json` 0 trường `element` |
| S4 | Thấp | Đã sửa | Q-PO-8 ghi "G3 đã chốt PD-657" (mục 5) |
| S5 | Thấp | Đã sửa | AC-097-9-3 ghi AC-TP-19 áp với `cls3` (PD-656); Mia đồng bộ TP v1.08 (Chuyển Mia, việc ngoài US) |
| A1 | Trung | Đã sửa | Mọi "dữ liệu" thiếu số đã thay bằng số hoặc hàng bảng số (xem 6.4); còn 2 chỗ chưa có số trong bảng: Q-Kane-2 |
| A2 | Trung | Đã sửa | AC-097-6-5 (5 bong bóng khi chưa mở Ống Dài, 6 khi mở) + **thêm** AC-097-9-21 |
| A3 | Trung | Đã sửa | AC-097-9-4, **thêm** AC-097-9-20: Độc Nảy áp dạng a (+1 → 4 quái), c (3 quái); dạng b vô hiệu |
| A4 | Trung | Đã sửa | AC-097-7-16, 9-15: gỡ "luật cứng 14", kiểm bằng `grep` = 0 |
| A5 | Thấp | Chuyển (Dom) | AC-097-1-12 viết theo số giới Dom chốt; Q-Dom-3 |
| A6 | Thấp | Chuyển (Dom) | AC-097-11-5 chỉ kiểm 3 icon khác nhau, ≤ 3; màu do Dom (Q-Dom-1) |
| A7 | Thấp | Đã sửa | AC-097-8-7: áp cả boss, đo vitest (×1,08) |
| A8 | Trung | Đã sửa | **Bỏ** AC-097-2-8 (giữ AC-097-11-9) |
| A9 | Thấp | Đã sửa | AC-097-12-7 là nơi quét "giết" duy nhất; AC-097-1-7 chỉ còn ≤ 12 từ; **bỏ** AC-097-11-7 |
| A10 | Thấp | Đã sửa | AC-097-12-1 là cổng golden duy nhất; AC-097-2-9, 3-10, 5-6, 6-2 chỉ ghi phần riêng và dẫn về 12-1. Không đổi AC-097-4-9, 7-15, 8-9, 9-3, 12-3 (mỗi cái kiểm phần riêng khác golden: bảng chỉ số 4 nghề cũ, kho chiêu, bảng rơi, cây, cờ mặc định) |
| A11 | Thấp | Đã sửa | **Bỏ** AC-097-10-14 (giữ 3-9), AC-097-9-19 (giữ 10-12), AC-097-6-11 (giữ 12-1), AC-097-11-4 (giữ 11-1) |
| A12 | Trung | Đã sửa | AC-097-4-5: bảng Ben D1..D18 đã có; mỗi dòng ≥ 1 test, đếm máy ≥ 18 |
| O1 | Thấp | Đã sửa | AC-097-11-6: giữ 60 hạt, ghi nguồn "tiền lệ AC-096-12-6" (PD-671) |
| O2 | Thấp | Đã sửa | AC-097-1-9: bỏ chuỗi migrate 3, 2 (PD-671); chỉ 4 → 5 |
| O3 | Thấp | Đã sửa | AC-097-10-4, 10-5: chỉ icon 🔒, bỏ lời nhắc chữ (PD-671) |

### 6.2 6 điểm mơ hồ của Tiara (`TC-097-DUOC-SI.md` mục 4.3)

| # | AC | Trạng thái | Chốt thế nào |
|---|---|---|---|
| 1 | AC-097-2-1 | Đã sửa | Nhịp độc đầu **T0 + 500 ms**, tại T0 không trừ; nhịp k tại T0 + 500k; thêm lớp không dời nhịp (G16, AC-097-2-13). TC 2-1 đo 10 nhịp, 0 nhịp ở T0 |
| 2 | AC-097-3-1 | Đã sửa | Đo **tâm–tâm**; bằng đúng bán kính thì nhận, +1 px thì không (G17) |
| 3 | AC-097-4-3 | Đã sửa | Công thức tay: `mitigate(atk, def × (1 + g))` sau cờ đỡ đòn, trước `mul`; ca `def` 10 → giảm ≈ 4 %, `def` 60 → ≈ 12 % (Ben Q-Ben-5) |
| 4 | AC-097-7-5 | Đã sửa | Nảy **lúc đạn trúng**, không theo nhịp, không khi chết (G18, Ben B3). TC 7-5 đo một nhánh |
| 5 | AC-097-10-4 | Đã sửa | Chỉ icon 🔒, không có chữ để đếm (PD-671) |
| 6 | AC-097-5-7 | Đã sửa | ▲ ▽ là **hình**, không tính là chữ; 0 chữ, 0 số |

### 6.3 Quyết định khác đã vào US

| Nguồn | Nội dung | Chỗ sửa |
|---|---|---|
| Jarvis 31/12 | Buff Dược Sĩ gặp vật bổ trợ K-393 cùng loại: **lấy lớn nhất**, không nhân (Ben đề xuất, TECH §11 Mia-1) | G6; **AC-097-3-13** (ca 0,30 vs 0,20 → 0,30; tốc độ 0,25 vs 0,30 → 0,30; K-393 tắt → 0,20) |
| TECH §11 (Ben) | 17 câu: Q-Ben-1..7, B1..B10 | Mục 5, AC-097-1-1, 2-1, 2-3, 3-1, 3-3, 3-4, 4-3, 4-5, 6-1, 7-5, 7-6, 7-9, 9-4, 9-9 |
| PD-670 | Nhận Q-PO-1, 4, 7, 8 | Mục 5, G1, G3, G11, G13 |
| Giáp / T4 | `US-097-GIAP-T4.md` (K-669) | **Không sửa** (ngoài phạm vi thẻ này) |

### 6.4 Rà "dữ liệu" (A1)

Mỗi chỗ viết "dữ liệu" nay có số hoặc trỏ ô: lớp độc, nhịp, chậm, trần độc (AC-097-2-x); tầm, bán kính, thời gian từng dạng (AC-097-3-x, 7-x); đòn thường (AC-097-6-3..6-6). Chỗ còn lại dùng chữ "dữ liệu" theo nghĩa **tệp dữ liệu** (`talents.json`, `combat.json`), không phải số thiếu. Hai chỗ thiếu số vì bảng số chưa có dòng, đã ghi Q-Kane-2: AC-097-9-9 (tổng hồi mỗi nhịp Vùng Hồi), AC-097-9-22 (số lớp / bán kính Vạc Độc). **v1.02: đã điền cả hai** (bảng số v1.02 mục 3.1).

### 6.5 Tổng

AC đổi **59**, thêm **7**, bỏ **6**. 34 phát hiện review: 31 Đã sửa, 3 Chuyển (C5: Kane / Ben; A5, A6: Dom), 0 Không sửa. 6 / 6 điểm Tiara đã chốt. 6 / 6 phát hiện Cao (C1..C6) đã xử lý (C5 là sửa ở bảng số + công thức Ben, US ghi chốt).

### 6.6 Sửa v1.02 theo `DUOC-SI-SKILL-NUMBERS.md` v1.02 (K-251231-675)

Quy ước như trên. Mã AC giữ nguyên, không bỏ AC nào, không thêm AC mới. AC đổi **17**: 3-1, 3-14, 6-5, 6-7, 7-2, 7-3, 7-4, 7-5, 7-6, 7-7, 7-8, 7-9, 7-10, 9-4, 9-9, 9-21, 9-22.

| AC | Đổi | Nguồn (bảng số v1.02) |
|---|---|---|
| 9-4, 9-21 | δ tầm Độc Xa và Ống Dài **0,5 → 0,05** (+50 % vượt biên cấp 10 / 20 / 30 / 50; 7 → 7,35, 6 → 6,3, 4 → 4,2) [TẠM]; ghi lại ở bảng nút 9-x (`loi1.1`, `vk3.1`) | mục 7 (Q-Kane-2) |
| 9-9 | điền Vùng Hồi: mana 22, 9000 ms, bán kính 160, hồi 1 % `maxHp` × 10 nhịp = 10 %; [TẠM-B12] chồng vùng lấy lớn nhất | mục 3.1, B12 |
| 9-22 | điền Vạc Độc: mana 20, 8000 ms, tầm 3, bán kính 128, tối đa 2 lớp, tổng 2,2, không chậm [TẠM-B11] | mục 3.1, B11 |
| 3-1, 3-14, 7-4, 7-7, 7-9 | chùm buff (dạng c) `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM] | mục 7 (K1) |
| 6-5, 6-7, 7-3, 7-5, 7-6, 7-10 | chùm độc và đòn thường Ống Phun tỏa ≤ 3° (cách ghi `spreadDeg` sửa ở mục 6.10); chỉ bong bóng giữa mang độc (7-3, 7-5, 7-6, 7-10 dạng c). 7-10 do BA áp cùng luật theo ghi chú K1 ("30c, 50c") | mục 7 (K1) |
| 7-6, 7-10 | thêm số combo đủ nổ và số một lần dùng (2,6 / 2,5 / 2,6; 3,0 / 2,8 / 2,8) | mục 3 (K3) |
| 7-8 | Vạc Bong Bóng Lớn: tổng theo lớp **9,0 / 7,4 / 7,4** (tham số 1000 / 1200 ms, tối đa 6 / 5 lớp giữ; v1.04: 8,9 / 7,4 / 7,4, nhịp 950 / 1150 ms, mục 6.8) | mục 1, 3 (K4) |
| 7-2 | trỏ bảng số v1.02 | v1.02 |

Ghi chú: Kane ghi "7-4 / 7-6 (số 1 lần dùng)"; hàng 7-4 là Bình Sức Mạnh (buff, không có số một lần dùng) nên 7-4 chỉ đổi góc chùm (`spreadDeg` 60, nửa góc 30°); số một lần dùng đặt ở 7-6 và 7-10. Luật K-393 lấy lớn nhất đã có ở 3-13 (không đổi). Q-Kane-2 đóng; B11, B12 chờ TECH v1.03 (Ben, K-673; chưa có trên nhánh lúc sửa).

**TC của Tiara bị kéo theo** (`Docs/qa/TC-097-DUOC-SI.md`, nhánh `docs/tc-093`): mọi TC mang mã 3-1, 3-14, 6-5, 6-7, 7-2, 7-3, 7-4, 7-5, 7-6, 7-7, 7-8, 7-9, 7-10, 9-4, 9-9, 9-21, 9-22 (sửa kỳ vọng theo bảng trên); riêng TC 7-12-01..30 (so bảng 30 ô) đổi đích sang bảng số v1.02, thêm kiểm 2 hàng mục 3.1. Không bỏ AC nào nên không TC nào phải đánh "bỏ".

### 6.7 Sửa v1.03 theo TECH v1.03 mục 11.4 và `REVIEW-TC-097-V102.md` (K-251231-682)

Quy ước như trên. Mã AC giữ nguyên, **không thêm, không bỏ** (tổng 163 giữ). Không đổi hành vi ngoài TECH 11.4. AC đổi **16**: 7-8, 9-9, 9-22 (nội dung) và 3-9, 6-8, 10-1..10-9, 10-11, 10-12 (chỉ thêm điều kiện chạy).

| AC | Đổi | Nguồn |
|---|---|---|
| 9-22 | B11: `slowMul` = 1 (vắng = 0,5 là bản sai; bỏ 0,6), đo `slowAt` = 1, chồng vùng chậm thì giữ 0,45, `fx` ≠ `ice`; B12c ghi **ngay trong AC** (trần chung 6 làm mới, trần riêng `poisonMax` 2 không làm mới; không thêm AC mới theo quyết định Jarvis); gỡ [TẠM-B11] | TECH 11.4 B11, B12c; Helen A2, B1 |
| 9-9 | B12a: mỗi nhịp `max(1, round(maxHp × 0,01))`, 10 nhịp, `ignoreLock`, sai số ≤ 5 HP (ví dụ 100 / 150 / 40); bé ngã và đầy máu hồi 0 (TECH nói rõ, không cần [TẠM]); B12b: chồng vùng lấy lớn nhất, mốc chung 500 ms; gỡ [TẠM-B12] | TECH 11.4 B12a, B12b; Helen A3 |
| 7-8 | thêm luật trần riêng B12c cho Vạc Bong Bóng Lớn (a 6, b / c 5: không làm mới mốc ở trần riêng) | TECH 11.4 B12c; Helen B1 |
| 9-22, 9-9, 7-8 | **[TẠM-B2: theo mốc chung]** nhịp vùng bám `floor(time / 500)`; hỏi Ben ở Q-Ben-8 (độ tin cậy 65 %, theo Helen); ca 2,2 đặt vùng đúng bội 500 ms | Helen B2 |
| 6-8, 10-1, 10-4..10-9 | thêm **điều kiện chạy: kiểm sau commit C11** (Helen A1) | Helen A1; TECH mục 6 (C11), `REVIEW-C1C2` R2 |
| 3-9, 10-2, 10-3, 10-11, 10-12 | như trên, điều kiện nhẹ hơn: cần snapshot `ab` / `pz` (Helen A1b) | Helen A1b; TECH 11.4 bảng C11 |

Ghi chú: Helen liệt kê thêm TC chéo X-7, X-8 (kéo theo 10-4..10-9), X-11 (3-9), X-15 (10-2, 10-3, 10-11, 10-12): TC chéo không có mã AC riêng, sửa theo AC mẹ. Helen B3, C1..C3 chỉ ở TC, không thuộc BA.

**TC của Tiara bị kéo theo** (`Docs/qa/TC-097-DUOC-SI.md`, nhánh `docs/tc-093`):
- Nội dung (sửa kỳ vọng): **TC 9-22** (đo `slowMul` = 1 / `slowAt` = 1, không còn 0,6, ca B12c: 2 lớp đứng trong vùng, lớp và `poisonUntil` không đổi; ca chồng vùng chậm 0,45; đặt vùng bội 500 ms), **TC 9-9** (bỏ "sai số 0": `maxHp` 100 / 200 đo 10 %, dung sai ≤ 5 HP cho `maxHp` lẻ, ca `maxHp` nhỏ theo `max(1, round(...))`, `healTeamPct` = 0,01, `ignoreLock` = true, bé ngã = 0, bé đầy máu = 0, 2 Dược Sĩ chồng vùng = 10 %), **TC 7-8** (thêm ca 6 / 5 / 5 lớp không làm mới mốc).
- Điều kiện "chạy sau C11": TC 6-8, 10-1, 10-4, 10-5, 10-6, 10-7, 10-8, 10-9, X-7, X-8 (A1); TC 3-9, 10-2, 10-3, 10-11, 10-12, X-11, X-15 (A1b, Tiara xác định TC nào cần `pz`).
- Nhãn: TC 9-9, 9-22 gỡ [TẠM-B12], [TẠM-B11], thêm [TẠM-B2] (Q-Ben-8); TC 7-8 thêm [TẠM-B2]. Số nhãn có thể đổi, Tiara đếm lại.

### 6.8 Sửa v1.04 theo TECH v1.04 mục 11.5, bảng số v1.03 và quyết định Jarvis 31/12 (K-251231-688)

Quy ước như trên. Mã AC giữ nguyên, **không thêm, không bỏ** (tổng 163 giữ). AC đổi **4**: 7-8, 9-9, 9-22 (nội dung) và 10-10 (chỉ thêm điều kiện chạy).

| AC | Đổi | Nguồn |
|---|---|---|
| 9-22 | B2: lớp ở +1000 / +2000 ms từ lúc đặt, không lớp lúc đặt, không theo mốc chung; tổng **2,2 ± 0,1** (2,1–2,3); thêm ca đo `poisonStacks` 0 / 1 / 2 theo mốc; bản sai làm mới ở trần = 2,9 / 3,1 (thay "~3,8"); bỏ ca "đặt vùng đúng bội 500 ms"; gỡ [TẠM-B2] | TECH 11.5 B2a..B2d; bảng số v1.03 mục 3.1 |
| 7-8 | B2 + D1: nhịp a **950 ms**, b / c **1150 ms** (đếm riêng từ lúc đặt, không lớp lúc đặt, mốc trùng lúc tắt bỏ); giữ trần 6 / 5 / 5 lớp; tổng **8,9 / 7,4 / 7,4** (thay 9,0; bỏ tách 4,2 + 4,8 và 3,6 + 3,8 vì không còn nguồn), thêm công thức; thêm ca đo `poisonStacks` theo mốc; gỡ [TẠM-B2] | TECH 11.5 B2e, B2f (D1); bảng số v1.03 mục 3; Jarvis 31/12 D1 |
| 9-9 | N1: so khớp đúng `max(1, round(maxHp × 0,01))` mỗi nhịp, **bỏ** câu dung sai cố định "≤ 5 HP" (với `maxHp` nhỏ lệch tới 10 HP do sàn 1); sửa ví dụ `maxHp` 40 (sàn 1 HP = 10 HP = 25 %, chủ ý); nêu rõ vùng hồi theo mốc chung, khác vùng độc; gỡ [TẠM-B2] | Jarvis 31/12 N1; TECH 11.4 B12a, B12b; TECH 11.5 B2 (ý cuối) |
| 10-10 | N2: thêm điều kiện chạy "kiểm sau commit C11 (TECH mục 6)", cùng chữ với 10-8 / 10-9; không đổi hành vi | Jarvis 31/12 N2; Helen A1 |

Q-Ben-8 đóng (mục 5). Không còn [TẠM-B2] trong file. D1 (nhịp 950 / 1150) là đổi dữ liệu, không thêm nhánh mã (Ben khuyên; Jarvis chốt).

**TC của Tiara bị kéo theo** (`Docs/qa/TC-097-DUOC-SI.md`, nhánh `docs/tc-093`; BA không sửa TC):
- **TC 7-8** (sửa kỳ vọng): nhịp 950 / 1150 ms, lớp 1 ở +950 / +1150, tổng 8,9 / 7,4 / 7,4 (không còn 9,0), ca `poisonStacks` theo mốc, ca 6 / 5 / 5 lớp không làm mới mốc giữ; gỡ nhãn [TẠM-B2].
- **TC 9-22** (sửa kỳ vọng): tổng 2,2 ± 0,1 (thay 2,2 chính xác), thêm ca `poisonStacks` 0 / 1 / 2 theo mốc, bỏ ca "đặt vùng bội 500 ms", bản sai làm mới 2,9 / 3,1 phải đỏ; gỡ nhãn [TẠM-B2].
- **TC 9-9** (Tiara đã được giao sửa): bỏ "≤ 5 HP", so đúng công thức từng nhịp (`maxHp` 40 → 1 HP mỗi nhịp, tổng 10 HP); gỡ nhãn [TẠM-B2].
- **TC 10-10** (Tiara đã được giao sửa): thêm "kiểm sau commit C11"; TC chéo có 10-10 làm AC mẹ sửa theo.
- TC chéo X-n dựa trên 7-8, 9-9, 9-22 (nếu có): Tiara rà, sửa theo AC mẹ. Số nhãn [TẠM] Tiara đếm lại.

### 6.9 Sửa ở v1.05 (K-251231-700, theo `REVIEW-TC-097-V102.md` v1.02 của Helen, 82bb902d)

Chùm buff (nón) `spreadDeg` 60 là góc toàn phần (nửa góc 30°, 29° nhận / 31° không). Cách ghi `spreadDeg` cho đạn ở v1.05 sai, đã sửa ở mục 6.10. AC 7-8 thêm ca đặt vạc lệch pha 250 ms; AC 9-22 đo tổng tới +7000 ms; AC 7-2 trỏ bảng số v1.04. Vạc Bong Bóng Lớn dạng b đi theo Dược Sĩ: AC 7-8 đã ghi sẵn (code 43e84f23), không sửa.

**TC của Tiara bị kéo theo** (BA không sửa TC): TC 3-1, 3-14, 6-5, 6-7, 7-4, 7-7, 7-9, 7-12-06 / 12 / 18 / 24, mục "Mỗi dòng" của 7-12 và nhãn [TẠM-K1] ở đầu TC (đọc `spreadDeg` 60, nửa góc 30°); TC 7-3, 7-5, 7-6, 7-10, 7-12-03 / 09 / 15 / 27 (xem mục 6.10); TC 9-22 (đo tới +7000 ms); TC 7-2 (trỏ bảng số v1.04); TC 7-12-21 (thêm mốc lớp 1 ở +1150 ms như 7-12-20); TC 7-8 đã có ca lệch 250 ms, không phải đổi kỳ vọng.

### 6.10 Sửa ở v1.06 (K-251231-708, theo quyết định Jarvis 31/12; `REVIEW-TC-097-V102.md` v1.03 D-5 của Helen, 391d50f9; `REVIEW-DUOC-SI-C3C11.md` P1, P9 của Ben, c7c493b7)

- **`spreadDeg` có hai nghĩa theo kiểu chiêu:** với **đạn** (đòn thường Ống Phun, 4 chiêu Độc dạng c) là góc **giữa hai viên**, dữ liệu **0,75** (chùm 5 viên tỏa 3°); với **chùm buff** (nón) là góc **toàn phần**, dữ liệu **60** (không đổi). Ý định AC giữ nguyên: 5 / 5 trúng 1 quái ở 2–4 ô. Mã cần đổi dữ liệu đạn từ 3 sang 0,75 (Dev).
- **P1:** trần 3 lần nổ của Dịch Bùng Phát tính cho cả lần dùng chiêu, mọi dạng, gồm lần nổ đầu; Độc Tích Lớp không gộp.
- **P9:** Phước Vô Tận dạng c trúng nhiều bạn: tâm vòng là bạn số ghế nhỏ nhất (giữ mã hiện tại).
- **Màu:** Y dược hồng `#FF4F9A`, Độc dược lime `#B6F03C`.

**TC của Tiara bị kéo theo** (BA không sửa TC): TC 6-5 (đọc `spreadDeg` = 0,75; đo góc vận tốc 5 viên, lớn nhất − nhỏ nhất ≤ 3°; không còn đọc ≤ 3), 6-7 (không đo góc, màu theo hex), 7-3, 7-5, 7-6, 7-10 dạng c, 7-12-03 / 09 / 15 / 27 và mục "Mỗi dòng" của 7-12 (dữ liệu 0,75, chùm 3°); TC 7-10 dạng b, c (cả lần dùng ≤ 3 lần nổ gồm lần đầu); TC 7-6 (nổ riêng từng quái, không gộp); TC 7-9 (dạng c trúng nhiều bạn: tâm vòng ghế nhỏ nhất); TC 9-21 (6 viên tỏa 3,75°); TC 7-2 (trỏ bảng số v1.05); TC 5-8, 6-7, 8-3, 10-3 (màu hồng `#FF4F9A` / lime `#B6F03C`; 10-3 không còn "xanh lục"); TC chéo X-n dựa trên các AC này sửa theo AC mẹ.

### 6.11 Sửa ở v1.11 (K-251231-726, theo chạy TC lô L2a `76ef88e5` và L2b `307ae325`)

Chỉ viết lại câu chữ cho khớp luật đã chốt, không đổi luật hay số. **AC đổi 10:** 2-5, 3-14, 6-4, 6-5, 7-8, 7-11, 9-9, 9-14, 9-21, 9-22 (kèm ghi chú Q-PO-9); thêm 0, bỏ 0, tổng 165.

**Bảng cho QC** (BA không sửa TC). "Chỉ TC" = AC đã đúng, chỉ TC sai.

| TC | Câu mới | Nguồn |
|---|---|---|
| TC-097-7-8 | Thay câu "trần chung 6 lớp làm mới như TC-097-2-5" bằng: "Quái ở trần vùng (a 6, b / c 5) đứng trong vùng: `poisonStacks` và `poisonUntil` không đổi qua các nhịp vùng, cả 3 dạng. Chỉ lớp do chiêu thường ở trần chung 6 mới làm mới hạn." | AC-097-7-8 |
| TC-097-9-22 | Ca 6 lớp, hai vế: "nhịp vùng Vạc Độc lên quái 6 lớp: `poisonStacks` = 6, `poisonUntil` không đổi; chiêu độc thường lên quái 6 lớp: vẫn 6 lớp, `poisonUntil` làm mới." | AC-097-9-22 (CR-3) |
| TC-097-7-11 | "Một mình: cả 3 dạng tự nhận 3 buff (a +15 % 5000 ms, b +12 % 5000 ms, c +15 % 3500 ms)." Bỏ nhãn [TẠM-Q-PO-9]; BUG-K720-02 không phải lỗi | AC-097-7-11 |
| TC-097-7-12-30 | "một mình: Dược Sĩ tự nhận 3 buff +15 % trong 3500 ms." Bỏ nhãn [TẠM-Q-PO-9] | AC-097-7-11 |
| TC-097-9-14 | Cột Cho: "Mọi nút có số [tạm], nhỏ và lớn (Bình Nổ `vk1.2` là nút lớn)" | AC-097-9-14 |
| TC-097-6-4 | Với quái bán kính 15 px: "tâm quái ≤ 143 px (mép ≤ 128) trúng, ví dụ 2,1 ô (134 px); 2,3 ô (147 px) không trúng." Bỏ câu "2,1 ô không" | CR-1 |
| TC-097-6-5 | "Đạn bay 4 ô (256 px) tính từ điểm bắn (đo quãng bay của đạn). Quái bán kính 15 px đặt ở 4,1 ô vẫn trúng; ca không trúng đặt ở 5 ô (320 px)." Bỏ "tầm tối đa 4 ô (4,1 ô không)" | AC-097-6-5 (v1.12) |
| TC-097-9-21 | "Đạn bay 4,2 ô (268,8 px) tính từ điểm bắn. Quái bán kính 15 px ở 4,25 ô trúng; 5,25 ô không trúng." Bỏ "4,25 ô không" | AC-097-9-21 (v1.12) |
| TC-097-9-9 | "Đọc dữ liệu `healTeamPct` = 0,01. `ignoreLock` nằm trong mã, không đọc ở dữ liệu; kiểm bằng hành vi: đủ 10 nhịp khi bé có Ấn Hồi." | CR-2 |
| TC-097-2-2 (chỉ TC) | Thay "ngay tick `time ≥ poisonUntil` 0 nhịp nào nữa (nhịp ở đúng mốc hết hạn không trừ)" bằng "nhịp rơi đúng mốc `poisonUntil` vẫn trừ (như TC-097-2-1); sau mốc đó 0 nhịp" | AC-097-2-1 |
| TC-097-7-13 (chỉ TC) | Bỏ vế "xoá 1 test thì cổng ma trận đỏ" và chữ "+ ma trận" ở cột kiểu; giữ "9 test, 0 ô thiếu" (GAP-K720-05) | AC-097-7-13 |
| TC-097-8-3 (chỉ TC) | Thay "thẻ món hiện chấm icon hệ" bằng "không thêm chấm icon hệ trên thẻ món; hệ nhận qua hình món, màu, tên bộ" (đóng BUG-K720-07) | AC-097-8-3, PD-694 |
| **TC-097-8-13** (mới, cho AC-097-8-12) | "Dược Sĩ nhận quà mốc có món bộ, hoặc mở rương «chọn 1» có `set:<ô>`: món thuộc bộ Thầy Thuốc Đom Đóm, nhãn ghi đúng tên bộ; 0 món Pháp Chế Bong Bóng; số lựa chọn không tăng." vitest `milestoneSpecs` / `chestPick` | AC-097-8-12, PD-695 |
| **TC-097-8-14** (mới, cho AC-097-8-13) | "`items.json`, 2 bộ Dược Sĩ: có đúng 4 tên «Mũ Bác Sĩ Robot», «Áo Giáp Bác Sĩ Robot», «Dây Chuyền Cánh Hồng», «Ống Phun Thuốc Hồng»; 0 tên có «Tim»; id và số không đổi." vitest content | AC-097-8-13, PD-696 |
| TC-097-X-16 (chỉ TC) | Thay "bỏ: Dược Sĩ ẩn" bằng "bỏ `?cls3`: không tạo mới được Dược Sĩ; nhân vật Dược Sĩ đã tạo vẫn hiện và chơi đủ, gồm cả cây Trấn Phái; bản lưu giữ nguyên (băm không đổi)" (BUG-K720-08 không phải lỗi) | FC-097-1-14, AC-097-9-3, PD-697 |
| TC-097-9-3 | Cho: "`cls3` tắt, máy chưa có nhân vật Dược Sĩ: cây không hiện". Thêm ca: "máy đã có nhân vật Dược Sĩ, tắt `cls3`: nhân vật chơi đủ, cây Trấn Phái mở được, nút đã mua giữ nguyên" | AC-097-9-3 (v1.12) |
| TC-097-2-3 | "Dạng a, c: chậm đủ 2000 ms từ lúc trúng. Dạng b (vùng 2000 ms): quái ra khỏi vùng thì tốc độ về 1,0 và 💤 tắt ngay; còn trong vùng thì chậm và có 💤." | AC-097-2-3 (v1.12) |
| TC-097-7-3, TC-097-7-12-02 | Cùng câu như TC-097-2-3 cho dạng b; ca 💤 dạng b hiện sẽ đỏ (xem ghi chú dưới bảng) | AC-097-7-3 (v1.12) |

Mã TC mới đã chọn, chưa dùng trong TC ở `docs/tc-093`: **TC-097-8-13** (AC-097-8-12), **TC-097-8-14** (AC-097-8-13); `TC-097-8-12` giữ cho FC-097-8-12.

**Jarvis chốt 31/12 (v1.12, không đổi mã ở lượt này):** (1) Ống Phun giữ mã, AC ghi quãng bay từ điểm bắn (mọi vũ khí xa sinh đạn cùng chỗ, `fireHeroShot`); (2) Bong Bóng Ngủ Gật dạng b là vùng; (3) `cls3` tắt không lấy mất cây của nhân vật đã tạo. **Lệch mã cần Dev:** ở `ee4db2fe`, 💤 chỉ vẽ theo `slowUntil` của quái (`ActorView.ts`); chậm của dạng b đi qua vùng (`slowAt`) nên **dạng b chậm nhưng không hiện 💤**, trái AC-097-2-3 / 7-3.

**AC đổi ở v1.12 (5):** 2-3, 6-5, 7-3, 9-3, 9-21; thêm 0, bỏ 0, tổng 165.

### 6.12 Sửa ở v1.13 (K-251231-748, theo `569660a1`)

| AC | Đổi | Nguồn |
|---|---|---|
| 9-22 | Tổng Vạc Độc 2,2 ± 0,1 → **2,3**, đúng 12 nhịp ở mọi pha tung; bản sai làm mới ở trần khoảng 3,1 (suy từ mô hình cũ, chưa chạy lại). Số Vạc Độc ghi ở mục 6.6–6.8 là lịch sử, đã thay | `569660a1`, `alchemistPoisonZone.test.ts` |

- **TC kéo theo** (`origin/docs/tc-093` @c66556bc, Tiara sửa): **TC-097-9-22** (`TC-097-DUOC-SI.md`): kỳ vọng 2,3 với 12 nhịp, bỏ khoảng [2,1; 2,3] và câu "2,3 hoặc 2,1 tùy pha"; bản sai khoảng 3,1. Chạy lại trên bản có `569660a1` (lần chạy L2a ghi "2,3 và 2,2" ở `K720-RUN-097-L2A.md`, giữ làm lịch sử).
- Không đổi: Vạc Bong Bóng Lớn 8,9 / 7,4 / 7,4 và các chiêu khác.

## Tư duy phía sau

Nguồn: SPRINT-097 (phạm vi S97-01, 3 bài học 0.9.6), PD-656..660 (cờ `cls3`, 3 vũ khí, 13 mẫu / bộ, không Lối riêng, 3 cổng), PLAN 0B.1 / 0B.2 / 3.1 / 3.2 / 3.3 / 3.4 (số chiêu, vũ khí, hệ, bộ đồ, luật trẻ em), TRAN-PHAI v1.07 (cây 13 nút, build mẫu), TECH v1.03 (độc bám quái, `Hero.buff`, bẫy dự đoán bước đi), K623-REVIEW3 (R3-H1 / M1 / M2). Lựa chọn: giữ đúng khuôn US-096 (cụm A..L, bảng 6 cột, giả định G, câu mở); tách US-097-4 riêng cho buff đường thật để Dev và Ben soát có chỗ bám, và để QC (Tiara) có ma trận AC ↔ TC rõ cho 3 lỗi H1; mỗi chiêu có AC riêng với số mana / hồi chiêu / thời gian lấy nguyên từ PLAN 0B.2, số còn lại để ở "dữ liệu" (Kane). Vì sao: bài 0.9.6 cho thấy lỗi nằm ở hình tạm, đo muộn và buff đi sai đường, không nằm ở số. Giả định chính: G3 (loại vũ khí mới), G5 (độc không làm boss chậm), G9 (buff Giáp qua `def`), G13 (`SAVE_VERSION` 5); độ tin cậy 55 đến 85 % như ghi ở mục 2. Nguồn lệch đã chọn theo PD-657: 3 vũ khí ở 0B.1 (bản 2 vũ khí ở 3.1 / 3.4 bỏ), tên loại vũ khí theo 0B.1 (tên ở 3.4 chỉ là mẫu hình), cây 13 nút của TRAN-PHAI v1.07. Phần chưa làm: đo cân bằng (Helen S97-23), atlas, Giáp Cỗ Máy / T4. **v1.01:** thay mọi "dữ liệu" thiếu số bằng số của Kane hoặc trỏ hàng bảng; theo PD-666..673 đổi luật cộng dồn, trần 6 lớp, người nhận bình; theo Ben đổi tên mã, công thức Giáp, bảng D1..D18; làm rõ 3 điểm mơ hồ (nhịp đầu, tâm–tâm, nảy lúc trúng) bằng giả định G16..G18 [TẠM]. **v1.02:** chỉ áp số của bảng số v1.02, không đổi hành vi ngoài bảng; AC giữ mã, không thêm, không bỏ; chỗ chờ Ben ghi [TẠM-B11/B12]. **v1.03:** áp TECH v1.03 mục 11.4 (B11, B12a..c) và Helen A1..A3, B1, B2; AC giữ mã, không thêm, không bỏ (163); chỗ duy nhất còn [TẠM] mới là B2 (pha nhịp, độ tin cậy 65 %, Q-Ben-8). **v1.04:** áp TECH v1.04 mục 11.5 và bảng số v1.03; Q-Ben-8 đóng (vùng độc đếm riêng từ lúc đặt, đoán 65 % của Helen sai); 4 AC đổi (7-8, 9-9, 9-22, 10-10), 163 giữ; hết [TẠM-B2]. Độ tin cậy chung: cao về cấu trúc và cổng (bám sát mẫu đã được duyệt ở 0.9.6), trung bình về hành vi chưa có trong nguồn (G4, G5, G8, G10), vì vậy các chỗ đó có câu Q-PO / Q-Ben kèm mặc định.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.18 | 2027-01-01 | AC-097-10-13 theo game: chân dung + màu (PD-810, K-251231-885) | Mia (PO-1) |
| v1.17 | 2026-12-31 | +1 dòng trỏ PD-777 (chiêu nhập môn cấp 3, AC-NM-1..6); không đổi AC (K-251231-830) | Mia (PO-1) |
| v1.16 | 2026-12-31 | K-251231-768 (CR-1, `K765-RUN-097-S1.md`; khớp mã `world.ts` nhánh `feat/duoc-si-097`). **AC đổi 1:** 7-5 (chỉ độc không nhảy khi quái chết; bong bóng không mang độc nảy như cũ); thêm 0, bỏ 0. AC-097-8-11 đã khớp PD-717 từ v1.15, không sửa. TC kéo theo: 7-5 | (BA) Celine |
| v1.15 | 2026-12-31 | K-251231-771 (PD-713, 717). **AC đổi 2:** FC-10-17, 8-11; thêm 0, bỏ 0. TC kéo theo: 10-17, 8-11 | Mia (PO-1) |
| v1.14 | 2026-12-31 | K-251231-758 (PD-705..707). **AC đổi 2:** 8-12, 10-9; **thêm 1:** 12-11; bỏ 0. TC kéo theo: 8-13, 10-9, 12-11 (mới) | Mia (PO-1) |
| v1.13 | 2026-12-31 | K-251231-748, theo `569660a1` (nhịp thêm lớp của vùng độc dùng `TIME_EPS`): Vạc Độc **2,3 × ATK, 12 nhịp ở mọi pha** (thay 2,2 ± 0,1). **AC đổi 1:** 9-22; thêm 0, bỏ 0. TC kéo theo: TC-097-9-22 (mục 6.12) | (BA) Celine |
| v1.12 | 2026-12-31 | Jarvis chốt 3 câu (không đổi mã): Ống Phun đạn bay 4 ô từ điểm bắn; Bong Bóng Ngủ Gật dạng b là vùng, 💤 theo chậm; `cls3` tắt nhân vật đã tạo giữ cả cây. **AC đổi 5:** 2-3, 6-5, 7-3, 9-3, 9-21; tổng 165. Bảng QC 6.11 cập nhật, mã TC mới 8-13, 8-14. Thẻ K-251231-726 | (BA) Celine |
| v1.11 | 2026-12-31 | Theo chạy TC lô L2a / L2b (K-251231-720): viết lại cho khớp luật đã chốt. **AC đổi 10:** 2-5, 3-14, 6-4, 6-5, 7-8, 7-11, 9-9, 9-14, 9-21, 9-22; thêm 0, bỏ 0, tổng 165. TC bị kéo theo: mục 6.11. Thẻ K-251231-726 | (BA) Celine |
| v1.10 | 2026-12-31 | PD-694..697 (K-251231-735): 8-3 bỏ vế chấm icon hệ; **thêm** 8-12 (bộ tặng), 8-13 (4 tên món); chữ «tim» thành dấu cộng; FC 1-14 thêm ý không giấu nhân vật; bỏ 0 AC, tổng 163 → 165. TC bị kéo theo (June): TC-097-8-3 sửa, thêm TC 8-12, 8-13; đóng BUG-K720-07. Dev: đổi 4 `name` trong `items.json` | Mia (PO-1) |
| v1.09 | 2026-12-31 | Theo Jarvis 31/12, bảng số v1.07 mục 3.2 (Kane, df0e7a3c), `REVIEW-DUOC-SI-C10.md` T1 và điểm 2 (Ben, 5e92e6f9): Độc Chồng +1 lớp, ngưỡng nổ +1, vùng tăng lớp dần không đổi; chữ mô tả 6 ô chiêu nổ không ghi số lớp; Bình Nổ không tăng đòn thường (giữ mã); Vạc Lâu giữ (không đổi AC). **AC đổi 4:** 7-6, 7-8, 7-10, 9-4 (kèm dòng bảng `loi2.1`, `vk1.2`, bảng 10 chiêu); thêm 0, bỏ 0, tổng 163. **TC của Tiara bị kéo theo:** TC 9-4; thêm ca có nút cho TC 7-6, 7-8, 7-10; TC đọc chữ mô tả chiêu (nếu có). Thẻ K-251231-721 | (BA) Celine |
| v1.08 | 2026-12-31 | PD-687 (K-251231-715): đổi tên nút `loi1.1` «Độc Gần» → «Độc Xa», `loi1.f1` «Phước Hồng» → «Vùng Hồi»; id, số, tác dụng không đổi | Mia (PO-1) |
| v1.07 | 2026-12-31 | Theo Jarvis 31/12 và `REVIEW-DUOC-SI-C3C11.md` mục "Câu 1" (Ben): **AC đổi 1:** 3-9 (bỏ "sai lệch không lớn hơn bé không buff" vì bản đúng cũng đỏ: 4,6 px so với 3,6 px; thay bằng trượt sau khi thả cần ≤ 6 px ở RTT 80 và 220 ms, dẫn host không âm); thêm 0, bỏ 0, tổng 163. **TC bị kéo theo:** TC 3-9 và X-11 (Tiara đã đặt đúng ngưỡng 6 px ở TC v1.07, fd0a265c; chỉ còn gỡ nhãn [TẠM-số-QC]). Thẻ K-251231-712 | (BA) Celine |
| v1.06 | 2026-12-31 | Theo quyết định Jarvis 31/12, D-5 của Helen (391d50f9), P1 / P9 của Ben (c7c493b7): `spreadDeg` đạn là góc giữa hai viên 0,75 (chùm 3°), chùm buff 60 toàn phần không đổi (đính chính v1.05); trần 3 lần nổ mỗi lần dùng gồm lần đầu; Độc Tích Lớp không gộp; tâm vòng Phước c = ghế nhỏ nhất; màu `#FF4F9A` / `#B6F03C`. **AC đổi 12:** 5-8, 6-5, 6-7, 7-2, 7-3, 7-5, 7-6, 7-9, 7-10, 8-3, 9-21, 10-3; thêm 0, bỏ 0, tổng 163. **TC của Tiara bị kéo theo:** TC 6-5 (đọc `spreadDeg` = 0,75; đo góc vận tốc 5 viên, lớn nhất − nhỏ nhất ≤ 3°; không còn đọc ≤ 3), 6-7 (không đo góc, màu theo hex), 7-3, 7-5, 7-6, 7-10 dạng c, 7-12-03 / 09 / 15 / 27 và mục "Mỗi dòng" của 7-12 (dữ liệu 0,75, chùm 3°); TC 7-10 dạng b, c (cả lần dùng ≤ 3 lần nổ gồm lần đầu); TC 7-6 (nổ riêng từng quái, không gộp); TC 7-9 (dạng c trúng nhiều bạn: tâm vòng ghế nhỏ nhất); TC 9-21 (6 viên tỏa 3,75°); TC 7-2 (trỏ bảng số v1.05); TC 5-8, 6-7, 8-3, 10-3 (màu hồng `#FF4F9A` / lime `#B6F03C`; 10-3 không còn "xanh lục"); TC chéo X-n dựa trên các AC này sửa theo AC mẹ. Thẻ K-251231-708 | (BA) Celine |
| v1.05 | 2026-12-31 | Theo `REVIEW-TC-097-V102.md` v1.02 mục "Soát lại v1.04" (Helen, 82bb902d) và quyết định Jarvis 31/12: `spreadDeg` là góc toàn phần (chùm buff 60, chùm độc / đòn thường ≤ 3); 7-8 lệch pha 250 ms; 9-22 đo tới +7000 ms; 7-2 trỏ bảng số v1.04. **AC đổi 14:** 3-1, 3-14, 6-5, 6-7, 7-2, 7-3, 7-4, 7-5, 7-6, 7-7, 7-8, 7-9, 7-10, 9-22; thêm 0, bỏ 0, tổng 163. **TC của Tiara bị kéo theo:** TC 3-1, 3-14, 6-5, 6-7, 7-4, 7-7, 7-9, 7-12-06 / 12 / 18 / 24, mục "Mỗi dòng" của 7-12 và nhãn [TẠM-K1] ở đầu TC (đọc `spreadDeg` 60, nửa góc 30°); TC 7-3, 7-5, 7-6, 7-10, 7-12-03 / 09 / 15 / 27 (≤ 3 là toàn phần, bỏ chữ "nửa góc"); TC 9-22 (đo tới +7000 ms); TC 7-2 (trỏ bảng số v1.04); TC 7-12-21 (thêm mốc lớp 1 ở +1150 ms như 7-12-20); TC 7-8 đã có ca lệch 250 ms, không phải đổi kỳ vọng (mục 6.9). Thẻ K-251231-700 | (BA) Celine |
| v1.04 | 2026-12-31 | Theo `TECH-DUOC-SI-097.md` v1.04 mục 11.5 (Ben, 44d7bfed), `DUOC-SI-SKILL-NUMBERS.md` v1.03 (Kane, 41d60575) và quyết định Jarvis 31/12: **B2** vùng độc đếm nhịp riêng từ lúc đặt (lớp k ở +k × N, không lớp lúc đặt, mốc trùng lúc tắt bỏ), Vạc Độc **2,2 ± 0,1** + ca đo `poisonStacks` (9-22), gỡ [TẠM-B2], đóng Q-Ben-8; **D1** nhịp Vạc Bong Bóng Lớn a 950 ms, b / c 1150 ms, giữ 6 / 5 / 5 lớp, tổng **8,9** / 7,4 / 7,4 (7-8, dòng C9 mục 6, bảng 6.6); **N1** 9-9 so khớp đúng `max(1, round(maxHp × 0,01))`, bỏ "≤ 5 HP", sửa ví dụ `maxHp` 40; **N2** 10-10 thêm "kiểm sau commit C11". **AC đổi 4** (3 nội dung, 1 điều kiện chạy); thêm 0, bỏ 0, tổng 163. **TC của Tiara bị kéo theo:** TC 7-8, 9-22 (sửa kỳ vọng + gỡ [TẠM-B2]), TC 9-9 (bỏ "≤ 5 HP"), TC 10-10 (thêm "sau C11"), TC chéo theo AC mẹ; chi tiết mục 6.8. Thẻ K-251231-688 | (BA) Celine |
| v1.03 | 2026-12-31 | Theo `TECH-DUOC-SI-097.md` v1.03 mục 11.4 (Ben, 393bbf4f) và `REVIEW-TC-097-V102.md` (Helen, cd76ae70): **9-22** Vạc Độc `slowMul` = 1, B12c (trần chung / trần riêng) ghi thẳng trong AC; **9-9** Phước Hồng `max(1, round(maxHp × 0,01))` × 10 nhịp, sai số ≤ 5 HP, bé ngã = 0, chồng vùng lấy lớn nhất mốc chung 500 ms; **7-8** trần riêng B12c; gỡ [TẠM-B11], [TẠM-B12]; thêm [TẠM-B2: theo mốc chung] (Q-Ben-8 mở); thêm điều kiện chạy "sau C11" cho 6-8, 3-9, 10-1..10-9, 10-11, 10-12. **AC đổi 16** (3 nội dung, 13 điều kiện chạy); thêm 0, bỏ 0, tổng 163. **TC của Tiara bị kéo theo:** xem mục 6.7. Thẻ K-251231-682 | (BA) Celine |
| v1.02 | 2026-12-31 | Theo `DUOC-SI-SKILL-NUMBERS.md` v1.02 (Kane, K-251231-668): δ tầm Độc Gần / Ống Dài 0,5 → 0,05 (9-4, 9-21); điền số 2 chiêu phụ Vạc Độc / Phước Hồng (9-22, 9-9), đóng Q-Kane-2; `spreadDeg` chùm ≤ 3° (độc, đòn thường) và 30° (buff), chỉ bong bóng giữa mang độc; số combo / một lần dùng (7-6, 7-10); Vạc 40 tổng 9,0 / 7,4 / 7,4 (7-8). TECH v1.03 chưa có: B11, B12 ghi [TẠM]. **AC đổi 17:** 3-1, 3-14, 6-5, 6-7, 7-2, 7-3, 7-4, 7-5, 7-6, 7-7, 7-8, 7-9, 7-10, 9-4, 9-9, 9-21, 9-22; thêm 0, bỏ 0. **TC của Tiara bị kéo theo:** xem mục 6.6. Thẻ K-251231-675 | (BA) Celine |
| v1.01 | 2026-12-31 | Sửa theo `REVIEW-US-097-DUOC-SI.md` v1.00 (34 phát hiện, 6 Cao), PD-666..673, `TECH-DUOC-SI-097.md` v1.02 mục 11, 6 điểm mơ hồ Tiara (TC 4.3), quyết định Jarvis 31/12 (buff Dược Sĩ gặp K-393 cùng loại: lấy lớn nhất), `DUOC-SI-SKILL-NUMBERS.md` v1.01. Số 3 dạng a / b / c thay "dữ liệu"; cộng dồn buff kẹp +30 %; trần lớp 6; bình a ném 1 bạn gần nhất; Giáp `def` × (1 + g); nhãn PD-659 (a)..(e); +PD-661 vào Nguồn và AC-097-12-5; mã `flask` / `cauldron` / `bubbler`; O2, O3 bỏ, O1 giữ. +G16..G18, +Q-PO-9, Q-Kane-2, Q-Dom-3; mục 6 bảng xử lý. **AC đổi 59:** 1-1, 1-7, 1-8, 1-9, 1-12, 2-1, 2-3, 2-5, 2-6, 2-7, 2-9, 3-1, 3-2, 3-3, 3-4, 3-5, 3-9, 3-10, 4-3, 4-5, 4-8, 5-6, 5-7, 5-9, 6-1, 6-2, 6-3, 6-4, 6-5, 6-6, 7-2, 7-3, 7-4, 7-5, 7-6, 7-7, 7-8, 7-9, 7-10, 7-11, 7-16, 8-7, 9-3, 9-4, 9-9, 9-15, 10-4, 10-5, 10-6, 10-7, 10-8, 10-9, 10-10, 10-15, 11-5, 11-6, 12-1, 12-5, 12-7. **AC thêm 7:** 2-13, 3-12, 3-13, 3-14, 9-20, 9-21, 9-22. **AC bỏ 6** (giữ số, ghi "bỏ"): 2-8, 6-11, 9-19, 10-14, 11-4, 11-7. **TC của Tiara bị kéo theo:** mọi TC mang mã AC trên (đổi → sửa kỳ vọng, bỏ → đánh "bỏ", thêm → viết TC mới); TC 7-12-01..30 theo số 3 dạng. Thẻ K-251231-662 | (BA) Celine |
| v1.00 | 2026-12-31 | Bản đầu: 12 US (nghề + cờ `?cls3`, độc bám quái, bình buff, buff đường thật, hệ Độc dược / Y dược, 3 vũ khí, 10 chiêu, 2 bộ đồ, cây 13 nút, co-op + cờ ẩn, HUD + bảng 10 điểm gắn hình, điều kiện chung), AC Gherkin dạng bảng (Cho / Khi / Thì), 15 giả định G1–G15, câu mở Q-PO 8 / Q-Ben 7 / Q-Kane 1 / Q-Dom 2 kèm mặc định TẠM; thẻ K-251231-648 (S97-01) | (BA) Celine |
