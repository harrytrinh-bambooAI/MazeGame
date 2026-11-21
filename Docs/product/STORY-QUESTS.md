# Nhiệm vụ cốt truyện — chuyển từ kịch bản vào game

Ngày: 2026-10-21 · Nguồn: `Story/01_context_phan_tap_v1_4.md`, `02_de_cuong_150_trang.md`, `03_kich_ban_phan_khung_12_trang.md`, `Tap_1_0_Dem_chiec_den_di_lac.md`.
Dữ liệu: `src/content/data/story.json` (nguồn chính, sửa tay được) · logic: `src/sim/quests.ts` (bước `st_*`), `src/domain/story/story.ts`, thưởng `reward.claim` kiểu `story`.

## 1. Cách chơi mới

- **Hai lớp nhiệm vụ cùng tồn tại:** (a) *Cốt truyện* — 40 MQ (10 chặng × 4) + 30 SQ, tên/cấp/tiền đề/EXP/vàng đúng bản gốc; (b) *Mê cung tự do* — nhiệm vụ phụ ngẫu nhiên 3 độ khó như cũ (để luyện/săn đồ).
- **Nhận nhiệm vụ:** Bác Lâm (bảng nhiệm vụ ở làng) hoặc cổng vùng → *Hành trình* → khung **Nhiệm vụ cốt truyện** (1 MQ kế tiếp + các SQ đủ tiền đề). Nhận → hội thoại NPC → vào mê cung riêng của nhiệm vụ (`gen:<vùng>:<seed>|s=<ID>`; trận boss dùng phòng boss `boss:<vùng>|s=<ID>`).
- **Mỗi nhiệm vụ = 1–4 bước** hiện trong khung mục tiêu (★ tên, ✓ xong, ◇ đang làm, ▫ còn khóa). Bước có `after` chỉ làm được sau bước trước: gạt/nhặt/mở sai thứ tự → báo "hãy xong trước: …" (hạ quái luôn được tính). Gợi ý G bỏ qua bước còn khóa.
- **Thưởng cố định, một lần/nhân vật** (không rơi ngẫu nhiên): EXP + vàng đúng bảng; kèm quà (trang bị mốc MQ01-04, nguyên liệu SQ-CANH, rương 1 món SQ-BANDO/BUON…) và cờ mở khóa (`story:<ID>`, `item:compass`, `recipe:*`…). Xong nhiệm vụ → hội thoại kết (NPC cảm ơn).
- **Tiến trình tự đủ cấp:** chỉ làm 40 MQ, EXP cộng dồn đưa nhân vật đúng bằng "Cấp nhận" của từng MQ rồi chạm cấp 50 (có test `story.test.ts`). Quái/SQ/mê cung tự do chỉ làm đi nhanh hơn.
- **Trận boss là mốc cốt truyện:** nút "Hang Gấu Rêu" bị khóa tới khi xong MQ02-03; thanh tẩy boss (kể cả vào lại bằng nút thường) tự hoàn thành MQ02-04. Nhân vật cũ đã thanh tẩy boss vùng nào thì các MQ vùng đó/vùng trước tính là đã xong (không mất tiến độ).
- **Xe hộ tống (MQ01-04, SQ-BUON…):** xe đi theo khi bạn cách 2–9 ô theo đường thật, đứng chờ khi bạn xa/đọc hướng dẫn, bất tử; mỗi điểm dừng xe đi qua = +1.
- **Đổi tên NPC làng theo kịch bản:** Cô Bông (cửa hàng), Bác Mộc (xưởng), Bác Lâm (bảng nhiệm vụ). Mã NPC/art giữ nguyên (`bao`, `thiet`, `hai`).

## 2. Loại bước (stage) và cách chơi

| Loại | Cách chơi | Dùng lại |
|---|---|---|
| `defeat` | Hạ N quái canh rải ở N ô | mới |
| `light` | Thắp N đèn trụ (E) | `light_maze` |
| `visit` | Tới N điểm có nhãn (công tắc, chốt, trạm, hộp thư, gương…) → E | mới (`beacon`) |
| `pickup` | Nhặt N vật (đi qua), có thể có quái canh | `supplies` |
| `rescue` | Hạ quái canh rồi mở lồng (E) | `rescue` |
| `clue` | Tìm N dấu hiệu (E) | mới (từ `clue`) |
| `elite` | Hạ N quái tinh anh | `hunt_elite` |
| `treasure` | Rương ẩn, hiện khi bước trước xong | mới |
| `escort` | Dẫn xe qua N điểm dừng | mới (`cart`, `stop`) |
| `boss` | Thanh tẩy boss (phòng boss) | boss hiện có |
| `skill` | Dùng kỹ năng K một lần | mới |

Các cơ chế riêng của vùng 3–10 (ray, gương, van sương, điểm neo, nhịp nấm, phòng xoay, hình chiếu, mặt số…) hiện **là điểm tương tác có nhãn (`mark`)** — nhiệm vụ chạy được ngay trên mê cung vùng, và khi M4 làm xong cơ chế thật thì thay `visit` bằng cơ chế tương ứng (không đổi ID/thưởng).

## 3. Bảng nhiệm vụ → cách chơi

### Nhiệm vụ chính (MQ)

**Chặng 1 · Rừng** (tập 1.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ01-01` | Bức tường biết đi | 1 | 150 / 10 | hạ quái ×3 → điểm tương tác (trạm) ⤷ |
| `MQ01-02` | La bàn không có phương Bắc | 2 | 220 / 10 | bật đèn trụ ×3 |
| `MQ01-03` | Ánh sáng bé bằng hạt đậu | 3 | 310 / 10 | dùng kỹ năng → điểm tương tác (cần gạt) → nhặt vật ⤷ → điểm tương tác (cổng) ⤷ |
| `MQ01-04` | Chuyến xe mắc trong rễ | 4 | 420 / 20 | điểm tương tác (chốt) → hạ quái ×3 ⤷ → hộ tống xe ×2 ⤷ |

**Chặng 2 · Rừng** (tập 2.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ02-01` | Tiếng búa dưới lòng cây | 5 | 550 / 20 | điểm tương tác (cửa hốc cây) → điểm tương tác (chốt) ⤷ → cứu lồng ⤷ |
| `MQ02-02` | Dấu chân đi ngược | 6 | 700 / 30 | dấu hiệu ×3 → cứu lồng ×2 ⤷ |
| `MQ02-03` | Lối về của gấu | 7 | 870 / 40 | bật đèn trụ ×2 → điểm tương tác (cổng sinh quái) ⤷ → điểm tương tác (mô hình tập) ⤷ |
| `MQ02-04` | Ánh Lửa Trong Xưởng | 8 | 2.330 / 50 | boss |

**Chặng 3 · Mỏ** (tập 3.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ03-01` | Đường ray dưới khu rừng | 10 | 1.500 / 70 | điểm tương tác (ray) → điểm tương tác ×2 (công tắc/ghi ray) ⤷ → cứu lồng ⤷ |
| `MQ03-02` | Quầy hàng sau cửa kính | 11 | 1.750 / 80 | điểm tương tác ×3 (công tắc/ghi ray) → hộ tống xe ×2 ⤷ → điểm tương tác (trạm) ⤷ |
| `MQ03-03` | Ba tia sáng đi lạc | 12 | 2.020 / 100 | điểm tương tác ×3 (gương) → nhặt vật ⤷ → điểm tương tác (cổng sinh quái) ⤷ |
| `MQ03-04` | Tiếng nói trong loa đá | 13 | 4.930 / 110 | hạ quái ×4 → tinh anh ⤷ → nhặt vật ⤷ |

**Chặng 4 · Mỏ** (tập 4.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ04-01` | Chiếc nôi dưới lòng mỏ | 15 | 2.950 / 140 | dấu hiệu ×3 → cứu lồng ×2 ⤷ → điểm tương tác (sơ đồ) ⤷ |
| `MQ04-02` | Chuyến tàu chở bình minh | 16 | 3.300 / 160 | điểm tương tác ×3 (công tắc/ghi ray) → hộ tống xe ×3 ⤷ → điểm tương tác ×3 (gương) ⤷ |
| `MQ04-03` | Khóa ánh sáng | 17 | 3.670 / 180 | điểm tương tác ×2 (cổng sinh quái) → điểm tương tác (nguồn/mạch) ⤷ → điểm tương tác (trạm) ⤷ |
| `MQ04-04` | Lăng kính và lời hứa | 18 | 8.530 / 200 | boss |

**Chặng 5 · Đầm** (tập 5.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ05-01` | Bến đò chưa có trên bản đồ | 20 | 4.900 / 240 | điểm tương tác ×3 (cọc bến) → cứu lồng ⤷ → bật đèn trụ ×3 ⤷ |
| `MQ05-02` | Những ngôi nhà đang đổi chỗ | 21 | 5.350 / 260 | điểm tương tác ×3 (biển tên) → điểm tương tác (điểm neo) ⤷ → hộ tống xe ×2 ⤷ → điểm tương tác (trạm) ⤷ |
| `MQ05-03` | Cây cầu bằng lời hứa | 22 | 5.820 / 290 | nhặt vật ×2 → điểm tương tác (van sương) ⤷ → điểm tương tác (chốt) ⤷ |
| `MQ05-04` | Bài hát của những chiếc nấm | 23 | 13.130 / 310 | điểm tương tác (nấm nhịp) → bật đèn trụ ×3 ⤷ → tinh anh ⤷ |

**Chặng 6 · Đầm** (tập 6.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ06-01` | Ngôi làng dưới tán nấm | 25 | 7.350 / 360 | điểm tương tác ×3 (lối thông khí) → cứu lồng ×2 ⤷ → điểm tương tác (sơ đồ) ⤷ |
| `MQ06-02` | Ba trạm thở | 26 | 7.900 / 390 | điểm tương tác ×3 (van sương) → điểm tương tác (van sương) ⤷ → bật đèn trụ ×2 ⤷ |
| `MQ06-03` | Lời nhắn trong mưa | 27 | 8.470 / 420 | nhặt vật → điểm tương tác ×2 (biển tên) ⤷ → điểm tương tác (cổng sinh quái) ⤷ |
| `MQ06-04` | Nhịp Sương thức giấc | 28 | 18.730 / 450 | boss |

**Chặng 7 · Thành Cổ** (tập 7.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ07-01` | Người máy quên đường về | 30 | 10.300 / 510 | điểm tương tác (cổng) → nhặt vật ×3 ⤷ → hộ tống xe ⤷ |
| `MQ07-02` | Phố xoay ba lần | 31 | 10.950 / 540 | điểm tương tác (mô hình tập) → điểm tương tác ×2 (điểm neo) ⤷ → điểm tương tác ×3 (phòng xoay) ⤷ |
| `MQ07-03` | Một cánh cửa. hai người chờ | 32 | 11.620 / 580 | điểm tương tác (chốt) → cứu lồng ×2 ⤷ → điểm tương tác (trạm) ⤷ |
| `MQ07-04` | Bản vẽ ngày không có đêm | 33 | 25.330 / 610 | điểm tương tác ×3 (công tắc/ghi ray) → tinh anh ⤷ → nhặt vật ⤷ |

**Chặng 8 · Thành Cổ** (tập 8.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ08-01` | Bảo tàng những lối về | 35 | 13.750 / 680 | điểm tương tác ×3 (hình chiếu) → dấu hiệu ×2 ⤷ → điểm tương tác (cổng) ⤷ |
| `MQ08-02` | Bản mệnh lệnh bị cắt | 36 | 14.500 / 720 | nhặt vật ×3 → điểm tương tác (hộp thư/trạm thư) ⤷ → điểm tương tác (trạm) ⤷ |
| `MQ08-03` | Chiếc khiên không biết hạ xuống | 37 | 15.270 / 760 | điểm tương tác ×2 (cổng sinh quái) → hạ quái ×3 ⤷ → điểm tương tác (trạm) ⤷ |
| `MQ08-04` | Mệnh lệnh được chọn lại | 38 | 32.930 / 800 | boss |

**Chặng 9 · Lâu Đài** (tập 9.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ09-01` | Năm cánh cửa và bốn chiếc ấn | 40 | 17.700 / 880 | điểm tương tác ×4 (chốt) → điểm tương tác (nguồn/mạch) ⤷ → điểm tương tác (trạm) ⤷ |
| `MQ09-02` | Đêm không phải là kẻ thù | 41 | 18.550 / 920 | bật đèn trụ ×3 → cứu lồng ×2 ⤷ → điểm tương tác (gương) ⤷ |
| `MQ09-03` | Lời mời ở lại mãi mãi | 42 | 19.420 / 970 | điểm tương tác (phòng xoay) → dấu hiệu ⤷ → điểm tương tác (điểm neo) ⤷ |
| `MQ09-04` | Con rồng sau chiếc mặt nạ | 43 | 41.530 / 1.010 | tinh anh → điểm tương tác (la bàn) ⤷ → điểm tương tác (trạm) ⤷ |

**Chặng 10 · Lâu Đài** (tập 10.0)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `MQ10-01` | Những bàn tay từ năm vùng | 45 | 22.150 / 1.100 | điểm tương tác ×4 (hộp thư/trạm thư) → bật đèn trụ ×4 ⤷ → hạ quái ×6 ⤷ |
| `MQ10-02` | Mở đường cho ngày mai | 46 | 47.170 / 1.150 | hạ quái ×4 → tinh anh ×2 ⤷ → điểm tương tác (nguồn/mạch) ⤷ |
| `MQ10-03` | Năm nhịp cùng một hướng | 48 | 51.130 / 1.250 | điểm tương tác ×4 (chốt) → hạ quái ×3 ⤷ → dùng kỹ năng ⤷ |
| `MQ10-04` | Cánh cửa dành cho tất cả | 50 | 0 / 1.350 | boss → điểm tương tác (Cổng Bình Minh) ⤷ |

### Nhiệm vụ phụ (SQ)

**Chặng 1 · Rừng** (tập 1.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-THU-01` | Đêm chiếc đèn đi lạc | 4 | 60 / 80 | nhặt vật ×3 → điểm tương tác (hộp thư/trạm thư) ⤷ |
| `SQ-BUON-01` | Bánh xe của cô Bông | 5 | 80 / 160 | tinh anh → nhặt vật ⤷ |

**Chặng 2 · Rừng** (tập 2.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-BANDO-01` | Gấu Rêu không phải kẻ trộm | 8 | 190 / 290 | dấu hiệu ×3 → điểm tương tác (cần gạt) ⤷ → rương ẩn ⤷ |
| `SQ-PET-01` | Tên của một đốm sáng | 10 | 220 / 300 | điểm tương tác ×3 (dấu kỷ niệm) |
| `SQ-REN-01` | Dấu búa đầu tiên | 10 | 220 / 300 | nhặt vật |
| `SQ-CANH-01` | Lời nhờ của Gấu Rêu | 10 | 280 / 420 | boss → điểm tương tác (cổng sinh quái) ⤷ |

**Chặng 3 · Mỏ** (tập 3.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-THU-02` | Những viên pha lê không chịu sáng | 13 | 340 / 460 | điểm tương tác ×2 (dấu tem) → điểm tương tác (hộp thư/trạm thư) ⤷ |
| `SQ-BUON-02` | Đoàn xe qua cầu kính | 12 | 370 / 840 | điểm tương tác ×2 (công tắc/ghi ray) → hộ tống xe ×2 ⤷ |

**Chặng 4 · Mỏ** (tập 4.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-PET-02` | Trái tim trong lớp vỏ pha lê | 16 | 490 / 660 | dấu hiệu ×3 |
| `SQ-BANDO-02` | Ngôi sao dưới lòng đất | 18 | 760 / 1.130 | dấu hiệu ×3 → điểm tương tác (gương) ⤷ → rương ẩn ⤷ |
| `SQ-REN-02` | Pha lê giữ được một lời hứa | 20 | 730 / 980 | điểm tương tác (bàn rèn) → nhặt vật ⤷ |
| `SQ-CANH-02` | Lớp vỏ của lòng tin | 20 | 910 / 1.370 | boss → điểm tương tác (cổng sinh quái) ⤷ |

**Chặng 5 · Đầm** (tập 5.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-THU-03` | Lá thư trong sương | 23 | 1.180 / 1.760 | điểm tương tác ×3 (biển tên) → điểm tương tác (hộp thư/trạm thư) ⤷ |
| `SQ-BUON-03` | Phiên chợ nổi không thất lạc | 22 | 1.090 / 2.440 | nhặt vật ×3 → hạ quái ×2 ⤷ |

**Chặng 6 · Đầm** (tập 6.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-PET-03` | Người khổng lồ đang che mưa | 26 | 1.480 / 2.210 | cứu lồng ×3 → bật đèn trụ ×2 |
| `SQ-BANDO-03` | Khu vườn chỉ có trong bóng nước | 28 | 2.030 / 3.260 | điểm tương tác (gương) → điểm tương tác (công tắc/ghi ray) ⤷ → rương ẩn ⤷ |
| `SQ-REN-03` | Áo cho người đi qua sương | 30 | 1.930 / 2.880 | nhặt vật ×3 → điểm tương tác (bàn rèn) ⤷ |
| `SQ-CANH-03` | Mái nấm cho người đi đường | 30 | 2.310 / 3.700 | boss → điểm tương tác (cổng sinh quái) ⤷ |

**Chặng 7 · Thành Cổ** (tập 7.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-THU-04` | Thành phố của những cánh cửa đóng | 33 | 2.300 / 3.440 | điểm tương tác ×3 (dấu tem) → điểm tương tác (hộp thư/trạm thư) ⤷ |
| `SQ-BUON-04` | Xe hàng qua phố xoay | 32 | 2.170 / 4.880 | điểm tương tác ×2 (điểm neo) → hộ tống xe ×2 ⤷ |

**Chặng 8 · Thành Cổ** (tập 8.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-PET-04` | Tên thật của Ngài Khép Cổng | 36 | 2.710 / 4.050 | điểm tương tác ×3 (dấu kỷ niệm) → điểm tương tác (hộp thư/trạm thư) ⤷ |
| `SQ-BANDO-04` | Căn phòng ở phút thứ mười ba | 38 | 3.610 / 5.780 | điểm tương tác (mặt số) → điểm tương tác ×3 (điểm neo) ⤷ |
| `SQ-REN-04` | Sáu mảnh. một nhịp | 40 | 3.310 / 4.950 | nhặt vật → điểm tương tác (bàn rèn) ⤷ |
| `SQ-CANH-04` | Hiệp sĩ chọn đứng phía nào | 40 | 3.980 / 6.370 | boss → điểm tương tác ×2 (chốt) ⤷ |

**Chặng 9 · Lâu Đài** (tập 9.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-THU-05` | Lâu đài nhìn xuống mọi con đường | 43 | 3.040 / 4.060 | điểm tương tác (hộp thư/trạm thư) → hạ quái ×3 ⤷ → điểm tương tác (trạm) ⤷ |
| `SQ-BUON-05` | Chuyến hàng lên lâu đài | 42 | 4.360 / 10.480 | điểm tương tác ×2 (chốt) → hộ tống xe ×3 ⤷ |

**Chặng 10 · Lâu Đài** (tập 10.0 + phụ)

| ID | Tên | Cấp | EXP / vàng | Các bước (⤷ = sau bước trước) |
|---|---|---:|---:|---|
| `SQ-PET-05` | Bình minh không khóa cửa | 46 | 3.460 / 4.620 | điểm tương tác (hộp thư/trạm thư) → điểm tương tác (trạm) ⤷ |
| `SQ-BANDO-05` | Đường viền thứ năm | 48 | 5.630 / 9.020 | dấu hiệu ×4 → tinh anh ⤷ |
| `SQ-REN-05` | Lò rèn đón bình minh | 50 | 0 / 7.580 | điểm tương tác (bàn rèn) → nhặt vật ⤷ |
| `SQ-CANH-05` | Người canh giữ cả ngày lẫn đêm | 50 | 0 / 9.750 | boss |


## 4. Quyết định tự chốt (có thể đổi)

1. **Không khóa cửa hàng trước MQ01-04** (kịch bản nói "quầy mở" ở trang 6, nhưng Input 11.4 coi làm quen làng/cửa hàng là mốc sớm và e2e hiện mua bán từ đầu). MQ01-04 vẫn tặng quà mốc cấp 5 + cờ `shop:open`.
2. ~~**"Rương chọn 1 món"** tự tặng~~ → **đã có hộp chọn** (2026-10-23): khi xong nhiệm vụ hiện các lựa chọn theo phần thưởng gốc (ô trang bị / món bộ của nghề / ô đang trống / trang sách / sách biến thể), chỉ nhận một (`grants.chest.options`, `reward.claim … pick`). Trang sách = vật phẩm `page:skill`, sách biến thể = `book:variant_1/2` (tab Sách trong balo; chưa có công dụng nâng bậc).
3. **Hình vọng / đấu trường ký ức** (SQ-CANH-0x): hiện = đánh lại boss trong phòng boss + điểm tương tác phụ; chưa có biến thể boss.
4. **Nhiệm vụ cốt truyện không nhận ở NPC từng vùng** (bà Sậy, Miên, Ốc Vít…) — chưa có trạm/NPC đó trong game; mọi nhiệm vụ nhận ở Hành trình, NPC chỉ xuất hiện trong lời thoại.
5. **Sổ Tem, thẻ tên xe, ngoại hình pet/huy hiệu/trang trí làng:** lưu thành cờ (`pet_skin:*`, `item:*`, `deco:*`) để cửa hàng/giao diện đọc sau; chưa có vật phẩm tương ứng.
6. **Công thức** (SQ-REN): lưu cờ `recipe:*`; `recipes.json` chưa có các công thức xanh/tím/vàng/bạch kim theo vùng — cần làm cùng M4 (E15).

## 5. Còn thiếu — cần bạn cung cấp (hoặc quyết)

**Kịch bản/lời thoại**
- ~~Lời thoại 56/70 nhiệm vụ~~ → đã có 70/70 từ "Thoại gợi ý" của kịch bản 22/10 (mục 7). Còn thiếu: thoại riêng cho EP01 và cảnh cắt.
- Danh tính/tính cách NPC chưa có trong kịch bản: *thợ mỏ Đá* (tên?), *bà Sậy*, *Miên*, *Ốc Vít* (người máy), *Người Giữ Lối*, *Gấu Rêu* (xưng hô).
- Cảnh cắt (cutscene) nếu muốn: mở/kết chặng, thanh tẩy 5 boss, kết chiến dịch (Cổng Bình Minh, EP01 Lễ Hội Những Lối Về).
- Bộ ba nhân vật comic: **đã chốt 2026-11-07 dùng tên trong kịch bản — Bơ (anh cả, nam Xạ thủ), Sữa (anh hai, nam Hộ vệ), Kem (em út, nữ Pháp sư)**; tên An/Vy/Minh trong các bản nháp cũ không dùng nữa. Còn mở: bộ ba vs 1 người chơi: game chỉ có 1 anh hùng của người chơi; xác nhận NPC gọi người chơi thế nào ("các cháu" / tên nhân vật).

**Quyết định thiết kế**
- **Tí Tách = pet:** MQ02-04 nói "Tí Tách chính thức trở thành pet", SQ-PET-01 nói "pet cơ bản đã được main tặng" — nhưng game hiện cho chọn 1 trong 3 pet (Drone/Cáo/Rùa) ở cấp 10. Cần chốt: thêm Tí Tách làm pet thứ 4 tặng cố định, hay Tí Tách = tên/ngoại hình của pet được chọn.
- **La Bàn Năm Nhịp:** muốn hiện trong giao diện (5 ô ấn, ô sáng dần theo MQ02-04/04-04/06-04/08-04/10-04) — cần art/biểu tượng.
- Ba nghề dùng chung nhiệm vụ: các cảnh "ba bạn cùng làm" đã quy về thao tác tuần tự 1 người (đúng ghi chú kịch bản).

**Mới làm một phần**
- Vùng 3–5 (Mỏ/Đầm/Thành/Lâu đài): dữ liệu nhiệm vụ đầy đủ, nhưng mê cung vùng còn quái/cơ chế tạm (E15 – M4). Boss vùng 2–5 chưa có phòng boss làm tay → nhiệm vụ có bước `boss` ở vùng này chỉ chạy được khi có phòng boss.
- Art: điểm tương tác (`beacon`/`stop`) và xe hộ tống dùng hình tạm (icon quest_marker, thùng vật tư); NPC Cô Bông/Bác Mộc/Bác Lâm dùng lại art `npc_bao/thiet/hai`.

## 6. Kiểm thử

- `src/domain/story/story.test.ts`: đủ 40 MQ + 30 SQ, EXP từng chặng khớp `01_context` (tổng 458.150), chỉ làm MQ vẫn đủ cấp tới 50, tiền đề không vòng, thưởng/nguyên liệu tồn tại, nhân vật cũ giữ tiến độ.
- `src/sim/story.test.ts`: bot hoàn thành cả 14 nhiệm vụ Rừng (5 seed), bước khóa không nhận tiến độ sớm, mọi nhiệm vụ vùng khác sinh được mê cung.
- `src/services/local/rewards.test.ts`: thưởng cố định, một lần, quà mốc, nguyên liệu SQ-CANH.
- `tests/e2e/story.spec.ts`: Bác Lâm → thoại → nhận MQ01-01 → bot hoàn thành → thưởng + thoại kết; nút boss khóa.

## 7. Cập nhật theo bộ Story 22/10/2026 (bible v1.2 + kịch bản tập chính/phụ)

Nguồn: `Story/06_Du_lieu_quest_va_tap.json` (dữ liệu 40 MQ + 30 SQ + 15 RQ + EP01), `me_cung_anh_sang_quest_story_bible_v1_2.md`, `01_Kich_ban_tap_chinh.md`, `02_Kich_ban_tap_phu.md`, `04_Side_quest_va_RQ.md`, `05_Quy_tac_va_diem_can_kiem_soat.md`. Script: scratchpad `update_story_v12.py` (chạy lại được khi kịch bản đổi).

| Hạng mục | Đã làm trong game |
|---|---|
| Tên/tập SQ | 10 SQ đổi tên theo v1.2 (THU-01…05, PET-02…05, BANDO-01) + mã tập 1.1–10.4. MQ: mục tiêu/EXP/vàng/tiền đề trùng bản cũ (đã kiểm). |
| Lời thoại | **Thay toàn bộ** 14 đoạn thoại cũ bằng "Thoại gợi ý" **nguyên văn** của kịch bản: 70/70 nhiệm vụ. Tập chính: 6 trường đoạn gán vào 4 MQ theo nội dung (bảng `MAIN_MAP` trong script); trường đoạn đầu = thoại nhận, các trường đoạn sau = thoại kết. Tập phụ: trường đoạn 1 = nhận, 2–3 = kết. Không tự viết câu nào; nhiệm vụ không có thoại hiện mục tiêu/phần thưởng từ dữ liệu. |
| Hướng dẫn người chơi | `guide` = câu "player_guidance" của bible, hiện trong Hành trình và cuối hội thoại nhận nhiệm vụ. |
| Quà mốc (bible 7.1) | `grants.milestone`: Vũ Khí Dẫn Lối theo loại vũ khí đang dùng (mẫu `guide_*`, chỉ nhận qua nhiệm vụ) có tên phiên bản (Mầm Sáng, Rễ Bền, Pha Lê, Truyền Sáng, Sương Êm, Nhịp Sống, Bánh Răng, Tự Do, Trăng Sao, Hợp Nhịp, Bình Minh) + món bộ của nghề (Vệ Binh Bình Minh / Lữ Khách Gió / Tinh Tú) + món thường đúng bảng. Bộ đạt 2 món (MQ04-04) → 4 (MQ06-04) → 6 (MQ08-04, MQ10-03). MQ10-04 chỉ 1 vũ khí bạch kim (mythic), không tặng cả bộ. Thuộc tính cố định theo nghề, nguồn `QUEST`, không bao giờ tự bán. |
| Gói kỹ năng (bible 4.3, 7.3) | Gói I/II/III cần **đủ cấp + xong nghi thức** MQ04-04 / MQ08-04 / MQ10-03. Đủ cấp sớm nhờ side → ô kỹ năng hiện "Nghi thức"; xong nghi thức là mở ngay (kể cả không lên cấp). Nhân vật cũ đã thanh tẩy boss vùng vẫn giữ gói (storyDone cũ). |
| Điều kiện nhận (bible 4.1) | Thưởng cốt truyện chỉ nhận khi đủ cấp + tiền đề (chặn gọi lệnh sai thứ tự). |
| EP01 Lễ Hội Những Lối Về | Sau MQ10-04: gặp Cô Bông, Bác Mộc, Thợ mỏ Đá ở làng (lệnh `story.mark`), rồi tới bàn bản đồ của Bác Lâm → hoàn thành: 0 EXP, cờ `title:nguoi_mo_loi`, `outfit:festival`, `library:scenes`. |
| Hợp đồng RQ01–RQ15 (bible 10) | Từ 5 lên **15 mẫu**, mọi vùng (theo ngữ cảnh: RQ05 rừng/đầm/thành, RQ10 mỏ/đầm/thành, RQ11 mỏ/thành/lâu đài, RQ15 đầm/thành/lâu đài). Mẫu mới là **hợp đồng nhiều bước** (`stages` theo độ khó, dùng bước `st_*`), thưởng một lần khi xong cả chuỗi. Thưởng theo bible 8.2/10: vàng = 35% × floor10(G(L) × 1/1,4/1,8), EXP = 50% × floor10(0,15 × EXP lên cấp × 1/1,25/1,5); vẫn giữ lượt loot kho báu. |
| Nhân vật | Tạo nhân vật gợi ý tên/giới tính theo bộ ba: Sữa (Hộ vệ nam), Bơ (Xạ thủ nam), Kem (Pháp sư nữ) — chỉ là mặc định. |

**Điểm nguồn còn chưa chốt (05_Quy_tac — không tự chốt):** PET-01 (Tí Tách vs 3 pet chọn), SKILL-01 (tên kỹ năng trên tranh), NPC-01 (sprite/tên NPC), SLOT-01 (kiếm–khiên gộp/tách: game đang tách ô khiên, quà mốc Hộ vệ chỉ tặng kiếm). Bộ chính của bible gồm dây chuyền thay giày; game dùng 6 ô bộ có sẵn trong `sets.json` (mũ, áo, dây lưng, quần, bao tay, giày) — ghi lại để bạn chốt. Tập 1.3 (RQ12 biến thể) chưa có cấu hình game → chưa làm.

### 7.1 Bước có cơ chế thay điểm tương tác (2026-10-23)

| Loại bước | Cách chơi | Nhiệm vụ dùng |
|---|---|---|
| `rotate` (gương 4 nấc, ghi ray 2 nấc, van 4 nấc, mặt số 16 nấc) | E xoay một nấc; kim chỉ đúng chấm đích → khóa lại. Đích là ký hiệu, không dựa vào màu. | MQ03-01 (ghi ray), MQ03-03, MQ04-02, MQ09-02 (gương), MQ05-03, MQ06-02 ×2 (van), SQ-BUON-02, SQ-BANDO-02/03, SQ-BANDO-04 (mặt số → ô 13) |
| `sequence` | Vật đánh số 1→N, bật đúng thứ tự; sai → làm lại từ 1 (không giới hạn thời gian) | MQ05-04 (ba đèn), MQ07-04 (đầu phát), MQ08-02 (ghép bản ghi), MQ10-01 (bốn trụ), SQ-BANDO-04 (chuỗi neo); RQ11/RQ14 rất khó |
| `spawner` | Cổng tím sinh quái mỗi 7 s khi người chơi ở gần (≤2 con sống, ≤5 con/cổng); E để đóng | MQ02-03, MQ03-03, MQ04-03, MQ06-03; RQ06 |
| `anchor` | E bật điểm neo; ở Thành Cổ giữ mọi tường đổi chỗ trong 5 ô luôn mở | MQ05-02, MQ07-02, SQ-BUON-04; RQ15 |

Các điểm "tới và nói chuyện/giao đồ" (trạm, hòm thư, biển tên, hình chiếu…) giữ dạng `visit`. Test: `src/sim/mechStages.test.ts` (bot hoàn thành cả 20 nhiệm vụ dùng bước mới).

