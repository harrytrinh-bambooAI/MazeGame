# ART-099 · Hình Người Gọi Thú và các thú (S99-04)
Phiên bản: v1.00 · 2027-01-01 · (Designer) Dom · thẻ K-251231-927

Nguồn: `US-099-GOI-THU.md` v1.04 (US-099-7, 10, AC 10-2), `TECH-099-GOI-THU.md` v1.00 (mục 2, 5.2, 5.5), PD-659, 730, 743..748 · nền `rc/0.9.8` `1f49b975`. Dáng gốc `8c8e99de` dùng **TẠM** (Harry chưa nêu ý kiến, H-56).
Đếm khung: `node tools/check-beastmaster-art.mjs [thu|nghe|bo]` · đo cắt mép: `node tools/check-vfx-clip.mjs`.

## 1. Kiểm kê (AC 10-2)
| Phần | Cần (khung) | Đã có khi nhận thẻ | Thiếu khi nhận thẻ | Ước |
|---|---|---|---|---|
| Thú: sói, sói con, thú nhỏ của Còi (sóc giáp), chim, gấu, thú cây, hổ, cây lớn, hình tan | 180 | 0 | 180 | 45 phút |
| Nghề: 3 vũ khí × đứng 4, chạy 8, đánh 4–8, gọi thú 8, ngã 2 × 3 hướng × 2 giới | 432 | 0 trong atlas (18 khung ngang, 1 giới, 1 vũ khí, chỉ làm gốc) | 432 | 60 phút |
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

## 3. Lịch sử
- v1.00 · 2027-01-01 · kiểm kê + atlas thú · Dom (K-251231-927)
