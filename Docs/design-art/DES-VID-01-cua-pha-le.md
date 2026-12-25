# DES-VID-01 · Cửa pha lê đóng nhìn như mảng tường (Mỏ Pha Lê)
Phiên bản: v1.00 · 2026-12-25 · (Designer) Dom · thẻ K-251225-11

## 1. Kết luận
**Không.** Một bé 5 tuổi KHÔNG nhận ra đó là cửa, và càng không biết nó đi với công tắc nào.
- Trong video v1.03 (giây ~68–80), ô cửa đóng trông **y hệt** các ô tường bên cạnh: cùng mặt xám xanh, cùng nét nứt cyan. Không có viền, biểu tượng hay màu riêng. Chỉ nhờ vòng khoanh trong video mới biết chỗ đó là cửa.
- Bé không có gì để nối cửa với công tắc: công tắc có màu nhóm, còn cửa thì không thấy màu nào.

**Nguyên nhân chính là thứ tự lớp vẽ, không phải thiếu art.** Độ tin cậy cao vì đã đọc mã, nhưng chưa chạy thử:
- Art cửa đã có và đủ rõ: `crystal_door_closed` / `crystal_door_open` trong atlas `tiles_crystal_mine` (khung kim loại + cụm pha lê, được tô màu nhóm).
- `src/game/view/mech/crystal.ts` đặt ảnh cửa ở **depth 5** (= `DEPTH.floorFx`).
- Cửa đóng là ô `#` trong lưới, nên `src/game/view/LevelView.ts` vẽ một ô `wall_top_*` trên lớp `walls` ở **depth 10**, đè lên cửa. Kết quả: tường che kín cửa.
- Ảnh hướng dẫn `Docs/guides/guide-shots/mech-crystal_mine.jpg` cũng bị như vậy: ô cửa chỉ khác tường ở màu nét nứt. Video dùng nhóm màu cyan, trùng màu nét nứt của tường, nên hoàn toàn không phân biệt được.
- Vấn đề phụ: màu nhóm cyan `#2DE2FF` trùng màu nét nứt của tường Mỏ. Cửa nhóm cyan vẫn khó thấy kể cả khi đã sửa thứ tự lớp.

## 2. Ảnh
| Ảnh | Nội dung |
|---|---|
| `des-vid-01/01-vi-tri-cua-khoanh-do.png` | khung video giây 72, khoanh đỏ ô cửa đóng (lẫn vào tường) |
| `des-vid-01/02-truoc-sau.png` | trước (video) và sau (mô phỏng: sprite cửa có sẵn nổi trên tường, viền sáng, ổ khoá, đèn đếm công tắc) |
| `des-vid-01/03-ba-trang-thai.png` | 3 trạng thái: đóng / đang mở / mở |
| `des-vid-01/04-mau-hinh-nhom.png` | đề xuất mỗi màu nhóm đi kèm một hình, cho bé mù màu |

Ảnh "sau" chỉ là mô phỏng bằng PIL: lấy sprite atlas @2x thu về 64 px rồi dán lên khung video. Kích thước và độ sáng thật do Dev chỉnh.

## 3. Đề xuất art và hiển thị
| # | Việc | Chi tiết | Lý do |
|---|---|---|---|
| A1 | **Cửa nằm trên tường** (bắt buộc) | đưa ảnh cửa (và đồ hoạ tạm) lên trên lớp tường, ví dụ `DEPTH.walls + 1` như tháp Đèn Trụ; hoặc không vẽ `wall_top` ở ô `cdoor` | có A1 thì sprite sẵn có mới hiện ra; mọi đề xuất dưới đây dựa vào A1 |
| A2 | Màu khớp công tắc | giữ `setTint(colorOf(d))` hiện có cho cả khung cửa và pha lê; công tắc cùng nhóm cùng màu (đã có) | một luật dễ nhớ: cùng màu thì đi với nhau |
| A3 | Viền phát sáng | khi ĐÓNG: viền 3 px màu nhóm + quầng mờ ~8 px quanh ô; khi MỞ: tắt viền | tách cửa khỏi tường, kể cả trong vùng tối (Mỏ có sương tối) |
| A4 | Ổ khoá trên đầu cửa | huy hiệu tròn 32 px, nền tối, viền và ổ khoá màu nhóm; khi ĐANG MỞ thì ổ khoá bật nắp | icon trước chữ: bé hiểu "cửa đang khoá" |
| A5 | Đèn đếm công tắc | cạnh cửa có một hàng chấm, số chấm = số công tắc của nhóm; chấm sáng khi có bạn giẫm | bé thấy "còn thiếu 1 bạn", khớp luật "mỗi bạn giẫm một công tắc" |
| A6 | Hình đi kèm màu | mỗi nhóm một hình, in trên cả ổ khoá và núm công tắc: cyan lục giác, purple tam giác, orange vuông, lime tròn, gold sao, pink thoi | khoảng 8 % bé trai mù màu đỏ–lục; lime và orange dễ lẫn |
| A7 | Làm dịu nét nứt tường Mỏ hoặc bỏ cyan khỏi màu cửa | giảm độ đậm nét nứt tường còn ~50 %, hoặc nhóm cửa đầu tiên dùng purple | tránh cửa cyan trùng hoa văn tường |
| A8 | Nhịp sáng | chỉ khi ĐÓNG và có bạn trong ~5 ô: quầng A3 "thở" từ 0,6 đến 1,0 độ đậm, chu kỳ 1,6 s. **Khi bật giảm chuyển động: tắt nhịp, giữ quầng tĩnh ở 0,9** | thu hút ánh mắt mà không nhấp nháy; tôn trọng cài đặt giảm chuyển động |

### Trạng thái
| Trạng thái | Cửa | Ổ khoá | Đèn đếm | Chuyển động (khi giảm chuyển động) |
|---|---|---|---|---|
| ĐÓNG, chưa ai giẫm | `crystal_door_closed` tô màu nhóm, có viền + quầng | khoá | tất cả tối | quầng thở 1,6 s (tĩnh) |
| ĐÓNG, đã giẫm một phần | như trên | khoá | số chấm sáng = số bạn đang giẫm | chấm vừa sáng nảy 1 lần 150 ms (không nảy) |
| ĐANG MỞ (đủ hết) | pha lê rút xuống sàn trong 300 ms | bật nắp | tất cả sáng | rút xuống 300 ms (đổi ngay sang MỞ) |
| MỞ | `crystal_door_open`, viền xám, không quầng | ẩn | ẩn | không |
| Đóng lại (nếu luật cho phép bạn rời công tắc) | ngược với ĐANG MỞ | khoá lại | chấm tắt dần | 300 ms (đổi ngay) |

Cần Ben kiểm thêm: khi cửa mở, ô `wall_top` trên lớp tường có được gỡ không. Lớp tường được dựng một lần từ lưới; nếu không gỡ, cửa đã mở vẫn trông như tường.

## 4. Ưu tiên và công
| Việc | Ưu tiên | Công ước lượng | Ai |
|---|---|---|---|
| A1 sửa thứ tự lớp (và kiểm gỡ tường khi mở) | **High**: thiếu A1 thì bé không nhìn thấy câu đố cửa | 0,5–1 giờ Dev + 1 ảnh so sánh | Dev FE, Ben soát |
| A2–A4 viền, quầng, ổ khoá | High | 2–3 giờ Dev (vẽ bằng Graphics, không cần art mới) | Dev FE |
| A5 đèn đếm | Medium | 1–2 giờ Dev | Dev FE |
| A6 hình theo màu | Medium | 2 giờ art (6 icon) + 1 giờ Dev | art + Dev FE |
| A7 làm dịu nứt tường / đổi màu nhóm đầu | Low | 0,5 giờ | art hoặc dữ liệu màn |
| A8 nhịp sáng + giảm chuyển động | Medium | 1 giờ Dev | Dev FE |

Ngoài phạm vi thẻ này: không sửa `src/` hay asset. Làm hay không do PO quyết.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo: kết luận không nhận ra được, nguyên nhân do thứ tự lớp vẽ, 4 ảnh, đề xuất A1–A8, ưu tiên và công | (Designer) Dom |
