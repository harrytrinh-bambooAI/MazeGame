# ROOT-K469 · Gốc rễ bug K469-01 (bé cấp 1 kẹt chết lặp ở camp đầu forest_01)
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-485
Nguồn: báo cáo Helen `origin/docs/tc-093:Docs/qa/K469-RESPAWN.md` (a05ca243, 30/12); code tag v0.7.8 / v0.7.9 / v0.9.0 / v0.9.1 / v0.9.2 và `origin/release/0.9.3` tip `7fceb06d`; `Docs/balance/BALANCE-0.8-MONSTERS.md`.

## Kết luận
- **CÓ trên bản đang chạy v0.9.2** (và v0.9.0, v0.9.1, 0.9.3 tip). Không phải lỗi mới của 0.9.x.
- **Commit gây ra: `fb3562f6`** (27/12, "Quái cơ bản ×3 (cờ creepLive)", tag đầu chứa: **v0.7.9**): bật `creepLive` cho chơi một mình. Mức đang chạy do `bbf1c98b` / `65881d34` (hp ×5, atk ×3, v0.7.9) và `0e5bb66b` (atk ×2,6, v0.7.10). v0.7.8 sạch.
- Gốc rễ: `creepLiveScale` nhân phẳng **mọi cấp quái**, kể cả màn mở đầu; bé cấp 1 mới tạo (không đồ, chiêu khoá tới cấp 3) chỉ có đánh thường. Đo cân bằng 0.8 dùng "đồ tham chiếu đúng cấp", nên không thấy ca bé mới.
- Golden không liên quan: `src/sim/golden` không truyền `creepLive` (grep 0 dòng) ⇒ golden sinh ra không chạm cờ, nên golden xanh không báo được lỗi này.

## Bằng chứng chạy (probe sim, không trình duyệt)
Probe `Docs/qa/k485/zz_b485.test.ts.txt` (tạm đặt vào `src/` của worktree detached, chạy `npx vitest run`, không commit vào src): dựng World như `MazeScene.makeWorld` chơi một mình (nhân vật `newCharacter` cấp 1, không đồ, `characterStats` + cờ classKit/setTier, `creepLive`, `castRefund`, `buffDrops`, chiêu theo cấp 1), `forest_01`, Bot (như đối chứng của Hank/Helen), dừng ở 8 lần hạ hoặc 180 s giờ game. 3 nghề × seed s1/s2/r7. Số thô: `Docs/qa/k485/*.json`.

| Bản | creepLive | Sói Rêu máu / đòn | Lần hạ (9 lượt) | Tới (20,11) |
|---|---|---|---|---|
| v0.7.8 | (chưa có cờ) | 37 / 22 | 0 ×9 | 9/9 |
| v0.7.9 | bật | 185 / 66 | 8 ×9 | 0/9 |
| v0.9.0 | bật | 185 / 57 | 8 ×8, 6 ×1 | 2/9 |
| v0.9.1 | bật | 185 / 57 | 8 ×8, 6 ×1 | 2/9 |
| **v0.9.2** | bật | 185 / 57 | **8 ×9** | 2/9 |
| v0.9.2 | **tắt** (đối chứng) | 37 / 22 | **0 ×9** | 9/9 |
| 0.9.3 `7fceb06d` | bật | 185 / 57 | 8 ×9 | 2/9 |

- Quái khớp số của Helen (Sói 185/57, Tê tê 235/65, Bọ 135/52) ⇒ probe tái hiện đúng tình huống.
- Bé trong probe: Hộ vệ 150 máu / 12 công, Xạ thủ 100 / 12, Pháp sư 95 / 13 (Helen đo 156/16, 100/17, 101/16: bé của Helen có thêm đồ khởi đầu; chênh nhỏ, kết luận không đổi vì đối chứng tắt cờ cùng bé này hạ 0 lần).
- Cùng mã v0.9.2, chỉ tắt `creepLive` ⇒ 8 → 0 lần hạ: cờ này là nguyên nhân đủ.

## Chỗ trong code (v0.9.2)
- `src/game/scenes/MazeScene.ts:451` `creepLive: true` cho chơi một mình (ddcca943; cờ bật lần đầu ở fb3562f6).
- `src/sim/world.ts:348` `const creepCfg = opts.creepLive ? content.combat.creepLiveScale : null` (không xét cấp màn / cấp bé).
- `src/sim/enemy.ts:131-160` `applyParty`: `maxHp × hp(5)`, `atk × atk(2,6)`, sàn `minHits 8` / `minHitPct 0,09`, tốc ×1,4.
- `src/content/data/combat.json:166` `creepLiveScale { hp 5, atk 2.6, speed 1.4, react 1.4, … minHits 8, minHitPct 0.09 }` (0e5bb66b).
- `src/sim/world.ts:2044-2056` `respawnHero`: chơi một mình hồi sinh thì `e.reset` mọi quái (hành vi cũ, có từ trước; làm vòng chết lặp tệ hơn nhưng không phải gốc: v0.7.8 cùng luật này vẫn 0 lần hạ).
- Tài liệu lệch: `BALANCE-0.8-MONSTERS.md:21-22` ghi hp/atk 3/3, minHits 4; data đang chạy 5/2,6, minHits 8.

## Phương án sửa (nhỏ nhất trước; Mia / Jarvis chọn, Ben chưa sửa code)
| # | Cách | Tệp:dòng | Golden | Ghi chú |
|---|---|---|---|---|
| A | Hệ số creepLive chỉ áp từ một cấp quái trở lên: thêm 1 khoá số `fromLevel` vào `creepLiveScale` (schema mặc định 0 = như cũ), World chỉ lấy `creepCfg` khi `level.level >= fromLevel` | `world.ts:348`, `combat.json:166`, `schemas.ts:382` | **0 đổi** (golden không truyền creepLive) | Mia chọn số (ví dụ 4 ⇒ forest_01 cấp 2 về như v0.7.8: đo 0 lần hạ). Ảnh hưởng mọi màn cấp thấp, kể cả mê cung sinh Rừng cấp đầu |
| B | Chỉ đổi số `creepLiveScale` (hp / atk / minHits nhỏ hơn) | `combat.json:166` | **0 đổi** | Không đụng code; nhưng đổi độ khó mọi vùng, phải đo lại bảng BALANCE-0.8 (balanceMonsters.test) |
| C | Không reset máu quái khi bé hồi sinh, chỉ khi `creepLive` | `world.ts:2044-2046` | **0 đổi** nếu gate sau cờ; bỏ gate thì đổi golden Rừng (`*-weak-death`) ⇒ cấm | Chỉ giảm vòng lặp, không làm bé đánh nổi Sói 185 máu ⇒ nên đi kèm A hoặc B, không dùng một mình |
| ✗ | Hạ `forest_01` từ cấp 2 xuống 1 | `levels/forest_01.json:4` | **Đổi golden frozen** `forest-hand-guardian-bot` | Không dùng (PD-418) |

Đề xuất của Tech Lead: **A** (một khoá dữ liệu, một điều kiện, golden 0 bit, đo lại bằng chính probe này: kỳ vọng 0 lần hạ trên forest_01). Lệnh kiểm sau sửa: `npx vitest run src/sim/golden` (35/35) + probe k485 trên nhánh sửa (≤ 2 lần hạ mỗi lượt theo tiêu chí K469).

## Giả định và độ tin cậy
- Bot là đối chứng (như Hank, Helen); không đo "bé biết lùi / uống bình" trong probe (Helen đã đo: cũng đỏ). Độ tin cậy: cao cho "có trên v0.9.2" và commit gây ra (đối chứng tắt cờ 0 hạ); trung bình cho mức số cụ thể của phương án A/B (chưa đo, việc Mia).
- Không bisect sâu giữa `fb3562f6` (×3) và `bbf1c98b` (×5/×3) vì cả hai cùng nằm trong v0.7.9, chưa phát hành riêng.

## Lịch sử
- v1.00 · 2026-12-30 · (Tech Lead) Ben · bản đầu: có trên v0.9.2, gây bởi fb3562f6 (v0.7.9), 3 phương án A/B/C.
