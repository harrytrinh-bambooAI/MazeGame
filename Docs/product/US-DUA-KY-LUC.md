Phiên bản: v1.00 · 2027-01-02

# Đua Kỷ Lục · Luật chơi, User Story và AC

Thẻ K-260101-182 · (PO) Mia (PO-1) · quyết định: PD-996..1005 (TẠM) · chỉ tài liệu, chưa sửa mã, chưa chạy test.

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

## 1. Bản mở đầu nhỏ nhất và phần làm sau

| | Bản mở đầu (phải có đủ mới bật) | Làm sau (chưa ước, chưa làm) |
|---|---|---|
| Đề thi | Rừng, 1 đường mê cung cố định + Gấu Rêu mức Vừa | 4 vùng còn lại; thêm đường |
| Kiểu thi | Cả 4 kiểu của H1 | — |
| Bảng | 6 bảng: 🗺️ Mê cung · 🚪1 · 🚪2 · 🚪3 · 👑 Hạ trùm · 🏆 Cả màn | lọc theo nghề |
| Chơi | Một bé một lượt; bóng ma của chính mình | bóng ma người đứng đầu; nhiều bé đua cùng lúc |
| Thưởng | ⭐ theo mốc chuẩn + 👑 ở dòng đầu bảng | — |

## 2. Luật chơi

### 2.1 Vào đua
Màn chọn đường hiện có (`RaceHub` trong `src/ui/race.tsx`) (mở bằng nút 🏁 Đua ở màn Hành trình) thêm chỗ vào 🏆 **Đua Kỷ Lục**, hiện ở mọi vùng đang chọn và mở đề Rừng (Dom quyết vị trí). Mọi bé vào được, không cần mở khoá. Hai nút chạy: 🏆 **Cả màn** và 👑 **Chỉ trùm**. Chỉ chơi một mình; đang ở trong phòng chơi chung thì không có nút.

### 2.2 Bộ đua chung (PD-997)
- Nghề và hình bé: của nhân vật đang chơi. Muốn đua nghề khác thì đổi nghề như thường.
- Mọi bé cùng cấp (mặc định cấp 10, trần của Rừng), đồ thường đúng cấp theo nghề, cùng bộ chiêu mặc định của nghề.
- Không dùng: đồ trong balo, đồ bộ, thiên phú, thú cưng đi theo, đồ thưởng thành tích, lệnh gian lận, vật phẩm buff rơi ngẫu nhiên. (Thú gọi bằng chiêu của Gọi Thú là chiêu nghề nên vẫn dùng.)
- Số cụ thể nằm trong một bảng dữ liệu riêng (Ben đặt tên); không đổi số của game thường.

### 2.3 Bốn kiểu thi (PD-996)
Đồng hồ đếm bằng **tick mô phỏng** (không dùng giờ máy), đếm **lên**, hiện tới phần mười giây (`fmtRaceMs` trong `src/domain/race.ts`).

| Kiểu | Bắt đầu | Dừng | Tính là một lượt khi |
|---|---|---|---|
| 🗺️ Vượt mê cung | tick đầu tiên bé bấm đi hoặc bấm đánh | bé tới cổng ra | tới cổng ra |
| 🚪 Theo phòng (1, 2, 3) | phòng 1: như trên; phòng k: lúc cửa khoá thứ k−1 mở | lúc cửa khoá thứ k mở; phòng 3: tới cổng ra | phòng đó xong; bỏ dở phòng sau vẫn giữ phòng trước |
| 👑 Hạ trùm | tick trùm thức (rời trạng thái `dormant`, `src/sim/boss/base.ts`) | tick trùm sang `defeated` (đã thanh tẩy) | trùm được thanh tẩy |
| 🏆 Cả màn (cả stage boss) | như Vượt mê cung | trùm thanh tẩy; giờ = giờ mê cung + giờ trong phòng trùm (từ tick bấm đầu tiên trong phòng) | xong cả hai trong một lượt liền |

- «Phòng» là một chặng mê cung ngăn bởi cửa khoá (`lockEdges` trong `src/sim/maze/generate.ts`). Đề đua có đúng 2 cửa khoá, tức 3 phòng.
- Nút 🏆 Cả màn: ra cổng mê cung là vào thẳng phòng trùm, máu và năng lượng đầy. Một lượt có thể phá cả 6 bảng.
- Nút 👑 Chỉ trùm: vào thẳng phòng trùm; tính vào cùng bảng 👑 Hạ trùm.

### 2.4 Ngã, tạm dừng, rớt mạng, tắt app
| Chuyện xảy ra | Xử lý |
|---|---|
| Bé ngã | Chơi tiếp theo luật một mình hiện có; đồng hồ vẫn chạy trong lúc nằm; lượt vẫn tính. Không trừ thêm giờ |
| Tạm dừng, mở bản đồ, chuyển sang app khác | Mô phỏng dừng, đồng hồ dừng; màn Tạm dừng che đề; lượt vẫn tính. Ẩn tab thì tự Tạm dừng |
| Rớt mạng | Không ảnh hưởng lượt; gửi sau (2.7) |
| Tắt app, tải lại, bỏ về Làng | Lượt bỏ (không lưu lượt dở, như `isShortRun`); phòng đã xong trước đó vẫn được ghi |

### 2.5 Đề thi (PD-998)
Một đề **cố định, không đổi theo kỳ**, cùng hạt giống cho mọi bé. Bảng gắn với **phiên bản luật đua**: chỉ khi một bản cập nhật làm đổi đề, bộ đua hoặc cách mô phỏng thì tăng phiên bản luật, mở bảng mới; kỷ lục cũ trên máy vẫn xem được. Lịch sử đề thường (`src/sim/golden/*`) không đụng.

### 2.6 Bảng chung và nhận diện (PD-999)
- Mỗi bảng hiện **5 dòng đầu**; dưới là dòng **CON** (kỷ lục của bé) và **mốc kế tiếp** (kỷ lục gần nhất nhanh hơn bé: «còn 3.2 giây»).
- Ngoài 5 dòng đầu: không hiện số hạng, không hiện tổng số người, không có «cuối bảng».
- Mỗi dòng: hình nhân vật + icon nghề + thời gian + hạng (1–5). **Không tên, không ID.** Dòng của bé có viền và chữ CON.
- Mỗi nhân vật chỉ một dòng mỗi bảng (lượt nhanh nhất). Bằng giờ thì ai gửi trước đứng trên.
- Góc phụ huynh (`src/ui/parentCorner.tsx`) có công tắc **Gửi kỷ lục lên bảng chung**, mặc định BẬT. Tắt: không gửi, xoá các dòng của nhân vật trên máy này khỏi bảng ở lần có mạng kế tiếp; bé vẫn xem bảng và vẫn có kỷ lục trên máy.
- Máy chủ chỉ giữ: kỷ lục, nghề, giới hình, dữ liệu để kiểm lượt. ID đăng nhập không bao giờ xuất hiện trong dữ liệu bảng trả về (ID là chìa vào tài khoản, chữ đầu lấy từ tên). Không lưu IP.

### 2.7 Chơi không mạng và kỷ lục cũ (PD-1000)
- Kỷ lục luôn ghi trên máy trước. Chưa gửi được thì xếp hàng chờ: mỗi bảng chỉ giữ lượt nhanh nhất; tự gửi khi có mạng hoặc khi mở game; không hạn chót, không báo lỗi đỏ.
- Bé chưa có ID tài khoản: kỷ lục nằm trên máy, gửi khi đã có ID.
- Lượt thuộc phiên bản luật cũ: không lên bảng mới, vẫn giữ trên máy.
- Kỷ lục của ba màn đua đang có (`mca.race.v1`): **giữ nguyên, không chuyển, không gửi lên** (chúng chạy bằng đồ và cấp riêng của từng bé, không so được).

### 2.8 Chống thời gian giả · yêu cầu, Ben chọn cách (PD-1001)
1. Máy chủ không tin con số thời gian máy gửi; bảng chỉ nhận thời gian máy chủ **tự kiểm được**.
2. Phải từ chối 100% bốn ca giả: sửa con số giờ; sửa dữ liệu thao tác; lượt của đề khác; lượt của phiên bản luật cũ hoặc có bật gian lận.
3. Phải nhận 100% lượt thật của bộ thử chạy trên Safari iOS, Chrome Android và trình duyệt máy tính.
4. Bị từ chối: bé không thấy cảnh báo gian lận; kỷ lục vẫn trên máy, dòng đó không lên bảng.
5. Có giới hạn số lần gửi theo tài khoản và theo mạng, như cách đang làm ở `tools/relay/accounts.mjs`.
- Hướng gợi ý: máy chủ chạy lại mô phỏng từ hạt giống và dãy thao tác. Nếu Ben thấy không làm được thì **quay lại PO**, không tự hạ yêu cầu.
- Ngoài khả năng chặn của bản này: người dùng máy tự chơi hộ (bot bấm đúng luật).

### 2.9 Một mình, bóng ma (PD-1002)
Một bé một lượt. Đề mê cung có bóng ma **của chính bé** (cách ghi `GhostRecorder` trong `src/sim/ghost.ts`). Phòng trùm không bóng ma. Không vẽ bóng ma người giữ kỷ lục ở bản mở đầu.

### 2.10 Thưởng (PD-1003)
Chỉ trang trí: ⭐1–3 theo mốc chuẩn cố định của mỗi bảng (cùng cách chia `raceMedal` trong `src/domain/race.ts`), 👑 cạnh dòng đầu bảng. Lượt đua **không** cho EXP, vàng, đồ, điểm thú, tem album, tiến độ nhiệm vụ. Không nhiệm vụ đua hằng ngày, không mùa giải có hạn, không thông báo «con bị vượt».

## 3. Lời đọc qua nút loa (PD-1005)

Mọi lưu ý, chú ý của chế độ là một thẻ ngắn: icon + vài chữ + nút 🔊 (`SpeakButton` trong `src/ui/readAloud.tsx`). Chạm thì đọc, chạm lại thì dừng; công tắc «Đọc to» bật thì tự đọc khi thẻ hiện.

| Mã | Khi nào | Câu đọc |
|---|---|---|
| L1 | Mở màn Đua Kỷ Lục | Ai cũng dùng sức mạnh giống nhau. Con chạy khéo thì phá được kỷ lục. |
| L2 | Thẻ cạnh nút 🏆 Cả màn (không thêm bước bấm) | Qua ba phòng rồi gặp Gấu Rêu. Đồng hồ chạy khi con bắt đầu đi. |
| L3 | Thẻ cạnh nút 👑 Chỉ trùm (không thêm bước bấm) | Gấu Rêu thức dậy là đồng hồ chạy. Con thanh tẩy Gấu Rêu nhé. |
| L4 | Màn Tạm dừng khi đang đua | Đồng hồ đang nghỉ. Con bấm chơi tiếp khi sẵn sàng. |
| L5 | Bỏ lượt | Dừng bây giờ thì lượt này không tính. Phòng đã qua vẫn được ghi. |
| L6 | Có kỷ lục mới của mình | Con vừa chạy nhanh hơn chính mình. Giỏi lắm! |
| L7 | Mở bảng | Đây là năm bạn nhanh nhất. Dòng có chữ Con là của con. |
| L8 | Chưa gửi được | Đang chưa có mạng. Khi có mạng, game gửi giúp con. |
| L9 | Bố mẹ đã tắt gửi | Kỷ lục của con được giữ trên máy này. |
| L10 | Phiên bản luật mới | Đường đua đã đổi, nên có bảng mới. Con chạy thử nhé. |

## 4. User Story và AC

Chung cho mọi AC giao diện: ở 667×375 (chừa dưới 21 px) và 932×430 không cuộn dọc, mọi nút ≥ 44 × 44 px, nằm trong `--sa-*`.

### DUA-1 · Vào đua với bộ sức mạnh chung
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-1-1 | Nhân vật mới tinh, mở màn chọn đường (🏁 Đua) | Thấy 🏆 Đua Kỷ Lục; tối đa 2 chạm từ đó tới lúc đứng trong đề | e2e |
| AC-DUA-1-2 | Hai nhân vật cùng nghề, một cấp 1 tay trắng, một cấp 40 đồ đầy đủ, cùng bắt đầu lượt | Máu, công, thủ, tốc độ, chiêu trong lượt giống hệt nhau | vitest |
| AC-DUA-1-3 | Cùng hạt giống, cùng dãy thao tác, chạy hai lần | Thời gian của cả 6 bảng bằng nhau từng tick | vitest |
| AC-DUA-1-4 | Xong hoặc bỏ một lượt đua | Bản lưu nhân vật (EXP, vàng, đồ, cờ, album, thú) không đổi byte nào; lượt mê cung dở của bé vẫn còn | vitest + e2e |
| AC-DUA-1-5 | Đang ở trong phòng chơi chung | Không có nút vào đua | e2e |
| AC-DUA-1-6 | Với mỗi nghề đang mở, bot chạy 20 lượt Cả màn bằng bộ đua | 100% nghề hoàn thành được; trung vị giờ Cả màn của mỗi nghề lệch không quá ±15% trung vị chung; lượt mê cung trung vị 60–180 giây | mô phỏng (Kane) |
| AC-DUA-1-7 | Cờ Đua Kỷ Lục tắt | Game y như bản trước; golden và bitparity 0 khác biệt | golden |

### DUA-2 · Đua cả màn: mê cung, từng phòng, trùm
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-2-1 | Vào đề, đứng yên 10 giây rồi đi | Đồng hồ ở 0:00.0 tới tick bấm đầu tiên | e2e |
| AC-DUA-2-2 | Mở cửa khoá 1, cửa khoá 2, tới cổng | Giờ phòng 1 + 2 + 3 = giờ mê cung (lệch 0 tick) | vitest |
| AC-DUA-2-3 | Qua cửa 1 rồi bỏ về Làng | Bảng Phòng 1 có lượt; Phòng 2, 3, Mê cung, Cả màn không đổi | e2e |
| AC-DUA-2-4 | Ra cổng ở lượt Cả màn | Giờ mê cung được ghi ngay; vào phòng Gấu Rêu với máu và năng lượng đầy | e2e |
| AC-DUA-2-5 | Thanh tẩy trùm | Giờ Cả màn = giờ mê cung + giờ phòng trùm; thời gian chuyển màn không tính | vitest |
| AC-DUA-2-6 | Bé ngã trong mê cung hoặc trận trùm | Dậy theo luật một mình hiện có, đồng hồ không dừng, lượt vẫn được ghi khi xong | vitest |
| AC-DUA-2-7 | Tạm dừng 60 giây rồi chơi tiếp | Giờ không tăng trong lúc dừng; đề bị che | e2e |
| AC-DUA-2-8 | Tải lại trang giữa lượt | Về màn chọn; không có nút chơi tiếp lượt đua; phòng đã xong vẫn còn | e2e |
| AC-DUA-2-9 | Đã có một lượt hoàn thành, chạy lượt nữa | Bóng ma của chính bé chạy trong mê cung, không va chạm | e2e + ảnh |

### DUA-3 · Đua hạ trùm
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-3-1 | Bấm 👑 Chỉ trùm | Vào phòng Gấu Rêu mức Vừa bằng bộ đua, bất kể bé đã mở mức nào (`bossDiffFor` không áp) | e2e |
| AC-DUA-3-2 | Trùm còn ngủ | Đồng hồ 0:00.0; chạy từ tick trùm rời `dormant`, dừng ở tick `defeated` | vitest |
| AC-DUA-3-3 | Thanh tẩy trùm | Chỉ bảng 👑 đổi; không hiện chọn 1 trong 3 quà, không thưởng | e2e |
| AC-DUA-3-4 | Cùng dãy thao tác trong phòng trùm, chạy qua Chỉ trùm và qua đoạn trùm của Cả màn | Giờ hạ trùm bằng nhau | vitest |

### DUA-4 · Lưu và gửi kỷ lục
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-4-1 | Xong lượt nhanh hơn kỷ lục của mình | Màn kết quả hiện ⭐, thời gian, số giây nhanh hơn; ghi trên máy trước khi gửi | e2e |
| AC-DUA-4-2 | Có mạng, có ID, công tắc bật | Trong 10 giây trên máy chủ cục bộ, dòng CON ở bảng đúng bằng giờ trên máy | e2e |
| AC-DUA-4-3 | Không mạng, phá kỷ lục 3 lần cùng một bảng, rồi có mạng lại | Đúng 1 lượt (nhanh nhất) được gửi cho bảng đó, tự động | e2e |
| AC-DUA-4-4 | Đóng app khi còn lượt chờ, mở lại khi có mạng | Lượt được gửi | e2e |
| AC-DUA-4-5 | Lượt chờ thuộc phiên bản luật cũ | Không gửi; kỷ lục trên máy còn; đọc L10 một lần | vitest + e2e |
| AC-DUA-4-6 | Máy có sẵn kỷ lục `mca.race.v1` | Sau cập nhật vẫn y nguyên; không dòng nào được gửi | vitest |

### DUA-5 · Bảng chung
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-5-1 | Bảng có 8 nhân vật, bé đứng thứ 7 | Thấy đúng 5 dòng đầu, dòng CON, mốc kế tiếp (giờ người thứ 6) và số giây còn thiếu; không có số «7», không có «8» | e2e + ảnh |
| AC-DUA-5-2 | Bé trong 5 dòng đầu | Dòng của bé viền sáng + chữ CON; phân biệt được khi không nhìn màu | e2e + ảnh |
| AC-DUA-5-3 | Bé chưa có lượt ở bảng đó | Thấy 5 dòng đầu và nút ▶ chạy thử; không có dòng trống mang hạng | e2e |
| AC-DUA-5-4 | Đọc dữ liệu máy chủ trả về cho bảng | Không có tên, ID, mã đăng nhập, IP hay khoá nào dẫn về tài khoản | vitest hợp đồng |
| AC-DUA-5-5 | Một nhân vật gửi 2 lượt cùng bảng | Bảng có 1 dòng của nhân vật đó, là lượt nhanh hơn | vitest |
| AC-DUA-5-6 | Đổi giữa 6 bảng | Mỗi bảng tới được trong 1 chạm, có icon riêng | e2e |
| AC-DUA-5-7 | Không mạng, mở bảng | Hiện bảng lần tải gần nhất kèm 📵; chưa từng tải thì chỉ dòng CON; không màn trắng, không lỗi | e2e |

### DUA-6 · Bố mẹ tắt gửi
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-6-1 | Mở Góc phụ huynh | Có công tắc «Gửi kỷ lục lên bảng chung», mặc định BẬT, kèm một câu nói rõ gửi gì: thời gian, nghề, hình nhân vật, thao tác trong lượt; không tên | e2e |
| AC-DUA-6-2 | Tắt, rồi phá kỷ lục | 0 yêu cầu gửi lượt rời máy; kỷ lục trên máy vẫn ghi | e2e đo mạng |
| AC-DUA-6-3 | Tắt khi đã có dòng trên bảng, máy có mạng | Trong 10 giây (máy chủ cục bộ) mọi dòng của các nhân vật trên máy biến khỏi bảng; không mạng thì xoá ở lần có mạng kế tiếp | e2e |

### DUA-7 · Không nhận thời gian giả
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-7-1 | Gửi 4 ca giả ở 2.8 mục 2 | Cả 4 bị từ chối, bảng không đổi | vitest máy chủ |
| AC-DUA-7-2 | Gửi lại lượt thật của bộ thử (≥ 30 lượt, đủ nghề, đủ 3 loại trình duyệt) | Nhận 30/30, thời gian trên bảng bằng thời gian máy | e2e + máy thật |
| AC-DUA-7-3 | Một tài khoản gửi dồn quá trần (số do Ben đặt, ghi trong hợp đồng API) | Bị chặn tạm; bé không thấy lỗi; lượt nhanh nhất gửi lại sau | vitest |

### DUA-8 · Lưu ý qua nút loa
| Mã | Cho / Khi | Thì | Kiểm |
|---|---|---|---|
| AC-DUA-8-1 | Mỗi tình huống L1–L10 | Thẻ có icon + chữ ngắn + nút 🔊; chạm đọc đúng câu, chạm lại dừng, không chồng tiếng | e2e |
| AC-DUA-8-2 | Máy không có giọng Việt | Nút hiện 🔇 hoặc ẩn như `SpeakButton` hiện nay; icon + chữ vẫn đủ hiểu; không lỗi | e2e |
| AC-DUA-8-3 | Đang chạy đề | Không thẻ nào tự bật che đề hay chặn điều khiển | e2e |

## 5. Ngoài phạm vi
Đua nhiều bé cùng lúc; chat, lời nhắn, biểu cảm; tên trên bảng; bảng theo bạn bè, theo trường, theo nơi ở; thưởng có sức mạnh; mùa giải, đề xoay theo kỳ; đổi ba màn đua đang có; áp nút loa cho phần còn lại của game.

## 6. Câu hỏi cho Ben và Dom

**Ben:**
1. Chạy lại mô phỏng trên máy chủ có khả thi trong giới hạn hàm Vercel không (thời gian một lượt 3 phút, cỡ dữ liệu thao tác, kho)? Có nối được qua `tools/relay/accounts.mjs` không?
2. Mô phỏng có ra giống từng tick giữa Safari iOS và Node không (`src/sim` có dùng hàm toán như sin, atan2, hypot)? Đây là rủi ro lớn nhất của AC-DUA-7-2.
3. Đề đua sinh bằng `src/sim/maze/generate.ts` với thông số riêng (2 cửa khoá) mà không đổi đề cũ được không? Cần đo golden.
4. Phiên bản luật đua tính thế nào để không ai quên tăng khi đổi cân bằng (đề xuất: kiểm tự động bằng một lượt mẫu)?
5. Ước công bản mở đầu và phần nào tách được.

**Dom:**
1. Chỗ vào 🏆 trong màn chọn đường, hai nút 🏆 / 👑.
2. Bảng 5 dòng + CON + mốc kế tiếp, 6 bảng đổi bằng icon, vừa 667×375.
3. Đồng hồ trong lượt (giờ phòng vừa qua hiện ngắn, không che đường), màn kết quả, thẻ lưu ý có 🔊.
4. Hình nhận diện trên dòng bảng: hình nhân vật + nghề có đủ nhận ra dòng của mình không.

## 7. Đề xuất, chưa làm
- Bóng ma người đứng đầu bảng để bé xem cách đi.
- Bé chọn một «huy hiệu đua» 2 icon từ danh sách có sẵn để bạn bè nhận ra nhau mà không cần tên.
- Nút 🔊 cho mọi lưu ý trong toàn game (nếu H3 có ý rộng hơn chế độ này).
- Bảng riêng cho gia đình / trong phòng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Tạo: luật, 8 story, lời đọc, câu hỏi (K-260101-182, PD-996..1005) | Mia (PO-1) |
