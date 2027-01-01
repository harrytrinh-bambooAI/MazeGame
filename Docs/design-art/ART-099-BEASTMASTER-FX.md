# ART-099-FX · Icon và hiệu ứng chiêu Người Gọi Thú (S99-05)
Phiên bản: v1.03 · 2027-01-01 · (Designer) Heather · thẻ K-251231-933, K-251231-986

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

## 3. Hiệu ứng: atlas `fx_beastmaster` (nguồn `art/src/skill_vfx_beastmaster.mjs`)
Khoá `fx_beastmaster.<clip>.side`. Thân thú do `beasts` vẽ, clip ở đây chỉ có vệt, vòng, dây, vết vuốt. Tâm khung (64, 64), vòng vùng 54 px: gọi `skillClip` kèm bán kính thật là khớp. Dạng b / c dùng chung clip, khác bán kính và thời gian.

| Clip | Khung · fps | Dùng khi | Cách gọi |
|---|---|---|---|
| `whistle_wave` / `whistle_hit` | 4 · 14 lặp / 4 · 22 | đạn Còi bay / trúng | như đạn, xoay theo hướng bay |
| `beaststaff_slam` | 7 · 18 | Trượng nổ vùng | bán kính 64 (có nút Chỉ Rộng thì 96) |
| `vinewhip_lash` / `vinewhip_hit` | 6 · 20 / 4 · 22 | Roi quất cung 100° / trúng | tay ở điểm (20, 64), tầm trong khung 70 px: `pivot: [20, 64]`, `radius: tầm × 54 / 70`, xoay theo hướng nhìn |
| `beast_root_wrap` | 6 · 8 lặp | dấu trói quấn quái, hết trói thì tắt | bán kính ≈ bề ngang quái × 0,7 |
| `kit_beastmaster_sinhvat_10` / `_40` | 4 · 16 lặp | vệt phi dưới mỗi con sói | cỡ gốc, tâm trùng sói |
| `…sinhvat_10_hit` / `_40_hit` | 5 · 20 | sói cắn trúng | cỡ gốc; sói con 0,7 |
| `…sinhvat_20` `_30` `_50` | 8 · 8, 8 · 10, 8 · 10 lặp | nền của chim (đi theo bé), gấu, hổ | bán kính của thú, dưới chân quái |
| `…sinhvat_50_hit` · `…thucvat_40_hit` | 6 · 16 · 6 · 14 | mỗi lần hổ vả / rừng trói (sự kiện `beastAct`) | bán kính của thú |
| `…thucvat_10` | 8 · 8 | Roi Dây, đúng 1 giây; dạng c giữ khung cuối | bán kính vùng |
| `…thucvat_20` / `_20_hit` | 4 · 14 lặp / 5 · 18 | dây lao, lan / trúng | như đạn |
| `…thucvat_30` `_40` `_50` | 8 · 8 lặp (1 giây = nhịp hồi) | nền thú cây, rừng, cây lớn | bán kính của thú |

- **Hình đi cùng tác dụng (PD-746):** nền vùng là clip lặp, khung 0 đã đủ cỡ. Bật khi thú vào danh sách `beasts`, xoá ngay khi thú rời danh sách; không chờ clip chạy hết.
- **Giảm chuyển động:** nền vùng đứng khung 0; clip một lần đứng khung 1 khoảng 150 ms.
- **Chiêu phụ của cây:** từ v1.03 có clip riêng, xem mục 3b (trước đó mượn `…sinhvat_30` và `…thucvat_10`).
- **Hạt hạ quái, lớp mạnh dần:** bảng `skillFx.json` có hệ mới `sinhvat` (hổ phách, cỡ và nhịp bằng hệ Ám).

## 3b. Bốn clip bổ sung (K-251231-986), chưa nối mã
| Clip | Khung · fps | Dùng khi | Cách gọi |
|---|---|---|---|
| `beaststaff_bolt` | 4 · 14 lặp | đạn Trượng bay, thay `wand_bolt` | như đạn, xoay theo hướng bay; chạm thì `beaststaff_slam` như cũ |
| `tal_beastmaster_he1_f0` | 8 · 8 lặp | nền của gấu do Gấu Chắn gọi (4 giây) | như `…sinhvat_30`: bán kính của thú (104), dưới chân quái |
| `tal_beastmaster_he1_f1` | 8 · 8 lặp | vùng Dây Siết (3 giây), siết một nhịp mỗi giây | `skillClip`, bán kính vùng (80), `holdMs` = thời gian vùng |
| `vinewhip_bloom` | 7 · 12 | Roi Hoa hồi máu, một bông dưới chân mỗi bé **được hồi** | `skillClip(x, y)` cỡ gốc, `depth: DEPTH.floorObjects + 2` (mặc định sẽ nằm đè lên bé) |

Chỗ gọi cho Dev:
1. `FxView.syncHeroShots`: `p.fx === 'light_orb'` mà vũ khí là `beaststaff` thì chọn `beaststaff_bolt` trước nhánh `wand_bolt`.
2. `beastView.ground`: bảng `BEAST_GROUND` chọn theo loài nên Gấu Chắn đang ra nền Gọi Gấu. Máy chủ ván và chơi một mình: đọc `Beast.fx` (= `tal_beastmaster_he1_f0`). Máy khách chơi chung nhận `fx` rỗng: hiện phân biệt được bằng bán kính 104 (Gọi Gấu là 160 / 208 / 144), hoặc Dev chọn cách khác. Chưa có clip thì rơi về nền cũ.
3. `FxView.skillZone`: chỉ nhận clip riêng khi `fx` bắt đầu bằng `kit_`; cần nhận thêm `tal_beastmaster_`.
4. Roi Hoa: sim chỉ phát `heroHeal` chung, không nói nguồn. Dev cần cách nhận ra lần hồi của `bloom`. Bé đầy máu thì không có `heroHeal`, khi đó không vẽ hoa.
5. Giảm chuyển động: theo luật có sẵn (`skillClip` đứng khung 0 với vùng, khung 1 với hoa); đạn đứng khung 0.

**Chim Sáng, chỗ đứng cạnh vai:** đề xuất `BIRD_SIDE` 40 → 52, giữ `BIRD_UP` 48. Với 40 px, khung chim chạm khung bé (ngưỡng (52 + 36) / 2 = 44) nên chim luôn bị mờ 50 % và cánh nằm sau thanh máu. Với 52 px chim hiện đủ nét, vẫn sát vai.

## 4. Việc nối mã (GT-8, GT-9, GT-11), chưa làm ở thẻ này
1. `FxView.ts`: thêm `fx_beastmaster` vào ba danh sách atlas (đạn, `oneShot`, `skillSprite`).
2. `skillProg.ts` `KIT_FX_RE`: thêm `beastmaster`, hệ `sinhvat`, đuôi `beaststaff`, `vinewhip`. `CombatFeel.ts` `KILL_ELEMENT`: `beastmaster: 'sinhvat'`.
3. `items.json`: đổi trường `icon` mượn theo mục 2. Test quét khung đã đọc cả atlas riêng.
4. Gộp với nhánh Dom `art/beastmaster-099`: dòng `isHeroGroup` trong `AssetLoader.ts` và dòng `ATLASES` trong `tools/check-vfx-clip.mjs` bị cả hai sửa, phải giữ cả hai phần.

## 5. DQ
| DQ | Câu hỏi | Mặc định đề xuất | Ai chốt |
|---|---|---|---|
| DQ-933-1 | Nút Hồi Thú ghi 💖 ở bảng TP, trái PD-819 (không trái tim) | đã vẽ dấu vuốt trong vòng hồi | Mia sửa chữ bảng |
| DQ-933-2 | Roi Hoa: hoa hồng có hợp tông ngầu không | giữ hoa sáu cánh nhọn, lõi giáp, để khác các nút xanh lá | Harry (H-56) |

## 6. Lịch sử
- v1.03 · 2027-01-01 · thêm 4 clip: đạn Trượng, Gấu Chắn, Dây Siết, Roi Hoa; chỗ gọi cho Dev; đề xuất chỗ đứng của chim · Heather (K-251231-986)
- v1.02 · 2027-01-01 · 21 clip hiệu ứng, cách gọi, việc nối mã, DQ · Heather (K-251231-933)
- v1.01 · 2027-01-01 · 49 icon, icon tab cây, atlas riêng · Heather (K-251231-933)
- v1.00 · 2027-01-01 · kiểm kê, tên khung, script đếm · Heather (K-251231-933)
