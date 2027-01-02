Phiên bản: v1.03 · 2027-01-02

# 1.0.3 · Nhiệm vụ đội Đầm Lầy Sương, Thành Cổ, Lâu Đài · User Story + AC Dev-Ready

Thẻ K-260101-257 · (BA) Celine (BA-1) · mục #23. Trạng thái: Mia đã viết lời thiếu và chốt câu mở (v1.01), chờ Ben ước. Chỉ tài liệu.

**Story:** là bé, con muốn ở ba vùng sau cũng có việc chia cho từng bạn, để cả đội cùng mở được đường.

## 0. Nguồn, phạm vi, luật

Nguồn đọc 02/01: `PLAN-100-103.md` v1.11 (#23), `GAMEPLAY-NEXT-PLAN.md` mục 2.3 (tên 3 nhiệm vụ), PD-475, 519, 528, 529, 611..618, 750; `US-101-DOI-4-6.md` v1.11; lời thoại `src/content/data/story.json` và `Story/` tại `origin/wk/102-int` @ `f7ecec5b`.

**Trong phạm vi:** ba nhiệm vụ đội «Cầu Gãy», «Tường Đổi Chỗ», «Gương Nhật Nguyệt». **Ngoài phạm vi:** Xe Mỏ (`US-103-XE-MO.md`), huy hiệu (`US-103-HUY-HIEU-VAI.md`), nhiệm vụ 4–6 vai (#67), loại bước mới (kể cả `handoff` «bé này nhặt bé kia đặt», chưa có trong mã), quái hay bẫy mới, thoại mới.

**Luật cứng:** như `US-103-XE-MO.md` mục 0.

## 1. Cơ chế dùng lại

Bước `role`, `together`, `anchor`, `rotate`, `spawner`; hạ về dạng một người; dấu vai; thưởng `story` một lần; chọn nhiệm vụ đội theo vùng và cờ nội dung mới (hai việc nối này mô tả ở `US-103-XE-MO.md` mục 1, làm một lần cho cả bốn). **0 loại bước mới.** Chỉ bước `role` khoá theo vai; các bước khác bé nào cũng làm.

Giới hạn của mã (đọc `seatHasRole`): muốn chia việc phải có **từ 2 bước `role` trở lên**; một bước `role` đơn thì ghế nào cũng làm được. Cả ba nhiệm vụ dưới đây có đúng 2 bước `role`.

## 2. Dữ liệu đề xuất

Chung: `kind: side`, `giver: lam`, `minLevel: 1`, `prereq: []`, cờ `coopQuests`, mở khi vùng đã mở (PD-528), không quà vật phẩm.

### 2.1 `coop_swamp` «Cầu Gãy» (Đầm Lầy Sương)

| Bước | Loại | Vai | Số | Sau | Nhãn (nguồn) |
|---|---|---|---|---|---|
| s1 | `role` | `light` | 3 đèn | — | «Thắp 3 đèn trụ» (`coop_forest`) |
| s2 | `role` | `guard` | 1 chốt cầu | — | «Giữ chốt cầu» (N1) |
| s3 | `spawner` | cả đội | 1 cổng quái | — | «Tắt một nguồn nhiễu» (MQ03-03) |

### 2.2 `coop_citadel` «Tường Đổi Chỗ» (Thành Cổ)

| Bước | Loại | Vai | Số | Sau | Nhãn (nguồn) |
|---|---|---|---|---|---|
| s1 | `anchor` | cả đội | 2 điểm neo | — | «Dùng hai điểm neo giữ đường» (MQ07-02) |
| s2 | `role` | `hold_door` | 1 then cửa | — | «Giữ then cửa» (N2) |
| s3 | `role` | `guide` | 3 mốc phòng | s1 | «Vượt ba phòng xoay» (MQ07-02) |

### 2.3 `coop_castle` «Gương Nhật Nguyệt» (Lâu Đài)

| Bước | Loại | Vai | Số | Sau | Nhãn (nguồn) |
|---|---|---|---|---|---|
| s1 | `rotate` (gương) | cả đội | 3 gương | — | «Điều chỉnh gương ngày/đêm» (MQ09-02) |
| s2 | `role` | `light` | 3 đèn | — | «Mở ba trụ đèn thấp» (MQ09-02) |
| s3 | `role` | `hold_door` | 1 then | — | «Giữ then cổng» (N3) |
| s4 | `together` | 2 bé cùng lúc | 2 đĩa nhật / nguyệt | s1, s2, s3 | «Cùng gạt đĩa Mặt Trời, Mặt Trăng» (N4) |

## 3. Bé làm gì, thấy gì, nghe gì

**Câu giới thiệu ở sảnh (PD-1109):** Cầu Gãy «Bạn thắp đèn, bạn giữ chốt cầu, rồi cùng đóng cổng quái.» · Tường Đổi Chỗ «Cùng giữ tường đứng yên. Bạn giữ then, bạn dẫn đường.» · Gương Nhật Nguyệt «Xoay gương, thắp đèn, rồi hai bạn cùng gạt một lúc!». Ván đội **không** phát thoại mở đầu (PD-1101): cột «Mở đầu» chỉ dùng khi chơi một mình như đang có.

| Nhiệm vụ | Mở đầu (nguyên văn, có giọng) | Bé làm | Bé thấy | Kết (nguyên văn) |
|---|---|---|---|---|
| Cầu Gãy | Bà Sậy: «Mang từng bước thôi. Cầu còn chưa có chỗ đặt.» · Bơ: «Kế hoạch trước, đồ đạc sau.» (MQ05-03) | một bạn thắp ba đèn, bạn kia giữ chốt cầu, đóng cổng quái | đèn sáng dần, cầu liền lại khi đủ ba bước | Bà Sậy: «Cầu liền rồi. Mình qua từng bước nhé.» (N5, lời mới) |
| Tường Đổi Chỗ | Sữa: «Cái ghế bình tĩnh hơn mình.» · Kem: «Vì nó đang ở điểm neo.» · Bơ: «Mình học cái ghế ở điểm đó thôi nhé.» (MQ07-02) | neo tường, bạn giữ then, bạn dẫn đi qua ba phòng | tường quanh điểm neo đứng yên, đường mở | Cô Bông: «Đã tới nơi, lại có đường về.» (SQ-BUON-04) |
| Gương Nhật Nguyệt | Tí Tách: «Tớ sáng thế này đủ chưa?» · Bơ: «Đủ thấy đường rồi.» (MQ09-02) | xoay gương, thắp đèn, giữ then, rồi hai bạn cùng gạt hai đĩa | tia sáng chạy qua gương, cổng mở | Kem: «Lần này, không ai phải làm một mình.» (MQ10-03) |

Ghi chú soát: câu MQ10-03 nằm gần cuối truyện, bé có thể nghe trước (chấp nhận, PD-1076).

## 4. User Story và AC

### US-103N-1 · Thấy, chọn, vào

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103N-1-1 | PD-528 · PD-750 | Cờ `coop` bật, vùng Đầm / Thành Cổ / Lâu Đài đã mở | Mở bảng nhiệm vụ vùng đó | Có đúng 1 thẻ nhiệm vụ đội của vùng: hình trước, tên sau, 🎁 không số, ≥ 44 px | e2e 3 vùng + ảnh |
| AC-103N-1-2 | PD-614 | Đội trưởng, cả phòng đủ cờ | Chọn thẻ nhiệm vụ đội rồi vùng | Hàng nút vùng có tối đa 5 hình (chỉ vùng đội trưởng đã mở), không cuộn dọc ở 667×375 và 932×430; khách thấy đúng lựa chọn | e2e + ảnh |
| AC-103N-1-3 | PD-1064 | Khách chưa mở vùng, cấp thấp | 🚀 | Vẫn vào, làm được, nhận thưởng nhiệm vụ; vùng không được mở khoá cho khách | e2e |
| AC-103N-1-4 | PD-618 | 1 bé | Mở từ bảng nhiệm vụ | Vào được không cần phòng | e2e |
| FC-103N-1-5 | AC-092-7-10 · PD-1162 | Cờ `coop` tắt | Mở bảng, tạo phòng, chơi nhiệm vụ cũ | Ba nhiệm vụ hiện **khoá** (`US-103-PHAN-KHOA` L4, L5, L9), không vào được; golden không đổi | vitest golden + e2e |
| AC-103N-1-6 | PD-1100, 1109 | Chọn một trong ba nhiệm vụ ở sảnh | Chạm ba hình / 🔊 | Màn phóng to đúng ba hình cách chơi của nhiệm vụ đó, không thẻ to; in tên và câu giới thiệu; đọc tên rồi câu; tắt tiếng thì chữ vẫn có | e2e + ảnh |

### US-103N-2 · Chơi: một, hai, ba và tới sáu bé

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103N-2-1 | PD-611 | 2 bé, mỗi nhiệm vụ | Vào | Ghế 1 nhận vai của bước `role` đầu, ghế 2 vai của bước `role` sau; vật của vai nào chỉ bé đó dùng được; bước không phải `role` ai cũng làm | vitest 3 nhiệm vụ |
| AC-103N-2-2 | AC-092-9-2 | Cầu Gãy, 2 bé | Thắp đủ 3 đèn, bật chốt, đóng cổng quái (thứ tự bất kỳ) | Nhiệm vụ xong; trước đó cổng quái còn mở thì còn sinh quái theo luật sẵn có | e2e |
| AC-103N-2-3 | GAMEPLAY 2.3 | Tường Đổi Chỗ | Bật một điểm neo | Các tường đổi chỗ quanh điểm đó đứng yên như nhiệm vụ cốt truyện; ba mốc phòng chỉ dùng được sau đủ hai neo | vitest |
| AC-103N-2-4 | PD-519 | Gương Nhật Nguyệt | Xoay đủ 3 gương tới đúng ký hiệu, đủ đèn, đủ then | Hai đĩa nhật / nguyệt mở; đích gương hiện bằng ký hiệu, không cần phân biệt màu; xoay quá thì xoay tiếp tới đúng, không phạt | e2e |
| AC-103N-2-5 | PD-529 · AC-092-7-1 | s4 đang mở, ≥ 2 bé | Hai bé khác nhau gạt hai đĩa trong 1,5 s | Xong; một bé gạt hai đĩa liên tiếp không tính; quá 1,5 s thì gạt lại, không phạt, không đồng hồ nhìn thấy | vitest |
| AC-103N-2-6 | PD-519, 618 | 1 bé, mỗi nhiệm vụ | Chơi hết | Bé dùng được mọi vật; hai đĩa gạt lần lượt; Tường và Gương xong được; không bạn máy | vitest `solo` 3 nhiệm vụ + e2e |
| AC-103N-2-7 | PD-611 | 3 bé | Vào | Ghế 1, 3 cùng vai đầu; ghế 2 vai sau; không màn chọn vai | vitest |
| AC-103N-2-8 | AC-101-5-4 · PD-884 | 4, 5, 6 bé | Vào | Vai chia xen kẽ theo ghế; số vật như mục 2; s4 cần 2 bé bất kỳ (không cần cả đội) | vitest 4, 5, 6 |
| AC-103N-2-9 | AC-092-7-7 | Bé hoặc cả đội ngã | Đỡ / hồi sinh | Theo luật sẵn có; vật đã bật, gương đã đúng giữ nguyên; không «thua» | vitest |
| AC-103N-2-10 | AC-092-7-8, 7-9 | 667×375 (chừa 21 px), 932×430; giảm chuyển động | Đang chơi | Khung mục tiêu 4 dòng (Gương) không che cần, nút chiêu; không cuộn dọc; trạng thái vật nhận bằng hình, không chỉ màu; không nhấp nháy khi giảm chuyển động | e2e ảnh |
| AC-103N-2-11 | PD-475 | Mọi số bé | Bạn bật một vật | Mọi máy thấy cùng tiến độ trong khung mục tiêu | e2e hai máy |

### US-103N-3 · Rớt mạng, vào giữa ván, đổi đội trưởng, tải lại, máy cũ

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103N-3-1 | PD-529 | 2 bé, một bé vắng ≥ 5 s, ở từng bước của từng nhiệm vụ | Bé còn lại làm tiếp | Bước `role` và `together` dở chuyển dạng một người; xong được; 0 ca kẹt | vitest ma trận bước × rớt |
| AC-103N-3-2 | PD-612 | s4 đang mở, còn 2 bé trong 3 | 1 bé vắng | Vẫn cần 2 bé cùng gạt (đủ người) | vitest |
| AC-103N-3-3 | PD-613 | Nối lại trong 150 s | Vào lại | Đúng ghế, đúng tiến độ; bước đã chuyển một người giữ nguyên dạng đó | e2e |
| AC-103N-3-4 | AC-101-2-5 | Bé mới vào giữa ván | Vào | Thấy đúng đèn, gương, neo đã xong; tường đã neo đứng yên trên máy đó; nhận vai theo ghế | e2e |
| AC-103N-3-5 | PD-703 | Đội trưởng rời / vắng quá 15 s | Chuyển chủ | Tiến độ, nấc gương, dạng một người giữ nguyên; lần gạt `together` dở được bỏ, gạt lại; không nhận thưởng hai lần; 0 lỗi console | vitest + e2e |
| AC-103N-3-6 | PD-613 | Tải lại trang giữa ván | Về phòng trong 150 s | Như 3-3 | e2e |
| AC-103N-3-7 | PD-869 | Máy không có nội dung ba nhiệm vụ này trong phòng | Trước ván / xin vào giữa ván | Trước ván: «Bắt đầu» mờ 🔒, dòng bé đó 🔒🔄. Giữa ván: không vào, ván không đổi; không lỗi; đội trưởng rời thì bé này xếp sau mọi bé trong ván (PD-1061, không sửa máy chủ) | e2e hai bản |

### US-103N-4 · Thưởng đúng một lần

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103N-4-1 | PD-616, 617 | Bé chưa xong nhiệm vụ đó | Bước cuối xong | Nhận EXP + vàng hợp đồng Trung bình của vùng theo cấp bé, đúng một lần cho mỗi nhiệm vụ; không theo khoảng cách, vai, số bé | vitest 3 × (1, 2, 3, 6 bé) |
| AC-103N-4-2 | PD-616 | Đã nhận | Chơi lại, tải lại, hai tab, đổi chủ | Không nhận thêm | vitest + e2e |
| AC-103N-4-3 | PD-1058 | Đứt đúng lúc xong, nối lại trong 150 s | Vào lại | Nhận một lần | e2e |
| AC-103N-4-4 | PD-928 | Rời hẳn trước khi xong, hoặc vào sau khi xong | — | Không nhận; lần đầu còn cho lượt sau | vitest |
| AC-103N-4-5 | PD-520 | Bảng thắng ≥ 2 bé | Xong | Huy hiệu vai theo `US-103-HUY-HIEU-VAI.md` | e2e |
| FC-103N-4-6 | AC-092-8-6 | Mọi chữ và thoại của ba nhiệm vụ | Quét | Thoại chỉ là câu ở mục 3 (gồm N5); nhãn đúng mục 2; không chữ giữ chỗ | vitest quét |
| AC-103N-4-7 | PD-528 · PD-1067 | Bé xong lần đầu một nhiệm vụ đội (kể cả «Hai Đèn») | Mở Bộ sưu tập | Có đúng danh hiệu của nhiệm vụ đó: «Người Thắp Hai Đèn», «Người Nối Cầu», «Người Neo Tường», «Người Xoay Gương»; một lần, không cộng chỉ số | vitest |

## Tự soát trạng thái (việc 1 của thẻ)

| Trạng thái | AC |
|---|---|
| 1 bé | 1-4, 2-6 |
| 2 bé | 2-1..2-5 |
| 3 bé | 2-7 |
| 4–6 bé | 2-8 |
| Rớt mạng | 3-1..3-3 |
| Vào giữa ván | 3-4 |
| Đổi đội trưởng | 3-5 |
| Tải lại | 3-6, 4-2 |
| Máy bản cũ | 3-7 |
| Thưởng đúng một lần | 4-1..4-4 |

## 5. Hình cần vẽ

| Hình | Số | Ai |
|---|---|---|
| Ảnh thẻ 3 nhiệm vụ | 3 | Dom |
| Cầu Gãy: cầu gãy / cầu liền; chốt cầu tắt / bật | 4 | Dom |
| Then cửa tắt / bật (dùng cho Tường và Gương) | 2 | Dom |
| Mốc phòng tắt / bật | 2 | Dom |
| Đĩa nhật, đĩa nguyệt (mỗi đĩa tắt / bật, khác hình không chỉ khác màu) | 4 | Dom |
| Đèn, gương, điểm neo, cổng quái | dùng hình sẵn có | — |
| **Tổng** | **15** | |

## 6. Lời mới do PO viết (PD-1066, 1067) và câu cần thu giọng

| Mã | Lời |
|---|---|
| N1 | «Giữ chốt cầu» |
| N2 | «Giữ then cửa» |
| N3 | «Giữ then cổng» |
| N4 | «Cùng gạt đĩa Mặt Trời, Mặt Trăng» |
| N5 | Bà Sậy: «Cầu liền rồi. Mình qua từng bước nhé.» |
| N6–N8 | danh hiệu «Người Nối Cầu», «Người Neo Tường», «Người Xoay Gương» (Hai Đèn: «Người Thắp Hai Đèn») |

Đây là lời mới, không có trong kịch bản gốc. **Thu giọng:** N5 (1) + 3 tên nhiệm vụ + N1–N4 nếu mục tiêu được đọc; danh hiệu chỉ là chữ trong Bộ sưu tập. Tối đa 8 câu; thoại nguyên văn đã có giọng.

## 7. Số cần Kane chốt (người trả lời: Kane, sau lượt đo)

| Số | Đề xuất [TẠM, chưa đo] |
|---|---|
| Đèn / gương / neo / mốc phòng / cổng quái | 3 / 3 / 2 / 3 / 1 |
| Nấc mỗi gương | 4 (như MQ09-02) |
| Cửa sổ `together` | 1,5 s (PD-612) |
| Thời gian một ván, 2 bé | đích 5–8 phút |
| Hệ số thưởng | 1,0 × hợp đồng Trung bình (PD-528) |

## 8. Cắt được nếu trễ (theo thứ tự cắt)

1. Danh hiệu lần đầu (N6–N8). 2. Hình riêng cầu / đĩa / then: dùng hình mốc sẵn có. 3. s4 «cùng gạt» của Gương. 4. Cả nhiệm vụ, cắt theo thứ tự Lâu Đài, Thành Cổ, Đầm (mỗi vùng một thẻ Dev riêng được; PD-1095: chưa đồng ý cắt, cắt phải hỏi chủ dự án). Không cắt: một mình không kẹt, thưởng một lần, chặn máy cũ.

## 9. Câu đã chốt

Không còn câu mở.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-1 | Kế hoạch gán vai cho cả bước thứ tự / neo / gương, mã chỉ khoá vai ở bước `role`? | Giữ mã: 2 bước `role` mỗi nhiệm vụ, bước kia ai cũng làm; đèn Cầu Gãy không cần thứ tự. | PD-1073 |
| Q-2 | `handoff` (bé này nhặt bé kia đặt) của Tường? | Bỏ, thay bằng then cửa + mốc phòng. | PD-1074 |
| Q-3 | Gương Nhật Nguyệt 3 vai hay 2? | 2 vai (Thắp Đèn, Giữ Cửa); gương ai cũng xoay. | PD-1075 |
| Q-4 | Dùng lại câu cốt truyện, kể cả MQ10-03 gần cuối truyện? | Dùng. | PD-1076 |
| Q-5 | Bản đích của ba nhiệm vụ? | 1.0.3 (PD-1097). | PD-1077 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Celine · bản đầu, thẻ K-260101-257.

- v1.01 · 2027-01-02 · (PO) Mia · PD-1066, 1067, 1073..1077, 1093: lời N1..N5, danh hiệu, chốt 5 câu, +AC-103N-4-7. 30 AC. K-260101-262.
- v1.02 · 2027-01-02 · (PO) Mia · PD-1100, 1101, 1109: ba câu giới thiệu, +AC-103N-1-6. 31 AC. Lời thu giọng: `VOICE-103.md`. K-260101-275.
- v1.03 · 2027-01-02 · (PO) Mia · FC-103N-1-5: ẩn đổi thành khoá (PD-1162), K-260101-346.
