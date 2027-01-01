# ART-099 · Hình Người Gọi Thú và các thú (S99-04)
Phiên bản: v1.01 · 2027-01-01 · (Designer) Dom · thẻ K-251231-927

Nguồn: `US-099-GOI-THU.md` v1.04 (US-099-7, 10, AC 10-2), `TECH-099-GOI-THU.md` v1.00 (mục 2, 5.2, 5.5), PD-659, 730, 743..748 · nền `rc/0.9.8` `1f49b975`. Dáng gốc `8c8e99de` dùng **TẠM** (Harry chưa nêu ý kiến, H-56).
Đếm khung: `node tools/check-beastmaster-art.mjs [thu|nghe|bo]` · đo cắt mép: `node tools/check-vfx-clip.mjs`.

## 1. Kiểm kê (AC 10-2)
| Phần | Cần (khung) | Đã có khi nhận thẻ | Thiếu khi nhận thẻ | Ước |
|---|---|---|---|---|
| Thú: sói, sói con, thú nhỏ của Còi (sóc giáp), chim, gấu, thú cây, hổ, cây lớn, hình tan | 180 | 0 | 180 | 45 phút |
| Nghề: 3 vũ khí × đứng 4, chạy 8, đánh 4–8, gọi thú 8, ngã 2 × 3 hướng × 2 giới | 504 | 0 trong atlas (18 khung ngang, 1 giới, 1 vũ khí, chỉ làm gốc) | 504 | 60 phút |
| Chân dung | 2 | 0 | 2 | 5 phút |

Hình nghề còn kèm clip dùng chung của mọi nghề (đỡ đòn, được cứu, lên cấp) để mã nhân vật cũ chạy được.

## 2. Thú: atlas `beasts` (nguồn `art/src/beasts.mjs`)
Vẽ đúng cỡ thật (1 đơn vị = 1 px thế giới): mã chỉ đặt `setScale(1 / RES)`, gốc (64, 112) như nhân vật. Hướng `side` nhìn phải, trái thì lật. Khoá `beasts.<clip>.<hướng>`.

| Con (TECH) | Clip | Hướng | Cỡ |
|---|---|---|---|
| Sói, sói con (`cub`), thú nhỏ của Còi (`squirrel`, sóc giáp) | `<con>_run` lặp 6 · `<con>_bite` 4, `hit` ở khung 1 | xuống, ngang, lên | sói ≤ 1 ô, sói con ≈ 0,7, sóc ≈ 0,6 |
| `bird` | `bird_spawn` 4 · `bird_idle` lặp 6 · `bird_act` 4 (gắn dấu) | ngang | ≤ 1 ô |
| `bear` | `bear_spawn` 5 · `bear_idle` 6 · `bear_act` 6, **lặp** suốt lúc kéo | xuống | ≤ 2 × 2 ô |
| `treant` | `treant_spawn` 5 · `treant_idle` 6 · `treant_act` 4, `hit` ở khung 2 (trói) | xuống | ≤ 2 × 2 ô |
| `tiger` | `tiger_spawn` 5 · `tiger_idle` 6 · `tiger_act` 6, `hit` ở khung 2 | ngang | ≤ 2 × 2 ô |
| `lifetree` | `lifetree_spawn` 5 · `lifetree_idle` 6 · `lifetree_act` 4 (nhịp hồi) | xuống | ≤ 2 × 2 ô |
| Tan | `vanish_small` (sói, sói con, sóc, chim) · `vanish_large` (gấu, hổ) · `vanish_tree` (thú cây, cây lớn), mỗi clip 4 | xuống | |

- Khung 0 của `_spawn` đã là hình đủ cỡ, vì tác dụng chạy từ tick đầu (AC 2-10).
- Clip tan chỉ còn dấu chân sáng, không còn thân thú: hết tác dụng thì hết hình (AC 2-4).
- Giảm chuyển động (AC 10-6): thú chớp dùng `_bite` khung 1 đứng yên ở đích; vật thú dùng `_idle` khung 0.
- Rừng Thú (`grove`): chưa có hình riêng vì AC 10-2 không liệt kê; đề xuất xếp 4–5 `treant` ở tỉ lệ 0,5.
- Ba dạng a / b / c dùng chung hình; dạng to hơn thì mã phóng theo bán kính.
- Màu: giáp đồng hổ phách, lông kem, mắt neon hổ phách. Quái mắt đỏ, pet mắt lam nên không lẫn. Không máu, không vết thương.

## 3. Nghề: atlas `beastmaster_m`, `beastmaster_f` (nguồn `art/src/beastmaster_rig.mjs`)
Mặc sẵn bộ **Bạn Thú Giáp**: mũ giáp đầu sói có tai, cổ lông, áo choàng có đuôi giáp, găng vuốt, giày có vuốt (AC 7-7). Nam có che hàm, nữ có bím tóc và váy giáp. 278 khung mỗi giới.

| Vũ khí | Đứng 4 | Chạy 8 | Đánh | Gọi thú 8 (`release` khung 4) | Ngã 2 |
|---|---|---|---|---|---|
| Còi Thú `whistle` | `idle` | `run` | `attack_sword` 6, `hit` khung 2 | `skill_cast` | `hurt` |
| Trượng Bạn Thú `beaststaff` | `idle_hammer` | `run_hammer` | `attack_hammer` 8, `hit` khung 4 | `skill_hammer` (sự kiện `hit` khung 4) | `hurt_hammer` |
| Roi Dây Leo `vinewhip` | `idle_gun` | `run_gun` | `attack_gun` 4, `hit` khung 1 | `skill_gun` | `hurt_gun` |

- Dòng cho bảng clip vũ khí ở `ActorView.ts`: `whistle: ['idle', 'run', 'attack_sword', 'skill_cast']`, `beaststaff: ['idle_hammer', 'run_hammer', 'attack_hammer', 'skill_hammer']`, `vinewhip: ['idle_gun', 'run_gun', 'attack_gun', 'skill_gun']`.
- `hurt_hammer`, `hurt_gun` là clip mới, nghề cũ không có: mã hiện chỉ gọi `hurt` (thấy bé cầm Còi). GT-9 cần chọn theo vũ khí thì mới đạt «ngã × 3 vũ khí».
- Roi trong khung nhân vật chỉ là phần gần tay; tầm đủ 3 ô là hiệu ứng vũ khí (S99-05).

## 4. Bảng 10 điểm gắn hình (PD-659 a)
| # | Điểm | Hình | Trạng thái |
|---|---|---|---|
| 1 | Thẻ nghề | `beastmaster_<m,f>` `idle` xuống | có |
| 2, 3 | Chân dung HUD, đội | `icons_portraits/beastmaster_male`, `beastmaster_female` | có |
| 4, 5 | Nút J, popup đòn thường | icon 3 vũ khí | S99-05 · Heather |
| 6 | Nút chiêu | icon 10 chiêu + nhập môn | S99-05 · Heather |
| 7 | Đạn, đòn từng vũ khí | tư thế và vệt gần tay: có; đạn sóng còi, vệt roi 3 ô | S99-05 · Heather |
| 7b | Thú | `beasts` | có |
| 8, 9 | Trúng đòn, hạ quái | hiệu ứng hệ Sinh Vật | S99-05 · Heather |
| 10 | Màn kết quả | chân dung + `beastmaster` `levelup` | có |

13 icon món của bộ, 6 Còi theo vùng và 3 vũ khí quà: thuộc S99-05 (tiền lệ K-251231-737), chưa làm ở thẻ này.

## 5. DQ
| DQ | Câu hỏi | Mặc định đề xuất | Ai chốt |
|---|---|---|---|
| DQ-927-1 | AC 10-5 ghi «dễ thương mà ngầu»; Harry muốn ngầu, không dễ thương | vẽ ngầu, giáp, mắt neon | Mia sửa chữ AC |
| DQ-927-2 | Rừng Thú có hình riêng không | dùng `treant` tỉ lệ 0,5 | Justin, Mia |

## 6. Lịch sử
- v1.01 · 2027-01-01 · thêm hình nghề, bộ đồ mặc trên người, chân dung, bảng 10 điểm, DQ · Dom (K-251231-927)
- v1.00 · 2027-01-01 · kiểm kê + atlas thú · Dom (K-251231-927)
