Phiên bản: v1.01 · 2026-12-27
# Soát độc lập commit bec62af: nghề + chiêu mốc sau cờ `classKit` (K-251227-112)
Người soát: (Tech Lead) Ben · Commit soát: `bec62af` (Justin, K-251227-108) trên `feat/0.4.3` · Nguồn đối chiếu: `Docs/design/CLASS-SKILL-PROPOSAL.md` v1.02 (27/12), `src/content/data/classKit.json` tại bec62af.
Phạm vi: chỉ báo lỗi, không sửa code. Thay đổi `src/ui/*`, `src/app/*`, `src/domain/autoequip/*` đang dở trong working tree (Will) KHÔNG thuộc commit này, không soát.

## 0. Lệnh kiểm đã chạy (27/12 06:45)
| Lệnh | Kết quả |
|---|---|
| `npx vitest run src/sim/classKit.test.ts src/domain/character/classKit.test.ts src/services/local/classKit.test.ts src/sim/golden` | 4 tệp đạt, 1 bỏ qua (bench); 60 đạt / 3 bỏ qua / 0 đỏ |
| `node tools/check-boundaries.mjs` | `boundaries: OK` |
| `git diff --stat bec62af~1 bec62af -- classes.json skills.json progression.json src/sim/golden` | rỗng (0 tệp) |
| `grep Math.random\|Date.now` trong `src/sim/{hero,skills,world,pet}.ts` | 0 dòng |
| Test tạm tái hiện R1 (đã xoá sau khi chạy, không commit) | xem R1 |

## 1. Bảng tiêu chí
| # | Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|---|
| a | Cờ tắt: n=1 giống từng bit (không gọi RNG thêm, không cộng gì) | ✅ | `critMulFor` trả 1 trước khi đụng `rng` khi cờ tắt (world.ts:1540–1544); `applyKit` chỉ gọi khi `this.classKit` (world.ts:321); `applyGear`: `1 − min(cap, 0 + clamp(cdr))` = công thức cũ; `×1` và `Math.round(int × 1)` không đổi số nguyên (đạn/strike/slam đều đã làm tròn trước). Golden 0 khác biệt; test "cờ tắt = bit cũ" so cả `rng.state`. |
| b | Chí mạng chỉ dùng RNG của World, tất định | ✅ | Một nguồn duy nhất `World.critMulFor` → `this.rng.next()`; mọi nơi gọi `hitEnemy` đều là đòn của anh hùng (pet có `noCrit`). Test cùng seed cùng kết quả + đúng 2 lần `next()`/đòn. |
| c | Công thức sát thương / hồi chiêu đúng mục 1–2 đề xuất (trần giảm hồi chiêu 40%) | ✅ công thức · ❌ hành vi 1 chiêu (R1) | Sát thương: `atk × hệ số × (1+0,1×(bậc−1))` (applySkillProgress, tierPower 0,1) `× biên độ × chí mạng` rồi `mitigate` (world.ts:1563). Hồi chiêu: `gốc × (1−0,1×(bậc−1))` (tierCdr 0,1) `× (1 − min(0,4, nghề + đồ))` (hero.ts:150, `combat.gear.cdrCap` = 0,4). Chí mạng nội suy cấp 1→50 (`maxLevel` 50). |
| d | `src/sim` không import ui/game/net, không Math.random/Date.now | ✅ | `boundaries: OK`; sim chỉ `import type` từ `domain/character/classKit`. |
| e | `kit.setSlot` từ chối chiêu chưa mở, lưu/đọc đúng | ✅ | kitCommands.ts:367–369 (ô ngoài 1–3 → BAD_REQUEST, chưa mở → LOCKED); lưu tường minh cả 3 ô qua `kitSlotFlagDiff`, đọc bỏ cờ chiêu chưa mở / lặp. Test services/local đạt. |
| f | Không sửa classes.json / skills.json / progression.json / golden/* | ✅ | diff rỗng. |

## 2. Lỗi, xếp theo mức nặng
### R1 · Cao · Ép xuyên làm mất nổ vùng của chiêu Bơ cấp 40 (`kit_ranger_thucvat_40`)
- Chỗ: `src/sim/world.ts:947` `if (h.kitPierce) o = { ...o, pierce: 99, pierceMul: 1 };` áp cho MỌI đạn của Bơ, kể cả chiêu nổ vùng (`pierce: 0, aoeRadius: 160, aoeMul: 1.0` trong classKit.json).
- Vì sao sai: nổ vùng chỉ chạy khi đạn "tan" (`gone`, world.ts:1060–1062). Bị ép xuyên 99 thì đạn không tan ở quái đầu, bay tới hết tầm rồi nổ ở chỗ trống.
- Kịch bản tái hiện (test tạm, Bơ cấp 50, quái A trên đường bay, quái B cạnh A lệch 70 px, trong bán kính nổ 160):
  - Cờ tắt (không ép xuyên): trúng A (628), nổ tại x=403, trúng B (638).
  - Cờ bật: trúng A (587), đạn bay tiếp, tan tại x=693 (hết tầm), **B không mất máu**.
- Hệ quả: chiêu mốc 40 của dòng Thực vật mất phần diện rộng (×1,0 🗡 vùng 160 px), còn đơn mục tiêu. Bảng cân bằng mục 4 (DPS diện rộng của Bơ) không còn đúng.
- Hướng sửa tối thiểu (Justin): chỉ ép xuyên khi đạn không có nổ vùng / nảy (`o.aoeRadius === 0 && !o.bounces`); thêm 1 ca test như kịch bản trên.

### R2 · Trung bình · Tiến độ sách của chiêu GIỮ không sang chiêu mốc (mất trang đã tiêu, Ấn không gắn được)
- Chỗ: bậc sách đọc theo id chiêu mốc (`kitResolve` → `applySkillProgress`, classKit.ts:223–226; cờ `skilltier:<id chiêu mốc>`), trong khi 15 chiêu GIỮ có id mới (`kit_*`, trường `from` trỏ id cũ). `rune.equip` / `skill.learnVariant` / `skill.setForm` chỉ nhận chiêu gói cũ (`ownedPackSkill`, skillBookCommands.ts:67, 93, 134).
- Kịch bản: Sữa đã nâng `star_shield_1` lên bậc 3 (tốn trang) và gắn Ấn. Bản mới bật cờ → ô chiêu là `kit_guardian_kim_10` bậc 1: hồi chiêu dài hơn, sức yếu hơn, trang đã tiêu không trả lại. Nâng chiêu mốc lên bậc 3 xong thì `rune.equip` báo "Kỹ năng này chưa mở", Ấn đã chế không dùng được. Chú thích classKit.ts:222 ghi "(±10%/bậc, Ấn)" không khớp code.
- Không tự quyết: dữ liệu cũ của người chơi (DV7). Cần PO (Mia) chọn: đọc bậc/Ấn của chiêu `from` khi chiêu mốc chưa có bậc, hoặc trả trang, hoặc chấp nhận (ghi PD). Q2 của đề xuất chỉ nói bỏ sách biến thể, chưa nói bậc/Ấn.

### R3 · Trung bình · Chiến lực và tự mặc đồ trong commit vẫn tính chỉ số cũ
- Chỗ (tại bec62af): `src/ui/base.tsx:281` và `:449` `powerOfStats(stats)` không truyền cờ; `src/domain/autoequip/autoequip.ts:17` gọi `characterStats(content, c, items)` không `classKit`. Trong khi ván chơi một mình dựng World bằng chỉ số bảng mới (MazeScene.ts:384, run.ts:97).
- Kịch bản: Sữa cấp 50 thấy Chiến lực theo HP 806 / Thủ ×2, vào ván có HP 1130; tự mặc đồ so hơn kém theo chỉ số cũ (Phòng thủ ×2) nên có thể chọn đồ thủ thay đồ công.
- Ghi chú: working tree hiện có thay đổi chưa commit ở `autoequip.ts` / `base.tsx` (Will) có vẻ đang nối cờ. Soát lại khi commit đó vào; nếu đã đúng thì đóng R3.

### R4 · Thấp · Nghỉ ở điểm an toàn lưu máu/mana theo chỉ số cũ
- Chỗ: `src/domain/commands/characterCommands.ts:27` `characterStats(ctx.content, view.character, view.items)` không cờ.
- Kịch bản: Sữa cấp 50 nghỉ → bản ghi `hp = 806` (cũ) thay vì 1130. Ván mới dựng HP từ chỉ số nên không ảnh hưởng trận; chỉ lệch ở chỗ nào đọc `character.hp` ngoài ván.

### R5 · Thấp · Hộ Thần dùng chung khóa 1 giây với Ấn Hồi
- Chỗ: `src/sim/skills.ts:49–50` gọi `w.skillHeal(team, o)`; `skillHeal` bỏ qua nếu bé vừa được hồi trong 1 s (world.ts, `lastSkillHealAt`).
- Kịch bản: Sữa có Ấn Hồi đánh trúng (được hồi) rồi bật Hộ Thần trong cùng giây → chính Sữa không nhận 10%. Hiếm, chỉ một mình chơi.

### R6 · Thấp · Lao Kim (`kit_guardian_kim_20`) không gây sát thương lên boss
- Chỗ: `src/sim/skills.ts:170, 184–188` chỉ đánh `w.enemies`; các hành vi khác vừa thêm (slam, slow_zone) có nhánh boss.
- Kịch bản: đánh boss bằng Lao Kim: lao qua boss, 0 sát thương (×1,8 🗡 theo đề xuất).

### R7 · Thấp · Sự kiện trúng đòn không đánh dấu chí mạng
- Chỗ: `enemyHit` / `bossHit` (world.ts:1568, 1053, 1252) không có cờ chí mạng.
- Hệ quả: mục 6 đề xuất giao Dev FE "hiện chí mạng"; FE không phân biệt được đòn chí mạng nếu sim không phát. Cần trước khi Will làm phần đó.

Không phải lỗi, ghi để biết: `hpRegenAcc` không nằm trong bản lưu ván (resume mất < 1 máu); ván 3D (`render3d/run.ts`) không làm mới chiêu khi lên cấp, vốn có từ trước commit.

## 3. Quyết định: ván chơi chung (online party)
**Chọn (A): đợt này giữ đường cũ cho chơi chung.**
Phương án (B) nhỏ nhất (để đợt sau, sau playtest):
1. `SeatSummary` thêm trường tuỳ chọn `kit` (critRate 0–1, critMul 1–5, hpRegenPct 0–0,2, cdr 0–0,4, manaRegen, pierce, basicMul; zod kẹp biên, zero-trust); `buildSummary` dựng chỉ số + 3 ô + `kitCombat` theo cờ.
2. `StartInfo` thêm `ck?: boolean`; host đặt `ck = true` chỉ khi MỌI chỗ gửi `kit` (máy bản cũ không gửi → cả phòng đi đường cũ).
3. Host và khách dựng World với `classKit: ck`; nhánh nhận quyền host (`takeOver`, party/context.ts:148) cũng phải mang `ck`.
- Relay: KHÔNG đổi. Relay chỉ đọc `d.k === 'hello'` để lấy thẻ phòng (tools/relay/core.mjs:452), còn lại chuyển nguyên `d`; trường mới là tuỳ chọn, zod mặc định bỏ khoá lạ nên máy cũ không vỡ; cỡ tin tăng vài chục byte, xa trần `maxPayload` 16 KB. Không phải deploy Fly; chỉ deploy Vercel. Không cần tăng `PROTOCOL_VERSION`.
- Chi phí (B): ~4 tệp (`net/protocol.ts`, `party/summary.ts`, `party/context.ts`, `MazeScene.makeWorld`), khoảng nửa ngày Dev + chạy lại e2e `lan_party` / chơi qua Internet (3 trình duyệt, nhạy tải).
- Vì sao chọn (A) đợt này: (1) đề xuất mục 4 ghi cân bằng tổ đội chưa đo, rủi ro (3) Sữa hồi 1%/s quá trâu khi chơi chung; (2) máy khách có thể chạy bản cũ nhiều ngày dưới SW cũ (bài học UPD-01) nên cần luật `ck` "mọi chỗ có kit" và test máy trộn bản; (3) đường nhận quyền host dễ quên cờ. Bật chơi chung khi đã playtest một mình.
- Hệ quả của (A) cần biết: trong ván chơi chung, chỉ số và chiêu là bộ cũ, khác với Balo → Sách (3 ô chiêu mốc). Cách hiển thị trong ván chung do PO / Dev FE quyết, tài liệu này không đề xuất thêm.

## 4. Đánh giá các đơn giản hoá ghi trong `note` của classKit.json
| Chiêu | Đơn giản hoá | Đánh giá |
|---|---|---|
| Giáp Đá (`kit_guardian_tho_10`) | +30% 🛡 8 s → khiên 360° 3 s | Chấp nhận. Đề xuất đã ghi hành vi `shield`; vẫn là chiêu thủ. Mạnh hơn lúc bật (chặn hết) nhưng ngắn hơn; số tạm, chỉnh khi playtest. |
| Núi Chắn (`kit_guardian_tho_50`) | −50% sát thương 5 s → khiên 360° 3 s + nện ×4,2 | Chấp nhận. Đề xuất ghi hành vi `shield + slam`; giữ cả phần sát thương. |
| Tường Đá (`kit_guardian_tho_30`) | dùng `ice_wall`, hình băng | Chấp nhận (chỉ khác hình, chờ hiệu ứng của Dom). |
| Tia Băng (`kit_mage_bang_10`) | chậm 2 s → choáng 0,3 s | Chấp nhận tạm. Vẫn là khống chế ngắn; choáng cứng hơn chậm nhưng ngắn hơn nhiều. |
| Lốc Xoáy (`kit_ranger_gio_30`) | hút quái → làm chậm | Chấp nhận. Đúng rủi ro (6) của đề xuất: "thiếu thì đơn giản hoá thành chậm". |
| Tên Gió (`kit_ranger_gio_10`) | bỏ đẩy lùi | Chấp nhận. Còn ×2,2 xuyên; chiêu vẫn khác Tên Xuyên Lá ở hồi chiêu / mana. |
| Bão Tuyết (`kit_mage_bang_50`) | bỏ chậm, chỉ sát thương | Chấp nhận. Phần chính (4 đợt × ×2,5) giữ. |
| **Tường Băng (`kit_mage_bang_30`)** | bỏ sát thương ×0,9 | **Lệch xa.** Tường Băng nằm trong bộ 3 mạnh nhất của Kem cấp 30 ở bảng mục 4 (tính có sát thương). Mất sát thương → chiêu thành tiện ích thuần, số cân bằng Kem cấp 30 không còn đúng. |
| **Dây Trói (`kit_ranger_thucvat_30`)** | bỏ sát thương ×1,0 | **Lệch xa.** Dây Trói nằm trong bộ 3 mạnh nhất của Bơ ở cấp 30 và 50 (mục 4). Cùng lý do trên. |
| (không có note) Bộ chiêu cấp 40 dòng Thực vật | mất nổ vùng do ép xuyên | Xem R1: lỗi code, không phải đơn giản hoá có chủ ý. |
Hai chiêu "lệch xa": PO (Mia) quyết chấp nhận (ghi PO-DECISIONS, tính lại bảng mục 4) hay giữ đúng đề xuất. Nếu giữ, mẫu đã có trong commit: `slow_zone` vừa thêm nhánh `damageMul` đánh một lần lúc đặt vùng (skills.ts:210–227, trước dòng 228), áp được cho `root_zone` / `ice_wall` mà không đổi đường cũ (vắng tham số = không đánh).

## 5. Soát UI (K-251227-115)
Người soát: (Tech Lead) Ben · Commit soát: `f93ad2a` (K-251227-110) + `d74b8a8` (K-251227-114), Will, trên `feat/0.4.3` · Nguồn: `Docs/design/CLASS-SKILL-PROPOSAL.md` v1.02 mục 3, `.claude/DECISIONS.md` CLASS-UI-B / CLASS-R2 (27/12 06:49–06:50), luật UI trong `CLAUDE.md`. Chỉ báo lỗi, không sửa code.

### 5.0 Lệnh kiểm đã chạy (27/12 07:12–07:25)
| Lệnh | Kết quả |
|---|---|
| Script Playwright tạm (cổng 5192, đã xoá): Bơ cấp 30 + 10 trang + 4 Ấn, Balo trong mê cung và ở làng, 667×375 và 932×430; Kem cấp 50 ở làng | 5/5 chạy đạt; số đo ở 5.2 |
| `node tools/check-boundaries.mjs` | `boundaries: OK` |
| `git show --stat f93ad2a d74b8a8 -- src/sim src/content` | 0 tệp (không đụng sim, dữ liệu, golden) |
| `npx tsc --noEmit -p .` | 0 lỗi |

### 5.1 Bảng tiêu chí
| # | Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|---|
| a1 | Chọn 3 ô: chạm chiêu rồi chạm ô → đổi đúng ô, ô khác giữ | ✅ | kitVault.tsx:42–46 → `kit.setSlot`; spec class_kit_ui:47–50 |
| a2 | Balo trong mê cung: không đổi ô, không gắn/tháo Ấn | ✅ | `put` thoát khi `inMaze` (kitVault.tsx:43); đo: chạm ô 1 trong mê cung → ô giữ nguyên; chip Ấn = 0, hiện "Gắn/tháo Ấn ở làng" (:92–103) |
| a3 | Nâng bậc trừ đúng trang (2 rồi 4), kể cả bậc thừa hưởng | ✅ | Lệnh đọc bậc qua `kitProgressFlags` giống UI (skillBookCommands.ts:47–49); đo 10 → 8 → 4 |
| a4 | Ấn trả đúng về túi khi đổi / tháo | ✅ | Đổi Choáng → Hồi: stun 0 → 1, heal 1 → 0; tháo: heal về 1 (runeEquip gỡ cờ cả chiêu mốc và chiêu cũ) |
| b1 | Không cuộn dọc cả trang ở 667×375, 932×430 | ✅ | `documentElement.scrollHeight − innerHeight = 0` mọi trạng thái đo |
| b2 | Trẻ thấy và chạm được mọi chiêu / nút trong kho | ❌ | R-UI1, R-UI2 (khuất, không cuộn được) |
| b3 | Nút ≥ 44 px | ✅ | 0 nút dưới 44 px trong `kit-vault` (ô 56, chiêu 46, nút bậc/Ấn 44) |
| c | Số chí mạng chỉ khi có cờ `crit`; thiếu cờ thì như cũ | ✅ | CombatFeel.ts:92–93, MazeScene.ts:1140–1141: nhánh `else` là dòng cũ nguyên văn; sim chỉ thêm `crit: true` khi `cm > 1` |
| d | Không đụng `src/sim`, dữ liệu, golden; boundaries sạch | ✅ | 5.0 |

### 5.2 Lỗi, xếp theo mức nặng

#### R-UI1 · Cao · Mở khung bậc/Ấn là kho chiêu bị cắt mất, không cuộn được, không đóng được
- Tệp: `src/ui/kitVault.tsx:71–108` (khung `kit-book` chèn TRÊN các dòng kho :115) + `src/ui/paperDoll.css:33` (`.bag-right { overflow: hidden !important }`).
- Số đo (Bơ, ở làng, chiêu Giáp Đá bậc 3, có 4 Ấn): cột `.bag-right` cao 305 px nhưng nội dung 474 px, `overflow-y: hidden`, `scrollTop` 0; lăn chuột không cuộn. Dòng Kim và Thổ hiện 0 % ở CẢ 667×375 và 932×430 (0/10 nút chiêu thấy được). Trong mê cung (khung 115 px): 667×375 khuất cả hai dòng, 932×430 khuất dòng Thổ.
- Kịch bản sai: trẻ chạm Giáp Đá → khung bậc hiện → kho chiêu biến mất; muốn chọn chiêu khác hay bỏ chọn phải chạm lại chính chiêu đó (:136) nhưng nó đã khuất → kẹt, chỉ thoát bằng đổi tab. Ảnh `Docs/qa/class-kit-ui/an-667x375.png` đúng là trạng thái này.
- Cùng gốc: có 4 Ấn thì chỉ 2 chip "Gắn Ấn" đầu hiện; "Gắn Ấn Tiết Kiệm / Rộng" và "Tháo Ấn" (:98–101, đứng cuối khung) nằm dưới mép cắt → không tháo được Ấn.

#### R-UI2 · Cao · Kem (3 dòng) ở 667×375: dòng Sét khuất ngay khi chưa chạm gì
- Tệp: `src/ui/kitVault.tsx:115–146` + `src/ui/paperDoll.css:33`.
- Số đo (Kem cấp 50, ở làng, chưa chọn chiêu): đáy cột 367 px; dòng Lửa 258–304, Băng 310–364, **Sét 370–416** → khuất hoàn toàn. 932×430 vừa (đáy 422).
- Kịch bản sai: bé chơi Kem trên điện thoại 667×375 không bao giờ thấy và chọn được chiêu dòng Sét. Spec chỉ chạy Bơ (2 dòng) nên không bắt được.

#### R-UI3 · Trung bình · Spec che lỗi khuất: chỉ đo cuộn của cả trang, và tự cuộn hộ
- Tệp: `tests/e2e/class_kit_ui.spec.ts:42`, `:64` (`scrollIntoViewIfNeeded` — Playwright cuộn được hộp `overflow: hidden` bằng mã, ngón tay trẻ thì không), `:51`, `:94` (chỉ so `documentElement.scrollHeight`, luôn 0 vì `body` đã `overflow: hidden`).
- Hệ quả: cả hai lỗi trên qua test xanh. Cần thêm phép đo "mọi `kit-skill-*` và nút trong `kit-book` nằm trong khung nhìn của `.bag-right`", chạy cho cả 3 nghề.

#### R-UI4 · Trung bình · Một Ấn cũ hiện và có hiệu lực trên HAI chiêu mốc (lỗi gốc ở 6a61c8d, lộ ra ở UI)
- Tệp: `src/domain/character/classKit.ts:79–87` (`base = variantOf ?? from`) + `src/content/data/classKit.json:155/243` (`kit_guardian_kim_10` từ `star_shield_1`, `kit_guardian_kim_30` từ `star_shield_1_v` → cùng gốc). Cặp tương tự: kim_20/tho_20, lua_10/lua_20, bang_20/bang_30, thucvat_10/gio_20, thucvat_20/thucvat_30.
- Kịch bản sai: bản lưu cũ có Ấn Choáng trên Khiên Sao (bậc 3) → bật kit, kho hiện "Ấn: Ấn Choáng" ở cả kim_10 và kim_30, sim áp cho cả hai (kitResolve) dù túi chỉ tiêu 1 Ấn. Tháo Ấn ở kim_10 trả Ấn về túi và gỡ cờ gốc → kim_30 mất Ấn theo mà trẻ không chạm vào. Không mất/nhân đôi vật phẩm, nhưng hiển thị sai. Ai quyết cách thừa hưởng cho cặp chung gốc: PO (Mia) theo CLASS-R2; tài liệu này không đề xuất thêm.

#### Ghi chú (không tính lỗi, đã biết ở mục 3)
- Chơi chung đi đường cũ (CLASS-PARTY-A) nhưng Balo vẫn hiện kho 3 ô, Chiến lực và 💥/⏱ theo bảng kit (base.tsx:238, 283–284, 633) → khác chiêu/chỉ số trong ván chung. Đã ghi ở "Hệ quả của (A)"; cách hiển thị do PO / Dev FE quyết.

## Lịch sử
- v1.01 · 2026-12-27 · Thêm mục 5 "Soát UI (K-251227-115)": soát f93ad2a + d74b8a8, 4 lỗi (2 Cao: kho chiêu bị cắt khi mở khung bậc/Ấn và dòng Sét của Kem ở 667×375; 2 Trung bình), (c)(d) đạt · (Tech Lead) Ben, K-251227-115
- v1.00 · 2026-12-27 · Tạo mới: soát bec62af theo 6 tiêu chí (a–f), 7 lỗi (1 Cao, 2 Trung bình, 4 Thấp), quyết (A) cho chơi chung, đánh giá 9 đơn giản hoá · (Tech Lead) Ben, K-251227-112
