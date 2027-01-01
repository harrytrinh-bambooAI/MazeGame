Phiên bản: v1.03 · 2027-01-01

# Chọn bé, chọn nghề, Bệ Đổi Nghề, dấu Tủ đồ, Phòng Thử Chiêu (1.0.0)
Thẻ K-251231-808 · (Designer) Dom (DES-1) · trạng thái: chờ Harry duyệt ảnh mẫu, dev chưa làm.

- **Mục tiêu:** bé chưa biết đọc tự chọn được mình là ai và chơi nghề gì, đổi nghề ở Làng mà yên tâm không mất gì.
- **Nguồn:** `Docs/product/US-100-DOI-NGHE.md` v1.01, PD-765..773, `GAMEPLAY-NEXT-PLAN.md` mục 4, `Docs/tech/EST-098-103.md`; giao diện và hình ở `origin/integrate/097-giap` (`aa8cc46e`); hình Người Gọi Thú ở `origin/art/098-splash` (`8c8e99de`), **hình tạm, Harry chưa duyệt**.
- **Xong khi:** Harry trả lời 2 câu ở mục 1; dev dựng khớp ảnh ở 667×375 và 932×430.
- **Ngoài phạm vi:** luật đổi nghề, số cân bằng, hình Bệ và bù nhìn (Heather, Q-Dom-3).

Ảnh trong `Docs/design/class-change-100/`: `tong_quan.webp` (8 màn chính), `man_667.webp` và `man_932.webp` (đủ 13 khung, mã khung ghi trên ảnh), `ghep_dau.webp` (36 cặp + 2 câu hỏi), `dong_tac.webp` (khung động sau khi ghép). Cách ghép: `ghep-dau.proto.mjs.txt`.

## 1. Cần Harry chọn
| Câu | Đề xuất (đang vẽ) | Cách khác |
|---|---|---|
| 1. Đổi nghề thì áo màu gì? | A. Màu của nghề: nhìn áo là biết nghề; mũ và tóc vẫn của bé | B. Màu của bé: Bơ luôn áo xanh lá, khó nhận ra nghề |
| 2. Đổi nghề thì đội mũ của ai? | A. Mũ của bé: nhận ra ngay Sữa, Bơ, Kem | B. Mũ của nghề: ba bé trông giống hệt nhau |

Câu 1 làm rõ chữ "bảng màu theo bé" ở AC-100-1-5 và 9-3: theo đề xuất A, bảng màu của bé chỉ áp cho đầu (mũ, tóc, da). Harry chọn B thì phải đổi màu cả thân; phần này chưa thử đủ khung.

Với 2A, bé tạo mới hoặc đã đổi mặt sẽ không còn mũ trùm Sát Thủ và mũ Dược Sĩ. Hai mũ đó chỉ còn ở nhân vật cũ chưa bấm "Đổi" (AC-100-2-4).

## 2. Ghép đầu bé lên thân nghề
**Kết quả: ghép được 24 trong 30 cặp mới, đủ mọi động tác, không phải vẽ thêm đầu nào.** 6 cặp còn lại là Người Gọi Thú: nghề này chưa vẽ đủ thân.

| Nghề | Khung mỗi thân | Cặp mới | Khung đã ghép thử | Hở cổ | Tràn khung | Phải vẽ thêm vì ghép đầu |
|---|---|---|---|---|---|---|
| Hộ vệ | 170 | 4 | 680 | 0 | 0 | 0 |
| Xạ thủ | 335 | 4 | 1 340 | 0 | 0 | 0 |
| Pháp sư | 194 | 4 | 776 | 0 | 0 | 0 |
| Sát Thủ | 242 | 6 | 1 452 | 0 | 0 | 0 |
| Dược Sĩ | 242 | 6 | 1 452 | 0 | 0 | 0 |
| **Cộng 5 nghề** | | **24** | **5 700** | **0** | **0** | **0** |
| Người Gọi Thú (tạm) | 18, chỉ hướng ngang, chỉ thân nữ | 6 | 54 (3 cặp nữ) | 0 | 0 | 0 do ghép đầu; còn thiếu cả thân |

- 6 cặp giữ nguyên hình đang có: Sữa Hộ vệ, Bơ Xạ thủ, Kem Pháp sư, mỗi bé nam và nữ (AC-100-2-2).
- **Người Gọi Thú còn phải vẽ:** mặt trước, lưng, thân nam và các động tác còn lại. Nếu theo bộ động tác của Dược Sĩ thì 242 khung mỗi thân, 484 khung cho nam và nữ, đã có 18. Đây là việc vẽ nghề mới. Vẽ xong thì đầu bé ghép được theo cùng cách, vì nghề này dùng chung khung xương với Hộ vệ.
- **Vì sao ghép được:** năm nghề đều có đầu là một bộ phận riêng, gắn vào cùng một điểm ở cổ. Máy chỉ thay bộ phận đó và nhân đúng tỉ lệ.
- **Cách đo:** ghép từng khung, đếm số điểm ảnh đầu chồng lên thân (ít nhất 74, ngưỡng hở là 60) và số điểm ảnh đầu ra ngoài ô 128×128. Tôi xem bằng mắt 36 cặp đứng yên ở 3 hướng và 35 khung động; phần còn lại chỉ đo bằng máy.
- **Chưa làm:** tóc của ba bé nữ trong bản thử đứng một góc. Bản thật phải nối góc tóc vào tư thế khung trước như ba nghề cũ đang làm. Đây là việc mã, không phải vẽ.

### Điều Ben cần chốt: đưa vào game bằng cách nào
Dán đầu thành một lớp đè lên trên lúc chạy thì **sai hình**: ở 1 817 trong 2 366 khung thân (77 %) vai, tay hoặc vũ khí phải che hơn 5 % đầu.

| Cách | Được | Mất |
|---|---|---|
| A. Dựng sẵn 24 cặp thành tờ ảnh (tôi nghiêng về cách này) | Hình đúng, không đổi cách vẽ nhân vật | Thêm khoảng 90 MB ảnh @2x trên máy chủ (ước tính: 5 700 khung × 15,8 KB trung bình hiện nay). Mỗi bé vẫn chỉ tải cặp của mình, 2,8 đến 4,6 MB |
| B. Tách thân thành lớp sau và lớp trước đầu | Nhẹ hơn nhiều | Phải đổi cách vẽ nhân vật và lưu vị trí cổ từng khung; dung lượng chưa đo |

### Cặp thật đầu tiên: Sữa nữ làm Pháp sư (K-260101-34, nhánh `art/100-hero-pair`, chờ Jarvis xem)
Ảnh: `cap_thu_sua_phap_su.webp` (mọi hướng và động tác, cạnh Kem gốc và Sữa gốc).

- **Vì sao chọn:** đuôi tóc to nhất trong ba bé, mũ có vây nhọn; Pháp sư có áo choàng, gậy dài, quyền trượng cầm hai tay, và là nghề cũ duy nhất có tỉ lệ thân khác (0,56 so với 0,6) nên lộ lỗi cỡ đầu.
- **Kết quả đo** (`node tools/check-hero-pairs.mjs`): 194/194 khung, 32 clip × hướng khớp thân gốc; cổ lệch 0 px; 0 điểm lọt nền ở cổ; 0 điểm tràn khung. Gậy che đầu nhiều nhất 63 %, thân gốc 59 %; không khung nào che hơn gốc quá 6 điểm.
- **Tóc** trễ một khung theo cổ của khung trước; chạy ngang thì bay ra sau.
- **Đổi câu trả lời của Harry:** sửa `art/hero_pairs.json` (`cloth`: `class` = 1A, `kid` = 1B; `hat`: `kid` = 2A, `class` = 2B) rồi dựng lại. 2B giữ nguyên đầu của nghề như ảnh đã gửi Harry, nên ba bé giống hệt nhau.
- **Thêm một cặp:** tạo `art/spec/<thân>_<bé>.json` (`body`, `kid`, gói `hero_pairs`), thêm tên vào `hero_stills.json`, chạy `node art/src/portraits.mjs` rồi `npm run assets -- --only <cặp>,hero_stills,icons_portraits`. Khung ghép trong bộ nhớ, không có SVG trên đĩa.
- **Tên:** hình `mage_f_sua`, đứng yên `hero_stills/mage_f_sua`, chân dung `icons_portraits/mage_female_sua`.

| Dung lượng (PNG + JSON) | @1x | @2x | Cộng |
|---|---|---|---|
| Một cặp này | 1,5 MB | 4,0 MB | 5,5 MB |
| 24 cặp, 5 nghề (ước theo tỉ lệ cặp này) | 38 MB | 99 MB | 137 MB |
| 30 cặp, thêm Người Gọi Thú | 53 MB | 140 MB | **193 MB** |

Mốc của TECH-100 là 150 MB: 24 cặp vừa, 30 cặp vượt. Phương án (chưa đổi gì): lưu tờ cặp bằng WebP 90, đo trên cặp này còn 2,2 MB ảnh, 30 cặp khoảng 80 MB; hoặc cách C của TECH-100. Ben chốt.

**Chỗ còn xấu:** nhìn từ lưng, nơ và đuôi tóc của Sữa nữ dễ nhìn thành mỏ chim. Nét này có sẵn ở Sữa gốc, không do ghép. Cách sửa: mục dưới.

### Thử đủ 30 cặp ở khung đại diện (K-260101-49, nhánh `art/100-hero-pair-all`, chưa xuất tờ ảnh)
Ảnh: `thu_30_cap.webp` (mỗi cặp một hàng), `lung_sua_nu.webp` (trước / sau), `so_nen.webp` (phóng 4 lần).

**30/30 cặp đạt sau khi sửa 2 chỗ bằng tham số; không hình nào phải vẽ lại.** Đo đứng, chạy, đánh, chiêu, trúng đòn của mọi vũ khí × 3 hướng, mỗi động tác một khung: 1 110 khung. Chưa đo mọi khung, trừ cặp Sữa nữ + Pháp sư đã đo ở K-260101-34.

| Chỗ xấu | Cặp | Đã sửa trong bộ ghép |
|---|---|---|
| Cầm búa, trúng đòn, nhìn ngang: đầu búa che kín mặt bé | 6 cặp Gọi Thú | Ngả búa thêm 50° quanh tay cầm, chỉ ở hình cặp (`TILT`). Thân gốc giữ nguyên |
| Nhìn từ lưng: giáp vai che mất bím tóc | Bơ nữ làm Hộ vệ, Sát Thủ, Dược Sĩ, Gọi Thú | Kéo bím vào giữa lưng |

**Cần duyệt: lưng Sữa nữ giống mỏ chim.** Đề xuất: đuôi tóc buộc cao, rủ thẳng, kẹp thép thay nơ hồng. Chỉ đổi khung nhìn từ lưng của 5 cặp Sữa nữ; Sữa gốc không đổi, nên Sữa nữ làm Hộ vệ vẫn giữ nơ. Mã đã có, đang tắt: đổi `suaBack` từ `kid` sang `tail` trong `art/hero_pairs.json` rồi dựng lại cả `mage_f_sua`. Bảng dưới và ảnh 30 cặp đo với kiểu mới.

| Cặp | Khung đo | Lệch cổ (px) | Hở cổ | Đầu / tóc tràn khung | Che đầu nhiều nhất (thân gốc) | Hơn gốc nhiều nhất | Kết quả |
|---|---|---|---|---|---|---|---|
| Bơ nam · Hộ vệ | 24 | 0 | 0 | 0 / 0 | 31 % (30 %) | +5 điểm | đạt |
| Kem nam · Hộ vệ | 24 | 0 | 0 | 0 / 0 | 31 % (30 %) | +4 điểm | đạt |
| Bơ nữ · Hộ vệ | 24 | 0 | 0 | 0 / 0 | 30 % (30 %) | +6 điểm | đạt |
| Kem nữ · Hộ vệ | 24 | 0 | 0 | 0 / 0 | 32 % (30 %) | +3 điểm | đạt |
| Sữa nam · Xạ thủ | 51 | 0 | 0 | 0 / 0 | 57 % (54 %) | +4 điểm | đạt |
| Kem nam · Xạ thủ | 51 | 0 | 0 | 0 / 0 | 56 % (54 %) | +2 điểm | đạt |
| Sữa nữ · Xạ thủ | 51 | 0 | 0 | 0 / 0 | 58 % (54 %) | +6 điểm | đạt |
| Kem nữ · Xạ thủ | 51 | 0 | 0 | 0 / 0 | 57 % (54 %) | +3 điểm | đạt |
| Sữa nam · Pháp sư | 27 | 0 | 0 | 0 / 0 | 37 % (37 %) | +0 điểm | đạt |
| Bơ nam · Pháp sư | 27 | 0 | 0 | 0 / 0 | 38 % (37 %) | +1 điểm | đạt |
| Sữa nữ · Pháp sư | 27 | 0 | 0 | 0 / 0 | 38 % (38 %) | +0 điểm | đạt |
| Bơ nữ · Pháp sư | 27 | 0 | 0 | 0 / 0 | 38 % (38 %) | +1 điểm | đạt |
| Sữa nam · Sát Thủ | 36 | 0 | 0 | 0 / 0 | 62 % (60 %) | +8 điểm | đạt |
| Bơ nam · Sát Thủ | 36 | 0 | 0 | 0 / 0 | 59 % (60 %) | +3 điểm | đạt |
| Kem nam · Sát Thủ | 36 | 0 | 0 | 0 / 0 | 58 % (60 %) | +3 điểm | đạt |
| Sữa nữ · Sát Thủ | 36 | 0 | 0 | 0 / 0 | 62 % (60 %) | +9 điểm | đạt |
| Bơ nữ · Sát Thủ | 36 | 0 | 0 | 0 / 0 | 59 % (60 %) | +2 điểm | đạt |
| Kem nữ · Sát Thủ | 36 | 0 | 0 | 0 / 0 | 58 % (60 %) | +4 điểm | đạt |
| Sữa nam · Dược Sĩ | 36 | 0 | 0 | 0 / 0 | 50 % (45 %) | +8 điểm | đạt |
| Bơ nam · Dược Sĩ | 36 | 0 | 0 | 0 / 0 | 44 % (45 %) | +4 điểm | đạt |
| Kem nam · Dược Sĩ | 36 | 0 | 0 | 0 / 0 | 44 % (45 %) | +3 điểm | đạt |
| Sữa nữ · Dược Sĩ | 36 | 0 | 0 | 0 / 0 | 50 % (45 %) | +8 điểm | đạt |
| Bơ nữ · Dược Sĩ | 36 | 0 | 0 | 0 / 0 | 44 % (45 %) | +4 điểm | đạt |
| Kem nữ · Dược Sĩ | 36 | 0 | 0 | 0 / 0 | 46 % (45 %) | +5 điểm | đạt |
| Sữa nam · Gọi Thú | 45 | 0 | 0 | 0 / 0 | 47 % (38 %) | +9 điểm | đạt |
| Bơ nam · Gọi Thú | 45 | 0 | 0 | 0 / 0 | 42 % (38 %) | +10 điểm | đạt |
| Kem nam · Gọi Thú | 45 | 0 | 0 | 0 / 0 | 42 % (38 %) | +10 điểm | đạt |
| Sữa nữ · Gọi Thú | 45 | 0 | 0 | 0 / 0 | 48 % (38 %) | +10 điểm | đạt |
| Bơ nữ · Gọi Thú | 45 | 0 | 0 | 0 / 0 | 42 % (38 %) | +9 điểm | đạt |
| Kem nữ · Gọi Thú | 45 | 0 | 0 | 0 / 0 | 44 % (38 %) | +10 điểm | đạt |

- **Cách đo:** `node tools/check-hero-pairs.mjs --all --rep --tail`. Bỏ `--rep` là đo mọi khung (khoảng 3 phút một cặp).
- **Ngưỡng che đầu:** hơn thân gốc tối đa 6 điểm; nhìn từ lưng 12 điểm vì không có mặt. Riêng Gọi Thú vung búa nhìn ngang được 13 điểm: vệt vung cắt ngang đầu một nhịp, đã xem bằng mắt, vẫn thấy mặt. Chỉ tính phần đầu từ cằm trở lên, vì vai che lọn tóc rủ là bình thường.
- **Thân gốc:** dựng lại 6 thân Hộ vệ, Xạ thủ, Pháp sư (nam, nữ) và `mage_f_sua`, giống từng byte bản đang có.

#### So cách nén (cho DQ-34-1, Ben chốt)
Đo trên 4 tờ của `mage_f_sua`. Giải nén: hai tờ @2x, Chromium trên máy này, giữa của 30 lần, máy đang tải cao.

| Cách nén | Ảnh một cặp (@1x + @2x) | 30 cặp, ước tính cả JSON | Giải nén | Mắt thấy khác không |
|---|---|---|---|---|
| PNG hiện nay | 5,4 MB | 193 MB | 37 ms | mốc |
| WebP 90 | 2,3 MB | 83 MB | 133 ms | Phóng 4 lần thấy nhẹ: vạch sáng trên mũ và viền màu đậm bị nhoè màu |
| WebP 95 | 2,7 MB | 98 MB | 149 ms | Gần như WebP 90 |
| WebP không mất nét | 3,3 MB | 118 MB | 70 ms | Không, giống từng điểm ảnh |

- Chỗ trong suốt: cả ba cách giữ đúng độ trong suốt, không viền lạ trên nền tối và nền cỏ.
- WebP 90 và 95 lệch màu quá 24/255 ở khoảng 9 % điểm ảnh bên trong hình, vì kiểu nén này giảm nửa độ phân giải màu. Tăng chất lượng không chữa được.
- Nghiêng về WebP không mất nét: vẫn dưới mốc 150 MB, hình không đổi, giải nén nhanh gấp đôi WebP 90. Chưa đo trên điện thoại.

Chân dung và hình lớn ở màn chọn: 36 cặp, sinh bằng máy từ khung đứng yên, không vẽ tay.

## 3. Các khung
Số đo là CSS px. Cột 932 đo khi chừa 59 px hai bên và 21 px dưới; khung panel tối đa 860 px, ở giữa.

### A1, A2 · Tạo mới hai bước
| Phần | 667×375 | 932×430 |
|---|---|---|
| Hình bé bên trái | 195×311 | 239×345 |
| A1: thẻ bé (3) | 143×138 | 177×170 |
| A1: nam / nữ · tên · 🎲 | cao 44 · 46 · 46×46 | như bên trái |
| A2: thẻ nghề (6, lưới 3×2) | 144×122 | 178×139 |
| Nút chính | 444×56 | 547×56 |
| Quay lại, 🆔 | 46×46 | 46×46 |

- Hình lớn đổi ngay theo bé, giới, nghề. Thẻ nghề ở A2 vẽ **chính bé đó** mặc đồ nghề, nên bé không cần đọc tên nghề.
- Icon nghề là vũ khí khởi đầu, không dùng hình đầu, vì đầu bây giờ chỉ người. Dùng khung có sẵn: `atk_sword`, `atk_bow`, `atk_wand`, `atk_twin_dagger`, `atk_potion_flask`. Người Gọi Thú dùng hình còi (tạm, chưa có trong atlas).
- Bỏ dòng phụ "Ninja Bóng Đêm", "Thầy Thuốc Bong Bóng" trên thẻ. Màn đăng ký hiện nay với 5 nghề ở 667 đã đè thẻ và chữ.
- Tên trùng, tên trống: dòng báo như hiện nay nằm ngay dưới ô tên. Ảnh mẫu chưa vẽ dòng này; dev đo lại ở 667 khi có dòng báo.

| Trạng thái | Hiện gì |
|---|---|
| Mới mở | Sữa, nam, Hộ vệ đã chọn sẵn; tên "Sữa" |
| Tên không dùng được | Câu báo hiện nay dưới ô tên; nút "Chọn nghề" mờ |
| Đang tạo | Nút "Chơi" mờ, không bấm lại được |
| Lỗi | Câu báo lỗi hiện nay, ở A2 nằm trên nút "Chơi"; lựa chọn giữ nguyên |
| Quay lại từ A2 | Bé, giới, tên, nghề giữ nguyên |
| Nghề chưa mở (cờ tắt) | Không có thẻ. 5 nghề: ô cuối trống; 3 nghề: một hàng, thẻ cao gấp đôi |
| Cờ `HERO_PICK_LIVE` tắt | Màn đăng ký cũ, không đổi |

### V · Bệ ở Làng
- Chỗ cho Bệ: 128×112 px trong game (2 ô × 1,75 ô), nhãn icon + "Đổi nghề" khi đứng gần. Nút tay "Dùng" như các vật khác ở Làng.
- **Cho Heather:** bệ tròn thấp bằng thép xanh đêm, vành neon lam, có bóng dáng người đứng trong cột sáng; phải khác hẳn "Bệ Đồng Hành" (tím, có tinh thể). Khi khoá: tắt cột sáng, hiện 🔒. Giảm chuyển động: cột sáng đứng yên.

### B1 đến B5 · Bệ Đổi Nghề
Một màn duy nhất: bên trái là bé, giữa là 6 nghề, bên phải là "sẽ có gì" và hai nút.

| Phần | 667×375 | 932×430 |
|---|---|---|
| Khung | 651×363 | 798×397 |
| Hình bé | 214×187 | 272×221 |
| Nút bé (3) · nam / nữ | 62×52 · cao 44 | 52×52 · cao 44 |
| Thẻ nghề (6) | 84×145 | 101×162 |
| Icon chiêu (chỉ xem) · ô đồ (chỉ xem) | 40 · 21 | 40 · 27 |
| Thử · Đổi | 140×44 · 140×56 | 178×44 · 178×56 |

- **✔ là đang chơi, viền sáng dày là đang xem.** Chạm thẻ chỉ đổi hình xem trước, không ghi gì.
- Dấu "không mất gì": balo, sức mạnh, vàng, ✔ xanh, kèm chữ. Luôn thấy khi nút Đổi đang mở.
- "Đổi" chạm một lần là đổi, không hỏi lại. Đổi xong đóng màn, bé đứng cạnh Bệ với hình mới.

| Trạng thái | Khung | Hiện gì |
|---|---|---|
| Đang xem nghề và bé của mình | B1 | Chỗ nút Đổi là "✔ Đang chơi", không bấm được |
| Xem nghề từng chơi | B4 (phần giữa và phải) | 3 chiêu và bộ đồ đã nhớ |
| Xem nghề chưa từng chơi | B2 | Vũ khí khởi đầu viền vàng; món dùng chung vẫn sáng; ô trống mờ viền đứt |
| Chỉ đổi bé hoặc giới | như B2 | Nút Đổi mở, thẻ nghề vẫn ở nghề đang chơi |
| Đang ghi | như B2 | Nút Đổi mờ, bấm lần hai không tính |
| Đang dở mê cung | B3 | 🔒 Đổi · ▶ Đi tiếp · "Đi xong mê cung rồi đổi nhé"; Thử vẫn dùng được |
| Phòng đã bắt đầu, kể cả đang chờ ⏳ | B4 | 🔒 Đổi · "Chơi xong với bạn rồi đổi nhé" |
| Đang đổi đồ dở với bạn | như B4 | 🔒 Đổi · "Đổi đồ xong rồi đổi nhé" |
| Ở sảnh, phòng chưa bắt đầu | như B2 | Đổi bình thường |
| Lỗi khi ghi | như B2 | Câu lỗi hiện nay ở chỗ dấu "không mất gì"; nghề cũ giữ nguyên |
| Nhân vật cũ nghề mới, lần đầu | B5 | Hình hiện tại ▶ hình sau khi đổi; bé chọn sẵn theo tên, tên khác thì Sữa. ✖ thì không đổi gì. Bấm Đổi rồi thì các lần sau dùng B1 |

### C1, C2 · Dấu "thuộc bộ nghề khác" trong balo (trả lời Q-Dom-2)
- Tủ đồ không có màn riêng: tự nhớ khi đổi nghề, bé thấy ở Bệ và trong balo.
- Dấu: icon nghề 17 px trong ô vuông tối 22×22, viền màu nghề, **góc dưới phải** của món. Góc này hiện dành cho 🔒 "chưa đủ cấp"; món đã ở trong bộ thì bé đã từng mặc nên hai dấu không trùng nhau. Ba góc kia giữ nguyên: dấu bộ, mũi tên so sánh, số cấp.
- Món nằm trong bộ của nhiều nghề: hiện icon nghề đầu tiên theo thứ tự thẻ nghề, thêm "+". Chạm vào thì thấy đủ hình.
- Chạm món (C2): hình bé mặc nghề đó và câu "Đồ của bộ Hộ vệ, không bán được". Nút Bán hiện 🔒. Nút Mặc và các nút khác giữ luật hiện nay, không vẽ lại ở đây.
- Ở 667 và 932 có tai thỏ, chi tiết thay chỗ lưới như hiện nay; từ 860 px trở lên có cột riêng.
- "Bán nhanh" và bảng đổi đồ: món có dấu bị mờ, không chọn được, vẫn thấy dấu.
- Phần còn lại của balo trong ảnh chỉ là hình minh hoạ; giữ y như bản đang chạy.

### D1, D2 · Phòng Thử Chiêu
| Phần | 667×375 | 932×430 |
|---|---|---|
| "Chọn chiêu" · "Về Làng" | 166×52 · 110×52 | như bên trái |
| D2: thẻ nghề (6) | 86×94 | 112×106 |
| D2: Lối (2) | 221×52 | 268×52 |
| D2: chiêu | 56×56 | 64×64 |
| D2: 3 ô chiêu | 46×46 | 46×46 |

- "Về Làng" luôn thấy ở góc phải trên. Vào từ màn Gợi ý Lối thì nút này là "Quay lại" và về đúng màn đó (AC-100-6-6).
- D2 mở khi bấm "Chọn chiêu". Chạm ô 1, 2, 3 rồi chạm chiêu, giống Kho chiêu hiện nay. Mọi chiêu đều sáng, không 🔒. Trong ảnh là Pháp sư vì có nhiều chiêu nhất (15); nghề khác 10 chiêu, hai hàng.
- Không đếm giờ, không nút bình, không chỗ chọn vũ khí (PD-768, PD-769).
- Ba khung bù nhìn 60×62 px, cách nhau 70 px để thử chiêu vùng. **Cho Heather:** bù nhìn tập bằng thép và lốp cao su, vòng bia trước ngực, chân đế nặng; trúng đòn thì rung, giảm chuyển động thì chỉ chớp sáng.

| Trạng thái | Hiện gì |
|---|---|
| Vừa vào từ Bệ | Nghề đang xem ở Bệ, 3 chiêu và Lối của nghề đó |
| Đổi nghề trong phòng | Hình, vũ khí mượn và chiêu đổi theo; bản lưu không đổi |
| Đang dở mê cung | Vào và ra bình thường |
| Nghề chưa có Lối | Không hiện hàng Lối |

### L1 · Icon nghề ở sảnh
Chỉ thêm hình bé theo nghề và icon nghề (30 px) kèm tên nghề dưới tên bé. Hai bé cùng bé, cùng nghề vẫn vào được. Khung sảnh giữ như bản đang chạy; ảnh L1 không phải bố cục sảnh mới.

### Hình Bệ và bù nhìn (Heather, K-251231-813)
Nhánh `art/100-class-change`, chưa nối mã. Ảnh: `class-change-100/be_bu_nhin.webp` (đặt thử trong Làng 667×375, cạnh Hộ vệ và vật cũ), `props_class_3x.webp` (đủ 13 khung ở @3x).

| Clip | Khung | Dùng khi | Cỡ hình (px trong game) |
|---|---|---|---|
| `props_class.class_pad.side` | `class_pad_side/00..05` · 8 khung/giây · lặp | Bệ mở: cột sáng, bóng người mặc giáp, vòng quét đi lên | 122×101, thêm phần mờ của cột sáng tới 112 |
| `props_class.class_pad_locked.side` | `class_pad_locked_side/00` | Bệ khoá: tắt cột sáng, có ổ khoá (không vẽ thêm 🔒) | 122×88 |
| `props_class.train_dummy.side` | `train_dummy_side/00` | Bù nhìn đứng yên | 60×63 |
| `props_class.train_dummy_hit.side` | `train_dummy_hit_side/00..03` · 16 khung/giây · một lần (0,25 s) | Trúng đòn: thân rung, đế đứng yên. Xong thì về `train_dummy` | 60×67 |
| `props_class.train_dummy_flash.side` | `train_dummy_flash_side/00` | Trúng đòn khi giảm chuyển động: giữ 120 ms rồi về `train_dummy` | 60×63 |

- **Nguồn:** `art/src/props_class.mjs` → `art/sprites/props_class/<clip>_side/NN.svg`, `art/spec/props_class.json`. Dựng lại: `node art/src/props_class.mjs && npm run assets`.
- **Bản dựng:** `public/assets/atlases/props_class.png` và `props_class@2x.png` (kèm `.json`), gói `core`, đã ghi vào `manifest.json`. Bộ dựng của game chỉ có @1x và @2x, game không nạp @3x; tệp gốc là SVG nên phóng @3x vẫn nét.
- **Đặt hình:** sprite 128×128, neo chân (64, 112) như nhân vật. Vẽ ở `(p.x, p.y + 16)`, tỉ lệ `1 / RES`, độ sâu `DEPTH.actors + p.y`, giống NPC ở Làng. Nhãn "Đổi nghề" đặt ở `p.y - 90` để không đè cột sáng.
- **Giảm chuyển động:** Bệ đứng ở khung `class_pad_side/00`.
- **Trúng đòn liên tiếp:** phát lại từ khung 00 nhiều nhất 3 lần mỗi giây, để chiêu đánh nhanh không thành nhấp nháy. Số sát thương vẫn hiện đủ.
- **Tên:** không dùng tên `dummy`, vì `props_echo.dummy` đã là hình nhân của phòng trùm.
- **Lối vào Phòng Thử:** không có hình riêng ở Làng. AC-100-3-1 và 6-1 cho vào từ nút "Thử" ở Bệ.

## 4. Luật chung cho bé chưa biết đọc
- Mỗi câu tối đa 8 từ; câu dài nhất là đúng 8 từ.
- Vùng dẫn bằng bàn phím và tay cầm: trái sang phải, trên xuống dưới; viền chọn dùng khung sáng sẵn có của `useKeyboardNav`. Esc / ○ là đóng hoặc quay lại một bước.
- Đọc máy: thẻ bé và thẻ nghề là `radio` có `aria-label` bằng tên; nút Đổi khoá là `aria-disabled` kèm lý do.
- Giảm chuyển động: đổi hình ngay, không mờ dần, không cột sáng chạy.
- Màu lấy từ token có sẵn trong `styles.css` và `color` của `classes.json`. Người Gọi Thú tạm `#E8A43A`.

## 5. AC ↔ khung
| AC | Khung | Ghi chú |
|---|---|---|
| AC-100-1-1, AC-100-1-2, AC-100-1-3, AC-100-1-4 | A1, A2 | thử đủ 36 cặp ở `ghep_dau` |
| AC-100-1-5 | A2, V, `ghep_dau` | Bơ nữ + Pháp sư đúng ví dụ; "bảng màu" chờ câu 1 |
| AC-100-1-6 | không có giao diện | |
| AC-100-1-7 | không khung mới | màn cũ giữ nguyên |
| AC-100-2-1 | không có giao diện | |
| AC-100-2-2, AC-100-2-3 | `ghep_dau` (ô xanh), B2 | |
| AC-100-2-4 | B5 | |
| AC-100-3-1 | V, B1 | |
| AC-100-3-2 | B2 | |
| AC-100-3-3 | B2 → V | HUD và hình ở Làng đổi theo |
| AC-100-3-4 | B2 | không có số lần, không đồng hồ, không giá |
| AC-100-3-5 | không có giao diện | |
| AC-100-3-6 | B1, B2 (hàng bé, nam / nữ) | |
| AC-100-4-1, AC-100-4-2, AC-100-4-3, AC-100-4-4, AC-100-4-5, AC-100-4-6, AC-100-4-7 | không khung mới | bảng chiêu, cây, nhiệm vụ giữ giao diện hiện nay; 3 chiêu xem trước ở B |
| AC-100-5-1, AC-100-5-2, AC-100-5-3, AC-100-5-7 | B4 (ô đồ), C1 | ô thiếu món để trống |
| AC-100-5-4 | B2 (vũ khí viền vàng) | |
| AC-100-5-5, AC-100-5-6 | C1, C2 | |
| AC-100-5-8 | C1 | nút "Mặc đồ tốt nhất" giữ nguyên |
| AC-100-6-1, AC-100-6-5 | D1 | |
| AC-100-6-2, AC-100-6-3 | D2 | |
| AC-100-6-4, AC-100-6-7 | D1 | không nút bình; không chọn vũ khí |
| AC-100-6-6 | D1 | nút ra đổi thành "Quay lại" |
| AC-100-7-1 | không khung | không thêm nút đổi nghề ở menu nào |
| AC-100-7-2 | B4 | |
| AC-100-7-3 | L1, B2 | |
| AC-100-7-4 | B3 | |
| AC-100-7-5 | B4 với câu "Đổi đồ xong rồi đổi nhé" | |
| AC-100-8-1, AC-100-8-2 | L1 | |
| AC-100-8-3, AC-100-8-4, AC-100-8-5, AC-100-8-6, AC-100-8-7, AC-100-8-8, AC-100-8-9 | không khung mới | dùng thông báo hiện nay |
| AC-100-9-1, AC-100-9-2 | A2, B1, D2 | |
| AC-100-9-3 | `ghep_dau`, `dong_tac` | Người Gọi Thú còn thiếu thân |
| AC-100-9-4 | L1, V | |
| AC-100-10-1, AC-100-10-2 | mọi khung | mục 6 |
| AC-100-10-3 | mọi khung | |
| AC-100-10-4, AC-100-10-5 | mục 4 | ảnh tĩnh không kiểm được, tester kiểm trên bản chạy |

## 6. Kết quả đo
13 khung × 3 cỡ (667×375; 932×430; 932×430 chừa 59 hai bên và 21 dưới) = 39 khung, 571 nút: **0 nút dưới 44 px, 0 chỗ đè, 0 chỗ tràn, 0 cuộn, 0 thứ nằm trong vùng an toàn.** Đo trên ảnh mẫu, chưa phải bản chạy thật. Các dòng trạng thái ghi "như B2 / B4" không có ảnh riêng.

## 7. Câu còn mở
| Mã | Câu | Mặc định | Ai chốt |
|---|---|---|---|
| DQ-808-1, 2 | Hai câu ở mục 1 | A, A | Harry |
| DQ-808-3 | Dựng sẵn hay tách lớp (mục 2) | dựng sẵn | Ben |
| DQ-34-1 | 30 cặp vượt mốc 150 MB (mục 2) | WebP không mất nét cho gói `hero_pairs`, ước 118 MB (trước v1.03: WebP 90) | Ben |
| DQ-49-1 | Lưng Sữa nữ ở hình cặp: đuôi tóc buộc cao hay giữ nơ | giữ nơ tới khi duyệt; đề xuất đuôi tóc buộc cao | Jarvis |
| DQ-808-4 | Bệ và bù nhìn (Q-Dom-3) | **xong**: mục 3, "Hình Bệ và bù nhìn" | Heather |

**Đề xuất, chưa làm:** không có.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2027-01-01 | K-260101-49: thử đủ 30 cặp, bảng số đo, 2 chỗ đã sửa, đề xuất lưng Sữa nữ (DQ-49-1), so cách nén và đổi mặc định DQ-34-1 | (Designer) Dom |
| v1.02 | 2027-01-01 | K-260101-34: cặp thật đầu tiên Sữa nữ + Pháp sư, số đo, dung lượng, cách đổi lựa chọn; mở DQ-34-1 | (Designer) Dom |
| v1.01 | 2027-01-01 | K-251231-813: thêm hình Bệ, bù nhìn, tên tệp và cách đặt (mục 3); đóng DQ-808-4 | (Designer) Heather |
| v1.00 | 2026-12-31 | K-251231-808: bản đầu, 13 khung, thử ghép đầu 36 cặp | (Designer) Dom |
