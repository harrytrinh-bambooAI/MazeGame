Phiên bản: v1.00 · 2027-01-01

# TECH-100-PAIR-LOAD · Nén và tải hình 30 cặp bé + nghề
Thẻ K-260101-50 · (Tech Lead) Ben (TL-1). Trả lời DQ-34-1, thay mục 5.3 (ý 3, 4, 5) và thẻ DN-8 của `TECH-100-DOI-NGHE.md`.
Nguồn: `CLASS-CHANGE-100.md` v1.03 · `art/100-hero-pair-all` @ `85115008` · mã ở `rc/0.9.9` @ `bdc390ae`.
Ký hiệu: **[đo]** là số tôi chạy ra ngày 01/01/2027, **[Dom]** là số của Dom, **[suy]** là tính từ số đo.

## 1. Quyết định
| Câu | Chốt | Lý do chính |
|---|---|---|
| Cách nén | **WebP không mất nét, mức nén mạnh nhất** (`cwebp -lossless -z 9 -exact`) | Giống từng điểm ảnh; 30 cặp khoảng 110–115 MB, dưới mốc 150 MB |
| Độ nét | **Xuất cả hai, @1x và @2x** | Máy tính màn nhỏ dùng @1x. Bỏ @1x chỉ bớt khoảng 30 MB trên máy chủ nhưng phải viết thêm đường vẽ riêng |
| Cách tải | **Sổ riêng cho hình cặp**, tải khi cần, cảnh không bao giờ chờ mạng vì hình cặp | Danh sách tải trước của `offline.ts` giữ nguyên nên bé cũ không tải tờ cặp nào |
| Atlas nhân vật cũ | **Không đổi sang WebP** | Mọi bé sẽ phải tải lại hình đang có trên máy. Chỉ lợi cho máy cài mới |
| Thứ tự | HP-1 (dây chuyền) → mã tải → Dom xuất một lần → bật cờ | Gộp nhánh hình của Dom như hiện nay thì mọi bé tải thừa cặp thử (mục 5) |

## 2. Cách nén
### 2.1 Số đo
Nén 13 thân đang có (56 tờ), so lại từng điểm ảnh: 0 tờ lệch **[đo]**.

| | PNG | WebP không mất nét, mức 4 | WebP không mất nét, mức 9 |
|---|---|---|---|
| `mage_f_sua`, hai độ nét | 5,4 MB | 4,8 MB | **3,3 MB** |
| `beastmaster_f`, hai độ nét | 8,4 MB | 7,6 MB | **4,6 MB** |
| 30 cặp tính theo thân gốc, chỉ ảnh | 173 MB | 151 MB | **97 MB** (@1x 26, @2x 71) |

- Các số từng thân là **[đo]**; dòng 30 cặp là tổng cỡ thân gốc nhân số cặp **[suy]**.
- **Mức nén quyết định kết quả.** Mức 4 (mặc định của `cwebp -lossless`) gần như không giúp được gì. Phải ghi `-z 9` trong dây chuyền.
- Cặp đầu tiên nặng hơn thân gốc 13 % vì có thêm tóc, còn tỉ lệ của Dom là khoảng 8 %. Cộng thêm phần đó và khoảng 5 MB JSON thì 30 cặp là **110–115 MB [suy]**, khớp số 118 MB của Dom.
- Nén mức 9 mất 15–23 giây một tờ @2x trên máy đang tải cao **[đo]**. Đủ bộ 132 tờ: khoảng 30–60 phút **[suy]**.

### 2.2 iPhone, iPad cũ
- Safari đọc WebP từ iOS 14. Mã game dựng bằng Vite 8.3.4 không khai `build.target`, nên mức mặc định là **iOS / Safari 16.4** (đọc trong mã Vite). Máy nào chạy chắc chắn được game thì đọc được WebP.
- Màn chào và ảnh vùng của game đã dùng WebP. Dự án chưa ghi ở đâu mức iOS tối thiểu; 16.4 là mức do công cụ dựng quyết định.
- WebKit 27.2 trên máy này đọc đúng cả 5 tờ thử, 0 điểm lệch **[đo]**. Chromium lệch nhiều nhất 1,3/255 do làm tròn khi vẽ lên canvas, mắt không thấy **[đo]**.

### 2.3 Thời gian giải nén
Một tờ @2x, giữa của 15 lần, máy đang tải rất cao (khoảng 60), nên **chỉ dùng để so tỉ lệ** **[đo]**:

| Tờ | WebKit PNG → WebP | Chromium PNG → WebP |
|---|---|---|
| `mage_f_sua-0` | 197 → 279 ms | 67 → 118 ms |
| `mage_f_sua-1` | 35 → 58 ms | 20 → 33 ms |
| `beastmaster_f-0` | 142 → 151 ms | 61 → 87 ms |
| `beastmaster_f-1` | 160 → 197 ms | 65 → 90 ms |
| `beastmaster_f-2` | 35 → 61 ms | 32 → 51 ms |

WebP chậm hơn PNG 1,1–1,8 lần. Lúc vào cảnh thì chấp nhận được. Lúc đang chơi mà hình của bạn mới tới thì có thể khựng một nhịp: HP-4 giải nén trước rồi mới gắn vào game, và đo trên điện thoại thật. WebP 90 còn chậm hơn **[Dom]** và nhoè màu, nên loại.

### 2.4 Bộ nhớ
Bộ nhớ sau giải nén là rộng × cao × 4, **không phụ thuộc cách nén**. Số dưới tính từ cỡ tờ thật, chỉ gồm hình nhân vật; trình duyệt có thể giữ thêm một bản ảnh gốc, tức tối đa khoảng gấp đôi **[suy]**.

| Một cặp | @1x | @2x |
|---|---|---|
| Hộ vệ, Pháp sư | 5 MB | 19–21 MB |
| Dược Sĩ, Sát Thủ | 7 MB | 24–27 MB |
| Xạ thủ | 8 MB | 30 MB |
| Người Gọi Thú | 10 MB | 39 MB |

| Phòng, @2x | Khác cặp hết | Nặng nhất (toàn Gọi Thú) |
|---|---|---|
| 1 bé | 19–39 MB, **bằng nay** | 39 MB |
| 3 bé | 57–118 MB | 118 MB |
| 6 bé | 159 MB nếu đủ 6 nghề | 237 MB |

- Sáu bé sáu nghề thì bằng đúng mức hiện nay. Chỉ tốn thêm khi nhiều bé **cùng nghề, cùng giới mà khác bé**: trước dùng chung một hình, nay mỗi bé một hình.
- Số này thay ước 85 MB / 170 MB ở TECH-100 mục 5.3, vì khi đó chưa tính Gọi Thú.
- iPad không chịu được ở cổng G7 thì có đường lùi: phòng từ 4 bé, hình của bạn dùng hình chung của nghề. Việc này đổi điều bé nhìn thấy (AC-100-8-2), nên cần Mia chốt, **chưa làm**.

### 2.5 Git và Vercel
| | Nay | Sau 30 cặp |
|---|---|---|
| Tải nguồn lên Vercel (bỏ phần `.vercelignore`) | 244 MB ở `rc/0.9.9`, 198 MB ở `v0.9.6` **[đo]** | khoảng 355–360 MB **[suy]** |
| Kho git trên máy | 2,0 GB đã gói **[đo]** | thêm 110–115 MB **cho mỗi lần xuất lại đủ bộ [suy]** |

- Vercel ghi hạn tải nguồn bằng CLI là 100 MB (Hobby), 1 GB (Pro), 15 000 tệp ([vercel.com/docs/limits](https://vercel.com/docs/limits), đọc 01/01/2027). Bản 0.9.6 đang chạy đã quá 100 MB nên có vẻ không vướng mức Hobby, nhưng **chưa ai xác nhận gói tài khoản**: cổng K-832 vẫn phải đóng trước khi deploy. Với mức 1 GB thì còn dư.
- Git không nén chồng được ảnh, xuất lại là cộng thêm. Vì vậy **chỉ xuất đủ bộ một lần**, sau khi hình đã duyệt.

### 2.6 Có nên đổi atlas cũ sang WebP
Không, kể cả ở 1.0.0. Tờ nhân vật cũ nhẹ đi khoảng 40–45 % **[đo]**, nhưng đổi tệp là đổi mã băm, mỗi bé phải tải lại toàn bộ hình đã có trên máy.

## 3. Tải theo nhu cầu
### 3.1 Sổ riêng, `offline.ts` không đổi
Dây chuyền ghi các gói `hero_pairs` và `hero_stills` vào `assets/atlases/hero_pairs.json` (danh sách atlas, clip, gói, cùng kiểu `AssetManifest`), **không** ghi vào `assets/manifest.json`.

- `src/offline.ts:68` tải trước mọi atlas có trong `manifest.json`. Cặp không có ở đó thì không bao giờ bị tải trước, **không phải sửa dòng nào**. Lọc theo tên gói cũng được, nhưng nơi nào quên lọc là lại tải thừa.
- Sổ phải nằm trong `assets/atlases/`: `vite.config.ts` lưu sẵn mọi tệp ngoài thư mục đó lúc cài.
- Sổ nặng khoảng 14 KB sau nén **[suy, từ sổ giả đủ 30 cặp]**. Chỉ máy nào cần hình cặp mới tải.

**Bé cũ tải thêm gì, nói cho đúng:** 0 byte tờ hình cặp. Vẫn còn hai khoản nhỏ:
| Khoản | Cỡ | Vì sao giữ |
|---|---|---|
| Mã băm của tệp cặp trong `sw.js` và `asset-manifest.json` | khoảng 2,4 KB × 2 **[suy]** | Cần để lưu đúng bản và chơi được khi mất mạng |
| `icons_portraits` thêm 30 chân dung, cả tờ tải lại một lần | tờ @2x từ 123 KB lên khoảng 265 KB **[suy từ +4,7 KB một chân dung]** | Bé nào cũng thấy chân dung bạn ở sảnh |

Chân dung nằm trong atlas chung, có ngay lập tức và không cần mạng. `hero_stills` (36 ảnh đứng yên) chỉ tải khi mở màn tạo bé hoặc Bệ; chưa tải được thì hiện chân dung.

### 3.2 Một cửa tải: `ensurePair(tên cặp)`
Trong tệp mới `src/assets/pairs.ts`. Gọi bao nhiêu lần cũng chỉ tải một lần: lấy sổ, tải ảnh và JSON đúng độ nét bằng **đúng đường dẫn có `?h=`** mà bộ nạp cảnh dùng (sai đường dẫn là tải hai lần khi không có service worker), xong thì đánh dấu cặp sẵn sàng. Service worker đang có tự lưu lại, nên `tools/sw.template.js` không đổi.

| Lúc nào gọi | Cho cặp nào |
|---|---|
| Mở app, sau khi đọc bản lưu | Cặp **đang dùng** của mỗi nhân vật trên máy |
| Tạo bé xong; mở bảng xác nhận đổi ở Bệ | Cặp sắp dùng |
| Nhận hồ sơ của bạn trong sảnh (`lk`) | Cặp của bạn, tải sẵn trước khi vào ván |
| Bạn vào giữa ván | Cặp của bạn |

Đổi so với TECH-100 5.3 ý 4: **không** tải sẵn đủ nghề của bé, chỉ cặp đang dùng. Cặp đã từng chơi vẫn còn trong bộ lưu, kể cả qua bản cập nhật nếu hình không đổi.

Cặp gốc và nhân vật chưa chọn bé có tên atlas như cũ (`heroAtlas`, `src/domain/character/look.ts:17`), nên `ensurePair` không làm gì, kể cả không tải sổ.

### 3.3 Chưa tải xong thì hiện gì
Một luật cho mọi trường hợp: **cặp sẵn sàng thì nạp cặp; chưa thì nạp hình gốc của đúng nghề và giới, tải cặp ở nền, xong thì thay.** Không hình tạm, không màn chờ.

| Tình huống | Bé thấy |
|---|---|
| Mở lại app, cặp đã lưu | Đúng bé ngay. App chờ bước kiểm bộ lưu tối đa 1,5 giây trước khi mở cảnh, để không nháy hình |
| Vừa bấm Đổi, mạng chậm | Chờ tối đa 3 giây trong lúc chuyển cảnh; quá thì vào Làng với hình nghề, rồi tự đổi sang đúng bé |
| Hình của bạn chưa tới | Hình gốc **nghề của bạn**, không phải hình của mình như `MazeScene.ts:312` đang làm |
| Mất mạng, chưa từng tải cặp | Hình nghề, chơi bình thường, không báo lỗi, không chặn đổi nghề. Có mạng lại thì cảnh sau đúng bé |
| Tải lỗi | Thử lại tối đa 2 lần, cách 3 giây, như `loadMateArt` đang làm; sau đó chờ cảnh sau |
| Chơi qua mạng nhà (http, không có service worker) | Vẫn chạy, hình nằm trong bộ lưu thường của trình duyệt |

Hình gốc đã nằm trong phần tải trước cho chơi không mạng. Lần mở đầu tiên mà phần đó chưa tải xong thì giữ cách xử lý hiện nay.

### 3.4 Dọn bộ nhớ
- Đổi cảnh: `queueHeroAtlases` trả mọi cặp không còn ai dùng, như đang làm với hình nghề.
- Thay hình nghề bằng hình cặp xong: trả hình nghề nếu không ai khác dùng.
- Bạn rời giữa ván: giữ hình, vì bạn có thể vào lại. **Trước khi nạp thêm một cặp mới** thì trả các cặp của bé đã rời. Nhờ vậy số cặp trong bộ nhớ không vượt số chỗ của phòng, dù nhiều bé ra vào. Phải huỷ hình bé đã rời trước khi trả atlas.
- Tệp đã lưu trên đĩa không xoá tay. Bản cập nhật tự bỏ tệp có mã băm cũ.

## 4. Độ nét theo máy
`src/assets/atlasRes.ts` chọn sẵn, không sửa. Mỗi máy chỉ tải một độ nét.

| Máy | Độ nét | Một cặp phải tải (@2x ước thêm 8–13 % so với thân gốc) |
|---|---|---|
| Điện thoại, iPad (dpr từ 1,5) | @2x | 1,8–3,8 MB **[suy]** |
| Máy tính, cửa sổ đủ lớn (Full HD) | @2x | như trên |
| Máy tính màn nhỏ, như 1366 × 768 | @1x | 0,7–1,4 MB **[suy]** |

## 5. Thứ tự gộp
**Không gộp `art/100-hero-pair` hay `art/100-hero-pair-all` như hiện nay.** Hai nhánh ghi cặp thử và `hero_stills` vào `manifest.json`, nên `offline.ts` sẽ tải trước chúng (@2x khoảng 4 MB) cho **mọi** bé, dù cờ còn tắt.

1. **HP-1** làm trên nhánh tách từ `art/100-hero-pair-all`, đổi luôn `mage_f_sua` sang WebP và sổ riêng. Gộp nhánh này vào nhánh 1.0.0: game chưa đọc sổ mới, không ai thấy gì.
2. **HP-2 → HP-3 → HP-4, HP-5** chạy với đúng một cặp `mage_f_sua`, cờ `HERO_PICK_LIVE` tắt.
3. **Dom xuất** các cặp còn lại sau HP-1 và sau khi hình được duyệt. Làm song song với bước 2 được, vì chỉ thêm tệp. Cặp nào chưa xuất thì game hiện hình nghề.
4. **HP-6** đo điện thoại thật, rồi mới bật cờ ở DN-13. Trước khi bật phải đủ 30 cặp.

Lùi: tắt `HERO_PICK_LIVE` là không bé nào đổi được nữa. Bé đã đổi vẫn giữ nghề; gỡ hình cặp thì bé hiện hình nghề, bản lưu không bị đụng.

## 6. Thẻ
Công là agent-ngày, gồm test. Chưa có mã trong thẻ này.

| Thẻ | Việc | Công | Sau | Tệp đụng | Chứng minh xong |
|---|---|---|---|---|---|
| **HP-1** | Dây chuyền: gói `hero_pairs`, `hero_stills` ra WebP `-z 9` và sổ `hero_pairs.json`; atlas khác giữ PNG. Thiếu `cwebp` thì dừng, báo lệnh cài | 0,5 | — | `tools/asset-pipeline/build.mjs`, `pair.test.ts`, `tools/check-hero-pairs.mjs` nếu cần; dựng lại `mage_f_sua` | Test: giải nén WebP bằng từng điểm ảnh tờ trước khi nén; `manifest.json` không có chữ `hero_pairs`, `hero_stills`, `mage_f_sua`; PNG cũ giống từng byte, trừ `icons_portraits` |
| **HP-2** | `ensurePair`, `pairReady`, gộp sổ cặp vào sổ đang dùng; gọi lúc mở app | 0,75 | HP-1 | `src/assets/pairs.ts` (mới), `src/main.ts` hoặc `App.ts`, chỗ tính đường dẫn `?h=` tách khỏi `AssetLoader.ts` để dùng chung | Test: bé gốc thì 0 yêu cầu mạng; gọi 5 lần cùng lúc thì mỗi tệp tải 1 lần; danh sách `warm` của `offline.ts` giống hệt trước và sau. e2e bản dựng: bé cũ mở app, 0 yêu cầu tới tệp cặp; bé Sữa nữ + Pháp sư chỉ tải đúng cặp đó ở một độ nét |
| **HP-3** | Bé của mình: nạp, lùi về hình nghề, thay khi xong, trả bộ nhớ | 0,75 | HP-2 | `AssetLoader.ts` (`HERO_ATLAS`, `queueHeroAtlases`), `MazeScene.ts:247-262`, `:308-315`, `heroLazy.test.ts` | e2e: chặn mạng tới tệp cặp thì vào Làng bằng hình nghề, 0 lỗi; mở mạng thì đổi đúng bé; ngắt mạng rồi mở lại app vẫn đúng bé. Test: 6 cặp gốc nạp đúng danh sách atlas như trước |
| **HP-4** | Chơi chung: `lk` trong `HeroProfile`, tải sẵn ở sảnh, hình lùi theo nghề của bạn, dọn khi bạn rời, giải nén trước khi gắn | 1 | HP-3 | `src/net/protocol.ts:55`, `src/ui/lobby.tsx:59` (`profileOf`), `MazeScene.ts` (`loadMateArt`) | Test: `lk` lạ coi như vắng, máy cũ đọc được hồ sơ mới. e2e 2 máy: thấy đúng bé của nhau. Test: 8 bé khác cặp lần lượt vào ra phòng 3, số cặp trong bộ nhớ không quá 3 |
| **HP-5** | Hình trong giao diện: búp bê, màn thắng, chân dung ở mọi nơi, bóng ma đua | 0,75 | HP-2 | `atlasSprite.tsx`, `paperDoll.tsx`, `victory.tsx`, `screens.tsx`, `icons.tsx`, `HudScene.ts:1101`, `partyMarks.ts`, `RaceView.ts` và các chỗ ghép `<nghề>_<giới>` | Test quét mã: không còn nơi nào tự ghép tên hình; e2e ảnh 667 × 375 và 932 × 430 ở balo, màn thắng, sảnh |
| **HP-6** | Đo trên máy thật: bộ nhớ 1, 3, 6 bé khác cặp; khựng khi hình bạn tới giữa ván | 0,5 (Tester) | HP-4, Dom xuất xong | không sửa mã | Vào cổng G7; khung dài nhất khi gắn hình bạn ≤ 100 ms |

**Cộng Dev 3,75** (HP-1..5), Tester 0,5. HP-2..5 thay DN-8 (đã ước 1,5); HP-1 thuộc phần dây chuyền của DN-7. Ước cũ thiếu vì chưa tách hình trong giao diện, đường lùi khi chưa có hình và dọn bộ nhớ. HP-3 và HP-4 cùng đụng `MazeScene.ts` nên làm lần lượt; HP-5 chạy song song được.

## 7. Lệnh xuất cho Dom
Chạy **sau khi HP-1 đã vào nhánh của Dom** và hình đã duyệt. Năm cặp Sữa nữ chờ câu trả lời DQ-49-1 (`suaBack`); 25 cặp kia không chờ.

```sh
cwebp -version                       # thiếu: brew install webp
# tạo art/spec/<thân>_<bé>.json cho từng cặp, thêm tên vào art/spec/hero_stills.json
node art/src/portraits.mjs
# mỗi lô một nghề, ví dụ Hộ vệ:
npm run assets -- --no-preview --only guardian_m_bo,guardian_m_kem,guardian_f_bo,guardian_f_kem
# riêng lô cuối, thêm:
npm run assets -- --no-preview --only hero_stills,icons_portraits
node tools/check-hero-pairs.mjs --all --rep --tail
grep -cE 'hero_pairs|hero_stills|_(sua|kem|bo)-[0-9]' public/assets/manifest.json   # phải ra 0
du -ch public/assets/atlases/*_{bo,sua,kem}-*    # cộng dồn, đủ bộ phải dưới 150 MB
```

- `hero_stills`, `icons_portraits` để **lô cuối** để git không giữ nhiều bản của hai tờ này.
- Sát Thủ chưa có trong bảng nghề của `portraits.mjs`, nên lệnh trên **không** sinh chân dung cho 6 cặp Sát Thủ. Giao diện đang lấy mặt Sát Thủ từ tờ hình lớn (`src/ui/icons.tsx`), tức muốn thấy mặt bạn là phải tải cả cặp. Dom thêm Sát Thủ vào bảng đó trước lô cuối.
- Thử sửa hình thì dùng `check-hero-pairs --rep`, không xuất rồi commit để xem.
- Đủ bộ mà vượt 150 MB thì dừng, báo Ben.

## 8. Rủi ro và điều chưa kiểm
| | Điều | Ai đóng |
|---|---|---|
| Rủi ro lớn nhất | Bộ nhớ iPad khi phòng đông: tới 237 MB riêng hình nhân vật, có thể gấp đôi nếu trình duyệt giữ ảnh gốc | HP-6, cổng G7 |
| Chưa kiểm | Giải nén trên điện thoại thật. Chỉ đo WebKit và Chromium trên máy này | HP-6 |
| Chưa kiểm | Gói tài khoản Vercel | Jarvis, K-832 |
| Chưa kiểm | Cỡ thật của 30 cặp: mới xuất 1 cặp | Dom, lô đầu tiên |
| Chưa kiểm | iOS 16.4 thật: mức này đọc từ công cụ dựng, chưa chạy máy | Tester, G7 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Bản đầu: chốt nén, độ nét, cách tải, thứ tự gộp, 6 thẻ, lệnh xuất (K-260101-50) | (Tech Lead) Ben |
