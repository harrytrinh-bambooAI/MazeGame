Phiên bản: v1.01 · 2027-01-02

# Đua Kỷ Lục · Luật chơi, User Story và AC

Thẻ K-260101-182 · (PO) Mia (PO-1) · quyết định: PD-996..1005 và PD-1011..1018 (TẠM) · v1.01 sửa theo `Docs/tech/TECH-DUA-KY-LUC.md` v1.00 của Ben (K-260101-194) · chỉ tài liệu, chưa sửa mã, chưa chạy test.

## 0. Nguồn, mục tiêu, phạm vi

**Lời Harry (02/01/2027, nguyên văn):**
- H1: «Bổ sung thêm màn đua xem ai phá được kỷ lục (theo thời gian vượt maze, theo phòng, theo cả stage boss, theo hạ boss), để thi kỹ năng của nhau.»
- H2: «Đua sẽ là lưu kỷ lục người chơi, và submit lên chung tất cả có thể vượt qua.»
- H3: «Các note, lưu ý, chú ý sẽ được thông tin qua icon Speaker/Loa.»

**Mã đọc** (`origin/rc/1.0.0` @ `793fcfd7`, chỉ đọc): `src/domain/race.ts`, `src/app/raceStore.ts`, `src/ui/race.tsx`, `src/ui/readAloud.tsx`, `src/sim/ghost.ts`, `src/sim/maze/race.ts`, `src/sim/maze/generate.ts`, `src/sim/bossArenas.ts`, `src/sim/boss/base.ts`, `src/sim/world.ts`, `src/domain/story/bossDifficulty.ts`, `tools/relay/accounts.mjs`. Tài liệu (`origin/docs/us-093` @ `22cba880`): `US-102-CHON-CHE-DO.md`, `PO-DECISIONS.md`, `PLAN-100-103.md`.

**Mục tiêu.** Bé so tay nghề với mọi bé khác trên cùng một đề, cùng một bộ sức mạnh: phá được kỷ lục nhờ chơi khéo hơn, không nhờ cày nhiều hơn.

**Đo thế nào** (đọc từ kho bảng của máy chủ sau phát hành; mốc nền hôm nay là 0 vì chưa có): số bé gửi ít nhất một kỷ lục; số bé tự phá kỷ lục của mình ít nhất một lần (mục tiêu ≥ một nửa số bé đã gửi, mức tối thiểu chấp nhận 1/3); 0 kỷ lục giả bị phát hiện trên bảng. Không đo thời lượng chơi, không đo chuỗi ngày.

**Luật thay.** Câu «không bảng xếp hạng chung, không so bì» (ghi ở đầu `src/ui/race.tsx`, `src/app/raceStore.ts`) được Harry thay **riêng cho chế độ này** (H2). Mọi luật an toàn trẻ em khác giữ nguyên: không dữ liệu cá nhân, không chat chữ, không may rủi, không ép nạp tiền, không streak, không đếm ngược gây áp lực.

**Ba màn đua đang có** (🏁 Đường đua, ⚡ Hành lang bẫy, 🛤️ Xe mỏ, ⏱ Nhanh) **giữ nguyên y như cũ**, kỷ lục vẫn chỉ trên máy.

## 1. Bản mở đầu nhỏ nhất và phần làm sau (PD-1017)

| | Bản mở đầu (1.1.0, phải có đủ mới bật) | Đợt sau (không chặn 1.1.0) |
|---|---|---|
| Đề thi | Rừng, 1 đường mê cung cố định + Gấu Rêu mức Vừa | 4 vùng còn lại; thêm đường |
| Kiểu thi (H1) | Đủ 4 kiểu, không lùi kiểu nào | — |
| Bảng (H2) | 6 bảng: 🗺️ Mê cung · 🚪1 · 🚪2 · 🚪3 · 👑 Hạ trùm · 🏆 Cả màn | lọc theo nghề |
| Chơi | Một bé một lượt; nút 🏆 Cả màn và 👑 Chỉ trùm | bóng ma của chính mình; bóng ma người đứng đầu; nhiều bé cùng lúc |
| Thưởng | Màn kết quả: thời gian + số giây nhanh hơn chính mình | ⭐1–3 theo mốc chuẩn; 👑 ở dòng đầu bảng |
| Đổi luật đua | Bảng mới + thẻ L10; kỷ lục cũ vẫn giữ trên máy | màn xem lại kỷ lục luật cũ (lúc ra mắt chưa có luật cũ nào) |
| Loa (H3) | 10 thẻ L1–L10 | — |

**Ngày công theo số của Ben (TECH mục 7, độ tin chung 65 %):**

| Phần | Thẻ của Ben | Agent-ngày |
|---|---|---|
| A. Đua trên máy: đủ 4 kiểu, giờ 6 mốc | DK-1 1 · DK-2 1,5 · DK-3 1,5 · DK-5 3 · DK-7 3,5 · DK-8 0,25 · DK-D 1,5 | 12,25 |
| B. Bảng chung (H2) | DK-4 3 · DK-6 1,5 | 4,5 |
| C. Công bằng và kiểm, trước khi bật bảng | DK-C 1,5 · DK-T 2,5 · DK-R 1 | 5 |
| **Cộng** | 12 thẻ (Dev 15,25) | **21,75** |

- **Không cắt được nhiều.** A + B + C đều cần để đúng lời Harry và không có bảng rác. Những thứ ở cột «Đợt sau» nằm bên trong DK-5 và DK-7; Ben chưa tách ngày công riêng nên **chưa trừ** vào 21,75. Mức giảm dự kiến nhỏ; chờ Ben tách khi chia thẻ.
- Không đề nghị lùi ba bảng phòng: chúng là ba mốc giờ trên cùng một lượt (đọc từ cách chia thẻ; Ben chưa ước riêng).
- **Thứ tự làm** (cùng một bản, không phải hai lần phát hành): DK-1 và thử máy thật → phần A chơi được trên máy → phần B → phần C → bật bảng. DK-1 và DK-D làm song song 1.0.1 được; phần còn lại sau deploy 1.0.3 (PD-1004), DK-5 sau khi 1.0.2 gộp.

## 2. Luật chơi

### 2.1 Vào đua
Màn chọn đường hiện có (`RaceHub` trong `src/ui/race.tsx`) (mở bằng nút 🏁 Đua ở màn Hành trình) thêm chỗ vào 🏆 **Đua Kỷ Lục**, hiện ở mọi vùng đang chọn và mở đề Rừng (Dom quyết vị trí). Mọi bé vào được, không cần mở khoá. Hai nút chạy: 🏆 **Cả màn** và 👑 **Chỉ trùm**. Chỉ chơi một mình; đang ở trong phòng chơi chung thì không có nút.

### 2.2 Bộ đua chung (PD-997)
- Nghề và hình bé: của nhân vật đang chơi. Muốn đua nghề khác thì đổi nghề như thường.
- Mọi bé cùng cấp (mặc định cấp 10, trần của Rừng), đồ thường đúng cấp theo nghề, cùng bộ chiêu mặc định của nghề.
- Không dùng: **bình máu, bình năng lượng** (không có nút bình, không tự uống, bình trong balo không mất; chiêu nghề như của Dược Sĩ vẫn dùng) (PD-1011), số ghi đè thử nghiệm trên máy (`content/overrides.ts`), đồ trong balo, đồ bộ, thiên phú, thú cưng đi theo, đồ thưởng thành tích, lệnh gian lận, vật phẩm buff rơi ngẫu nhiên. (Thú gọi bằng chiêu của Gọi Thú là chiêu nghề nên vẫn dùng.)
- Số cụ thể nằm trong một bảng dữ liệu riêng (Ben đặt tên); không đổi số của game thường.

### 2.3 Bốn kiểu thi (PD-996)
Đồng hồ đếm bằng **tick mô phỏng** (không dùng giờ máy), đếm **lên**, hiện tới phần mười giây (`fmtRaceMs` trong `src/domain/race.ts`). **Trước lần bấm đầu tiên (đi, đánh, chiêu, lướt), cả mô phỏng đứng yên**: quái, trùm, bẫy không nhúc nhích, ở cả đề mê cung và phòng trùm (PD-1012).

| Kiểu | Bắt đầu | Dừng | Tính là một lượt khi |
|---|---|---|---|
| 🗺️ Vượt mê cung | tick đầu tiên bé bấm đi hoặc bấm đánh | bé tới cổng ra | tới cổng ra |
| 🚪 Theo phòng (1, 2, 3) | phòng 1: như trên; phòng k: lúc cửa khoá thứ k−1 mở | lúc cửa khoá thứ k mở; phòng 3: tới cổng ra | phòng đó xong; bỏ dở phòng sau vẫn giữ phòng trước |
| 👑 Hạ trùm | tick trùm thức **lần đầu** trong lượt (rời `dormant`, `src/sim/boss/base.ts`); trùm ngủ lại rồi thức không đặt lại đồng hồ | tick trùm sang `defeated` (đã thanh tẩy) | trùm được thanh tẩy |
| 🏆 Cả màn (cả stage boss) | như Vượt mê cung | trùm thanh tẩy; giờ = giờ mê cung + giờ trong phòng trùm (từ tick bấm đầu tiên trong phòng) | xong cả hai trong một lượt liền |

- «Phòng» là một chặng mê cung ngăn bởi cửa khoá (`lockEdges` trong `src/sim/maze/generate.ts`). Đề đua có đúng 2 cửa khoá, tức 3 phòng.
- Nút 🏆 Cả màn: ra cổng mê cung là vào thẳng phòng trùm, máu và năng lượng đầy. Một lượt có thể phá cả 6 bảng.
- Nút 👑 Chỉ trùm: vào thẳng phòng trùm; tính vào cùng bảng 👑 Hạ trùm.

### 2.4 Ngã, tạm dừng, rớt mạng, tắt app
| Chuyện xảy ra | Xử lý |
|---|---|
| Bé ngã | Quay về dấu an toàn như chơi một mình hiện nay (quái, trùm về chỗ); đồng hồ chạy tiếp; lượt vẫn tính. Không trừ thêm giờ |
| Lượt dài hơn 10 phút (36.000 tick) | Chơi tiếp bình thường, không đếm ngược, không báo; giờ chỉ lưu trên máy, không gửi lên bảng |
| Tạm dừng, mở bản đồ, chuyển sang app khác | Mô phỏng dừng, đồng hồ dừng; màn Tạm dừng che đề; lượt vẫn tính. Ẩn tab thì tự Tạm dừng |
| Rớt mạng | Không ảnh hưởng lượt; gửi sau (2.7) |
| Tắt app, tải lại, bỏ về Làng | Lượt bỏ (không lưu lượt dở, như `isShortRun`); phòng đã xong trước đó vẫn được ghi |

### 2.5 Đề thi (PD-998)
Một đề **cố định, không đổi theo kỳ**, cùng hạt giống cho mọi bé. Bảng gắn với **phiên bản luật đua**: chỉ khi một bản cập nhật làm đổi đề, bộ đua hoặc cách mô phỏng (kể cả số của nghề, quái Rừng, Gấu Rêu, vật lý) thì tăng phiên bản luật, **cả 6 bảng bắt đầu lại** (PD-1014). Một bài kiểm phát lại lượt mẫu bắt được mọi lần đổi mà quên tăng số. Các đổi cân bằng được gom vào ít bản nhất; ghi chú phát hành cho bố mẹ nói rõ bảng bắt đầu lại. Lần đầu mở Đua Kỷ Lục sau khi đổi luật, bé thấy thẻ L10 một lần (không hiện ở chỗ khác). Kỷ lục cũ vẫn giữ trên máy. Lịch sử đề thường (`src/sim/golden/*`) không đụng.

### 2.6 Bảng chung và nhận diện (PD-999)
- Mỗi bảng hiện **5 dòng đầu**; dưới là dòng **CON** (kỷ lục của bé) và **mốc kế tiếp** (kỷ lục gần nhất nhanh hơn bé: «còn 3.2 giây»).
- Ngoài 5 dòng đầu: không hiện số hạng, không hiện tổng số người, không có «cuối bảng».
- Mỗi dòng: hình nhân vật + icon nghề + thời gian + hạng (1–5). **Không tên, không ID.** Dòng của bé có viền và chữ CON.
- Mỗi nhân vật chỉ một dòng mỗi bảng (lượt nhanh nhất). Bằng giờ thì ai gửi trước đứng trên.
- Góc phụ huynh (`src/ui/parentCorner.tsx`) có công tắc **Gửi kỷ lục lên bảng chung**, mặc định BẬT. Tắt: không gửi, xoá các dòng của nhân vật trên máy này khỏi bảng ở lần có mạng kế tiếp; bé vẫn xem bảng và vẫn có kỷ lục trên máy.
- Máy chủ chỉ giữ: kỷ lục, nghề, giới hình, dữ liệu để kiểm lượt. ID đăng nhập không bao giờ xuất hiện trong dữ liệu bảng trả về (ID là chìa vào tài khoản, chữ đầu lấy từ tên). Không lưu IP thô; chỉ băm IP có hạn (tự hết trong 24 giờ) để giới hạn gửi. Không lưu dãy thao tác sau khi kiểm xong.

### 2.7 Chơi không mạng và kỷ lục cũ (PD-1000)
- Kỷ lục luôn ghi trên máy trước. Chưa gửi được thì xếp hàng chờ: mỗi bảng chỉ giữ lượt nhanh nhất; tự gửi khi có mạng hoặc khi mở game; không hạn chót, không báo lỗi đỏ.
- Bé chưa có ID tài khoản: kỷ lục nằm trên máy, gửi khi đã có ID.
- Lượt thuộc phiên bản luật cũ: không lên bảng mới, vẫn giữ trên máy.
- Kỷ lục của ba màn đua đang có (`mca.race.v1`): **giữ nguyên, không chuyển, không gửi lên** (chúng chạy bằng đồ và cấp riêng của từng bé, không so được).

### 2.8 Chống thời gian giả (PD-1001, PD-1015)
1. Máy chủ **phát lại cả lượt** từ hạt giống và dãy thao tác, tự tính giờ và ghi **số của mình** lên bảng. Giờ máy bé gửi chỉ để so. Mọi lượt phá kỷ lục của chính bé đều được phát lại.
2. Từ chối 100 %: giờ khai khác giờ phát lại; lượt của đề khác; khai nghề khác; phiên bản luật cũ; bật gian lận.
3. Phải nhận 100 % lượt thật của bộ thử trên Safari iOS, Chrome Android và trình duyệt máy tính.
4. Bị từ chối: bé không thấy cảnh báo gian lận; kỷ lục vẫn trên máy, dòng đó không lên bảng.
5. Gói gửi kèm băm trạng thái cuối, **chỉ để theo dõi** (ghi số lượt «giờ đúng mà băm khác» theo loại trình duyệt), không dùng để từ chối.
6. **Đã biết và chấp nhận, nói bằng lời thường:** máy chủ biết chắc «dãy bấm này cho ra giờ này», không biết ai bấm và bấm lúc nào. Người rành máy có thể tập đi tập lại ngoài game, ghép ra một dãy bấm hoàn hảo hoặc cho máy bấm hộ, và dòng đó vẫn được nhận. Hậu quả: có thể có một giờ đầu bảng mà bé chơi tay không vượt nổi. Máy quá yếu (dưới 10 khung/giây) chạy chậm nên cũng dễ chơi hơn mà đồng hồ tick không biết.

### 2.8b An toàn với mọi gói Vercel (PD-1018)
Chưa biết dự án đang ở gói nào, nên luật đặt theo gói miễn phí (4 giờ CPU/tháng; vượt thì Vercel có thể dừng cả trang).

| Trần | Số mặc định | Vượt thì |
|---|---|---|
| Toàn hệ thống | 120 lượt phát lại mỗi ngày | Máy chủ trả 429, **không** phát lại |
| Mỗi tài khoản | 10 lượt / 10 phút và 20 lượt / ngày | như trên |
| Mỗi mạng (cả nhà chung) | 40 lượt / 10 phút | như trên |
| Tải bảng | mỗi máy, mỗi bảng: tối đa 1 lần / 60 giây | dùng bản vừa tải |

- Bị 429: kỷ lục **xếp hàng trên máy**, thử lại ở lần mở game sau hoặc sau ít nhất 1 giờ; không mất, không báo lỗi đỏ; bé thấy thẻ L8.
- Trần được đếm **trước** khi phát lại. Số trần nằm ở cấu hình máy chủ; chỉ nâng sau khi Harry xác nhận gói.
- Trước khi bật bảng: đo CPU một lượt Cả màn trên bản xem trước Vercel (s giây); trần ngày = số nhỏ hơn giữa 120 và phần nguyên của 9000 / (30 × s), tức phát lại tối đa 2,5 giờ CPU mỗi tháng.
- Trần này chỉ giữ phần của Đua Kỷ Lục; không bảo đảm được lượt truy cập khác của cả trang.

### 2.9 Một mình, bóng ma (PD-1002)
Một bé một lượt. Bản mở đầu **không có bóng ma** (PD-1017). Đợt sau: bóng ma **của chính bé** trong mê cung (cách ghi `GhostRecorder` trong `src/sim/ghost.ts`); phòng trùm không bóng ma.

### 2.10 Thưởng (PD-1003)
Bản mở đầu: màn kết quả hiện thời gian và số giây nhanh hơn chính mình. Đợt sau, chỉ trang trí: ⭐1–3 theo mốc chuẩn cố định (cùng cách chia `raceMedal`), 👑 cạnh dòng đầu bảng (PD-1017). Lượt đua **không** cho EXP, vàng, đồ, điểm thú, tem album, tiến độ nhiệm vụ. Không nhiệm vụ đua hằng ngày, không mùa giải có hạn, không thông báo «con bị vượt».

## 3. Lời đọc qua nút loa (PD-1005)

Mọi lưu ý, chú ý của chế độ là một thẻ ngắn: icon + vài chữ + nút 🔊 (`SpeakButton` trong `src/ui/readAloud.tsx`). Chạm thì đọc, chạm lại thì dừng; công tắc «Đọc to» bật thì tự đọc khi thẻ hiện.

| Mã | Khi nào | Câu đọc |
|---|---|---|
| L1 | Mở màn Đua Kỷ Lục | Ai cũng dùng sức mạnh giống nhau, không dùng bình. Con chạy khéo thì phá được kỷ lục. |
| L2 | Thẻ cạnh nút 🏆 Cả màn (không thêm bước bấm) | Qua ba phòng rồi gặp Gấu Rêu. Đồng hồ chạy khi con bắt đầu đi. |
| L3 | Thẻ cạnh nút 👑 Chỉ trùm (không thêm bước bấm) | Gấu Rêu thức dậy là đồng hồ chạy. Con thanh tẩy Gấu Rêu nhé. |
| L4 | Màn Tạm dừng khi đang đua | Đồng hồ đang nghỉ. Con bấm chơi tiếp khi sẵn sàng. |
| L5 | Bỏ lượt | Dừng bây giờ thì lượt này không tính. Phòng đã qua vẫn được ghi. |
| L6 | Có kỷ lục mới của mình | Con vừa chạy nhanh hơn chính mình. Giỏi lắm! |
| L7 | Mở bảng | Đây là năm bạn nhanh nhất. Dòng có chữ Con là của con. |
| L8 | Chưa gửi được (không mạng hoặc máy chủ đang đầy lượt) | Kỷ lục của con đang chờ gửi. Game sẽ gửi giúp con sau. |
| L9 | Bố mẹ đã tắt gửi | Kỷ lục của con được giữ trên máy này. |
| L10 | Lần đầu mở Đua sau khi đổi phiên bản luật | Đường đua đã đổi, nên bảng bắt đầu lại. Ai cũng chạy từ đầu. Con chạy thử nhé. |

## 4. User Story và AC

Chung cho mọi AC giao diện: ở 667×375 (chừa dưới 21 px) và 932×430 không cuộn dọc, mọi nút ≥ 44 × 44 px, nằm trong `--sa-*`.

### DUA-1 · Vào đua với bộ sức mạnh chung
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-1-1 | Nhân vật mới tinh, mở màn chọn đường (🏁 Đua) | Thấy 🏆 Đua Kỷ Lục; tối đa 2 chạm từ đó tới lúc đứng trong đề | e2e |
| AC-DUA-1-2 | Hai nhân vật cùng nghề, một cấp 1 tay trắng, một cấp 40 đồ đầy đủ, cùng bắt đầu lượt | Máu, công, thủ, tốc độ, chiêu trong lượt giống hệt nhau | vitest |
| AC-DUA-1-3 | 84 lượt mẫu đủ 6 nghề, mê cung và trùm, phát lại ở Node, Chromium, WebKit bằng bộ toán tất định | Băm trạng thái cuối và giờ cả 6 mốc trùng 84/84 ở cả ba nơi | vitest + Playwright |
| AC-DUA-1-4 | Xong hoặc bỏ một lượt đua | Bản lưu nhân vật (EXP, vàng, đồ, cờ, album, thú) không đổi byte nào; lượt mê cung dở của bé vẫn còn | vitest + e2e |
| AC-DUA-1-5 | Đang ở trong phòng chơi chung | Không có nút vào đua | e2e |
| AC-DUA-1-6 | Trước khi bật bảng chung: mỗi nghề đang mở chạy 20 lượt Cả màn bằng bộ đua, đề đua thật, 20 hạt giống bot khác nhau | Đạt cả ba: (a) mỗi nghề xong ≥ 18/20 lượt trong 10 phút, ghi số lượt không xong; (b) trung vị mỗi nghề ở 🗺️, 👑, 🏆 lệch ≤ ±15 % so với trung vị của các trung vị nghề (🚪1–3 chỉ ghi); (c) trung vị mê cung chung 60–180 giây. Sau khi Kane cân: còn lệch 15–20 % thì ghi nhận và bật; trên 20 % thì **chưa bật bảng chung**, quay lại PO (PD-1013) | mô phỏng (Kane) |
| AC-DUA-1-7 | Cờ Đua Kỷ Lục tắt | Game y như bản trước; golden và bitparity 0 khác biệt | golden |
| AC-DUA-1-8 | Nhân vật đang bật «tự uống», balo có bình, chạy một lượt đua và để máu xuống thấp | Không có nút bình; không bình nào được uống; số bình trong balo trước và sau bằng nhau | vitest + e2e |
| AC-DUA-1-9 | Máy có số ghi đè thử nghiệm | Lượt đua dùng số gốc; giờ phát lại trên máy chủ bằng giờ trên máy | vitest |
| AC-DUA-1-10 | Trước khi bật bảng chung: Tester chơi tay mỗi nghề ≥ 3 lượt Cả màn trên điện thoại | Bảng giờ từng nghề được gửi PO; nghề có trung vị lệch > 25 % so với trung vị chung thì PO quyết trước khi bật | Tester |

### DUA-2 · Đua cả màn: mê cung, từng phòng, trùm
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-2-1 | Vào đề, đứng yên 10 giây rồi đi; làm y vậy ở phòng trùm | 10 giây đó đồng hồ 0:00.0, vị trí mọi quái, trùm, bẫy không đổi, không lệnh nào được ghi vào dãy; đồng hồ chạy từ tick bấm đầu tiên | vitest + e2e |
| AC-DUA-2-2 | Mở cửa khoá 1, cửa khoá 2, tới cổng | Giờ phòng 1 + 2 + 3 = giờ mê cung (lệch 0 tick) | vitest |
| AC-DUA-2-3 | Qua cửa 1 rồi bỏ về Làng | Bảng Phòng 1 có lượt; Phòng 2, 3, Mê cung, Cả màn không đổi | e2e |
| AC-DUA-2-4 | Ra cổng ở lượt Cả màn | Giờ mê cung được ghi ngay; vào phòng Gấu Rêu với máu và năng lượng đầy | e2e |
| AC-DUA-2-5 | Thanh tẩy trùm | Giờ Cả màn = giờ mê cung + giờ phòng trùm; thời gian chuyển màn không tính | vitest |
| AC-DUA-2-6 | Bé ngã trong mê cung hoặc trận trùm | Quay về dấu an toàn, đồng hồ không dừng và không đặt lại, lượt vẫn được ghi khi xong | vitest |
| AC-DUA-2-7 | Tạm dừng 60 giây rồi chơi tiếp | Giờ không tăng trong lúc dừng; đề bị che | e2e |
| AC-DUA-2-8 | Tải lại trang giữa lượt | Về màn chọn; không có nút chơi tiếp lượt đua; phòng đã xong vẫn còn | e2e |
| AC-DUA-2-9 | (Đợt sau, không chặn 1.1.0) Đã có một lượt hoàn thành, chạy lượt nữa | Bóng ma của chính bé chạy trong mê cung, không va chạm | e2e + ảnh |

### DUA-3 · Đua hạ trùm
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-3-1 | Bấm 👑 Chỉ trùm | Vào phòng Gấu Rêu mức Vừa bằng bộ đua, bất kể bé đã mở mức nào (`bossDiffFor` không áp) | e2e |
| AC-DUA-3-2 | Trùm còn ngủ; sau đó bé ngã để trùm ngủ lại rồi đánh tiếp | Đồng hồ 0:00.0 tới lần thức đầu tiên; chạy liền từ đó tới tick `defeated`, không đặt lại khi trùm ngủ lại | vitest |
| AC-DUA-3-3 | Thanh tẩy trùm | Chỉ bảng 👑 đổi; không hiện chọn 1 trong 3 quà, không thưởng | e2e |
| AC-DUA-3-4 | Cùng dãy thao tác trong phòng trùm, chạy qua Chỉ trùm và qua đoạn trùm của Cả màn | Giờ hạ trùm bằng nhau | vitest |

### DUA-4 · Lưu và gửi kỷ lục
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-4-1 | Xong lượt nhanh hơn kỷ lục của mình | Màn kết quả hiện thời gian và số giây nhanh hơn; ghi trên máy trước khi gửi | e2e |
| AC-DUA-4-2 | Có mạng, có ID, công tắc bật, chưa chạm trần | Trong 10 giây trên máy chủ cục bộ, dòng CON ở bảng đúng bằng giờ trên máy | e2e |
| AC-DUA-4-3 | Không mạng, phá kỷ lục 3 lần cùng một bảng, rồi có mạng lại | Tự gửi; mỗi bảng đúng một lượt (nhanh nhất); một lượt giữ nhiều bảng chỉ gửi một lần | e2e |
| AC-DUA-4-4 | Đóng app khi còn lượt chờ, mở lại khi có mạng | Lượt được gửi | e2e |
| AC-DUA-4-5 | Lượt chờ thuộc phiên bản luật cũ; mở Đua Kỷ Lục hai lần | Không gửi; kỷ lục trên máy còn; thẻ L10 hiện đúng một lần; cả 6 bảng mới trống, mỗi bảng có nút ▶ chạy thử | vitest + e2e |
| AC-DUA-4-6 | Máy có sẵn kỷ lục `mca.race.v1` | Sau cập nhật vẫn y nguyên; không dòng nào được gửi | vitest |

### DUA-5 · Bảng chung
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-5-1 | Bảng có 8 nhân vật, bé đứng thứ 7 | Thấy đúng 5 dòng đầu, dòng CON, mốc kế tiếp (giờ người thứ 6) và số giây còn thiếu; không có số «7», không có «8» | e2e + ảnh |
| AC-DUA-5-2 | Bé trong 5 dòng đầu | Dòng của bé viền sáng + chữ CON; phân biệt được khi không nhìn màu | e2e + ảnh |
| AC-DUA-5-3 | Bé chưa có lượt ở bảng đó | Thấy 5 dòng đầu và nút ▶ chạy thử; không có dòng trống mang hạng | e2e |
| AC-DUA-5-4 | Đọc dữ liệu máy chủ trả về cho bảng và dữ liệu trong kho | Câu trả lời không có tên, ID, mã đăng nhập, IP hay khoá nào dẫn về tài khoản; kho không có IP thô, băm IP có hạn ≤ 24 giờ, không còn dãy thao tác sau khi kiểm | vitest hợp đồng |
| AC-DUA-5-5 | Một nhân vật gửi 2 lượt cùng bảng | Bảng có 1 dòng của nhân vật đó, là lượt nhanh hơn | vitest |
| AC-DUA-5-6 | Đổi giữa 6 bảng | Mỗi bảng tới được trong 1 chạm, có icon riêng | e2e |
| AC-DUA-5-7 | Không mạng, mở bảng | Hiện bảng lần tải gần nhất kèm 📵; chưa từng tải thì chỉ dòng CON; không màn trắng, không lỗi | e2e |

### DUA-6 · Bố mẹ tắt gửi
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-6-1 | Mở Góc phụ huynh | Có công tắc «Gửi kỷ lục lên bảng chung», mặc định BẬT, kèm một câu nói rõ gửi gì: thời gian, nghề, hình nhân vật, thao tác trong lượt; không tên | e2e |
| AC-DUA-6-2 | Tắt, rồi phá kỷ lục | 0 yêu cầu gửi lượt rời máy; kỷ lục trên máy vẫn ghi | e2e đo mạng |
| AC-DUA-6-3 | Tắt khi đã có dòng trên bảng, máy có mạng | Trong 10 giây (máy chủ cục bộ) mọi dòng của các nhân vật còn phiên trên máy biến khỏi mọi bản luật còn hạn; nhân vật hết phiên (đã đăng nhập ở máy khác) xoá ở lần đăng nhập kế tiếp trên máy này; không mạng thì xoá ở lần có mạng kế tiếp | e2e |

### DUA-7 · Không nhận thời gian giả
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-7-1 | Gửi: giờ khai bị sửa; đề khác; khai nghề khác; luật cũ; bật gian lận; dãy bị cắt 60 bước | Từ chối 100 %, bảng không đổi. Dãy sửa một bước mà phát lại vẫn ra đúng giờ khai thì được nhận (2.8 mục 6) | vitest máy chủ |
| AC-DUA-7-2 | Gửi lại lượt thật của bộ thử (≥ 30 lượt, đủ nghề, đủ 3 loại trình duyệt) | Nhận 30/30, thời gian trên bảng bằng thời gian máy | e2e + máy thật |
| AC-DUA-7-3 | Một tài khoản gửi lượt thứ 11 trong 10 phút, hoặc thứ 21 trong ngày; một mạng gửi lượt thứ 41 trong 10 phút | 429, không phát lại; máy giữ lượt; bé không thấy lỗi đỏ | vitest |
| AC-DUA-7-4 | Đặt trần toàn hệ thống = 1, gửi 2 lượt của 2 tài khoản, rồi đặt lại trần | Lượt 2 nhận 429, nằm trong hàng chờ, thấy thẻ L8; sau khi có trần, mở lại game thì lên bảng đúng giờ, không mất | vitest + e2e |
| AC-DUA-7-5 | Trước khi bật bảng chung | Có số CPU một lượt Cả màn đo trên bản xem trước Vercel và trần ngày tính theo 2.8b; 30 lượt thật của AC-DUA-7-2 có ít nhất 1 iPhone và 1 Android thật | biên bản đo |

### DUA-8 · Lưu ý qua nút loa
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-8-1 | Mỗi tình huống L1–L10 | Thẻ có icon + chữ ngắn + nút 🔊; chạm đọc đúng câu, chạm lại dừng, không chồng tiếng | e2e |
| AC-DUA-8-2 | Máy không có giọng Việt | Nút hiện 🔇 hoặc ẩn như `SpeakButton` hiện nay; icon + chữ vẫn đủ hiểu; không lỗi | e2e |
| AC-DUA-8-3 | Đang chạy đề | Không thẻ nào tự bật che đề hay chặn điều khiển | e2e |

## 5. Ngoài phạm vi
Đua nhiều bé cùng lúc; chat, lời nhắn, biểu cảm; tên trên bảng; bảng theo bạn bè, theo trường, theo nơi ở; thưởng có sức mạnh; mùa giải, đề xoay theo kỳ; đổi ba màn đua đang có; áp nút loa cho phần còn lại của game.

## 6. Kết luận 11 điểm của Ben và câu hỏi còn mở

| # | Ben nêu | Kết luận PO | Sửa ở |
|---|---|---|---|
| A1 | US không nói bình máu, năng lượng | **Nhận**: không có bình trong đua | 2.2, L1, AC-DUA-1-8 (PD-1011) |
| A2 | Trùm ngủ lại khi bé ngã | **Nhận**: tính từ lần thức đầu tiên | 2.3, AC-DUA-3-2 |
| A3 | Đứng yên chờ thế đẹp | **Nhận**: mô phỏng đứng yên tới lần bấm đầu | 2.3, AC-DUA-2-1 (PD-1012) |
| A4 | ±15 % giữa nghề chưa đạt sẵn | **Sửa khác**: giữ một bảng chung và mốc ±15 %, không lọc nghề; đo đủ 20 lượt + chơi tay trước khi bật; quá 20 % thì chưa bật | AC-DUA-1-6, 1-10 (PD-1013) |
| A5 | «Sửa thao tác thì từ chối 100 %» không đúng nghĩa đen | **Nhận**: từ chối khi giờ khai khác giờ phát lại | 2.8, AC-DUA-7-1 (PD-1015) |
| A6 | Phiên hết hiệu lực nên không xoá được | **Nhận** | AC-DUA-6-3 (PD-1016) |
| A7 | Một lượt giữ nhiều bảng | **Nhận** | AC-DUA-4-3 (PD-1016) |
| A8 | Đổi cân bằng là bảng trống | **Nhận**: chấp nhận, gom đổi, báo bé bằng L10, bố mẹ bằng ghi chú phát hành | 2.5, L10, AC-DUA-4-5 (PD-1014) |
| A9 | Giới hạn theo mạng cần băm IP | **Nhận**, thêm hạn 24 giờ | 2.6, AC-DUA-5-4 (PD-1016) |
| A10 | Cần iPhone, Android thật | **Sửa khác**: giữ AC-DUA-7-2; chưa qua máy thật thì chưa bật bảng | AC-DUA-7-5 (PD-1016), câu hỏi H-b |
| A11 | Số ghi đè trên máy | **Nhận**: đua dùng số gốc | 2.2, AC-DUA-1-9 (PD-1016) |

**Câu cho Harry** (không trả lời thì dùng mặc định):
- H-a. Trang đang ở gói Vercel nào, miễn phí hay trả tiền? Mặc định: coi là miễn phí, trần 120 lượt gửi mỗi ngày.
- H-b. Anh có iPhone và máy Android thật để chạy thử khoảng 30 lượt không, ai cầm? Mặc định: chưa có máy thật thì chưa bật bảng chung, đua trên máy vẫn làm tiếp.
- H-c. Công tắc «Gửi kỷ lục lên bảng chung» mặc định BẬT (bảng chỉ có hình, nghề, giờ; không tên). Anh đồng ý không? Mặc định: BẬT (PD-999).

**Dom:**
1. Chỗ vào 🏆 trong màn chọn đường, hai nút 🏆 / 👑.
2. Bảng 5 dòng + CON + mốc kế tiếp, 6 bảng đổi bằng icon, vừa 667×375.
3. Đồng hồ trong lượt (giờ phòng vừa qua hiện ngắn, không che đường), màn kết quả, thẻ lưu ý có 🔊.
4. Hình nhận diện trên dòng bảng: hình nhân vật + nghề có đủ nhận ra dòng của mình không.

## 7. Đề xuất, chưa làm
- (Đợt sau đã xếp ở mục 1.) Bóng ma người đứng đầu bảng để bé xem cách đi.
- Bé chọn một «huy hiệu đua» 2 icon từ danh sách có sẵn để bạn bè nhận ra nhau mà không cần tên.
- Nút 🔊 cho mọi lưu ý trong toàn game (nếu H3 có ý rộng hơn chế độ này).
- Bảng riêng cho gia đình / trong phòng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Tạo: luật, 8 story, lời đọc, câu hỏi (K-260101-182, PD-996..1005) | Mia (PO-1) |
| v1.01 | 2027-01-02 | Theo TECH của Ben: kết luận 11 điểm; không bình; đứng yên tới lần bấm đầu; cổng cân bằng nghề trước khi bật bảng; bảng bắt đầu lại; luật chống giả và trần gói Vercel; bản đầu bỏ bóng ma, ⭐, 👑 (K-260101-194, PD-1011..1018) | Mia (PO-1) |
