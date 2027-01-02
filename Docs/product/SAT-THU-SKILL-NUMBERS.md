# Số liệu 10 chiêu × 3 vũ khí nghề Sát Thủ (S96-03)
Phiên bản: v1.05 · 2026-12-31
Tác giả: (BA) Kane (BA-2) · thẻ K-251231-550 · Nguồn: `GAMEPLAY-NEXT-PLAN.md` Mục 0B.1 (3 vũ khí) và 0B.2 (bảng 10 chiêu, 💧 · ⏱ gốc [tạm]); `SPRINT-096.md` v1.00 mục S96-03; mẫu số và biên: `src/content/data/classKit.json` trên `origin/release/0.9.6` (35 chiêu gốc + 77 chiêu theo vũ khí của Hộ vệ, Pháp sư, Xạ thủ); cách đặt biến thể theo vũ khí: `WEAPON-SKILL-VARIANTS.md` v1.00 (đọc bản của 27/12, chưa vào git)
Trạng thái: đề xuất BA, chờ Ben soát (S96-03). v1.01 (K-251231-557): chốt số lần lướt `repeat` và đối chiếu TECH-SAT-THU-096 mục 7 (xem mục 6). **Mọi số là [TẠM]**: chưa có chiêu Sát Thủ nào trong code để đo; Helen đo cân bằng ở S96-15.

## 1. Phạm vi và cách đọc
- Chỉ dùng 10 chiêu và 3 vũ khí đã có trong PLAN 0B (Song Đoản Đao, Phi Tiêu Bóng, Móng Vuốt Bóng). Không thêm chiêu, vũ khí hay hành vi mới. Khoá tham số mới nhắc tới (`stealthMs`, `dash.behind`, `backstabMul`, bóng) đã nằm trong thẻ S96-08 / S96-10; cách ánh xạ bóng sang `behavior` do Ben chốt ở S96-02.
- **Mốc cấp 10 / 20 / 30 / 40 / 50**: mỗi mốc có 2 chiêu (Ám + Gió) × 3 vũ khí = 6 ô, tổng 30 ô. Chiêu mở ở đúng mốc, như 3 nghề cũ (không có cấp chiêu riêng).
- **Sát thương** = tổng hệ số `damageMul` × số đòn (`count` × `waves`) trên một mục tiêu, nhân với ATK nghề (cùng cách tính của 3 nghề cũ). "—" = chiêu không gây sát thương.
- **Tầm** (ô, 1 ô = 64) = `rangeTiles`, hoặc `tiles` của lướt, hoặc `aheadTiles` + bán kính / 64 của vùng. Hồi chiêu ghi giây và mili giây (`cooldownMs`).
- Dạng a / b / c theo thứ tự vũ khí ở PLAN 0B.1: a Song Đoản Đao (gần, nhanh), b Phi Tiêu Bóng (xa), c Móng Vuốt Bóng (vùng, nặng).
- Khuôn đổi dạng theo vũ khí giống `WEAPON-SKILL-VARIANTS` §1.3: đổi vai trò, không đổi sức mạnh tổng. Mana lệch ≤ +2 so với dạng a, hồi chiêu lệch ≤ +15 %, dạng xa (b) đổi lấy sát thương mỗi đòn thấp hơn.
- Chiêu "Nhát Sau Lưng": hệ số trong bảng **đã gồm** đòn hiểm ×2,5 (đứng sau lưng, không RNG). Đứng ngoài sau lưng thì chia 2,5.

## 2. Biên 3 nghề cũ (cùng cấp)
Nguồn: `classKit.json` `origin/release/0.9.6`, gộp 35 chiêu gốc + 77 chiêu theo vũ khí (cả 22 biến thể `_v1`) của Hộ vệ, Pháp sư, Xạ thủ, tính bằng script (không tính tay; script là tệp tạm của thẻ K-251231-550, không đưa vào repo). Cột "số chiêu" = số chiêu gốc + theo vũ khí cùng cấp.
| Cấp | Số chiêu | 💧 mana | ⏱ hồi chiêu | Sát thương (hệ số tổng) | Tầm (ô) |
|---|---|---|---|---|---|
| 10 | 29 | 12–20 | 3.4–9,2 s | 1,8–4,4 | xa 7–10 · gần/vùng 2,125–6,0 |
| 20 | 29 | 15–24 | 3.8–9,2 s | 0,8–5,7 | xa 7–9 · gần/vùng 2,125–6,0 |
| 30 | 18 | 17–31 | 6–11,5 s | 0,9–5,0 | xa 5,34–6,34 · gần/vùng 1,0–6,25 |
| 40 | 18 | 26–40 | 11.9–16,1 s | 3,6–10,5 | xa 5,34–9 · gần/vùng 3,0–7,5 |
| 50 | 18 | 30–51 | 17–25,3 s | 3,0–14,0 | xa 5,34–8,5 · gần/vùng 4,0–6,13 |
Ghi chú tầm: chiêu cấp 10 của 3 nghề cũ không có mẫu "gần" nào có tầm (chỉ khiên và bắn xa); dùng biên gần/vùng của cấp 20 làm mốc tham chiếu cho cấp 10. Hóa Bóng không có tầm đánh (tàng hình) nên chỉ so mana và hồi chiêu.

## 3. Bảng 30 ô (10 chiêu × 3 vũ khí)
Chiêu chung: Hóa Bóng · tàng hình 3000 ms, quái bỏ mục tiêu; Lướt Gió · lướt 3 ô; Nhát Sau Lưng · lướt ra sau quái, ×2,5; Lướt Chẻ Đôi · lướt 2 lần liền; Bóng Đánh Theo · bóng đánh 6 s; Lốc Dao · xoay quanh mình, hút nhẹ; Màn Đêm · vùng bóng 5 s; Lướt Liên Hoàn · lướt qua tối đa 3 quái; Phân Thân Bóng · 2 bóng nhử 4 s rồi nổ choáng; Bão Dao · 4 đợt dao gió.
| Mốc | Dòng | Chiêu | Vũ khí | 💧 | ⏱ hồi chiêu | Tầm (ô) | Sát thương | Hiệu ứng riêng của dạng |
|---|---|---|---|---|---|---|---|---|
| 10 | Ám | Hóa Bóng 🌙👤 | a · Song Đoản Đao | 14 | 8 s (8000) | — | — | để lại 1 bóng nhử đứng cạnh 1,5 s; không sát thương [TẠM] |
| 10 | Ám | Hóa Bóng 🌙👤 | b · Phi Tiêu Bóng | 16 | 8 s (8000) | 7 | 1,8 | bóng ném 2 phi tiêu × 0,9 (`count` 2) [TẠM] |
| 10 | Ám | Hóa Bóng 🌙👤 | c · Móng Vuốt Bóng | 16 | 8,8 s (8800) | 2,25 | 1,8 | bóng cào 1 lần vùng bán kính 144 (2,25 ô) × 1,8 [TẠM] |
| 10 | Gió | Lướt Gió 💨🗡 | a · Song Đoản Đao | 14 | 4 s (4000) | 3,0 | 2,0 | 2 nhát × 1,0 trên đường lướt [TẠM] |
| 10 | Gió | Lướt Gió 💨🗡 | b · Phi Tiêu Bóng | 16 | 4,4 s (4400) | 7 | 1,9 | ném 2 phi tiêu × 0,95 khi lướt (`count` 2), tầm ném 7 ô [TẠM] |
| 10 | Gió | Lướt Gió 💨🗡 | c · Móng Vuốt Bóng | 16 | 4,6 s (4600) | 3,0 | 1,8 | vệt vùng dọc đường lướt bán kính 128 × 1,8 (đánh mọi quái trong vệt) [TẠM] |
| 20 | Ám | Nhát Sau Lưng 🌙🗡 | a · Song Đoản Đao | 18 | 6 s (6000) | 3,0 | 3,3 | lướt 3 ô; nhát sau lưng 1,2 × 2,5 = 3,0 + nối thêm 1 nhát 0,3 [TẠM] |
| 20 | Ám | Nhát Sau Lưng 🌙🗡 | b · Phi Tiêu Bóng | 20 | 6,6 s (6600) | 8 | 3,0 | lướt 2 ô ra sau rồi ném 2 phi tiêu: 2 × 0,6 × 2,5 = 3,0; tầm ném 8 ô [TẠM] |
| 20 | Ám | Nhát Sau Lưng 🌙🗡 | c · Móng Vuốt Bóng | 20 | 6,8 s (6800) | 2,5 | 2,8 | lướt 2,5 ô; xé vùng nhỏ bán kính 112 (1,75 ô): 1,12 × 2,5 = 2,8, đánh mọi quái trong vùng [TẠM] |
| 20 | Gió | Lướt Chẻ Đôi 💨🗡 | a · Song Đoản Đao | 18 | 6 s (6000) | 4,8 | 2,0 | `repeat` 2 × 2,4 ô; mỗi lần lướt chém 1 nhát × 1,0 [TẠM] |
| 20 | Gió | Lướt Chẻ Đôi 💨🗡 | b · Phi Tiêu Bóng | 20 | 6,6 s (6600) | 8 | 1,1 | cả chuỗi lướt (`repeat` 2) ném **1 lượt** phi tiêu × 1,1 (không ném mỗi lần lướt); tầm ném 8 ô [TẠM] |
| 20 | Gió | Lướt Chẻ Đôi 💨🗡 | c · Móng Vuốt Bóng | 20 | 6,8 s (6800) | 4,8 | 2,4 | mỗi lần lướt để vệt vùng bán kính 96 × 1,2 [TẠM] |
| 30 | Ám | Bóng Đánh Theo 🌙👥 | a · Song Đoản Đao | 24 | 10 s (10000) | 1,5 | 2,4 | bóng chém 3 nhát × 0,8, tầm 1,5 ô [TẠM] |
| 30 | Ám | Bóng Đánh Theo 🌙👥 | b · Phi Tiêu Bóng | 26 | 10,5 s (10500) | 6,0 | 2,7 | bóng ném 3 phi tiêu × 0,9, tầm 6 ô [TẠM] |
| 30 | Ám | Bóng Đánh Theo 🌙👥 | c · Móng Vuốt Bóng | 26 | 10,8 s (10800) | 2,0 | 2,7 | bóng cào 3 lần vùng bán kính 128 (2 ô) × 0,9 [TẠM] |
| 30 | Gió | Lốc Dao 💨🌀 | a · Song Đoản Đao | 24 | 9 s (9000) | 1,5 | 2,8 | 4 vòng × 0,7, bán kính 96 (1,5 ô), cách 250 ms, hút `pull` 160 [TẠM] |
| 30 | Gió | Lốc Dao 💨🌀 | b · Phi Tiêu Bóng | 26 | 9,5 s (9500) | 6,0 | 2,7 | 3 tia dao ra xa × 0,9, tầm 6 ô [TẠM] |
| 30 | Gió | Lốc Dao 💨🌀 | c · Móng Vuốt Bóng | 26 | 10 s (10000) | 3,0 | 2,8 | 2 vòng × 1,4, bán kính 192 (3 ô), vùng lớn, hút `pull` 160 [TẠM] |
| 40 | Ám | Màn Đêm 🌙⭕ | a · Song Đoản Đao | 34 | 14 s (14000) | — | — | vùng nhỏ bán kính 128 (2 ô) quanh người [TẠM] |
| 40 | Ám | Màn Đêm 🌙⭕ | b · Phi Tiêu Bóng | 36 | 14 s (14000) | — | — | đặt vùng cách người 6 ô, bán kính 128 (2 ô) [TẠM] |
| 40 | Ám | Màn Đêm 🌙⭕ | c · Móng Vuốt Bóng | 36 | 15 s (15000) | — | — | vùng rộng bán kính 224 (3,5 ô) quanh người [TẠM] |
| 40 | Gió | Lướt Liên Hoàn 💨🔗 | a · Song Đoản Đao | 34 | 14 s (14000) | 6,0 | 3,9 | `repeat` 3 × 2 ô; mỗi lần lướt chém × 1,3 [TẠM] |
| 40 | Gió | Lướt Liên Hoàn 💨🔗 | b · Phi Tiêu Bóng | 36 | 14,5 s (14500) | 8 | 3,6 | `repeat` 3 × 2 ô; mỗi lần lướt ném 1 phi tiêu: `throwCount` 3 × 1,2 = 3,6; tầm ném 8 ô [TẠM, PD-653, chờ đo lại K-634] |
| 40 | Gió | Lướt Liên Hoàn 💨🔗 | c · Móng Vuốt Bóng | 36 | 15 s (15000) | 6,0 | 3,75 | `repeat` 3 × 2 ô; mỗi lần lướt vệt vùng bán kính 96 × 1,25 [TẠM] |
| 50 | Ám | Phân Thân Bóng 🌙✖2 | a · Song Đoản Đao | 44 | 20 s (20000) | 5,5 | 3,6 | 2 bóng đặt cách 3 ô; nổ bán kính 160 (2,5 ô) × 1,8 mỗi bóng; choáng 1000 ms [TẠM] |
| 50 | Ám | Phân Thân Bóng 🌙✖2 | b · Phi Tiêu Bóng | 46 | 21 s (21000) | 8 | 3,6 | 2 bóng, mỗi bóng ném 2 phi tiêu × 0,9 trong 4 s; nổ choáng 800 ms (không sát thương); tầm 8 ô [TẠM] |
| 50 | Ám | Phân Thân Bóng 🌙✖2 | c · Móng Vuốt Bóng | 46 | 22 s (22000) | 6,0 | 4,0 | 2 bóng, mỗi bóng cào 2 lần × 1,0; nổ bán kính 192 (3 ô) choáng 1000 ms [TẠM] |
| 50 | Gió | Bão Dao 💨🌪 | a · Song Đoản Đao | 44 | 20 s (20000) | 4,5 | 5,2 | 4 × 1,3; vùng bán kính 192 (3 ô) đặt trước người 1,5 ô; cách 300 ms [TẠM] |
| 50 | Gió | Bão Dao 💨🌪 | b · Phi Tiêu Bóng | 46 | 21 s (21000) | 6,0 | 4,4 | 4 × 1,1; dao bay ra: vùng bán kính 128 (2 ô) đặt trước người 4 ô [TẠM] |
| 50 | Gió | Bão Dao 💨🌪 | c · Móng Vuốt Bóng | 46 | 22 s (22000) | 5,5 | 4,8 | 4 × 1,2; vùng lớn bán kính 224 (3,5 ô) đặt trước người 2 ô [TẠM] |

## 4. Đối chiếu biên theo mốc
Script kiểm 30 / 30 ô: mana, hồi chiêu, sát thương (khi có) nằm trong biên mục 2; tầm nằm trong biên nhóm xa hoặc gần/vùng cùng cấp (khi có tầm đánh). Vi phạm: **0** (Lướt Liên Hoàn b đã lên 3,6 = sàn biên theo PD-653; [TẠM] chờ đo lại K-634).
| Mốc | 💧 Sát Thủ (6 ô) | ⏱ Sát Thủ | Sát thương Sát Thủ | Kết quả |
|---|---|---|---|---|
| 10 | 14–16 | 4–8,8 s | 1,8–2,0 | trong biên |
| 20 | 18–20 | 6–6,8 s | 1,1–3,3 | trong biên (biên 0,8–5,7) |
| 30 | 24–26 | 9–10,8 s | 2,4–2,8 | trong biên |
| 40 | 34–36 | 14–15 s | 3,6–3,9 | trong biên (Liên Hoàn b 3,6 = sàn, PD-653) |
| 50 | 44–46 | 20–22 s | 3,6–5,2 | trong biên |

## 5. [TẠM] và việc cho Helen (S96-15)
- Số lấy từ PLAN (chưa đo): mana + hồi chiêu dạng a của cả 10 chiêu (14·8 s … 44·20 s). Số BA đặt theo khuôn (chưa đo): mọi dạng b / c, mọi hệ số sát thương, tầm, bán kính, thời gian choáng. Cả 30 ô đều giữ [TẠM] tới khi Helen đo.
- Helen đo: (1) chiêu Ám cấp 10 / 20 so với chiêu Gió cùng mốc, số lần hạ quái cùng 1 cú; (2) dạng c (vùng) có mạnh hơn dạng a ở nhóm quái đông không; (3) Phân Thân Bóng và Bão Dao với boss (boss chỉ giảm ưu tiên, theo S96-01); (4) hồi chiêu dạng b / c không vượt trần 2 chiêu cùng lúc của 3 nghề cũ.
- Ba câu cho Ben ở v1.00 (lực hút Lốc Dao, luật "khó thấy" Màn Đêm, ánh xạ bóng sang `behavior`) đã được Ben trả lời ở TECH-SAT-THU-096 v1.00 mục 7; đối chiếu ở mục 6.

## 6. Số lần lướt và đối chiếu TECH-SAT-THU-096 mục 7 (v1.01)
Nguồn: `Docs/tech/TECH-SAT-THU-096.md` v1.00 (Ben, commit `740de10f`) mục 7; đọc 31/12.

**6.1 Số lần lướt `repeat` (Q-Kane-1 phần Lướt Liên Hoàn, Ben hỏi ở TECH 7.3) [TẠM]**
- Lướt Liên Hoàn (cấp 40, cả 3 dạng): `repeat` = **3**, mỗi lần lướt **2 ô** (`tiles` 2), tổng 6 ô đúng cột Tầm của bảng (a, c). Nhận đề xuất "3 × 2 ô" của Ben. Hệ số mỗi lần = hệ số bảng ÷ 3 (1,3 / 1,2 / 1,25), tổng giữ 3,9 / 3,75 cho a / c. **Dạng b (v1.05, PD-653, thay v1.03): `throwCount` 3, mỗi lần lướt ném 1 phi tiêu × 1,2, tổng 3,6** (Chẻ Đôi b vẫn 1 lượt, tổng 1,1). Khớp mô tả "lướt qua tối đa 3 quái".
- Lướt Chẻ Đôi (cấp 20, cả 3 dạng): `repeat` = **2**, mỗi lần 2,4 ô, tổng 4,8 ô đúng bảng (đã có trong TECH 7.3, ghi lại cho khớp). **Dạng b (v1.03, PD-650): cả chuỗi lướt ném 1 lượt phi tiêu × 1,1, tổng 1,1** (khớp AC-096-8-7 / 8-11 và code).
- Biên 3 nghề cũ: cấp 40 sát thương 3,6–10,5, tầm gần/vùng 3,0–7,5; tầm 6 ô trong biên, sát thương 3,75–3,9 trong biên, Liên Hoàn b 3,6 bằng sàn biên. Kiểm biên: vi phạm **0** / 30 ô ([TẠM], chờ đo lại K-634).

**6.2 Trả lời Q-Kane-1 (ghi cả ở US-096 v1.02)**
30 ô `weaponSkills` đã đủ số mana, hồi chiêu, tầm, sát thương (mục 3); 20 ô dạng b / c không còn trống từ v1.00. Tất cả [TẠM], nằm trong biên 3 nghề cũ cùng cấp (mục 4), Helen đo ở S96-15, Ben soát ở S96-03.

**6.3 Đối chiếu bảng số với TECH mục 7**
| Điểm | TECH | Bảng số | Kết quả |
|---|---|---|---|
| Bóng = `behavior` `shadow` (không thực thể mới) | `shadow` `hits 3` (a `radius 48`, c `radius 128`), Phân Thân `count 2`, `spacingTiles 3`, nổ `stunMs` 1000 / 800 / 1000 | Bóng Đánh Theo 3 nhát / 3 phi tiêu / 3 lần cào bán kính 128; Phân Thân 2 bóng cách 3 ô, choáng 1000 / 800 / 1000 | Khớp. Chỗ cần rõ: Bóng Đánh Theo a có "tầm 1,5 ô" (96 px) là tầm bóng chọn quái; `radius 48` là bán kính một nhát chém. Giữ cả hai, không đổi số |
| Lốc Dao dùng `pull` 160 px/s | `rain` `aheadTiles 0`, `pull` 160, `waves` a 4 / c 2, `intervalMs` 250, bán kính 96 / 192; dạng b `power_shot` `count 3`, `spreadDeg` 30, tầm 6 | a 4 × 0,7 bán kính 96; c 2 × 1,4 bán kính 192; b 3 tia × 0,9 tầm 6 | Lệch nhẹ ở v1.00 (bảng chưa ghi hút, chưa ghi nhịp): **đã sửa** thêm `pull` 160 và cách 250 ms vào hai ô a, c. b không hút, khớp |
| Màn Đêm = `slow_zone` + `veil` | `slow_zone` `veil 1` (`slowMul` 1); b `aheadTiles 6`; c `radius 224`; ẩn 5 s, đánh không hết ẩn | a bán kính 128, b đặt cách 6 ô bán kính 128, c bán kính 224; 5 s | Khớp. Tầm đánh "—" là đúng (không sát thương) |
| Lướt Liên Hoàn | `dash` `repeat N` | tầm 6 ô, 3 quái | **Chốt N = 3** (6.1), trước đó bảng thiếu số lần |
| Các chiêu `dash` / `rain` còn lại | Lướt Gió `tiles 3` / `throwCount 2` / `pushRadius 128`; Nhát Sau Lưng `behind 1`, `backstabMul 2,5`, `burstRadius 112`; Chẻ Đôi `repeat 2`; Bão Dao `waves 4` `intervalMs 300`, b `aheadTiles 4`, c `radius 224` `aheadTiles 2` | cùng số ở mục 3 | Khớp, không sửa |
| Hóa Bóng | a bóng nhử hình 1,5 s; b `power_shot` `count 2`; c `slam` `radius 144` | a nhử 1,5 s; b 2 phi tiêu; c bán kính 144 | Khớp |
Kết luận: 2 chỗ sửa (Lốc Dao `pull` + nhịp; Lướt Liên Hoàn `repeat`), 1 chỗ làm rõ (tầm 1,5 ô so với `radius 48`). Không còn lệch.

## 7. Thưởng bộ Bóng Đêm Sao: "+% sát thương hệ" (v1.04, PD-652, [TẠM])
Nguồn thang: `src/content/data/setTiers.json` và `sets.json` trên `origin/feat/sat-thu-096` @ 773078fc (đọc 31/12/2026).
| Mục | Số chốt | Mẫu bộ cũ (khoá dữ liệu) |
|---|---|---|
| Mốc | **6 món** (bộ có 11 ô nên đạt được) | mốc thưởng nhiều chỉ số của bộ cũ: `sets.json` `forest_moss`/`mine_crystal`/`citadel_gear` mốc `pieces: 6`; mốc 2/4/6 + `setTiers.bySet.<id>."6"` |
| Giá trị | **+0,08** (8%) vào khoá phụ `elementDamage`, cộng thêm 1 dòng hiệu ứng vào mốc 6 sẵn có (cạnh `skillCost` −0,05) | `forest_moss` mốc 6 `hp 0,08 + atk 0,05`; `wind_traveler` mốc 4 `rangedDamage 0,10` (khoá phụ cùng dạng, nhóm `extras` của `equipmentBonuses`) |
| Điều kiện | `elements` bật → 0,08; tắt hoặc < 6 món → 0 | cờ `combat.elements` (TECH mục ELEM-GEAR-01) |
| Bậc màu | Không nhân theo bậc (không đổi số khi nâng bậc) | mốc 2..6 của bộ cũ cũng không nhân; chỉ mốc 8–12 nhân `tiers.mult` |
Lý do: thưởng 6 món của bộ cũ cộng 8–12% sức mạnh (cao nhất 3 chỉ số +10%); +8% nằm ở đáy thang, vì sát thương hệ chỉ ăn thêm khi trúng hệ khắc (`strongMul` 1,25) nên tổng không vượt mốc 6 của bộ cũ. Không tạo cơ chế mốc mới. Việc cho Dev: `elementDamage` là khoá phụ MỚI, đi cùng đường với `rangedDamage` (cộng gộp, trần dùng chung kiểu `rangedDamageCap`); chỉ nhân vào sát thương gây ra bằng chiêu có hệ Ám khi `elements` bật. Helen đo ở S96-15.

## 8. Đòn thường 3 vũ khí và Liên Hoàn b (v1.05, PD-653, [TẠM] chờ đo lại K-634)
Nguồn: `Docs/qa/K610-SAT-THU-BALANCE.md` v1.00 (Helen, 45 lượt @50e5eb45). Mục đích: Pháp sư mạnh nhất về sát thương phép (Harry 31/12).
| Mục [TẠM] | Khoá | Cũ | Mới |
|---|---|---|---|
| Song Đoản Đao đòn thường | `combat.json` `dagger` `damageMul` (`hits` 3 giữ) | 1,0 | **0,7** |
| Phi Tiêu Bóng đòn thường | `ranged.shuriken` `damageMul` (`count` 2 giữ) | 0,9 | **0,7** |
| Móng Vuốt Bóng đòn thường | `claw` `damageMul` | 1,2 | **1,5** |
| Lướt Liên Hoàn b | `kit_assassin_gio_40_shuriken` `throwCount` (`damageMul` 1,2 giữ) | 1 (tổng 1,2) | **3 (tổng 3,6)** |
| Đòn hiểm; thưởng bộ Ám | `backstabMul`; `elementDamage` | ×2,5; +8% | giữ nguyên |
Dự kiến theo Helen (ngoại suy, chưa đo): dao dps bot ≈ 97, phi tiêu ≈ 113, vuốt thời gian ≈ 250 s. Đo lại 45 lượt ở K-634.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-31 | Theo PD-653 (K-251231-630): Liên Hoàn b `throwCount` 3, tổng 1,2 → 3,6 (sửa ô, mục 4, mục 6, vi phạm biên 1 → 0); +mục 8 đòn thường dao / phi tiêu 0,7, vuốt 1,5; ghi chờ đo lại K-634 | (PO) Mia |
| v1.04 | 2026-12-31 | +mục 7: bộ Bóng Đêm Sao mốc 6 món +8% sát thương hệ Ám (`elementDamage` 0,08), theo thang bộ cũ (PD-652, K-251231-618) | (PO) Mia |
| v1.03 | 2026-12-31 | Chẻ Đôi b và Liên Hoàn b là 1 lượt phi tiêu cho cả chuỗi lướt: tổng hệ số 2,2 → 1,1 và 3,6 → 1,2; sửa biên mục 4 và mục 6 cho khớp (PD-650, K-251231-606) | (PO) Mia |
| v1.02 | 2026-12-31 | Sửa chính tả ô Phân Thân b: "sát thươn" → "sát thương" (K-251231-563) | (BA) Celine |
| v1.01 | 2026-12-31 | Chốt `repeat` Lướt Liên Hoàn = 3 × 2 ô và Chẻ Đôi = 2; thêm `pull` 160 + nhịp 250 ms cho Lốc Dao; mục 6 đối chiếu TECH mục 7 (K-251231-557) | (BA) Kane |
| v1.00 | 2026-12-31 | Bản đầu: biên 3 nghề cũ theo cấp 10–50, 30 ô (mana, hồi chiêu, tầm, sát thương, hiệu ứng), đối chiếu biên 30 / 30, đánh dấu [TẠM] (K-251231-550) | (BA) Kane |
