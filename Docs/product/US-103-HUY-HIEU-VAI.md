Phiên bản: v1.00 · 2027-01-02

# 1.0.3 · Huy hiệu vai kết trận · User Story + AC Dev-Ready

Thẻ K-260101-257 · (BA) Celine (BA-1) · mục #9. Trạng thái: chờ Mia nghiệm thu, Ben ước. Chỉ tài liệu. Tệp này thay US-092-10 (`US-092.md`, AC-092-10-*) làm bản đang dùng.

**Story:** là bé, con muốn lúc thắng thấy huy hiệu của việc con làm, để biết bạn nào cũng góp sức, không ai hơn ai.

## 0. Nguồn, phạm vi, luật

Nguồn đọc 02/01: `GAMEPLAY-NEXT-PLAN.md` mục 1.1 (#5), 2.3; `US-092.md` US-092-10; PD-520, 527, 529, 613, 618, 750; `US-101-DOI-4-6.md` v1.11. Mã `origin/wk/102-int` @ `f7ecec5b`: `roleMark.ts` (4 vai `hold_door`, `light`, `guide`, `guard`), `seatHasRole`, màn kết quả đội.

**Trong phạm vi:** huy hiệu ở màn thắng của **nhiệm vụ đội** (Hai Đèn, Xe Mỏ, ba vùng sau). **Ngoài phạm vi:** Giữ Cổng, Giữ Đèn, ván thường, đua; lưu / sưu tập huy hiệu; điểm, thứ hạng; XP tổ đội; chỉ số.

**Tên dễ lẫn:** game đã có «Huy hiệu Rừng», «Huy hiệu Mỏ»… là **nguyên liệu** (`materials.json`). Huy hiệu vai không phải nguyên liệu, không vào túi, không dùng hình khiên tròn của nguyên liệu.

**Luật cứng:** như `US-103-XE-MO.md` mục 0.

## 1. Bé thấy, nghe

| Vai | Hình (Dom chốt; gợi ý) | Chữ ngắn (sẵn trong mã) |
|---|---|---|
| `hold_door` | bàn tay giữ cánh cửa | «Giữ Cửa» |
| `light` | ngọn đèn | «Thắp Đèn» |
| `guide` | lá cờ chỉ đường | «Dẫn Đường» |
| `guard` | con mắt canh | «Canh Gác» |

Màn thắng: một hàng, mỗi bé một ô gồm chân dung + màu và số ghế + huy hiệu (hình to) + chữ ngắn dưới. Bé của máy đó có viền sáng. Chạm huy hiệu thì đọc tên vai. Không có số đòn, sao, cúp, «nhất».

## 2. User Story và AC

### US-103H-1 · Nhận huy hiệu

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103H-1-1 | AC-092-10-1 · PD-520 | Nhiệm vụ đội, 2 bé | Xong | Màn thắng có 2 ô, mỗi bé đúng 1 huy hiệu | e2e |
| AC-103H-1-2 | PD-527 | Ván dựng với ≥ 2 bé | Xác định huy hiệu | Huy hiệu = vai **đầu tiên theo thứ tự bước** được giao cho ghế đó lúc vào (bé giữ nhiều vai vẫn 1 huy hiệu) | vitest mọi cỡ 2..6 × mọi nhiệm vụ đội |
| AC-103H-1-3 | PD-520 | 3 bé | Xong | 3 ô, mỗi bé 1; hai bé cùng vai thì cùng hình, vẫn hai ô | e2e |
| AC-103H-1-4 | AC-101-5-4 | 4, 5, 6 bé | Xong | Đủ 4–6 ô trong một hoặc hai hàng, huy hiệu ≥ 44 px, không cuộn dọc ở 667×375 (chừa dưới 21 px) và 932×430; nút tiếp tục luôn thấy | e2e ảnh từng cỡ |
| AC-103H-1-5 | AC-092-10-3 | 1 bé làm nhiệm vụ đội | Xong | Không hàng huy hiệu, không ô trống hay khoá, không chữ «rủ bạn để nhận»; thưởng không đổi | vitest + e2e |
| AC-103H-1-6 | AC-092-10-2 | Bé không bấm vật nào cả ván | Xong | Vẫn có huy hiệu của vai được giao | vitest |
| AC-103H-1-7 | AC-092-10-4 | Bảng thắng | Quét chữ và hình | Không điểm số, số thứ tự 1-2-3, «thua», MVP, so sánh; các ô cùng cỡ, thứ tự theo số ghế | vitest quét + soát |
| AC-103H-1-8 | AC-092-10-5 | Giảm chuyển động bật | Huy hiệu hiện | Hiện thẳng, không bay, không nhấp nháy | soát |
| AC-103H-1-9 | PD-520 | Bé chạm một huy hiệu (kể cả của bạn) | Chạm | Đọc tên vai; tắt tiếng thì không đọc, chữ vẫn có | e2e |

### US-103H-2 · Rớt mạng, vào giữa ván, đổi đội trưởng, tải lại, máy cũ

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103H-2-1 | PD-527, 529 | 2 bé, một bé vắng ≥ 5 s, bước chuyển dạng một người, bạn còn lại làm nốt | Xong | Bé còn lại vẫn có huy hiệu vai đầu của mình (ván đã từng có 2 bé) | vitest + e2e |
| AC-103H-2-2 | PD-613 · PD-1058 | Bé vắng nối lại trong 150 s, trước hoặc đúng sau lúc xong | Thấy màn thắng | Thấy huy hiệu vai lúc đầu của mình; bạn khác thấy ô của bé đó | e2e |
| AC-103H-2-3 | PD-928 | Bé rời hẳn trước khi xong | Xong | Không có ô của bé đó; các bé còn lại giữ huy hiệu, không đổi vai | vitest |
| AC-103H-2-4 | PD-527 | Bé vào giữa ván rồi ván xong | Xong | Có huy hiệu theo vai đầu tiên giao cho ghế đó lúc vào; huy hiệu của bé khác không đổi. Ghế dùng lại: bé mới tính riêng, không lấy huy hiệu của bé cũ | vitest |
| AC-103H-2-5 | PD-527 | Ván bắt đầu 1 bé (chưa ai vào), bạn vào giữa ván | Xong khi đang 2 bé | Cả hai có huy hiệu; bé đầu lấy vai đầu tiên trong danh sách vai | vitest |
| AC-103H-2-6 | PD-703 | Đổi đội trưởng giữa ván hoặc đúng lúc thắng | Màn thắng | Huy hiệu mỗi ghế như trước khi đổi chủ; hai máy thấy giống nhau | vitest + e2e |
| AC-103H-2-7 | PD-520 | Tải lại trang ở màn thắng | Mở lại | Không bắt buộc hiện lại; không lỗi; không ảnh hưởng thưởng | e2e |
| AC-103H-2-8 | PD-869 | Đội trưởng bản mới, khách bản chơi được nhiệm vụ đó nhưng chưa có huy hiệu; hoặc ngược lại | Xong | Máy có huy hiệu thì hiện đủ ô; máy cũ thấy màn thắng cũ; không lỗi, không chặn vào ván vì thiếu huy hiệu | e2e hai bản |

### US-103H-3 · Chỉ là hình, không đụng thưởng

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103H-3-1 | PD-520 | Bé nhận huy hiệu | So trước / sau | Chỉ số, Chiến lực, túi, vàng, EXP, cờ lưu không đổi vì huy hiệu; không ghi gì vào bản lưu | vitest |
| AC-103H-3-2 | PD-616 | Chơi lại nhiệm vụ đã xong | Xong lần nữa | Huy hiệu vẫn hiện; thưởng EXP / vàng không thêm | e2e |
| FC-103H-3-3 | AC-092-10-6 | Màn thắng | Quét | Không bảng xếp hạng, không gửi huy hiệu hay dữ liệu cá nhân ra ngoài phòng | vitest quét |

## Tự soát trạng thái (việc 1 của thẻ)

| Trạng thái | AC |
|---|---|
| 1 bé | 1-5, 2-5 |
| 2 bé | 1-1, 1-2 |
| 3 bé | 1-3 |
| 4–6 bé | 1-4 |
| Rớt mạng | 2-1..2-3 |
| Vào giữa ván | 2-4, 2-5 |
| Đổi đội trưởng | 2-6 |
| Tải lại | 2-7 |
| Máy bản cũ | 2-8 |
| Thưởng đúng một lần | 3-1, 3-2 (huy hiệu không phải thưởng, không lưu) |

## 3. Cơ chế dùng lại

Giao vai (`seatHasRole`, `coopRoles`), tên 4 vai (`ROLE_MARKS`), màu / số ghế, màn thắng đội sẵn có. Phải thêm: nhớ «vai đầu theo ghế» và «ván đã từng có ≥ 2 bé» (qua đổi chủ), hàng huy hiệu ở màn thắng.

## 4. Hình cần vẽ

| Hình | Số | Ai |
|---|---|---|
| Huy hiệu 4 vai, khuôn khác hẳn huy hiệu nguyên liệu | 4 | Dom |
| Dấu vai nhỏ trên đầu / trên vật (thay ✋💡🚩👀 đang tạm; thu nhỏ từ 4 hình trên) | 0 thêm | Dom |

## 5. Câu cần thu giọng

«Giữ Cửa», «Thắp Đèn», «Dẫn Đường», «Canh Gác»: **4 câu** (tên đã có trong mã; chưa thấy tệp giọng, Dev kiểm `tts-gen`). Không thêm câu khen.

## 6. Số cần Kane chốt

Không có số cân bằng. Một số trình bày cho Dom: huy hiệu ≥ 44 px (đích 56 px khi ≤ 3 bé).

## 7. Cắt được nếu trễ

1. Đọc tên khi chạm (bỏ 4 câu giọng). 2. Viền sáng ô của mình. 3. Hiện lại cho bé nối lại đúng sau lúc xong (AC-103H-2-2 nửa sau). Không cắt: ai cũng có, một mình không có gì thiếu, không lưu, không xếp hạng.

## 8. Câu chờ Mia

| # | Câu | Mặc định | Vì sao |
|---|---|---|---|
| Q-1 | PD-527 nói lấy vai «giữ lâu nhất» khi vai gộp; cần đo thời gian không? | Không đo: luôn lấy vai lúc đầu | Vai gộp chỉ thêm vai, vai lúc đầu luôn được giữ lâu nhất hoặc hoà (hoà lấy vai đầu, đúng PD-527) |
| Q-2 | «≥ 2 bé thật» tính lúc nào? | Ván đã từng có ≥ 2 bé cùng lúc | Bạn rớt không làm bé còn lại mất huy hiệu |
| Q-3 | Chữ «Huy hiệu» trùng nguyên liệu; màn thắng có cần tiêu đề? | Không tiêu đề, chỉ hình + tên vai | Hình trước chữ, tránh lẫn |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Celine · bản đầu, thẻ K-260101-257.
