# Đề xuất v1.00: chiêu riêng theo loại vũ khí (1 tay / 2 tay, từng nghề) (IN-59)
Phiên bản: v1.00 · 2026-12-27
Thẻ: K-251227-150 · (PO) Mia · Trạng thái: ĐỀ XUẤT, chờ Harry duyệt; chưa ghi PO-DECISIONS, chưa sửa code/dữ liệu.
Nguồn: lời Harry IN-59 + IN-58 (27/12); code `feat/0.4.3` HEAD (`src/content/data/{weaponTypes,classes,classKit,combat,items,itemization}.json`, `src/sim/{hero,skills,world}.ts`, `src/domain/items/{items,equipment}.ts`, `src/party/summary.ts`); `Docs/design/SKILL-VFX-AUDIT.md` v1.00 (27/12), `CLASS-SKILL-PROPOSAL.md` v1.02. Chỉ đọc code; chưa chạy test.
Số có chữ **[tạm]** là số đề xuất chờ playtest. Ước tính người-ngày là ước lượng theo mốc cũ (35 chiêu mốc = 12–14 ngày, CLASS-SKILL-PROPOSAL §6), không phải số đo.

## 1. Hiện trạng (đọc code)
**Vũ khí hiện có (8 loại, `weaponTypes.json`; không thêm loại mới):**

| Nghề (classes.json) | Vũ khí được cầm | 1 tay / 2 tay | Ô khiên | Đòn thường (combat.json) |
|---|---|---|---|---|
| Hộ vệ Sữa | Kiếm | 1 tay | mở được | chém 150°, tầm 74, ×1,0, nhanh (windup 140 ms) |
| | Búa | 2 tay | **khoá** (`shieldLocked`; mặc búa tự tháo khiên) | nện 200°, tầm 86, ×1,35, chậm (333 ms), đẩy lùi 420 |
| Xạ thủ Bơ | Súng ánh sáng | 1 tay | mở được | ×0,65, windup 56 ms, đạn 640, tầm 6 ô |
| | Cung / Nỏ / Pháo tia sáng | 2 tay | khoá | cung ×1,0, đạn 560, tầm 7 ô |
| Pháp sư Kem | Gậy phép | 1 tay | mở được | cầu phép ×1,0, đạn 400, tầm 6 ô |
| | Quyền trượng | 2 tay | khoá | ×1,5, windup 333 ms, đạn 320, bán kính 14 |

Ô khiên chỉ có 1 loại ô (`shield`) cho cả 3 nghề (đồ khiên 7 món). Hộ vệ cầm khiên: `hasShield` → bị quái nhắm nhiều hơn khi đồng đội ≥2 (`world.ts:541`).

**Vũ khí ảnh hưởng gì tới chiêu hiện nay: gần như không.**
- Sim chỉ biết 6 loại (`HeroWeapon` = kiếm, búa, cung, súng, gậy, quyền trượng, `sim/hero.ts:10`). Nỏ được gộp thành cung; Pháo tia sáng gộp thành quyền trượng (`party/summary.ts:13`, `MazeScene.ts:1408`, `render3d/run.ts:108`). Hệ quả cần biết: Bơ cầm Pháo bắn như quyền trượng và tính là phép (`world.ts:971`).
- `h.weapon` chỉ quyết định **đòn thường** (`swing()` `world.ts:790`, `combat.ranged[weapon]`). 35 chiêu mốc (`classKit.json`) đều đọc `h.atk × params` trong `sim/skills.ts`, **không tra vũ khí**. Cùng một chiêu, kiếm hay búa, súng hay cung, gậy hay trượng đều chạy giống hệt.
- Vũ khí chỉ đổi: chỉ số `atk` của món (`itemization.weaponStats`), đòn thường, clip animation nhân vật lúc ra chiêu (`SKILL-VFX-AUDIT §0`: kiếm=`block`, búa=`attack_hammer`, gậy=`skill_cast`, quyền trượng=`attack_scepter`, cung=`skill_bow`, súng=`attack_gun`), icon đòn thường (`attackPopupInfo`).
- Tiền lệ trong dữ liệu: `skills.json` có `variantOf` (sách biến thể, chiêu cũ). Đây là cơ chế "chiêu đổi cách chạy" đã có, nhưng gắn với sách chứ không gắn vũ khí.
- Bộ chiêu: Hộ vệ 2 dòng × 5 mốc, Kem 3 × 5, Bơ 2 × 5 = 35 chiêu, chọn 3 chiêu tự do từ kho. Hành vi dùng lại: `shield, dash, slam, anchor_shield, ice_wall, shield_slam, power_shot, bounce_shot, slow_zone, rain, root_zone`; mỗi hành vi đọc bảng `params` (tầm, bán kính, thời gian, hồi chiêu, choáng…).
- Golden n=1: `classKit.json` chỉ đọc khi `CLASS_KIT_LIVE` bật; mọi thứ mới phải nằm sau cờ (hoặc cờ con) để `src/sim/golden/*` không đổi.

## 2. Hai phương án

### Phương án A: biến thể chiêu theo vũ khí (giữ 35 chiêu, vũ khí đổi cách chiêu chạy)
**Ý:** chiêu, tên, icon, mốc mở giữ nguyên. Thêm một bảng `weaponMods` (khoá = loại vũ khí sim × nhóm hành vi) làm hệ số lên `params` lúc tung. Hai kiểu hệ số: (1) kiểu chung theo 1 tay / 2 tay; (2) 1–2 hiệu ứng phụ riêng cho mỗi loại vũ khí (dùng tham số hành vi sẵn có: `stunMs`, `pierce`, `count`, `bounces`, `aoeRadius`, `slowMul`…; không thêm hành vi mới).

**Quy tắc chung [tạm]:** 1 tay = nhanh, nhẹ, rộng ít: sát thương ×0,9, hồi chiêu ×0,85, tầm/bán kính ×0,85. 2 tay = chậm, nặng, rộng: sát thương ×1,3, hồi chiêu ×1,15, tầm/bán kính ×1,2. Sức/giây gần bằng nhau (1 tay ~1,06, 2 tay ~1,13), 1 tay bù bằng khiên (Hộ vệ) hoặc tốc độ ra chiêu, 2 tay bù bằng hiệu ứng phụ.

**Ví dụ cụ thể:**

| Nghề / chiêu | Vũ khí 1 tay | Vũ khí 2 tay |
|---|---|---|
| **Hộ vệ** Nện Đất (`slam`, r=160, choáng 1 s) | Kiếm: r=136, hồi 5,1 s, choáng 0,8 s (nhanh, hẹp) | Búa: r=192, ×1,3, hồi 6,9 s, choáng 1,4 s + đẩy lùi (nặng, rộng) |
| **Hộ vệ** Lao Kim (`dash`, 3,2 ô) | Kiếm: 4 ô, hồi 5,1 s (lao xa, nhẹ) | Búa: 2,4 ô, đẩy mạnh `pushForce` ×1,4 (lao ngắn, húc văng) |
| **Hộ vệ** Khiên Sao (`shield`) | Kiếm + khiên: cung 170°, trả đòn ×1,6 (giữ nguyên) | Búa (không khiên): quanh thân 360°, đỡ ngắn hơn (×0,8), không trả đòn tia |
| **Bơ** Tia Gió (`power_shot`, xuyên) | Súng: 2 viên (`count` 2, mỗi viên ×0,5), tầm 6 ô, hồi ×0,85 | Cung/Nỏ: 1 mũi ×1,3, tầm 7 ô, xuyên hết; Pháo (gộp trượng): nổ lan `aoeRadius` |
| **Bơ** Mưa Gió (`rain`) | Súng: 4 đợt dày, mỗi đợt nhỏ | Cung: 2 đợt, mỗi đợt ×1,3, vùng rộng |
| **Bơ** Rễ Trói (`root_zone`) | Súng: trói ngắn hơn 0,3 s, hồi nhanh | Cung: trói lâu hơn +0,5 s, vùng rộng |
| **Kem** Cầu Lửa (`power_shot` + nổ) | Gậy: đạn nhanh ×1,2, nổ nhỏ, hồi ×0,85 | Quyền trượng: đạn chậm, nổ `aoeRadius` ×1,5, ×1,3 |
| **Kem** Mưa Lửa/Sét (`rain`) | Gậy: nhiều đợt nhỏ (`waves` +1) | Quyền trượng: ít đợt hơn (−1), mỗi đợt ×1,3, vùng ×1,2 |
| **Kem** Vòng Băng (`slow_zone`) | Gậy: làm chậm mạnh hơn nhưng vùng hẹp | Quyền trượng: vùng rộng, thời gian dài |

**Số chiêu mới:** 0 (35 chiêu cũ × 6 loại vũ khí sim = 210 biến thể "sống", nhưng chỉ ~12 nhóm hành vi × 6 vũ khí ≈ **72 hàng hệ số**).
**Dữ liệu thêm:** `weaponMods.json` (hoặc khối trong `classKit.json`), schema Zod, 6 dòng mô tả ngắn / vũ khí cho trẻ; không đụng `classes.json` / `skills.json`.
**Sim:** một hàm gộp `params × mods` tại chỗ `skills.ts` đọc `s.params` (`num(s, …)`), tra `h.weapon`; chỉ chạy khi cờ `CLASS_KIT_LIVE` (hoặc cờ con `weaponMods`) bật → golden n=1 không đổi (cờ tắt = đường cũ, không gọi RNG thêm). Không đổi thứ tự RNG.
**UI:** bảng chiêu / popup chiêu: dòng mô tả thêm "Với <vũ khí>: …" lấy từ mods; Balo: so đồ vũ khí hiện thêm 1 dòng "chiêu đổi: tầm rộng, hồi chậm" (icon mũi tên ▲▼); nút chiêu không đổi vị trí/icon, chỉ số hồi chiêu trên nút cập nhật theo vũ khí đang cầm.
**Art (IN-58, Dom K-146):** đòn thường + clip tung chiêu theo vũ khí đã có trong K-146. Thêm: mỗi hành vi 2 độ rộng (r nhỏ/r lớn) dùng lại clip 35 chiêu bằng scale; màu phụ theo vũ khí (viền). Không cần clip mới bắt buộc; nếu muốn đẹp: 6–8 clip nhấn riêng (Búa nện, Súng 2 viên, Trượng nổ lớn…).
**Cân bằng:** dùng lại mô hình CLASS-SKILL-PROPOSAL §4 (±12%), thêm 6 cấu hình vũ khí; nút điều chỉnh = 72 hàng hệ số, không sửa code.
**Ước tính (người-ngày) [tạm]:** Dev BE 3 · Dev FE 1,5 · Designer 1 (mô tả + viền; +2 nếu 6–8 clip nhấn) · QC 2,5 (TC theo ma trận 6 vũ khí × 11 hành vi) · PO/cân bằng 1. **Tổng ≈ 9** (≈ 11 có clip nhấn).
**Rủi ro:** (1) Harry có thể coi "cùng tên chiêu, chạy khác" là chưa đủ "skill riêng"; (2) 72 hàng số cần playtest; (3) Nỏ/Pháo đang gộp vào cung/trượng nên chưa khác nhau (xem Q2); (4) trẻ khó đọc 6 biến thể: chỉ dùng icon ▲▼ + 1 câu.

### Phương án B: bộ chiêu riêng hoàn toàn cho từng loại vũ khí 1 tay / 2 tay mỗi nghề
**Ý:** mỗi nghề có 2 bộ chiêu: bộ 1 tay và bộ 2 tay (6 bộ). Bộ hiện tại (35 chiêu) giữ làm bộ của vũ khí khởi đầu (Hộ vệ: kiếm; Kem: gậy; Bơ: cung); viết thêm 35 chiêu cho bộ còn lại (Hộ vệ búa, Kem quyền trượng, Bơ súng). Đổi vũ khí = đổi bộ chiêu.

**Ví dụ cụ thể (bộ mới, nội dung [tạm]):**
- **Hộ vệ búa (2 tay, không khiên):** Chấn Địa (nện 1 đòn, choáng 1,4 s), Búa Xoáy (quay 360°, đẩy lùi), Gầm Búa (hú, kéo quái lại gần), Bão Búa, Thần Búa. Hộ vệ kiếm giữ khiên: Khiên Sao, Lao Kim, Khiên Neo...
- **Bơ súng (1 tay):** Bắn Liên Thanh (5 viên), Lăn Né + bắn, Lưới Đạn, Mưa Đạn, Xả Đạn; Bơ cung giữ bộ Thực vật/Gió (xuyên, trói, mưa).
- **Kem quyền trượng (2 tay):** Cầu Phép Khổng Lồ, Trụ Phép, Sóng Phép Rộng, Bão Phép, Thiên Thạch; Kem gậy giữ bộ Lửa/Băng/Sét.

**Số chiêu mới:** 35 (nhỏ nhất khi chỉ 3 nghề × 2 bộ; mỗi bộ vẫn 10/20/30/40/50 theo dòng).
**Dữ liệu thêm:** 35 dòng chiêu trong `classKit.json` (id `kit_<nghề>_<vũ khí>_<mốc>`), trường `weaponGroup`, bảng lọc "kho chiêu theo vũ khí", 6 vòng chọn 3 chiêu (mỗi bộ nhớ riêng), 35 icon, 35 mô tả + lời đọc.
**Sim:** tối đa dùng lại 11 hành vi sẵn có (cùng tham số khác giá trị) để không code hành vi mới; vẫn cần: lọc kho chiêu theo `h.weapon` khi cờ bật, lưu 6 bộ chọn 3 chiêu trong hồ sơ nhân vật (`characterRecord` + migration) → **đụng lưu trữ**, giữ golden bằng cờ live.
**UI:** bảng chiêu hiện đúng bộ của vũ khí đang cầm; Balo đổi vũ khí = đổi 3 nút chiêu (cần nhắc "chiêu sẽ đổi" + icon so sánh); màn chọn chiêu có 2 tab (1 tay/2 tay); khoá khi giữa trận?
**Art (IN-58):** 35 icon + 35 clip chiêu + clip tung theo bộ (6 bộ), cộng 35 clip còn thiếu của bộ cũ (SKILL-VFX-AUDIT). Tải Dom gần gấp đôi bộ 35 hiện tại.
**Cân bằng:** 6 bộ × mỗi bộ ±12% so nhau và so nghề khác; kho nhân đôi nên mô hình tổ hợp 3 chiêu nhân đôi.
**Ước tính (người-ngày) [tạm]:** Dev BE 5 · Dev FE 4 · Designer 9 (35 icon + clip) · QC 6 · PO/cân bằng 3. **Tổng ≈ 27**, dài gấp ~3 lần A.
**Rủi ro:** (1) nhân đôi khối lượng art vốn đã thiếu (35 chiêu chưa có clip); (2) nghịch lý đổi đồ: bé nhặt vũ khí khác loại mất cả 3 chiêu đã chọn; (3) dữ liệu lưu trữ + migration; (4) cân bằng 6 bộ khó; (5) trẻ chưa đọc: bộ chiêu đổi liên tục gây rối.

### So sánh nhanh
| | A: biến thể theo vũ khí | B: bộ chiêu riêng |
|---|---|---|
| Chiêu mới | 0 (72 hàng hệ số) | 35 |
| Đạt ý "riêng biệt" | trung bình: cùng tên, chạy khác | cao: chiêu khác hẳn |
| Người-ngày | ≈ 9 (11 có clip nhấn) | ≈ 27 |
| Đụng lưu trữ | không | có (6 bộ chọn chiêu) |
| Art | ít (scale + viền) | 35 icon + 35 clip |
| Rủi ro chính | "chưa đủ riêng" | tải art/QC, mất chiêu khi đổi đồ |

## 3. Mặc định Jarvis + Mia đề xuất
**Chọn A, làm theo 2 pha**, vì đạt ý Harry (cùng một chiêu nhưng búa nện khác kiếm chém, súng khác cung, gậy khác trượng; đi cùng IN-58 là đòn thường theo vũ khí) với ~1/3 chi phí B và không đụng lưu trữ.
- **Pha 1 (~5 ngày):** hệ số chung 1 tay / 2 tay + hiệu ứng phụ riêng cho **Hộ vệ (kiếm/búa) và Kem (gậy/trượng)**, gắn cờ `weaponMods`; popup chiêu hiện dòng "với <vũ khí>".
- **Pha 2 (~4 ngày):** Bơ (súng vs cung), clip nhấn, chỉnh cân bằng. Nếu sau pha 1 Harry thấy "chưa đủ riêng" thì chỉ viết thêm các chiêu B cho đúng nghề cần (không làm cả 35).
- Phạm vi: **không thêm nghề, không thêm loại vũ khí**; dùng đúng 6 loại sim hiện có (Nỏ = Cung, Pháo = Quyền trượng đến khi Harry nói khác).

**Luật khi đổi vũ khí:**
1. Ở làng/Balo: đổi tự do, 3 chiêu đã chọn **giữ nguyên** (A: chiêu không đổi tên); chỉ tầm/hồi chiêu/hiệu ứng phụ đổi theo vũ khí mới, hiển thị ngay trên nút chiêu.
2. Đổi giữa trận (nếu Balo mở được; cần Hank/Ben xác nhận vì chưa kiểm): hệ số mới áp từ **lần tung kế tiếp**; chiêu đang hồi **không reset** (chặn mẹo đổi để hồi chiêu), đòn đang ra không bị ngắt.
3. Mặc búa/quyền trượng/cung/nỏ/pháo (2 tay): khiên tự tháo (đúng luật `equipment.ts`); chiêu khiên của Hộ vệ chạy bản "không khiên" (360°, không trả đòn tia).
4. Chỉ số chiêu tính trên `atk` như cũ; vũ khí chỉ nhân thêm hệ số bảng, không cộng dồn hệ số lần hai.
5. Golden n=1: cờ tắt → không đổi một bit; cờ bật chỉ ở chơi thật (cùng quy ước `CLASS_KIT_LIVE`).

## 4. Câu hỏi cho Harry (chỉ 2, mỗi câu có mặc định)
**Q1. Mức "riêng biệt" của chiêu theo vũ khí.**
- Nghĩa: phương án A giữ tên và icon chiêu, chỉ đổi cách chạy (búa nện rộng + choáng lâu, kiếm nện hẹp + nhanh). Phương án B là 35 chiêu mới cho mỗi bộ vũ khí, tốn ~3 lần, mất chiêu đã chọn khi đổi vũ khí khác loại.
- Cần Harry xem: nội dung, bảng ví dụ Mục 2 (cột 1 tay / 2 tay).
- **Cần anh trả lời:** chọn A hay B. Mặc định nếu không trả: **A, 2 pha** (Mục 3).

**Q2. Nỏ và Pháo tia sáng của Bơ.**
- Nghĩa: trong game hiện nỏ bắn y cung, pháo tia sáng bắn như quyền trượng của Kem. Tách riêng cần thêm 2 hàng cấu hình đòn thường (≈ 0,5 ngày, đụng sim sau cờ live).
- **Cần anh trả lời:** giữ gộp hay tách. Mặc định: **giữ gộp** ở pha 1, tách ở pha 2 nếu Harry muốn.

## Tự soát khớp code (27/12)
- ✅ 8 loại vũ khí, `hands` 1/2, `weapons` theo nghề: `weaponTypes.json`, `classes.json`.
- ✅ Khiên khoá khi 2 tay: `equipment.ts:29,67`.
- ✅ Sim chỉ 6 loại, nỏ→cung, pháo→trượng: `hero.ts:10`, `party/summary.ts:13`.
- ✅ Chiêu không tra `h.weapon`: `grep weapon src/sim/skills.ts` = 0 dòng.
- ✅ 35 chiêu (Hộ vệ 10, Kem 15, Bơ 10), 11 hành vi: đếm từ `classKit.json`.
- ⚠ Chưa kiểm: Balo có mở được giữa trận không (luật 2 Mục 3 ghi "nếu"); độ chính xác ước tính người-ngày là mốc cũ, không phải số đo.

## Lịch sử
- v1.00 · 2026-12-27 · tạo đề xuất A/B, mặc định A 2 pha, 2 câu cho Harry · (PO) Mia, thẻ K-251227-150
