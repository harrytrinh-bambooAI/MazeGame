# Độ khó boss theo mức Dễ / Vừa / Khó và theo số người (BOSS-DIFFICULTY)
Phiên bản: v1.01 · 2026-12-27 · (PO) Mia · thẻ K-251227-219 (Critical, sprint 0.7.10) · trạng thái: đặc tả chốt tạm (Jarvis + PO tự quyết theo lời Harry), giao Dev + Justin (số)

Lời Harry 27/12: "boss sẽ cần cả cơ chế đánh đồng đội giúp boss khỏe hơn nữa và điều chỉnh khỏe nữa theo các cấp độ level medium và hard. Cấp độ hiện tại sẽ để là easy."

Nguồn (đọc 27/12, hf079 commit 0e5bb66b): `combat.json` (`partyScale`, `bossScale`, `creepLiveScale`, `liveRules`), `Docs/balance/BALANCE-0.8-MONSTERS.md` v1.04 §7, `Docs/balance/HANDOFF-BALANCE-PARTY.md`, `src/sim/boss/base.ts` (`makeHard`, `applyParty`), `src/domain/story/bossDifficulty.ts` + `src/ui/journeys.tsx` (bộ chọn Trung bình / Khó / Rất khó có sẵn), `Docs/product/MONSTER-MECHANICS.md` v1.00. Không sửa src.

## 0. Chốt (phương án chính)
- 3 mức boss: **Dễ = số live 0.7.9 hiện tại, KHÔNG đổi**; Vừa; Khó. Mức là hệ số nhân LÊN TRÊN số Dễ.
- Boss khỏe hơn theo số người chơi (đã có `partyScale`, giữ nguyên ở Dễ) và Vừa/Khó thêm: nhắm nhiều người, đòn chí tử dày hơn.
- Cách chọn: dùng lại bộ chọn độ khó boss đã có ở Hành trình (id `medium` / `hard` / `very_hard`), đổi nhãn hiển thị thành ⭐ Dễ / ⭐⭐ Vừa / ⭐⭐⭐ Khó. Không thêm màn mới. Mặc định Dễ.
- Phương án phụ (1 dòng): nếu "đánh đồng đội" của Harry hiểu là "boss có quái phụ trợ giúp", dùng `bossAdds` (hiện 0/1/2) tăng thêm +1 ở Vừa, +2 ở Khó; không chốt vì quái phụ đã có theo số người.
- Số người tối đa của game là 3 (`partyScale` chỉ có khóa 1–3, kẹp n về 1..3); hàng "4 người" chỉ ghi để sẵn, không làm.

## 1. Hệ số theo số người (đã có) và phần thêm theo mức
Nhân thành: máu boss = gốc × `bossScale.hp` × `liveRules.bossHp` (2) × `partyScale.bossHpMul`(n) × hệ số mức; công tương tự với `bossAtk` (1,6) và `bossDamageMul`(n). Hàng Dễ = giá trị hiện tại.
| Số người n | Máu × (partyScale, Dễ) | Công × (Dễ) | Nghỉ giữa đòn × | Quái phụ | Chiêu phụ nhắm người | Trần một đòn theo máu tối đa của người bị đánh |
|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 0 | 0 | 60% (`bossHitPct`) |
| 2 | 3 | 1,3 | 1 | 1 | 1 (nhắm 1 người ngẫu nhiên) | 45% (`bossHitPctParty`) |
| 3 | 4,5 | 1,5 | 0,95 | 2 | 1 (nhắm 1 người) | 45% |
| 4 (chưa dùng) | 6 | 1,7 | 0,9 | 3 | 1 | 45% |

Phần thêm theo mức và số người (cột "Đòn chí tử" = số đòn ‼️ mỗi chu kỳ đổi pha, tính từ luật có sẵn "cuối pha"; "Vòng ĐỎ đồng thời" = số người bị nhắm cùng lúc, mỗi vòng dưới chân một người, lệch nhau ≥ 500 ms):
| n | Dễ: chí tử / vòng ĐỎ | Vừa: chí tử / vòng ĐỎ | Khó: chí tử / vòng ĐỎ |
|---|---|---|---|
| 1 | 1 / 1 | 1 / 1 | 2 / 1 |
| 2 | 1 / 1 | 2 / 2 | 2 / 2 |
| 3 | 1 / 1 | 2 / 2 | 3 / 2 (kẹp 2) |
Lý do: đội đông không "ăn" đòn chí tử của người đứng gần; Vừa/Khó ép cả đội cùng né. Vòng ĐỎ tối đa 2 cùng lúc để trẻ nhìn được [tạm].

## 2. Bảng mức Dễ / Vừa / Khó (một boss, so với Dễ)
| Mục | Dễ (hiện tại, không đổi) | Vừa | Khó |
|---|---|---|---|
| Máu boss | ×1 | ×1,3 | ×1,7 |
| Công boss | ×1 | ×1,25 | ×1,5 |
| Tốc đi/lao | ×1 | ×1,1 | ×1,2 |
| Nghỉ giữa đòn (`restMs`) | ×1 | ×0,75 (giữ nhịp `hard` cũ) | ×0,6 (giữ nhịp `very_hard` cũ) |
| Báo trước đòn 🛡 | 700–1000 | giảm 10%, sàn 700 | giảm 20%, sàn 700 |
| Báo trước đòn 💨 (vòng cam) | 1000 | 900 | 800 |
| Báo trước đòn ‼️ chí tử | 1800 (rồng 2000) | 1500 | **1200** (sàn cho trẻ: không thấp hơn) |
| Số đòn chí tử, vòng ĐỎ đồng thời | §1 | §1 | §1 |
| Hồi chiêu đòn chí tử | 12 s | 10 s | 8 s |
| Pha vô địch (bất tử có báo hiệu, `bossPhaseMs`) | 3 s (có sẵn), 1 đòn ‼️ cuối pha | 3 s, 1 đòn ‼️ cuối pha + hào quang chớp 500 ms | 3 s, 2 đòn ‼️ lần lượt cuối pha (cách 1 s) |
| Lộ lõi sau pha vô địch (`exposedMs`) | 3 s | 2,5 s | 2 s |
| Trần một đòn 🛡/💨 | 60% (đội 45%) | 70% (đội 50%) | 80% (đội 55%); ‼️ luôn không trần |
Quy tắc: mức thay cho hệ số `makeHard` hiện có (hp 1/1,1; atk 1,1/1,2; nhịp 0,75/0,6) chứ không nhân chồng: Vừa = bản "Khó" cũ + hệ số mới ở trên; Khó = "Rất khó" cũ + hệ số mới. Mọi đòn vẫn báo trước và né được; báo trước thường ≥ `minTelegraphMs` 600, ‼️ ≥ 1200 ms ở mọi mức.
Thời gian hạ boss mục tiêu (v1.01, Jarvis/Mia chốt 27/12) TƯƠNG ĐỐI so với Dễ (Dễ giữ bit-for-bit; đo bot đội 3 người ≈ 220–275 s): Vừa 1,4–1,8 × Dễ, Khó 1,7–2,2 × Dễ. Hồi chiêu đòn chí tử: Dễ 12 s, Vừa 10 s, Khó 8 s (đã làm, `lethalCdMs`). Một người đứng yên vẫn chết chắc ở mọi mức khi dính ‼️.

## 3. Luồng chọn mức
| Tình huống | Ai chọn | Thấy gì | Khi nào khóa |
|---|---|---|---|
| Một mình | bé, ở chip độ khó boss trong Hành trình/trước phòng boss | ⭐/⭐⭐/⭐⭐⭐ + màu (xanh lá / cam / đỏ), chữ Dễ/Vừa/Khó ở dưới | khi vào phòng boss; không đổi giữa ván (kể cả thua hồi sinh trong ván) |
| Đội | đội trưởng (chỗ 0) ở sảnh | mọi người thấy số sao; khách chỉ xem, không bấm | khi đội trưởng bấm vào phòng boss |
- Mặc định mỗi lần mở: Dễ (Harry: "cấp độ hiện tại để là easy"); không nhớ mức đã chọn lần trước.
- Rồng Vành Nhật Thực: Khó (`very_hard`) khóa tới sau game (`veryHardLocked`, có sẵn); chọn Khó trước đó thì chạy Vừa.
- Không thêm màn xác nhận hay tính năng mới; chỉ đổi nhãn và gắn hệ số mức vào bộ chọn hiện có.

## 4. Thưởng theo mức
Chỉ dùng thưởng theo độ khó đã có của Hành trình/nhiệm vụ (Trung bình / Khó / Rất khó); không thêm bảng thưởng mới, không ép chọn mức cao. Nếu hệ thưởng boss chưa có hệ số theo độ khó thì không thưởng thêm trong bản này (mặc định). Chọn thưởng `boss.pick` 1/3 giữ như hiện tại.

## 5. Tiêu chí kiểm bằng máy (exit 0 = đạt)
| # | Kiểm | Đạt khi |
|---|---|---|
| 1 | Dễ không đổi | mức Dễ, n = 1/2/3: sim boss và `partyScale` giống từng bit so với hiện tại (golden n=1 không đổi; test boss 147/147 giữ xanh) |
| 2 | Hệ số | máu/công/tốc/nghỉ boss ở Vừa, Khó = Dễ × đúng bảng §2 (±1%) cho cả 5 boss × n = 1–3 |
| 3 | Báo trước | mọi đòn ‼️ ở mọi mức ≥ 1200 ms; 💨 ≥ 800; 🛡 ≥ 600; Dễ ‼️ = 1800 (rồng 2000) |
| 4 | Chí tử | bé đứng yên trong vùng ĐỎ chết 100% ở mọi mức/n; bot "né đúng" sống 100%; số đòn ‼️/pha và vòng ĐỎ đồng thời đúng §1; vòng ĐỎ ≤ 2 cùng lúc |
| 5 | Vô địch | thời lượng và số đòn ‼️ cuối pha đúng §2; sát thương lên boss = 0 trong pha; `exposedMs` đúng mức |
| 6 | Chọn mức | mặc định Dễ; đội: khách không đổi được; khóa sau khi vào phòng boss; Rồng Khó khóa chạy Vừa; thua rồi hồi sinh trong ván không đổi mức |
| 7 | Thời gian hạ | bot (BAL_BOSSD=medium:3,hard:3,very_hard:3) hạ boss: Vừa 1,4–1,8 × Dễ, Khó 1,7–2,2 × Dễ (v1.01) |
| 8 | Máy | `node tools/check-boundaries.mjs` sạch; `npx vitest related` phần chạm |

## 6. Giao Dev
(1) `combat.json`: bảng `bossDifficulty { medium:{hp,atk,speed,rest,telegraph…}, hard, very_hard }` (hàng `medium` = Dễ = 1/không đổi), `ultimate` theo số người (§1) trong `partyScale`; (2) `base.ts`: `makeHard` đọc bảng thay hằng số, nhắm nhiều người, số/cd đòn chí tử; (3) UI `journeys.tsx`: nhãn ⭐ Dễ/Vừa/Khó, đội trưởng chọn/khách xem, khóa khi vào phòng boss; (4) test §5. Số hệ số [tạm]: Justin hiệu chỉnh bằng bot; Dễ giữ nguyên.
Ngoài phạm vi: không đổi quái thường, không thêm boss/chiêu/vật phẩm, không đổi golden n=1 khi cờ live tắt.

## Lịch sử
- v1.01 · 2026-12-27 · mục tiêu thời gian hạ boss đổi sang tương đối so với Dễ; ghi hồi chiêu chí tử 12/10/8 s đã làm · Justin (BE-1) theo chốt Jarvis/Mia · K-251227-220
- v1.00 · 2026-12-27 · tạo mới: hệ số boss theo số người × 3 mức, luồng chọn, thưởng, tiêu chí kiểm · (PO) Mia · K-251227-219

## Tư duy phía sau
Nguồn: lời Harry, `partyScale` + `liveRules`, bộ chọn độ khó boss có sẵn. Chọn hợp nhất với bộ chọn Trung bình/Khó/Rất khó có sẵn để không thêm tính năng mới; Dễ = hiện tại nên không gây hồi quy. Giả định: mọi hệ số mức, cd chí tử 8/10/12 s, vòng ĐỎ ≤ 2 là tạm; ‼️ ≥ 1200 ms theo dặn của Harry/Jarvis. Độ tin cậy: cao cho cấu trúc, trung bình cho số (cần bot và chơi thử).
