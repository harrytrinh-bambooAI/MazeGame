Phiên bản: v1.04 · 2027-01-02

# 1.0.3 · Bật hệ và hai vòng khắc chế (#15) · User Story + AC Dev-Ready

Thẻ K-260101-260 · (BA) Kane (BA-2). Mia đã chốt câu mở (v1.01), chờ Ben ước. Chỉ tài liệu và bài đo tạm; chưa sửa mã sản phẩm, chưa chạy lượt đo cân bằng.

**Story:** là bé, con muốn nhìn màu và hình là biết chiêu nào đánh quái này mạnh hơn, để chọn chiêu có ý.

## 0. Nguồn, phạm vi, luật

Nguồn đọc 02/01: `origin/docs/us-093` @ `fa521786` (`PLAN-100-103.md` v1.11 #15, `GAMEPLAY-NEXT-PLAN.md` 3.2 và G2, `GAMEPLAY-NEXT-TECH.md`, `EST-098-103.md`, PD-641, 652, 694, 749, 759, 871, `US-096-SAT-THU.md` US-096-6). Mã chỉ đọc: `origin/wk/102-int` @ `f7ecec5b`.

**Trong phạm vi:** bật cờ `elements` trong app, hai vòng khắc chế, hệ cho chiêu nghề cũ và 22 quái (gồm phần K-998 tài liệu), dấu nhìn / nghe cho bé. **Ngoài phạm vi:** hệ cho đòn đánh thường, thú cưng, trùm; đổi hệ số chiêu; Phản Ứng Hệ (`US-103-PHAN-UNG-HE.md`); cân ba nghề mới theo ý chơi (chủ dự án chơi thử rồi cân sau).

**Luật cứng:** golden Rừng, Làng, lõi **không đổi** (cờ tắt trong sim, golden dựng World riêng); không thêm lượt gọi RNG; hình trước chữ; nút ≥ 44 px; không cuộn dọc ở 667×375, 932×430; giảm chuyển động; không trái tim, không máu. Giữ: Hộ vệ trâu, Xạ thủ nhanh, Pháp sư phép vượt trội.

**Ghi chú bản đích:** thẻ ghi 1.0.3, `PLAN-100-103.md` v1.11 xếp 1.0.2 (đã chốt 1.0.3, PD-1085).

## 1. Hiện trạng (đọc mã)

| Phần | Đã có, sau cờ `WorldOptions.elements` (app **không** chỗ nào bật) | Thiếu |
|---|---|---|
| Hệ số | `World.elementMul`: ×1,25 / ×0,8 đọc `combat.elements` | chỉ khai **một** vòng `gio → doc → sinhvat → am → set`; chưa có vòng chính `lua → tho → kim → bang → thucvat`; schema `cycle` là một mảng |
| Hệ của chiêu | `SkillDef.element`; chiêu mốc Sát Thủ, Dược Sĩ, một phần Gọi Thú đã gắn | chiêu mốc Hộ vệ, Pháp sư, Xạ thủ (cả bản theo vũ khí) và dòng `thucvat` của Gọi Thú chưa có `element` |
| Hệ của quái | trường `enemies.json: element` | **0 / 22 quái** có hệ |
| Thưởng bộ đồ | `elementGearMul` cho `am`, `doc`, `sinhvat` | 0 |
| Dấu trên nút | ▲ / ▽ ở HUD và nút cảm ứng, theo quái gần nhất trong ±60°, ≤ 360 px | chưa có hình hệ trên quái, trên nút; chưa có tiếng |
| Chơi chung | chiêu mang `element` qua tin `hello` | chưa có cờ khả năng để máy bản cũ không lệch |
| Trùm | đòn lên trùm chỉ nhân thưởng bộ, **không** khắc chế | giữ nguyên (trùm không hệ) |

## 2. Bé nhìn vào đâu

| Chỗ | Hình, màu | Tiếng |
|---|---|---|
| Dưới chân quái | vòng màu hệ **kèm hình hệ** nhỏ trên đầu (🔥 lửa, ⛰ núi, ⚔ kiếm, 💧 giọt, 🌿 lá, 💨 xoáy, 🫧 bong bóng, 🐾 dấu chân, 🌙 trăng, ⚡ tia) | — |
| Nút chiêu | hình hệ ở góc; mạnh: viền sáng + ▲; yếu: mờ + ▽ | — |
| Lúc trúng mạnh | số to hơn, ▲ nảy lên tại quái | «ting» cao dần |
| Lúc trúng yếu | số xám nhỏ, ▽ | «bụp» đục |
| Cẩm nang | một hình «bánh xe hệ»: hai vòng mũi tên, Y dược đứng ngoài; chạm quái thấy hình hệ của nó | chạm thì đọc 1 câu |

Không dùng riêng màu: 10 hệ đánh phải khác nhau bằng **hình** (bé mù màu). Một bé và đội 2–6 bé thấy giống nhau; ▲ / ▽ tính theo hướng nhìn của **bé đang cầm máy**.

## 3. Dữ liệu đề xuất [TẠM]

Vòng chính: Lửa → Thổ → Kim → Băng-Nước → Thực vật → Lửa. Vòng phụ: Gió → Độc dược → Sinh Vật → Ám → Sét → Gió. Mũi tên = «mạnh với». Hệ số giữ dữ liệu đang có: mạnh 1,25, yếu 0,8, còn lại 1. Y dược không đánh, đứng ngoài. Hệ của chiêu = `line` của chiêu mốc (`yduoc` để trống); chiêu nhập môn không hệ.

### 3.1 Bảng hệ 22 quái (Mia đã nhận, PD-1082; Ben soát golden)

| Vùng | Quái → hệ |
|---|---|
| Rừng | Sói Thép Rêu → Sinh Vật · Bọ Pháo Lá → Thực vật · Tê Tê Giáp Lá → Kim |
| Mỏ Pha Lê | Golem Đấm Thạch → Thổ · Tinh Thể Phóng Mảnh → Kim · Golem Khiên Lăng Kính → Thổ · Trụ Cộng Hưởng → Sét · Golem Thạch Anh Tím → Ám |
| Đầm | Nấm Chiến Giáp → Độc dược · Nấm Đèn Hồi Năng → Lửa · Nấm Phun Bào Tử → Thực vật · Nấm Lao Sương → Băng-Nước |
| Thành Cơ Quan | Lính Máy Dây Cót → Kim · Pháo Bánh Răng → Kim · Lính Khiên Thành Lũy → Thổ · Thợ Vặn Ốc → Sét · Lính Chốt Búa → Lửa |
| Lâu Đài | Long Giáp Nhật Thực → Lửa · Long Phun Nguyệt → Băng-Nước · Long Vuốt Thép → Kim · Rùa Long → Thổ · Xà Long Nhật Quang → Sét |

Kiểm cân bằng tĩnh (`Docs/balance/k260/he.py`, trung bình đều theo loài, **không** tính số con thật và không tính đòn thường):

| Nghề | Dòng tốt nhất, TB 5 vùng | Trung bình mọi dòng | Vùng thấp nhất (dòng tốt nhất) |
|---|---|---|---|
| Pháp sư | 1,056 | 0,997 | 1,017 |
| Hộ vệ | 1,053 | 1,011 | 1,010 |
| Sát Thủ | 1,042 | 1,003 | 1,000 |
| Xạ thủ | 1,024 | 1,002 | 1,000 |
| Gọi Thú | 1,024 | 1,007 | 1,000 |
| Dược Sĩ | 1,017 | 1,017 | 1,000 |

Hạn chế biết trước: ở Rừng, Xạ thủ, Sát Thủ, Gọi Thú không có ▲ bằng dòng của mình; Dược Sĩ chỉ có ▲ ở Rừng (một dòng đánh). Đổi được bằng dữ liệu, nhưng phải gán hệ trái hình quái.

## 4. User Story và AC

### US-103E-1 · Hệ chạy đúng

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103E-1-1 | PLAN 3.2 · PD-749 | Cờ `he` bật (mặc định bật; `?he=0` tắt) | Vào ván mê cung, hợp đồng, Giữ Cổng, Giữ Đèn | `World` được dựng với `elements: true` | vitest app |
| AC-103E-1-2 | PLAN 3.2 | Dữ liệu | Quét `combat.elements` | Khai **hai** vòng đúng thứ tự mục 3; một hệ chỉ thuộc một vòng; Y dược không thuộc vòng nào; khác vòng = ×1 | vitest content (sửa AC-096-6-1) |
| AC-103E-1-3 | PD-759 | Dữ liệu | Quét `enemies.json` | 22 / 22 quái có `element` theo 3.1 | vitest content |
| AC-103E-1-4 | PLAN 3.2 | Mỗi chiêu mốc có gây sát thương của 6 nghề, cả bản theo vũ khí | Quét dữ liệu | `element` = `line`; dòng `yduoc` không có | vitest content |
| AC-103E-1-5 | PLAN 3.2 | 10 cặp mạnh, 10 cặp yếu | Chiêu trúng quái thường và tinh anh | ×1,25 / ×0,8 đúng bảng | vitest bảng |
| AC-103E-1-6 | AC-096-6-4 | Đòn thường, pet, đòn cỗ máy Lối, đòn lên trùm | Trúng | Không khắc chế (×1); thưởng bộ đồ giữ như PD-652 | vitest |
| FC-103E-1-7 | AC-096-6-6 | Cờ tắt | Chạy golden, bitparity | Không đổi một bit; `git diff --stat src/sim/golden` trống so nhánh gốc | vitest `--maxWorkers=1` |

### US-103E-2 · Bé hiểu

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103E-2-1 | G2 | Cờ bật | Quái hiện trên màn | Vòng màu dưới chân + hình hệ; 10 hệ khác nhau cả hình lẫn màu; bản 2D và 3D | e2e ảnh + Dom soát |
| AC-103E-2-2 | AC-096-6-7 | Đang nhắm quái | Nhìn nút chiêu K, L, Space (chuột, phím, cảm ứng) | Hình hệ ở góc; ▲ sáng viền hoặc ▽ mờ; 0 chữ, 0 số | e2e 667×375, 932×430 |
| AC-103E-2-3 | PLAN 3.2 | Trúng mạnh / yếu | — | Dấu tại quái + tiếng tương ứng; nhiều đòn cùng lúc chỉ 1 tiếng mỗi 300 ms; tắt tiếng thì còn hình | e2e + nghe |
| AC-103E-2-4 | Luật giao diện | Giảm chuyển động | — | Dấu hiện tĩnh, không nảy, không nhấp nháy | e2e |
| AC-103E-2-5 | G2 | Mở cẩm nang | Chạm mục hệ | Hình hai vòng + Y dược ngoài; mỗi quái trong cẩm nang có hình hệ; không cuộn dọc | e2e |
| AC-103E-2-6 | PD-1024 tương tự · PD-1173, 1175 | Mỗi nhân vật (trên máy này), lần đầu thấy ▲; «Đọc to» bật, không tắt tiếng | — | Phát câu giọng V1 đúng một lần; không hộp chặn, không dừng ván, không cắt câu đang đọc; chưa đọc được thì lần sau đọc. «Đọc to» tắt: không đọc và **không** đánh dấu đã nghe | vitest + e2e |

### US-103E-3 · Đội và máy bản cũ

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103E-3-1 | mẫu `eng` | Phòng 2–6 bé, mọi máy có cờ `he` trong `hello.x` | Bắt đầu ván | Ván bật hệ; chủ phòng tính sát thương; mỗi máy tự vẽ ▲ / ▽ cho bé của mình | vitest relay + e2e |
| AC-103E-3-2 | mẫu `eng` | Một máy trong phòng thiếu cờ | Bắt đầu ván | Cả ván tắt hệ, không vòng, không ▲; mọi bé vẫn chơi; không báo lỗi | vitest relay |
| AC-103E-3-3 | mẫu `eng` | Máy cũ vào **giữa** ván đang bật hệ | Vào | Ván giữ luật đang chạy; máy cũ chơi được, không thấy dấu, không crash | e2e 2 bản |
| AC-103E-3-4 | PD-703 | Đổi chủ phòng giữa ván | Chuyển chủ | Luật hệ giữ nguyên tới hết ván. **Trừ khi chủ mới là máy không có mã hệ** (PD-1107): ván tiếp tục, hệ tắt tới hết ván; mọi máy bỏ vòng chân quái và ▲ / ▽, sát thương ×1, phản ứng thôi nổ; choáng, độc, bùa tốc đang có giữ tới hết hạn, không tạo mới (PD-1133); trạng thái máy cũ không biết thì mất, không báo lỗi; tiến độ, đồ, thưởng giữ nguyên; không hộp báo, không lỗi; không sửa máy chủ | vitest + e2e 2 bản |
| AC-103E-3-5 | PD-1134 · TECH-103-HE 3.3 | Ván đang bật hệ; một máy bản mới mở `?he=0` | Máy đó nhận làm chủ phòng | Hệ **giữ** theo ảnh cuối tới hết ván; `?he=0` chỉ xét lúc máy đó mở ván mới | vitest |

### US-103E-4 · Không làm lệch nghề (cổng đo, mục 7)

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103E-4-1 | Harry · PD-749 | Lượt đo mục 7, 6 nghề × 5 vùng × 1 và 3 bé × 3 hạt | So `elem` với `base` cùng hạt | Mỗi nghề, trung vị 5 vùng: thời gian qua màn **0,92–1,05 ×** số cũ; chênh giữa nghề được nhất và thiệt nhất ≤ 0,08; không ô nào > 1,15 × hoặc < 0,85 × | `sum.py` |
| AC-103E-4-2 | Harry | Cùng lượt | — | Pháp sư: tỷ lệ thời gian ≤ tỷ lệ trung vị ba nghề cũ; Xạ thủ: tốc chạy, tốc đánh không đổi; Hộ vệ: % máu mất / phút ≤ 1,10 × số cũ; số ván thắng không giảm ở ô nào | `sum.py` + vitest |

## 5. Hình cần vẽ

| Hình | Số | Ai |
|---|---|---|
| Hình hệ nhỏ đọc được ở 16–24 px (10 hệ đánh + Y dược); dùng lại hình `elementStyles` nếu đọc được | ≤ 11 | Dom |
| Vòng chân quái (1 hình, tô 10 màu) | 1 | Dom |
| Dấu ▲ / ▽ nảy tại quái | 2 | Dom |
| «Bánh xe hệ» trong cẩm nang | 1 | Dom |
| **Tối đa** | **15** | |

Tiếng hiệu ứng (không phải giọng): «ting» mạnh, «bụp» yếu = 2.

## 6. Câu cần thu giọng

| Mã | Câu (PO nhận, PD-1085) | Khi |
|---|---|---|
| V1 | «Mũi tên lên là đánh mạnh đó!» | lần đầu thấy ▲ |
| V2 | «Nhìn hình dưới chân quái, rồi chọn chiêu.» | chạm bánh xe hệ |
| V3 | «Thuốc giúp bạn nào cũng được.» | chạm Y dược trên bánh xe |

## 7. Số và cách đo (chưa chạy lượt dài)

Bài đo `Docs/balance/k260/k260.test.ts` (người chơi giả lập `Bot`, cùng hạt, nhánh `base` là số cũ cho mọi ô). Bài tự vá hệ trong bộ nhớ nên **đo được trước khi Dev làm**; sau khi Dev gắn dữ liệu thì nhánh `base` phải dựng từ nhánh chưa có dữ liệu hệ hoặc giữ `elements: false` (đang làm vậy).

```
H=<repo docs>/Docs/balance/k260 ; W=<worktree mã, có node_modules> ; O=<tệp>.jsonl
# chia theo vùng để mỗi lượt < 30 phút (bài tự ngắt ở 1750 s)
for c in forest:10 crystal_mine:20 mist_swamp:30 gear_citadel:40 sun_moon_castle:50; do
  K_FORCE=all K_ARMS=base,elem,react K_CELLS=$c:1,$c:3 K_CLS=guardian,mage,ranger,assassin,alchemist,beastmaster K_SEEDS=3 sh $H/run.sh $W $O
done
python3 -I $H/sum.py $O
```

540 ván (gộp luôn #17). Đo thử 02/01 trên máy tải 30–39: 36 ván hết 207 giây → ước **≈ 55 phút** khi tải như vậy, **≈ 25 phút** khi máy rảnh (ước, chưa đo máy rảnh). Đội 4–6: thêm `K_CELLS=mist_swamp:30:6` một lượt sau khi #20 xong (≈ 10 phút).

Đã chạy thử để chắc lệnh chạy: Rừng cấp 10 và Đầm cấp 30, 3 nghề cũ, 2 hạt, **chỉ bấm một chiêu** (`K`): chênh thời gian trong khoảng 0–3 %, vì đa số đòn là đòn thường; Pháp sư chỉ gặp ▽. Không dùng làm kết quả (quá ít ô, chưa xoay ba chiêu). Điều rút ra: chiêu bé để ở nút chính quyết định bé thấy ▲ hay ▽.

Không đạt thì chỉnh theo thứ tự: đổi hệ vài quái (bảng 3.1) → hạ hệ số 1,25 / 0,8 xuống 1,15 / 0,87 → báo Mia. Không chỉnh số chiêu nghề cũ.

## 8. Ước công và phần cắt được

| Việc | Agent-ngày |
|---|---|
| Hai vòng (schema + dữ liệu), hệ chiêu, 22 quái, bật cờ, cờ `he` | 1,25 (Dev BE) |
| Vòng chân quái 2D / 3D, hình trên nút, tiếng, bánh xe cẩm nang | 1,25 (Dev FE) |
| Hình | 0,5 (Dom) |
| **Tổng Dev** | **2,5** (EST-098-103: 2 cho phần sim + dữ liệu; phần thêm là dấu cho bé) |

Cắt nếu trễ, theo thứ tự: bánh xe cẩm nang và V2, V3 → tiếng → vòng chân (giữ hình trên đầu). **Không cắt:** hình hệ trên quái, ▲ / ▽, chặn máy cũ, cổng đo.

## 9. Rủi ro với cân bằng ba nghề cũ

| Rủi ro | Mức | Đỡ bằng |
|---|---|---|
| Nghề gặp ▽ nhiều ở vùng nào đó thấy yếu đi (Pháp sư để nút Lửa ở Rừng) | Vừa | gợi ý ▲ trên cả ba nút; cổng AC-103E-4-1 |
| Bảng hệ đổi khi số con mỗi loài khác nhau (bảng tĩnh tính đều theo loài) | Vừa | đo thật theo ván sinh |
| Thưởng bộ `am` / `doc` / `sinhvat` bắt đầu chạy thật, ba nghề mới mạnh lên | Thấp | tối đa +8 %; chủ dự án chơi thử rồi cân |
| Hộ vệ ít chiêu gây sát thương nên ít được lợi | Thấp | đòn thường là chính |

## 10. Câu đã chốt

Không còn câu mở.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-1 | Trùm có hệ không? | Không. | PD-1081 |
| Q-2 | Bảng hệ 22 quái mục 3.1? | Nhận như bảng; chỉnh theo cổng đo mục 7 nếu không đạt. | PD-1082 |
| Q-3 | Phòng có máy thiếu cờ hệ? | Cả ván tắt hệ. | PD-1083 |
| Q-4 | Nấm Đèn hệ Lửa, Golem Thạch Anh hệ Ám có lạ mắt? | Giữ; Dom soát hình. | PD-1084 |
| Q-5 | Bản đích 1.0.2 hay 1.0.3? | 1.0.3 (PD-1097); ba câu giọng V1..V3 nhận. | PD-1085 |
| Q-7 (June) | Đổi chủ sang máy không có hệ: trạng thái đang có? | Giữ tới hết hạn, không tạo mới. | PD-1133 |
| Q-8 (June) | Máy `?he=0` nhận chủ ván đang bật hệ? | Giữ hệ theo ảnh cuối. | PD-1134 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Kane · bản đầu, thẻ K-260101-260.

- v1.01 · 2027-01-02 · (PO) Mia · PD-1081..1085; bản đích 1.0.3. K-260101-262.
- v1.02 · 2027-01-02 · (PO) Mia · PD-1107: sửa AC-103E-3-4. K-260101-275.
- v1.03 · 2027-01-02 · (PO) Mia · PD-1133, 1134: sửa AC-103E-3-4, +AC-103E-3-5. K-260101-293.
- v1.04 · 2027-01-02 · (PO) Mia · AC-103E-2-6: theo «Đọc to», mỗi nhân vật một lần (PD-1173, 1175), K-260101-356.
