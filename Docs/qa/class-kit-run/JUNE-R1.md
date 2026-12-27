# JUNE-R1 · Kết quả chạy KIT-SK (35 chiêu mốc)
Phiên bản: v1.00 · 2026-12-27
Thẻ: K-251227-117 · (Tester) June (QT-4) · TC: `Docs/qa/CLASS-KIT-TC.md` v1.00 mục 4 · Code: nhánh feat/0.4.3 (HEAD 7bb8ba4 + thay đổi chưa commit của người khác, không đụng tệp sản phẩm) · Dữ liệu đối chiếu: `src/content/data/classKit.json`

**Tổng: Pass 35 / Fail 0 / Blocked 0 / 35**

## Cách chạy và bằng chứng
- Mức sim (vitest): `npx vitest run src/sim/classKitRun.test.ts` (tệp mới, 36 test = 1 kiểm đủ 35 + 35 ca). Mỗi chiêu dựng World cờ `classKit` bật, hero đúng cấp mở của chiêu, chí mạng 0, quái giáp 0 máu 1e9 đứng im; ra chiêu bằng đường thật (`kitSkillsFor` + cờ ô 1 → phím K → `tryCast`). Mỗi chiêu 17–25 kiểm: (a) dòng TC khớp JSON (mana, hồi chiêu, hệ số ×, bán kính, choáng); (b) mở đúng cấp (`kitUnlocked`, `kitPool`, `kitVault.unlocked` = cờ `data-locked` của nút kho, ô 1); (c) mana trừ đúng, hồi chiêu thật = gốc × (1 − giảm nghề), bấm lại khi hồi bị chặn; (d) hiệu ứng riêng theo hành vi (sát thương/hệ số đo bằng sự kiện `enemyHit`, trong biên ±13% do biên độ đòn 0.9–1.1; quái trong/ngoài vùng; choáng; xuyên/nổ/nảy; tường/khiên chặn; Hộ Thần hồi; Lao Kim trúng boss).
- Bằng chứng gốc từng kiểm: `Docs/qa/class-kit-run/JUNE-R1-evidence.jsonl` (mỗi dòng 1 chiêu, danh sách kiểm + số đo).
- Mức game thật (Playwright cổng 5194): `tests/e2e/classKitRun.spec.ts`, 3/3 Pass: mỗi nghề cấp 50, gắn 3 chiêu đại diện vào ô 1/2/3 bằng lệnh `kit.setSlot`, bấm K / L / Space: đúng chiêu gắn phím, có hồi chiêu, trừ mana, không lỗi trang. Đại diện: Hộ vệ kim_10, kim_20, tho_40; Pháp sư lua_10, bang_30, set_50; Cung thủ thucvat_10, gio_20, thucvat_30. Ảnh: `Docs/qa/class-kit-run/kit-run-guardian.png`, `kit-run-mage.png`, `kit-run-ranger.png`.
- Golden: `npx vitest run src/sim/golden` 35 passed (3 skipped có sẵn), 0 khác biệt.
- Đơn giản hoá đã chấp nhận (CLASS-P1/CLASS-DMG, dòng "Đề xuất" trong TC): Giáp Đá khiên 360° (không buff Phòng thủ), Núi Chắn khiên + nện, Tia Băng choáng 0,3 s thay chậm, Tên Gió không đẩy lùi, Lốc Xoáy chỉ chậm (không hút), Bão Tuyết chỉ sát thương: so với code đúng như đã chấp nhận, không tính Fail. Hình vẽ tạm (Tường Đá hình băng, Tia Sét/Sét Chuỗi dùng fire_bolt) là hạn chế đồ hoạ, không thuộc ca này.
- Chưa kiểm ở ca này (thuộc nhóm khác): thừa hưởng bậc/Ấn (KIT-TI-07..09), giao diện 667×375 / 932×430 (KIT-UI), hiệu ứng hình/âm.

## Kết quả 35 ca

| Mã TC | Id chiêu | Kết quả | Bằng chứng |
|---|---|---|---|
| KIT-SK-01 | `kit_guardian_kim_10` | Pass | 22/22 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 11.97, hồi chiêu 6000 ms; khiên: dựng: h.starShieldUntil > now sau cast; khiên: thời lượng: 2633 ms (JSON 2600); khiên: cung: 170° (JSON 170) · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-02 | `kit_guardian_tho_10` | Pass | 22/22 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 13.97, hồi chiêu 8000 ms; khiên: dựng: h.starShieldUntil > now sau cast; khiên: thời lượng: 3033 ms (JSON 3000); khiên: cung: 360° (JSON 360) |
| KIT-SK-03 | `kit_guardian_kim_20` | Pass | 18/18 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 15.97, hồi chiêu 6000 ms; lao: quãng 3.2 ô: 204.8 px (kỳ vọng 204.8); lao: quái A trên đường trúng ×1.8: 113 (kỳ vọng ~109.8), 1 đòn; lao: quái B trên đường trúng ×1.8: 102 (kỳ vọng ~109.8), 1 đòn · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-04 | `kit_guardian_tho_20` | Pass | 17/17 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 17.97, hồi chiêu 6000 ms; nện: sát thương ×2.4: 150 (kỳ vọng ~146.4), 1 đòn; nện: ngoài vùng 160 px không trúng: 0 đòn; nện: choáng 1500 ms: enemyStunned 1500 (JSON 1500) |
| KIT-SK-05 | `kit_guardian_kim_30` | Pass | 21/21 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 19.97, hồi chiêu 8000 ms; tường/khiên: dựng: barriers có phần tử; Khiên Neo: đòn từ phía khiên bị chặn: hp 99999→99999; Khiên Neo: đòn từ phía sau vẫn trúng: hp 99999→99987 |
| KIT-SK-06 | `kit_guardian_tho_30` | Pass | 21/21 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 17.97, hồi chiêu 8000 ms; tường/khiên: dựng: barriers có phần tử; Tường: chặn quái đi (không chặn đòn): blocksMove=true blocksHits=false; Tường Đá: KHÔNG gây sát thương: 0 đòn |
| KIT-SK-07 | `kit_guardian_kim_40` | Pass | 17/17 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 25.97, hồi chiêu 14000 ms; nện: sát thương ×4.5: 524 (kỳ vọng ~508.5), 1 đòn; nện: ngoài vùng 192 px không trúng: 0 đòn; nện: choáng 0 ms: enemyStunned không (JSON 0) |
| KIT-SK-08 | `kit_guardian_tho_40` | Pass | 17/17 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 27.97, hồi chiêu 14000 ms; nện: sát thương ×3.9: 454 (kỳ vọng ~440.7), 1 đòn; nện: ngoài vùng 256 px không trúng: 0 đòn; nện: choáng 2000 ms: enemyStunned 2000 (JSON 2000) · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-09 | `kit_guardian_kim_50` | Pass | 22/22 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 29.97, hồi chiêu 22000 ms; khiên: dựng: h.starShieldUntil > now sau cast; khiên: thời lượng: 4017 ms (JSON 4000); khiên: cung: 360° (JSON 360) |
| KIT-SK-10 | `kit_guardian_tho_50` | Pass | 25/25 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 31.97, hồi chiêu 20000 ms; khiên: dựng: h.starShieldUntil > now sau cast; khiên: thời lượng: 3017 ms (JSON 3000); khiên: cung: 360° (JSON 360) |
| KIT-SK-11 | `kit_mage_lua_10` | Pass | 23/23 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 17.95, hồi chiêu 3400 ms; đạn: sát thương ×2.3: 87 (kỳ vọng 87); đạn: xuyên không: pierceLeft 0 (kỳ vọng 0); đạn: choáng 0 ms: stunMs 0 · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-12 | `kit_mage_bang_10` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 13.95, hồi chiêu 2975 ms; đạn: sát thương ×1.9: 72 (kỳ vọng 72); đạn: xuyên không: pierceLeft 0 (kỳ vọng 0); đạn: choáng 300 ms: stunMs 300 |
| KIT-SK-13 | `kit_mage_set_10` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 13.95, hồi chiêu 2975 ms; đạn: sát thương ×2: 76 (kỳ vọng 76); đạn: xuyên không: pierceLeft 0 (kỳ vọng 0); đạn: choáng 500 ms: stunMs 500 |
| KIT-SK-14 | `kit_mage_lua_20` | Pass | 18/18 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 19.95, hồi chiêu 3825 ms; đạn: nảy 3 lần: bounceLeft 3, bounceDamage 92; đòn nảy ×0.7 mỗi lần: 85/92/88 (kỳ vọng ~92.4) |
| KIT-SK-15 | `kit_mage_bang_20` | Pass | 24/24 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 21.95, hồi chiêu 5950 ms; vùng: dựng: slowZones có phần tử; vùng: bán kính 160: 160; vùng: hệ số chậm 0.45: 0.45 |
| KIT-SK-16 | `kit_mage_set_20` | Pass | 18/18 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 21.95, hồi chiêu 5100 ms; đạn: nảy 4 lần: bounceLeft 4, bounceDamage 92; đòn nảy ×1 mỗi lần: 85/92/88/84 (kỳ vọng ~92.4) |
| KIT-SK-17 | `kit_mage_lua_30` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 27.95, hồi chiêu 8500 ms; mưa: 3 đợt: 3 đợt xếp lịch; mưa: cách nhau 380 ms: khoảng 380/380; mưa: vùng 118 px: r 118 |
| KIT-SK-18 | `kit_mage_bang_30` | Pass | 21/21 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 21.95, hồi chiêu 6800 ms; tường/khiên: dựng: barriers có phần tử; Tường: chặn quái đi (không chặn đòn): blocksMove=true blocksHits=false; Tường Băng: đòn một lần ×0.9 lên quái trên tường: 88 (kỳ vọng ~84.6), 1 đòn · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-19 | `kit_mage_set_30` | Pass | 24/24 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 23.95, hồi chiêu 6800 ms; vùng: dựng: slowZones có phần tử; vùng: bán kính 192: 192; vùng: hệ số chậm 0.6: 0.6 |
| KIT-SK-20 | `kit_mage_lua_40` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 35.95, hồi chiêu 11900 ms; mưa: 3 đợt: 3 đợt xếp lịch; mưa: cách nhau 380 ms: khoảng 380/380; mưa: vùng 118 px: r 118 |
| KIT-SK-21 | `kit_mage_bang_40` | Pass | 24/24 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 33.95, hồi chiêu 11900 ms; vùng: dựng: slowZones có phần tử; vùng: bán kính 256: 256; vùng: hệ số chậm 0.5: 0.5 |
| KIT-SK-22 | `kit_mage_set_40` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 35.95, hồi chiêu 11900 ms; mưa: 3 đợt: 3 đợt xếp lịch; mưa: cách nhau 380 ms: khoảng 380/380; mưa: vùng 118 px: r 118 |
| KIT-SK-23 | `kit_mage_lua_50` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 45.95, hồi chiêu 17000 ms; mưa: 1 đợt: 1 đợt xếp lịch; mưa: cách nhau 380 ms: khoảng -; mưa: vùng 256 px: r 256 |
| KIT-SK-24 | `kit_mage_bang_50` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 45.95, hồi chiêu 17000 ms; mưa: 4 đợt: 4 đợt xếp lịch; mưa: cách nhau 380 ms: khoảng 380/380/380; mưa: vùng 118 px: r 118 |
| KIT-SK-25 | `kit_mage_set_50` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 43.95, hồi chiêu 17000 ms; mưa: 1 đợt: 1 đợt xếp lịch; mưa: cách nhau 380 ms: khoảng -; mưa: vùng 256 px: r 256 · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-26 | `kit_ranger_thucvat_10` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 15.96, hồi chiêu 4050 ms; đạn: sát thương ×2.6: 88 (kỳ vọng 88); đạn: xuyên mọi quái: pierceLeft 99 (kỳ vọng 99); đạn: choáng 0 ms: stunMs 0 · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-27 | `kit_ranger_gio_10` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 13.96, hồi chiêu 3600 ms; đạn: sát thương ×2.2: 75 (kỳ vọng 75); đạn: xuyên mọi quái: pierceLeft 99 (kỳ vọng 99); đạn: choáng 0 ms: stunMs 0 |
| KIT-SK-28 | `kit_ranger_thucvat_20` | Pass | 24/24 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 19.96, hồi chiêu 7200 ms; vùng: dựng: slowZones có phần tử; vùng: bán kính 160: 160; vùng: hệ số chậm 0.4: 0.4 |
| KIT-SK-29 | `kit_ranger_gio_20` | Pass | 21/21 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 17.96, hồi chiêu 4500 ms; đạn: sát thương ×1.56: 90/90/90 (kỳ vọng 90); đạn: xuyên mọi quái: pierceLeft 99 (kỳ vọng 99); đạn: choáng 0 ms: stunMs 0 · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-30 | `kit_ranger_thucvat_30` | Pass | 21/21 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 17.96, hồi chiêu 6300 ms; bẫy: trói 3000 ms: 3000; bẫy: quái chạm bị trói 3000 ms: enemyStunned 3000 · e2e đại diện Pass (ảnh kit-run-*.png) |
| KIT-SK-31 | `kit_ranger_gio_30` | Pass | 24/24 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 21.96, hồi chiêu 7200 ms; vùng: dựng: slowZones có phần tử; vùng: bán kính 192: 192; vùng: hệ số chậm 0.4: 0.4 |
| KIT-SK-32 | `kit_ranger_thucvat_40` | Pass | 23/23 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 29.96, hồi chiêu 12600 ms; đạn: sát thương ×4.5: 477 (kỳ vọng 477); đạn: xuyên không: pierceLeft 0 (kỳ vọng 0); đạn: choáng 0 ms: stunMs 0 |
| KIT-SK-33 | `kit_ranger_gio_40` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 33.96, hồi chiêu 12600 ms; mưa: 3 đợt: 3 đợt xếp lịch; mưa: cách nhau 420 ms: khoảng 420/420; mưa: vùng 104 px: r 104 |
| KIT-SK-34 | `kit_ranger_thucvat_50` | Pass | 24/24 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 39.96, hồi chiêu 18000 ms; vùng: dựng: slowZones có phần tử; vùng: bán kính 192: 192; vùng: hệ số chậm 0.4: 0.4 |
| KIT-SK-35 | `kit_ranger_gio_50` | Pass | 20/20 kiểm (mở cấp, ra chiêu, hiệu ứng, khớp TC↔JSON): mana trừ 43.96, hồi chiêu 18000 ms; mưa: 4 đợt: 4 đợt xếp lịch; mưa: cách nhau 420 ms: khoảng 420/420/420; mưa: vùng 192 px: r 192 |

## Bug
Không có Fail nên không có bug. Lượt chạy đầu có 35 đỏ nhưng đều do kịch bản kiểm của tôi (bấm lại khi đang cast không phát `skillFail`; đo Hộ Thần lẫn hồi nền 1%/s; chờ bẫy chưa đủ hạn), đã sửa tệp test rồi chạy lại, không phải lỗi sản phẩm.

## Lịch sử
- v1.00 · 2026-12-27 · Lượt chạy đầu KIT-SK 35 ca (sim + e2e đại diện) · (Tester) June, K-251227-117
