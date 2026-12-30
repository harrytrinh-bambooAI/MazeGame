# K521-REVIEW · Soát code cây Trấn Phái vòng tròn (3 nghề cũ)
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-521 · nhánh soát `origin/feat/tran-phai-ring-2` @ 0854b0f3 (Brian, 2 commit 37ad2905 + 0854b0f3) so với `origin/release/0.9.4` · spec TRAN-PHAI-ASCENDANCY v1.07 (docs/us-093, 30/12)

## Kết luận
**Không OK để phát hành 0.9.5 nếu K-535 (E2-4R) chưa vào cùng bản.** Code đúng phân lớp, sim và golden không đổi, test xanh. Gộp vào nhánh release được, nhưng bản phát hành phải có kèm E2-4R, hoặc phải sửa B1.
Tổng hợp lỗi: 1 Blocker (chặn phát hành) · 3 Medium · 4 Low.

## Lệnh kiểm (worktree detached 0854b0f3, 30/12 21:41)
| Kiểm | Kết quả |
|---|---|
| Golden `src/sim/golden/golden.test.ts` | 35/35 đạt, `git status --porcelain` = 0 dòng (không tạo lại tệp nào) ✅ |
| Tổng 14 tệp vitest (golden + 13 tệp Trấn Phái / Lối / talentModel / ring) | 14 tệp, 248/248 đạt ✅ |
| `npx tsc --noEmit -p .` | exit 0 ✅ |
| `node tools/check-boundaries.mjs` | OK ✅ |

## Trả lời 3 rủi ro Brian tự báo

### R1. Id chiêu `tal_<nút>` trùng giữa 3 nghề
Có 5 id chiêu trùng: `tal_he1_f0` là Lao Cứu (`dash`, Hộ vệ), Băng Chắn (`ice_wall`, Pháp sư) và Bẫy Dây (`root_zone`, Xạ thủ). Tương tự cho `tal_he1_f1`, `tal_he2_f0`, `tal_he2_f1`. `tal_he1_f2` chỉ có ở Pháp sư.

Mức va chạm thật hiện nay theo từng tình huống:
- **Cờ nút:** không va chạm. `talentFlag(classId, id)` có kèm nghề.
- **Đổi nghề:** không có lệnh đổi nghề (grep `src/domain`, `src/services`). Cờ `kitslot:N:<id>` là cờ của một nhân vật, nên mỗi id chỉ được hiểu theo đúng một nghề.
- **Nhiều nhân vật trong một save:** cờ nằm riêng trong từng nhân vật, nên không va chạm.
- **Co-op qua relay:** `SeatSummary.skills` gửi nguyên `SkillWire` (id, classId, behavior, số liệu), và host dùng chính bản định nghĩa đó. Không có chỗ nào tra ngược định nghĩa theo id, nên sim không va chạm.
- **Còn hở ở phía hiển thị:** sự kiện `skillCast.skillId` (`FxView.skillCast` tra bảng CAST theo id) và ô icon HUD (`frameSource('icons_skills', skillId)`) đều tra theo id. Hôm nay bảng chưa có mục `tal_*` nào, nên chưa có lỗi. Khi thẻ ICON thêm khung `tal_he1_f0`, cả 3 nghề sẽ hiện cùng một icon hoặc cùng một clip → **L1**.

Save cũ có id chiêu cũ: **chưa chuyển** → **M2**. Cờ `kitslot:N:tal_tuong_bang_a` không còn khớp chiêu nào trong kho, nên `kitLoadoutIds` lặng lẽ bỏ qua. Ô đó quay về gợi ý mặc định, và chiêu Trấn Phái bị xếp sau các chiêu kho. Kết quả: bé cấp ≥ 30 đã có đủ 3 chiêu kho sẽ mất chiêu Trấn Phái khỏi ô mà không có thông báo, phải tự gắn lại. Cờ cũ nằm lại trong save cho tới lần tẩy điểm (`talentRespec` xoá mọi `kitslot:*:tal_*`).

### R2. Hạ Nối (m2a) mất onKill +1; cờ t1 cũ cho thêm hiệu ứng của nút đầu chuỗi
- `minorOf` (`src/sim/engines/lanes.ts:22`) chỉ nhận nút `kind === 'minor'`. `phep_kich_phep.m2a` cũ và cả nhánh `phep_kich_phep.*` được quy về `loi2.1`, mà `loi2.1` là nút **lớn** (onKill +1). Vì vậy onKill không áp vào sim.
- Lỗi không chỉ ở save cũ. **Mọi** Pháp sư chọn Lối Phép Kích Phép, kể cả mua mới, trả 2 điểm cho nút duy nhất của Lối này mà nút không có tác dụng.
- Các nút lớn Lối khác cũng đang không có tác dụng: Hộ vệ `loi1.2`, `loi2.2`; Pháp sư `loi1.2`, `loi1.3`; Xạ thủ `loi1.2`, `loi2.2`.
- Hệ quả trên save cũ: Pháp sư đã chọn Hạ Nối giảm sức mạnh so với 0.9.4.
- Cờ `t1` cũ đọc thành nút đầu chuỗi là **đúng spec** (§9 "Save 0.9.2": `n ≥ 1` ⇒ có nút đầu chuỗi). Bé được thêm `threshold −1` / `jumps +1` / `radius +0,5` / `range +0,5` mà không mất thêm điểm (cũ 1 điểm, mới 1 điểm). Đây là buff, không có hại, nên không coi là lỗi.
- **Mức: Blocker cho phát hành 0.9.5 nếu K-535 chưa xong** → **B1**. Nút VŨ KHÍ / HỖ TRỢ cũng không có tác dụng, chi tiết ở M1.

### R3. Sửa ngoài dữ liệu thuần
- **Khoá effect** (`EFFECT_PARAMS` có thêm `basicMul`, `hpRegenPct`, `baseSpeed`, `rangedDamage`, `crit.rate`, `crit.mul`): chỉ là danh sách cho phép trong schema, chưa có chỗ nào đọc. Không ảnh hưởng sim hay golden, và nằm trong phạm vi (spec L8, PD-596).
- **Màu Lửa / Gió** (`.el-lua`, `.el-gio` trong `src/ui/talentRing.css`, tệp mới) và **nhãn "Hệ Phép"** (`talents.json:928`, `label` của nhánh `he1` Pháp sư): thuộc lớp ui / dữ liệu hiển thị. Không chạm sim. DQ-R-3 ghi "tạm theo spec", nên chấp nhận được.
- **Phần chạm sim thật:** `src/sim/engines/lanes.ts`, nơi tầng Lối lấy từ `talentLaneTier` thay cho "tầng cao nhất đã mua". Golden không đổi, vì kịch bản golden không có cờ Trấn Phái. Tầng mới khớp spec L5. Không thấy tệp nào nằm ngoài phạm vi thẻ.

## Danh sách lỗi
| Mã | Mức | Lỗi | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| B1 | **Blocker (phát hành 0.9.5)** | Nút lớn của Lối không có tác dụng trên sim. Pháp sư Lối Phép Kích Phép không có nút nào có tác dụng. Save có Hạ Nối mất onKill +1 so với 0.9.4. | `lanes.ts:22` `n.kind === 'minor'`; `loi2.1` mage `kind: major`, effect `onKill` | Phát hành 0.9.5 kèm K-535 (E2-4R). Nếu K-535 trễ thì giữ 0.9.5 ở cây cũ, không gộp nhánh này. Không vá tạm `minorOf` ngoài thẻ K-535. |
| M1 | Medium | 23 nút VŨ KHÍ / HỖ TRỢ (`basicMul`, `hp`, `def`, `baseSpeed`, `hpRegenPct`, `manaRegen`, `cdr`, `rangedDamage`, `crit.*`, `radius`, `range`) không có chỗ nào đọc. Bé tiêu điểm mà không được gì. | grep `effect.param` ngoài test chỉ có `lanes.ts` và `applyAuxMinor` (nhánh phụ cũ) | Thuộc E2-4 / E2-4R (spec §9 E2-4 `characterStats`). Cùng điều kiện phát hành như B1. |
| M2 | Medium | Cờ ô chiêu cũ `kitslot:N:tal_<nút cũ>` không được chuyển: chiêu Trấn Phái lặng lẽ rời ô. | `classKit.ts` `kitLoadoutIds` lọc `ids.has(...)` | Lúc đọc, map id cũ sang id mới theo `node.legacy`: chiêu `tal_<legacy>` → `tal_<node>`, cùng mẫu đọc-không-ghi như D3. Hoặc ghi lại cờ ở lần lưu kế tiếp. Thêm 1 vitest: save có `kitslot:1:tal_tuong_bang_a` → ô 1 là `tal_he1_f0`. |
| M3 | Medium | Quy đổi lệch spec §9. `legacy` của `loi1.2` (Hộ vệ, Xạ thủ) và `loi1.2` (Pháp sư) chứa `m2b`, nên save `t1 + m2b` (n = 1) nhận cả nút thứ hai. Với Hộ vệ / Xạ thủ, đó là nút giá 3, cổng cấp 30. Spec chỉ đếm cờ `t1..t3`. | `talents.json` legacy `khien_day_len.m2b`, `dau_chong.m2b`, `set_nhay.m2b` → `loi1.2` | Bỏ `m2b` khỏi `legacy` của nút thứ hai. `m2b` quy về nút đầu chuỗi giống `m2a`. Nếu PO muốn giữ cách này thì ghi một dòng PD. Thêm vitest cho ca `t1 + m2b`. |
| L1 | Low | Id chiêu `tal_<nút>` trùng giữa nghề (5 id). Hiện chưa có lỗi. Sẽ thành lỗi khi icon / clip tra theo id (`HudScene.setSlotIcon`, `FxView.skillCast`). | Schema `skill.id = tal_<nút>` | Trước thẻ ICON: đổi luật schema thành `tal_<classId>_<nút>`, kèm map `kitslot` như M2. Làm một lần, cùng đợt với M2. |
| L2 | Low | Co-op lẫn bản 0.9.4 / 0.9.5 (không tăng `PROTOCOL_VERSION`): `EngLoadout.m` gửi id nút của bản này, máy host bản kia không tìm thấy và bỏ qua nút nhỏ. Không lỗi, không lệch sim (host tự tính). | `lanes.ts` `minorOf` theo dữ liệu host | Chấp nhận. Ghi vào ghi chú phát hành: "chơi chung nên cùng bản". |
| L3 | Low | Cờ nút phụ cũ `*.b1`, `*.b2` không quy đổi và không bị tẩy (không nằm trong `legacy`). Điểm không mất vì điểm tính theo mốc, nhưng cờ rác nằm lại trong save. | `talentRespecFlags` chỉ xoá cờ trong `legacy` | Thêm `b1`, `b2` vào `legacy` của nút HỆ CHIÊU tương ứng, chỉ để tẩy sạch. Hoặc chấp nhận. |
| L4 | Low | Save Hộ vệ / Xạ thủ 0.9.3 có cả hai nhánh phụ (`cuu_ho.a` + `nui_tran.a` cũ loại trừ nhau, nên không xảy ra hợp lệ). Với Pháp sư, `tuong_bang.a` / `mua_phep.a` cũ cũng loại trừ nhau. Ca này chỉ xảy ra khi save bị sửa tay. | `excludes` cũ | Không cần sửa. Ghi nhận để QC không viết ca này thành TC. |

## Tư duy phía sau
- **Nguồn:** diff `release/0.9.4...feat/tran-phai-ring-2`; spec v1.07 §9 (quy đổi save) và L5 / L8; mã đọc trực tiếp `lanes.ts`, `talents.ts`, `classKit.ts`, `talentCommands.ts`, `protocol.ts`, `FxView.ts`, `HudScene.ts`.
- **Lựa chọn:** xếp B1 là Blocker cho phát hành, không phải cho việc gộp vào release. Lý do: đây là lùi chức năng so với 0.9.4 (Hạ Nối), và bé tiêu điểm mà không được gì. Phần sửa đúng đã có thẻ K-535, nên không đề xuất vá tạm để tránh sửa hai lần.
- **Giả định:** không có lệnh đổi nghề (grep không thấy). Golden không có cờ Trấn Phái, nên golden không đổi không chứng minh được hành vi Lối. Hành vi Lối do `lanesRing.test.ts` và `talentsRing.test.ts` khoá.
- **Độ tin cậy:** B1, M1, M2 cao (đọc mã, có dòng cụ thể). M3 cao (đối chiếu chữ của spec). L1, L2 trung bình (phụ thuộc thẻ ICON và cách phát hành).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Soát K-251230-521 @ 0854b0f3: 1 Blocker phát hành (B1), 3 Medium, 4 Low; gate golden 35/35 + 248/248, tsc 0, boundaries OK | (Tech Lead) Ben (TL-1) |
