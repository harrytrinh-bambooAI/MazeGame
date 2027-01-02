# REVIEW-DUOC-SI-NUMBERS · Soát kỹ thuật 30 ô số Dược Sĩ (S97-03)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-656

Soát: `Docs/product/DUOC-SI-SKILL-NUMBERS.md` v1.01 (Kane, K-251231-663; 30 ô không đổi số so với v1.00) trên `origin/docs/us-093` @b667b1e2, cùng `PO-DECISIONS.md` v1.77 (PD-666..673). Mã: `origin/release/0.9.7` = `v0.9.6` @49a957c2 (đọc 31/12 13:50, mọi `tệp:dòng` theo commit này). Đối chiếu: `US-097-DUOC-SI.md` v1.00, PD-666 (cộng dồn tới +30 %), PD-667 (trần 6 lớp), PD-668 (ai nhận bình), PD-672 (câu kỹ thuật giao Ben), `TECH-DUOC-SI-097.md` v1.02.
Chỉ soát kỹ thuật: sim có làm được không, có đụng golden không, công thức cột "Sát thương" có khớp cách sim chạy không. Không đổi số (số thuộc Kane, cân bằng thuộc Helen S97-23). Câu B1–B10 trả lời ở TECH v1.02 mục 11.

## 1. Kết luận
- **Golden: 0 ô làm lệch.** Không kịch bản golden nào dùng `alchemist`; mọi tham số mới là khoá tuỳ chọn, vắng thì đi đường cũ (TECH mục 4 G5, G6). Khoá mới duy nhất ở dữ liệu dùng chung: `combat.json` thêm 3 vũ khí và khoá tuỳ chọn `aoeRadius` cho `ranged` (mục 3), không đổi giá trị cũ.
- **Sim làm được cả 30 ô**, với 6 tham số tuỳ chọn mới (bảng mục 2). Không cần behavior mới ngoài `potion` (đã có trong TECH mục 3).
- **Cần Kane sửa / ghi rõ: 4 điểm** (K1–K4). **Chuyển Mia: 1 điểm** (M1: buff Dược Sĩ với vật bổ trợ K-393). Các lệch Kane ↔ US về giáp, cộng dồn, trần lớp, ai nhận bình đã chốt ở PD-666..668, 672 trước khi push bản này.

## 2. Tham số tuỳ chọn mới mà 30 ô cần (vắng = đường cũ)
| # | Tham số | Ở đâu | Ô dùng | Ghi chú golden |
|---|---|---|---|---|
| T1 | `poisonStacks`, `poisonMs` trên đạn / vùng / strike | `skills.ts:69` `power_shot`, `:95` `bounce_shot`, `:291` `slow_zone`; `world.ts:1277` nổ | mọi ô Độc | chỉ chạy khi có, `anyPoison` (TECH G1) |
| T2 | `slowUntil` / `slowMul` **trên quái** | `Enemy`; đọc ở `enemy.ts:272` trong nhánh `if` | 10a/b/c (chậm 2000 ms) | Hiện chỉ có vùng chậm `w.slowAt(pos)`, không có chậm theo quái. Chậm 2 s ≠ độc 5 s nên không dùng chung `poisonUntil` |
| T3 | `poisonEveryMs`, `poisonMax` trên vùng chậm | `w.slowZones` (`skills.ts:319`) + vòng nhịp độc | 40a/b/c (Vạc Bong Bóng Lớn) | `slow_zone` hiện chỉ đánh 1 lần lúc đặt (`skills.ts:302-317`), không có nhịp |
| T4 | `bounces` truyền qua `power_shot` | `skills.ts:80-91` (hiện không truyền `bounces`) | 20c (chùm 5, nhảy 1 lần) | vắng = 0 |
| T5 | `burstAt` / `burstMul` / `chainMax` (nổ khi đủ lớp) | vòng nhịp độc → `w.strikes` | 30a/b/c, 50a/b/c | chỉ khi có độc |
| T6 | `ranged.<vũ khí>.aoeRadius` / `aoeMul` | `schemas.ts:341-357` (chưa có khoá), `world.ts:1043` (đang cứng `aoeRadius: 0`) | đòn thường Bình Ném | đổi `0` thành `r.aoeRadius ?? 0`: vũ khí cũ vắng khoá → y như cũ |

## 3. Soát 30 ô
Ký hiệu: **OK** = sim làm được, số khớp cách sim tính · **Kx** = Kane sửa / ghi rõ · **Mx** = chờ Mia.
| Mốc | Chiêu · dạng | Dựng trong sim | Kết quả | Ghi chú |
|---|---|---|---|---|
| 10 | Bong Bóng Ngủ Gật a | `power_shot` + `aoeRadius` 64 + T1 + T2 | OK | 💤 chỉ là hình (G4); không dùng `stunMs` |
| 10 | Bong Bóng Ngủ Gật b | `slow_zone` `aheadTiles` 0, `radius` 144, `damageMul` + T1 + T2 | OK | |
| 10 | Bong Bóng Ngủ Gật c | `power_shot` `count` 5 × 0,2 + T1 | K1 | "tối đa 1 lớp mỗi lần phun": dựng bằng **chỉ bong bóng giữa mang độc** (không thêm trạng thái theo lần phun). Kane ghi `spreadDeg` (≤ 3°) để 5 bong bóng cùng trúng 1 quái ở 2–4 ô; góc rộng hơn thì cột "Sát thương" 2 là trần, không phải số thật |
| 10 | Bình Sức Mạnh a / b / c | `potion` `pick` a `nearest` / b `self_zone` / c `cone` (TECH mục 11 B5) | OK | Theo PD-668. Bán kính 64 của dạng a không cần (người nhận là 1 bé); Kane có thể bỏ. Dạng c cần nửa góc chùm (dùng chung `spreadDeg`, K1) |
| 20 | Độc Truyền Nhiễm a | `bounce_shot` (`skills.ts:95`) `bounces` 2, `bounceRangeTiles` 3 + T1 | K2 | "3 quái gồm quái đầu" = `bounces` 2: OK. "Bỏ qua quái đã dính độc": `bounce_shot` chỉ bỏ quái **đã trúng viên này**; luật "đã dính độc" là luật mới. Đề xuất giữ luật có sẵn, Kane sửa câu |
| 20 | Độc Truyền Nhiễm b | `slow_zone` + T1 | OK | |
| 20 | Độc Truyền Nhiễm c | `power_shot` `count` 5 + T1 + T4 | OK | Chỉ bong bóng giữa mang độc + nảy (như 10c) |
| 20 | Bình Chạy Nhanh a / b / c | `potion` | OK | Tốc độ **di chuyển** (`world.ts:1071`, cùng chỗ buff K-393) |
| 30 | Độc Tích Lớp a / b / c | T1 2 lớp + T5 (đủ 3 lớp nổ, lớp về 0) | K3 | Một lần dùng chỉ cho **2** lớp < 3 → không tự nổ. Cột "Sát thương" (3,6 / 3,5 / 3,6) đang cộng nổ × 1,0 → số của **một lần dùng** là 2,6 / 2,5 / 2,6 (combo 2 lần mới nổ). Vẫn trong biên 0,9–5,0. Kane ghi rõ cột là "combo" hoặc sửa số |
| 30 | Bình Giáp a / b / c | `potion` + `def` × (1 + g) trong `mitigate` ở `world.ts:2132` (TECH Q-Ben-5, chốt theo PD-672) | OK | Làm được, an toàn H1. Mức giảm thật nhỏ (mục 4): việc cho Helen S97-23, không phải lỗi sim |
| 40 | Vạc Bong Bóng Lớn a | `slow_zone` `aheadTiles` 2, `radius` 256, 6000 ms, `slowMul` 0,45 + T3 | K4 | Công thức mục 1 tính 6 lớp chạy đủ 5 s = 6,0. Sim chạy thật (thêm lớp làm mới mốc chung, B2): lớp tăng 1→6 trong 6 s (0,1 × 2 nhịp × 21 = 4,2) rồi 6 lớp thêm 4 s sau khi vùng tắt (4,8) = **≈ 9,0** nếu quái đứng trong vùng hết 6 s. Vẫn trong biên 3,6–10,5 nhưng lên nửa trên, trái câu "nửa dưới biên" ở mục 4 |
| 40 | Vạc Bong Bóng Lớn b / c | như a, `poisonEveryMs` 1200, tối đa 5 | K4 | Cùng cách tính: ≈ **7,4** (Kane ghi 5) |
| 40 | Phước Vô Tận a / b / c | `potion`; giá trị = 6 % (b: 5 %) × số bé còn sống trong vòng (gồm mình, tối đa 5), **chốt lúc ném**; vào danh sách nguồn của 2 loại (sát thương, giáp), kẹp +30 % (PD-666) | OK | a: vòng 192 quanh bé gần nhất được chọn (PD-668). Pet không phải `Hero` nên không bao giờ được đếm (B10); n = 6 vẫn +30 % |
| 50 | Dịch Bùng Phát a / b / c | T1 2 lớp + T5 (≥ 5 lớp nổ × 3,5, chuyền tối đa 3 qua `w.strikes`) | K3 | Như 30: một lần dùng chỉ 2 lớp, không tự nổ; cột 6,5 / 6,3 / 6,3 là combo (cần Vạc 40 hoặc dùng 3 lần). Một lần dùng: 3,0 / 2,8 / 2,8 |
| 50 | Mưa Thuốc Thần a / b / c | `potion` 3 loại, `durationMs` 5000 (c: 3500), **một lần lúc ném**; "mưa 5 s" là hình | OK | Bé bước vào vùng sau lúc ném không nhận (không có vùng buff tồn tại). Celine ghi rõ ở AC-097-7-11 |

Đòn thường (mục 6 bảng Kane): Bình Ném cần T6 (`aoeRadius` 64, hiện đòn thường không nổ vùng). Ống Phun: `count` 5 có sẵn (`schemas.ts:354`), cần `spreadDeg` (K1), không xuyên (`pierce` 0, trừ bộ Lữ Khách `world.ts:1038`). Vạc Thuốc: khoá cận chiến riêng như `hammer` với `arcDeg` 360, `range` 128; phải thêm vào danh sách vũ khí cận chiến cứng `world.ts:953` và `party/link.ts:673` (TECH C2).

## 4. Điểm kỹ thuật ảnh hưởng số (gửi Kane / Helen)
- **Giáp.** `mitigate(d, def) = d × 50 / (50 + def)` (`domain/character/stats.ts:55`). `def` × 1,25 cho mức giảm thật: def 10 → 4 %, def 30 → 9 %, def 60 → 12 % (trần +30 %: 5 % / 11 % / 14 %). Bảng số v1.01 đã ghi số 0,77 "chỉ để so bản sắc": đúng, Hộ vệ vẫn đỡ đòn nhất. Helen đo S97-23 xem bé có thấy được giáp không; muốn mạnh hơn thì đổi số, không đổi đường.
- **Sát thương độc mỗi nhịp.** Nhịp độc đi `engine: true` (TECH D7), đường này **bỏ** `kitDmgMul`, biến thiên, đòn hiểm, khắc hệ và `mitigate` (`world.ts:1837-1842`). Vì vậy mọi hệ số phải chốt **lúc bám** (TECH mục 11 B9). Làm tròn trên **tổng** một nhịp (lớp × 0,1 × ATK …), không làm tròn từng lớp: ATK thấp (cấp 10) làm tròn từng lớp sẽ ra 1 máu / lớp / nhịp bất kể số.
- **Trần độc mỗi giây (AC-097-2-7).** Một `poisonDmg` mỗi quái, lấy **lớn nhất** khi nhiều bé cùng bám; lớp có trần 6 (PD-667) → tổng mỗi giây ≤ 6 × 0,1 × ATK lớn nhất ÷ 0,5 s, n = 1/2/3 không vượt.
- **Buff vật bổ trợ K-393.** `BUFFS.damage.amount` = 0,3 (`buffs.ts`), nhân riêng ở `world.ts:1837`. Nếu cờ `buffDrops` bật và buff Dược Sĩ **nhân** với K-393 (TECH Q-Ben-5 cũ), Hộ vệ = 1,3 × 1,3 × 1,3 ≈ 2,2 > 2,0 của Pháp sư: luật bản sắc thứ nhất của Kane không còn đúng. Chuyển Mia (M1).

## 5. Việc theo người
| # | Ai | Việc |
|---|---|---|
| K1 | Kane | 10c, 20c, đòn thường Ống Phun: thêm `spreadDeg`; ghi "chỉ bong bóng giữa mang độc" |
| K2 | Kane | 20a: sửa "bỏ qua quái đã dính độc" thành "bỏ qua quái viên này đã trúng" (luật có sẵn của `bounce_shot`) |
| K3 | Kane | 30, 50: ghi cột "Sát thương" là combo, thêm số một lần dùng (2,6 / 2,5 / 2,6; 3,0 / 2,8 / 2,8) |
| K4 | Kane | 40: tính lại theo luật lớp tăng dần + làm mới mốc (≈ 9,0 / 7,4 / 7,4) hoặc hạ `poisonMax` / tăng `poisonEveryMs` nếu muốn giữ nửa dưới biên |
| M1 | Mia | Buff Dược Sĩ với vật bổ trợ K-393 cùng loại: nhân hay lấy lớn nhất (PD-666 chỉ nói nguồn Dược Sĩ). Ben đề xuất lấy lớn nhất (TECH mục 11.3) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát 30 ô (bảng số v1.01) + đòn thường 3 vũ khí theo PD-666..673; 0 ô làm lệch golden; 6 tham số tuỳ chọn mới; 4 việc cho Kane, 1 điểm chuyển Mia (K-251231-656) | (Tech Lead) Ben |
