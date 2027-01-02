Phiên bản: v1.03 · 2027-01-02

# 1.0.3 · «Phòng Đố Vui» (#66) · User Story + AC Dev-Ready

Thẻ K-260101-292 · (BA) Celine (BA-1). Trạng thái: **Dev-Ready; không còn câu mở** (PD-1115..1119, mục 5). Chỉ tài liệu, chưa sửa mã, chưa chạy test.

**Story:** là bé không thích đánh nhau, con muốn vào một phòng chỉ có câu đố (xoay gương, bật đèn theo thứ tự), một mình hoặc cùng bạn, để vẫn có việc vui.

## 0. Nguồn và phạm vi

Số đo không có trong nguồn (thời gian, bán kính) là mặc định của BA, Mia / Ben đổi được.

Nguồn: `PLAN-100-103.md` v1.14 (#66, cỡ M, Dev FE + QC), PD-626, 630, 758, 871, `GAMEPLAY-NEXT-PLAN.md` mục 1.1 #7, `FUN-IDEAS-POST10.md` mục 1, 3, 4, `EST-POST10.md` mục 2, `EST-098-103.md` SÓT-1, `GAMEPLAY-NEXT-TECH.md` (#7), `US-102-CHON-CHE-DO.md` mục 6. Mã chỉ đọc: `origin/wk/103-int` @ `9480da8b`.

**Trong phạm vi:** một chế độ mới trong danh sách chọn chế độ; một phòng đố dùng bước `rotate`, `sequence` có sẵn; không đánh quái. **Ngoài phạm vi:** quái, boss, bẫy gây sát thương, đồng hồ, thua, xếp hạng, loại câu đố mới, trình soạn câu đố, thêm trường vào thẻ phòng / relay.

**Luật cứng:** hình trước chữ; nút ≥ 44 px; không cuộn dọc 667×375 và 932×430; tôn trọng `--sa-*`, giảm chuyển động; không chat chữ, không hộp quà may rủi, không ép nạp, không chuỗi ngày; golden và bitparity không đổi.

## 1. Đã có trong mã / phải làm

| Cần | Đã có @ `9480da8b` | Phải làm |
|---|---|---|
| Danh sách chế độ | `content/data/modes.json` (5 mục), `party/modes.ts`, `ui/modePicker.tsx` | thêm 1 mục + cờ app + mã máy riêng |
| Xoay gương | `st_rotate` (`sim/quests.ts`): mỗi E một nấc, đúng đích thì khoá; đích hiện bằng ký hiệu | đặt vào phòng |
| Bật theo thứ tự | `st_sequence`: đúng số kế tiếp; sai thì làm lại từ số 1 | đặt vào phòng |
| Phòng đố | **chưa có** (không có mã `quiz` / Đố Vui) | một màn cố định không quái, dữ liệu mới |
| Ảnh thẻ + 3 hình cách chơi | chưa có | Designer (`EST-POST10.md` mục 2) |

## 2. Bé làm gì, thấy gì

| # | Bé làm | Bé thấy / nghe |
|---|---|---|
| 1 | Tạo phòng, chạm thẻ Đố Vui, ✓ | thẻ có ảnh, icon, ≥ 3 hình cách chơi |
| 2 | 🚀 | vào phòng sáng, 2 gương và 3 đèn có số, không có quái |
| 3 | Đứng cạnh gương, chạm nút tương tác | gương xoay một nấc; đúng ký hiệu thì sáng, khoá |
| 4 | Bật đèn 1, 2, 3 | đúng thì đèn sáng; sai thì tắt hết, bật lại từ 1 |
| 5 | Xong cả hai, cả đội ra cổng | màn thắng, nút chơi lại và về Làng |

## 3. Dữ liệu đề xuất (TẠM, Dev được đổi tên trường; `open` để `false` cho tới khi ca đạt, PD-1119)

`modes.json`: `{"id":"quiz","icon":"🧩","name":"Đố Vui","line":"Cùng xoay gương và bật đèn theo thứ tự.","card":"quiz_card","steps":["quiz_step_1","quiz_step_2","quiz_step_3"],"open":false,"app":"quiz","peer":"quiz","min":1,"max":6,"region":false,"boss":false}`. Màn: 2 vật `rotate` (4 nấc) + 3 vật `sequence`, một cổng ra, 0 quái.

## 4. User Story và AC

### US-103Q-1 · Chọn Đố Vui khi tạo phòng

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103Q-1-1 | FUN-IDEAS §3 · US-102 mục 6 · Q-1 | Cờ `quiz` bật | Mở danh sách chế độ | Có đúng 1 thẻ Đố Vui: ảnh, icon trước chữ ≤ 3 từ, icon số bé 1–6; chạm chọn được như thẻ khác | e2e + ảnh |
| AC-103Q-1-2 | US-102 AC-102A-2-1 | Đang xem thẻ | Xem cách chơi | 3 hình không chữ: xoay gương, bật đèn theo số, cả đội ra cổng | soát ảnh |
| AC-103Q-1-3 | PD-627 · FUN-IDEAS §4 | Cờ `quiz` tắt hoặc `open: false` không có `?quiz` (PD-1119) | Tạo phòng, chơi | Danh sách, tin mạng và game y như trước; golden, bitparity 0 khác biệt | e2e + golden |
| AC-103Q-1-4 | EST-POST10 §2.3 · PD-1163 | Đố Vui đã mở trên máy đội trưởng; một ghế không có mã `quiz` (bản cũ hoặc cờ tắt) | Đội trưởng nhìn thẻ, 🚀 | Thẻ Đố Vui vẫn sáng, có màu, không 🔒, chọn được; 🚀 mờ 🔒, dòng bạn đó 🔒🔄 (AC-102A-4-6); không câu hẹn; `pick.m` không thêm giá trị; máy cũ không lỗi, không mất tin chọn bản đồ | e2e hai bản |
| AC-103Q-1-5 | FUN-IDEAS §3 | 667×375 và 932×430, đủ thẻ chế độ | Mở danh sách | Không cuộn dọc; mọi thẻ tới được (lật trang nếu cần); nút ≥ 44 px; không đè `--sa-*` | e2e đo DOM + ảnh |
| AC-103Q-1-6 | US-102 AC-102A-4-4 · Q-2 | Bé một mình trong phòng, chọn Đố Vui | Nhìn 🚀 | 🚀 sáng, bấm vào được phòng đố | e2e |

### US-103Q-2 · Giải đố

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103Q-2-1 | PD-626 · FUN-IDEAS §1 | Vào phòng đố | Chơi từ đầu tới cuối | 0 quái, 0 boss, 0 bẫy sát thương; máu không giảm; không đồng hồ, không màn thua | vitest dữ liệu màn + e2e |
| AC-103Q-2-2 | `st_rotate` | Gương chưa đúng đích | Bé đứng cạnh, bấm tương tác | Xoay đúng 1 nấc (4 nấc thì về đầu); có ký hiệu đích nhìn được không cần màu, không cần đọc | vitest + ảnh |
| AC-103Q-2-3 | `st_rotate` | Gương vừa tới đúng đích | Bấm thêm | Gương khoá, giữ sáng, không xoay nữa; đếm xoay +1 | vitest |
| AC-103Q-2-4 | `st_sequence` | Đã bật k đèn đúng | Bật đèn số k+1 | Đèn sáng, đếm chấm k+1 | vitest |
| AC-103Q-2-5 | `st_sequence` | Đã bật k ≥ 1 đèn | Bật đèn sai số | Các đèn đã bật tắt, đếm về 0; gương đã khoá **không** bị mở; không phạt gì khác, làm lại ngay | vitest + e2e |
| AC-103Q-2-6 | GAMEPLAY-NEXT-PLAN §1.1 #7 | Hai loại đố | Làm theo thứ tự tuỳ ý | Loại nào trước cũng được; xong cả 2 gương và 3 đèn thì cổng mở | vitest |
| AC-103Q-2-7 | PD-626 · Q-3 | Cổng mở | Cả đội đứng ở cổng | Màn thắng như chế độ khác; **không** phát EXP, vàng, đồ, danh hiệu; không ghi tiến độ cốt truyện | e2e so bản lưu trước / sau |
| AC-103Q-2-8 | FUN-IDEAS §3 | Màn thắng hoặc tạm dừng | Bấm chơi lại / về Làng | Chơi lại: phòng về trạng thái đầu. Về Làng: về như các chế độ phòng khác | e2e |
| AC-103Q-2-9 | luật giao diện | 667×375, 932×430 | Trong phòng đố | Nút tương tác ≥ 44 px; HUD không cuộn dọc, không che vật đố đang đứng cạnh; mục tiêu hiện bằng icon + số (🪞 0/2, 💡 0/3) | e2e + ảnh |
| AC-103Q-2-10 | luật giảm chuyển động | Bật giảm chuyển động | Xoay gương, bật đèn, mở cổng | Đổi trạng thái ngay, không tia chạy, không nhấp nháy, không rung; vẫn đọc được đúng / chưa đúng | ảnh |
| AC-103Q-2-11 | luật âm thanh | Bật đọc to | Vào phòng | Đọc câu `line` một lần; tiếng xoay / bật dùng tiếng sẵn có | e2e |

### US-103Q-3 · Cùng bạn (2–6 bé) và rớt mạng

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103Q-3-1 | US-101 · Q-2 | 2–6 bé trong phòng | 🚀 | Cả phòng vào cùng một phòng đố; trạng thái gương, đèn giống nhau trên mọi máy sau ≤ 1 s | e2e 2 máy và 6 máy |
| AC-103Q-3-2 | `st_rotate` | Không chia vai | Bất kỳ bé nào tương tác | Được; hai bé bấm cùng một gương thì máy chủ phòng xử lý lần lượt, mỗi lần 1 nấc, không đếm đôi khi đã khoá | vitest |
| AC-103Q-3-3 | US-101 nhiệm vụ đội · mặc định | Một bé (không phải chủ phòng) rớt mạng | Đội chơi tiếp | Tiến độ đố giữ nguyên, đội vẫn thắng được; cổng không chờ bé đã mất kết nối | e2e cắt mạng |
| AC-103Q-3-4 | mặc định | Bé nối lại hoặc vào muộn khi phòng còn chỗ | Vào ván đang chơi | Thấy đúng gương đã khoá và đèn đang bật | e2e |
| AC-103Q-3-5 | luật phòng hiện có · PD-1139 | Chủ phòng rời hoặc rớt mạng giữa ván | Các máy còn lại | Chuyển chủ như chế độ phòng khác; chủ mới giữ gương đã khoá và đèn đang bật, đội giải tiếp; không báo «đội nghỉ», không treo, không mất bản lưu | vitest `party/quizRoom.test.ts` + e2e |
| AC-103Q-3-6 | FUN-IDEAS §4 | Trong phòng đố | Chơi | Không ô gõ chữ, không chat, không bảng so ai giải nhiều | soát DOM |

## 5. Câu đã chốt

Không còn câu mở.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-1 | Lối vào, tên, icon? | Một thẻ 🧩 «Đố Vui» trong danh sách chế độ; chơi một mình cũng qua tạo phòng. | PD-1115 |
| Q-2 | Mấy bé? | 1–6, theo trần phòng đang mở. | PD-1116 |
| Q-3 | Thưởng? | Không. | PD-1117 |
| Q-4 | Mấy phòng, gương, đèn? | 1 phòng, 2 gương, 3 đèn. | PD-1118 |
| Q-5 | Bật khi phát hành 1.0.3? | Bật khi ca đạt; trước đó `?quiz`. | PD-1119 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Celine · bản đầu, thẻ K-260101-292. 23 AC.
- v1.01 · 2027-01-02 · (PO) Mia · PD-1115..1119; `open: false` tới khi ca đạt. K-260101-293.
- v1.02 · 2027-01-02 · (PO) Mia · PD-1139: sửa AC-103Q-3-5 (chủ rời thì chuyển chủ). K-260101-323.
- v1.03 · 2027-01-02 · (PO) Mia · AC-103Q-1-4: «thẻ mờ» nghĩa là 🚀 mờ, không phải thẻ khoá (PD-1163), K-260101-346.
