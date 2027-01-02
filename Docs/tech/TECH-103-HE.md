Phiên bản: v1.00 · 2027-01-02

# TECH-103-HE · Kế hoạch kỹ thuật bật hệ, tầng 4 và Phản Ứng Hệ bản 1.0.3
Thẻ K-260101-281 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game.

Phạm vi: #15 Bật hệ và hai vòng khắc chế → #35b Bật chiêu tầng 4 → #17 Phản Ứng Hệ.

Nguồn: `US-103-BAT-HE.md` v1.02 (19 AC) · `US-103-BAT-TANG-4.md` v1.01 (8 AC) · `US-103-PHAN-UNG-HE.md` v1.01 (14 AC) · `PLAN-100-103.md` v1.13 · PD-1081..1091, 1107 · `TC-103-HE-TANG4.md` @ `74a8144c` · `GIAP-T4-BOSS-NUMBERS.md` v1.00. Mã: `origin/wk/102-int` @ `1a85aab1`; số dòng theo bản này.

Cách đọc số: **[chạy]** là bài dò tôi đã chạy, **[đọc mã]** là thấy trong mã, **[tính]** là tính từ dữ liệu, **[ước]** là phán đoán. «Ngày» là ngày công của một agent, cùng đơn vị với cột Dev của `PLAN`.

## 1. Kết luận
1. **Làm được. 18 thẻ Dev, 11 ngày** (`PLAN` ghi 2 + 1,5 + 5 = 8,5), thêm 3 lượt đo. Đường găng 5,75 ngày. Độ tin 60 %.
2. **Golden không bị đụng, không phải tạo lại kịch bản nào**, kể cả 18 kịch bản M4. Gắn đủ dữ liệu hệ rồi chạy lại với cờ tắt: 32 / 32 giống hệt bản gốc [chạy].
3. **27 chiêu đang rơi mất hệ giữa đường** [chạy]. Bật cờ hôm nay thì bé thấy ▲ nhưng đòn không mạnh hơn. Phải sửa trước khi bật (thẻ E1). Đây là phần lớn công thêm so với `PLAN`.
4. **Ba lượt đo hết khoảng 250 phút máy**, không phải 55 như US ước, vì ván 3 bé tốn gấp 4 đến 6 lần ván 1 bé [chạy]. Lệnh trong US còn bị cắt ngang ở phút 29 (mục 4.1).
5. **Cuộn Lửa (R2) có lỗ hổng sức mạnh:** sát thương tăng theo bình phương số quái đứng gần nhau. Cần một trần (câu M3).
6. **#35b gần như chắc không đạt nếu chỉ chỉnh Phép Vòng.** Sét Phủ bấm thứ tự B đã chậm 24,4 % ở số K-740, quá mức 16,7 % của PD-1090, mà US giữ nguyên số đó (câu M7).
7. **#15 và #35b đứng một mình được.** Cắt #17 không để lại gì dở (mục 7).

## 2. Hiện trạng
### 2.1 Công tắc
| Công tắc | Nay | Ai bật | Chỗ |
|---|---|---|---|
| `WorldOptions.elements` | tắt | **không chỗ nào trong app** | `sim/world.ts:229`, `:424`; nơi dựng ván `MazeScene.ts:582`, `:600`, bản 3D `render3d/run.ts:101` |
| `talents.t4Live` | `false` | dữ liệu | `content/data/talents.json:4` |
| Phản ứng hệ | chưa có mã | — | — |

| Phần | Đã có sau công tắc | Thiếu |
|---|---|---|
| Hệ số ×1,25 / ×0,8 | `elementMul` (`world.ts:2038`) | `cycle` chỉ chứa **một** vòng (`schemas.ts:391`) |
| Hệ của quái | trường `element` (`schemas.ts:242`) | 0 / 22 quái có hệ |
| Hệ của chiêu mốc | 60 chiêu của Sát Thủ, Dược Sĩ, Gọi Thú dòng thú | 127 chiêu: ba nghề cũ và Gọi Thú dòng cây. 15 chiêu Y dược đang ghi `yduoc`, trong khi AC 1-4 đòi không có |
| ▲ / ▽ trên nút | `HudScene.ts:1743-1763`, `TouchControls.ts:734` | hình hệ |
| Vòng chân quái, hình trên đầu, dấu lúc trúng, tiếng, bánh xe | — | tất cả |
| Giáp Cỗ Máy | `engines/armor.ts`, gắn một chỗ ở `engines/lanes.ts` (`armorOption`) | trần trùm 0,04, chưa có sàn 1, chưa có `bossBurstMul` (`chain.ts:57`) |
| Chơi chung | chiêu mang `element` trong `hello` (`protocol.ts:95`) | khách không biết ván có bật hệ không |

### 2.2 Chiêu rơi hệ giữa đường [chạy]
Tôi tung cả 208 chiêu (202 chiêu mốc, 6 chiêu T4) vào sáu con quái, mọi dòng đã gắn hệ, và ghi hệ của từng đòn. 42 chiêu không gây đòn; 139 chiêu đúng; **27 chiêu sai**.

| Chỗ rơi | Chiêu | Mất |
|---|---:|---|
| Nổ lan của đạn (`world.ts:1507`, chỉ giữ hệ khi có độc) | 13: Pháp sư Lửa 10, Xạ thủ Thực vật 40, hai chiêu T4 của Xạ thủ… | một phần, thường 4 / 5 đòn |
| Phân Thân Bóng (`world.ts:1934`, `skills.ts:420`) | 6 của Sát Thủ | hết |
| Bẫy trói (`world.ts:2340`) | 5 của Xạ thủ | hết |
| Vùng xé khi ẩn / lướt (`skills.ts:214`, `:329`) | 2 của Sát Thủ | hết |
| Khiên bắn trả (`world.ts:2503`) | 1 của Hộ vệ | hết |

Bài đo K-260 chỉ vá dữ liệu nên cũng dính lỗi này. **Số đo cũ nhánh `elem` thấp hơn thật, không dùng để kết luận.**

### 2.3 Chiêu nhập môn
US ghi «chiêu nhập môn không hệ», nhưng ba chiêu nhập môn của nghề mới đang có hệ (`skills.json`), và `introNewClass.test.ts` khoá điều đó (câu M1).

## 3. Thiết kế
### 3.1 Dữ liệu
- `combat.elements.cycle` đổi thành `cycles`, hai mảng năm hệ, đúng thứ tự US mục 3. Lúc nạp báo lỗi nếu một hệ nằm hai vòng, có `yduoc`, hoặc quái mang hệ lạ.
- 22 quái ghi `element` theo bảng 3.1 của US.
- Hệ của chiêu **suy một chỗ lúc nạp**: `element = line`, `yduoc` thì bỏ; chiêu T4 lấy hệ của Lối. Không chép 127 dòng vào dữ liệu, nên không thể lệch nhau.

### 3.2 Nơi tính trong lõi
Hệ số chỉ tính ở `hitEnemy` như nay. Việc của E1 là đưa hệ đi đủ năm chỗ ở mục 2.2. Trùm không đổi (×1). Đòn thường, thú cưng, đòn cỗ máy không mang hệ.

Sự kiện `enemyHit` thêm `el` (hệ của đòn), chỉ khi cờ bật. Một trường này đủ cho ba việc: dấu ▲ / ▽ tại quái, tiếng, và hình «đang chờ» của #17. Máy khách tự so `el` với hệ của quái.

### 3.3 Cờ giữa các máy
| Việc | Cách làm |
|---|---|
| Khai khả năng | `he`, sau này thêm `hx`, trong `hello.x` (tối đa 16; sau N1 dùng 9, thêm hai là 11) |
| Bắt đầu ván | Chủ phòng bật khi mọi bé trong ván có `he`, cùng khuôn `coopForParty` (`summary.ts:101`). Thiếu một máy: cả ván tắt, không chặn 🚀 |
| Khách biết bằng gì | **Ảnh đầy đủ mang `he`**: vắng = tắt, 1 = hệ, 2 = hệ và phản ứng. Khách không tự suy |
| Vào giữa ván, tải lại | Ảnh đầy đủ đầu tiên đã có `he` |
| Đổi chủ, máy mới có hệ | Chủ mới giữ giá trị của ảnh cuối, không tính lại |
| **Đổi chủ sang máy không có hệ (PD-1107)** | Ảnh của máy đó không có `he`, nên mọi máy tự tắt dấu ngay ở ảnh đầu. Đổi chủ lần nữa vẫn tắt, vì chủ sau kế thừa ảnh. Không cần mã riêng, **không sửa máy chủ** |
| Ván kế | Chủ phòng xét lại từ đầu |

Khi ảnh quá lớn phải chia phần, phần chia vẫn mang `he` và vắng thì giữ giá trị cũ. Chỉ ảnh **đầy đủ** thiếu `he` mới là tắt.

### 3.4 Phản ứng
- Mỗi quái thêm bốn số: hệ nhớ, giờ trúng, giờ được nổ lại, giờ được nhận sát thương lan. Luật nằm trong `sim/reactions.ts`, gọi ở cuối `hitEnemy`, chỉ khi `elements` và `reactions` cùng bật. Không rút RNG.
- Bảng cặp, hệ số, 3 giây, 2 giây nằm trong `combat.json`, nên chỉnh sau đo không phải sửa mã.
- Đòn phản ứng là loại đòn riêng: không RNG, không chí mạng thêm, không khắc chế, không nhớ hệ, và **không kích Lối khi hạ quái**. Không mượn cờ `engine`, vì cờ đó đang được đếm thành ⭐ và vẽ thành đòn cỗ máy.
- R1 dùng `stunEnemy`; R4 dùng bùa tốc sẵn có (đã đi qua mạng); R5 dùng `applyPoison` một lớp, 5 giây [TẠM] như mặc định của chiêu độc; R6 kéo dài bùa, nhớ hạn tối đa lúc ném.
- H lấy đúng đòn vừa kích (gồm chí mạng của chính đòn đó), chia bỏ hệ số khắc chế.

**Vì sao R2 cần trần [tính].** Năm quái đứng cạnh nhau đều mang Gió, một chiêu Lửa trúng cả năm: năm phản ứng, mỗi cái đánh cả năm con, mỗi con chịu 5 × 0,6 H = 3 H. Mười con thì 6 H. Luật «mỗi quái nổ một lần mỗi 2 giây» không chặn được. Đề xuất: mỗi quái nhận sát thương lan tối đa một lần mỗi 2 giây. Bài đo K-260 chỉ cộng cho một quái nên **không thấy** chuyện này.

### 3.5 Cỡ tin
| Dữ liệu | Byte [tính] |
|---|---:|
| `hello.x` thêm `he`, `hx` | 10 |
| Ba chiêu thêm hệ trong `hello` | tới 60 |
| Ảnh đầy đủ thêm `he` | 7 |
| Mỗi đòn trúng thêm `el` | tới 15 |
| Mỗi phản ứng | khoảng 70 |

Xấu nhất: 40 quái cùng nổ trong một ảnh thì thêm khoảng 3.400 byte, chưa kể các đòn lan; trần một tin là 16.384. P6 phải đo ca này ở 6 bé. Hệ nhớ không đi trong ảnh: bé vào giữa ván có thể thiếu hình «đang chờ» tối đa 3 giây. Không đổi `PROTOCOL_VERSION`.

### 3.6 Đổi đội trưởng khi có phản ứng
Chủ mới xoá hệ nhớ cùng chỗ đang xoá lớp độc (`netSnapshot.ts:1019`). Cái mất nhiều nhất là một phản ứng; không có phản ứng cũ nổ lại.

### 3.7 Golden
| Câu hỏi | Trả lời |
|---|---|
| Điều gì giữ Rừng, Làng, lõi giống từng bit | Golden tự dựng `World` không truyền `elements`. Mọi chỗ đọc hệ đều đứng sau cờ đó, và khoá mới trong sự kiện chỉ xuất hiện khi cờ bật |
| Gắn dữ liệu có làm lệch không | Không: 32 / 32 kịch bản giống bản gốc, gồm 14 kịch bản khoá và 18 M4 [chạy] |
| Sửa 27 chiêu rơi hệ có làm lệch không | Không: chỉ thêm `element` vào đòn; cờ tắt thì hệ số là 1 [đọc mã]. E1 chạy lại để chắc |
| 18 kịch bản M4 có phải tạo lại không | **Không.** Không cần báo cáo khác biệt hay dòng PD theo PD-418 |
| Cấm | Thêm `elements: true` vào `scenarios.ts`. Muốn kiểm ván có hệ thì viết bài riêng |

Các tệp so với 0.9.6 (`engines/*.v096.json`) cũng giữ nguyên.

## 4. Đo cân bằng
### 4.1 Bộ đo phải sửa trước (thẻ M1)
| Lỗi của bộ K-260 | Hậu quả |
|---|---|
| Tự thay `elementMul` và tự vá hệ | Sau E1 vẫn đo bản vá, không đo mã thật |
| Một vùng gồm 3 nhánh, 1 và 3 bé trong một lượt | Khoảng 2.150 giây CPU [tính], trong khi lượt tự ngắt ở 1.750 |
| Không mở trần ghế | Ô «6 bé» lặng lẽ đo 3 bé |
| Nhánh Lối luôn tắt hệ; chỉ một thứ tự bấm; không có quái phụ; không ghi giờ choáng | Chưa đo được AC-103T-1-2 tới 1-5 |
| `sum.py` chỉ in số | Người đo phải tự so ngưỡng |

### 4.2 Ô cần đo
Mọi ô đều có bản đối chứng cùng hạt giống, chạy **trên cùng bản mã**.

| Lượt | Nghề | Vùng, cấp | Bé | Hệ / nhánh | Hạt | Ván | Phút máy |
|---|---|---|---|---|---:|---:|---:|
| Đ1 hệ | 6 | 5 vùng, cấp 10–50 | 1, 3 | tắt (số cũ) · bật | 3 | 360 | 98 |
| Đ2 trùm | 3 nghề cũ, 6 Lối | Thành 40, Lâu Đài 50 | 1 | không Lối (số cũ) · T3 · T4; 3 thứ tự bấm | 3 | 270 | 15–30 |
| Đ2 trùm có quái phụ | như trên | như trên | 1 | như trên | 3 | 270 | 15–30 |
| Đ2 bảng sáu nghề | 3 nghề mới | như trên | 1 | không Lối | 3 | 18 | 1–2 |
| Đ2 mê cung | 6 Lối | Thành 40, Lâu Đài 50 | 1 | hệ bật: T3 (số cũ) · T4 | 3 | 72 | 7 |
| Đ3 phản ứng | 6 | 5 vùng | 1, 3 | hệ bật: phản ứng tắt (số cũ) · bật | 3 | 360 | 98 |
| Đ3 sáu bé | cả 6 trong một đội | Đầm 30 | 6 | như trên | 3 | 6 | 7 |
| **Tổng** | | | | | | **1.356** | **khoảng 240–270** |

Giờ máy một ván [chạy, mỗi ô một ván, tải máy 45–51]: Rừng 0,9 giây (1 bé) và 3,2 (3 bé); Đầm 6,0 · 33,9 · 69,4 (1, 3, 6 bé). Ba vùng còn lại lấy bằng Đầm [ước]; số phút trận trùm lấy từ US. Chia ba tiến trình trên máy rảnh thì khoảng 1,5–2 giờ đồng hồ [ước]. Mỗi lần chỉnh số phải chạy lại nhánh mới của lượt đó, khoảng 50 phút máy.

### 4.3 Lệnh
Đã tách theo vùng và số bé để không lượt nào quá 1.750 giây. `K_HE`, `K_ORDER`, `K_ADDS` là núm của thẻ M1, nên các lệnh dùng chúng **chưa chạy được hôm nay**.

```
H=<repo docs>/Docs/balance/k260 ; W=<worktree mã> ; O=<tệp>.jsonl
ALL=guardian,mage,ranger,assassin,alchemist,beastmaster
# Đ1; Đ3 đổi K_ARMS=elem,react
for c in forest:10 crystal_mine:20 mist_swamp:30 gear_citadel:40 sun_moon_castle:50; do for n in 1 3; do
  K_FORCE=all K_ARMS=base,elem K_CELLS=$c:$n K_CLS=$ALL K_SEEDS=3 sh $H/run.sh $W $O
done; done
# Đ3, sáu bé
K_FORCE=all K_ARMS=elem,react K_CELLS=mist_swamp:30:6 K_CLS=mage K_SEEDS=3 sh $H/run.sh $W $O
# Đ2, trùm; chạy lại với K_ADDS=1. Hai nghề kia thay K_CLS và bốn Lối như US-103-BAT-TANG-4 mục 6
C=gear_citadel:40:1,sun_moon_castle:50:1
for o in A B C; do
  K_ORDER=$o K_KIND=boss K_CELLS=$C K_SEEDS=3 K_CLS=mage K_ARMS=base,lane:set_nhay:3,lane:set_nhay:4,lane:phep_kich_phep:3,lane:phep_kich_phep:4 sh $H/run.sh $W $O
done
# Đ2, mê cung
K_HE=1 K_FORCE=all K_CELLS=$C K_SEEDS=3 K_CLS=mage K_ARMS=lane:set_nhay:3,lane:set_nhay:4,lane:phep_kich_phep:3,lane:phep_kich_phep:4 sh $H/run.sh $W $O
python3 -I $H/sum.py $O
```

### 4.4 Ngưỡng và công tắc
| Lượt | Ngưỡng (từ US) | Không đạt |
|---|---|---|
| Đ1 | Mỗi nghề, trung vị 5 vùng: 0,92–1,05 × số cũ; chênh giữa các nghề ≤ 0,08; mỗi ô 0,85–1,15 ×. Pháp sư ≤ trung vị ba nghề cũ; Hộ vệ mất máu ≤ 1,10 ×; không ô nào thắng ít hơn | Đổi hệ vài quái → 1,15 / 0,87 → giữ `HE_LIVE = false` (tắt luôn phản ứng) |
| Đ2 | Trùm: nhanh hoặc chậm hơn không Lối ≤ 16,7 %. Mê cung: T4 nhanh hơn T3 ≤ 15 %. Choáng ≤ 1/7 trận | Giữ `t4Live = false`. Sét Phủ là ô đỏ đã biết trước (câu M7) |
| Đ3 | Pháp sư một mình ≥ 0,92 ×; đội 3 và 6 bé ≥ 0,85 ×; nghề không tự ra phản ứng trùng số; ≥ 1 phản ứng mỗi 60 giây ở đội | Hạ hệ số từng bậc 0,1 → giữ `HX_LIVE = false` |

**Ba hạt giống là ít.** Ở K-173, chỉ lệch giờ bắt đầu dưới 2 giây đã đổi kết quả một trận −7 đến +10 %. Với 60 ô, vài ô đỏ do may rủi là chuyện thường. Đề xuất: ô nào đỏ thì chạy lại riêng ô đó với 12 hạt giống rồi mới kết luận (câu M5). Ngưỡng giữ nguyên.

## 5. Chia thẻ
Ba công tắc độc lập: `HE_LIVE`, `HX_LIVE` (trong `App.ts`, thử bằng `?he`, `?hx`) và `t4Live`. Mọi thẻ gộp được khi công tắc còn tắt.

### 5.1 Việc, tệp, công
| Thẻ | Việc | Tệp đụng | Chờ | Ai | Công |
|---|---|---|---|---|---:|
| B1 | **Nối hai số Giáp.** `capPctBoss` 0,0015 kèm sàn 1; `bossBurstMul` 1,4 cho Phép Kích Phép T3, T4. `t4Live` vẫn tắt | `src/content/data/combat.json`, `src/content/data/engines.json`, `src/content/talentSchemas.ts`, `src/sim/engines/armor.ts`, `src/sim/engines/chain.ts`, `src/sim/engines/types.ts`, `src/content/engineArmor.test.ts`, `src/sim/engines/chainBoss.test.ts` | — | Dev BE | 0,5 |
| E1 | **Dữ liệu và luật hệ trong lõi.** Hai vòng; 22 quái; hệ của chiêu suy từ `line`; sửa 27 chiêu rơi hệ (mục 2.2); sự kiện trúng đòn mang `el`. Cờ vẫn tắt | `src/content/schemas.ts`, `src/content/index.ts`, `src/content/data/combat.json`, `src/content/data/enemies.json`, `src/content/data/skills.json`, `src/sim/world.ts`, `src/sim/skills.ts`, `src/sim/types.ts`, `src/content/elements.test.ts` (mới), `src/sim/elementPaths.test.ts` (mới), `src/sim/elementsSim.test.ts`, `src/sim/classKitAssassin.test.ts`, `src/sim/introNewClass.test.ts` | B1, N2 | Dev BE | 1 |
| M1 | **Bộ đo dùng mã thật.** Bỏ phần vá hệ trong bộ nhớ; thêm núm: bật hệ, thứ tự bấm, quái phụ, trần ghế 6, giờ trùm choáng; `sum.py` tự in Đạt / Không đạt theo từng AC | `Docs/balance/k260/k260.test.ts`, `Docs/balance/k260/run.sh`, `Docs/balance/k260/sum.py` | E1 | Dev BE | 0,5 |
| E2 | **Cờ và phòng.** `app.he`; `he` trong `hello.x`; cả ván tắt khi một máy thiếu; ảnh đầy đủ mang `he`; khách và chủ mới theo ảnh (mục 3.3) | `src/app/App.ts`, `src/net/protocol.ts`, `src/party/summary.ts`, `src/ui/lobby.tsx`, `src/sim/world.ts`, `src/sim/netSnapshot.ts`, `src/game/scenes/MazeScene.ts`, `src/render3d/run.ts`, `src/party/elementsParty.test.ts` (mới), `src/game/scenes/elementsOn.test.ts` (mới) | E1, N1, N3 | Dev BE | 0,75 |
| E3 | **Hệ trên quái.** Vòng màu dưới chân và hình hệ trên đầu, bản 2D và 3D; bảng hình dùng chung cho E4, E5; đứng yên khi giảm chuyển động | `src/game/view/elementMarks.ts` (mới), `src/game/view/ActorView.ts`, `src/render3d/actors.ts`, `src/game/view/elementMarks.test.ts` (mới) | E1 | Dev FE | 0,75 |
| E4 | **Hệ trên nút và lúc trúng.** Hình hệ ở góc nút K, L, Space; ▲ / ▽ nảy tại quái, số to / xám; hai tiếng, tối đa một tiếng mỗi 300 ms | `src/game/scenes/HudScene.ts`, `src/game/input/TouchControls.ts`, `src/game/view/CombatFeel.ts`, `src/game/audio/sfxCues.ts`, `src/game/audio/Sfx.ts`, `src/render3d/run.ts`, `src/game/view/elementHit.test.ts` (mới) | E2, E3 | Dev FE | 0,75 |
| E5 | **Bánh xe hệ và giọng.** Tab trong Cẩm nang: hai vòng, Y dược đứng ngoài, hình 22 quái; V1 phát một lần mỗi hồ sơ; thu V1–V3 | `src/ui/screens.tsx`, `src/ui/elementWheel.tsx` (mới), `src/ui/elementWheel.css` (mới), `src/app/elementVoice.ts` (mới), `src/app/App.ts`, `tools/tts-gen.mjs`, `src/app/elementVoice.test.ts` (mới) | E3, E4, N12 | Dev FE | 0,5 |
| E6 | **E2E hệ.** Một máy, hai máy, máy 1.0.2 vào giữa ván, đổi chủ sang máy cũ; 667×375 và 932×430; ảnh cho Dom | `tests/e2e/elements_103.spec.ts` (mới) | E4, E5 | Dev FE | 0,5 |
| Đ1 | **Lượt đo hệ** (mục 4). Không cần người viết mã | — | M1 | Helen | máy |
| E7 | **Bật hệ** (`HE_LIVE = true`), một dòng PD ghi số. Gồm một vòng chỉnh bảng hệ hoặc hệ số nếu Đ1 chưa đạt | `src/app/App.ts`, `src/content/data/enemies.json`, `src/content/data/combat.json`, `src/content/elements.test.ts` | Đ1, E5, E6 | Dev BE | 0,25 |
| B2 | **Số Phép Vòng, và Sét Phủ nếu Mia cho (câu M7).** Phép Vòng thử `damageMul` 3,4 rồi 4,2, lấy số nhỏ nhất đạt; gồm một vòng sửa sau đo | `src/content/data/engines.json`, `src/content/engines.test.ts` | B1, M1 | Dev BE | 0,5 |
| Đ2 | **Lượt đo tầng 4**, sau khi hệ đã bật (PD-1091) | — | B2, E7 | Helen | máy |
| B3 | **Bật tầng 4** (`t4Live = true`), một dòng PD. Đ2 không đạt thì thẻ này đóng, cờ giữ tắt | `src/content/data/talents.json`, `src/content/talentsAscendancy.test.ts`, `src/domain/character/talents.test.ts`, `src/party/armorCoop.test.ts` | Đ2 | Dev BE | 0,25 |
| P1 | **Lõi phản ứng.** `WorldOptions.reactions`; quái nhớ hệ 3 giây; khoá 2 giây; R1, R3; sự kiện `react`; không đệ quy, không nạp Lối | `src/sim/reactions.ts` (mới), `src/sim/world.ts`, `src/sim/enemy.ts`, `src/sim/types.ts`, `src/content/schemas.ts`, `src/content/data/combat.json`, `src/sim/reactions.test.ts` (mới) | E2 | Dev BE | 1 |
| P2 | **R2, R4, R5, R6.** Sát thương lan có trần mỗi quái (câu M3); chạy nhanh dùng lại bùa tốc; lây một lớp độc; bùa dài thêm có trần | `src/sim/reactions.ts` (mới), `src/sim/skills.ts`, `src/sim/hero.ts`, `src/sim/buffs.ts`, `src/content/data/combat.json`, `src/sim/reactionsTeam.test.ts` (mới) | P1 | Dev BE | 0,75 |
| P3 | **Cờ `hx` và phòng.** Ảnh mang `he: 2`; thiếu `hx` thì chỉ tắt phản ứng; chủ mới xoá hệ nhớ | `src/app/App.ts`, `src/net/protocol.ts`, `src/party/summary.ts`, `src/ui/lobby.tsx`, `src/sim/netSnapshot.ts`, `src/game/scenes/MazeScene.ts`, `src/party/reactParty.test.ts` (mới) | P1 | Dev BE | 0,5 |
| P4 | **Hình và tiếng phản ứng.** Hình hệ quay quanh quái 3 giây; năm hiệu ứng nổ; khung ghép; gộp khi quá 6 mỗi giây; viền màu ghế; bản tĩnh | `src/game/view/reactFx.ts` (mới), `src/game/view/elementMarks.ts` (mới), `src/game/view/CombatFeel.ts`, `src/game/audio/sfxCues.ts`, `src/game/audio/Sfx.ts`, `src/game/scenes/MazeScene.ts`, `src/render3d/run.ts`, `src/game/view/reactFx.test.ts` (mới) | P3, E4 | Dev FE | 1 |
| P5 | **Nút nhấp sáng, ô cẩm nang, giọng V1–V7.** US mục 2 có, nhưng không có AC; là hai phần US cho cắt trước | `src/game/scenes/HudScene.ts`, `src/game/input/TouchControls.ts`, `src/ui/elementWheel.tsx` (mới), `src/app/elementVoice.ts` (mới), `tools/tts-gen.mjs` | P4, E5 | Dev FE | 0,5 |
| P6 | **E2E và bench.** Hai máy ghép hệ; máy thiếu `hx`; đổi chủ; 6 bé 40 quái: cỡ tin và giờ mỗi bước | `tests/e2e/reactions_103.spec.ts` (mới), `src/sim/reactionsBench.test.ts` (mới) | P2, P4 | Dev FE | 0,75 |
| Đ3 | **Lượt đo phản ứng** (US mục 5) | — | P2, B3 | Helen | máy |
| P7 | **Bật phản ứng** (`HX_LIVE = true`), một dòng PD. Gồm một vòng hạ hệ số theo bậc 0,1 | `src/app/App.ts`, `src/content/data/combat.json` | Đ3, P5, P6 | Dev BE | 0,25 |

Nhóm E (gồm M1) 5 ngày, nhóm B 1,25, nhóm P 4,75. Dom: 15 hình cho E3–E5, 6 hình cho P4, như hai US.

### 5.2 AC phủ và lệnh kiểm
Mọi thẻ mã còn phải sạch `npx tsc --noEmit` và `node tools/check-boundaries.mjs`. E2e thêm `PLAYWRIGHT_BROWSERS_PATH` theo luật chung. `$H`, `$W`, `$O` như mục 4.3.

| Thẻ | AC phủ | Kiểm |
|---|---|---|
| B1 | AC-103T-1-1 | `npx vitest run src/content/engineArmor.test.ts src/sim/engines/chainBoss.test.ts src/sim/engines/armor.test.ts src/sim/engines/armorParity.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| E1 | AC-103E-1-2, AC-103E-1-3, AC-103E-1-4, AC-103E-1-5, AC-103E-1-6, FC-103E-1-7 | `npx vitest run src/content/elements.test.ts src/sim/elementPaths.test.ts src/sim/elementsSim.test.ts src/sim/elementDamageK619.test.ts src/sim/classKitAssassin.test.ts src/sim/introNewClass.test.ts src/sim/alchemistReview.test.ts src/party/element.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` và `git diff --stat 1a85aab1 -- src/sim/golden` trống |
| M1 | AC-103E-4-1, AC-103E-4-2, AC-103T-1-2, AC-103T-1-3, AC-103T-1-4, AC-103T-1-5, AC-103T-1-7 | `K_CELLS=forest:10:1,forest:10:3 K_ARMS=base,elem K_CLS=mage K_SEEDS=1 sh $H/run.sh $W $O && python3 -I $H/sum.py $O` in đủ cột Đạt / Không; nhánh `base` giống từng giây với bản trước E1 |
| E2 | AC-103E-1-1, AC-103E-3-1, AC-103E-3-2, AC-103E-3-3, AC-103E-3-4 | `npx vitest run src/party/elementsParty.test.ts src/game/scenes/elementsOn.test.ts src/net/helloX.test.ts src/party/rehost.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| E3 | AC-103E-2-1, AC-103E-2-4 | `npx vitest run src/game/view/elementMarks.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| E4 | AC-103E-2-2, AC-103E-2-3, AC-103E-2-4 | `npx vitest run src/game/view/elementHit.test.ts src/game/view/CombatFeel.test.ts src/game/audio/audioStories.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| E5 | AC-103E-2-5, AC-103E-2-6 | `npx vitest run src/app/elementVoice.test.ts src/app/speechFiles.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` và `node tools/tts-gen.mjs --dry` in «cần tạo: 0» |
| E6 | AC-103E-2-1, AC-103E-2-2, AC-103E-2-3, AC-103E-2-4, AC-103E-2-5, AC-103E-2-6, AC-103E-3-1, AC-103E-3-3, AC-103E-3-4 | `PW_PORT=<cổng> npx playwright test tests/e2e/elements_103.spec.ts tests/e2e/stealth_hud_096.spec.ts --workers=1` |
| Đ1 | AC-103E-4-1, AC-103E-4-2 | `python3 -I $H/sum.py $O` in «Đạt» cho cả hai AC |
| E7 | AC-103E-1-1, AC-103E-4-1, AC-103E-4-2 | `npx vitest run src/content/elements.test.ts src/game/scenes/elementsOn.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| B2 | AC-103T-1-2 | lệnh trùm ở mục 4.3, rồi `npx vitest run src/content/engines.test.ts src/sim/engines/lanesT4.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| Đ2 | AC-103T-1-2, AC-103T-1-3, AC-103T-1-4, AC-103T-1-5, AC-103T-1-7 | `python3 -I $H/sum.py $O` in «Đạt» cho AC 1-2 tới 1-5; bảng sáu nghề của 1-7 |
| B3 | AC-103T-1-6, AC-103T-1-8 | `npx vitest run src/content/talentsAscendancy.test.ts src/domain/character/talents.test.ts src/domain/character/talentT4.test.ts src/party/armorCoop.test.ts src/services/local/talents.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| P1 | AC-103R-1-1, AC-103R-1-2, AC-103R-1-3, AC-103R-1-4, AC-103R-1-5, AC-103R-1-7 | `npx vitest run src/sim/reactions.test.ts src/sim/elementPaths.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| P2 | AC-103R-1-1, AC-103R-1-5, AC-103R-1-6 | `npx vitest run src/sim/reactions.test.ts src/sim/reactionsTeam.test.ts src/sim/alchemistReview.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| P3 | AC-103R-3-1, AC-103R-3-2, AC-103R-3-3 | `npx vitest run src/party/reactParty.test.ts src/party/elementsParty.test.ts src/party/eng.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| P4 | AC-103R-2-1, AC-103R-2-2, AC-103R-2-3 | `npx vitest run src/game/view/reactFx.test.ts src/game/view/elementHit.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| P5 | US mục 2, không có AC | `npx vitest run src/app/elementVoice.test.ts src/app/speechFiles.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` và `node tools/tts-gen.mjs --dry` in «cần tạo: 0» |
| P6 | AC-103R-2-1, AC-103R-2-2, AC-103R-2-3, AC-103R-2-4, AC-103R-3-1, AC-103R-3-3 | `PW_PORT=<cổng> npx playwright test tests/e2e/reactions_103.spec.ts --workers=1` và `BENCH=1 npx vitest run src/sim/reactionsBench.test.ts --pool=forks --maxWorkers=1` (máy rảnh) |
| Đ3 | ngưỡng US mục 5 | `python3 -I $H/sum.py $O` in «Đạt» cho năm ngưỡng US mục 5 |
| P7 | ngưỡng US mục 5 | `npx vitest run src/sim/reactions.test.ts src/sim/reactionsTeam.test.ts src/party/reactParty.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |

Script soát: 41 / 41 AC có thẻ nhận (19 + 8 + 14), không mã nào thừa.

### 5.3 Thứ tự
| Đợt | Thẻ chạy cùng lúc |
|---|---|
| 1 | B1 (N2, N3 của Hank đã đẩy lên `fix/102-coop-drop` @ `e3b2af3e`) |
| 2 | E1 |
| 3 | M1, E2, E3 |
| 4 | Đ1, E4, B2, P1 |
| 5 | E5, P2, P3 |
| 6 | E6, P4; sau đó E7 |
| 7 | Đ2, P5, P6 |
| 8 | B3, Đ3, P7 |

Đường găng: B1 → E1 → E2 → P1 → P3 → P4 → P6 → P7 = 5,75 ngày, chưa kể giờ máy.

**Đụng tệp với N1..N15:**

| Tệp | Thẻ N | Thẻ này | Luật |
|---|---|---|---|
| `world.ts`, `netSnapshot.ts` | N2 | E1, E2, P1, P3 | Gộp `fix/102-coop-drop` trước E1 |
| `protocol.ts`, `MazeScene.ts` | N3, N8 | E2, P3, P4 | N3 trước E2. N8 và các thẻ này không sửa cùng lúc; ai gộp sau thì kéo mới |
| `lobby.tsx` | N1, N4 | E2, P3 | N1 trước E2 (cùng dòng 602). N4 sửa vùng khác; E2, P3 chỉ thêm mã vào danh sách cờ |
| `schemas.ts`, `content/index.ts` | N1 | E1 | Khác vùng (`peer` và `elements`), chạy song song được; N1 gộp trước |
| `tts-gen.mjs` | N12 | E5, P5 | N12 trước |

Trong nhóm: E5 và P3 cùng thêm vào `App.ts`, khác vùng. E7 chỉ sửa `combat.json` khi phải chỉnh số; lúc đó P1, P2 kéo mới. `HudScene.ts` còn bị `fix/103-small` sửa: gộp nhánh đó trước E4.

## 6. Rủi ro
| Rủi ro | Khả năng | Giảm bằng |
|---|---|---|
| **Lớn nhất: cân bằng không đạt ở lượt đầu**, nhất là đội 3 bé có phản ứng và Lối Sét Nảy T4. Mỗi vòng chỉnh tốn khoảng nửa ngày máy rảnh | Cao | Trần sát thương lan; số nằm trong dữ liệu; mỗi phần một công tắc |
| Máy không rảnh: số ván không đổi theo tải, nhưng giờ đo thì kéo dài và bench sai | Cao | Đ1 xếp vào giờ máy rảnh; bench chỉ chạy máy rảnh |
| Thêm một đường gây đòn mới mà quên hệ | Vừa | `elementPaths.test.ts` quét mọi chiêu, đúng cách đã tìm ra 27 chiêu |
| Nhiều dấu trên màn 667×375: vòng, hình hệ, độc, ngủ gật, «?» | Vừa | E3 xếp chỗ chung với các dấu đang có; Dom soát ảnh |
| Nhiều đòn cùng lúc làm tin phình ở 6 bé | Thấp | P6 đo ca 40 quái |

**Ước công:** 11 ngày, khoảng hợp lý 9–14. Độ tin: nhóm E 65 %, nhóm B 50 %, nhóm P 50 %. Phần vượt `PLAN` 2,5 ngày đến từ 27 chiêu rơi hệ, bộ đo, bản 3D và e2e. Chưa gồm QC, Dom và giờ đo.

## 7. Nếu hết 07/01 mà #17 chưa bắt đầu
| Còn lại | Đứng một mình được không |
|---|---|
| #15 | **Được.** Không đọc gì của #17. `he` trong ảnh chỉ dùng giá trị 1 |
| #35b | **Được.** Trùm không có hệ nên số trùm không phụ thuộc #15. Nếu #15 không đạt thì đo phần mê cung với hệ tắt |
| #17 | Không đứng một mình: cần #15. Đã gộp một phần thì vẫn an toàn nếu `HX_LIVE` tắt |

Cắt #17 bớt 4,75 ngày Dev, 6 hình và 105 phút đo. Phần tiết kiệm lớn nhất là một vòng cân bằng. «Bắt đầu» nên tính là P1 đã có người nhận: muốn vậy thì E1 và E2 phải xong trước 07/01. Cắt hay giữ là quyết định của chủ dự án.

## 8. Bài dò đã chạy
Một tệp vitest, một luồng, `nice 15`, 328 giây; không mở trình duyệt, không build.

| Câu hỏi | Kết quả |
|---|---|
| Chiêu nào gây đòn không mang hệ | 27 / 208 (mất hết 14, mất một phần 13) |
| Gắn dữ liệu hệ, cờ tắt: golden | 32 / 32 giống |
| Giờ CPU theo số bé | mục 4.2 |

Chưa kiểm: cân bằng thật khi bật hệ, cỡ tin khi đông phản ứng, máy bản cũ thật, giao diện.

## 9. Câu cần trả lời
| # | Câu | Mặc định nếu chưa trả lời | Ai | Thẻ |
|---|---|---|---|---|
| M1 | US ghi chiêu nhập môn không hệ, nhưng ba nghề mới đang có. Bỏ hay giữ? | Bỏ, theo US và ca của June; sáu nghề như nhau | Mia | E1 |
| M2 | Lối CHUỖI (Phép Kích Phép, Hạ Một Nổ Nhiều) tự tung chiêu thật của bé, có trừ mana và hồi chiêu. Chiêu đó có tính hệ và kích phản ứng không? | Có, vì là chiêu thật. Chỉ đòn cỗ máy của TÍCH và LAN là không | Mia | E1, P1 |
| M3 | Trần cho sát thương lan của R2, R3 (mục 3.4) | Mỗi quái nhận tối đa một lần mỗi 2 giây | Mia, Kane | P2 |
| M4 | Đòn kích hạ luôn con quái thì có nổ phản ứng không? | Không, như bài đo của Kane | Mia | P1 |
| M5 | Ô đo đỏ với 3 hạt giống | Chạy lại riêng ô đó với 12 hạt giống rồi mới kết luận | Mia | Đ1–Đ3 |
| M6 | PD-1089 ghi #17 làm sau #35b. Viết mã #17 ngay sau E2, chỉ đo sau B3, được không? | Được. Chờ hết #35b thì #17 khó bắt đầu trước 07/01 | Mia | P1 |
| M7 | Sét Phủ (Lối Sét Nảy T4) đã vượt mức chậm 16,7 %, nhưng US chỉ cho chỉnh Phép Vòng. Cho B2 chỉnh cả Sét Phủ? | Cho, cùng cách thử: lấy số nhỏ nhất đạt. Không cho thì tầng 4 giữ tắt | Mia, Kane | B2 |

## Lịch sử
- v1.00 · 2027-01-02 · (Tech Lead) Ben · bản đầu, thẻ K-260101-281: hiện trạng, thiết kế, bảng đo, 21 thẻ.
