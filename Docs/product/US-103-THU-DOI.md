Phiên bản: v1.00 · 2027-01-02

# 1.0.3 · Thử Đội chơi chung (#10, K-809) · khung User Story

(PO) Mia · thẻ K-260101-275 (phần của K-260101-261). Khung để Ben ước; BA làm đủ mức Dev-Ready sau khi chủ dự án giữ #10. Chưa sửa mã, chưa chạy test.

**Story:** là bé chơi chung, con muốn làm Thử Đội (cấp 30) cùng bạn, để mở tầng T3 là việc cùng làm.

## 0. Nguồn
`PLAN-100-103.md` v1.12 #10 · PD-568, 579, 620, 750, 1097 · `US-092.md` US-092-18 (AC-092-18-1..7) · `UX-REVIEW-093.md` DR-17 / UX-20 · thẻ K-809, K-260101-261 · `talentQuests.json` và `lobby.tsx` tại `origin/wk/102-int`.

## 1. Bé làm gì (PD-1111; «mặc định» = nguồn không nói, chọn cách nhỏ nhất)
| Mục | Nội dung |
|---|---|
| Mấy bé | 2–3 bé thật, mọi máy có cờ nội dung mới (AC-092-18-3). Bé thứ 4 trở đi: nút mờ (mặc định: giữ đúng 2–3) |
| Vào từ đâu | Thẻ nhiệm vụ đội ở sảnh, thêm một nút «⚔ Thử Đội» cạnh hàng nút vùng; hiện khi bé đội trưởng đã mở Thử Đội của nghề mình (mặc định). Nghe «Cùng nhau hạ Rắn Độc Sương, mỗi bạn một việc!» |
| Màn | Đầm Lầy Sương, một màn chung cho mọi nghề (mặc định) |
| Bước 1 | Vai ✋: «Giữ công tắc cổng» (như «Hai Đèn») |
| Bước 2 | Vai 💡: «Thắp 3 đèn trụ» (như «Hai Đèn») |
| Bước 3 | Cả đội: «Đánh quái canh đầm», 6 quái (đang có) |
| Bước 4 | Sau bước 1–3: cả đội đánh Rắn Độc Sương 🐍☠ (PD-579) |
| Thắng | Hạ được Rắn Độc Sương, ra cổng như nhiệm vụ đội khác (PD-1102) |
| Thua | Không có thua riêng: ngã thì bạn đỡ hoặc hồi sinh về điểm an toàn, tiến độ giữ (PD-620 b, FC-092-18-7). Không đồng hồ |
| Thưởng | Bé đủ cấp 30 và chưa xong Thử Đội của nghề mình: mở T3, EXP + vàng của nhiệm vụ đó, một lần (AC-092-18-3, 18-5). Bé khác (chưa đủ cấp hoặc đã xong): chỉ có phần đánh quái thường (mặc định). Không danh hiệu mới |
| Một mình / có máy cũ / cờ tắt | Giữ Thử Đội một người trong Nhật ký như đang có (AC-092-18-2) |

## 2. AC
| Mã | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|
| AC-103T-1 | 2–3 bé đủ cờ, đội trưởng đã mở Thử Đội | Mở thẻ nhiệm vụ đội | Có nút «⚔ Thử Đội»; chọn thì khách thấy cùng thẻ; 667×375, 932×430 không cuộn dọc, nút ≥ 44 px | e2e + ảnh |
| AC-103T-2 | Đang chơi, 2 và 3 bé | Làm hết bước | Mỗi bé có một dấu vai; trùm chỉ ra sau bước 1–3; xong được | vitest + e2e |
| AC-103T-3 | Nhiều nghề trong một đội | Hạ trùm | Mỗi bé đủ điều kiện nhận đúng cờ `story:TL-<nghề>-30` của mình, thưởng một lần; bé khác không nhận | vitest |
| AC-103T-4 | Một bé vắng ≥ 5 s | Chơi tiếp | Bước vai hạ về một người; bé còn lại xong được (AC-092-18-4) | vitest + e2e |
| AC-103T-5 | Đổi chủ, nối lại, tải lại | — | Giữ tiến độ, không nhận thưởng hai lần (như AC-103M-3, 4) | vitest |
| AC-103T-6 | Bé một mình, có máy cũ, hoặc cờ tắt | Làm Thử Đội | Dạng một người như đang có; không treo | e2e |
| AC-103T-7 | Máy thiếu cờ trong phòng đang chọn Thử Đội | — | Như PD-1098 | e2e |
| FC-103T-8 | Mọi màn | Quét | Không đếm ngược, streak, xếp hạng, ô nhập chữ; không chữ thoại tự thêm ngoài câu giới thiệu | vitest quét |

## 3. DR-17 (sảnh mất mạng)
`lobby.tsx` trên `wk/102-int` đã có 📶✖, nút thử lại và nút đổi đường (khi bản dựng có LAN). **PO coi là đã làm**, chỉ còn một ảnh soát ở 667×375; không thêm lối «chơi trên 1 máy» (PD-563).

## 4. Phạm vi, trùng lặp, thời gian
- **Ngoài phạm vi:** trùm mới, hình mới, loại bước mới, Thử Gan / Trí / Lòng chơi chung.
- **Trùng:** cùng Đầm Lầy Sương và cùng cách chia hai vai như «Cầu Gãy» / «Hai Đèn»; điểm mới chỉ là đánh trùm chung và mở tầng cho nhiều bé.
- **Kịp không:** chỉ làm được sau N1, N4, N5 (cửa vào ván, chọn nhiệm vụ). Thưởng khác nhau theo từng bé là việc mới mà bốn nhiệm vụ kia không có, nên ước 2,5 ngày có thể thiếu (phỏng đoán, Ben ước lại).
- **Ý kiến PO:** nên chuyển 1.1.0 (PD-1112). Chưa cắt: chủ dự án chưa trả lời thì giữ ở 1.0.3, làm sau N15.

## Lịch sử
- v1.00 · 2027-01-02 · (PO) Mia · bản đầu, K-260101-275, PD-1111, 1112.
