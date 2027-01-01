Phiên bản: v1.00 · 2027-01-02

# TECH-DUA-KY-LUC · Trả lời kỹ thuật và ước công chế độ «Đua Kỷ Lục», bản 1.1.0
Thẻ K-260101-188 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game.

Nguồn: `US-DUA-KY-LUC.md` v1.00 @ `f7e9adb0` · PD-996..1005 · `PLAN-100-103.md` v1.07. Mã: `origin/rc/1.0.0` @ `cc09d6a0`; mọi số dòng theo commit này.

Cách đọc số: **[đo]** là chạy thật, lệnh ở mục 10. **[đọc mã]** là thấy trong mã. **[tính]** là tính từ số đo. **[ước]** là phán đoán.

## 1. Kết luận
1. **Làm được.** Máy chủ phát lại cả lượt chơi để tự tính giờ. Một lượt 3 phút nặng dưới 25 KB và tốn khoảng 0,6 giây CPU, tính cả nạp mã.
2. **Rủi ro lớn nhất của Mia có thật nhưng sửa được.** Với hàm toán sẵn có của máy, trạng thái game ở WebKit (nhân của Safari) và Node lệch nhau ở 83 / 84 lượt, dù chưa lượt nào lệch giờ. Thay 7 hàm toán bằng bản tự viết, chỉ trong lúc đua, thì ba engine khớp 84 / 84. Golden không đổi. Chưa đo trên iPhone thật.
3. **Chọn:** phát lại toàn bộ mọi lượt **phá kỷ lục của chính bé**, không chỉ nhóm đầu bảng.
4. **Chạy trên Vercel**, không chạy trên máy chủ Fly.
5. **Công: 21,75 agent-ngày**, trong đó Dev 15,25. Độ tin 65 %.
6. **Cần PO quyết 4 việc** trước khi chia thẻ: mục 8, dòng A1, A3, A4 và A8.

## 2. Câu 1 · Phát lại trên máy chủ
### 2.1 Cỡ dãy lệnh [đo]
Mỗi bước mô phỏng (1/60 giây) ghi 3 byte: hướng ngang, hướng dọc, nút bấm. Nén gzip trước khi gửi.

| Lượt | Thô | Bàn phím 8 hướng | Bot, cần ổn định | Cần ảo rung mỗi bước (xấu nhất) |
|---|---|---|---|---|
| 60 giây | 10,8 KB | 0,4 KB | 1,6 KB | 8,3 KB |
| 128–180 giây | 23–32 KB | 0,6–0,8 KB | 2,8–3,4 KB | 21,9–23,9 KB |
| Mê cung + trùm (210–360 giây) | 38–65 KB | chưa đo | 5,0–5,5 KB | 42–49 KB |

- Xếp byte theo cột rồi mới nén thì ca xấu nhất còn 18–20 KB (180 giây) và 35–40 KB (cả trùm).
- Gửi bằng JSON thì 180 giây nặng tới 0,98 MB, nên không dùng JSON cho dãy lệnh.
- Trần gói của Vercel là 4,5 MB [đọc tài liệu Vercel, cập nhật 11/12/2026]. Trần đề xuất: 10 phút = 36.000 bước = 108 KB thô.
- Chưa có dãy lệnh của bé thật. Hai cột cuối là khoảng thấp và cao quanh số thật.

### 2.2 Thời gian CPU [đo]
Mỗi dòng là tiến trình Node mới, chạy 3 lần, lấy `process.cpuUsage()` nên không tính lúc chờ. Máy Apple Silicon, Node 26.9, tải máy 73–77 lúc đo.

| Lượt | Số bước | Nạp mã | Phát lại lần đầu | Phát lại lần hai (đã nóng) |
|---|---|---|---|---|
| 60 giây, Gọi Thú | 3.600 | 207–217 ms | 198–205 ms | 82–96 ms |
| 180 giây, Gọi Thú | 10.800 | 209–223 ms | 314–343 ms | 97–110 ms |
| 180 giây, Sát Thủ | 10.800 | 214–219 ms | 350–372 ms | 109–124 ms |
| Trùm, Hộ Vệ (131 giây) | 7.846 | 215–237 ms | 167–173 ms | 49–60 ms |
| Trùm, Gọi Thú (169 giây) | 10.134 | 206–233 ms | 212–219 ms | 68–80 ms |
| Trần 10 phút | 36.000 | 208–231 ms | 566–601 ms | 194–203 ms |

Bộ nhớ: dưới 75 MB. Gói mã phát lại: 862 KB, nén còn 219 KB.

### 2.3 Vercel hay Fly
| | Vercel Functions | Máy chủ Fly đang có |
|---|---|---|
| Giới hạn | 300 giây mỗi lần gọi, 2 GB, gói mã 250 MB | 1 máy `shared-cpu-1x`, 256 MB (`fly.toml`) |
| Vừa không | **Vừa**, còn dư hơn 100 lần cả khi CPU chậm gấp 3 | Chạy được nhưng chung tiến trình với các phòng chơi |
| Vấn đề | Gói miễn phí có 4 giờ CPU mỗi tháng. Vượt thì Vercel **có thể dừng cả trang** | Node chạy một luồng: phát lại 0,2–0,6 giây là mọi phòng khựng theo |
| Kho Redis | đã nối | không nối (`relay-server.mjs:20`) |

**Chọn Vercel.** Ngân sách CPU [tính]: giả định máy Vercel chậm gấp 3 máy đo và lần nào cũng khởi động nguội, một lượt 180 giây tốn khoảng 1,8 giây CPU. Lượt Cả màn tốn khoảng 2,3 giây. 4 giờ là khoảng 6.000–8.000 lượt gửi mỗi tháng, nếu không có gì khác dùng CPU. Vì vậy phải có trần chung toàn hệ thống (mục 6.4). Tôi chưa biết dự án đang ở gói nào và chưa đo trên Vercel thật.

Lưu ý đóng gói: hàm trong `api/` là `.mjs`, còn mô phỏng là TypeScript dùng đường tắt `@/`. Cần gộp thành một tệp bằng `rolldown` (có sẵn theo Vite) trong `tools/deploy-vercel.mjs`, trước lệnh `vercel deploy`. Đã gộp và chạy được trên Node [đo]; chưa thử trên bản xem trước của Vercel.

## 3. Câu 2 · Mô phỏng có giống nhau giữa các engine không
### 3.1 Kết quả [đo]
Ghi lượt trên Node rồi phát lại cùng hạt giống, cùng lệnh. Băm vị trí, máu, đạn và bộ số ngẫu nhiên ở **mỗi bước**, và băm toàn bộ World ở bước cuối. Sáu nghề, mê cung và trùm.

| Phát lại ở | Hàm toán của máy, bộ 1 | Hàm toán tất định, bộ 1 | Hàm toán của máy, bộ 2 | Hàm toán tất định, bộ 2 |
|---|---|---|---|---|
| Node 26.9 (đối chứng) | 24 / 24 | 24 / 24 | 60 / 60 | 60 / 60 |
| Chromium 159 | **18 / 24** | 24 / 24 | **39 / 60** | 60 / 60 |
| WebKit (Safari 27.2) | **1 / 24** | 24 / 24 | **0 / 60** | 60 / 60 |

- Lệch sớm nhất ở bước 3, tức 0,05 giây sau khi vào màn.
- **Lệch rất nhỏ, chưa lần nào đổi giờ.** Cả 168 lần phát lại bằng hàm toán của máy trên Chromium và WebKit đều ra đúng từng tick ở mọi mốc (cửa 1, cửa 2, cổng, trùm thức, trùm thanh tẩy). Nhưng lệch nhỏ vẫn có thể làm một đòn trúng thành trượt, nên không hứa được «nhận 100 %». Bộ toán tất định biến việc đó thành chắc chắn.
- Đối chứng của phép so: đổi một lệnh ở giữa lượt thì băm phát hiện 22–24 trên 24 lượt (bộ 1) và 58–60 trên 60 lượt (bộ 2). Các lượt còn lại không đổi gì vì đúng lúc đó lệnh không có tác dụng.
- **Chưa đo trên iPhone và Android thật.** WebKit ở trên là bản Playwright cho macOS: cùng nhân JavaScript với Safari iOS nhưng không phải cùng máy.

### 3.2 Chỗ có thể lệch trong mã [đọc mã]
Đếm trong `src/sim`, `src/domain`, `src/core`, `src/content`, bỏ bài kiểm.

| Hàm | Số chỗ | Ba engine ra cùng kết quả không [đo 20.000 mẫu] |
|---|---|---|
| `Math.hypot` | 224 (2 chỗ ở `gamepadMap.ts`, ngoài mô phỏng) | Node = Chromium, WebKit khác |
| `Math.cos` / `Math.sin` | 34 / 23 | ba nơi ba kết quả |
| `Math.atan2` | 9 | ba nơi ba kết quả |
| `Math.acos` / `Math.asin` | 2 / 1 | ba nơi ba kết quả |
| `Math.pow` | 2 (`rotroom.ts:211`, `:223`, không có ở Rừng) | chưa so |
| `10 ** decimals` | 1 (`items.ts:48`, số mũ nguyên nhỏ) | chưa so riêng; băm đầu lượt khớp cả ba nơi |
| `Math.sqrt` | — | giống nhau; chuẩn IEEE bắt buộc |
| `exp`, `log`, `tan` | 0 | không dùng |

Nhiều chỗ nhất: `world.ts` 68, `skills.ts` 19, `boss/dragon.ts` 18, `boss/knight.ts` 15, `boss/mushroom.ts` 13, `enemies/gear.ts` 9, `enemy.ts` 8, `boss/mossBear.ts` 8. (`bot.ts` có 31 nhưng bot không chạy khi phát lại.)

- **Sắp xếp:** mọi `sort` đều có hàm so sánh. Chuẩn JavaScript từ 2019 bắt buộc sắp xếp ổn định, nên không phải nguồn lệch. Riêng chỗ sắp theo `hypot` (`generate.ts:537`, `dragon.ts:371`, `rotroom.ts:81`) ăn theo hàm toán ở trên.
- **Định dạng số:** chỉ có `toFixed(2)` làm khoá bộ nhớ đệm tầm nhìn (`vision.ts:165`, `:206`). Chuẩn quy định chính xác, không lệch.
- **Giờ máy và ngẫu nhiên của máy:** không thấy `Date.now`, `performance.now`, `Math.random` trong mã mô phỏng.

### 3.3 Cách sửa
Bọc đúng hai chỗ, lúc dựng World và lúc gọi `world.step`, cho màn đua: trong khoảng đó 7 hàm `hypot, sin, cos, atan2, acos, asin, pow` là bản tự viết, chỉ dùng cộng trừ nhân chia và `sqrt`. Xong thì trả lại hàm gốc.
- Không sửa dòng nào trong `src/sim`; màn thường và chơi chung chạy y như cũ.
- Tốc độ không giảm thấy được: trung vị mỗi bước 4,5 → 3,6 µs (WebKit), 4,9 → 4,6 µs (Chromium) [đo, máy đang tải].
- Hướng của cần ảo phải làm tròn về 255 mức **trước khi** đưa vào mô phỏng, để máy bé và máy chủ dùng đúng một con số.

### 3.4 Nếu iPhone thật vẫn lệch
1. Kèm băm trạng thái cuối trong gói gửi. Máy chủ ghi số lượt «giờ đúng mà băm khác» theo loại trình duyệt: đây là báo động sớm, chưa từ chối bé.
2. Chạy bộ 30 lượt mẫu ngay trong trang trên máy đó, tìm bước lệch đầu tiên, sửa hàm gây lệch.
3. Trong lúc chờ sửa: vẫn nhận lượt có giờ khớp từng tick dù băm khác, vì giờ đó do máy chủ tự tính. Lượt lệch giờ thì không lên bảng, kỷ lục vẫn giữ trên máy. Không nới phép so giờ.

## 4. Câu 3 · Chống giờ giả
| Cách | Chặn được gì | Thiếu gì | Công |
|---|---|---|---|
| A. Kiểm ngưỡng hợp lý | giờ nhanh vô lý | giờ giả sát kỷ lục lọt hết; trái PD-1001 mục 1 | 0,5 |
| B. Phát lại chỉ khi vào 5 dòng đầu | đầu bảng sạch | «mốc kế tiếp» của bé hạng 6 trở xuống là giờ chưa kiểm; vẫn phải làm đủ phần phát lại | bằng C |
| **C. Phát lại mọi lượt phá kỷ lục của chính bé (chọn)** | mọi dòng trên bảng | tốn CPU hơn B | trong DK-4 |

Chọn C vì B không rẻ hơn khi làm, và bảng của B vẫn có số không kiểm được. CPU giữ thấp vì lượt không nhanh hơn kỷ lục cũ của bé thì bỏ qua, không phát lại.

Máy chủ tính giờ từ lần phát lại và ghi **số của mình** lên bảng. Giờ máy gửi chỉ dùng để so.

Thử bốn ca giả trên 11 lượt thật [đo] (lượt mê cung của Gọi Thú bị bỏ vì bot không xong):

| Ca | Số lần thử | Bị từ chối |
|---|---|---|
| Lượt thật | 11 | 0 |
| Sửa con số giờ | 27 | 27 |
| Cắt bớt 60 bước, giữ giờ khai | 220 | 220 |
| Lượt của đề khác / đề lạ | 22 | 22 |
| Bản luật cũ | 11 | 11 |
| Khai nghề khác | 11 | 11 |
| **Đổi hướng ở một bước, giữ giờ khai** | 220 | **118** |

Dòng cuối không phải lỗ hổng: 102 lượt kia vẫn tới đích đúng tick đó theo luật chơi, nên giờ trên bảng vẫn đúng. Nếu gói gửi kèm băm trạng thái cuối thì trong một lần thử khác (160 lần), 151 bị bắt và 9 lần còn lại ra đúng cùng một trạng thái, tức lệnh sửa không có tác dụng gì.

Băm cuối dùng để theo dõi, không dùng để từ chối (mục 3.4).

**Không chặn được:** bot bấm đúng luật (US đã loại), và máy chạy chậm cố ý. Game chạy tối đa 6 bước mỗi khung (`MazeScene.ts:108`), nên máy dưới 10 khung mỗi giây thành quay chậm và dễ chơi hơn mà đồng hồ tick không biết.

## 5. Câu 4 · Golden
**Giữ được, không phải sửa bộ sinh mê cung.**
- Đề Rừng thường đã có sẵn đúng 2 cửa khoá: `params.ts`, `locks: 2`. 200 / 200 hạt giống ra đúng 2 cửa [đo].
- Thử trong bản chép: thêm tiền tố riêng `rec:` vào `resolveLevel.ts`, 7 dòng. Golden và bitparity **38 / 38 xanh** [đo].
- Trận Gấu Rêu dùng nguyên `boss:forest`, không đụng mã trùm.
- Chạy cùng lệnh trùm khi dựng riêng và khi dựng sau mê cung: băm cuối trùng nhau, nên AC-DUA-3-4 đạt được nếu hai đường cùng dựng một World trùm mới với hạt giống cố định [đo].

**Phiên bản luật (câu 4 của Mia).** Một bài kiểm phát lại 12 lượt mẫu (6 nghề × mê cung, trùm) và so băm cuối với số ghi trong tệp. Băm đổi mà chưa tăng số phiên bản thì bài đỏ, không ai quên được. Hệ quả: mọi lần đổi số của nghề, quái Rừng, Gấu Rêu hay vật lý đều mở bảng mới và **bảng cũ trống**. Vì vậy chỉ nên bật sau khi đóng băng 1.0.3, và gom các đổi cân bằng vào ít bản.

## 6. Câu 5 · Kho dữ liệu
Dùng chung Redis và tiền tố `mcas_` (`accounts-store.mjs`), xác thực bằng phiên đăng nhập sẵn có. Chỉ đọc mã, chưa gọi máy chủ.

### 6.1 Khoá
| Khoá | Kiểu | Nội dung |
|---|---|---|
| `mcas_kl:<luật>:<bảng>` | bảng xếp | thành viên = ID, điểm = tick × 2³⁶ + giây gửi (bằng giờ thì ai gửi trước đứng trên) |
| `mcas_klx:<luật>:<bảng>` | bảng băm | ID → nghề, hình |
| `mcas_kla:<ID>`, `mcas_kli:<băm IP>`, `mcas_klg` | bộ đếm có hạn | giới hạn gửi theo tài khoản, theo mạng, toàn hệ thống |

- ID chỉ nằm trong kho. Câu trả lời chỉ có giờ, nghề, hình và cờ «là con», do máy chủ tự so.
- **Không lưu dãy lệnh** sau khi kiểm xong. US cho phép giữ, nhưng bản mở đầu không dùng tới, và ít dữ liệu của trẻ hơn thì tốt hơn.
- Bảng của bản luật cũ: đặt hạn 30 ngày rồi tự xoá.

### 6.2 Kích thước [ước]
Khoảng 150 byte mỗi dòng. 2.000 tài khoản (trần hiện nay, `accounts.mjs`) × 6 bảng ≈ 1,8 MB mỗi bản luật. Không cộng vào bộ đếm `mcas_b` của bản lưu.

### 6.3 Số lệnh Redis [tính]
| Việc | Lệnh | Số vòng gọi |
|---|---|---|
| Gửi một lượt, không có kỷ lục mới | khoảng 15 | 3 |
| Gửi một lượt, phá cả 6 bảng | khoảng 27 | 4 |
| Mở một bảng | khoảng 5 | 2 |
| Bố mẹ tắt gửi | 13 | 2 |

Ghi bằng `ZADD LT` (chỉ nhận số nhỏ hơn) nên hai máy gửi cùng lúc không đè lượt nhanh.

### 6.4 Giới hạn gửi
Mỗi tài khoản 10 lượt trong 10 phút và 60 lượt mỗi ngày. Mỗi mạng 40 lượt trong 10 phút, vì cả nhà chung một mạng. Toàn hệ thống **120 lượt phát lại mỗi ngày** nếu đang ở gói Vercel miễn phí: với lượt Cả màn (khoảng 2,3 giây CPU mỗi lượt) là 2,3 giờ mỗi tháng, chừa phần còn lại cho API tài khoản. Gói trả tiền thì nâng. Quá trần: trả 429, máy giữ lượt trong hàng chờ và gửi lại sau.

### 6.5 Xoá
- **Bố mẹ tắt gửi:** thêm lệnh `DELETE` có phiên đăng nhập, xoá ID khỏi 12 khoá của bản luật đang chạy. Các bản luật cũ còn hạn cũng phải xoá.
- **Xoá tài khoản:** hiện **không có** đường xoá tài khoản nào; API chỉ có GET, POST, PUT. Ai xoá tay trong kho thì phải xoá cả dòng kỷ lục.
- `tools/relay/rename-id.mjs` đổi ID nhưng không biết khoá mới: phải sửa cùng thẻ, nếu không dòng kỷ lục thành mồ côi.

## 7. Câu 6 · Chia thẻ
| Thẻ | Việc | Ai | Agent-ngày | Độ tin | Phụ thuộc |
|---|---|---|---|---|---|
| DK-1 | Bộ toán tất định, bọc bước mô phỏng, bài so 3 engine | Dev BE | 1 | 85 % | — |
| DK-2 | Đề `rec:`, bảng dữ liệu bộ đua, bài kiểm phiên bản luật | Dev BE | 1,5 | 80 % | DK-1 |
| DK-3 | Ghi lệnh 3 byte, làm tròn hướng, mốc giờ 6 bảng | Dev BE | 1,5 | 80 % | DK-1 |
| DK-4 | API gửi / xem / xoá, phát lại, kho, giới hạn, gói mã Vercel, `rename-id` | Dev BE | 3 | 70 % | DK-2, DK-3 |
| DK-5 | Màn đua trong `MazeScene`: vào đề, mê cung nối trùm, không lưu, không thưởng, tạm dừng che đề, bóng ma | Dev FE | 3 | 65 % | DK-2, DK-3 |
| DK-6 | Hàng chờ gửi trên máy, công tắc bố mẹ | Dev FE | 1,5 | 75 % | DK-4 |
| DK-7 | Màn chọn, 6 bảng, đồng hồ, kết quả, 10 thẻ có loa | Dev FE | 3,5 | 65 % | DK-5, DK-D |
| DK-8 | Tạo giọng đọc 10 câu | Dev FE | 0,25 | 85 % | câu chốt |
| | **Cộng Dev** | | **15,25** | | |
| DK-D | Thiết kế 4 màn (câu hỏi cho Dom) | Dom | 1,5 | 70 % | — |
| DK-C | Chọn hạt giống đề, cân 6 nghề trong ±15 % | Kane | 1,5 | 50 % | DK-2 |
| DK-T | Test case, E2E, 30 lượt trên iPhone và Android thật | QC, Tester | 2,5 | 60 % | tất cả |
| DK-R | Soát kỹ thuật DK-1, DK-4, DK-5 | Ben | 1 | 80 % | |
| | **Tổng** | | **21,75** | **65 %** | |

**Thứ tự:** DK-1 → thử ngay trên iPhone và Android thật (trước khi viết phần còn lại) → DK-2, DK-3 song song → DK-4 và DK-5 song song → DK-6, DK-7 → DK-C → DK-T. DK-D làm được từ bây giờ.

**Nếu cần bản nhỏ hơn:** tách kỷ lục trên máy (DK-1, 2, 3, 5 và phần màn của DK-7) khỏi bảng chung (DK-4, DK-6). Kỷ lục ghi kèm dãy lệnh từ đầu thì gửi bù lên bảng sau được. Việc này cắt H2 của Harry nên do PO quyết.

**Đụng với 1.0.1 và 1.0.2:**
| Chỗ | Ai cũng sửa | Cách tránh |
|---|---|---|
| `world.ts` và phần còn lại của `src/sim`, trừ `resolveLevel.ts` | #20, #17, #55b, #21 | Đua **không sửa**, nên không chờ nhau |
| `MazeScene.ts` | #55a, #55b, T8 của TECH-101 | DK-5 làm sau khi 1.0.2 gộp |
| Số của nghề, quái Rừng, hệ (#15, #17, #35b, #37) | 1.0.2 | DK-C và bật bảng sau khi đóng băng 1.0.3; làm sớm là phải cân lại và mất bảng |
| `accounts.mjs` | K-991 | DK-4 viết tệp riêng `race-board.mjs`, chỉ dùng lại kho |

DK-1, DK-D làm được song song với 1.0.1 mà không đụng ai.

## 8. Câu 7 · AC không làm được hoặc cần sửa (đề nghị, chưa sửa US)
| # | AC / mục | Vấn đề | Đề nghị |
|---|---|---|---|
| A1 | 2.2 Bộ đua | US không nói **bình máu, bình năng lượng**. Hiện bình đổi máu bé ngoài bước mô phỏng (`MazeScene.ts:1917`) nên phát lại sẽ lệch | Bỏ bình trong đua (giả định của ước công). Muốn có thì là một lệnh trong dãy, +0,5 ngày. **PO quyết** |
| A2 | AC-DUA-3-2 | Bé ngã thì trùm **về ngủ lại** rồi thức lần nữa (`base.ts:567`), giữ một phần máu | Ghi rõ: tính từ lần thức **đầu tiên** của lượt |
| A3 | AC-DUA-2-1, 2.3 | Đứng yên 10 giây mà quái vẫn đi thì bé chờ được thế đẹp, và dãy lệnh dài vô ích | Mô phỏng đứng yên tới lần bấm đầu tiên, ở cả mê cung và phòng trùm. **PO quyết** |
| A4 | AC-DUA-1-6 (±15 %) | Với đồ mẫu cấp 10, không bình, một lượt mỗi nghề trên đề `rec:forest:1`: 92–144 giây, trung vị 114. Cung Thủ −19 %, Sát Thủ +26 %. Ở cả 5 đề thử, Sát Thủ luôn chậm nhất | Chưa đạt sẵn, phải cân riêng trong bảng bộ đua. Nếu cân không nổi thì PO chọn nới ngưỡng hoặc lọc theo nghề. **PO quyết** |
| A5 | AC-DUA-7-1, 2.8 mục 2 | «Sửa dữ liệu thao tác thì từ chối 100 %» không đúng nghĩa đen: sửa một bước có thể vẫn ra một lượt hợp lệ | «Từ chối khi giờ khai khác lần phát lại; giờ trên bảng luôn là giờ máy chủ tính» |
| A6 | AC-DUA-6-3 | Nhân vật đã đăng nhập ở máy khác thì phiên ở máy này hết hiệu lực (`MAX_TOKENS = 1`), lệnh xoá bị 409 | Thêm: nhân vật hết phiên thì xoá ở lần đăng nhập kế tiếp |
| A7 | AC-DUA-4-3 | Một lượt Cả màn có thể giữ kỷ lục của nhiều bảng | «Đúng một lượt cho mỗi bảng; một lượt giữ nhiều bảng chỉ gửi một lần» |
| A8 | 2.5 Phiên bản luật | Mỗi lần đổi cân bằng Rừng hoặc nghề là bảng trống lại | PO xác nhận chấp nhận. **PO quyết** |
| A9 | 2.6 «Không lưu IP» | Giới hạn theo mạng cần băm IP có hạn, như tài khoản đang làm | Ghi: «không lưu IP thô; băm có hạn, tự hết» |
| A10 | AC-DUA-7-2 | Làm được, nhưng cần iPhone và Android thật để chạy 30 lượt | Chốt sớm ai có máy; xem DK-1 |
| A11 | 2.2, số ghi đè | Bản thử có thể ghi đè số của game từ máy (`content/overrides.ts`) | Màn đua dùng số gốc, bỏ ghi đè trên máy |

Các AC còn lại: đọc thấy làm được, chưa thử từng cái.

## 9. Rủi ro
| Rủi ro | Mức | Cách giảm |
|---|---|---|
| iPhone thật lệch với Node | Nặng, khả năng thấp | DK-1 xong là thử máy thật ngay; lùi theo 3.4 |
| Vượt CPU gói Vercel miễn phí làm **cả trang** bị dừng | Nặng, khả năng vừa | trần 120 lượt mỗi ngày; Harry xác nhận gói đang dùng |
| Cân 6 nghề không về ±15 % | Vừa, khả năng cao | A4 |
| Ai đó đổi số mà quên phiên bản luật | Nặng, khả năng thấp | bài kiểm băm ở mục 5 |

## 10. Cách đo lại
Mã thử nằm ở `be188-tmp` trong thư mục tạm của phiên, không vào nhánh nào. `g/` là bản chép `rc/1.0.0` @ `cc09d6a0`. Chạy từ `be188-tmp`:

| Số ở mục | Lệnh | Ghi chú |
|---|---|---|
| (chuẩn bị) | `node p/build.mjs`; `node p/build.mjs min` | gộp mô phỏng thành một tệp |
| 2.1 | `node p/size.mjs` | đề `gen:forest:dua1`, hạt giống `dua1`; trùm `b1` |
| 2.2 | `node p/cpuset.mjs`, rồi `node p/cpu.mjs <0..5>` | 3 lần mỗi lượt |
| 3.1 bộ 1 | `node p/rec-set.mjs`, rồi `node p/cmp.mjs node\|chromium\|webkit` | 48 lượt, 440.228 bước |
| 3.1 bộ 2 | `node p/rec-set2.mjs`, rồi `node p/cmp2.mjs …` | 120 lượt, 948.432 bước: 8 đề `rec:` và 2 trận trùm mỗi nghề, mỗi loại toán 60 lượt |
| 3.2 | `bash m.sh` | đếm bằng `grep` |
| 4 | `node p/fake.mjs`, `node p/fake2.mjs` | |
| 5 | `npx vitest run src/sim/golden/golden.test.ts src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1` trong `g/` | 342 giây |
| 5, 8 (A4) | `node p/diag.mjs` | |

Tải máy trong lúc đo: 61–121. Số CPU đo bằng `cpuUsage` nên ít bị ảnh hưởng; µs mỗi bước ở 3.3 là giờ tường, chỉ để so hai cột với nhau.

## 11. Chưa kiểm
- iPhone, Android thật; Node trên máy x64 của Vercel; bản xem trước Vercel; gói Vercel và hạn mức Redis đang dùng.
- Dãy lệnh của bé thật.
- Lượt dài hơn 14.000 bước khi so engine.
- Bóng ma, giao diện, tạm dừng: chỉ đọc mã hoặc US, chưa dựng thử.
- Bot không có bình và đôi khi kẹt: lượt Gọi Thú ở `dua1` không xong sau 10 phút. Giờ ở A4 chỉ là một lượt mỗi ô, không thay phép đo 20 lượt của Kane.

## Tư duy phía sau
Nguồn: mã `cc09d6a0`, US v1.00, tài liệu giới hạn của Vercel. Câu 2 quyết định cả chế độ nên tôi đo trước, rồi mới thiết kế. Đổi `Math.hypot` trong 224 chỗ sẽ đụng golden và đụng mọi thẻ 1.0.x; bọc quanh bước mô phỏng cho cùng kết quả mà không đụng ai. Giả định lớn: không có bình trong đua, CPU Vercel chậm gấp 3 máy đo. Độ tin: câu 1–4 khoảng 85 %, ước công 65 %.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | K-260101-188: bản đầu, trả lời 7 câu, 12 thẻ | (Tech Lead) Ben |
