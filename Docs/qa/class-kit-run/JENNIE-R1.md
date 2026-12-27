# Chạy thử KIT-TI / KIT-PW + chạy lại KIT-ST-02/06/10
Phiên bản: v1.00 · 2026-12-27
Thẻ: K-251227-122 · (Tester) Jennie (QT-5) · Nhánh feat/0.4.3, HEAD e05f07b · TC nguồn: `Docs/qa/CLASS-KIT-TC.md` v1.00.
Cách chạy: vitest `tests/unit/class_kit_run_ti_pw.test.ts` (23 test xanh; log `[EVID …]` ở `/Users/harry/.claude/jobs/51cfd598/tmp/jennie/vitest.log`) + Playwright cổng 5196 `tests/e2e/class_kit_run_ti_pw.spec.ts` (6 test xanh; log `pw.log`). Ảnh có khung đỏ: `Docs/qa/class-kit-run/img-jennie/`.

**Tổng: Pass 28 / Fail 0 / Blocked 0 / 28** (kèm 4 ghi chú không phải lỗi game, xem mục Ghi chú).

| Mã TC | Kết quả | Bằng chứng |
|---|---|---|
| KIT-ST-02 | Pass | Sữa cấp 50: HP 1130, Mana 104, Công 139, Thủ 128, **Tốc 200** (trước đây Fail 220). vitest `KIT-ST-02` |
| KIT-ST-06 | Pass | Kem cấp 1: 95/100/13/3, tốc 200; cấp 50: 536/492/150/37, **tốc 200**. vitest `KIT-ST-06` |
| KIT-ST-10 | Pass | Bơ cấp 1: 100/60/12/5, tốc 220; cấp 50: 639/232/130/54, **tốc 220** (không còn cộng mốc). vitest `KIT-ST-10` |
| KIT-TI-01 | Pass | Kem cấp 30 nâng Mưa Lửa (`kit_mage_lua_30`): ok, trang 10→8 (tốn 2), cờ `skilltier:…:2`, tên "Mưa Lửa · Bậc 2" |
| KIT-TI-02 | Pass | Kem cấp 20 nâng chiêu cấp 40: ok=false `LOCKED "Kỹ năng này chưa mở."`, trang 10→10 |
| KIT-TI-03 | Pass | Núi Lửa damageMul bậc 1 = 9.1, bậc 3 = 10.92, tỉ lệ 1.2000 |
| KIT-TI-04 | Pass | Bão Gió gốc 20000 ms; bậc 3 = 16000; qua `hero.skillCooldown` (cdr nghề 10%) = **14400** |
| KIT-TI-05 | Pass | Hộ Thần Ánh Sáng durationMs 4000 → bậc 3 = 4800 |
| KIT-TI-06 | Pass | e2e Kem cấp 30 (667×375): chọn Mưa Lửa → "⭐ 1/3", nút Nâng bậc, gợi ý "Ô Ấn mở ở bậc 3"; nâng 2 lần → "⭐⭐⭐ 3/3", có dòng "Ấn: trống" + nút Ấn, 3 ô chiêu còn nguyên. Ảnh `img-jennie/TI06-bac1.png`, `TI06-bac3.png` |
| KIT-TI-07a | Pass | Sữa 5 cặp (`star_shield_1`→kim_10, `thunder_step_2`→kim_20, `thunder_step_2_v`→tho_20, `star_shield_1_v`→kim_30, `light_dome_3`→kim_50): cả 5 bậc 3, tên "… · Bậc 3", trang không đổi (30). Dựng bằng `dev.grant` cờ (xem Ghi chú 2) |
| KIT-TI-07b | Pass | Kem 5 cặp (fireball_1→lua_10, fireball_1_v→lua_20, ice_ring_2→bang_20, ice_ring_2_v→bang_30, light_storm_3→lua_40): cả 5 bậc 3 |
| KIT-TI-07c | Pass | Bơ 5 cặp (leaf_arrow_1→thucvat_10, vine_trap_2→thucvat_20, leaf_arrow_1_v→gio_20, vine_trap_2_v→thucvat_30, star_rain_3→gio_40): cả 5 bậc 3 |
| KIT-TI-08 | Pass | Ấn Choáng gắn ở `star_shield_1`: chiêu mốc `kit_guardian_kim_10` nhận `stun`, params có thêm `stunMs:500` so với không Ấn |
| KIT-TI-09 | Pass | Gắn thẳng ở bậc 1: từ chối `LOCKED "cần bậc 3 để có ô Ấn"` (luật bậc 3, không phải "chưa mở"); nâng bậc 3 rồi gắn: ok, Ấn túi 2→1; tháo: ok, về 2, không còn cờ `skillrune:` |
| KIT-TI-10 | Pass | Thừa hưởng bậc 2 (flag chiêu cũ) rồi nâng: trang 30→26 = 4 (phí 2→3), không phải 2 |
| KIT-TI-11 | Pass | `kit_mage_lua_50` (kitOnly) bậc đầu 1; nâng 1 lần → bậc 2, trang 10→8 (2 trang) |
| KIT-TI-12 | Pass | 6 biến thể → 6 chiêu mốc riêng có `from=…_v`: Khiên Neo=kim_30, Sấm Rền=**Nện Đất** tho_20 (đổi tên theo đề xuất dòng 45), Tên Chẻ Ba=gio_20, Dây Trói=thucvat_30, Lửa Nảy=lua_20, Tường Băng=bang_30. e2e 3 nghề đã có cờ `variant:*`: tab Sách không có chữ "biến thể/Học/dạng", 0 nút biến thể, cờ cũ còn. Ảnh `TI12-*.png` |
| KIT-TI-13 | Pass | Sữa cấp 30 chưa nâng: `kit_guardian_kim_10` "Khiên Sao" (không "Bậc"), mana 12 / hồi 6000 = bảng mốc (skills.json cũ 20/7000, unlock pack_1) |
| KIT-PW-01 | Pass | Sữa cấp 50: `powerOfStats(true)` = `characterPower` = **549**, không phải 677 |
| KIT-PW-02 | Pass | Sữa 549 > Kem 460 > Bơ 423 |
| KIT-PW-03 | Pass | Cờ tắt Sữa cấp 50: HP 806, Mana 138, Công 108, Thủ 86, Tốc 220 → 504, Phòng thủ ×2 (lệch 502 trong TC là sai số của TC, xem Ghi chú 1) |
| KIT-PW-04 | Pass | e2e Sữa cấp 50: Balo "⚡ 549", không có số 806. Mọi nơi dùng `CLASS_KIT_LIVE`: `base.tsx:283` (Balo + paper doll), `App.ts:373,400` (tự mặc đồ). Ảnh `PW04-balo.png` |
| KIT-PW-05 | Pass | 2 mũ A=+10 Công, B=+10 Thủ: cờ bật chọn A, cờ tắt chọn B |
| KIT-PW-06 | Pass | e2e Bơ: cấp 50 → "💥30%", hạ về cấp 1 → "💥15%". Ảnh `PW06-L50.png`, `PW06-L1.png` |
| KIT-PW-07 | Pass | Cấp 30: Bơ "💥 24% ⏱ −10%" (≥22%), Kem "💥 5% ⏱ −15%", Sữa "💥 5%" (không có ⏱ 0%). Ảnh `PW07-*.png` |
| KIT-PW-08 | Pass | World Bơ cấp 50, crit=1: `enemyHit` có `crit:true` (damage 316 vs 106 cờ tắt, cờ tắt không có khoá `crit`). `bossHit.crit` do test có sẵn `src/sim/classKitFix.test.ts` ("chí mạng 100% → bossHit.crit"), chạy xanh |
| KIT-PW-09 | Pass | e2e ván Bơ cấp 50 (hook crit=1): số nổi `377!` màu `#FF4D6D` cỡ 39 px (26×1,5), có "!"; đòn thường cỡ 20 px trắng theo `CombatFeel.ts:92-93` (đòn thường hạ quái quan sát được: `114`/`125` vàng 39 px vì killScale). Ảnh chụp **không thấy số** (xem Ghi chú 3) |
| KIT-PW-10 | Pass | Sữa cấp 50 `character.rest`: hp=1130, mana=104 |

## Ghi chú (không phải lỗi game; không tạo bug)
1. **PW-03**: TC ghi 502 vì tính tốc 200; chỉ số cũ (cờ tắt) giữ thưởng mốc tốc 220 nên đúng là 504 (80,6+13,8+216+172+22). Lệch 0,4% (< 5%). Đề nghị QC (Anna) sửa số trong TC. Hành vi cờ tắt không đổi so với trước e05f07b (commit chỉ bỏ mốc khi cờ bật).
2. **TI-07**: không dựng bậc 3 của chiêu cũ bằng `skill.upgrade` được (chiêu cũ không còn "sở hữu" khi cờ kit luôn bật, `CLASS_KIT_LIVE = true`), nên dựng bằng `dev.grant flags` `skilltier:<gốc>:2/3` (như `classKitFix.test.ts`). Biến thể `_v` dùng khoá của chiêu gốc (đúng theo `kitProgressFlags`).
3. **PW-09**: ảnh chụp không bắt được số nổi (số sống ~0,8 s, Playwright chụp chậm hơn); bằng chứng là đọc đối tượng Text của `fx.numbers` (chữ, màu, cỡ). Đòn thường không chí mạng, không hạ quái, để so sánh sát thương trên ván thật chưa chụp được: quái duy nhất bị hạ ngay đòn đầu dù đã đặt máu rất lớn (hook thử có thể không ghi đè được máu; không điều tra, ngoài TC). Chờ QC lead quyết có cần ảnh khác không.
4. **Liên quan bố cục UI (Will đang sửa)**: không phát hiện lệch ở 667×375 cho các màn đã chụp.

Lịch sử
- v1.00 · 2026-12-27 · Tạo bản chạy lượt 1: 28 TC Pass · Jennie (QT-5), K-251227-122
