# Cơ chế đòn quái/boss: đỡ được, phải né, chí tử, pha vô địch + giảm hồi máu (MONSTER-MECHANICS)
Phiên bản: v1.00 · 2026-12-27 · (PO) Mia · thẻ K-251227-213 (Critical, sprint 0.7.9) · trạng thái: đặc tả chốt tạm (Jarvis + PO tự quyết theo lời Harry); số máu/tốc/công do Justin chốt theo tiêu chí §7

Lời Harry 27/12: "đánh bot không mất máu, hồi máu quá nhanh… bot mạnh hơn, người chơi yếu đi… Đòn nào mà không né chắc chắn sẽ chết… phải học đòn nào đỡ được, đòn nào né." Bổ sung: "nhiều máu hơn, nhanh nhẹn hơn, đam hơn, có cơ chế vô địch và có cơ chế là bắt buộc phải né nếu không sẽ chết."

Nguồn (đọc 27/12): `Docs/balance/BALANCE-0.8-MONSTERS.md` v1.03 §5d (Justin, feat/balance-0.8), `enemies.json` (22 quái), `combat.json` (`minTelegraphMs` 600, `shieldBlock`, `hero.iframesMs` 1000, `gear`, `creepLiveScale`), `src/sim/boss/*` (`phases`, `phaseChangeMs` 2000, `exposedDamageMul` 1,5), `world.ts` (`damageHero`, `BOSS_MAX_HIT_PCT` 0,5), `classKit.json` (`hpRegenPct`), `consumables.json`. Không sửa src.

## 0. Tóm tắt
- 3 loại đòn: 🛡 **thường** (đỡ được), 💨 **mạnh** (vòng CAM: đỡ chỉ giảm ít, né hết), ‼️💨 **chí tử** (vòng ĐỎ: không đỡ được, không né là chết chắc).
- Chí tử: sát thương = máu tối đa + khiên + 1, bỏ qua giảm sát thương, giáp, khiên, bất tử, mọi trần. Cờ riêng `lethal`.
- Tinh anh và 5 boss: mỗi con ≥ 1 đòn ‼️. Quái thường không có chí tử.
- **Pha VÔ ĐỊCH có báo hiệu**: boss (mỗi lần đổi pha) và tinh anh (khiên tạm) không nhận sát thương một lúc; bé phải chờ và né; cuối pha vô địch có 1 đòn ‼️; sau đó "lộ lõi" (nhận ×1,5) là phần thưởng.
- Báo trước: 🛡 ≥ 700, 💨 ≥ 1000, ‼️ ≥ 1500 ms (boss 1800–2000).
- Giảm hồi/giảm khiên của người chơi (§6), quái nhiều máu, nhanh, đau hơn (§7).

## 1. Ba loại đòn
| Loại | Biểu tượng | Báo trước | Sát thương | Khiên cầm tay | Né |
|---|---|---|---|---|---|
| Thường | 🛡 | vòng/đường mờ, ≥ 700 ms | như hiện nay (công quái qua giáp) | giảm 50% (hiện có) | né hết |
| Mạnh | 💨 | vòng CAM, ≥ 1000 ms | 2,0 × đòn thường | giảm 30% (nhận 70%) | né hết |
| Chí tử | ‼️💨 | vòng ĐỎ nhấp nháy + âm báo, ≥ 1500 ms; quái đổi dáng báo hiệu | máu tối đa + khiên (khiên bộ + bong bóng) + 1 | KHÔNG | CHỈ né |
Luật chí tử (Harry: "Đòn nào mà không né chắc chắn sẽ chết"):
- Bỏ qua: giáp (`mitigate`), `shieldBlock`, Khiên Sao, Khiên Neo, khiên bộ Vệ Binh, Khiên bong bóng, bất tử sau trúng (`iframesMs`), bất tử hồi sinh, `scale.maxHitPct` (trần đòn đội), `BOSS_MAX_HIT_PCT` / `bossHitCap` (trần đòn boss). Không bỏ qua: né ra khỏi vùng; `godMode` của dev.
- Chỉ giết khi bé còn trong vùng ĐỎ lúc đòn nổ; vùng hiện đúng bằng vùng trúng.
- Trúng = 0 máu theo luật gục hiện có (đồng đội cứu, hồi sinh `respawnMs`).
- Không phát trong 3 s sau khi bé hồi sinh hoặc vào phòng boss [tạm]; cooldown ≥ 10 s (tinh anh) / ≥ 12 s (boss); không hai đòn ‼️ chồng nhau, một lúc 1 vòng ĐỎ.

## 2. Boss (5 con, mỗi con ≥ 1 đòn ‼️) và tinh anh
Giữ mọi đòn hiện có của boss; chỉ gán loại, chỉnh báo trước, thêm cờ. Trần đòn boss 50% giữ cho 🛡 và 💨 (nâng ở §6), không áp cho ‼️.
| Boss (id) | Đòn (hiện có) | Loại | Báo trước ms (cũ → mới) | Ghi chú |
|---|---|---|---|---|
| Gấu Rêu (moss_bear, 2 pha) | Lao (`charge`) | 💨 | 1000 | vòng cam, đường thẳng |
| | Đập đất (`slam`) | 💨 | 800 → 1000 | bán kính 92 |
| | **Pháo Rêu (`cannon`)** | ‼️💨 | 1000 → 1800 | vòng ĐỎ bán kính 54, từ pha 1 |
| Cua Xe Khoan (crystal_crab, 2 pha) | Quét, kẹp, mưa đá | 💨 | 900 → 1000 | vòng cam |
| | **Tia Pha Lê (`beam`)** | ‼️💨 | 900 → 1800 | đường tia rộng 56, từ pha 2 |
| Nấm Lò Phản Ứng (giant_mushroom, 3 pha) | Đập, chữ thập, mưa bào tử | 💨 | 1000 | |
| | **Sóng Bùn (`wave`)** | ‼️💨 | 1000 → 1800 | khe trắng an toàn (đã có) |
| Hiệp Sĩ Máy (mech_knight, 3 pha) | Quét, đập, hơi nước | 💨 | 1000 | |
| | **Lốc Bánh Răng (`spin`)** | ‼️💨 | 1000 → 1800 | 2 khe trắng an toàn (đã có) |
| Rồng Vành Nhật Thực (eclipse_dragon, 3 pha) | Thở lửa, đuôi, bổ nhào | 💨 | 1000 | |
| | **Tia Nhật Thực (`ebeam`)** | ‼️💨 | 1000 → 2000 | pha 3, khe an toàn sau gương |
Tinh anh (mọi quái có bản tinh anh theo `creepLive`; `golem_thach_anh` luôn tinh anh): mỗi tinh anh có đúng 1 đòn ‼️ "Đòn Đỏ" dùng dáng đòn đặc trưng của loại quái đó nhưng vòng ĐỎ, báo trước 1500, cooldown ≥ 10 s. Cụ thể:
| Quái tinh anh (loại) | Đòn Đỏ ‼️ | Báo trước |
|---|---|---|
| lao (moss_wolf), húc (pangolin, golem_khien, nam_dam, linh_khien, long_khien), vồ (long_vuot) | lao thẳng 4–5 ô, vòng ĐỎ đường thẳng rộng 1 ô | 1500 |
| bắn (leaf_beetle, phao_banh_rang, long_phun, tinh_the, nam_bao_tu) | đạn lớn/loạt 3 vòng đỏ chỗ rơi | 1500 |
| đập/quét (golem_dam, linh_chot_bua, linh_cot, nam_lao, long_giap) | vòng ĐỎ quanh/dưới chân, bán kính ≤ 2,5 ô | 1500 |
| Golem Thạch Anh Tím (golem_thach_anh) | **Vòng Thạch Anh**: vòng đỏ bán kính 2,5 ô | 1500 |
| hỗ trợ (tru_cong_huong, nam_den, tho_van_oc, xa_long) | không gây sát thương, không có đòn ‼️ | — |

## 3. Pha VÔ ĐỊCH (bất tử có báo hiệu)
Mục đích (Harry "có cơ chế vô địch"): có lúc đánh vô ích, bé phải đợi và né, rồi mới có cửa đánh.
| Ai | Khi nào | Báo hiệu | Thời lượng | Trong pha | Sau pha |
|---|---|---|---|---|---|
| Boss | mỗi lần đổi pha (ngưỡng `phases`, 2000 ms `phaseChangeMs` có sẵn) và 1 lần ở đầu trận (hồi sinh) | hào quang vàng bao boss + biểu tượng 🛡✨ trên thanh máu, tiếng chuông, chữ "Vô địch!" | 3 s (đã có 2 s đổi pha, kéo thêm 1 s) | không nhận sát thương; boss tung đúng 1 đòn ‼️ ở cuối (vòng đỏ, 1800) | `exposed` (lộ lõi, nhận ×1,5) 3 s: phần thưởng cho người đã né |
| Tinh anh | khi máu giảm qua 66% và 33% (2 lần/con) | khiên xanh sáng quanh quái + 🛡✨, vang tiếng "ting" | 2,5 s | không nhận sát thương; quái lùi ra xa và tung Đòn Đỏ ‼️ cuối pha | quái nhận ×1,25 trong 2 s |
Luật: pha vô địch luôn có báo hiệu ≥ 700 ms trước khi bật (hào quang chớp) và đếm ngược nhìn thấy (vòng hào quang thu nhỏ); `godMode` của dev bỏ qua. Trong pha vô địch bé vẫn bị đánh bởi đòn 🛡/💨 bình thường (không phải pha "yên"); chỉ boss/tinh anh bất tử. Không có vô địch cho quái thường. Không thêm quái hay chiêu mới: dùng `phases`, `exposed`, `warn` có sẵn.

## 4. Quái thường (không có chí tử)
Cột "Báo trước" = ms hiện có → mới. Công, tốc theo §7.
| Quái (id) | Đòn | Loại | Báo trước ms |
|---|---|---|---|
| Sói Thép Rêu (moss_wolf) | Lao cắn | 🛡 | 600 → 700 |
| Bọ Pháo Lá (leaf_beetle) | Bắn pháo | 🛡 | 600 → 700 |
| Tê Tê Giáp Lá (leaf_pangolin) | Húc giáp | 🛡 | 700 |
| Golem Đấm Thạch (golem_dam) | Đấm đất | 💨 | 1000 |
| Tinh Thể Phóng Mảnh (tinh_the) | Phóng mảnh (3 mảnh) | 🛡 | 1000 |
| Golem Khiên Lăng Kính (golem_khien) | Húc giáp | 🛡 | 700 |
| Golem Thạch Anh Tím (golem_thach_anh, tinh anh) | Đòn thạch anh 5 mảnh | 💨 (+ Vòng Thạch Anh ‼️ §2) | 1000 |
| Nấm Chiến Giáp (nam_dam) | Khiên húc | 🛡 | 700 |
| Nấm Phun Bào Tử (nam_bao_tu) | Ném bào tử | 🛡 | 1000 |
| Nấm Lao Sương (nam_lao) | Chui đất | 💨 | 1000 |
| Lính Máy Dây Cót (linh_cot) | Cưa xoay | 💨 | 1100 |
| Pháo Bánh Răng (phao_banh_rang) | Bắn đinh | 🛡 | 1000 |
| Lính Khiên Thành Lũy (linh_khien) | Khiên bánh răng | 🛡 | 700 |
| Lính Chốt Búa (linh_chot_bua) | Búa chốt | 💨 | 1000 |
| Long Giáp Nhật Thực (long_giap) | Bổ nhào | 💨 | 1000 |
| Long Phun Nguyệt (long_phun) | Cầu trăng | 🛡 | 1000 |
| Long Vuốt Thép (long_vuot) | Vồ vuốt | 💨 | 1000 |
| Rùa Long (long_khien) | Húc giáp | 🛡 | 700 |
| Trụ Cộng Hưởng, Nấm Đèn Hồi Năng, Thợ Vặn Ốc, Xà Long Nhật Quang | hỗ trợ (khiên/hồi/sửa) | không gây sát thương | 1000 |

## 5. Thời gian báo trước đủ cho trẻ
| Loại | Tối thiểu | Quái | Boss | Căn cứ |
|---|---|---|---|---|
| 🛡 | 700 | 700–1000 | 800–1000 | trẻ 5–10 tuổi phản ứng ~600–800 ms; dưới 600 (`minTelegraphMs`) cấm |
| 💨 | 1000 | 1000–1100 | 1000 | thấy vòng cam + chạy ra |
| ‼️💨 | 1500 | 1500 | 1800–2000 | dư để nhìn, hiểu, chạy |
Điều kiện thoát: (bán kính vùng ÷ tốc chạy) + 600 ms phản ứng ≤ 80% báo trước. Bán kính 2,5 ô (~120 px) ở 200 px/s = 0,6 + 0,6 = 1,2 s ≤ 1,2 s (1500 × 0,8): vừa đủ, nên vòng ĐỎ quái ≤ 2,5 ô; vùng lớn hơn thì tăng báo trước, không giảm bán kính.

## 6. Hồi máu và giảm sát thương của người chơi: số mới (đối chiếu BALANCE-0.8 §5d)
| Nguồn | Hiện | Mới [tạm] |
|---|---|---|
| Hồi máu nền Hộ vệ (`hpRegenPct`) | 1%/s mọi lúc (nguyên nhân chính "hồi quá nhanh") | **chỉ ngoài trận**: 0,5%/s khi không trúng và không đánh trúng trong 5 s; trong trận 0 |
| Hồi nền Pháp sư/Xạ thủ | 0 | 0 trong trận; ngoài trận 0,25%/s |
| Bình hồi phục | +35%, không hồi chiêu | +25%, hồi chiêu 30 s chung mọi bình máu |
| Khiên bong bóng | 30% máu, 15 s | 20% máu, 10 s |
| Khiên bộ Vệ Binh 6 món | ≤ 50% máu / 5 s | ≤ 30% máu / 5 s; không chặn ‼️ |
| Khiên cầm tay Hộ vệ | ×0,5 đòn trực diện | giữ ×0,5 cho 🛡, ×0,7 cho 💨, không đỡ ‼️ |
| Bất tử sau trúng (`iframesMs`) | 1000 ms | 500 ms; không áp cho ‼️ (không đệm) |
| Giáp (`mitigate`) | atk × 50/(50+def): đòn cùng cấp còn ~20% | giữ công thức; thêm sàn: một đòn quái ≥ 6% máu tối đa (`minHitPct` có sẵn) cho 🛡, ≥ 12% cho 💨 |
| Trần đòn boss (`BOSS_MAX_HIT_PCT`) | 50%; đội ≥ 2: 40% | 🛡 25%; 💨 60% (đội ≥ 2: 45%); ‼️ không trần |
| Chiêu hồi máu (`healPct`, `healTeamPct`) | 4–15%, khóa 1 s | giữ; giữa hai lần hồi khóa 3 s [tạm] |
| Đội: hồi người ngã | 40% cứu / 50% tự dậy | giữ |
Lý do: máu là tài nguyên thật; bé phải né chứ không "ăn" đòn rồi hồi. Chỉ chỉnh số ở `classKit.json`, `consumables.json`, `combat.json`; không thêm vật phẩm hay hệ mới.

## 7. Số máu / tốc / công quái (tiêu chí cho Justin chốt)
Harry: "nhiều máu hơn, nhanh nhẹn hơn, đam hơn". Đề xuất khởi điểm [tạm] (Justin hiệu chỉnh bằng `balanceMonsters.test.ts`): `creepLiveScale.minHits` 4 → 5; `minHitPct` 0,06 → 0,09; `speed` và `react` 1,25 → 1,4; `eliteHp` 2,2 giữ, `eliteAtk` 2,5 → 3. Tiêu chí:
1. Quái thường cùng cấp: hạ cần ≥ 4 đòn thường VÀ **một đòn thường + một chiêu không hạ được quái cùng cấp** (tổng ≤ 90% máu quái thường); tinh anh ≥ 10 đòn thường.
2. Quái hạ Hộ vệ đồ chuẩn cùng cấp sau 6–10 đòn thường (không phải 12–17); Xạ thủ/Pháp sư sau 4–7.
3. Bot Hộ vệ solo Rừng, Mỏ, Đầm cùng cấp: mất ≥ 30% máu tối đa trung bình mỗi ván; tinh anh làm bot rơi ≥ 20% máu tối đa mỗi lần không né.
4. Thời gian hạ quái thường 4–10 s (như BALANCE-0.8); boss: bot không né ‼️ chết ≥ 1 lần mỗi ván.

## 8. Cẩm nang đi map (mapGuide)
- Mỗi đòn có nhãn 🛡 (đỡ được) / 💨 (phải né) / ‼️💨 (chí tử, né ngay); `GuideMove` thêm `kind: normal | heavy | lethal`.
- Thẻ quái/boss hiện 1–3 biểu tượng đầu thẻ (icon trước chữ); nền cam cho 💨, nền đỏ cho ‼️; boss và tinh anh thêm biểu tượng 🛡✨ "có lúc vô địch".
- Câu chiến lược (≤ 10 từ; xem `MAP-GUIDE-TEXT.md`): 🛡 "Khiên đỡ được, cứ đánh!"; 💨 "Thấy vòng cam là né!"; ‼️ "Vòng đỏ: chạy ra ngay!"; vô địch "Khiên vàng sáng: chờ rồi né!".
- Chỉ nhãn và câu; không thêm tính năng.

## 9. Tiêu chí kiểm bằng máy (exit 0 = đạt)
| # | Kiểm | Đạt khi |
|---|---|---|
| 1 | Dữ liệu | mọi đòn có `kind`; quái thường 0 lethal; mỗi tinh anh và mỗi boss ≥ 1 lethal |
| 2 | Báo trước | normal ≥ 700, heavy ≥ 1000, lethal ≥ 1500 (boss ≥ 1800); mọi giá trị ≥ `minTelegraphMs` |
| 3 | Chí tử giết | bé đứng yên trong vùng ĐỎ: 100 hạt giống × 3 nghề × có/không mọi loại khiên và bất tử: 100% chết; `godMode` giữ 1 máu |
| 4 | Né được | bot "né đúng" (ra khỏi vùng trong 40% báo trước) sống 100% mọi ‼️ ở mọi vùng |
| 5 | Mạnh | 💨 = 2,0 × đòn thường (±1), khiên nhận 70%; né = 0 |
| 6 | Thường | 🛡 như hiện nay; golden n=1 không đổi (cờ live tắt) |
| 7 | Vô địch | boss/tinh anh bất tử đúng thời gian §3: sát thương lên boss = 0 trong pha; có hào quang ≥ 700 ms trước; sau pha `exposed` ×1,5; cuối pha có đúng 1 đòn ‼️ |
| 8 | Hồi máu | trong trận 0; ngoài trận ≤ 0,5%/s; bình ≤ 25% và hồi chiêu ≥ 30 s; khiên bong bóng ≤ 20%/10 s; iframes ≤ 500 ms |
| 9 | Số quái | tiêu chí §7 (1–4) đo bằng `balanceMonsters` |
| 10 | Cẩm nang | nhãn mapGuide khớp bảng §2, §4; không cuộn dọc 667×375 và 932×430 |
| 11 | Máy | `node tools/check-boundaries.mjs` sạch; `npx vitest related` phần chạm |

## 10. Giao Dev
(1) `kind` + `telegraphMs` mới cho từng đòn (`enemies.json` `attack`, bảng boss trong `sim/boss/*`); (2) `damageHero`: nhánh chí tử (bỏ qua mọi giảm/trần/khiên/bất tử), nhánh mạnh (2,0; khiên 0,7), trần boss theo loại; (3) vòng báo ĐỎ cạnh vòng cam (cơ chế `warn` có sẵn); (4) pha vô địch boss/tinh anh theo §3; (5) số hồi/khiên/bất tử §6 trong `classKit.json`, `consumables.json`, `combat.json` + điều kiện "ngoài trận"; (6) mapGuide §8; (7) test §9. Số quái §7 do Justin. Ngoài phạm vi: không quái, chiêu, vật phẩm mới; golden n=1 giữ bit (cờ live tắt).
Điểm [tạm] cần Jarvis/Harry chơi thử: số hồi/khiên §6, hệ số 2,0 của đòn mạnh, thời lượng vô địch 3 s/2,5 s, "bot né đúng" dựng từ `botPlayer` hiện có.

## Lịch sử
- v1.00 · 2026-12-27 · tạo mới: 3 loại đòn, 5 boss + tinh anh, pha vô địch, báo trước, số hồi/khiên, tiêu chí số quái, Cẩm nang, tiêu chí kiểm · (PO) Mia · K-251227-213

## Tư duy phía sau
Nguồn: lời Harry, số Justin v1.03 §5d, dữ liệu quái/boss. Chọn: chí tử chỉ ở tinh anh/boss và dùng "khe trắng" có sẵn (Nấm, Hiệp Sĩ) vì bé đã quen; pha vô địch buộc né rồi thưởng "lộ lõi" (cơ chế `exposed` có sẵn). Giả định: mọi số hồi/khiên/thời lượng là tạm. Độ tin cậy: cao cho luật, trung bình cho số (cần playtest và bot đo ở §9).
