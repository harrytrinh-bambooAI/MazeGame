# Số liệu chiêu Người Gọi Thú (S99-03)
Phiên bản: v1.04 · 2027-01-01 · K-251231-971 (chiêu nhập môn `beast_rush`) · trước đó v1.03 · PD-835, PD-836 (K-251231-942) · trước đó v1.02 khớp mã và PD-822..827
Tác giả: (BA) Kane (BA-2) · thẻ K-251231-917, -925 · **mọi số là [TẠM]**, chưa đo bằng bot, chờ Ben soát và Helen / Tiara đo.
Nguồn: `US-099-GOI-THU.md` v1.03 (099-2..5, 7, 8; Q-Kane-1, 2, 3); `GAMEPLAY-NEXT-PLAN.md` 0B.1, 0B.2; `TRAN-PHAI-ASCENDANCY.md` mục 7; `PO-DECISIONS.md` PD-661, 729, 743, 746, 777, 783, 807; `BALANCE-NEW-CLASSES.md` v1.03 mục 2; số đang chạy `origin/rc/0.9.8` (`classKit.json`, `combat.json`); `K881-BALANCE2.md` (`origin/docs/tc-093`). v1.02 thêm: `TECH-099-GOI-THU.md` mục 5; soát K-251231-928 của Ben; mã `origin/rc/0.9.9` @ `0858eda1` (`beasts.ts`, `skills.ts`), khuôn dữ liệu `origin/feat/gt1-class-099` @ `a674539a`.

## 1. Chép vào content
Dev chép thẳng từ `goi-thu/goithu-content.json` (tên trường như `skills.json` / `classKit.json` hiện có):

| Khoá trong tệp | Chép vào | Số mục | Thẻ Dev |
|---|---|---|---|
| `classKit.skills` | `classKit.json` `skills` (dạng a · Còi) | 10 | GT-5 |
| `classKit.weaponSkills` | `classKit.json` `weaponSkills` (b · Trượng, c · Roi; có `weapon`, `counterpart`) | 20 | GT-5 |
| `skills.json` | `skills.json` (chiêu nhập môn, `art` mượn Gọi Sói mốc 10) | 1 | GT-5 |
| `classKit.classes` | đã có trong GT-1 (`a674539a`), số trùng | 1 | xong |
| `combat.json` | `ranged.whistle`, `ranged.beaststaff` (khuôn `ranged.flask`), `vinewhip` (đòn cận, như `cauldron`) | 3 | GT-3 |
| `talents.json:aux` | `skill` của nút `he1.f0`, `he1.f1` trong cây (mục 2.5) | 2 | GT-7 |

- Hành vi: `beast_rush` (thú chớp: nhập môn, Gọi Sói, Bầy Sói), `beast_call` (vật thú: chim, gấu, thú cây, rừng thú, hổ, cây lớn), `slow_zone` (Roi Dây), `bounce_shot` (Dây Trói Lan). Cả bốn đã có trong mã.
- Tham số `beast_call`: `summon` (`bird`, `bear`, `treant`, `grove`, `tiger`, `lifetree`), `form` (b = 1, c = 2; dòng a bỏ trống), `radius`, `durationMs`, `aheadTiles`, `intervalMs` (có = đánh / kéo theo nhịp; không = mỗi quái một lần khi vào vùng), `pull`, `stunMs` / `rootMs`, `healTeamPct`, `healEveryMs`.
- Đã bỏ khỏi JSON vì mã không đọc: `waves`, `maxSummon`, `spreadDeg`, `slowMul` (dòng `beast_call`). Số đợt trong bảng = `durationMs` chia `intervalMs` (nhịp đầu 200 ms).
- **Mã chưa có (chờ GT-3):** `beastEvery`, `beastMul` (đòn trúng thứ 3 của Còi), `rootMs` trong `meleeSwing` (TECH-099 5.2). `ranged.whistle`, `ranged.beaststaff`, `combat.vinewhip` cũng chưa có trong khuôn `schemas.ts`.
- Hồi máu: 1 % mỗi 500 ms (trước là 2 % mỗi 1000 ms), tổng mỗi giây giữ nguyên, cùng nhịp với Vùng Hồi của Dược Sĩ; một bé chỉ nhận mức lớn nhất.
- Quái vào vùng thú cây, Cây Sinh Mệnh **sau** lúc gọi vẫn trúng một lần (mỗi quái một lần).
- Đánh dấu của chim: mức cộng đến từ nút `loi2.1` (`markMul`); chưa mua nút thì chim chỉ soi. Chim dạng c vẫn trói khi vào vùng.
- Trói = `stunMs` (đòn roi, chim c: `rootMs`); boss không bị trói, không bị kéo (PD-743). Quái cầm khiên không bị kéo.
- `element` chỉ có ở dòng Sinh Vật; `thucvat` không có trong `combat.elements.cycle` (chiêu Xạ thủ Thực vật cũng để vắng).
- Trần 2 vật thú mỗi bé, 4 mỗi ván (AC-099-2-6); gấu của `he1.f0` cũng tính, Rừng Thú không tính.

## 2. Bảng 30 ô và chiêu nhập môn
Cột: sát thương = hệ số × ATK lên 1 quái cho cả lần tung (mọi đợt, mọi sói; lan thì mỗi quái một lần); tầm = `rangeTiles` hoặc `aheadTiles` (ô, 1 ô = 64; 0 = quanh bé); bán kính = `radius` (px); thời gian = vật thú / vùng sống bao lâu, thú chớp = thời gian bay tối đa (`rangeTiles` × 64 ÷ `projectileSpeed`); hồi máu = `healTeamPct` × (`durationMs` ÷ `healEveryMs`), bé đứng trong vùng, không quá máu tối đa.

| Mã | Chiêu | Sát thương | Lần trúng | Tầm | Bán kính | Thú sống | Mana | Hồi (ms) | Hiệu ứng | Hồi máu |
|---|---|---|---|---|---|---|---|---|---|---|
| `wolf_call_intro` | Gọi Sói · Nhập môn | 1.7 | 1 | 6 | 10 | bay ≤ 600 + tan ≤ 300 ms | 12 | 4500 | không | 0 |
| `kit_beastmaster_sinhvat_10` | Gọi Sói | 2.0 | 1 | 7 | 10 | bay ≤ 700 + tan ≤ 300 ms | 16 | 5000 | không | 0 |
| `kit_beastmaster_sinhvat_10_beaststaff` | Gọi Sói Trượng | 2.4 | 1 | 7 | 16 | bay ≤ 1018 + tan ≤ 300 ms | 18 | 5500 | không | 0 |
| `kit_beastmaster_sinhvat_10_vinewhip` | Gọi Sói Roi | 1.8 | 1 | 7 | 12 | bay ≤ 862 + tan ≤ 300 ms | 18 | 5400 | trói 600 ms | 0 |
| `kit_beastmaster_thucvat_10` | Roi Dây | 1.8 | 1 | 3 | 80 | 1000 ms | 14 | 5000 | trói 1000 ms | 0 |
| `kit_beastmaster_thucvat_10_beaststaff` | Roi Dây Trượng | 1.8 | 1 | 2.5 | 112 | 1000 ms | 16 | 5500 | trói 1000 ms | 0 |
| `kit_beastmaster_thucvat_10_vinewhip` | Roi Dây Roi | 1.8 | 1 | 1.5 | 80 | 1300 ms | 16 | 5400 | trói 1300 ms | 0 |
| `kit_beastmaster_sinhvat_20` | Gọi Chim Sáng | 0 | 0 | 0 | 192 | 8000 ms | 18 | 8000 | đánh dấu, soi ẩn | 0 |
| `kit_beastmaster_sinhvat_20_beaststaff` | Gọi Chim Sáng Trượng | 0 | 0 | 0 | 256 | 8000 ms | 20 | 8800 | đánh dấu, soi ẩn | 0 |
| `kit_beastmaster_sinhvat_20_vinewhip` | Gọi Chim Sáng Roi | 0 | 0 | 0 | 160 | 8000 ms | 20 | 8600 | trói 800 ms khi đánh dấu; đánh dấu, soi ẩn | 0 |
| `kit_beastmaster_thucvat_20` | Dây Trói Lan | 1.2 | 1 | 7 | 11 | bay ≤ 800 + tan ≤ 300 ms | 20 | 7000 | trói 1200 ms; lan 2 quái trong 3 ô | 0 |
| `kit_beastmaster_thucvat_20_beaststaff` | Dây Trói Lan Trượng | 1.2 | 1 | 7 | 14 | bay ≤ 1018 + tan ≤ 300 ms | 22 | 7700 | trói 1000 ms; lan 3 quái trong 3 ô | 0 |
| `kit_beastmaster_thucvat_20_vinewhip` | Dây Trói Lan Roi | 1.1 | 1 | 6 | 11 | bay ≤ 738 + tan ≤ 300 ms | 22 | 7600 | trói 1600 ms; lan 2 quái trong 2.5 ô | 0 |
| `kit_beastmaster_sinhvat_30` | Gọi Gấu Giữ Quái | 0 | 0 | 2.5 | 160 | 5000 ms | 24 | 10000 | kéo 200 px/s | 0 |
| `kit_beastmaster_sinhvat_30_beaststaff` | Gọi Gấu Giữ Quái Trượng | 0 | 0 | 2.5 | 208 | 5000 ms | 26 | 11000 | kéo 240 px/s | 0 |
| `kit_beastmaster_sinhvat_30_vinewhip` | Gọi Gấu Giữ Quái Roi | 0 | 0 | 2 | 144 | 5000 ms | 26 | 10800 | trói 200 ms mỗi đợt; kéo 200 px/s | 0 |
| `kit_beastmaster_thucvat_30` | Thú Cây Nở | 1.0 | 1 | 2.5 | 128 | 3000 ms | 24 | 9000 | trói 1200 ms | 6 % máu tối đa |
| `kit_beastmaster_thucvat_30_beaststaff` | Thú Cây Nở Trượng | 1.0 | 1 | 2 | 176 | 3000 ms | 26 | 9900 | trói 1000 ms | 6 % máu tối đa |
| `kit_beastmaster_thucvat_30_vinewhip` | Thú Cây Nở Roi | 0.9 | 1 | 1.5 | 112 | 3000 ms | 26 | 9700 | trói 1800 ms | 6 % máu tối đa |
| `kit_beastmaster_sinhvat_40` | Bầy Sói | 6.3 | 6 | 7 | 12 | bay ≤ 700 + tan ≤ 300 ms | 34 | 14000 | 3 sói × 1.4 + 3 sói con × 0.7 | 0 |
| `kit_beastmaster_sinhvat_40_beaststaff` | Bầy Sói Trượng | 7.2 | 6 | 7 | 16 | bay ≤ 1018 + tan ≤ 300 ms | 36 | 15400 | 3 sói × 1.6 + 3 sói con × 0.8 | 0 |
| `kit_beastmaster_sinhvat_40_vinewhip` | Bầy Sói Roi | 5.4 | 6 | 7 | 12 | bay ≤ 862 + tan ≤ 300 ms | 36 | 15100 | trói 600 ms; 3 sói × 1.2 + 3 sói con × 0.6 | 0 |
| `kit_beastmaster_thucvat_40` | Rừng Thú | 4.0 | 5 | 3 | 176 | 5000 ms | 34 | 14000 | trói 500 ms mỗi đợt | 0 |
| `kit_beastmaster_thucvat_40_beaststaff` | Rừng Thú Trượng | 4.0 | 5 | 2.5 | 224 | 5000 ms | 36 | 15400 | trói 400 ms mỗi đợt | 0 |
| `kit_beastmaster_thucvat_40_vinewhip` | Rừng Thú Roi | 3.75 | 5 | 1.5 | 160 | 5000 ms | 36 | 15100 | trói 700 ms mỗi đợt | 0 |
| `kit_beastmaster_sinhvat_50` | Gọi Thú Lớn | 9.0 | 10 | 2.5 | 112 | 8000 ms | 44 | 20000 | không | 0 |
| `kit_beastmaster_sinhvat_50_beaststaff` | Gọi Thú Lớn Trượng | 9.5 | 5 | 2.5 | 144 | 8000 ms | 46 | 22000 | không | 0 |
| `kit_beastmaster_sinhvat_50_vinewhip` | Gọi Thú Lớn Roi | 8.0 | 8 | 1.5 | 112 | 8000 ms | 46 | 21600 | trói 300 ms mỗi đợt | 0 |
| `kit_beastmaster_thucvat_50` | Cây Sinh Mệnh | 3.0 | 1 | 2 | 192 | 6000 ms | 44 | 20000 | trói 1500 ms | 12 % máu tối đa |
| `kit_beastmaster_thucvat_50_beaststaff` | Cây Sinh Mệnh Trượng | 3.0 | 1 | 1 | 256 | 6000 ms | 46 | 22000 | trói 1200 ms | 12 % máu tối đa |
| `kit_beastmaster_thucvat_50_vinewhip` | Cây Sinh Mệnh Roi | 3.0 | 1 | 1.5 | 160 | 6000 ms | 46 | 21600 | trói 2200 ms | 12 % máu tối đa |

### 2.1 Cách ra số
- Mana, hồi chiêu dạng a = PLAN 0B.2. Dạng b, c: mana + 2, hồi × 1,10 (b) và × 1,08 (c), làm tròn 100 ms.
- Nhập môn: 2,0 × 0,85 = **1,7**, 12 mana, 4,5 s (AC-099-5-19, PD-777). Một dòng `skills.json` nên 3 vũ khí như nhau. Hành vi `beast_rush`; 4,5 s là hồi gốc, hồi thực 4,05 s (`cdr` 10 %).
- Sát thương nằm trong biên chiêu cùng mốc của các nghề cũ (như bảng Sát Thủ, Dược Sĩ). Chiêu cây để gần sàn: việc chính của cây là trói và hồi.
- Gấu, chim: 0 sát thương vì US chỉ tả kéo và đánh dấu.

### 2.2 Dạng b / c của các chiêu PLAN chỉ ghi "a/b/c"
Thẻ ghi 4 chiêu cây; PLAN thật có 6 ô "a/b/c" (5 chiêu cây và Bầy Sói), đề xuất cả 6. Nét chung như Gọi Sói: **b to, rộng, chậm hơn**; **c sát người hơn, trói lâu hơn**.

| Chiêu | b · Trượng | c · Roi |
|---|---|---|
| Roi Dây | vùng rộng hơn (112) | sát người, trói 1,3 s |
| Dây Trói Lan | lan 3 quái, trói 1,0 s | lan 2 quái, trói 1,6 s |
| Thú Cây Nở | vùng rộng (176), trói 1,0 s | sát người, trói 1,8 s |
| Bầy Sói | sói to, mỗi đòn mạnh hơn | mỗi sói cắn kèm trói 0,6 s |
| Rừng Thú | rừng rộng (224), trói ngắn | sát người, mỗi đợt trói 0,7 s |
| Cây Sinh Mệnh | vùng rộng (256), trói 1,2 s | sát người, trói 2,2 s |

### 2.3 16 nút cây: số đổi gì (Mia duyệt PD-836; mọi số [TẠM] tới khi đo bot)
Giá và tên theo `TRAN-PHAI-ASCENDANCY.md` mục 7, khoá theo `TECH-099-GOI-THU.md` 5.4. Khoá ghi «mới» chưa có trong mã (GT-7 thêm). Mã nhân `range` theo tỉ lệ (`× (1 + δ)`), nên số «+0,5 ô» phải đổi ra tỉ lệ.

| Nút | Giá | Khoá, δ | Ra số | So nghề cũ |
|---|---|---|---|---|
| `loi1.1` Sói Con | 1 | `cubMul` (qua `lineFx`) | sói con = 0,5 × `damageMul`: a 1,0 · b 1,2 · c 0,9; chỉ Gọi Sói mốc 10 | Sát Thủ Bóng Phụ: +1 bóng |
| `loi1.2` Sói Nhanh | 1 | `lineCdr` (mới) 0,03 | Gọi Sói, Bầy Sói hồi × 0,97 | Phép Nhanh `cdr` +3 % |
| `loi1.3` Sói Đàn | 2 | `lineCount` (mới) 1 | `count` + 1 (Bầy Sói 4 + 4 con) | Pháp Sư Lối Phép `jumps` +1 |
| `loi2.1` Chim Sáng | 2 | `mark` (mới) 0,06 | `markMul` = 0,06 | số của TRAN-PHAI |
| `he1.f0` Gấu Chắn | 2 | chiêu phụ | mục 2.5 | Pháp Sư Băng Chắn |
| `he1.f1` Dây Siết | 2 | chiêu phụ | mục 2.5 | Xạ thủ Bẫy Dây |
| `vk1.1` Còi Vang | 2 | `range` 0,1 | tầm sóng còi 5 → 5,5 ô | Nỏ Xa +15 % (2 điểm) |
| `vk1.2` Còi Gấp | 2 | `projSpeed` 0,06 | đạn còi, thú nhỏ 480 → 509 px/s | Tiêu Nhanh +5 % (1 điểm) |
| `vk2.1` Chỉ Thú | 1 | `rangedDamage` 0,08 | đòn Trượng × 1,08, cả sói chớp khi cầm Trượng | Trượng Nặng +8 % |
| `vk2.2` Chỉ Rộng | 2 | `radius` 0,5 ô | vùng nổ đòn thường 64 → 96 px; vùng Roi Dây Trượng 112 → 144 px | Vạc Rộng `radius` +0,5 |
| `vk3.1` Roi Dài | 1 | `range` 0,167 | roi 192 → 224 px (+0,5 ô); chiêu Roi có `rangeTiles` cũng × 1,167 | Tiêu Xa `range` +0,5 (mã hiểu +50 %, ở đây không lấy) |
| `vk3.f0` Roi Trói | 2 | `dur` 100 ms | đòn roi `rootMs` 500 → 600 | PD-823 |
| `vk3.f1` Roi Hoa | 2 | `heal` | mục 2.5 | Hồi Thú `hpRegenPct` +0,75 % |
| `ht1.1` Lông Dày | 1 | `def` 0,075 | giáp × 1,075 | Áo Chàm +15 % (2 điểm) |
| `ht1.2` Bước Thú | 2 | `baseSpeed` 0,06 | tốc 205 → 217 | Bước Thuốc +6 % |
| `ht1.3` Hồi Thú | 2 | `hpRegenPct` 0,0075 | hồi 0,75 % máu mỗi giây | Hồi Thuốc +0,0075 |

### 2.4 Chỉ số gốc nghề (PD-822, [TẠM])
Máu 90 + 10/cấp · công 14 + 3/cấp · mana 100 + 8/cấp · giáp 4 + 0,9/cấp · tốc 205 · hồi mana 3 · `cdr` 10 % (đã nằm trong `classKit.classes`).

### 2.5 Ba nút còn thiếu số (PD-827; Mia duyệt PD-835, 836; [TẠM] tới khi đo bot)
Chiêu phụ: phím L, `castMs` 300, `unlock` `talent_aux`; chép từ `talents.json:aux`. Hồi thực = hồi × 0,9 (`cdr` nghề).

| Nút | Hành vi | Mana | Hồi (ms) | Đặt trước (ô) | Bán kính (px) | Thời gian (ms) | Tác dụng | Nguồn so ở nghề cũ |
|---|---|---|---|---|---|---|---|---|
| `he1.f0` Gấu Chắn | `beast_call`, `summon` `bear`, nhịp 500 ms | 22 | 9000 | 2 | 104 | 4000 (US) | kéo 200 px/s, 0 sát thương | mana, cỡ: Núi Trấn 22 / 8000 / 104; Băng Chắn 22 / 8500, 4000 ms; lực kéo: Gọi Gấu dạng a |
| `he1.f1` Dây Siết | `slow_zone`, `slowMul` 1 | 22 | 9000 | 2 | 80 | 3000 | trói 3000 ms một lần lúc đặt (US) | mana, hồi: Vùng Hồi 22 / 9000; tầm: Bẫy Dây `aheadTiles` 2; cỡ: Roi Dây 80 |

- Gấu Chắn yếu hơn chiêu Gọi Gấu (24 mana, 160 px, 5 s) và đứng 49 % thời gian (4 / 8,1 s).
- Dây Siết trói 37 % thời gian (3 / 8,1 s), dưới luật 70 % của TECH-099; trói cả vùng nên mạnh hơn Bẫy Dây (1 quái, 2 s, 18 mana, 7 s), vì vậy đắt và hồi lâu hơn.
- Mana mỗi giây khi dùng liên tục: 2,7 / 3,0 hồi của nghề, nên cầm chiêu phụ thì ít tung chiêu khác hơn.

| `vk3.f1` Roi Hoa | Số | Nguồn so |
|---|---|---|
| % hồi | 1 % máu tối đa của mỗi bé được hồi, **kể cả bé cầm Roi** (PD-835) | một nhịp Vùng Hồi (1 %) |
| Tầm | bé cầm Roi và bạn trong 160 px (2,5 ô) quanh bé | bán kính Vùng Hồi |
| Giãn cách | 2000 ms, kích khi đòn roi trúng | `healPct` theo đòn tối đa 1 lần mỗi giây; ở đây thưa gấp đôi |

- Tối đa 0,5 % mỗi giây cho mỗi bé, dưới Hồi Thú (0,75 % luôn bật, cũng 2 điểm).
- Chơi một mình: nút vẫn có ích vì hồi cho chính bé (PD-835).
- Mã chưa có tên tham số cho Roi Hoa; GT-7 đặt. Không có trong JSON.

## 3. Đòn thường 3 vũ khí

| Vũ khí | Số | Hệ số mỗi giây | AC |
|---|---|---|---|
| Còi Thú | tầm 5 ô, đạn 480 px/s, 428 ms, × 1,2; đòn trúng thứ 3 thú nhỏ × 0,9 | 3,50 | 4-3, 4-4 |
| Trượng Bạn Thú | đạn 400 px/s, tầm 5 ô, nổ vùng 64 px (`aoeMul` 1, quái trúng thẳng không bị tính hai lần), 800 ms, × 2,9; `fx` `light_orb` mượn của Bình Ném | 3,63 | 4-5, 4-6 (7 đòn so 14 trong 6 s) |
| Roi Dây Leo | tầm 192 px, cung 100°, 850 ms, × 3,1, trói 500 ms | 3,65 | 4-7 |

Biên đòn thường các nghề cũ 1,92–3,89 hệ số mỗi giây.

## 4. Sát thương mỗi giây ước tính (cạnh Pháp Sư)
Cách tính (`goi-thu/goithu.py --src`): 1 quái đứng yên, không đồ, không cây, không giáp; ATK × bản sắc × chí mạng kỳ vọng × (đòn thường + 3 chiêu tốt nhất theo hồi đã trừ `cdr`, giới hạn bởi hồi mana). Gọi Thú không có `classIdentity` (hệ số 1), Pháp Sư × 2,0, Xạ thủ tốc đánh × 1,3, sát thương × 0,85. Giờ so đối chứng = trung bình (Pháp Sư, Xạ thủ) ÷ Gọi Thú − 1.

| Cấp | Pháp Sư | Xạ thủ | Còi | % Pháp Sư | Trượng | % | Roi | % | Giờ so đối chứng (Còi / Trượng / Roi) |
|---|---|---|---|---|---|---|---|---|---|
| 10 | 232 | 119 | 163 | 70% | 169 | 73% | 167 | 72% | +7% / +4% / +5% |
| 20 | 402 | 233 | 283 | 70% | 293 | 73% | 290 | 72% | +12% / +8% / +10% |
| 30 | 590 | 353 | 403 | 68% | 417 | 71% | 413 | 70% | +17% / +13% / +14% |
| 40 | 815 | 491 | 538 | 66% | 557 | 68% | 543 | 67% | +21% / +17% / +20% |
| 50 | 1002 | 650 | 675 | 67% | 699 | 70% | 682 | 68% | +22% / +18% / +21% |

Kết quả: dps 66%..73% Pháp Sư · giờ tối đa +22%. **Pháp Sư dẫn đầu ở mọi cấp**; trên sàn 60 % (kiểu N4-D của Dược Sĩ); chưa ô nào vượt trần 125 % hay +50 % (PD-807). Giờ trong ±25 % (N3) ở mọi cấp, Còi cấp 50 sát ngưỡng (+22 %).

Đây là ước tĩnh: không tính đi lại, bị hạ, đánh nhiều quái, thú bay trượt. K881 cho thấy số đo lệch ước đáng kể (Vạc chậm, Sát Thủ mạnh), nên **chưa được coi là Đạt**.

### 4.1 Ô có nguy cơ vượt hoặc hụt
| Ô | Nguy cơ | Nếu đo thấy vượt |
|---|---|---|
| Roi đòn thường + nút Roi Trói (`vk3.f0`, + 0,1 s = 600 ms, PD-823) | 71 % thời gian trói (chưa nút 59 %); đang có buff tốc đánh (nhịp 654 ms) thì gần như đứng yên trong 20 s buff | bỏ phần cộng, đổi nút bằng PD mới |
| Gọi Sói + Sói Con + Sói Đàn | 1 lần tung 2,0 → 5,0; cả bộ khoảng + 20 % (ước tay, Còi cấp 50 khoảng 80 % Pháp Sư) | hạ sói con còn 0,3 × |
| Gọi Thú Lớn b (144), Bầy Sói, Rừng Thú b (224) | đông quái thì dps trên vùng cao hơn ước 1 quái | giảm `radius` |
| Gấu b (kéo, 208) + Trượng, Hổ | gom quái rồi đánh vùng, dễ vượt trần từng vùng | giảm `pull` |
| Roi (cận) ở Đầm, Mỏ | giống Vạc: áp sát, bị hạ, giờ vượt + 50 % | tăng `range` trước, sát thương sau |

## 5. Còn mở
| Ai | Việc |
|---|---|
| Justin (GT-3, GT-7) | thêm `beastEvery`, `beastMul`, `rootMs` cận chiến, `ranged.whistle` / `beaststaff`, `vinewhip` vào khuôn; P1 gấu giữ quái (không đổi số) |
| Helen / Tiara | đo theo điều kiện PD-826 (dưới) |

Điều kiện kết luận (PD-826, theo `NGUONG-DO-NGHE-AN.md` mục 3b): 3 vũ khí × 5 vùng × seed s7–s9 = 45 lượt; đối chứng Pháp Sư + Xạ thủ cùng bản dựng, cùng seed (dùng lại số PD-809 nếu mã sim của hai nghề này không đổi, nếu đổi thì đo lại 30 lượt). **Đạt** khi: N1, N2, N5 đạt; giờ gộp S trong ±25 %; dps S cả nghề và từng vũ khí ≤ 100 % Pháp Sư, cả nghề ≥ 60 % (sàn «đủ vui»); mỗi vùng giờ ≤ + 50 %, dps ≤ 125 %. Bot chỉ bấm K nên chiêu ở L, SPACE chưa được đo: báo cáo ghi rõ. Sói Con + Sói Đàn: đo đứng yên cấp 50 cầm Còi, đủ nút Lối Sói, ≤ 100 % Pháp Sư cùng cấp.

## 6. Kiểm
`python3 Docs/product/goi-thu/goithu.py` phải in `ô thiếu: 0 · vi phạm: 0 · tên lạ: 0` (30 ô + nhập môn, đúng kiểu, nhập môn = 0,85, biên mana / hồi / sát thương theo mốc, nhịp hồi 500, `form` đúng dạng, doc và JSON khớp script). Script đọc mã bằng `git show` (`--code <ref>`, mặc định `origin/rc/0.9.9`) để bắt hành vi, tham số, loại thú lạ; tham số chờ GT-3 được liệt kê riêng. Nó không kiểm số cây ở mục 2.3 và Roi Hoa. `--emit` sinh lại JSON; sửa số thì sửa script, sinh lại, thay dòng bảng.

Nạp thử 01/01: ghép JSON vào dữ liệu của `a674539a` rồi `getContent()` qua, **sau khi thêm tạm** vào bản sao `schemas.ts` các khoá chờ GT-3 ở mục 1. Trên mã chưa thêm thì `combat.json` mới chưa nạp được.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2027-01-01 | K-251231-971: nhập môn trong `goithu-content.json` đổi `power_shot` → `beast_rush` theo mã; ghi hồi thực 4,05 s; số không đổi | (BA) Kane |
| v1.03 | 2027-01-01 | K-251231-942: Roi Hoa hồi cả bé cầm Roi (PD-835); duyệt số mục 2.3, 2.5 (PD-836); số không đổi | (PO) Mia |
| v1.02 | 2027-01-01 | K-251231-925: đổi hành vi 25 dòng (7 `beast_rush`, 18 `beast_call`), thêm `summon`, `form`, `grove`; hồi 500 ms × 1 %; Trượng theo `ranged.flask`, Roi ở `combat.vinewhip`; bỏ tham số mã không đọc; số `he1.f0`, `he1.f1`, Roi Hoa, bảng 16 nút; số 30 ô không đổi | (BA) Kane |
| v1.01 | 2027-01-01 | K-251231-920: PD-822..827 (chỉ số gốc, Roi Trói + 0,1 s, Sói Con / Sói Đàn, 6 ô a/b/c, điều kiện đo, số còn thiếu); số 30 ô không đổi | (PO) Mia |
| v1.00 | 2027-01-01 | K-251231-917: tạo mới (30 ô, nhập môn, đòn thường, ước sát thương) | (BA) Kane |
