Phiên bản: v1.00 · 2027-01-02

# Design spec — Ngăn «Chạm một món» gọn · #57 + #62 (1.0.3)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-260101-294 · (Designer) Dom (DES-1).
- Mục tiêu: bỏ cột trống ở Cửa hàng và Chế tạo; mở một món là thấy ngay mạnh hơn hay yếu hơn và nút cần bấm.
- Nguồn: `US-103-GON-MAT.md` v1.01 mục 2 và 6; `UX-REVIEW-093.md` UX-09, UX-11; mã `wk/103-int` @ `9480da8b`; ảnh chụp game 01/01 và 02/01/2027.
- Xong khi: dựng đúng ảnh mẫu ở `Docs/design-art/gon-mat-103/` (1:1, 667×375 và 932×430).
- Ngoài phạm vi: #58, #60, #61, #63; màn máy tính; đổi luật mặc, bán, mua.

**Khi lệch nhau:** spec này thắng ảnh mẫu. Ảnh mẫu dựng bằng công cụ vẽ, chưa phải ảnh chụp game; số liệu món là số đặt cho mẫu.

## 1. Yêu cầu → màn
| Yêu cầu | Màn | Ghi chú |
|---|---|---|
| AC-103G-57-1 danh sách hết bề ngang | M1 Danh sách | Cửa hàng 3 cột ở 667, 4 cột ở 932. Balo ở hai cỡ này đã không còn cột trống, giữ nguyên |
| AC-103G-57-2, 57-4 mở và đổi món | M2 Ngăn | |
| AC-103G-57-3 đóng ngăn | M2 Ngăn | |
| AC-103G-57-5 Sách, Trấn Phái | không UI: Dev chỉ kiểm là không có ngăn | |
| AC-103G-57-6 màn máy tính | không UI: giữ cột như cũ | Nội dung mới của #62 vẫn hiện trong cột đó |
| AC-103G-57-7 giảm chuyển động | M2 Ngăn | |
| AC-103G-62-1, 62-2 dòng bộ | M2 Ngăn | |
| AC-103G-62-3 chip | M2 Ngăn | |
| AC-103G-62-4 thấy ngay không cuộn | M2 Ngăn | Đầu ngăn, chip, dòng bộ cao 152 px cộng khe; hàng nút dính đáy |

## 2. Luồng
| Luồng | Các bước | Nhánh lỗi / quay lại |
|---|---|---|
| Xem rồi mặc / mua | M1 chạm món → M2 trượt vào từ phải, danh sách đứng yên → bấm nút | Không mặc được: chip viền, dòng «Sai nghề» hoặc lý do sẵn có; đóng ngăn là về danh sách |
| Xem nhiều món | M2 đang mở → chạm món còn thấy → đổi nội dung tại chỗ, không trượt lại | Món đang chọn bị ngăn che: đóng ngăn thì thấy lại, vẫn còn viền chọn và focus |
| Xem bảng % của bộ | M2 chạm dòng bộ → bảng mở ngay dưới dòng, phần dưới cuộn trong ngăn | Chạm lại thì gọn; đổi món thì về dạng gọn |

## 3. Token dùng trong spec
| Token | Giá trị | Nguồn |
|---|---|---|
| `color/drawer-bg` | #181b3c | `.detail-col.pane` đang có |
| `color/drawer-edge` | #2de2ff | `--cyan` |
| `color/line` | #2f3566 | `--line` |
| `color/btn` | #1c2045 | `.btn` |
| `color/compare-bg` | #262a4c | nền `.eq-cmp` trên nền ngăn |
| `color/text` | #f4f1e8 | `--text` |
| `color/muted` | #c9c6e0 | `--muted` |
| `color/up` | #9bff3c | `--lime` |
| `color/down` | #ff6b6b | sáng hơn `#ff5a5a` đang có để chữ tối đọc rõ |
| `color/ink` | #14122b | `--bg` |
| `space/pad` | 10 px (nút đóng 8 px) | `.detail` đang có |
| `space/gap` | 6 px | như trên |
| `radius/chip` | 12 px | |
| `font/title` | Baloo 2, 700, 18 px; tên dài 16 px | `--font-title` |
| `font/chip` | Be Vietnam Pro, 800, 23 px; từ 100 % là 20 px | `--font` |

## 4. Cặp màu chữ / nền
| Cặp | Chữ / icon | Nền | Cỡ |
|---|---|---|---|
| Chip mạnh hơn | #14122b | #9bff3c | thường |
| Chip yếu hơn | #14122b | #ff6b6b | thường |
| Chip ngang | #f4f1e8 | #2f3566 | thường |
| Chip không mặc được | #9bff3c | #1c2045 | thường |
| Chip không mặc được, yếu hơn | #ff6b6b | #1c2045 | thường |
| Dòng phụ dưới tên | #c9c6e0 | #181b3c | thường |
| Dòng bộ | #f4f1e8 | #1c2045 | thường |
| Lý do không mặc được | #ff6b6b | #262a4c | thường |

## 5. Màn → component → token → hành vi → trạng thái
| Màn | Component | Token | Hành vi | Trạng thái | Role / accessible name | Nguồn / lý do |
|---|---|---|---|---|---|---|
| M1 Danh sách | Lưới món Cửa hàng: 667 là 3 cột, 932 là 4 cột, khe 6, thẻ cao 78 | `space/gap` | Chạm thẻ mở ngăn. Mở ngăn **không** xếp lại lưới | Đang chọn: viền `color/drawer-edge` 3 px | button, tên món | Không xếp lại thì món không nhảy chỗ dưới ngón tay |
| M1 Danh sách | Chế tạo: danh sách công thức hết bề ngang | `space/gap` | Như trên | Như đang có | button, tên món | AC-103G-57-1 |
| M2 Ngăn | Khung rộng 342, từ dưới thanh đầu tới đáy bảng (cao 312 ở 667, 365 ở 932), viền trái 2 px, bóng trái 26 px | `color/drawer-bg`, `color/drawer-edge` | Trượt 0,18 s như `sheet-in`. Không phủ tối danh sách. Giảm chuyển động: hiện và ẩn ngay | Mở, đóng | region "Chi tiết món" | Cùng cỡ ngăn Balo đang có (341) |
| M2 Ngăn | Nút đóng ✖ 44×44, góc **trái** trên, cách mép 8 | `color/btn`, `color/line` | Đóng ngăn, focus về món đang chọn. Esc và nút quay lại tay cầm cũng vậy | Focus: viền `color/drawer-edge` | button "Đóng chi tiết" | Bên phải sẽ nằm ngay dưới ✖ đóng Balo, bé dễ bấm nhầm. Thay nút ◀ của Balo |
| M2 Ngăn | Đầu ngăn cao 52: hình 50×50 viền màu độ hiếm, tên, dòng phụ «độ hiếm · loại · cấp» 12 px | `font/title`, `color/muted` | Không bấm được | Tên tối đa 2 dòng; dòng phụ 1 dòng, dài quá thì … | heading, tên món | Tên bộ chuyển vào bảng mở ra |
| M2 Ngăn | Chip Chiến lực 126×44 | `font/chip`, `radius/chip`, `color/up`, `color/down`, `color/ink` | Số là delta / before, không bấm được | Mạnh hơn, yếu hơn: nền đặc. Ngang: «=». Không mặc được: nền tối, viền và chữ màu tăng / giảm. Đang mặc: không có | img "Mạnh hơn 12 phần trăm" | AC-103G-62-3 |
| M2 Ngăn | Bảng so đang có, 190×44, cạnh phải chip | `color/compare-bg` | Giữ nội dung `EquipCompareBox`: dòng 1 trước → sau, dòng 2 mặc được hay lý do. Dòng bộ thêm / mất đưa xuống vùng cuộn | Đang mặc: không có | group "So với món đang mặc" | Ghép một hàng để hàng nút không bị đẩy xuống |
| M2 Ngăn | Dòng bộ 322×44: khiên, «Bộ n/12», dấu nấc, ▲ «mốc kế m», mũi mở | `color/btn`, `color/line` | Chạm mở / gọn bảng 6 mốc (2 cột, dòng 20 px, dùng lại `SetBenefits`) | Gọn là mặc định. Mở: viền `color/drawer-edge`, mũi lật. Đủ mốc 12: bỏ phần mốc kế. Món không thuộc bộ: không có dòng này | button "Bộ 9 trên 12, mốc kế 10", có aria-expanded | AC-103G-62-1, 62-2. Cửa hàng dùng cùng dòng này thay `ShopSetLine` |
| M2 Ngăn | Vùng cuộn: bảng % nếu mở, dòng bộ thêm / mất, chỉ số 2 cột (12,5 và 13 px, dòng 19) | `color/text`, `color/muted` | Chỉ vùng này cuộn; còn nội dung thì mờ dần 18 px ở đáy | 7 chỉ số ở 667 vừa đủ không cuộn khi bảng % gọn | group "Chỉ số" | AC-103G-62-2 |
| M2 Ngăn | Hàng nút cao 60, nút 44, dính đáy, chữ 12 px đậm | `color/btn`, `color/ink` | Giữ nút và luật đang có. Chế tạo: giữ nguyên nội dung và nút «Chế tạo», chỉ đổi khung và nút đóng | Sai nghề: «Mặc vào» mờ 50 % như mã đang có | button "Mặc vào", "Khóa", "Ưa thích", "Bán", "Mua", "Chế tạo" | AC-103G-57-2 |

Bề rộng bốn nút Balo: 82, 56, 88, 78 (khe 6). Cửa hàng: hai nút 158.

## 6. Ma trận data × UI
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Danh sách | Lưới hết bề ngang | N/A: luôn có lưới | Món bán hoặc đã mua: như đang có | Tên 2 dòng rồi … | Như đang có («Trống», «Chưa ghim») | Như đang có | N/A: dữ liệu trong máy | 🔒 trên thẻ như đang có |
| Ngăn | Theo mục 5 | Chưa chọn: không có ngăn | Món không còn: ngăn tự đóng | Cuộn trong vùng cuộn | N/A: mở là có món | N/A: dữ liệu trong máy | Hình lỗi: giữ khung viền | Sai nghề, chưa đủ cấp: chip viền + lý do |
| Chip + bảng so | Mạnh, yếu, ngang | Đang mặc: không có | Đổi món đang mặc: tính lại | Từ 100 %: số 20 px | Ô còn trống: vẫn so Chiến lực trước và sau, chỉ số không có mũi tên | N/A: tính ngay | N/A: không tải | Chip viền |
| Dòng bộ | n/12 + mốc kế | Không thuộc bộ: không có dòng | Tháo món: số đổi ngay | Chuỗi dài nhất «Bộ 10/12 · mốc kế 12» vừa dòng | 0/12 + mốc kế 2 | N/A: tính ngay | N/A: không tải | Vẫn hiện |

## 7. Copy
Chữ mới duy nhất: nhãn đọc ở mục 5 và «Bộ n/12», «mốc kế m» theo US.

## 8. DQ mở
| DQ | Màn | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|---|
| DQ-1 | M2 | Món không mặc được có hiện chip không? US nói mọi món chưa mặc đều có; ô trong lưới thì đang không hiện mũi tên | Có chip, nhưng dạng viền để không mời bấm | PO (Mia) | TẠM |
| DQ-2 | M2 | Hơn hoặc kém dưới 0,5 % làm tròn thành 0 % thì hiện gì? | Giữ mũi tên, ghi 1 %; «=» chỉ khi bằng thật, để khớp mũi tên trong lưới | PO (Mia) | TẠM |
| DQ-3 | M1 | Màn từ 860 tới 1279 px, cao trên 500 (iPad) US chưa nói | Giữ cột như máy tính, đúng mốc `useMedia860` đang có | PO (Mia) | TẠM |

## 9. Căn cứ quyết định
Đọc US, UX-REVIEW, mã và ảnh chụp thật. Đã cân nhắc để lưới co lại còn 2 cột khi mở ngăn; bỏ vì món nhảy chỗ. Giả định: cỡ chữ 100 %. Chưa thử với bé, chưa đo trên trình duyệt. Tin cậy: khá (80 %).

## Lịch sử
- v1.00 · 2027-01-02 · (Designer) Dom · bản đầu, K-260101-294.
