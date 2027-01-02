# Xe Mỏ Hộ Tống · số quái phục ở ga (đội 1–6 bé)
Phiên bản: v1.00 · 2027-01-02 · (BA) Kane · thẻ K-260101-282 · mã đo `origin/wip/103-next` @ 6a68324f

## 1. Chốt: giữ `ambush: 2`, không đổi dữ liệu
| Cỡ đội | Quái ga A | Quái ga B | Ga còn lại | Lý do (cấp 20, 3 hạt giống) |
|---|---|---|---|---|
| 1 | 2 | 2 | 0 | 0 ngã, xong 3/3 |
| 2 | 3 | 3 | 0 | 0 ngã, xong 3/3; 3 ga làm một đội ngã cả đội (hạt 1) |
| 3 | 4 | 4 | 0 | 6 ngã, không ngã cả đội |
| 4 | 5 | 5 | 0 | 7 ngã, không ngã cả đội; 3 ga thì hạt 1 ngã 13 lần |
| 5 | 5 | 5 | 0 | 11 ngã (9 ở một hạt), không ngã cả đội |
| 6 | 6 | 6 | 0 | 4 ngã, không ngã cả đội |

- Số mỗi ga là **tự co giãn**: mã đặt 2 con × `partyScale.guardCountMul` (1 / 1,5 / 2 / 2,25 / 2,5 / 2,75), làm tròn. US mục 7 ghi «2 con» chỉ đúng cho 1 bé. Không cần số riêng từng cỡ đội.
- `ambush` chỉ là **số ga** có quái (0–3), chung mọi cỡ đội. Không giảm riêng cho 1 bé được nếu không thêm luật, và số đo không thấy cần.
- Vì sao không 3: cộng trên 11 bộ cùng hạt, ngã 23 (2 ga: 12) và có 1 lần ngã cả đội. Vì sao không 0: ngã 8, hộ tống ngắn hơn khoảng 12 %, ga không còn việc để làm.

Dòng JSON (giữ nguyên, không sửa):
```json
"ambush": 2
```

## 2. Số đo
Bot đi và đánh thật; hai bước vai được bỏ qua (đặt bé lên vật rồi nhấn), nên «hộ tống» chỉ là thời gian bước xe, **không phải cả ván** (đích 5–8 phút của US chưa kiểm). «Giữ ga» tính cả lúc bot đi vòng mở cửa, nên đọc để so, không đọc là thời gian đánh.

## số hiện tại (ambush 2)
| cấp | đội | ván | quái mỗi ga | giữ ga giữa / dài nhất (s) | hộ tống giữa / dài nhất (s) | ngã (tổng) | ngã cả đội | ngã cả đội trước ga đầu | kẹt |
|---|---|---|---|---|---|---|---|---|---|
| 20 | 1 | 3 | 2 | 23 / 140 | 157 / 186 | 0 | 0 | 0 | 0 |
| 20 | 2 | 3 | 3 | 25 / 61 | 151 / 225 | 0 | 0 | 0 | 0 |
| 20 | 3 | 3 | 4 | 44 / 192 | 232 / 250 | 6 | 0 | 0 | 0 |
| 20 | 4 | 3 | 5 | 38 / 232 | 228 / 299 | 7 | 0 | 0 | 0 |
| 20 | 5 | 3 | 5 | 57 / 190 | 250 / 253 | 11 | 0 | 0 | 0 |
| 20 | 6 | 3 | 6 | 57 / 252 | 225 / 269 | 4 | 0 | 0 | 0 |

## so cùng hạt giống: 0 / 2 / 3 ga có quái (chỉ ô đủ cả ba)
| cấp | đội | hạt | hộ tống s (0 / 2 / 3) | ngã (0 / 2 / 3) | ngã cả đội (0 / 2 / 3) |
|---|---|---|---|---|---|
| 20 | 1 | 1 | 182 / 186 / 124 | 0 / 0 / 1 | 0 / 0 / 0 |
| 20 | 1 | 2 | 133 / 157 / 169 | 0 / 0 / 0 | 0 / 0 / 0 |
| 20 | 1 | 3 | 115 / 126 / 136 | 0 / 0 / 0 | 0 / 0 / 0 |
| 20 | 2 | 1 | 64 / 86 / 220 | 0 / 0 / 3 | 0 / 0 / 1 |
| 20 | 2 | 2 | 127 / 151 / 150 | 0 / 0 / 0 | 0 / 0 / 0 |
| 20 | 2 | 3 | 197 / 225 / 211 | 1 / 0 / 1 | 0 / 0 / 0 |
| 20 | 3 | 1 | 230 / 250 / 250 | 3 / 6 / 5 | 0 / 0 / 0 |
| 20 | 3 | 2 | 180 / 190 / 188 | 0 / 0 / 0 | 0 / 0 / 0 |
| 20 | 3 | 3 | 223 / 232 / 224 | 0 / 0 / 0 | 0 / 0 / 0 |
| 20 | 4 | 1 | 194 / 299 / 252 | 4 / 6 / 13 | 0 / 0 / 0 |
| 20 | 4 | 2 | 201 / 197 / 199 | 0 / 0 / 0 | 0 / 0 / 0 |
tổng ambush 0: 11 ván · hộ tống 1848 s · ngã 8 · ngã cả đội 0
tổng ambush 2: 11 ván · hộ tống 2099 s · ngã 12 · ngã cả đội 0
tổng ambush 3: 11 ván · hộ tống 2124 s · ngã 23 · ngã cả đội 1

ambush 2: 11/18 ván có quái phục ở ga xe qua SAU CÙNG (không phải «hai ga đầu»)

## 3. Chưa đo (hết 30 phút máy được cấp; máy tải 60–110)
- **Cấp 30: chưa đo ô nào.** Mỏ Pha Lê là vùng cấp 11–20, quái bị kẹp ở 20; bé cấp 30 mạnh hơn quái, suy đoán là dễ hơn, chưa kiểm.
- Cấp 11 (đáy vùng, bé cấp 1–10 được dẫn vào): chưa đo. Đây là ô rủi ro nhất còn lại.
- So 0 / 3 ga ở cấp 20: đội 4 hạt 3, đội 5 và đội 6 chưa đo.
- Mỗi ô mới 3 hạt giống; bot không phải trẻ thật (né và cứu bạn đều hơn).
- Bàn đo để `foeRespawn`, `classKit`, `creepLive` bật; chưa đo qua mạng.

## 4. Gặp trên đường, chuyển Will / Ben (không sửa ở thẻ này)
`stops.slice(0, ambush)` trong `src/sim/quests.ts` lấy hai ga đầu theo **thứ tự sinh**, không theo thứ tự xe đi qua: 11/18 ván có quái ở ga xe qua sau cùng. «Hai ga đầu mỗi ga 2 quái» trong ghi chú dữ liệu và bài kiểm vì thế không đúng với cái bé thấy. Độ khó đã đo là theo hành vi hiện tại; đổi thứ tự thì đo lại.

## 5. Chạy lại
```sh
sh Docs/balance/xe-mo/run.sh                      # ambush 2, cấp 20 + 30, đội 1–6, hạt 1–3 (bỏ ván đã có trong runs.jsonl)
KA_LV=11,30 KA_AMBUSH=2,0,3 sh Docs/balance/xe-mo/run.sh
python3 -I Docs/balance/xe-mo/table.py Docs/balance/xe-mo/runs.jsonl
```
Mỗi lượt dừng nhận ván mới sau 9 phút (`KA_BUDGET_MS`), chạy lại là nối tiếp.

## Lịch sử
- v1.00 · 2027-01-02 · bản đầu: giữ `ambush: 2` · (BA) Kane
