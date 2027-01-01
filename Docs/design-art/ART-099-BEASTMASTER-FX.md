# ART-099-FX · Icon và hiệu ứng chiêu Người Gọi Thú (S99-05)
Phiên bản: v1.01 · 2027-01-01 · (Designer) Heather · thẻ K-251231-933

Nguồn: `US-099-GOI-THU.md` v1.04, `TECH-099-GOI-THU.md` v1.00 (GT-8, GT-9), `GOI-THU-SKILL-NUMBERS.md` v1.01, `TRAN-PHAI-ASCENDANCY.md` mục 7, PD-659, 746, 819, 822..827 · nền `rc/0.9.8` `edf5eeac`. Hình thú, nhân vật, chân dung: `ART-099-BEASTMASTER.md` (Dom).
Đếm khung: `node tools/check-beast-fx.mjs [icon|do|fx]` · đo cắt mép: `node tools/check-vfx-clip.mjs`.

## 1. Kiểm kê khi nhận thẻ
| Phần | Khung cần | Đã có | Ước |
|---|---|---|---|
| Icon `icons_skills`: nghề, dòng Sinh Vật, 3 vũ khí, 10 chiêu, 16 nút cây, 2 dấu; thêm icon tab cây | 34 | 0 (dòng Thực vật có sẵn) | 35 phút |
| Icon món `icons_items`: 3 vũ khí chung, 13 món bộ Bạn Thú Giáp | 16 | 0 (22 mẫu đang mượn gậy, quyền trượng, móng vuốt) | 25 phút |
| Hiệu ứng `fx_beastmaster`: 21 clip | 126 | 0 | 50 phút |

## 2. Tên khung icon
| Khung (`icons_skills`) | Dùng ở |
|---|---|
| `class_beastmaster` | dấu nghề, thay 🐾 (AC 1-3) |
| `kit_line_sinhvat` | đầu dòng Sinh Vật trong kho chiêu (dòng kia dùng `kit_line_thucvat` có sẵn) |
| `atk_whistle` `atk_beaststaff` `atk_vinewhip` | nút J, popup, nhánh vũ khí trên cây (đúng mẫu `atk_<vũ khí>`, không cần bảng đổi tên) |
| `kit_beastmaster_<sinhvat,thucvat>_<10..50>` | nút chiêu, kho; dạng b / c và chiêu nhập môn tự rơi về khung này |
| `tp_beastmaster_<nút, '.' thành '_'>` | 16 nút cây; chiêu phụ `tal_beastmaster_he1_f0`, `_f1` tự tìm đúng khung |
| `mark_root` · `mark_prey` | dấu trói · dấu con mồi của chim (dùng cả cho bẫy ẩn bị soi) |

Icon tab cây: `public/icons/talent/beastmaster_loi.svg`.
Khung `icons_items`: `whistle`, `beaststaff`, `vinewhip` (trường `icon` của 3 món `guide_*` và 6 Còi theo vùng đổi từ `wand` / `scepter` / `claw` sang tên này) và `set_beast_friend_<ô>` cho 13 món (3 vũ khí của bộ bỏ trường `icon` mượn).

Ba atlas riêng của nghề (`icons_skills_beastmaster`, `icons_items_beastmaster`, `fx_beastmaster`), nguồn `art/src/beastmaster_kit.mjs`. Hai atlas icon khai `group` trong `art/spec` nên mã vẫn tra `icons_skills/<khung>`, `icons_items/<khung>` như mọi nghề. Lý do tách: thêm 33 khung thì `icons_skills` vượt 2048 px và bị chia trang, mọi bé phải tải thêm. Ngoài trận, trình duyệt chỉ tải tệp ảnh khi có icon của nghề hiện ra (lúc mở game chỉ đọc hai bảng tên khung, 14 KB).

## 3. Lịch sử
- v1.01 · 2027-01-01 · 49 icon, icon tab cây, atlas riêng · Heather (K-251231-933)
- v1.00 · 2027-01-01 · kiểm kê, tên khung, script đếm · Heather (K-251231-933)
