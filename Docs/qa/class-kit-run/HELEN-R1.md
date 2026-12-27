# Kết quả chạy KIT-ST + KIT-SL · Helen (QT-1) · K-251227-116
Phiên bản: v1.00 · 2026-12-27
Nguồn TC: `Docs/qa/CLASS-KIT-TC.md` v1.00. Code: nhánh feat/0.4.3, HEAD 7bb8ba4 (+ thay đổi chưa commit của người khác ở src/ui/kitVault.*, không ảnh hưởng ca đã chạy).
Cách chạy: (a) vitest `Docs/qa/class-kit-run/specs/kit_st_sl.test.ts` bằng `npx vitest run --config Docs/qa/class-kit-run/specs/vitest.helen.config.ts` → 29/32 đạt, 3 đỏ = ST-02/06/10 (xem bug). (b) Playwright cổng 5193 `tests/e2e/class_kit_run_st_sl.spec.ts` (Balo, phím K/L/Space, tải lại) 667×375; ảnh ở `Docs/qa/class-kit-run/img/`. (c) `tests/e2e/class_kit_ui.spec.ts` chạy lại: 7/10 đạt (3 đỏ "Vừa khung 667×375" là lỗi đã biết của thẻ K-251227-115 Ben, ngoài nhóm ST/SL).

**Pass 34 / Fail 3 / Blocked 0 / 37**

| Mã TC | Kết quả | Bằng chứng |
|---|---|---|
| KIT-ST-01 | Pass | vitest: HP 150 Mana 30 Công 12 Thủ 10 Tốc 200; UI Balo nhân vật mới `img/combat-guardian-L1.png` (ST UI: "⚡72 150 30 ATK 12 DEF 10 SPD 200") |
| KIT-ST-02 | **Fail** | HP 1130, Mana 104, Công 139, Thủ 128 đúng; Tốc chạy = 220 (TC: 200±1). UI `img/ST02-balo-L50.png`: SPD 220. Xem BUG-KIT-ST-01 |
| KIT-ST-03 | Pass | 10 s: +113 máu (1% × 1130 = 11,3/s); đầy máu giữ 1130 = tối đa; cờ tắt +0 |
| KIT-ST-04 | Pass | `swordHit` cờ bật/tắt, chuẩn hoá theo Công: tỉ lệ 1,149 (≈1,15); đo thô 176 vs 119 vì cờ bật Công 139 vs 108 |
| KIT-ST-05 | Pass | kitCombat Sữa cấp 1 và 50: 5%, ×1,5; UI Sách "💥 5%" cấp 1 và cấp 50 (`img/combat-guardian-L1.png`, `-L50.png`) |
| KIT-ST-06 | **Fail** | Cấp 1 đúng (95/100/13/3, Tốc 200); cấp 50 HP 536, Mana 492, Công 150, Thủ 37 đúng nhưng Tốc 220 (TC 200). BUG-KIT-ST-01 |
| KIT-ST-07 | Pass | 600 bước: Kem +30,0 mana, Sữa +20,0 |
| KIT-ST-08 | Pass | `skillCooldown` Cầu Lửa = 3400; đo thật 3417 ms (độ phân giải bước); UI Sách Kem "⏱ −15%" (`img/combat-mage-L50.png`) |
| KIT-ST-09 | Pass | Kem cấp 50, HP 100 sau 10 s vẫn 100 |
| KIT-ST-10 | **Fail** | Cấp 1 đúng (100/60/12/5/220); cấp 50 HP 639, Mana 232, Công 130, Thủ 54 đúng; Tốc = 242 (TC 220). BUG-KIT-ST-01 |
| KIT-ST-11 | Pass | 0,15 / 0,2265 / 0,30 |
| KIT-ST-12 | Pass | ×2,0 / ×2,51 / ×3,0; kỳ vọng sát thương 0,3×2+1 = 1,6 |
| KIT-ST-13 | Pass | đạn thường Bơ pierceLeft 99 (Kem, Sữa 0); chiêu Tên Xuyên Lá bắn thật 2 quái thẳng hàng: A −358, B −344. Đòn thường kiểm bằng cờ xuyên, không đo thêm 2 quái |
| KIT-ST-14 | Pass | `skillCooldown` = 4050; đo thật 4067 ms; UI Bơ "⏱ −10%" (`img/combat-ranger-L50.png`) |
| KIT-ST-15 | Pass | cdr nghề 15% + đồ 30% → cdMul 0,6 → 2400 ms |
| KIT-ST-16 | Pass | 200 đòn cùng seed y hệt, khác seed khác, đúng 20 lần rng/10 đòn (2 lần/đòn) |
| KIT-ST-17 | Pass | ép chí mạng 100%: Tên Gió 780 vs 260 = ×3,0; Khiên Sao (không sát thương) không có enemyHit/crit, rng không bị roll |
| KIT-ST-18 | Pass | hồi mana Sữa 2, Bơ 2,5 |
| KIT-ST-19 | Pass | Mana tối đa cấp 50: 104 / 492 / 232 |
| KIT-ST-20 | Pass | Tốc chạy cấp 1: 200 / 200 / 220 |
| KIT-SL-01 | Pass | cả 3 nghề: cấp 2 [null,null,null]; cấp 3 và 9 chỉ chiêu nhập môn ở ô 1 |
| KIT-SL-02 | Pass | cấp 10: Kem 3 chiêu K/L/SPACE; Sữa, Bơ 2 chiêu + ô 3 trống |
| KIT-SL-03 | Pass | `kit.setSlot` 3 chiêu Lửa vào ô 1..3, cờ `kitslot:1..3:<id>` đủ |
| KIT-SL-04 | Pass | Lửa/Băng/Sét → `kitSkillsFor` K=lua_10, L=bang_20, SPACE=set_30 |
| KIT-SL-05 | Pass | đặt set_10 vào ô 1 → [set_10, bang_20, lua_30], không lặp |
| KIT-SL-06 | Pass | Bơ cấp 11: `kit.setSlot` thucvat_30 → LOCKED "Chiêu này chưa mở.", cờ không đổi; UI `data-locked` đạt trong `class_kit_ui.spec.ts` (ca "Balo → Sách", 2 kích thước) |
| KIT-SL-07 | Pass | ô 0 và ô 4 → BAD_REQUEST, cờ không đổi |
| KIT-SL-08 | Pass | trong ván (Balo `app.openBag()`): chạm chiêu rồi ô 2 → 3 ô y nguyên, gợi ý "Đổi chiêu ở làng.", `aria-disabled=true`, cờ `kitslot` rỗng. `img/SL08-trong-van.png` |
| KIT-SL-09 | Pass | đổi 3 ô ở căn cứ, F5: cờ `kitslot:1..3` còn nguyên (đọc từ service sau tải lại) |
| KIT-SL-10 | Pass | cờ trỏ chiêu chưa mở / lặp bị bỏ, 3 ô khác nhau, tự điền |
| KIT-SL-11 | Pass | Sữa cấp 10 (ô 3 trống), bấm Space: mana 44→44, không hồi chiêu, không lỗi trang. `img/SL11-o3-trong.png` |
| KIT-SL-12 | Pass | Sữa cấp 30 gán 3 ô; phím thật K/L/Space: K→cooldown "K", L→"L", SPACE→"SPACE", mỗi lần trừ mana. `img/SL12-van.png` |
| KIT-SL-13 | Pass | hạ cấp 30→20: Mưa Sét cấp 30 bị bỏ, ô tự điền chiêu cấp 20 |
| KIT-SL-14 | Pass | Bơ: ô 1 Tên Gió giữ khi cấp 10→20; chiêu cấp 20 chỉ tự điền ô chưa chọn (ô 2, ô 3) |
| KIT-SL-15 | Pass | Kem cấp 30 mặc định: lua_30, bang_30, set_30 (chiêu mới nhất mỗi dòng) |
| KIT-SL-16 | Pass | cấp 50: Kem 15 (3 dòng Lửa/Băng-Nước/Sét), Bơ 10, Sữa 10, tất cả đã mở |
| KIT-SL-17 | Pass | Sữa: đổi 3 ô ở căn cứ được (`img/SL17-can-cu.png`); trong ván luôn khoá (SL-08) |

Ghi chú không phải lỗi: (1) Balo của nhân vật tạo bằng `newGameByKeyboard` đã mặc sẵn đồ (HP 156, Công 16, Thủ 13 ở cấp 1), nên ST-01 UI dùng nhân vật tạo bằng service (không đồ). (2) SL-14 là hành vi tự điền theo gợi ý nên ô 2 đổi sang chiêu cấp 20 là đúng luật (ô đó chưa do người chơi chọn).

## Bug
**BUG-KIT-ST-01 · Tốc chạy cấp 50 cao hơn bảng §1 (Thấp, ST-02/06/10)**
- Tái hiện: `characterStats(content,{classId,level:50,equipment:{},flags:{},classKit:true},new Map()).speed`; hoặc tạo nhân vật Sữa/Kem/Bơ, `dev.grant exp:50000000`, mở Balo đọc "SPD".
- Mong đợi (TC): Sữa 200, Kem 200, Bơ 220 (ST-02, 06, 10; đề xuất §1 "Tốc chạy nền 200/200/220 không tăng thêm").
- Thực tế: Sữa 220, Kem 220, Bơ 242 (= nền × 1,10).
- Nguyên nhân: `src/domain/character/stats.ts` dòng 19–25 vẫn nhân mốc tốc độ cũ `speedMilestones` [10..50] × 2% (progression.json) lên tốc nền; cờ classKit không bỏ.
- Cần PO/Dev chốt: giữ hệ số mốc (sửa TC và đề xuất thành 220/220/242) hay bỏ cho cờ bật. Tester không tự quyết. Bằng chứng: `img/ST02-balo-L50.png`, `img/combat-ranger-L50.png`, log vitest ST-02/06/10.

## Tệp
`Docs/qa/class-kit-run/specs/kit_st_sl.test.ts`, `Docs/qa/class-kit-run/specs/vitest.helen.config.ts`, `tests/e2e/class_kit_run_st_sl.spec.ts`, `Docs/qa/class-kit-run/img/*`.

## Lịch sử
- v1.00 · 2026-12-27 · lần chạy đầu 37 ca ST/SL: Pass 34, Fail 3 (1 bug tốc chạy) · Helen (QT-1)
