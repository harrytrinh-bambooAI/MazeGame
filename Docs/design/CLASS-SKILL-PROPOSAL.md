# Đề xuất: khác biệt 3 nghề + bộ chiêu (IN-09 + IN-23)
Phiên bản: v1.00 · 2026-12-26
Thẻ: K-251226-94 · (PO) Mia · Trạng thái: ĐỀ XUẤT, chờ Jarvis + Mia chốt (chưa ghi PO-DECISIONS)
Nguồn đã đọc (chỉ đọc, nhánh worktree `docs-us-ac-tc`, 26/12): `src/content/data/{classes,skills,progression,combat,itemization,sets,regions}.json`, `src/domain/character/{stats,skills,skillBooks,power}.ts`, `src/sim/{hero,skills,world,bot}.ts`, `src/sim/golden/scenarios.ts`, `src/ui/skillPopup.tsx`, `Docs/product/PROPOSAL-SACH.md`, `Docs/design-art/DES-SKILL-01.md`, memory skill-books-decided (24/10). Chưa chạy test nào (việc này chỉ đọc).
Các số dưới đây lấy từ code/JSON; số có chữ [đề xuất] là số mới, tạm, chờ cân bằng.

## Phần A · Hiện trạng đo từ code

### A1. Ba nghề (classes.json) — chỉ số cấp 1 → cấp 50 (baseStats + (cấp−1) × growth)
| | Hộ vệ | Xạ thủ | Pháp sư |
|---|---|---|---|
| ❤️ HP | 120 → 806 | 95 → 585 | 85 → 526 |
| 💧 Mana | 40 → 138 | 50 → 197 | 90 → 384 |
| 🗡 Tấn công | 10 → 108 | 12 → 139 | 11 → 129 |
| 🛡 Phòng thủ | 8 → 86 | 5 → 54 | 4 → 48 |
| 👟 Tốc độ nền | 200 | 215 (+7,5%) | 200 |
| Vũ khí (hệ số sát thương đánh thường) | kiếm 1,0 / búa 1,35 (cận chiến, cung 150°/200°) | cung 1,0 / nỏ / pháo tia / súng 0,65 (tầm xa) | gậy 1,0 / quyền trượng 1,5 (tầm xa) |
| Nội tại gói I / II / III | +10% HP / +6% thủ +2% tốc / +8% HP +8% thủ | +8% atk / +3% tốc / +10% mana +5% atk | +15% mana / +8% mana +4% atk / +10% atk +10% mana |

Khác biệt thật hiện có: loại đánh thường (cận chiến vs tầm xa) và con số chỉ số. Chiêu thì mỗi nghề một kiểu hành vi nhưng cùng khung (K / L / Space).

### A2. Bộ chiêu: 18 chiêu = 3 nghề × (nhập môn + gói I + II + III) + 6 biến thể (skills.json)
Mốc mở (progression.skillUnlocks): K nhập môn cấp 3 · gói I cấp 20 (thay K, cần nghi thức MQ04-04) · gói II cấp 40 (phím L, MQ08-04) · gói III cấp 50 (phím Space, MQ10-03). Trần cấp 50.
→ **Cấp 3–39: chỉ 1 chiêu. Cấp 40–49: 2. Cấp 50 mới đủ 3.** Đây là lý do Harry thấy "mỗi nghề chỉ 1 chiêu".

| Nghề | K (cấp 3 → 20) | L (cấp 40) | Space (cấp 50) |
|---|---|---|---|
| Hộ vệ | Khiên Sao nhập môn: chặn trước mặt 2,2 s · 15 💧 · 6 s → gói I: +phản tia sao ×1,6 atk, 2,6 s · 20 💧 · 7 s | Bước Chân Sấm: lao 3,2 ô, hất quái, **0 sát thương** · 18 💧 · 6 s | Hộ Thần Ánh Sáng: vòm 360° 3,5 s, **0 sát thương** · 30 💧 · 18 s |
| Xạ thủ | Tên Xuyên Lá: ×2,4 atk (nhập môn) → ×2,6 xuyên mọi quái · 12–16 💧 · 4–4,5 s | Bẫy Dây Leo: làm chậm vùng 4,5 s, **0 sát thương** · 20 💧 · 8 s | Mưa Sao: 3 đợt × 2,2 atk · 34 💧 · 16 s |
| Pháp sư | Tia Lửa ×1,9 (nổ ×0,6) → Cầu Lửa ×2,3 (nổ ×0,7) · 14–18 💧 · 3,5–4 s | Vòng Băng: làm chậm vùng 5 s, **0 sát thương** · 22 💧 · 8 s | Bão Ánh Sáng: 3 đợt × 2,4 atk · 36 💧 · 16 s |

Biến thể (sách): Khiên Neo, Sấm Rền (×0,6 atk + choáng 1 s), Tên Chẻ Ba (3 × ×1,56), Dây Trói, Lửa Nảy (×2,0, nảy 3 lần × 0,7), Tường Băng.

### A3. Công thức sát thương thật (sim)
- **Đòn đánh thường**: `atk × hệ số vũ khí` → nhân biến thiên ngẫu nhiên 0,9–1,1 → `mitigate`: `dmg × 50 / (50 + Phòng thủ quái)`, tối thiểu 1.
- **Chiêu gây sát thương** (`sim/skills.ts`): `atk_hiện_tại × damageMul` (cùng bước biến thiên và giáp quái như trên). `atk_hiện_tại` đã gồm cấp, vũ khí, đồ, nội tại → **chiêu đã theo Tấn công, nhưng không theo chỉ số nào khác**. Đạn/chiêu bắn còn × (1 + rangedDamage của bộ đồ, trần +100%).
- **Chiêu không có sát thương**: Khiên (trừ phản công ×1,6 atk), Bước Chân Sấm, Vòm, Bẫy, Vòng Băng, Khiên Neo, Dây Trói, Tường Băng. Tức là 4/6 chiêu Hộ vệ và 3/6 chiêu mỗi nghề còn lại **không scale theo chỉ số nào**.
- **Hồi chiêu**: `round(cooldownMs_theo_bậc × (1 − cdr đồ))`, cdr đồ trần 40%. Mỗi bậc sách: −10% hồi chiêu, +10% hiệu lực (durationMs, damageMul, radius, tiles…). Không chỉ số nào khác giảm hồi chiêu.
- **Mana**: tốn `manaCost × (1 + skillCost của bộ đồ)` (giảm tối đa 50%). Hồi **2 mana/giây cố định** (+ đồ tối đa +6). Mana tối đa chỉ là bể chứa.
- **Khoảng cách với đánh thường**: cung 428 ms/đòn ≈ 2,3 đòn/s × 1,0 atk; kiếm 360 ms ≈ 2,8 đòn/s. Chiêu K Xạ thủ 2,6 atk mỗi 4,5 s ≈ **0,58 atk/s**, tức khoảng **¼ sức đánh thường** (và lúc ra chiêu 0,33 s không đánh được). Chiêu K Pháp sư ≈ 0,58 atk/s (+nổ). Kết luận: bấm chiêu chỉ cộng ~15–25% sát thương, không phải "đòn nổi bật".

### A4. Sách chiêu / Ấn (skillBooks.ts, progression.skillBooks — đã chốt 24/10, memory skill-books-decided)
- Trang sách: bậc 1→2 tốn 2 trang, 2→3 tốn 4 trang. Mỗi bậc −10% hồi chiêu, +10% hiệu lực. **Chỉ áp cho gói I/II/III**; chiêu nhập môn không nâng bậc được (`packSkills` bỏ nhập môn).
- Sách biến thể: mở dạng 2 của gói I/II (6 biến thể), đổi miễn phí ở làng.
- Ấn (bậc 3, 1 ô): Choáng +0,5 s · Hồi 5% máu · Tiết kiệm −20% mana · Rộng +20% vùng/tầm.
- Bible chặn: sách không thêm slot kỹ năng, chỉ nâng bậc/biến thể; Main qua game không cần sách (PROPOSAL-SACH, ràng buộc bible v1.2).

### A5. Chỉ số nào đang thật sự ảnh hưởng gì
| Chỉ số | Ảnh hưởng hiện tại | Nhận xét |
|---|---|---|
| 🗡 Tấn công | Mọi đòn + chiêu sát thương (×hệ số) | Có lợi rõ, nhưng nghề nào cũng ăn như nhau |
| 🛡 Phòng thủ | Sát thương nhận × 50/(50+thủ) | Có lợi rõ; chiêu không dùng thủ |
| ❤️ HP | Số đòn chịu được; Ấn Hồi % HP | Rõ; không liên quan chiêu |
| 💧 Mana | Chỉ là bể chứa (hồi cố định 2/s) | Gần như không lợi: Pháp sư 384 mana vs Hộ vệ 138 chỉ khác thời gian xả liên tục (~50 s vs ~25 s khi dùng cả 3 chiêu) |
| 👟 Tốc độ | Chạy nhanh hơn, trần +30% (mốc cấp +2%/mốc ×5, tối đa 130%) | Né đòn; không đụng chiêu. Xạ thủ hơn 7,5% nền |
| cdr / skillCost / manaRegen / rangedDamage | Chỉ có trên đồ phụ và bộ đồ | Là thứ duy nhất đụng chiêu, người chơi ít thấy |

### A6. Hiển thị cho người chơi (skillPopup.tsx)
Pop-up chiêu chỉ hiện: tên, 1 câu `desc`, 💧 mana, ⏱ giây, 📖 nếu biến thể. **Không hiện**: sát thương theo gì, hệ số, bậc, "mạnh lên thế nào". Câu mô tả như "Phóng đốm lửa vào mục tiêu gần nhất, nổ nhỏ quanh nó" — đúng ý Harry "quá sơ sài".

### A7. Ràng buộc golden n=1 (PD-418)
- Bot golden **dùng chiêu**: `sim/bot.ts` bấm K (và L/Space nếu hành vi slow_zone/root_zone/slam/rain). Kịch bản golden gọi `skillsFor(content, cls, lvl)` **không truyền cờ** và dùng `referenceHeroStats` (đã gồm đồ tham chiếu).
- Vì vậy đổi `damageMul`, `cooldownMs`, `manaCost` của chiêu hiện có, hoặc thêm chiêu mới tự mở theo cấp (không cờ), đều **đổi golden** → cấm với Rừng/Làng/lõi; Vùng 2–5 (18 kịch bản M4) chỉ tạo lại khi đủ 4 điều kiện của PD-418.
- Đường an toàn đã có tiền lệ: sách/Ấn đi qua `applySkillProgress` chỉ khi có cờ nhân vật → golden không thấy. Mọi cơ chế mới nên đi cùng đường này (cờ / tuỳ chọn World mặc định tắt).

## Phần B · Vấn đề
1. **3 nghề chưa khác biệt về lối chơi**: khác nhau ở vũ khí và con số; không có "việc riêng" của từng nghề (đỡ đòn cho đội / bắn xa nhiều / phép vùng).
2. **Chỉ 1 chiêu suốt cấp 3–39** (chiếm 80% hành trình). Chiêu thứ hai mở ở cấp 40, thứ ba ở 50 — vào lúc game sắp hết.
3. **Chiêu yếu so với đánh thường** (¼ sức) và cooldown ngắn nhưng không có lý do để canh cooldown; 9/18 chiêu không có sát thương và không theo chỉ số nào.
4. **Mana / Nhanh nhẹn / (HP) không có lợi ích rõ**: mana là bể chứa; tốc độ không chạm chiêu; HP không liên quan chiêu.
5. **Chiêu không "lớn lên"**: chỉ theo Tấn công; nhập môn không nâng bậc được; bậc chỉ có sau cấp 20 và cần trang sách (giới hạn nguồn trang).
6. **Mô tả sơ sài**: không nói theo chỉ số nào, hồi chiêu ra sao, có bậc không; trẻ chưa đọc cũng không nhìn thấy "mạnh theo cái gì".

## Phần C · Phương án (chi phí tăng dần)

Nguyên tắc chung cho trẻ 5–9 tuổi: icon trước, một chỉ số chủ mỗi nghề (không bảng số), không thêm phím, không thêm nút phụ; không lootbox/ép nạp/streak (CLAUDE.md); bible: không thêm slot kỹ năng.

### PA-1 · Làm rõ, không đổi sim (chi phí S)
- Viết lại 18 mô tả: nêu rõ "sát thương = N × Tấn công", hồi chiêu giây, bậc.
- Pop-up thêm dòng "mạnh theo" (icon 🗡/🛡/💧/👟 — hiện cũng chỉ là 🗡 hoặc "không sát thương") và ⭐ bậc hiện tại.
- Cho chiêu nhập môn nâng bậc được (cùng cơ chế trang).
- Golden: 0 đổi (dữ liệu/UI). Cân bằng tổ đội: không đổi.
- Không giải được IN-09 (khác biệt nghề) và vẫn chỉ 1 chiêu suốt cấp 3–39.

### PA-2 · Chỉ số chủ mỗi nghề + mở chiêu sớm + chiêu lớn lên (chi phí M) — KHUYẾN NGHỊ
Gồm 4 khối; mọi khối đi qua đường "cờ / tuỳ chọn World mặc định tắt" nên golden n=1 giữ nguyên bit.

**(a) Chỉ số chủ — mỗi nghề có một chỉ số thật sự làm chiêu mạnh/nhanh** (tạm, [cân bằng] sau playtest):
| Nghề | Chỉ số chủ | Tác dụng lên chiêu | Công thức [đề xuất] | Ví dụ cấp 50 |
|---|---|---|---|---|
| Hộ vệ | 🛡 Phòng thủ + ❤️ HP | Khiên/vòm kéo dài; phản công/nện mạnh theo thủ; chặn được đòn thì hồi máu | thời gian khiên × (1 + Thủ/400, tối đa +50%); sát thương phản công/nện thêm 0,5 × Thủ; mỗi lần khiên đỡ 1 đòn hồi 3% HP tối đa (tối đa 1 lần/giây) | Thủ 86 → khiên +21%; +43 sát thương phản công |
| Xạ thủ | 👟 Nhanh nhẹn | Mọi chiêu hồi nhanh theo tốc độ cộng thêm | giảm hồi chiêu = 1 × % tốc độ vượt nền (cộng chung với cdr đồ, chung trần 40%) | mốc +10% + đồ +10% → hồi chiêu −20% |
| Pháp sư | 💧 Mana | Chiêu phép mạnh và rộng theo bể mana | mỗi 10 mana tối đa = +1% sát thương/vùng chiêu, tối đa +40% (chỉ Pháp sư; xả mana hết thì hồi nhanh hơn: hồi mana × (1 + 0,25) khi dưới 25% mana) | Mana 384 → +38% |
→ Khi đó ❤️ / 💧 / 👟 đều "có lợi rõ" theo nghề; 🗡 vẫn tăng sát thương cho cả ba.

**(b) Công thức sát thương chiêu chuẩn** (một dòng cho mọi chiêu):
`Sát thương = Tấn công × hệ số chiêu × (1 + 10% × (bậc − 1)) × (1 + Chủ lực nghề) × (1 + Ấn/bộ đồ)` → biến thiên 0,9–1,1 → trừ giáp quái (giữ nguyên).
Chiêu không sát thương (khiên, bẫy…) dùng cùng khung cho **thời gian / vùng / số giây trói-chậm**: `giá trị gốc × (1 + 10% × (bậc − 1)) × (1 + Chủ lực nghề)`.

**(c) Hồi chiêu**: `hồi chiêu = gốc × (1 − 10% × (bậc − 1)) × (1 − min(40%, cdr đồ + giảm nhờ Nhanh nhẹn))` (giữ cơ chế hiện có, thêm nguồn Nhanh nhẹn cho Xạ thủ). Hiển thị ⏱ số giây thật sau mọi giảm.

**(d) Chiêu thứ 2, 3 xuất hiện sớm (giữ nguyên 3 phím K/L/Space, không thêm slot)**:
- Thêm 6 chiêu nhập môn: **L cấp 10** (hết Rừng) và **Space cấp 30** (hết Đầm), mỗi nghề 1 chiêu, cùng hành vi đã có (dash / slow_zone / rain / shield…) nhưng yếu hơn bản gói. Gói II (cấp 40) và gói III (cấp 50) **thay thế** bản nhập môn cùng phím, đúng cơ chế K hiện nay ("gói sau thay bản nhập môn").
- Kết quả: cấp 3–9: 1 chiêu · 10–29: 2 chiêu · 30+: 3 chiêu. Mỗi nghề ra 2 chiêu có sát thương/hiệu ứng ngay từ cấp 10.
- Gợi ý nội dung (tên tạm; Dom/Harry chốt): Hộ vệ L "Lao Khiên" (lao ngắn, hất quái, hồi 8 s), Space "Dựng Lá Chắn Lớn" (vòm 2 s, hồi 22 s); Xạ thủ L "Bẫy Nhỏ" (làm chậm vùng nhỏ), Space "Sao Rơi" (1 đợt); Pháp sư L "Băng Nhỏ" (chậm vùng), Space "Cột Sáng" (1 đợt).
- Mốc mở theo cấp thuần (không nghi thức) cho 2 chiêu nhập môn mới; nghi thức vẫn giữ cho gói I/II/III.

**(e) Lên cấp chiêu**: 
- Cơ chế bậc 1–3 (trang sách, −10% hồi chiêu / +10% hiệu lực mỗi bậc) giữ nguyên; **mở cho cả chiêu nhập môn K/L/Space**, nâng bậc trả bằng cùng loại trang → bậc đi cùng chiêu khi thay gói (bậc đã mua của nhập môn giữ nguyên bậc sang gói, tránh phí). Nếu không giữ được bậc thì ghi rõ trên UI (câu hỏi mở Q3).
- Bậc hiện bằng ⭐⭐⭐ cạnh icon; không thêm đồng tiền mới.
- Nguồn trang: bảo đảm 12 trang từ SQ-THU (PROPOSAL-SACH) đủ nâng 2 chiêu; thêm 1 trang khi hạ boss lần đầu mỗi vùng (5 trang) [đề xuất] để người chơi thường cũng có bậc 2 ở nhập môn. Không lootbox, không streak.

**Tác động golden n=1 (PD-418):** 0 đổi nếu thực hiện đúng 3 cổng — (1) `Chủ lực` và bậc chỉ vào qua `applySkillProgress` (cờ) / tuỳ chọn World `skillScale` mặc định tắt, golden không truyền → hệ số 1; (2) 6 chiêu nhập môn mới đánh dấu `appOnly` trong dữ liệu, `skillsFor` bỏ qua khi gọi không có cờ (đúng cách golden/test gọi); (3) giữ nguyên `damageMul`, `cooldownMs`, `manaCost` của 18 chiêu hiện có. Điều kiện nghiệm thu: `npm run test` phần `src/sim/golden/*` 0 khác biệt, `check-boundaries` sạch. **Không** dùng đường tạo lại golden.
**Tác động cân bằng tổ đội:** chiêu thêm ~+15–35% sát thương tổng nhờ Chủ lực + bậc → boss nhanh hơn vài % (bot golden không dùng chiêu hết lực nên `balance.test.ts` không đo được → cần playtest 2–3 người). Giữ `maxHitPct` (một đòn ≤ 40% HP) và `partyScale` (enemyHpMul 2/3 ở 2/3 người) nguyên; nếu playtest thấy boss 3 người < 1,3 phút thì chỉnh hệ số Chủ lực, không chỉnh partyScale. Hộ vệ còn có giá trị đội rõ hơn (khiên kéo dài + hồi máu khi đỡ + Khiên Neo cho đồng đội), Pháp sư/Xạ thủ có vai trò vùng/dọn nhóm, giảm cảnh "ai cũng như nhau".

### PA-3 · Hệ nghề đầy đủ (chi phí L–XL)
- Mỗi phím cho **chọn 1 trong 2 chiêu** theo nghề (cây nhỏ), thêm "đòn đặc trưng" thay hệ số vũ khí (Hộ vệ kéo/khiêu khích, Xạ thủ combo bắn liên tiếp, Pháp sư nạp phép), sao chiêu 5 cấp thu bằng cách dùng chiêu hạ quái, chiêu phối hợp trong đội.
- Phải đổi chiêu hiện có và hệ số đánh thường → **đổi golden** (PD-418: Rừng/Làng/lõi không được đổi; Vùng 2–5 chỉ khi đủ điều kiện) và cân bằng lại toàn bộ partyScale + boss. Cần Harry duyệt baseline mới.
- Cho trẻ 5–9: nhiều lựa chọn hơn, dễ ngợp. Chỉ nên cân nhắc sau khi PA-2 chạy và có số liệu chơi.

| | PA-1 | PA-2 (khuyến nghị) | PA-3 |
|---|---|---|---|
| Khác biệt nghề (IN-09) | Không | Có (chỉ số chủ + vai trò) | Có, sâu |
| Số chiêu cấp 3–39 | 1 | 1 → 2 (cấp 10) → 3 (cấp 30) | 1 → 3, có lựa chọn |
| Sát thương theo thuộc tính / hồi chiêu / lên cấp (IN-23) | Chỉ ghi rõ | Có, một công thức chung | Có, nhiều tầng |
| Golden n=1 | 0 | 0 (qua cổng cờ, kiểm bằng test) | Đổi, cần PD-418/baseline mới |
| Chi phí ước tính | ~2 ngày, 1 Dev FE, ~0,2M token | ~6–8 ngày công, 2 Dev (sim + UI) + Dom + QC, ~1,2–1,6M token | > 3 tuần, > 4M token |
| Rủi ro | Không giải IN-09, vẫn 1 chiêu | Cân bằng tổ đội cần playtest | Đổi baseline, hồi quy lớn |

## Phần D · Khuyến nghị

**Chọn PA-2.** Vì: giải đúng 2 điều Harry nêu (khác biệt nghề; chiêu rõ ràng và lớn lên), mở chiêu thứ hai ở cấp 10 (đúng hình ảnh "mỗi nghề đáng chơi"), golden n=1 giữ nguyên bit nhờ đường cờ có tiền lệ, chi phí vừa. PA-1 là phần đầu của PA-2 (có thể phát hành trước nếu cần gấp, ~2 ngày).

### D1. Mẫu mô tả chiêu mới (ngắn, icon trước)
```
[icon lớn]  Tên chiêu   ⭐⭐☆            (⭐ = bậc)
Một câu ≤ 8 từ, động từ đứng đầu.         (🔊 đọc to)
💧18   ⏱4,5 s   🗡 mạnh theo Tấn công     (hàng chip: mana · hồi chiêu · "mạnh theo" 🗡/🛡/💧/👟)
```
Dòng chi tiết (chạm "?", cho phụ huynh/người đọc được): `Sát thương = 2,6 × 🗡 · Bậc 2: −10% hồi chiêu, +10% mạnh · Chủ lực nghề: +38% (💧 384)`.
Ví dụ viết lại 3 chiêu K:
- Tên Xuyên Lá ⭐ — "Bắn một mũi tên xuyên mọi quái." · 💧16 · ⏱4,5 s · 🗡 · chi tiết: 2,6 × 🗡; Xạ thủ: hồi nhanh hơn theo 👟.
- Cầu Lửa ⭐ — "Ném cầu lửa, nổ quanh quái." · 💧18 · ⏱4 s · 🗡+💧 · chi tiết: 2,3 × 🗡 (nổ 0,7 ×); +1% mỗi 10 💧.
- Khiên Sao ⭐ — "Đỡ đòn phía trước rồi bắn trả." · 💧20 · ⏱7 s · 🛡 · chi tiết: giữ 2,6 s (+1% mỗi 4 🛡); phản công 1,6 × 🗡 + 0,5 × 🛡; đỡ được đòn hồi 3% ❤️.
Quy tắc: 1 câu, không số trong câu chính (số nằm ở chip); mọi chiêu có chip "mạnh theo"; chiêu không sát thương ghi "giữ N giây"/"chậm N giây" thay cho sát thương. Mẫu format đăng ký thêm vào `.claude/FORMATS.md` khi chốt (loại "Mô tả chiêu").

### D2. Việc Dev (đề xuất thứ tự, mỗi dòng 1 thẻ)
1. **Dev BE (sim/domain)** — công thức chung `Chủ lực nghề` + bậc: trường `skillScale` mặc định tắt trong World/Hero; cộng nguồn "Nhanh nhẹn → hồi chiêu" vào `cdMul` (chung trần 40%); `applySkillProgress` mở cho chiêu nhập môn; hồi 3% HP khi khiên đỡ đòn. Test: `skills.test`, `skillBooks.test`, `classes.test`, golden 0 khác biệt, `check-boundaries`.
2. **Dev BE (content)** — 6 chiêu nhập môn mới trong `skills.json` + `progression.skillUnlocks` (L cấp 10, Space cấp 30, cờ `appOnly`), sửa schema `schemas.ts`; `skillsFor` bỏ qua `appOnly` khi không có cờ; thay thế bản nhập môn khi gói II/III mở (cơ chế đã có cho K).
3. **Dev FE** — `skillPopup.tsx` + Balo → Sách: hàng chip "mạnh theo", ⭐ bậc, dòng chi tiết có số thật (tính từ sim, không viết cứng); `HudScene`/nhãn mở cấp 10, 30; nâng bậc nhập môn trong tab Sách.
4. **Designer Dom** — 6 icon chiêu nhập môn mới + 4 icon "mạnh theo" (🗡🛡💧👟) + ⭐; kiểm pop-up ở 667×375 và 932×430 không cuộn.
5. **PO/BA** — viết lại 18 + 6 mô tả theo mẫu D1; ghi PD mới; US + AC (Gherkin do BA).
6. **QC/Tester** — TC: mỗi nghề có 2 chiêu ở cấp 10; số trong pop-up khớp sim; golden 0 đổi; playtest tổ đội 2–3 người trên boss Rừng, Mỏ.
7. **Tech Lead Ben** — soát an toàn golden (3 cổng ở Phần C) và cân bằng tổ đội trước khi merge.

### D3. Giả định tạm của PO (ghi sổ sau khi chốt; không hỏi Harry)
- Số hệ số Chủ lực là [đề xuất], chỉnh bằng playtest, không phải bảng cứng.
- Giữ nguyên bậc 3 và 3 phím; không thêm Ấn mới ở đợt này.
- Tên 6 chiêu nhập môn là tên tạm, kế thừa luật "tên dễ đổi" của SKILL-01.
- PA-1 có thể tách làm bản vá nhỏ nếu cần ra sớm.

### D4. Câu hỏi mở cho Jarvis + Mia khi chốt (mặc định ghi sẵn)
- Q1. Mốc L cấp 10 / Space cấp 30: giữ? (mặc định: giữ, khớp hết Rừng / hết Đầm).
- Q2. Chủ lực Hộ vệ có kèm "hồi 3% máu khi khiên đỡ" hay chỉ kéo dài khiên? (mặc định: có; Hank/Ben đo xem có làm Hộ vệ quá trâu ở tổ đội).
- Q3. Bậc nhập môn có giữ khi lên gói? (mặc định: giữ bậc; tránh phạt người chơi).
- Q4. 6 trang sách bổ sung từ boss lần đầu mỗi vùng: chấp nhận? (mặc định: 1 trang/vùng, tổng 5).

## Lịch sử
- v1.00 · 2026-12-26 · Tạo bản đề xuất (Phần A–D), đo từ code nhánh docs-us-ac-tc; chưa chạy test · (PO) Mia · K-251226-94
