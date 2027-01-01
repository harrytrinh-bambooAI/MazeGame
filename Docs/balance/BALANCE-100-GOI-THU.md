# BALANCE-100-GOI-THU · Ngưỡng cân bằng Người Gọi Thú, kế hoạch đo, số mượn tạm
Phiên bản: v1.00 · 2027-01-01 · (BA) Kane (BA-2) · thẻ K-251231-997 (S99-06, AC-099-11-4; gộp K-251231-979, K-260101-07)

**Là đề xuất, Mia (PO) quyết. Mọi số là [TẠM]. Chưa đo lượt nào của Gọi Thú.** Không sửa `src/`, US, PD.

## 0. Nguồn
| Nội dung | Nguồn |
|---|---|
| Thước chung | `Docs/product/NGUONG-DO-NGHE-AN.md` v1.01 (mục 2, 3, 3b); PD-661, 807, 809, 826 |
| Phạm vi, thời điểm | PD-867 (đo trước khi mở cờ), PD-870 (Gấu Rêu), `SPRINT-098.md` mục 8 |
| Số và mã | tag `v0.9.9` (`fd7d6aaa`): `src/sim/beasts.ts`, `bot.ts`, `botBeastmaster*.test.ts`, `combat.json`; `GOI-THU-SKILL-NUMBERS.md` v1.04 |
| Bài đo | harness vòng 3 của Helen (K-251231-890, tạm, ngoài git): `he890-tmp/patch.py`, `batch.sh`, `an890.py`; `sim` / `content` / `domain` ở `0ef69b5f` giống `v0.9.9` (`git diff --stat` rỗng) |

**Lời Harry giữ làm khung:** Hộ Vệ dày, thủ và hồi tốt; Xạ Thủ đánh, bắn, chạy nhanh; Pháp Sư máu và thủ yếu nhưng đòn phép vượt trội; ba nghề mới Harry chơi rồi cân bằng tiếp. Các ngưỡng dưới là **sàn an toàn**, Harry chỉnh khác thì Harry thắng.

## 1. Hai điều trong mã làm đổi cách đặt câu hỏi
1. **Thú không có máu, không bị nhắm** (`beasts.ts` dòng đầu). Không có «thú ngã». Thú mất khi hết hạn, chưa hồi, thiếu mana hoặc **bé ngã**. Nên «thú ngã thì nghề còn bao nhiêu» được đo là «tắt hết thú thì bé còn bao nhiêu» (T2).
2. **Bot đã bấm cả K, L, SPACE cho chiêu gọi thú** (`bot.ts` `readyBeast`, GT-10). Câu «bot chỉ bấm K» ở PD-826 đã cũ với Gọi Thú; chiêu cây ở L / SPACE không phải gọi thú thì bot vẫn có thể không bấm, báo cáo phải in `castBy`.

**Định nghĩa «sát thương thú»** (máy gắn nhãn): đòn của thú chớp và sói con (đạn có đích `home`), thú nhỏ của Còi (`fx = beast_pup`), đòn do vật thú trong `World.beasts` gây ra. Roi Dây, Dây Trói Lan là dây leo, tính «chiêu khác». Pet không tính (bài đo đặt `petId` rỗng). Lưu ý: harness hiện phân nhãn đòn thường / chiêu, thú nhỏ của Còi dễ bị gắn «đòn thường»; Helen phải thêm cột `dmg_beast` và kiểm tổng các cột = `dealt`.

## 2. Ngưỡng Người Gọi Thú
Gộp như PD-807: **S** = cộng 5 vùng (trung bình 3 seed mỗi vùng). Đối chứng giờ = Pháp Sư + Xạ Thủ; đối chứng dps = Pháp Sư. 3 vũ khí: Còi, Trượng, Roi.

### 2.1 Cùng thước với Sát Thủ, Dược Sĩ (PD-826)
| Mã | Đo bằng máy | Đạt khi | Lý do |
|---|---|---|---|
| N1 Không kẹt | `end` ∈ {maxDowns, timeout, stuck20} | 0 lượt ở Rừng, Mỏ, Đầm, Thành; Nhật Nguyệt ≤ 1/9 | bé phải qua được màn |
| N2 Hạ mỗi lượt | `downs` | ≤ 6 mọi lượt (luật nhiễu: vượt đúng 1 thì thêm s10–s12, ≥ 2/6 = Không đạt) | một lượt quá khổ làm bé bỏ |
| N5 Hạ theo ô | trung vị `downs` 3 seed | ≤ 3 (Nhật Nguyệt ≤ 4) | yếu đều một chỗ |
| N3 Giờ | S giờ vũ khí và cả nghề ÷ đối chứng | trong ±25 % | không chậm hẳn, không nhanh hẳn |
| N4 Sức đánh | S dps ÷ Pháp Sư | từng vũ khí và cả nghề ≤ 100 %; cả nghề ≥ 60 % | Pháp Sư vẫn trội; sàn như Dược Sĩ |
| Trần vùng | mỗi vùng, mỗi vũ khí | giờ ≤ +50 % đối chứng cùng vùng; dps ≤ 125 % Pháp Sư cùng vùng | tổng 5 vùng không che được một vùng lệch |

### 2.2 Phần riêng của thú
| Mã | Đo bằng máy | Đạt khi | Lý do |
|---|---|---|---|
| T1 Thú đóng góp | Σ`dmg_beast` ÷ Σ`dealt` (gộp 5 vùng) | cả nghề **20–60 %**; mỗi vũ khí **≥ 15 %, ≤ 60 %**; không ô vùng nào **> 70 %** | dưới sàn thì bé không thấy «gọi thú»; trên trần thì thú chơi thay. Trần vùng 70 % trùng B-D của Dược Sĩ. Sàn không xét từng vùng vì Rừng (cấp 5) chỉ có chiêu nhập môn |
| T2a Bé tự đánh | (`dealt` − `dmg_beast`) ÷ giờ, so dps Pháp Sư (S) | **≥ 35 %** mỗi vũ khí | khi thú chưa hồi, bé vẫn phải đánh được. 35 % ≈ sàn nghề 60 % × phần tự đánh 60 % |
| T2b Tắt hết thú | biến thể: gỡ chiêu `beast_call` / `beast_rush`, tắt thú nhỏ Còi; 3 vũ khí × 5 vùng × 1 seed | 0 lượt kẹt ở Rừng; tổng ≤ 1/15 lượt kẹt (N1) | mất thú không được làm bé đứng hẳn. Không chấm giờ, dps |
| T3a Đứng yên, mê cung | biến thể: `mx = my = 0`, `attack = false`, vẫn bấm chiêu, vẫn uống bình; 3 × 5 × 1 seed | **0/15** lượt xong màn | thú không được chơi hộ |
| T3b Đứng yên, trùm | cùng biến thể, Gấu Rêu, tổ 1, mức Dễ, `creepLive`, 3 vũ khí × 3 seed, trần 8 phút | **0/9** thắng | trùm là chỗ dễ «đứng cho thú đánh» nhất. Nếu bản đánh bình thường cũng không thắng (K-260101-07) thì ghi «không kết luận được», không ghi Đạt |

Chẩn đoán (không là cổng): dps thú dạng a so b / c; số lần tung mỗi chiêu (`castBy`); `lowManaPct`; số thú nhỏ Còi.

### 2.3 Ước trước khi đo (công thức, chưa chạy; chỉ để biết ngưỡng nào dễ trượt)
- Còi: thú nhỏ ≈ 0,70 trên 3,50 hệ số đòn thường mỗi giây (20 %), thêm chiêu thú → T1 ước 35–45 %.
- Trượng, Roi: chỉ có chiêu → T1 ước 10–30 %. **Cấp thấp có thể trượt sàn 15 %.**
- Sức đánh cả nghề ước 66–73 % Pháp Sư (PD-826); T2a của Còi ước sát 35–45 %.

## 3. Kế hoạch đo
### 3.1 Chuẩn bị bài đo (chép harness K-890, không commit vào mã)
1. `WHO` thêm `whistle`, `beaststaff`, `vinewhip`; `clsOf` → `beastmaster`.
2. Đồ: như Sát Thủ phi tiêu / vuốt = đồ tham chiếu (Còi theo vùng) + phần ATK chênh của `set_beast_friend_<vũ khí>` cho Trượng, Roi (Trượng, Roi không có mẫu theo vùng).
3. Thêm cột `dmg_beast`; thêm hai cờ môi trường «tắt thú», «đứng yên»; đổi `OUT`, `CSV`, `HASH` sang thư mục mới.
4. Kiểm trước: 1 lượt mỗi vũ khí có thú được gọi (`castBy` khác rỗng) và tổng cột khớp.

Lệnh (khuôn `batch.sh`):
`H_CELLS=forest:whistle:7,... npx vitest run src/sim/zzH997.test.ts --pool=forks --maxWorkers=1 --testTimeout=1500000`
Bài có sẵn cho AC-099-11-5: `npx vitest run src/sim/botBeastmaster.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` (chạy kèm mỗi vòng).

### 3.2 Vòng 1 (trên số `v0.9.9`)
| Nhóm | Ô | Seed | Lượt | Ghép ca |
|---|---|---|---|---|
| Chính | 3 vũ khí × 5 vùng | s7, s8, s9 | 45 | đối chứng Pháp Sư, Xạ Thủ, Hộ Vệ kiếm s7–s9 **dùng lại** của Helen (K-890), không đo lại |
| Kiểm trôi | Pháp Sư Rừng s1, Song Đao Mỏ s1 | s1 | 2 | khớp từng số mới được dùng lại đối chứng |
| T2b | 3 × 5 | s7 | 15 | |
| T3a | 3 × 5 | s7 | 15 | |
| T3b | 3 vũ khí, Gấu Rêu tổ 1 | s1–s3 | 9 | |
| Luật nhiễu | ô vượt đúng 1 lượt | s10–s12 | ≤ 12 | |
| **Cộng** | | | **86 + ≤ 12** | |

### 3.3 Gấu Rêu (K-260101-07, PD-870) chạy cùng đợt, một người làm
4 bộ (Xạ Thủ, Còi, Trượng, Roi) × tổ 1 và tổ 3 × 6 seed = **48** lượt trên `v0.9.9`, thêm Xạ Thủ trên `v0.9.6` = **12** lượt. PD-870 đòi mọi nghề: bốn nghề còn lại Justin đo thêm trong cùng bài, ngoài số đếm này. Lượt Gọi Thú ghi luôn `dmg_beast` để có T1 trên trùm (chỉ chẩn đoán). Không đo Gấu Rêu Gọi Thú lần hai trong K-997. Bài trùm có sẵn trong `botBeastmaster.test.ts` đang tắt `creepLive`, không dùng để trả lời câu này.

### 3.4 Vòng 2 (AC-099-11-4; sau khi Mia chỉnh số, hoặc trên `rc/1.0.0` cuối nếu không chỉnh)
Seed mới **s13–s15**: Gọi Thú 45 + đối chứng Pháp Sư, Xạ Thủ, Hộ Vệ 45 + T2b, T3a, T3b 39 = **129** lượt (+ ≤ 12 nhiễu). Gấu Rêu chỉ đo lại nếu số trùm đổi.

### 3.5 Chromium
AC-099-11-4 ghi Chromium; chạy cả 45 lượt trên Chromium tốn khoảng 3 giờ thời gian thật mỗi vòng. Đề xuất: headless là số chính + **1 ô Chromium mỗi vũ khí mỗi vòng** (Đầm, s7 / s13) như K-776, PD-805. Lệch giờ hoặc dps > 10 % giữa hai cách thì dừng, tìm nguyên nhân trước khi kết luận. Chưa chạy được ghi TBD + lý do (câu Q-997-3).

### 3.6 Ước công
| Việc | Lượt | Giờ máy (ước, máy tải < 40) |
|---|---|---|
| Vòng 1 headless + Gấu Rêu | 86 + 60 (+ ≤ 12) | 30–45 phút |
| Vòng 2 headless | 129 (+ ≤ 12) | 35–45 phút |
| Chromium | 3 + 3 | 20–30 phút mỗi vòng |
| **Cả hai vòng** | **≈ 275 headless (≤ 299) + 6 Chromium** | **≈ 2–2,5 giờ** |
Ước từ tốc độ K-890 (120 lượt trong khoảng 35 phút, hai dòng song song); lượt trùm tổ 3 chưa đo tốc độ. Viết harness ≈ 1 giờ agent.

## 4. Bốn nhóm số mượn tạm (K-251231-979, bảng ở US-099-7)
| # | Nhóm | Đề xuất | Lý do | Ảnh hưởng dự kiến | Đổi khi |
|---|---|---|---|---|---|
| 1 | 22 mẫu đồ theo khuôn Dược Sĩ | **Giữ** | chỉ số đến từ công thức chung theo cấp, hiếm, ô | 0 lên phép đo. Còn hở: Trượng, Roi không có mẫu theo vùng, rèn công thức vũ khí luôn ra Còi (đúng AC-099-7-11, không phải số) | không đổi trong đo cân bằng |
| 2 | Bảng bậc màu và mốc bộ (như Bong Bóng) | **Giữ**, không thêm màu riêng hệ Sinh Vật | AC-099-7-2 đã chốt bảng chung | 0 (bài đo không mặc bộ). Q-Mia-7 đã đóng (PD-864) | không |
| 3 | Biến thể chỉ số `energy` | **Giữ** | nghề dùng mana, chiêu 16–44, hồi 3 mỗi giây, như Pháp Sư | đồ nghiêng mana hơn công so với `attack` (`itemization.json`) | `lowManaPct` gộp 5 vùng của cả 3 vũ khí **< 5 %** (đủ mana suốt trận) **và** N4 hoặc N3 trượt vì yếu → xét `attack`. Đối chiếu: 9 bộ của K-890 tới giờ đều 0 % |
| 4 | Bộ 6 món: +8 % chiêu hệ Sinh Vật | **Giữ 0,08**; chưa thêm «tốn mana −5 %» | cùng mức hai bộ nghề mới kia | ước tổng sát thương chỉ +1..2 % (8 % × phần chiêu Sinh Vật 10–30 %); không đủ để lật ngưỡng nào | `lowManaPct` **> 30 %** → thêm tốn mana −5 % như hai bộ kia |

Nhóm 4 bài đo không phủ (bộ và `elements` không bật): kiểm bằng `vitest` của AC-099-7-3, ảnh hưởng là ước, không phải số đo.

## 5. Bảng đề xuất số Sát Thủ, Dược Sĩ (vòng 3, K-890) — **CHỜ Helen báo đủ 137 lượt**
Điền bằng `an890.py`. Chưa đủ thì không kết luận.

| Vũ khí | Khoá (`combat.json`) | Số `v0.9.9` | S giờ (±25 %) | S dps (≤ 100 %) | Vùng vượt trần | N1 / N2 / N5 | Đề xuất số | Ước sau đổi |
|---|---|---|---|---|---|---|---|---|
| Song Đao | `dagger.damageMul` | 0,60 | | | | | | |
| Phi Tiêu | `ranged.shuriken.damageMul` | 0,42 | | | | | | |
| Móng Vuốt | `claw.damageMul` | 1,20 | | | | | | |
| **Sát Thủ** | cả nghề | | | | | | | |
| Bình Ném | `ranged.flask.damageMul` | 1,30 | | | | | | |
| Ống Phun | `ranged.bubbler.damageMul` | 0,19 | | | | | | |
| Vạc Thuốc | `cauldron.damageMul` · `range` | 1,70 · 160 | | | | | | |
| **Dược Sĩ** | cả nghề (thêm B-D ≤ 70 %) | | | | | | | |

Luật điền: (1) Đạt hết thì **không đổi số**; (2) trượt N4 hoặc trần dps thì giảm `damageMul` của đúng vũ khí đó; (3) trượt N3 vì chậm thì tăng `damageMul`, ghi ước theo thời gian mới = cũ ÷ m^0,8; (4) một khoá mỗi vũ khí mỗi lần; (5) trượt N1 / N2 / N5 ở một ô thì nêu ô và seed trước khi đề xuất số; (6) không đổi thước (PD-807).

## 6. Câu cho Mia
| # | Câu | Mặc định nếu không trả |
|---|---|---|
| Q-997-1 | Nhận T1 (thú 20–60 %, mỗi vũ khí ≥ 15 %, vùng ≤ 70 %), T2 (tự đánh ≥ 35 % Pháp Sư; tắt thú ≤ 1/15 kẹt), T3 (đứng yên 0/15 màn, 0/9 trùm)? | Nhận, [TẠM] |
| Q-997-2 | «Thú ngã» hiểu là «không có thú» (thú không có máu)? | Có; không thêm máu cho thú |
| Q-997-3 | Chromium chỉ 1 ô mỗi vũ khí mỗi vòng, còn lại headless (lệch chữ AC-099-11-4)? | Có, ghi lệch trong báo cáo |
| Q-997-4 | Bốn nhóm số mượn: giữ cả bốn, kèm điều kiện đổi ở mục 4? | Giữ |
| Q-997-5 | Gọi Thú trượt ngưỡng ở vòng 1 thì ai chỉnh? | Kane đề xuất một khoá mỗi vũ khí, Mia chốt, đo vòng 2; không thêm cơ chế |

## 7. Chưa chắc, chưa làm
- Chưa chạy lượt Gọi Thú nào; ước T1 từ công thức một quái đứng yên.
- Sàn T1 15 %, T2a 35 % là số BA đặt, không có dữ liệu cũ để hiệu chỉnh.
- Chơi chung 3 bé của Gọi Thú trên mê cung chưa có ngưỡng riêng (chỉ Gấu Rêu tổ 3).
- Bảng hệ 22 quái (S99-12) ngoài thẻ này.

## Lịch sử
- v1.00 · 2027-01-01 · tạo: ngưỡng N1..N5 + T1..T3, kế hoạch đo hai vòng, đề xuất 4 nhóm số, khung bảng Sát Thủ / Dược Sĩ · (BA) Kane
