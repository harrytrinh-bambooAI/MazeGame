# K535-REVIEW · Soát lại phần sửa K521-REVIEW (cây Trấn Phái vòng tròn, E2-4R)
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-535 · nhánh soát `origin/feat/tran-phai-ring-2` @ 97d77244 (Brian, 1 commit), diff `0854b0f3..97d77244` · đối chiếu `Docs/balance/K521-REVIEW.md` v1.00

## Kết luận
**OK để phát hành 0.9.5.** B1, M1, M2, M3, L1 của K521 đã đóng. Còn 1 Medium (không chặn phát hành) và 2 Low.
Tổng hợp: 0 Blocker · 1 Medium · 2 Low.

## Lệnh kiểm (worktree detached 97d77244, 30/12 22:30, tải máy ~30)
| Kiểm | Kết quả |
|---|---|
| Golden `src/sim/golden/golden.test.ts` | 35/35 đạt; `git status --porcelain` = 0 dòng (không tạo lại tệp nào) ✅ |
| 22 tệp vitest: golden, `lanes`, `lanesMinor`, `lanesRing`, `bitparity`, `talentsE24`, `talentsRing`, `talentsAux`, `talentKit`, `talents` (domain + content), `talentQuests093`, `talentsAscendancy`, net `eng`/`net`/`party6`, party `eng`/`engNet`/`engTrust`/`coop`/`weaponSplit`/`party6Net` | 22 tệp, 312/312 đạt ✅ |
| `npx tsc --noEmit -p .` | exit 0 ✅ |
| `node tools/check-boundaries.mjs` | OK ✅ |
| Tất định: `git diff 0854b0f3..97d77244` tìm `Math.random` / `Date.now` / `performance.now` ở dòng thêm | 0 dòng ✅ |

## Đối chiếu từng mục K521
| Mã K521 | Trạng thái | Bằng chứng |
|---|---|---|
| B1 nút lớn Lối trơ | ✅ Đóng | `lanes.ts` `laneNodesOf` lọc theo `n.effect && n.tier <= t`, không còn `kind === 'minor'`; `engineLoadoutOf` áp cả chuỗi theo thứ tự nhánh (`applyAll`). Pháp sư `phep_kich_phep` → `loi2.1` (major, onKill) có hiệu lực; G5 của `lanesMinor.test.ts` chạy mọi nút có effect (nhỏ lẫn lớn) qua đường host. |
| M1 23 nút VŨ KHÍ / HỖ TRỢ | ✅ Đóng (xem M-A) | `talentEffectsOf` (talents.ts): đếm theo dữ liệu đủ 23 nút (Hộ vệ 8, Pháp sư 9, Xạ thủ 6). VŨ KHÍ chỉ khi `b.weapon === weapon` (8 loại `weaponType` trong itemTemplates khớp 8 giá trị `weapon` của cây). Nối: `hp`/`def`/`baseSpeed` → `characterStats` (pct); `rangedDamage`/`cdr`/`manaRegen` → `characterGear.extras`; `crit.*`/`hpRegenPct`/`basicMul` → `kitCombat`; `radius`/`range` → `weaponFx` trong `kitLoadout` (cũng là đường `kitSkillsFor` của sim). Mọi nơi gọi `kitCombat` (MazeScene ×2, render3d, party summary) đã truyền `talentEffectsOf`. |
| M2 kitslot cũ | ✅ Đóng | `legacySkillIds` map `tal_<legacy>` → id mới, chỉ đọc trong `kitLoadoutIds`, không ghi cờ. Đủ 6 id chiêu của `release/0.9.4` (`tal_cuu_ho_a`, `tal_nui_tran_a`, `tal_tuong_bang_a`, `tal_mua_phep_a`, `tal_bay_day_a`, `tal_phat_xuyen_a`) đều có trong `legacy` của nút HỆ CHIÊU tương ứng. Có test ở `talentsE24`. |
| M3 m2b | ✅ Đóng | `m2b` chỉ còn trong `legacy` của nút đầu chuỗi (`loi1.1` / `loi2.1` cả 3 nghề); `loi1.2` không còn `m2b`. |
| L1 id chiêu trùng nghề | ✅ Đóng | Schema `skill.id = tal_<classId>_<nút>` (`talentSchemas.ts:197`); dữ liệu 11 chiêu `tal_guardian_*` / `tal_mage_*` / `tal_ranger_*`, không trùng. |
| L2 co-op lẫn bản | Giữ như K521 (chấp nhận) | Xem phần co-op dưới. |

## Co-op: `eng.m` thành danh sách id nối dấu phẩy
- **Máy mới nhận `m` từ máy 0.9.4** (một id cũ dạng `set_nhay.m2a`): `split(',')` ra 1 id, không khớp nút nào → bỏ, không lỗi. Đúng như L2.
- **Máy 0.9.4 nhận `m` từ máy mới** (`loi1.1,loi1.2,loi1.3`): `minorOf` cũ tìm nguyên chuỗi làm id → không thấy → bỏ `m`, Lối chạy tham số gốc. Không lỗi, không lệch sim (host tự tính).
- **Độ dài:** chuỗi dài nhất theo dữ liệu là 20 ký tự (Pháp sư `loi1.1,loi1.2,loi1.3`), dưới trần zod `max(60)`; host cắt `slice(0, 8)` id.
- **`KitWire`:** giá trị lớn nhất sau Trấn Phái: chí mạng Xạ thủ 0,30 + 0,045 = 0,345 (≤ 1), nhân chí mạng 3,0 + 0,4 = 3,4 (≤ 10), đòn thường 1,15 + 0,09 (≤ 10), hồi máu 0,015 (≤ 1). Không vượt schema nên `SeatSummary` không bị từ chối.
- **Kết luận: không cần cờ trong hello**, không cần tăng `PROTOCOL_VERSION`. Hệ quả chơi lẫn bản chỉ là mất hiệu lực nút Lối, như L2 đã chấp nhận.

## Danh sách lỗi còn lại
| Mã | Mức | Lỗi | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| M-A | Medium | Đổi vũ khí giữa ván không làm mới phần `kitCombat` của nút VŨ KHÍ. Hộ vệ (Kiếm/Búa: `basicMul`) và Xạ thủ (Cung: `crit.rate`, Súng: `crit.mul`) giữ hiệu lực của vũ khí lúc vào màn, tới lần lên cấp hoặc màn sau mới đúng. Phần gear (`rangedDamage`, `cdr`, `manaRegen`) và chiêu (`radius`, `range`) thì đã làm mới đúng. | `MazeScene.refreshStats` (sự kiện `characterChanged`) → `applyWeapon` chỉ gọi `applyGear(characterGear(...))` và dựng lại `h.skills`; `heroKit` chỉ tính ở `makeWorld` (dòng 454) và `onLevelUp` (dòng 1802). | Trong `applyWeapon`, khi `classKitOn()` thì gọi lại `h.applyKit(kitCombat(..., talentEffectsOf(... kitWeaponOf ...)))` như dòng 1802. Thêm 1 vitest: Xạ thủ có `vk1.1`, đổi Cung → Súng → `critRate` về mức không có nút. Sửa được trong 0.9.5 nếu kịp, không chặn phát hành (giá trị nhỏ, tự đúng lại khi lên cấp / sang màn). |
| L-B | Low | Host nhận `m` không kiểm thứ tự chuỗi: khách gửi `loi1.3` mà không có `loi1.2` vẫn được cộng (chỉ kiểm thuộc Lối, có effect, tầng ≤ t). | `laneOfLoadout` → `laneNodesOf(... eng.m.split(','))` | Chấp nhận: cùng mức tin như `m` một id của 0.9.3 và `kit`/`gear` khách tự gửi; giá trị vẫn bị kẹp bởi `cap` từng nút. |
| L-C | Low | `MazeScene.ts:454` dùng `app.service.view(this.data_.charId)!` (non-null) trong biểu thức `heroKit`; dòng 447 đã dùng cùng mẫu nên không thêm rủi ro mới, nhưng dòng 1802 dùng `?.items ?? new Map()`. | diff MazeScene | Không cần sửa ngay; thống nhất một mẫu khi sửa M-A. |

## Tư duy phía sau
- **Nguồn:** `git diff 0854b0f3..97d77244` (17 tệp); `release/0.9.4:talents.json` cho id chiêu cũ; K521-REVIEW v1.00; mã đọc trực tiếp `lanes.ts`, `talents.ts`, `classKit.ts`, `equipment.ts`, `MazeScene.ts`, `protocol.ts`, `hero.ts`.
- **Lựa chọn:** M-A xếp Medium chứ không Blocker vì sai lệch nhỏ, tạm thời và chỉ khi đổi vũ khí giữa ván; mọi đường vào màn, lên cấp, co-op (summary) đều đúng.
- **Giả định:** đổi vũ khí giữa ván có thể làm qua túi đồ (sự kiện `characterChanged`); chưa chạy E2E để xác nhận trong game, chỉ đọc mã.
- **Độ tin cậy:** B1/M1/M2/M3/L1 đóng: cao (mã + test + số liệu dữ liệu). Co-op: cao (đọc schema, độ dài thật). M-A: cao về mã, trung bình về tần suất trong game.
- **Mindset:** DV3 zero-trust (host tự tính `m`), DV8 fail-loud (schema id chiêu), DV7 dữ liệu cũ (kitslot chỉ đọc).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Soát K-251230-535 @ 97d77244: B1/M1/M2/M3/L1 của K521 đóng; OK phát hành 0.9.5; còn M-A (kit không làm mới khi đổi vũ khí giữa ván), L-B, L-C; gate 312/312, golden 35/35, tsc 0, boundaries OK | (Tech Lead) Ben (TL-1) |
