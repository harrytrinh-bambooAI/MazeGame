Phiên bản: v1.01 · 2027-01-02

# 1.0.3 · Bật chiêu tầng 4 (#35b) · User Story + AC Dev-Ready

Thẻ K-260101-260 · (BA) Kane (BA-2). Mia đã chốt câu mở (v1.01), chờ Ben ước. Tệp này chỉ nói **điều kiện bật**; luật Giáp Cỗ Máy và T4 đã có AC ở `US-097-GIAP-T4.md` (không chép lại).

**Story:** là bé đã đi đủ đường, con muốn chiêu cuối của Lối tự mở, để có một khoảnh khắc thật đã.

## 0. Nguồn

`origin/docs/us-093` @ `fa521786`: `PLAN-100-103.md` v1.11 (#35b: «đo Đạt; không đạt thì để tắt»), PD-591, 660, 661, 677, 689, 699, 752, 842; `SPRINT-098.md` S98-10..15 (K-749, 750, 792); `Docs/design/GIAP-T4-BOSS-NUMBERS.md` v1.00 (K-740). Mã: `origin/wk/102-int` @ `f7ecec5b`.

## 1. Hiện trạng

| Phần | Đã có, sau cờ `talents.t4Live = false` | Thiếu |
|---|---|---|
| 6 chiêu lớn T4 (Khiên Bùng, Giáo Rền, Sét Phủ, Phép Vòng, Phát Bắn Hạ Gục, Hạ Rền) | trong `engines.json` | — |
| Tự mở theo Thử Lòng cấp 40, ô T4 trên cây, Kho chiêu, nút HUD, hình đòn cỗ máy lên trùm (2D, 3D) | đã gộp (S98-12) | — |
| Giáp Cỗ Máy | `engines/armor.ts`, `combat.engineArmor` | `capPctBoss` đang **0,04**, đề xuất 0,0015 **chưa nối** |
| `bossBurstMul` 1,4 cho Phép Kích Phép (PD-699) | — | **chưa có trong mã** |
| TC Giáp / T4 bản mới, lượt đo 12 ô × 3 hạt | — | S98-13, S98-14 |

Bật cờ hôm nay thì Lối CHUỖI và TÍCH hạ trùm quá nhanh (số K-740: Dấu Chồng T4 +58..+64 %). **Không được lật cờ trước khi làm S98-11 và đo.**

## 2. Bé nhìn, nghe

Giữ nguyên `US-097-GIAP-T4.md`: ô T4 đang 🔒 thì mở sáng; chiêu lớn hiện ở Kho chiêu; trùm có vòng Giáp, vỡ giáp thì nổ một lần và choáng. Không thêm dấu mới. Đội 2–6 bé: mỗi bé T4 của Lối mình; trần Giáp chung cho cả đội (PD-691). Máy bản cũ: máy chủ phòng kẹp tầng theo dữ liệu của nó; chủ phòng `t4Live` tắt thì mọi bé tối đa T3 (PD-692).

## 3. Số đề xuất [TẠM]

| Số | Nay | Đề xuất | Đối chứng |
|---|---|---|---|
| `engineArmor.capPctBoss` | 0,04 | 0,0015 (PD-699) | 0,04 |
| `bossBurstMul` Phép Kích Phép T3, T4 | không | 1,4 | không |
| Sát thương chiêu lớn Phép Vòng `damageMul` (S98-10: T4 có chiêu lớn đang yếu hơn T3: trung vị +5,6 so +12,9 %) | 2,6 | thử 3,4 rồi 4,2; lấy số **nhỏ nhất** làm T4 ≥ T3 mà không vượt ngưỡng | 2,6 |
| Năm chiêu lớn còn lại | dữ liệu | giữ | — |

## 4. AC (cổng bật)

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103T-1-1 | PD-699 · S98-11 | Mã | Nối hai số | `t4Live` tắt: giống từng bit bản không có hai số | vitest parity + golden |
| AC-103T-1-2 | AC-097G-8-3 | Mỗi Lối T3 và T4, Thành cấp 40 và Lâu Đài cấp 50, trùm, 1 bé | So thời gian hạ trùm với cùng nghề không Lối, trung vị ≥ 3 hạt × 3 thứ tự bấm | Nhanh hơn ≤ 16,7 %; **và** không chậm hơn quá 16,7 % (K-749) | Helen + `sum.py` |
| AC-103T-1-3 | K-749 | Thêm ca trùm có quái phụ | Như trên | Cùng ngưỡng | đo |
| AC-103T-1-4 | PD-661 | Mê cung vùng 4 và 5, T4 so T3 | Đo thời gian qua màn | T4 không nhanh hơn T3 quá 15 % ở ô nào | `sum.py` |
| AC-103T-1-5 | AC-097G-2-5 | Mọi lượt | — | Trùm bị choáng ≤ 1/7 thời gian trận | log |
| AC-103T-1-6 | AC-097G-8-6, 8-7 | Báo cáo Đạt / không | Quyết | Đạt: lật `t4Live`, một PD ghi số. Không: giữ tắt, deploy vẫn đi | PO |
| AC-103T-1-7 | PD-752 · Harry | Ba nghề mới (không có Lối) | Bật T4 | Số của ba nghề mới **không đổi**; báo cáo ghi thêm một bảng thời gian hạ trùm cấp 40 / 50 của cả sáu nghề để chủ dự án biết khoảng cách | đo, không ngưỡng |
| AC-103T-1-8 | G14 | Sau khi bật | Cần tắt nhanh | Đổi một dòng dữ liệu `t4Live = false`, bản lưu không mất gì, T4 khoá lại | vitest |

## 5. Hình, giọng

| Hình cần vẽ | Số |
|---|---|
| Không cần hình mới (S98-12 đã xong; Dom soát ảnh một lượt) | 0 |

| Câu cần thu giọng | Đã có giọng |
|---|---|
| Tên và mô tả 6 chiêu lớn khi chạm | Dev kiểm `tts-gen`; chưa có thì tối đa 6 |

## 6. Cách đo

```
H=<repo docs>/Docs/balance/k260 ; W=<worktree mã sau S98-11> ; O=<tệp>.jsonl
C=gear_citadel:40:1,sun_moon_castle:50:1
K_KIND=boss K_CELLS=$C K_SEEDS=9 K_CLS=guardian K_ARMS=base,lane:khien_day_len:3,lane:khien_day_len:4,lane:giao_xuyen_nay:3,lane:giao_xuyen_nay:4 sh $H/run.sh $W $O
K_KIND=boss K_CELLS=$C K_SEEDS=9 K_CLS=mage     K_ARMS=base,lane:set_nhay:3,lane:set_nhay:4,lane:phep_kich_phep:3,lane:phep_kich_phep:4 sh $H/run.sh $W $O
K_KIND=boss K_CELLS=$C K_SEEDS=9 K_CLS=ranger   K_ARMS=base,lane:dau_chong:3,lane:dau_chong:4,lane:ha_mot_no_nhieu:3,lane:ha_mot_no_nhieu:4 sh $H/run.sh $W $O
python3 -I $H/sum.py $O
```

270 trận trùm, ước **≈ 15 phút** khi máy rảnh, ≈ 30 phút khi tải cao (đo thử 5 trận trùm cấp 20 hết 2 giây; trùm cấp 40 / 50 lâu hơn). Thử số khác không ghi dữ liệu: `K_CAP=0.0015`.

Bài đo này là **sàng lọc**: ép bấm một nút, một thứ tự. Kết luận Đạt lấy theo AC-103T-1-2 (3 thứ tự bấm, harness kiểu K-740). Lượt thử Pháp sư, Mỏ cấp 20, mã hiện tại (chưa nối số): Phép Kích Phép T3 nhanh hơn không Lối 34 %, T4 chậm hơn 25 %; **một hạt, không dùng làm kết quả**, chỉ cho thấy phải nối số và đo.

## 7. Ước công, cắt

| Việc | Agent-ngày |
|---|---|
| S98-11 nối `capPctBoss`, `bossBurstMul` | 0,75 |
| S98-10 chỉnh Phép Vòng (số) + một vòng sửa sau đo | 0,75 |
| S98-15 lật cờ | 0,25 |
| **Tổng Dev** | **1,75** (PLAN 1,5) |

Cắt nếu trễ: giữ tắt cả mục (đường có sẵn, AC-097G-8-7). Không bật lẻ vài Lối: thêm mã và bé thấy không đều.

## 8. Rủi ro với cân bằng

| Rủi ro | Mức | Đỡ bằng |
|---|---|---|
| Ba nghề cũ mạnh thêm (trùm tới +16,7 %), ba nghề mới không có T4 | Vừa | AC-103T-1-7; chủ dự án chơi thử rồi cân |
| Phép Kích Phép sát ngưỡng (+15,6 %, số không đơn điệu theo thứ tự bấm) | Vừa | đo 3 thứ tự; đổi số là đo lại |
| Pháp sư: T4 yếu hơn T3 thì mất «phép vượt trội» | Vừa | S98-10 |
| Lẫn với hệ (#15): T4 mang hệ của Lối, ăn ×1,25 lên quái thường | Thấp | trùm không hệ; đo AC-103T-1-4 **sau** khi bật hệ |

## 9. Câu đã chốt

Không còn câu mở.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-1 | Ngưỡng «chậm hơn 16,7 %» có chặn bật tầng 4 không? | Có (K-749). | PD-1090 |
| Q-2 | Làm trước hay sau #15? | Nối số trước, đo lượt cuối sau khi #15 bật. | PD-1091 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Kane · bản đầu, thẻ K-260101-260.

- v1.01 · 2027-01-02 · (PO) Mia · PD-1090, 1091. K-260101-262.
