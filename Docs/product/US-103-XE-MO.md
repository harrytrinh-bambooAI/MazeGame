Phiên bản: v1.05 · 2027-01-02

# 1.0.3 · Nhiệm vụ đội Mỏ Pha Lê «Xe Mỏ Hộ Tống» · User Story + AC Dev-Ready

Thẻ K-260101-257 · (BA) Celine (BA-1) · mục #8. Trạng thái: Mia đã chốt câu mở (v1.01), chờ Ben ước. Chỉ tài liệu, chưa sửa mã, chưa chạy test. Tệp này thay US-092-9 (`US-092.md`, AC-092-9-*) làm bản đang dùng.

**Story:** là bé, con muốn cùng bạn đưa xe gương qua ba ga, mỗi bạn một việc, để thấy việc của con có ích.

## 0. Nguồn, phạm vi, luật

Nguồn đọc 02/01 (`origin/docs/us-093` @ `900f13cd`): `PLAN-100-103.md` v1.11 (#8), `PLAN-GAP-10.md`, `GAMEPLAY-NEXT-PLAN.md` mục 2.3, `US-092.md` US-092-7, 9, `US-101-DOI-4-6.md` v1.11, PD-475, 519, 528, 529, 610..618, 750, 869. Mã đối chiếu (chỉ đọc): `origin/wk/102-int` @ `f7ecec5b`.

**Trong phạm vi:** một nhiệm vụ đội ở Mỏ Pha Lê và phần nối để chọn được nó khi đã có nhiều nhiệm vụ đội. **Ngoài phạm vi:** huy hiệu (`US-103-HUY-HIEU-VAI.md`), ba vùng sau (`US-103-NHIEM-VU-DOI-3-VUNG.md`), nhiệm vụ 4–6 vai và cân bằng 4–6 (#67), xe có máu / có thể thua, đòn hay quái mới.

**Luật cứng:** hình trước chữ; nút ≥ 44 px; không cuộn dọc ở 667×375 và 932×430; tôn trọng `--sa-*` và giảm chuyển động; không đếm ngược, không thua, không xếp hạng, không hộp quà may rủi, không chat chữ, không chuỗi ngày, không ép nạp; anh hùng ngầu, không trái tim, không máu; n = 1 ở nhiệm vụ cũ giống từng bit.

## 1. Cơ chế dùng lại và phần phải nối

| Cần | Đã có trên `wk/102-int` | Phải làm |
|---|---|---|
| Khai báo nhiệm vụ | `coopQuests.json` (mới có `coop_forest` «Hai Đèn»; Mỏ **chưa có** nhiệm vụ đội) | thêm 1 mục `coop_mine` |
| Chia vai | bước `role`, vai `guide` 🚩 Dẫn Đường, `guard` 👀 Canh Gác, `seatHasRole` tới 6 ghế | 0 |
| Xe, ga | bước `escort`: xe theo bé đứng gần xe nhất (cách 2–9 ô), xa thì chờ; xe nhiệm vụ cốt truyện không có máu | 0 |
| Quái phục ở ga | `ambush` có trong bộ đặt bước hộ tống, nhưng đường nhiệm vụ cốt truyện (`buildStoryPlans`) chưa chuyển trường này | chuyển trường `ambush` (Ben trả lời khi ước) |
| Một mình / thiếu bạn | hạ bước về dạng một người: n = 1, thiếu bạn, bạn vắng ≥ 5 s | 0 |
| Thưởng một lần | cờ `story:<id>`, thưởng theo cấp (`contractReward` mức Trung bình) | 0 |
| Dấu vai trên HUD | `roleMark.ts` | 0 (icon mới do Dom vẽ) |
| Thẻ ở sảnh | `lobby.tsx` chỉ lấy `coopQuests[0]` (vùng Rừng) | **chọn được theo vùng** (AC-103M-1-2) |
| Máy bản cũ | cờ `coop` không phân biệt nhiệm vụ nào máy có | **cần cờ riêng cho nội dung mới** (AC-103M-3-7) |

## 2. Bé làm gì, thấy gì, nghe gì

| # | Bé làm | Bé thấy | Bé nghe |
|---|---|---|---|
| 1 | Mở bảng nhiệm vụ hoặc thẻ nhiệm vụ đội, chọn Mỏ | xe mỏ trên thẻ, icon vai | Tên nhiệm vụ rồi «Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!» (PD-1100, 1109). Ván đội không phát thoại mở đầu; một mình thì nghe như đang có (PD-1101) |
| 2 | Vào màn | dấu vai của mình trên đầu và ở ghi ray / mốc canh | tiếng sẵn có |
| 3 | Dẫn Đường chuyển 2 ghi ray; Canh Gác bật 2 mốc canh dọc đường | ghi bật sáng, mốc sáng, đếm chấm | tiếng gạt sẵn có |
| 4 | Cả đội dẫn xe qua 3 ga, đánh quái phục ở ga | xe chạy khi có bạn ở gần, dừng khi xa; ga loé sáng | tiếng ga sẵn có |
| 5 | Xe tới ga cuối | nhận EXP + vàng (lần đầu) và nghe thoại kết, cả đội ra cổng rồi tới màn thắng, huy hiệu vai khi ≥ 2 bé (PD-1102) | Cô Bông: «Cảm ơn các cháu. Gương còn nguyên!» |

Câu thoại lấy nguyên văn từ `story.json` (MQ04-02 mở đầu, SQ-BUON-02 kết), đã có tệp giọng.

## 3. Dữ liệu đề xuất `coop_mine`

`title` «Xe Mỏ Hộ Tống» · `kind: side` · `region: crystal_mine` · `giver: lam` · `minLevel: 1`, `prereq: []` · cờ `coopQuests` · không quà vật phẩm.

| Bước | Loại | Vai | Số | Sau bước | Nhãn |
|---|---|---|---|---|---|
| s1 | `role` | `guide` | 2 ghi ray | — | «Chuyển hai ghi đường ray» (nguyên văn MQ03-01) |
| s2 | `role` | `guard` | 2 mốc canh | — | «Canh đường ray» |
| s3 | `escort` | cả đội | 3 ga | s1, s2 | «Hộ tống xe chở gương qua ba ga» (nguyên văn MQ04-02) |

## 4. User Story và AC

### US-103M-1 · Thấy và chọn Xe Mỏ

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103M-1-1 | AC-092-9-1 · PD-528 | Cờ `coop` bật, bé đã mở Mỏ Pha Lê | Mở bảng nhiệm vụ Mỏ | Có thẻ «Xe Mỏ Hộ Tống»: hình xe trước, chữ sau, ô 🎁 không ghi số (PD-619), nút ≥ 44 px | e2e + ảnh |
| AC-103M-1-2 | PD-614 | Đội trưởng, mọi bé trong phòng đủ cờ, đã mở Rừng và Mỏ | Chạm thẻ nhiệm vụ đội ở tạo phòng | Có một hàng nút hình vùng (chỉ vùng có nhiệm vụ đội và đội trưởng đã mở); chọn Mỏ thì thẻ đổi thành Xe Mỏ; khách thấy đúng lựa chọn, không tự đổi được; 667×375 và 932×430 không cuộn dọc | e2e hai máy + ảnh |
| AC-103M-1-3 | PD-528 | Đội trưởng chưa mở Mỏ | Chọn vùng nhiệm vụ đội | Không có nút Mỏ; không chữ «sắp có» | e2e |
| AC-103M-1-4 | PD-1064 | Khách chưa mở Mỏ hoặc cấp thấp | Đội trưởng bấm 🚀 | Khách vẫn vào, làm được mọi việc và nhận thưởng nhiệm vụ; không mở khoá vùng cho khách | e2e |
| FC-103M-1-5 | AC-092-7-10 · PD-1162 | Cờ `coop` tắt | Mở bảng nhiệm vụ, tạo phòng | Xe Mỏ hiện **khoá** (`US-103-PHAN-KHOA` L4, L5, L9), không vào được; nhiệm vụ Mỏ cũ chạy như trước, golden không đổi | vitest golden + e2e |
| AC-103M-1-6 | PD-1100, 1109 | Chọn Xe Mỏ ở sảnh | Chạm ba hình / 🔊 | Màn phóng to đúng ba hình cách chơi của Xe Mỏ, không thẻ to; in tên và câu «Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!»; đọc tên rồi câu; tắt tiếng thì chữ vẫn có; «Hai Đèn» không đổi | e2e + ảnh |

### US-103M-2 · Chơi: một, hai, ba và tới sáu bé

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103M-2-1 | AC-092-9-2 | 2 bé | Vào màn | Ghế thứ nhất mang dấu 🚩 Dẫn Đường, ghế thứ hai dấu 👀 Canh Gác; ghi ray chỉ bé Dẫn Đường gạt được, mốc canh chỉ bé Canh Gác; bé chạm vật của vai kia thì vật rung nhẹ (tắt khi giảm chuyển động), không đổi trạng thái | vitest + e2e |
| AC-103M-2-2 | AC-092-9-2 | 2 ghi ray và 2 mốc canh chưa xong đủ | Đứng cạnh xe | Xe đứng yên; khung mục tiêu chỉ hai việc đang mở | e2e |
| AC-103M-2-3 | AC-092-9-2 | s1, s2 xong | Một bé đi trong khoảng 2–9 ô quanh xe | Xe đi theo; không ai trong khoảng đó thì xe chờ; xe không mất máu, không quay về | vitest |
| AC-103M-2-4 | GAMEPLAY 2.3 | Xe tới một ga | Ga ghi nhận | Quái phục của ga (số ở mục 7) xuất hiện hoặc đã chờ sẵn theo luật `ambush`; đánh được bằng đòn thường; không đồng hồ | vitest |
| AC-103M-2-5 | PD-519 · PD-618 | 1 bé, mở từ bảng nhiệm vụ | Chơi hết | Mọi vật dùng được bởi bé đó, làm lần lượt; xong được; không cần bạn, không thêm bạn máy | vitest `solo` + e2e |
| AC-103M-2-6 | PD-611 | 3 bé | Vào màn | Ghế 1 và 3 cùng vai Dẫn Đường, ghế 2 Canh Gác (chia theo thứ tự ghế); bé nào cũng có dấu; không màn chọn vai | vitest |
| AC-103M-2-7 | PD-884 · AC-101-5-4 | 4, 5, 6 bé (trần phòng cho phép) | Vào màn | Cả đội cùng vào; vai chia xen kẽ theo ghế, không bé nào không có vai; số vật, số ga như bảng mục 3 (bản đội lớn thuộc #67) | vitest ở 4, 5, 6 |
| AC-103M-2-8 | AC-092-7-7 | Một bé ngã, hoặc cả đội ngã | Đỡ / hồi sinh | Theo luật sẵn có; ghi ray, mốc, ga đã xong giữ nguyên; xe giữ chỗ | vitest |
| AC-103M-2-9 | AC-092-9-6 | 667×375 (chừa dưới 21 px), 932×430 | Đang hộ tống, HUD đội đầy | Dấu vai, khung mục tiêu, xe không che cần điều khiển và nút chiêu; không cuộn dọc; dấu vai phân biệt bằng hình, không chỉ bằng màu | e2e ảnh |
| AC-103M-2-10 | Luật giao diện | Giảm chuyển động bật | Gạt ghi, qua ga, xong | Không nhấp nháy, không rung màn; trạng thái vẫn nhận ra bằng hình đổi | soát |

### US-103M-3 · Rớt mạng, vào giữa ván, đổi đội trưởng, tải lại, máy cũ

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103M-3-1 | PD-529 · AC-092-9-4 | 2 bé, một bé vắng ≥ 5 s ở lúc: (a) s1, s2 dở, (b) đang hộ tống, (c) xe vừa tới ga cuối | Bé còn lại chơi tiếp | Bước `role` dở chuyển dạng một người, làm được hết; xe không kẹt; 0 ca kẹt cả ba thời điểm; không đếm ngược | vitest + e2e |
| AC-103M-3-2 | PD-529 | Bé vắng < 5 s | Nối lại | Vai không đổi, bạn không làm thay được trong lúc đó | vitest |
| AC-103M-3-3 | PD-613 | Bé nối lại trong 150 s | Vào lại | Đúng ghế; bước đã chuyển một người thì giữ dạng đó; bước còn khoá chia vai theo số ghế lúc mở | e2e |
| AC-103M-3-4 | PD-613 · AC-101-2-5 | Bé mới (hoặc bé quá 150 s) vào giữa ván, đội dưới trần | Vào | Đứng chỗ an toàn, thấy đúng tiến độ ghi, mốc, vị trí xe; nhận vai theo ghế cho bước chưa chuyển dạng một người | e2e |
| AC-103M-3-5 | PD-703 · AC-101-6-5 | Đội trưởng rời hoặc vắng quá 15 s giữa ván | Chuyển chủ | Tiến độ, vị trí xe, dạng một người, mốc 5 s vắng được giữ; không đặt lại màn; thưởng không nhận hai lần; 0 lỗi console | vitest + e2e |
| AC-103M-3-6 | PD-613 | Bé tải lại trang giữa ván | Mở lại và về phòng | Như AC-103M-3-3; không mất vàng, đồ | e2e |
| AC-103M-3-7 | PD-869 | Phòng có máy không có nội dung Xe Mỏ (bản 1.0.0 / 1.0.2, kể cả đã có cờ `coop`) | Đội trưởng đang chọn Xe Mỏ, hoặc máy đó xin vào giữa ván Xe Mỏ | Trước ván: nút «Bắt đầu» mờ kèm 🔒, dòng bé đó hiện 🔒🔄. Giữa ván: không vào, thấy 🔒🔄, ván đang chơi không đổi. Không máy nào lỗi console | e2e hai bản |
| AC-103M-3-8 | PD-1061 | Phòng đang chơi Xe Mỏ, có bé máy cũ đang chờ ngoài ván | Đội trưởng rời giữa ván | Bé đang chờ xếp sau mọi bé trong ván (luật máy chủ đang có, không sửa máy chủ); còn bé trong ván thì bé đó nhận | vitest relay |
| AC-103M-3-9 | PD-1204 | Phòng 2 bé, đang đếm 3-2-1 | Một bé mất sóng, chỉ còn một bé | Huỷ đếm, không ai bị đưa vào ván; bạn nối lại thì đội trưởng bấm 🚀 đếm lại. Phòng còn ≥ 2 bé đang nối thì đếm tiếp | vitest |

### US-103M-4 · Thưởng đúng một lần

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103M-4-1 | PD-616, 617 | Bé chưa từng xong Xe Mỏ | Xe tới ga cuối | Mỗi máy nhận EXP + vàng = hợp đồng Trung bình Mỏ theo cấp bé đó (kẹp trong dải vùng), đúng một lần; không phụ thuộc khoảng cách tới xe, số đội, vai | vitest ở 1, 2, 3, 6 bé |
| AC-103M-4-2 | PD-616 | Bé đã nhận | Chơi lại, tải lại ở màn thắng, mở hai tab, đổi chủ | Không nhận thêm EXP / vàng; màn thắng vẫn hiện | vitest + e2e |
| AC-103M-4-3 | PD-1058 | Bé đứt mạng đúng lúc xong, nối lại trong 150 s | Vào lại | Nhận thưởng một lần | e2e |
| AC-103M-4-4 | PD-928 | Bé rời hẳn trước lúc xong; hoặc bé vào sau khi đã xong | — | Không nhận thưởng lượt đó; lần đầu vẫn còn nguyên cho lượt sau | vitest |
| AC-103M-4-5 | PD-528 · PD-1067 | Bé xong Xe Mỏ lần đầu | Mở Bộ sưu tập | Có «Danh hiệu Người Dẫn Xe» (một lần, không cộng chỉ số); «Xe Mỏ Hộ Tống» vẫn chơi lại được | vitest |

## Tự soát trạng thái (việc 1 của thẻ)

| Trạng thái | AC |
|---|---|
| 1 bé | 2-5 |
| 2 bé | 2-1..2-4 |
| 3 bé | 2-6 |
| 4–6 bé | 2-7 |
| Rớt mạng | 3-1..3-3 |
| Vào giữa ván | 3-4 |
| Đổi đội trưởng | 3-5, 3-8 |
| Tải lại | 3-6, 4-2 |
| Máy bản cũ | 3-7, 3-8 |
| Thưởng đúng một lần | 4-1..4-4 |

## 5. Hình cần vẽ

| Hình | Số | Ai |
|---|---|---|
| Ảnh thẻ Xe Mỏ | 1 | Dom |
| Ghi ray: chưa gạt / đã gạt (kèm dấu vai) | 2 | Dom |
| Mốc canh: tắt / bật | 2 | Dom |
| Xe chở gương (dùng lại xe mỏ sẵn có; chỉ vẽ thùng gương nếu chưa có) | 0–1 | Dom |
| Nút hình vùng Mỏ ở hàng chọn nhiệm vụ đội | dùng icon vùng sẵn có | — |
| **Tổng tối đa** | **6** | |

## 6. Câu cần thu giọng

| Câu | Đã có giọng |
|---|---|
| 3 câu thoại mục 2 (Cô Bông ×2, Bơ ×1) | có (nguyên văn `story.json`) |
| «Xe Mỏ Hộ Tống» (chạm thẻ) | **chưa: 1** |
| «Canh đường ray», «Chuyển hai ghi đường ray», «Hộ tống xe chở gương qua ba ga» (chạm dòng mục tiêu, nếu mục tiêu được đọc) | Dev kiểm `tts-gen`; chưa có thì **tối đa 3** |
| Câu giới thiệu hai vai lúc vào màn | chưa có trong kịch bản: **không đặt**, xem Q-2 |

## 7. Số cần Kane chốt (người trả lời: Kane, sau lượt đo)

| Số | Đề xuất [TẠM, chưa đo] |
|---|---|
| Số ghi ray / mốc canh / ga | 2 / 2 / 3 |
| Quái phục: mấy ga đầu, mỗi ga mấy con | **Chốt (PD-1138):** 2 ga đầu theo đường xe đi; mỗi ga 2 / 3 / 4 / 5 / 5 / 6 con cho 1..6 bé (2 × `partyScale.guardCountMul`, làm tròn). `Docs/balance/XE-MO-QUAI-PHUC.md`, nhánh `docs/mine-ambush` |
| Cỡ mê cung và thời gian một ván | mê cung vùng Mỏ như nhiệm vụ cốt truyện; đích 5–8 phút cho 2 bé |
| Hệ số thưởng | 1,0 × hợp đồng Trung bình (PD-528) |

## 8. Cắt được nếu trễ (theo thứ tự cắt)

1. Quái phục ở ga (đỡ phải chuyển trường `ambush`).
2. Câu giọng tên nhiệm vụ và nhãn bước.
3. Bước s2 mốc canh: chỉ còn s1 + xe; khi đó mất vai Canh Gác và huy hiệu của vai đó (cắt cuối cùng; PD-1095: chưa đồng ý cắt).

Không cắt: một mình không kẹt, thưởng một lần, chặn máy cũ.

## 9. Câu đã chốt

Không còn câu mở.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-1 | Ghi ray bấm một lần hay xoay nhiều nấc? | Bấm một lần (bước `role`). | PD-1068 |
| Q-2 | Bạn còn nối mà đứng yên không làm việc của vai? | Chờ, không tự chuyển, như Hai Đèn. | PD-1069 |
| Q-3 | Danh hiệu lần đầu của Xe Mỏ? | Trao «Người Dẫn Xe» (PD-1067). | PD-1070 |
| Q-4 | Nhiều nhiệm vụ đội thì thẻ sảnh bày sao? | Một thẻ, hàng nút vùng. | PD-1071 |
| Q-5 | Bản đích của Xe Mỏ? | 1.0.3 (PD-1097). | PD-1072 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Celine · bản đầu, thẻ K-260101-257.

- v1.01 · 2027-01-02 · (PO) Mia · PD-1067..1072, 1093: chốt 5 câu, danh hiệu, +AC-103M-4-5, sửa AC-103M-3-8 theo PD-1061. 28 AC. K-260101-262.
- v1.02 · 2027-01-02 · (PO) Mia · PD-1100..1102, 1109: câu giới thiệu, bỏ thoại mở đầu ở ván đội, thứ tự thưởng rồi ra cổng, +AC-103M-1-6. 29 AC. Lời thu giọng: `VOICE-103.md`. K-260101-275.
- v1.03 · 2027-01-02 · (PO) Mia · PD-1138: mục 7, số quái phục theo cỡ đội và «ga đầu» theo đường xe. K-260101-323.
- v1.04 · 2027-01-02 · (PO) Mia · FC-103M-1-5: ẩn đổi thành khoá (PD-1162), K-260101-346.
- v1.05 · 2027-01-02 · (PO) Mia · +AC-103M-3-9 (PD-1204). K-260101-424.
