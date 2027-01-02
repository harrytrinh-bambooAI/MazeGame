Phiên bản: v1.03 · 2027-01-02

# Lời cần thu giọng cho 1.0.3

(PO) Mia · thẻ K-260101-275 · PD-1109, 1110.

## Cách ghi (theo cách đang dùng, `tools/tts-gen.mjs`)
- **Người đọc:** mọi câu một giọng `vi-VN-Chirp3-HD-Charon`, tốc độ 0,9. Lời của nhân vật ghi tên người nói ở đầu câu («Bà Sậy. …»).
- **Khoá:** khoá trong `public/audio/voice/manifest.json` **là nguyên câu** (đúng từng dấu); tên tệp = 20 ký tự đầu của sha1(`giọng|0.9|câu`). Cột «Mã» dưới đây chỉ để gọi tên, không phải khoá.
- **Phải làm khi thu:** thêm các câu vào nguồn câu của `tts-gen.mjs` (`collectTexts`); lượt thu sau **xoá tệp không còn nguồn**. Câu `name.*`, `line.*`, `role.*` phải khớp chữ trong dữ liệu.

## Thu (24)
| # | Mã | Câu (khoá) | Giọng | Khi phát | Nguồn |
|---|---|---|---|---|---|
| 1 | `name.coop_mine` | «Xe Mỏ Hộ Tống» | Charon | chọn nhiệm vụ, 🔊 | `coopQuests.json` `title` |
| 2 | `name.coop_swamp` | «Cầu Gãy» | Charon | chọn nhiệm vụ, 🔊 | `coopQuests.json` `title` |
| 3 | `name.coop_citadel` | «Tường Đổi Chỗ» | Charon | chọn nhiệm vụ, 🔊 | `coopQuests.json` `title` |
| 4 | `name.coop_castle` | «Gương Nhật Nguyệt» | Charon | chọn nhiệm vụ, 🔊 | `coopQuests.json` `title` |
| 5 | `line.coop_mine` | «Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!» | Charon | đọc sau tên; màn phóng to | PD-1109 |
| 6 | `line.coop_swamp` | «Bạn thắp đèn, bạn giữ chốt cầu, rồi cùng đóng cổng quái.» | Charon | đọc sau tên; màn phóng to | PD-1109 |
| 7 | `line.coop_citadel` | «Cùng giữ tường đứng yên. Bạn giữ then, bạn dẫn đường.» | Charon | đọc sau tên; màn phóng to | PD-1109 |
| 8 | `line.coop_castle` | «Xoay gương, thắp đèn, rồi hai bạn cùng gạt một lúc!» | Charon | đọc sau tên; màn phóng to | PD-1109 |
| 9 | `role.hold_door` | «Giữ Cửa» | Charon | chạm huy hiệu vai ở màn thắng | `roleMark.ts`; AC-103H-1-9 |
| 10 | `role.light` | «Thắp Đèn» | Charon | chạm huy hiệu vai ở màn thắng | `roleMark.ts`; AC-103H-1-9 |
| 11 | `role.guide` | «Dẫn Đường» | Charon | chạm huy hiệu vai ở màn thắng | `roleMark.ts`; AC-103H-1-9 |
| 12 | `role.guard` | «Canh Gác» | Charon | chạm huy hiệu vai ở màn thắng | `roleMark.ts`; AC-103H-1-9 |
| 13 | `N5` | «Bà Sậy. Cầu liền rồi. Mình qua từng bước nhé.» | Charon | thoại kết Cầu Gãy | PD-1066 (khoá gồm tên người nói) |
| 14 | `he.V1` | «Mũi tên lên là đánh mạnh đó!» | Charon | US-103-BAT-HE mục 6 | PD-1085 |
| 15 | `he.V2` | «Nhìn hình dưới chân quái, rồi chọn chiêu.» | Charon | US-103-BAT-HE mục 6 | PD-1085 |
| 16 | `he.V3` | «Thuốc giúp bạn nào cũng được.» | Charon | US-103-BAT-HE mục 6 | PD-1085 |
| 17 | `react.V1` | «Hai màu gặp nhau, nổ vui chưa!» | Charon | US-103-PHAN-UNG-HE mục 4 | PD-1088 |
| 18 | `react.V2` | «Hơi Nước» | Charon | US-103-PHAN-UNG-HE mục 4 | PD-1088 |
| 19 | `react.V3` | «Cuộn Lửa» | Charon | US-103-PHAN-UNG-HE mục 4 | PD-1088 |
| 20 | `react.V4` | «Giật Lan» | Charon | US-103-PHAN-UNG-HE mục 4 | PD-1088 |
| 21 | `react.V5` | «Thú Bóng» | Charon | US-103-PHAN-UNG-HE mục 4 | PD-1088 |
| 22 | `react.V6` | «Bong Bóng Bay» | Charon | US-103-PHAN-UNG-HE mục 4 | PD-1088 |
| 23 | `react.V7` | «Thuốc Lâu» | Charon | US-103-PHAN-UNG-HE mục 4 | PD-1088 |
| 24 | `line.coop_trial` | «Cùng nhau hạ Rắn Độc Sương, mỗi bạn một việc!» | Charon | nút Thử Đội | PD-1111 (mặc định; #10 dời thì bỏ) |

## Đã có giọng, không thu lại
Thoại kịch bản mở / kết của bốn nhiệm vụ (`US-103-XE-MO.md` mục 2, `US-103-NHIEM-VU-DOI-3-VUNG.md` mục 3); đã đối chiếu mẫu 6 câu trong manifest của `wk/102-int`. Câu giới thiệu «Hai Đèn».

## Không thu (chưa chỗ nào đọc)
| Mã | Câu |
|---|---|
| N1 | «Giữ chốt cầu» |
| N2 | «Giữ then cửa» |
| N3 | «Giữ then cổng» |
| N4 | «Cùng gạt đĩa Mặt Trời, Mặt Trăng» |

Cùng loại: «Canh đường ray», «Chuyển hai ghi đường ray», «Hộ tống xe chở gương qua ba ga». Năm danh hiệu chỉ là chữ.

## Thu thêm: Làng mới (2 câu, PD-1144)
| Mã | Câu (khoá) | Giọng | Khi phát | Nguồn |
|---|---|---|---|---|
| `village.tip` | «Đi theo lối sáng nhất tới cổng, hoặc chạm biểu tượng ở giữa nhé!» | Charon | câu nhắc ở Làng, có lối hiện tại | `voiceNudge.json`; AC-103L-4-5 |
| `village.tip_none` | «Chạm biểu tượng ở giữa để chọn cổng nhé!» | Charon | câu nhắc ở Làng, không có lối hiện tại | AC-103L-4-6 |

Thay câu «Đi theo lối sáng dưới đất tới cổng nhé!» (5 lối cùng sáng nên «lối sáng» không còn chỉ được một lối).

## Thu thêm: phần chưa mở (2 câu, PD-1147)
| Mã | Câu (khoá) | Giọng | Khi phát | Nguồn |
|---|---|---|---|---|
| `lock.mode` | «Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | Charon | bấm thẻ chế độ khoá | AC-103K-1-4 |
| `lock.part` | «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | Charon | bấm ô / nút khoá | AC-103K-1-5 |

Câu cách mở ở mục 2.2 của `US-103-PHAN-KHOA.md` là tập hữu hạn (tên trùm, số nhiệm vụ, cấp): **thu sẵn cùng giọng**, nguồn `domain/lockLines.ts` → `lockVoiceTexts`, đọc bỏ hình 👑 📜 (PD-1158).

## Chưa rõ
Tên và mô tả 6 chiêu lớn tầng 4 (`US-103-BAT-TANG-4.md` mục 5): thẻ chiêu đọc «tên. mô tả» có số tính theo bé, PO chưa thấy câu cố định để thu. Dev kiểm khi làm #35b. Không chặn lượt thu này.

## Lịch sử
- v1.00 · 2027-01-02 · (PO) Mia · bản đầu, K-260101-275.
- v1.01 · 2027-01-02 · (PO) Mia · +2 câu Làng mới (PD-1144), K-260101-327.
- v1.02 · 2027-01-02 · (PO) Mia · +2 câu phần chưa mở (PD-1147), K-260101-335.
- v1.03 · 2027-01-02 · (PO) Mia · câu cách mở thu sẵn (PD-1158), K-260101-340.
