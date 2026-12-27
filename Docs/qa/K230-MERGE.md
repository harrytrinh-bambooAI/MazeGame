# K-251227-230 · Gộp bản vá 0.7.x vào lô 0.8.x
Phiên bản: v1.00 · 2026-12-28

Nhánh: `merge/0713-into-043` (từ origin/feat/0.4.3 89fa985b). Người làm: (Tech Lead) Ben.

## Các bước
| Bước | Commit | Ghi chú |
|---|---|---|
| Gộp origin/merge/079-into-043 (822a2a87) | 7421d9f0 | --no-ff, tự gộp sạch |
| Gộp tag v0.7.13 (0.7.10–0.7.13) | 18d883ee | --no-ff, **0 xung đột** |

Soát sau gộp: CHANGELOG các mục [0.7.9]–[0.7.13] giống hệt bản v0.7.13 (diff từng mục = 0), dòng 0.8.x ở lại [Chưa phát hành]; package.json 0.7.13 (feat/0.4.3 đang 0.7.0); src/content/data/combat.json so với v0.7.13 chỉ thêm khoá 0.8.x (crossbow, beam_cannon…), giữ bossDifficulty, liveRules (potionCdMs 25000).

## Kết quả kiểm
| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit -p .` | exit 0, 0 dòng lỗi ✅ |
| `node tools/check-boundaries.mjs` | boundaries: OK ✅ |
| `npx vitest run src/sim src/domain` | 99/102 tệp đạt (3 skip); 1269 đạt, 3 expected fail, 16 skip, 0 đỏ (1113 s, máy tải 13–24) ✅ |
| Golden `src/sim/golden/golden.test.ts` | xanh, không tạo lại, git không có thay đổi golden ✅ |
| e2e `PW_PORT=5321 … --project=chromium --workers=1` boss_pct, boss_armor_regen, skill_spam_perf, potion_cd, difficulty | 24 đạt, 3 skip, 0 đỏ (9,1 phút) ✅ |

3 skip e2e: ca chơi chung trong difficulty.spec.ts:111 tự bỏ khi thiếu VITE_RELAY_URL (TBD · PIC Tester · cần relay cục bộ).

Chưa làm (ngoài phạm vi): push feat/0.4.3, merge main.

## Lịch sử
- v1.00 · 2026-12-28 · tạo mới, kết quả gộp v0.7.13 · Ben
