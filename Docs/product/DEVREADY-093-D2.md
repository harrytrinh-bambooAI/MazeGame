Phiên bản: v1.05 · 2026-12-30

# DEVREADY-093-D2 · Đợt 2 của 0.9.3 "Gameplay + Trấn Phái": 10 thẻ E2 thành Dev-Ready (AC · ma trận data × UI · testid đề xuất · ca biên)

Thẻ K-251230-442 (v1.00), K-251230-470 (v1.01), **K-251230-478 (v1.02)**, K-251230-482 (v1.03), **K-251230-493 (v1.04)** · (BA) Celine (BA-1). Chỉ tài liệu: không đổi `src/`, test, golden, SPEC (Dom làm song song K-443), TC (K-444), quyết định PO. Không thêm tính năng ngoài PLAN-093 / EST-093 / US.
Nguồn (đọc 30/12/2026, nhánh `origin/docs/us-093`, mã `origin/release/0.9.3` @ `2f4cd42d`): `Docs/product/EST-093.md` v1.01 (§2 đợt 2, §3 tệp nóng, §4 rủi ro, §6 cắt, §8 E2 Ascendancy) · `Docs/product/PLAN-093.md` v1.01 · `Docs/product/US-093-HARRY-1229.md` v1.01 (4a mục 3, 5 mục 5, 7 mục 7, 8 mục 8) · `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.03 (mục 3, 7, 10: AC-TP-4…10) · `Docs/product/US-092.md` (US-092-1, 7, 8, 9, 10, 18; dời 0.9.3 theo PD-536) · `Docs/product/PO-DECISIONS.md` v1.50 (PD-527/528/529, 551…553, 559, 568…570, 576) · `.claude/DECISIONS.md` (K410…K443) · `Docs/product/DEVREADY-093-D1.md` v1.02 (khổ đo, golden, mã đợt 1). Mã đọc bằng `git show origin/release/0.9.3:<tệp>` (grep có mục tiêu).
**v1.01 (K-251230-470):** cập nhật theo cây Trấn Phái mới `TRAN-PHAI-ASCENDANCY` v1.07 (6 cây = 6 nghề, PD-590..609; 0.9.3 có 3 cây Hộ vệ / Pháp sư / Xạ thủ = 46 nút), `TRAN-PHAI-RING` v1.00 (testid vòng của Dom; Dom đang vẽ v1.01) và `REVIEW-TP-POE` v1.01 §7 (B1–B4 của Ben). Mọi AC thuộc cây ghi **[chờ Harry duyệt H-49]** ở cột Nguồn; bảng đổi AC (cũ → mới) ở mục Lịch sử. Không đổi phạm vi, không thêm AC.

**testid trong tài liệu này là ĐỀ XUẤT của BA; Dom chốt ở SPEC-093-D2 (K-443)**, chỗ nào khác thì Dom thắng và BA sửa AC ở bản kế tiếp (v1.01 đã khớp TRAN-PHAI-RING v1.00). Tên khoá dữ liệu / sự kiện là Dev-confirm hint (M12), không phải kết quả người chơi thấy.

## 0. Đọc nhanh

| Thẻ | Việc (EST §2) | Dev | Tệp chạm (EST) | AC mới (D2) | AC gốc kế thừa | Trạng thái | Chờ gì |
|---|---|---|---|---|---|---|---|
| E2-3 | Ascendancy D: vòng Trấn Phái theo cây của nghề (3 cây 0.9.3), nút lớn / nhỏ, 🚫 | FE | `src/ui/talentTab.tsx` + `.css`, `src/ui/talentModel.ts` | 22 | AC-TP-2, 4, 5, 6, 10, 17, 19 (phần giao diện) | **Sẵn sàng phần chọn / mua / từ chối**; vẽ cây từ dữ liệu 46 nút chờ E2-1R (dữ liệu) + TRAN-PHAI-RING v1.01 (Dom) **[chờ Harry duyệt H-49]** | D2, D8 (D1, B3 đã trả lời) |
| E2-5 | US-093-4a: 4 boss tinh anh, +2 / +3 / +3 / +4 điểm theo mốc, cảnh báo chết | BE + FE | `talentQuests.json`, lệnh thưởng, `src/app/App.ts`, `talentQuest.css` | 15 | AC-093-4a-1…10 | **Sẵn sàng** (tên 4 boss đã đặt PD-570; gỡ O3); lịch điểm 2 / 3 / 3 / 4 = 12 **[chờ Harry duyệt H-49]** | Q4, Q5, Q7, D6 (B1 đã trả lời) |
| E2-6 | US-093-5: thấy + biết mạnh thêm | FE | `talentTab.tsx`, `power.ts` | 12 | AC-093-5-1…5 | Chờ E2-3 xong (cùng tệp, cùng agent) | D3, D4, Q8 |
| E2-7 | US-093-7 phần còn lại: HUD buff | FE | `CombatFeel.ts`, `HudScene.ts` | 9 | AC-093-7-1, 2, 4…8 (hồi quy + HUD) | **Phần lớn đã ra** (K-393/K-397); còn khớp tài liệu + đo 3 khổ | Q2, Q3; sau E1-3 (đã xong `a9d46a70`) |
| E2-8 | US-093-8 phần hiện: `reward-row` | FE | `src/ui/questBoard.tsx` | 10 | AC-093-8-5…7 | Sẵn sàng (E1-4 + E1-5 đã xong) | D5 |
| E2-9 | US-092-7: khung nhiệm vụ đội `together` / `role` | BE (Ben soát) | `src/sim/quests.ts`, `world.ts`, net | 15 | AC-092-1-2, -4, -5, -6; 092-7-1…9; FC-092-7-10 | Sẵn sàng; **không chạy cùng E2-2b** (cổng golden chung) | B2, B4 |
| E2-10 | US-092-8: Rừng "Hai Đèn Một Cổng" | BE | dữ liệu quest đội + e2e 2 ghế | 10 | AC-092-8-1…7 | Chờ E2-9 | Q6 |
| E2-11 | US-092-9: Mỏ "Xe Mỏ Hộ Tống" | — | — | 2 | AC-092-9-1…7 (**không làm ở 0.9.3**) | **CẮT sang 0.9.4 (PD-568)**; chỉ giữ 2 AC chặn rò | — |
| E2-12 | US-092-18 Thử Đội co-op + DR-17 | — | — | 3 | AC-092-18-1…7 (**không làm ở 0.9.3**) | **CẮT sang 0.9.4 (PD-568)**; xung đột mốc 30 với 4a: mục 9 | Q1 |
| E2-13 | US-092-10: huy hiệu vai kết trận | FE | UI bảng kết trận | 9 | AC-092-10-1…5; FC-092-10-6 | Chờ E2-10 | Q6, D7 |
| | **Cộng** | | | **107** | | | |

**Người quyết các câu mở:** PO = Mia (PO-1) · Designer = Dom (DES-1) · Tech = Ben (TL-1). Mọi mặc định ghi "TẠM, PO ký Default-in-force"; không câu nào chặn thẻ khác (danh sách đủ ở mục 11).

### 0.1 Khổ đo và luật chung
Dùng nguyên **DEVREADY-093-D1 mục 0.1** (ba khổ **667×375**, **932×430**, **812×375 sa21** = `sa {t 0, r 47, b 21, l 47}`; không cuộn dọc cả màn; nút / vùng chạm **≥ 44 CSS px** cao và rộng; icon trước, chữ ngắn; `--sa-*`; giảm chuyển động = cài đặt `settings.reduceMotion` của app). "Không cuộn" đo bằng `scrollHeight ≤ clientHeight` (và `scrollWidth ≤ clientWidth` khi AC nói rõ) của phần tử gốc màn đó. Màn HUD là canvas Phaser (D1 R2): AC HUD đo qua vùng / hotspot DOM có sẵn, không đo pixel canvas.

### 0.2 Điều kiện golden chung
Dùng **DEVREADY-093-D1 mục 0.2**. Riêng đợt 2: E2-3, 5, 6, 7, 8, 10 (dữ liệu), 13 **không chạm `src/sim`**; **E2-9 là thẻ sim-cờ** (EST: "Golden / sim = sim-cờ", rủi ro cao nhất R1): cờ tắt phải trùng bit, `npx vitest run src/sim/golden` đạt 35/35, **không tạo lại** `src/sim/golden/*` (CLAUDE.md, PD-418), Ben soát diff.

### 0.3 Phần đã xong, đang làm, không làm lại (để Dev không trùng)

| Hạng mục | Trạng thái | Nguồn (commit / thẻ) | Hệ quả cho D2 |
|---|---|---|---|
| Dữ liệu cây chung cũ của E1-6 (mọi nghề cùng khung 4 hướng) | **Xong, sẽ bị thay**: v1.07 = **46 nút** (Hộ vệ 16 · Pháp sư 16 · Xạ thủ 14) do thẻ **E2-1R** (Dev BE, `talents.json` + `talentSchemas.ts`: thêm `dir` L/F/V/H và `weapon` ở nhánh) **[chờ Harry duyệt H-49]** | `fa718cd2` (K-415, Will, E1-6); REVIEW-TP-POE v1.01 §8 thẻ 1 | E2-3 chỉ **đọc** dữ liệu (không sửa `talents.json`); UI vẽ cây **từ dữ liệu**, không vẽ cứng |
| Domain: chặn mua nút loại trừ / nút nhỏ (S1), trạng thái `lock` trong `nodeState`, lý do `LOCKED` "Đã chọn nút kia.", `earned` cũ = 2 × số cờ TL-<nghề>-<mốc> (v1.07: E2-1R đổi thành lịch 2 / 3 / 3 / 4, trần 12 **[chờ Harry duyệt H-49]**) + `left = max(earned, spent) − spent` sau cờ `earnLive` (mặc định tắt) | **Xong** | `c8d0de8e`, `6e455165` (K-425, Justin, E2-1) | E2-3 / E2-5 **gọi** hàm domain, không tự tính luật; còn nợ `talentModel.ts` tính `left` từ `budget` (K-429 ghi) |
| `applyMinor` / `minorOf` trong `lanes.ts`, `EngLoadout.m` tuỳ chọn, 12 nút nhỏ Lối mua được; G1–G6 | **Xong** | `676b1a7a` (K-429, E2-2a) | Không thuộc D2 |
| `gaugeModel` lấy số từ `engineLoadoutOf`; Hạ Nối `onKill`; luật nạp nút nhỏ cùng Lối | **Xong** | `f034818d`, `f4bad4ab`, `2f4cd42d` (K-436) | Không thuộc D2 |
| **Chiêu phụ** (nút lớn phụ → `SkillDef`, `talentSkillsOf`, nối nút nhỏ phụ) | **Đang làm** | K-441 (Justin; EST §8.2 Q-E2-2) | E2-3 hiển thị nút lớn / nhỏ phụ trên **dữ liệu E1-6**; INT chiêu phụ thật sau K-441. E2-6 `talent-stat-diff` của nút phụ chờ K-441 |
| Bảng nhiệm vụ 3 cột, thẻ 📍🧑⭐🪙🎁, `quest-door-*`, `trial-card`, `trial-go` | **Xong** | `6e156f47`, `71bce4b6` (E1-4) | E2-8 gắn `reward-row` vào các cửa này; E2-5 sửa luồng `trial-go` |
| Số rơi mới `lootLive`; EXP boss × 1,5 (`live.bossExpMultiplier`); mảnh boss +1 (`live.bossShardBonus`) | **Xong** | `dad0b0bd`, `dea66d56` (E1-5, K-414, K-421) | E2-8 **đọc** cùng dữ liệu, không viết tay |
| HUD buff: `buff-hud` / `buff-icon` (role `img`, `aria-label`), tối đa 3, vòng đếm ngược; vật rơi 15 % khi hạ quái (`BUFF_DROP_CHANCE`, `buffDrops`); 8 loại; ván boss bỏ Vô địch + Hồi chiêu ngay | **Xong** | K-393, K-397 (0.9.2) | E2-7 chỉ **đo + khớp tài liệu**, không làm lại; xem mục 4 |
| Hộp cảnh báo Thử Luyện, boss tinh anh ở mốc 20 / 30, thưởng +2 / +3 / +3 / +4 điểm | **Chưa có** (`TL-*-20` = rotate + defeat; `TL-*-30` = "Giữ cổng một mình"; `exp`, `gold` = 0) | `talentQuests.json` @ `2f4cd42d` | Toàn bộ E2-5 là việc mới |
| `coopQuests`, bước `together` / `role`, cờ `coop` trong `hello.f`, nhiệm vụ đội, huy hiệu | **Chưa có** trong `src/` | `git grep coop` rỗng ở `src/net`, `src/party`, `tools/relay` | E2-9, 10, 13 là việc mới |
| Chiêu thứ tự: E2-2b (`applyMinor` đã làm ở E2-2a) | EST §8.3 cũ gọi E2-2b; K-440 xác nhận phần này đã xong | K-440 | Không có thẻ E2-2b. **B4 (Ben, REVIEW-TP-POE v1.01 §7):** K-441 (`6008b968`, `f90d1643`) đã vào `release/0.9.3`, chỉ chạm `src/sim/engines/lanesMinor.test.ts` (test), không chạm mã sim / golden ⇒ không chặn E2-9; thẻ làm lại E2-2R sửa `src/sim/engines/lanes.ts` + ảnh chụp `lanesMinor` ⇒ **E2-9 → E2-2R nối đuôi**, không chạy cùng lúc |

### 0.4 Thứ tự và cặp không chạy cùng lúc (EST §3, giữ nguyên)
E2-3 → E2-6 (cùng `talentTab.tsx`, **cùng một agent nối tiếp**) · E2-9 → E2-10 → E2-13 · E2-5 trước khi mở E2-12 (đã cắt, nên chỉ còn E2-5 giữ `talentQuests.json`) · `HudScene.ts`: E2-7 sau E1-3 (đã xong), trước E3-2 · `questBoard.tsx`: E2-8 sau E1-4 + E1-5 (đã xong) · E2-9 không chạy cùng thẻ nào chạm `src/sim` (cổng golden chung); **E2-9 → E2-2R tuần tự** (B4).

---

## 1. E2-3 · Ascendancy D: vòng Trấn Phái theo cây của nghề (không còn 4 tab hướng), nút lớn / nhỏ, lý do từ chối

**[chờ Harry duyệt H-49]**: mục này viết lại theo TRAN-PHAI v1.07 + TRAN-PHAI-RING v1.00. Phần chọn / mua / từ chối / tẩy dùng được ngay; hình cây và số nút phụ thuộc E2-1R và RING v1.01 của Dom.

**Phạm vi:** `talentTab.tsx` + `talentModel.ts` (EST E2-3; REVIEW-TP-POE v1.01 §8 thẻ 6 "E2-3R giao diện" ước **3,0** agent-ngày, vẽ cây **từ dữ liệu**, chờ RING v1.01). **Ngoài phạm vi:** sửa `talents.json`, domain, `src/sim`; hiệu ứng "mở nút" và dải ▲ Chiến lực (E2-6); sơ đồ kéo / phóng (TRAN-PHAI mục 7 loại bỏ).
Hiện trạng 0.9.3 (đọc `talentTab.tsx` 258 dòng, `talentModel.ts` 97 dòng): hàng chip Lối `talent-lane-<laneId>`, cây 5 nút lớn `talent-node-t0…t4`, `talent-detail`, nút `talent-buy`, `talent-reset`, `talent-swap`, thông báo `talent-reject`, dải điểm `talent-points`; `talentModel` chỉ lọc `kind === 'major'` của nhánh có `laneId`, `left = budget − spent`.

### 1.1 Ma trận data × UI

| Dữ liệu (nguồn) | Phần tử UI | Trạng thái (domain `nodeState`) | Ghi chú |
|---|---|---|---|
| `tree.branches` (6–9 nhánh tuỳ nghề; loại `dir` L / F / V / H; nhánh V có `weapon`) | **một** `talent-ring` (vòng / cây của nghề, bố cục theo RING v1.01) | nút trên vòng; nhánh VŨ KHÍ chỉ sáng khi cầm đúng loại vũ khí (PD-593, tác dụng ở E2-4R, UI chỉ hiện dòng "khi cầm <vũ khí>" theo DQ-R-4) | thứ tự và vị trí theo dữ liệu + bảng toạ độ của Dom |
| nút `kind: major` | nút tròn lớn `talent-node-<nodeId>` | `owned` · `can` · `prev` · `level` · `quest` · `points` · `excl` (domain; B3) | hitbox ≥ 56 px |
| nút `kind: minor` | nút nhỏ `talent-node-<nodeId>` | như trên; **excl** khi một nút còn lại của cặp / bộ rẽ (2 hoặc 3 nút, từ Tâm hoặc cuối chuỗi) đã mua | hitbox ≥ 44 px |
| `talentEarned`, `spent` | dải `talent-points` | earnLive tắt: tổng 8 (0.9.2); bật: `max(earned, spent)`, lịch 2 / 3 / 3 / 4, trần 12 **[chờ Harry duyệt H-49]** | pip + `◆ free` như 0.9.2; Dom: dải ◆ n / 12 |
| `talentBuyCheck` reason | `talent-reject` + icon | `quest` 📜 · `level` 🔒 · `points` ◆ · `prev` ⛓ · `lock` 🚫 · ngoài Làng 🏘 | 6 icon theo TRAN-PHAI mục 7; điểm = ◆ (PD-598); RING §7 gộp 🔒 + 👑 và ⬅: chọn bên AC, DQ D10 |

Trạng thái `lock` của domain (có nút loại trừ đã mua) **khác** `TierState 'lock'` của `talentModel.ts` hiện tại (nghĩa "chưa đủ cấp", map từ `level`). Câu B3.

### 1.2 testid đề xuất (Dom chốt)

| testid | Phần tử | Thuộc tính |
|---|---|---|
| `talent-ring` | khung vòng / cây của nghề (thay `talent-tab` ×4 và `talent-tree`) | — |
| `talent-detail`, `talent-node-name`, `talent-fx`, `talent-owned` | bảng chi tiết nút (tên ≤ 2 từ + giá + ≤ 3 dòng tác dụng), hiệu ứng, dấu đã mua (tên do Dom đặt ở TRAN-PHAI-RING §9; Dom đang vẽ v1.01, **giữ tên đã có ở v1.00**) | — |
| `talent-node-<nodeId>` | nút (id theo TRAN-PHAI mục 7, ví dụ `talent-node-loi1.1`) | `data-kind` = `major` / `minor`, `data-state` = `owned` / `can` / `prev` / `level` / `quest` / `points` / `excl` (B3), `aria-pressed` (đang chọn) |
| `talent-points`, `talent-buy`, `talent-reset`, `talent-reject` (`data-reason` = `quest` / `level` / `points` / `prev` / `lock` / `village`), `talent-unlock-fx`, `talent-power-delta` | giữ từ 0.9.2 / D2 (RING §9 "giữ") | — |

### 1.3 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-3-1 | mỗi nghề (3: Hộ vệ, Pháp sư, Xạ thủ), `TALENT_LIVE` bật | mở tab Trấn Phái | đúng **1** `[data-testid=talent-ring]`; số `talent-node-<id>` = số nút của **cây nghề đó** trong dữ liệu (**16 / 16 / 14**; Tâm không bấm, không tính); `talent-tab[data-branch]` = **0** (không còn tab hướng); mọi nút có `aria-label`; **không** có cây Sát Thủ / Người Gọi Thú / Dược Sĩ trong dữ liệu nạp (0.9.3: `ClassId` chỉ có 3 nghề; cờ `cls2` chưa có) | TRAN-PHAI AC-TP-2, AC-TP-10, AC-TP-19 (0.9.3 chỉ còn nghĩa "3 cây nghề mới không có trong dữ liệu"); RING §9; REVIEW-TP-POE §8. **[chờ Harry duyệt H-49]** |
| AC-E2-3-2 | 3 nghề × 3 khổ (D1 0.1) = 9 ca | đo `getBoundingClientRect()` của `talent-ring` và mọi `talent-node-<id>` | `talent-ring` nằm trọn trong viewport và vùng an toàn (`sa21`: x ∈ [47, W−47], y ∈ [0, H−21]); **0** nút ra ngoài khung vòng; hộp bao nút không giao dải điểm `talent-points` | AC-TP-10; RING §10 (đo máy). **[chờ Harry duyệt H-49]** |
| AC-E2-3-3 | mở tab lần đầu | đọc nút `aria-pressed=true` và `talent-detail` | `talent-detail` chọn sẵn nút `can` đầu tiên theo thứ tự hướng của dữ liệu, nếu không có thì nút `owned` đầu tiên; chạm nút khác chỉ đổi nút đang chọn, **không** đổi Lối đang chọn (đổi Lối vẫn chỉ bằng `talent-swap` ở Làng, như AC-092-5) | RING bảng chi tiết (hàng "chưa chạm nút nào"); US-092-5. **[chờ Harry duyệt H-49]** |
| AC-E2-3-4 | 3 nghề × 3 khổ = 9 ca | đo `talent-ring` | `scrollHeight ≤ clientHeight` và `scrollWidth ≤ clientWidth` (cấm kéo, phóng, cuộn); mọi nút của cây (16 / 16 / 14) hiện đủ trong một màn; hitbox hai nút bất kỳ **không giao nhau**; không nút nào bị che bởi bảng chi tiết hay dải điểm | AC-TP-10, AC-093-4b-7 ("không cuộn dọc"); RING §9, §10. **[chờ Harry duyệt H-49]** (bố cục theo RING v1.01) |
| AC-E2-3-5 | cây bất kỳ | đo hitbox từng nút | nút `major` ≥ **56 × 56**, nút `minor` ≥ **44 × 44** CSS px (hitbox, không phải hình vẽ); khoảng cách tâm giữa hai nút liền kề ≥ 44 | AC-TP-10 |
| AC-E2-3-6 | chưa chạm nút nào | đọc `innerText` của `talent-ring` | **không** chứa tên nút (≤ 2 từ; tên chỉ hiện ở `talent-detail` khi chạm); mỗi nút có `aria-label` = `<tên> · <lớn/nhỏ> · <trạng thái> · giá <n>` (chữ cho trình đọc, không hiện); **chọn bên AC thay RING §5** ("<tên>, <giá> điểm"; D11) | AC-TP-10 ("tên nút chỉ hiện khi chạm"); AC-093-4b-7 |
| AC-E2-3-7 | nút X chưa chọn | chạm X lần 1 | X `aria-pressed=true`; `talent-detail` hiện **tên (≤ 2 từ) + giá (icon ◆ × số)**; **không** gọi lệnh mua; chạm nút Y rồi X lại vẫn là lần 1 | TRAN-PHAI mục 7; PD-598 (◆ cho điểm Trấn Phái, ⭐ chỉ là tầng Lối); RING §5, §7 |
| AC-E2-3-8 | X đang chọn, `can` | chạm X lần 2 **hoặc** `talent-buy` | gọi **đúng một** lệnh `TALENT_BUY` cho X (cả hai đường cùng lệnh, không mua hai lần); nút `owned` ✔ | TRAN-PHAI mục 7; 0.9.2 `talent-buy`. Câu D2 |
| AC-E2-3-9 | nút ở mỗi trạng thái | đọc `data-state` | `data-state` ∈ {`owned` (sáng + ✔), `can` (viền nhấp nháy nhẹ), `prev` (⛓), `level` (🔒 + cấp), `quest` (📜), `points` (◆ xám), `excl` (🚫 xám)}, **sinh 1-1 từ `nodeState` của domain** (`open` → `can`, `lock` → `excl`, còn lại giữ chữ; bỏ chữ `lock` khỏi UI; UI không tự suy luận luật; test đổi dữ liệu domain thì UI đổi). RING §5a gộp 5 nhóm hình (owned / ex / lock / none / can): 5 nhóm là **cách vẽ**, không phải giá trị `data-state` (D8) | EST E2-3; zero-trust DV3; **B3 (Ben, REVIEW-TP-POE §7)**: `TierState` = `owned / can / level / quest / prev / points / excl`; chỗ sửa `talentModel.ts` (2), `talentTab.tsx:46, 53, 59, 181`, `talentModel.test.ts:53, 62` |
| AC-E2-3-10 | `reduceMotion` bật | đọc `getComputedStyle(nút can).animationName` | `none`; không hạt, không nhấp nháy; vẫn phân biệt `can` bằng viền cố định | AC-TP-10 ("tắt khi giảm chuyển động"); CLAUDE.md |
| AC-E2-3-11 | mua A của cặp `excludes`, rồi chạm B | mua B | **không** trừ điểm; `talent-reject[data-reason=lock]` hiện icon 🚫 (đứng trước chữ); lý do domain `LOCKED` "Đã chọn nút kia."; B `data-state=excl` | AC-TP-4 |
| AC-E2-3-12 | đã mua A (một nút của rẽ) | xem vòng | mọi nút còn lại của rẽ `data-state=excl` + hiện 🚫, màu xám tối (mờ hơn nút khác), **vẫn có mặt** trên vòng (không ẩn), vẫn chạm xem được (`talent-detail` hiện 🚫 + icon nút đã mua) | TRAN-PHAI L6; RING §5a. **[chờ Harry duyệt H-49]** |
| AC-E2-3-13 | thử mua nút ở từng tình huống | đọc `talent-reject` | mỗi tình huống đúng 1 `data-reason` và icon đầu tiên: thiếu Thử Luyện `quest` **📜** · thiếu cấp `level` **🔒** · hết điểm `points` **◆** · thiếu nút trước `prev` **⛓** · bị khoá `lock` **🚫** · ngoài Làng (tẩy / đổi Lối) `village` **🏘**; chữ kèm ≤ 4 từ hoặc không có; **chọn bên AC (6 icon tách) thay RING §7** (RING gộp thiếu Thử Luyện + thiếu cấp thành 🔒 + 👑, thiếu nút trước thành ⬅ + icon nút trước; xem D10) | AC-TP-6; TRAN-PHAI mục 7; PD-598 |
| AC-E2-3-14 | một bộ rẽ bất kỳ của cây (2 hoặc 3 nút khoá nhau; rẽ từ Tâm hoặc ở cuối chuỗi; Hộ vệ 2 rẽ, Pháp sư 1 rẽ 3 nút, Xạ thủ 2 rẽ) | mua nút a của bộ | mọi nút khác của bộ `data-state=excl`; mua nút đó bị từ chối như AC-E2-3-11; **Tẩy** xong thì cả bộ `can` trở lại (khi đủ điều kiện khác) | AC-TP-4; TRAN-PHAI L6. **[chờ Harry duyệt H-49]** |
| AC-E2-3-15 | `talents.earnLive` **tắt** | mở tab | `talent-points` tổng = **8** (0.9.2, PD-576, không đổi); `free = max(0, min(8 − spent, unowned))` | PD-576; AC-4a-10 |
| AC-E2-3-16 | `earnLive` **bật**, đã xong k mốc TL (k = 0…4) | mở tab | tổng điểm hiển thị = `max(earned(k), spent)` với `earned(k)` = **0 / 2 / 5 / 8 / 12** cho k = 0…4 (lịch +2 / +3 / +3 / +4, trần 12); `left = max(earned, spent) − spent` **lấy từ hàm domain** (`talentEarned`), `talentModel` không còn dùng `content.talents.budget` làm `left`; test so sánh giá trị hiển thị với hàm domain trên 5 giá trị k | AC-TP-17 (lịch 2 / 3 / 3 / 4; `earned ≤ 12`); EST §8.2 Q-E2-3; K-425 ghi nợ; REVIEW-TP-POE §8 thẻ 1. **[chờ Harry duyệt H-49]** |
| AC-E2-3-17 | mọi nghề | tính `free` | `unowned` = tổng giá (1 / 2 / 3) nút **chưa mua** của **mọi nhánh** và **mọi chuỗi** (major + minor), trừ nút `excl` (đã bị khoá bởi nút đã mua; mỗi bộ rẽ tính 1 nút); T4 xử lý như 0.9.2; test: nghề đã mua hết nút khả dụng ⇒ `free = 0`, `✔` hiện | yêu cầu thẻ ("free tính nút nhỏ / phụ"); PD-501; TRAN-PHAI L2. **[chờ Harry duyệt H-49]** |
| AC-E2-3-18 | `talent-points` | đọc `aria-label` | "Điểm Trấn Phái: đã dùng X trên N, còn Y điểm mở được" với N = tổng ở AC-E2-3-15 / -16; **chọn bên AC thay RING §5** ("Điểm Trấn Phái còn N trên 12"; D11) | 0.9.2 + AC-E2-3-16 |
| AC-E2-3-19 | ở Làng, đã mua ≥ 1 nút | bấm `talent-reset` rồi `talent-reset-ok` | `spent = 0`; mọi `data-excl` biến mất; `earned` không đổi; **ngoài Làng**: `talent-reject[data-reason=village]` 🏘, không đổi gì | AC-TP-7; L10 |
| AC-E2-3-20 | chạm giữa các nút (chọn) và đổi nghề | quan sát | không có lệnh mua nào được phát, không trừ điểm, không mất cờ (đếm `TALENT_BUY` = 0) | AC-TP-8 (UI phần "không lẫn") |
| AC-E2-3-21 | `src/ui/talent*` | `grep -rn "temp1\|temp2\|tmp\b" src/ui/talent*` | **0** (không còn property tạm của BE sau INT); `git diff --stat -- src/sim src/content/data/talents.json` rỗng | EST E2-3 ("INT sau"); quy trình Dev FE |
| AC-E2-3-22 | bộ e2e cây cũ (56 test `talent_tab`) | chạy sau khi đổi selector chip / tab → `talent-ring` + `talent-node-<id>` | **56/56 xanh** (selector đã chuyển sang `[data-testid=talent-ring]` và `[data-testid=talent-node-<id>]`; chip `talent-lane-<laneId>` và tab hướng **bỏ**); chạy 2 lần liên tiếp; `npx vitest run src/ui/talentModel.test.ts` xanh | K-415 ghi; R6; RING §9. **[chờ Harry duyệt H-49]** |

### 1.4 Ca biên và không làm
- Chip Lối `talent-lane-<laneId>` của 0.9.2 **bỏ**: cây nghề hiện trọn trên `talent-ring`, hai Lối là hai nhánh DÒNG của cùng cây (TRAN-PHAI L7); không có hàng điều hướng nào. D1 đã được RING §9 trả lời ("bỏ `talent-tab[data-branch]`").
- Nút `talent-node-t0` (T0 giá 0, "Lối đang chọn") giữ hành vi 0.9.2 ("⇄ Đổi Lối để dùng"); không mua được, không tính vào `free`.
- Nhánh HỆ CHIÊU (rẽ, chiêu phụ): K-441 đã vào `release/0.9.3`; hiển thị nút theo dữ liệu E2-1R; chạm mua được theo domain; chữ "chiêu lớn gắn ô K L ␣" chỉ hiện khi K-441 xong (không ghi cứng trong AC).
- Không làm: sơ đồ kéo / phóng; sửa giá / cổng; dải ▲ Chiến lực và `talent-stat-diff` (E2-6); vẽ icon mới (Dom/Heather; icon theo `icon` trong dữ liệu).
- Cổng: golden không đổi (cột EST = 0); `node tools/check-boundaries.mjs` sạch.

---

## 2. E2-5 · US-093-4a: 4 boss tinh anh, +2 / +3 / +3 / +4 điểm theo mốc, cảnh báo chết

**Phạm vi:** `talentQuests.json`, lệnh thưởng, luồng thua `src/app/App.ts`, hộp `talent-trial-warn` + CSS (EST E2-5: BE 1,5 + FE 1,0). **Tên 4 boss = PD-570** (gỡ O3, 4a không còn dời 0.9.4). **Ngoài phạm vi:** vẽ hình boss mới (mặc định dùng hình tinh anh có sẵn của vùng, câu D6); Thử Đội co-op (cắt); T4 (khoá tới 0.9.7); đổi sim.
Hiện trạng 0.9.3: `TL-<nghề>-10` = 1 bước `elite` (đạt AC-4a-1); `-20` = `rotate` + `defeat` (thiếu `elite`); `-30` = `defeat` "Giữ cổng một mình" (6 quái / 2 đợt), `region: mist_swamp`; `-40` = `defeat` + `elite`. Cả 12 quest `exp: 0`, `gold: 0`. Thẻ Thử Luyện có `trial-card` / `trial-go` (E1-4).

### 2.1 Ma trận data × UI

| Mốc | Quest (×3 nghề) | Vùng (`region`) | Tên boss (PD-570) | Icon cảnh báo | Bước cuối |
|---|---|---|---|---|---|
| 10 | `TL-guardian/mage/ranger-10` | `forest` | **Hổ Vuốt Thép** | 🐅⚔ | `elite` (có sẵn) |
| 20 | `TL-*-20` | `crystal_mine` | **Bọ Cạp Pha Lê** | 🦂💎 | **thêm** `elite` sau `rotate` + `defeat` |
| 30 | `TL-*-30` | `mist_swamp` | **Rắn Độc Sương** | 🐍☠ | **thay** "Giữ cổng một mình" bằng đợt quái canh + `elite` |
| 40 | `TL-*-40` | `gear_citadel` | **Nhện Máy Bánh Răng** | 🕷⚙ | `elite` (có sẵn) |

| Thành phần UI | testid đề xuất | Trạng thái |
|---|---|---|
| nút vào thẻ Thử Luyện | `trial-go` (có) | `available` / không |
| hộp cảnh báo | `talent-trial-warn` | mở / đóng |
| nút ▶ Vào / ✖ Thôi | `trial-warn-go` / `trial-warn-no` | — |
| tên boss trong bước nhiệm vụ | `quest-steps` (có) | — |

### 2.2 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-5-1 | `talentQuests.json` | quét 12 quest `TL-*-{10,20,30,40}` | mỗi quest có **đúng 1** stage `type: elite` và nó là stage **cuối** (mọi stage khác nằm trong `after` chuỗi tới nó); không quest nào kết thúc bằng loại khác | AC-093-4a-1; PD-551 |
| AC-E2-5-2 | `TL-<nghề>-30` (3 quest) | quét | `region: mist_swamp`; **không** còn nhãn / bước "Giữ cổng một mình"; trước `elite` có ≥ 1 stage `defeat` (đợt quái canh); stage `elite` mang tên boss không rỗng | AC-093-4a-2; PD-551 |
| AC-E2-5-3 | 4 tên boss | đọc dữ liệu | đúng chuỗi **Hổ Vuốt Thép**, **Bọ Cạp Pha Lê**, **Rắn Độc Sương**, **Nhện Máy Bánh Răng** ở mốc 10 / 20 / 30 / 40 của **cả 3 nghề**; mỗi tên ≤ 4 từ; 100 % tiếng Việt; **không trùng** tên trong `enemies.json` và `regions.json`; vùng đúng bảng 2.1; tên nằm trong dữ liệu (`grep` tên trong `src/**/*.ts` ngoài test = 0); **khoá tên = `bossName`** (B1): `StoryStageSchema` thêm `bossName: z.string().min(1).optional()`, `label` giữ là câu mục tiêu HUD ("Hạ Hổ Vuốt Thép"), AC đọc `stages[last].bossName`; `buildStoryPlans` **không** chép `bossName` sang `QuestPlan` (`git diff -- src/sim` rỗng, AC-E2-5-15); kiểm "không trùng `enemies.json` / `regions.json`" là test nội dung, không thêm luật nạp | AC-093-4a-9; PD-570; EST R5; **B1 (Ben, REVIEW-TP-POE §7)**: `schemas.ts:770-801` không strict nên thêm khoá tuỳ chọn không vỡ dữ liệu cũ |
| AC-E2-5-4 | tên boss | xem bước nhiệm vụ ở `quest-steps` và thẻ `trial-card` | hiển thị đúng tên boss của mốc (không còn "Hạ tinh anh" chung); tên đọc được qua `aria-label` | PD-570; PD-551 |
| AC-E2-5-5 | `earnLive` **bật**, bé hoàn thành 1 quest thử luyện (kịch bản test) | xong bước `elite` | cờ `story:TL-…` được đặt; `talentEarned` tăng đúng theo mốc: +2 (mốc 10), +3 (mốc 20), +3 (mốc 30), +4 (mốc 40); tích luỹ **2 / 5 / 8 / 12**; làm xong cả 4 mốc ⇒ `earned = 12` và mọi lúc `spent ≤ earned ≤ 12`; chưa đạt mốc ⇒ không tăng | AC-093-4a-3 (US-093-4a: giữ +2 / +3 / +3 / +4 = 12); PD-559; AC-TP-17; TRAN-PHAI L3, mục 5. **[chờ Harry duyệt H-49]** |
| AC-E2-5-6 | đã nhận thưởng mốc X | gọi lại lệnh nhận thưởng / làm lại quest | **không** tăng `earned` lần 2 (idempotent theo cờ `story:TL-…`) | AC-093-4a-4 |
| AC-E2-5-7 | 12 quest | đọc `exp`, `gold` | `exp > 0` và `gold > 0`; `gold` ≈ 50 % `exp` theo tỉ lệ hợp đồng Dễ cùng cấp (sai ≤ 10 %), số nằm trong dữ liệu; QC đo, không chỉnh theo cảm giác. Số gốc chưa có bảng: câu Q4 | US-093-4a luật 5 |
| AC-E2-5-8 | **khi chơi một mình** (không có tổ), đang làm quest thử luyện, thua màn theo **luồng thua có sẵn** (`App.ts`, nhánh «Về Làng một mình»); tổ ≥ 2 bé: xem dòng cuối ô «Mong đợi» | thua | phát sự kiện về Làng; `quests[TL-…].progress` về 0 (đứng ở bước 1, quái và tiến độ bước xoá); cờ hoàn thành **không** đặt; `earned` của mốc trước **không đổi**; **không** mất đồ, **không** mất vàng (so `inventory` + `gold` trước / sau). **Tổ không vào Thử Luyện** (sảnh tổ chỉ nhận quest cốt truyện chính và quest đội «Hai Đèn»; không mở Thử Luyện cho tổ). Thua ở tổ theo **luồng đội có sẵn**: về điểm an toàn, **không** về Làng, **không** đặt lại tiến độ quest; ngã vẫn được đỡ; 0 mất đồ / vàng; cờ hoàn thành và `earned` không đổi (ván giả lập `TL-…` ở tổ chỉ là đường kiểm thử, không phải đường người chơi) | AC-093-4a-5; PD-553; PD-559; PD-583 (thu hẹp sang một mình); PD-620 |
| AC-E2-5-9 | thẻ Thử Luyện | bấm `trial-go` | hiện `talent-trial-warn` **trước** khi đổi màn; chưa bấm `trial-warn-go` thì `screen` không đổi; `trial-warn-no` đóng hộp, ở lại nơi cũ, không đổi trạng thái quest | AC-093-4a-6; PD-553 |
| AC-E2-5-10 | hộp cảnh báo | đo | `trial-warn-go` và `trial-warn-no` rộng và cao ≥ **44** px, có `aria-label`; nằm trong vùng an toàn `sa21`; chữ tối đa **1 câu ngắn** (≤ 12 từ: đếm các từ tiếng Việt cách nhau bằng dấu cách trong **câu cảnh báo**; không tính icon, tên boss / vùng, chữ trên 2 nút) | AC-093-4a-6, -7 |
| AC-E2-5-11 | 3 khổ | mở hộp | không cuộn dọc (`scrollHeight ≤ clientHeight`); icon **💀 → 🏘**, icon boss (bảng 2.1) và **🎁 +n** (n = **2 / 3 / 3 / 4** theo mốc 10 / 20 / 30 / 40, lấy từ hàm domain, không ghi cứng) đứng **trước** chữ trong thứ tự DOM; có đủ 4 icon | AC-093-4a-7; US-093-4a luật 4; TRAN-PHAI L3. **[chờ Harry duyệt H-49]** |
| AC-E2-5-12 | vào thử luyện lần 2, 3 | bấm `trial-go` | hộp hiện lại **mỗi lần**; không có ô / nút "đừng hiện nữa" (`input[type=checkbox]` và nút tên chứa "đừng" = 0) | AC-093-4a-8 |
| AC-E2-5-13 | tab Trấn Phái + thẻ Thử Luyện + hộp cảnh báo + tên boss | quét mọi chuỗi hiển thị | **0** từ ASCII tiếng Anh (danh sách cho phép rỗng); mọi tên nút của 3 cây (46 tên, ≤ 2 từ, TRAN-PHAI mục 7) đều tiếng Việt | AC-093-4a-9; PD-551 |
| AC-E2-5-14 | `talents.earnLive` **tắt** | mở tab, bấm `trial-go` | `talentEarned` không dùng (ngân sách cũ 0.9.2 = 8: AC-E2-3-15); **không** hiện hộp cảnh báo; hoàn thành quest **không** cộng điểm Trấn Phái; ván chạy như 0.9.1; `TALENT_LIVE` tắt thì như 0.9.1 | AC-093-4a-10; PD-576. Câu Q7 |
| AC-E2-5-15 | 4a bật | chạy golden | `git diff --stat -- src/sim` rỗng (bước `elite` có sẵn); `git diff --stat -- src/sim/golden` rỗng; `npx vitest run src/sim/golden` đạt; `node tools/check-boundaries.mjs` sạch; `talentQuests.json` qua zod | AC-093-4a-10; EST (cột "dữ liệu") |

### 2.3 Ca biên và không làm
- Mốc 40 gắn T4; T4 khoá tới 0.9.7 nhưng mốc 40 **vẫn cộng +4** (TRAN-PHAI L3 / mục 5: lịch 2 / 3 / 3 / 4 = 12; **[chờ Harry duyệt H-49]**). Không chặn bởi `t4Live`.
- Lên cấp 30 trước khi xong mốc 10 / 20: các mốc làm theo thứ tự cổng `gate` như 0.9.2 (không đổi cổng).
- Boss tinh anh của quest không dùng cơ chế quay hay may rủi; thưởng cố định theo mốc (+2 / +3 / +3 / +4 điểm).
- Không làm: hình boss mới; đổi `Rắn Độc Sương` thành tên khác (đổi bằng dữ liệu, không đổi AC); Thử Đội co-op; hộp "Thua = mất điểm" (PD-553: điểm giữ).

---

## 3. E2-6 · US-093-5: mở nút xong phải THẤY và BIẾT mạnh thêm bao nhiêu

**Phạm vi:** `talentTab.tsx`, `characterPower` (`power.ts`) (EST E2-6, 2,5 agent-ngày). **Chạy sau E2-3** (cùng tệp, cùng agent). **Ngoài phạm vi:** đổi công thức Chiến lực; hiệu ứng riêng từng tầng trong ván (J2 đã ra 0.9.2, chỉ đo); chữ dài.

### 3.1 Ma trận data × UI

| Dữ liệu | Phần tử UI | Ghi chú |
|---|---|---|
| lệnh mua thành công | sự kiện `talentUnlocked { nodeId, powerDelta }` (Dev-confirm) | đúng 1 sự kiện / lệnh mua thành công |
| `characterPower` trước / sau | `talent-power-delta` "▲ +N" | N = sau − trước |
| `params` của tầng / `effect` của nút nhỏ / `skill.params` | `talent-stat-diff` ≤ 3 dòng `talent-stat-row` | mỗi dòng: 1 icon + số trước → số sau |
| hiệu ứng mở | `talent-unlock-fx` | giảm chuyển động: chỉ đổi khung |

### 3.2 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-6-1 | mua thành công nút X | quan sát bus sự kiện | phát **đúng 1** `talentUnlocked` cho X với `powerDelta` = `characterPower(sau) − characterPower(trước)` (cùng hàm, cùng nghề / cấp); lệnh bị từ chối thì **0** sự kiện, 0 hiệu ứng | AC-093-5-1 |
| AC-E2-6-2 | X là nút lớn | đọc `powerDelta` | `> 0`; X là nút nhỏ: `≥ 0` | AC-093-5-1 |
| AC-E2-6-3 | sau mua | tìm `talent-power-delta` | tồn tại, văn bản dạng "▲ +N" với N bằng `powerDelta`; N = 0 hiển thị "▲ +0" (theo chữ AC-093-5-1; Dom có thể ẩn, câu Q8); tự ẩn sau mua tiếp hoặc khi đổi tab | AC-093-5-1 |
| AC-E2-6-4 | nút X vừa chọn / vừa mở | đọc `talent-stat-diff` | có **≤ 3** `talent-stat-row`; mỗi dòng có **1 icon + số trước + số sau**, **số sau ≠ số trước** | AC-093-5-2 |
| AC-E2-6-5 | mọi dòng | so với dữ liệu | mỗi số lấy từ `params` của tầng (`engines.json`), `effect` của nút nhỏ (`talents.json`, đã áp `cap`) hoặc `params` của chiêu phụ (`skills.json`); **không số bịa**: test so khớp, sai lệch **0** trên 6 Lối × 4 tầng + 12 nút nhỏ Lối + 12 nút nhỏ phụ | AC-093-5-2; PD-555 |
| AC-E2-6-6 | nút có nhiều hơn 3 tham số đổi | chọn dòng | thứ tự ưu tiên icon ⏳ (hồi chiêu) → 💥 (sát thương) → ◎ (tầm / vùng), phần còn lại theo thứ tự khoá trong dữ liệu; bảng icon ↔ khoá do Dom chốt (D3) | US-093-5 ("3 số cốt lõi") |
| AC-E2-6-7 | nút lớn phụ (chiêu mới, chưa có "trước") | đọc dòng | không có số "trước" bịa: hiển thị theo quy ước Dom (D3); mặc định chỉ số "sau" của chiêu, test đối chiếu `skills.json`. Chờ K-441 | PD-555 ("không bịa số") |
| AC-E2-6-8 | sau mua | quan sát | phần tử `talent-unlock-fx` xuất hiện ≥ 1 khung; **phát 1 lần** cue âm có sẵn (bộ âm hiện có, không thêm âm mới); `reduceMotion` bật: **0** phần tử hạt (`talent-fx-particle`), chỉ đổi khung sáng | AC-093-5-3; US-093-5 |
| AC-E2-6-9 | 3 khổ | đo | `talent-stat-diff` + `talent-power-delta` không cuộn dọc; dòng không chứa chữ dài (regex: icon, số, mũi tên, số; **0 từ** chữ cái); vùng chạm (nếu chạm được) ≥ 44; trong `sa21` | AC-093-5-4 |
| AC-E2-6-10 | mở tầng k+1 trong ván | chụp trước / sau (QC) | biểu hiện trong ván khác nhau (glow / size theo tầng của J2): ngưỡng diff ảnh do QC đặt **trước khi chạy** (BA đề xuất [tạm]: ≥ 1 % điểm ảnh khác trong khung 160 × 160 quanh nhân vật); `reduceMotion` bật thì không có hạt bay | AC-093-5-3; US-092-17 (đã ra 0.9.2) |
| AC-E2-6-11 | có cỗ máy | chạm `machine-gauge` (E1-3) | hộp 1 câu hiện **nhãn tầng đang dùng** theo AC-E1-3-5 (đã làm `a9d46a70`); E2-6 **không** làm lại | US-093-5 ý 3; D1 |
| AC-E2-6-12 | lớp hiển thị | chạy golden | `git diff --stat -- src/sim` rỗng; golden 35/35 đạt; `characterPower` không đổi công thức (`git diff` của tệp chỉ thêm hàm chênh nếu cần) | AC-093-5-5 |

### 3.3 Ca biên
Mua nhiều nút liên tiếp: mỗi lần một `talentUnlocked` (không gộp). Chuyển tab ngay sau mua: dải ▲ ẩn, không báo lỗi. Tẩy: không phát `talentUnlocked`.

---

## 4. E2-7 · US-093-7 phần còn lại: HUD buff (hồi quy + đo)

**Phạm vi (EST E2-7, 1,0 agent-ngày):** khớp tài liệu với bản đã ra ở 0.9.2 và đo HUD buff ở 3 khổ. **Không làm lại**, không đặt sẵn vật trên map (PD-569), không đổi luật rơi 15 %.
Khác biệt tài liệu ↔ mã (đã đối chiếu): US-093-7 nói cờ `BUFF_PROP_LIVE`, `buffProps.json` (zod, không `weight` / `chance`), loại bỏ Pin `skillTrial` khi cờ bật, bộ đầu 5 vật, Bất tử **20 s**. Mã thật: cờ `buffDrops` / `BUFF_DROPS_LIVE = true` (`MazeScene.ts`), bảng `BUFFS` trong `src/sim/buffs.ts` (**8 loại**, rơi **15 %** khi hạ quái `BUFF_DROP_CHANCE`), Pin bị tắt qua `!BUFF_DROPS_LIVE`, Bất tử **30000 ms**, không có `buffProps.json`. **Các AC D2 dưới đây bám mã thật**; mọi chỗ lệch ghi ở câu Q2 / Q3.

### 4.1 Ma trận data × UI
| Dữ liệu | Phần tử | Ghi chú |
|---|---|---|
| `me.buffUntil[id]`, `BUFFS[id].durationMs` | `buff-hud` > `buff-icon` (×≤ 3) | `data-kind` = id, `role=img`, `aria-label` = `BUFF_LABEL` |
| 8 loại (`BUFF_IDS`) | icon `buff_<loại>` (đĩa màu + hình trắng) | màu theo loại |

### 4.2 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-7-1 | 3 khổ, đang có 1, 2, 3 buff | đo mỗi `buff-icon` | rộng và cao ≥ **44** CSS px (mã vẽ 46 × hệ số co); trong vùng an toàn `sa21`; hộp bao 3 icon **không giao** với minimap, đồng hồ cỗ máy (`machine-gauge`), nút chiêu và joystick (giao diện tích = 0) | AC-093-7-6; EST E2-7 |
| AC-E2-7-2 | 8 loại buff, lần lượt | đọc `aria-label` | mỗi `buff-icon` có `role=img` và `aria-label` ∈ {Vô địch, Tốc đánh, Tốc chạy, Hồi máu, Sát thương, Hồi chiêu ngay, Khiên, Đèn lồng} (khớp `BUFF_LABEL`), không rỗng, không tiếng Anh | AC-093-7-6 |
| AC-E2-7-3 | ≥ 4 buff cùng chạy | đếm | `buff-hud` có **tối đa 3** `buff-icon`; chọn 3 buff có `buffUntil` **lớn nhất**; thứ tự hiển thị theo `BUFF_IDS`; khi một buff hết giờ, icon biến mất ở khung kế | AC-093-7-6; mã `HudScene` |
| AC-E2-7-4 | buff có thời gian | quan sát | không có chữ trong `buff-icon` (text node = 0); vòng đếm ngược đổi màu khi còn < 25 % thời gian (quy ước mã); không cuộn dọc ở 3 khổ | AC-093-7-6 |
| AC-E2-7-5 | nhặt lại cùng loại | nhặt | thời gian **làm mới** (`buffUntil` = giờ nhặt + `durationMs`), **không chồng**; hết giờ thì tắt đúng `durationMs` (sai số ≤ 1 khung) | AC-093-7-4 (hồi quy: `src/sim/buffs.test.ts`) |
| AC-E2-7-6 | ván boss | rơi buff | **không** có Vô địch và Hồi chiêu ngay (`noBoss`); trong lúc Vô địch (ván thường) sát thương nhận = 0 | AC-093-7-5 (hồi quy); PD-557; **thời lượng 30 s hay 20 s: câu Q2** |
| AC-E2-7-7 | chơi nhóm 2–3 bé | một bé nhặt | buff chỉ áp cho bé nhặt; vật biến mất cho cả nhóm; icon HUD của bé khác **không** hiện buff này; không phát sinh sự kiện trùng | AC-093-7-7 |
| AC-E2-7-8 | `reduceMotion` bật | nhặt, đang chạy | vật trên map không nhấp nháy mạnh (animation `none`); vòng đếm ngược không nhấp nháy; âm nhặt dùng cue `buffTaken` có sẵn (`sfxCues.ts`) | AC-093-7-8 |
| AC-E2-7-9 | cờ `buffDrops` tắt / bật | chạy golden | cờ tắt: golden n=1 không đổi (RNG riêng `${seed}:buff` không đụng `world.rng`); `git diff --stat -- src/sim/golden` rỗng; chạy lại `tests/e2e/buffDrop.spec.ts` xanh | AC-093-7-1 (hồi quy theo mã thật); mã `buffs.ts` |

### 4.3 Ca biên và không làm
- Không đặt sẵn 1–2 vật mỗi màn (PD-569); AC-093-7-3 bỏ. Không tạo `buffProps.json` (mã không có; US-093-7-2 không áp, câu Q3).
- "Màn thắng ghi phần thưởng nhận được" (lời văn US-093-7 v1.01, không có AC gốc): **không AC mới**, mặc định hồi quy màn thắng 0.9.2 (EXP / vàng / đồ), câu Q3.
- Buff không chạm được (`pointer-events: none`): "≥ 44 px" là kích thước nhìn thấy, không phải vùng chạm.

---

## 5. E2-8 · US-093-8 phần hiện: `reward-row` ở khung chọn màn phụ / boss

**Phạm vi:** `questBoard.tsx` (EST E2-8, 1,0 agent-ngày; sau E1-4 + E1-5, đã xong). **Ngoài phạm vi:** đổi số rơi (E1-5 đã làm), cơ chế quay, nút nạp tiền. "Khung chọn" có ở mấy chỗ: **chờ Dom (D5)**; mặc định BA: cửa `quest-door-<id>` trong bảng nhiệm vụ 3 cột có đích là màn phụ hoặc màn boss.

### 5.1 Ma trận data × UI

| Nguồn thưởng (dữ liệu) | Chip trong `reward-row` | testid / thuộc tính |
|---|---|---|
| vàng (`loot.json` × `live`) | 🪙 + khoảng | `reward-chip` `data-kind=gold` |
| EXP (đã × `bossExpMultiplier` với boss) | ⭐ + khoảng | `data-kind=exp` |
| số món đồ (bảng rơi theo loại: tinh anh / boss; nhãn hiếm) | 🎒 + số (+ nhãn hiếm) | `data-kind=item` |
| trang sách kỹ năng nếu bảng có | 📖 | `data-kind=page` |
| bình nếu có | 🧪 | `data-kind=potion` |
| "có thể có" (không chắc) | icon **mờ** | `data-certain=false` |

### 5.2 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-8-1 | bảng nhiệm vụ mở, mọi `quest-door-<id>` có đích là màn phụ / boss | đếm | **mỗi** cửa như vậy có đúng 1 `reward-row`; không cửa nào thiếu | AC-093-8-5 |
| AC-E2-8-2 | mỗi `reward-row` | đếm chip | ≥ **2** `reward-chip`, mỗi chip có icon + số (hoặc khoảng); chip boss có 🪙, ⭐ và 🎒 | AC-093-8-5 |
| AC-E2-8-3 | cửa tới boss | so với dữ liệu | số ⭐ khớp EXP boss **đã nhân** `live.bossExpMultiplier` (× 1,5); số 🎒 khớp bảng boss của `loot.json`; test so khớp, sai lệch **0**; không viết tay trong `questBoard.tsx` (`grep` số cứng = 0) | AC-093-8-5; K-421 |
| AC-E2-8-4 | cửa tới màn phụ có tinh anh | so với dữ liệu | số hiển thị = giá trị **thực** của bảng tinh anh trong `loot.json` (hiện ≈ 1,3–1,5 món theo `lootLive`, không phải 1,2 của US: AC-E1-5-9 hoãn, câu Q10 của D1); không hard-code | AC-093-8-5; D1 Q10 |
| AC-E2-8-5 | `lootLive` tắt | mở bảng | `reward-row` hiển thị số của bảng **cũ** (cùng nguồn dữ liệu), không báo lỗi; bật lại thì số mới | AC-093-8-1 (nhánh cờ) |
| AC-E2-8-6 | 3 khổ | đo `reward-row` | `scrollHeight ≤ clientHeight` của bảng; icon + số cao ≥ **11** CSS px chữ; nút vào (`quest-door-go`) ≥ 44 × 44; trong `sa21` | AC-093-8-6 |
| AC-E2-8-7 | mọi `reward-row` | quét DOM | **không** có "mở quà", nút nạp tiền, ký tự `%`, "tỉ lệ", từ "may mắn"; chỉ thưởng **chắc chắn** (`data-certain=true`) và "có thể có" bằng icon **mờ** (`opacity < 1`, `data-certain=false`); 0 chip hiển thị xác suất | AC-093-8-7; CLAUDE.md |
| AC-E2-8-8 | cửa tới map thường (không phụ, không boss) | xem | **không bắt buộc** có `reward-row`; nếu Dom chọn hiện thì cùng AC-E2-8-2…8 (D5) | US-093-8 ("màn phụ và boss") |
| AC-E2-8-9 | `reward-row` | đọc `aria-label` | tiếng Việt, đọc đủ thưởng ("Vàng …, Kinh nghiệm …, … món đồ"); chip mờ nói "có thể có" | quy ước aria D1 |
| AC-E2-8-10 | bảng nhiệm vụ | chạy bộ E1-4 | **8/8** ca (số test thật của `quest_board_093` + `in22_questboard`, đo RUN-093-D2-L1) vẫn xanh (3 khổ); số ca đổi thì đếm lại, không chép số cũ; `reward-row` không làm tên cửa > 2 dòng, không đè `quest-door-go` | AC-E1-4-*; K-435 |

### 5.3 Ca biên
Cửa đã xong (✔ / `done`) vẫn hiện thưởng làm lại (nếu làm lại được). Bé level thấp: khoảng vàng / EXP theo cấp của bé, không theo cấp vùng. Không làm: thêm cột "xác suất"; đổi bảng loot.

---

## 6. E2-9 · US-092-7: khung nhiệm vụ đội `together` / `role` (sim-cờ)

**Phạm vi:** `WorldOptions.coopQuests` (chưa có), `seat` trong `QuestLogic.on(…)` (tham số tuỳ chọn), bước `together` (N bé khác nhau cùng giữ / gạt trong cửa sổ ≥ 1,5 s), bước `role`, tự đổi dạng một người, rớt mạng 5 s, host chọn nhiệm vụ đội khi mọi bé có `coop` (EST E2-9, 4,0 agent-ngày, **rủi ro R1 cao nhất**). **Ngoài phạm vi:** Thử Đội (cắt), Xe Mỏ (cắt), tổ 6, `PROTOCOL_VERSION` (chỉ **thêm** cờ có điều kiện). Mã AC giữ nguyên **AC-092-7-n** làm cột Nguồn; chữ dưới đây là bản Dev-Ready (đã đối chiếu PD-529, G2).

### 6.1 Ma trận data × UI

| Dữ liệu | Phần tử | Ghi chú |
|---|---|---|
| bước `together` (N, cửa sổ ms) | vật thể cần giữ / gạt | cửa sổ ≥ 1500 ms theo `world.time` |
| bước `role` (vai) | dấu vai `role-mark` trên vật thể / HUD | icon, không chữ dài |
| 4 vai: Giữ Cửa · Thắp Đèn · Dẫn Đường · Canh Gác | icon vai | theo **hành động**, không theo nghề |
| `hello.f.coop` (Dev-confirm hint) | — | host chỉ chọn nhiệm vụ đội khi mọi bé có |

### 6.2 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-9-1 | `WorldOptions.coopQuests` **không truyền** | tạo `World`, dựng màn có nhiệm vụ | không loại bước `together` / `role` nào được đăng ký; `QuestLogic.on` nhận cùng tham số như 0.9.1 (không có `seat`); vitest `src/sim/quests/coopFlag.test.ts` | AC-092-1-2 |
| AC-E2-9-2 | cùng seed; một lần cờ tắt, một lần bật nhưng nhiệm vụ không có bước co-op | chạy N tick | ảnh chụp trạng thái sim **giống từng bit** (bitparity mở rộng) | AC-092-1-4 |
| AC-E2-9-3 | cờ bật, bước `together` N = 2, hai bé **khác nhau** | cả hai giữ / gạt trong cửa sổ | bước hoàn thành; một bé giữ đủ lâu mà bé kia không: **không** hoàn thành; **một bé giữ hai lần không tính** là hai bé; vitest `together.test.ts` | AC-092-7-1 |
| AC-E2-9-4 | dữ liệu bước `together` | đọc cửa sổ | `windowMs ≥ 1500`; tính theo `world.time` / tick; `grep -rn "Date.now\|Math.random" src/sim` = 0 | AC-092-7-2; FC-092-1-6 |
| AC-E2-9-5 | bước `role` | dựng màn | gán cho **một vai hành động** trong {Giữ Cửa, Thắp Đèn, Dẫn Đường, Canh Gác}; không phụ thuộc nghề; chọn nghề tự do vẫn hoàn thành được | AC-092-7-3 |
| AC-E2-9-6 | n = 1 hoặc đội thiếu người | dựng màn | mọi bước co-op **tự đổi sang dạng một người** (`together` → gạt lần lượt; vai gộp lại); nhiệm vụ hoàn thành; **không kẹt**; vitest `solo.test.ts` + e2e | AC-092-7-4 |
| AC-E2-9-7 | bạn rớt mạng giữa bước `together` / `role`, ở **3 thời điểm** của bước (đầu, giữa, cuối) | không nhận gói tin của bạn **5 s** (`world.time`) | bước hạ về dạng một người; bé còn lại làm tiếp; không phạt; **không** hiện đếm ngược; bạn quay lại **trong 150 s** thì vào lại ở bước kế, **không** quay lại dạng đôi giữa bước; **0 ca kẹt** | AC-092-7-5; PD-529 |
| AC-E2-9-8 | phòng, mọi bé có cờ `coop` | host chọn nhiệm vụ | chọn nhiệm vụ đội khi nó đang mở; **một máy thiếu `coop`** (giả lập v6) → chọn nhiệm vụ thường, không treo; `src/net/protocol.ts` chỉ **thêm** cờ có điều kiện, không đổi nghĩa trường cũ, app v6 vẫn vào phòng (≤ 3); **tên chốt (B2):** hằng `COOP_FLAG = 'coop'` cạnh `ENG_FLAG`; `helloMsg` thêm `'coop'` vào `f` **chỉ khi** máy bật tính năng; host bật `WorldOptions.coopQuests = true` **chỉ khi mọi ghế của ván có cờ** (khuôn `enginesForParty`; một máy thiếu cờ ⇒ tắt cho cả ván, không theo riêng host); `PROTOCOL_VERSION` giữ **6**; `f` ≤ 8 chuỗi, mỗi chuỗi ≤ 8 ký tự (`coop` là cờ thứ 6); không sửa relay | AC-092-7-6; AC-092-1-5; **B2 (Ben, REVIEW-TP-POE §7)**: `protocol.ts:15, 24, 162`, `session.ts:466`, `party/summary.ts:90-95`; test như `party6Session.test.ts:51/60` |
| AC-E2-9-9 | nhiệm vụ đội là mục mới | so với 0.9.2 | id nhiệm vụ đội **không trùng** id quest có sẵn; thêm nhiệm vụ **không đổi** thứ tự RNG / lựa chọn của quest cũ (cùng seed chọn quest như 0.9.2) | US-092-7 ("mục mới riêng") |
| AC-E2-9-10 | bé ngã giữa bước | đỡ dậy | đỡ như luật hiện có; bước **không thất bại**, không "thua" | AC-092-7-7 |
| AC-E2-9-11 | 3 khổ, ván nhiệm vụ đội | mở ván | dấu vai của mình hiện bằng **icon** (`role-mark`, đề xuất; icon chốt ở SPEC-093-D2 §5d), không chữ dài; không cuộn dọc; ≥ 44 px nếu chạm được; hộp bao `role-mark` không giao nút chiêu / joystick; e2e `mobile_shell.spec.ts` mở rộng | AC-092-7-8 |
| AC-E2-9-12 | `reduceMotion` bật | chơi bước mới | không nhấp nháy; **không** đồng hồ đếm ngược nhìn thấy (cửa sổ `together` là độ trễ mạng, không ép bé) | AC-092-7-9 |
| AC-E2-9-13 | `coopQuests` tắt | `git diff v0.9.2 -- src/sim/quests` | cờ tắt: không đăng ký loại bước mới; `QuestLogic` cũ **không đổi hành vi**; `grep` `Math.random\|Date.now` trong `src/sim` = 0; `node tools/check-boundaries.mjs` sạch | FC-092-7-10; FC-092-1-6 |
| AC-E2-9-14 | golden | chạy | `npx vitest run src/sim/golden` **35/35**; `git diff --stat -- src/sim/golden` rỗng (**không** tạo lại); **Ben soát diff** trước khi gộp; không chạy cùng thẻ khác chạm `src/sim` (EST §3): **E2-9 → E2-2R nối đuôi** (E2-2R sửa `lanes.ts` + ảnh chụp `lanesMinor`; B4) | PD-418; EST R1; **B4 (Ben, REVIEW-TP-POE §7)**: K-441 chỉ chạm test `lanesMinor.test.ts`, không chặn E2-9 |
| AC-E2-9-15 | e2e 2 ghế (`coop_*.spec.ts`) ở 667×375 và 932×430 | chạy | cổng Playwright **riêng**, chạy **2 lần liên tiếp** đều xanh (R7: chập chờn); không dùng máy chủ thật / token | EST R7 |

### 6.3 Ca biên và không làm
- Hai bé cùng giữ trong cửa sổ nhưng một bé vừa rớt mạng ở mili-giây thứ 1499: coi như chưa đủ (AC-E2-9-3), không hạ nhầm trước 5 s (PD-529: 5 s > 1,5 s + độ trễ 100–200 ms).
- Không làm: tổ 6, HUD đội 6, giao thức v7 (`p6`), nhiệm vụ cụ thể (E2-10), Thử Đội, Xe Mỏ.

---

## 7. E2-10 · US-092-8: nhiệm vụ đội Rừng "Hai Đèn Một Cổng"

**Phạm vi:** dữ liệu quest đội vùng Rừng + e2e 2 ghế (EST E2-10, 2,0 agent-ngày; chờ E2-9). Hai bước `role` song song (`st_role`: `hold_door` giữ công tắc cổng, `light` bật 3 đèn trụ; không dùng `together`, PD-610); vai **Giữ Cửa** + **Thắp Đèn**; `kind: 'side'`. Điều kiện mở và thưởng theo **PD-528**. Lời thoại T.B.D.

### 7.1 Ma trận data × UI
| Dữ liệu | UI | Ghi chú |
|---|---|---|
| quest đội id mới, `kind: side`, `region: forest`, gắn cờ `coopQuests` | thẻ trong bảng nhiệm vụ 3 cột (E1-4) | tên "Hai Đèn Một Cổng" |
| `reward` = công thức hợp đồng Trung bình cùng vùng và cấp (`quests.json` `difficulties.medium` × 1,0) + 1 vật cosmetic lần đầu | `quest-reward` | giống nhau mọi số bé |
| công tắc cổng, 3 đèn trụ | vật thể trong ván | 2 vai |

### 7.2 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-10-1 | dữ liệu | nạp (vitest `src/content/coopQuests.test.ts`) | **đúng 1** nhiệm vụ đội vùng Rừng, id mới, `kind: 'side'`, bước chỉ gồm `role` (Giữ Cửa, Thắp Đèn; `st_role`, `mark` = `hold_door` và `light`, 2 bước song song, `target` 1 và 3); **không** dùng `together`; gắn cờ `coopQuests`; qua zod | AC-092-8-1; PD-610, PD-614 |
| AC-E2-10-2 | 2 bé cùng đội, mọi máy có `coop` | một bé giữ công tắc cổng, bé kia bật đủ 3 đèn trụ | cổng mở; nhiệm vụ hoàn thành (e2e `coop_forest.spec.ts`, 2 ghế) | AC-092-8-2 |
| AC-E2-10-3 | 1 bé (hoặc có máy cũ trong phòng) | làm nhiệm vụ | **dạng một người**: giữ công tắc rồi tự bật 3 đèn lần lượt; hoàn thành được; không kẹt | AC-092-8-3 |
| AC-E2-10-4 | hoàn thành ở 1, 2, 3 bé | so thưởng | EXP / vàng / vật **giống nhau từng đơn vị**; thưởng EXP / vàng / danh hiệu chỉ nhận **lần đầu xong**; = `reward` hợp đồng Trung bình cùng vùng và cấp; kèm **1 vật cosmetic** không sức mạnh, nhận lần đầu, **không** vào `KEEPSAKES`; Chiến lực trước / sau cosmetic bằng nhau; **không** phạt chơi một mình | AC-092-8-4; PD-528 |
| AC-E2-10-5 | vùng Rừng đã mở | xem Nhật ký | nhiệm vụ **mở khi vùng Rừng đã mở** (không cần boss); làm lại được, **không** giới hạn lượt, **không** đếm ngược; làm lại **không** cộng EXP / vàng / danh hiệu, **không** phạt, **không** báo lỗi đỏ (bảng thưởng ẩn dòng EXP / vàng) | PD-528; PD-616 |
| AC-E2-10-6 | `coopQuests` tắt | mở Nhật ký | **không** thấy nhiệm vụ này | AC-092-8-5 |
| AC-E2-10-7 | mọi lời thoại | quét | trường thoại rỗng / T.B.D; chỉ nguyên văn kịch bản khi có; chữ hiển thị 100 % tiếng Việt | AC-092-8-6 |
| AC-E2-10-8 | nhiệm vụ | quét | không đếm ngược, không phạt thất bại ngoài hồi sinh sẵn có, không streak, không xếp hạng, không ô nhập chữ | FC-092-8-7 |
| AC-E2-10-9 | 3 khổ, 2 bé | vào ván | dấu vai (Giữ Cửa / Thắp Đèn) hiện bằng icon; không cuộn dọc; không che nút chiêu / joystick | AC-092-9-6 (cùng luật); AC-092-7-8 |
| AC-E2-10-10 | thẻ nhiệm vụ đội trong bảng 3 cột | chạy bộ E1-4 | qua đủ AC-E1-4-* (📍 nơi, 🧑 người giao nếu có, 🎁 thưởng, bước), **một ngoại lệ (PD-619): ô 🎁 chỉ icon, không in số EXP / vàng** (thưởng tính theo cấp của bé; số 40/39 trong JSON không được in; D1 AC-E1-4-7 ghi cùng ngoại lệ); golden không đổi (dữ liệu + `coopQuests` tắt) | D1 E1-4; EST (cột "dữ liệu") |

### 7.3 Ca biên
Một bé rớt mạng giữa nhiệm vụ: theo AC-E2-9-7. Bé thứ 3 vào đội (Rừng có 2 vai): câu Q6. Không làm: lời thoại; vai mới; phần thưởng khác PD-528.

---

## 8. E2-11 · US-092-9 "Xe Mỏ Hộ Tống": CẮT sang 0.9.4 (PD-568)

**Không làm ở 0.9.3.** PD-568 (Jarvis CHẤP NHẬN, K410-DONE): cắt US-092-18 và US-092-9 sang 0.9.4; EST §6.2 giữ khung E2-9 + Rừng E2-10 + huy hiệu E2-13 là "đủ một nhiệm vụ đội chạy trọn". Toàn bộ AC-092-9-1…7 và FC-092-9-7 **giữ nguyên văn** cho 0.9.4, **không viết / chạy TC ở 0.9.3**. Chỉ giữ 2 AC để 0.9.3 không rò phần cắt.

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-11-1 | `coopQuests` bật, vùng Mỏ Pha Lê | quét dữ liệu quest đội | **không** có nhiệm vụ đội vùng `crystal_mine` (chỉ có Rừng); không bước `rotate` + `escort` + `role` nào gắn cờ `coopQuests` | PD-568 |
| AC-E2-11-2 | Nhật ký ở Mỏ Pha Lê, cờ bật | xem | **không** hiện "Xe Mỏ Hộ Tống"; mọi AC-092-9-* **không** chạy ở 0.9.3 (đánh dấu "hoãn 0.9.4", không tính Fail) | PD-568 |

Hai vai **Dẫn Đường** / **Canh Gác** (PD-520) vẫn nằm trong bảng ánh xạ huy hiệu (PD-527 "4 huy hiệu") nhưng **không xuất hiện** ở 0.9.3 (chưa có nhiệm vụ Mỏ): xem AC-E2-13-8.

---

## 9. E2-12 · US-092-18 Thử Đội co-op + DR-17: CẮT sang 0.9.4 (PD-568), xung đột mốc 30 với 4a

**Không làm ở 0.9.3.** AC-092-18-1…7 và FC-092-18-7 giữ nguyên văn cho 0.9.4; **DR-17** (sảnh co-op mất mạng: wifi gạch + ↻) đi theo sang 0.9.4 (PD-568, Jarvis chấp nhận). Không viết / chạy TC ở 0.9.3.

**Xung đột đã có quyết định (PD-568 + EST R3 + US-093-4a):**

| Bên | Nội dung | Hệ quả ở 0.9.3 |
|---|---|---|
| US-092-18 | 3 quest Thử Đội (`TL-*-30`, "Giữ cổng một mình") có **dạng co-op** dùng `together` / `role` | **Không làm** |
| US-093-4a (PD-551, PD-570) | mốc 30 `TL-*-30` = đợt quái canh + **boss tinh anh Rắn Độc Sương** ở `mist_swamp`; nhãn "Giữ cổng một mình" **bị thay** | **Thắng ở 0.9.3** (E2-5) |
| Hậu quả | "Thử Đội" cũ (quest cấp 30 đánh quái một mình) **không còn** ở 0.9.3; tổ 2–6 bé chưa có Thử Đội co-op (PD-568) | `TL-*-30` chỉ có dạng một người (đợt quái + boss tinh anh; đội đánh theo luật chiến đấu có sẵn) |

PD đã trả lời "cái gì thắng ở 0.9.3" nhưng **chưa trả lời** dạng co-op của mốc 30 khi 0.9.4 đưa nó trở lại (R3: phải viết lại thành "boss tinh anh đánh chung" hay giữ `together` / `role`). **Không tự quyết**: câu Q1 cho Mia. Mặc định: 0.9.4 viết lại US-092-18 thành "boss tinh anh đánh chung, mỗi bé một vai", không quay lại "Giữ cổng một mình".

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-12-1 | `talentQuests.json` sau E2-5 | quét `TL-*-30` | **không** có bước `together` / `role`; `gate.story` của T3 không đổi; mở T3 chỉ qua hạ boss tinh anh (AC-E2-5-1, -2) | PD-568; PD-551 |
| AC-E2-12-2 | `coopQuests` bật, đội ≥ 2 bé thật, mọi máy có `coop` | làm `TL-*-30` | chạy **dạng một người / đội đánh chung theo luật chiến đấu có sẵn**; không treo; mốc 30 **+3** điểm cho **từng bé** hạ boss (cờ `story:TL-…` theo bé, B2 của EST) | PD-568; PD-559 |
| AC-E2-12-3 | sảnh co-op (DR-17) | xem | **không** có biểu tượng wifi gạch + ↻ mới ở 0.9.3 (DR-17 hoãn 0.9.4); sảnh giữ như 0.9.2 | PD-568; PD-563 (DR-17 gộp Thử Đội) |

---

## 10. E2-13 · US-092-10: huy hiệu vai ở bảng kết trận

**Phạm vi:** UI bảng kết trận (EST E2-13, 1,5 agent-ngày; chờ E2-10). **Ngoài phạm vi:** lưu huy hiệu, điểm, xếp hạng, huy hiệu thứ 5. Chỉ hiện ở **bảng kết trận** khi nhiệm vụ đội có **≥ 2 bé thật**.

### 10.1 Ma trận data × UI
| Dữ liệu | UI | Ghi chú |
|---|---|---|
| vai gán lúc vào nhiệm vụ (PD-527) | `role-badge` (icon + chữ ngắn) | mỗi bé đúng 1 |
| bảng ánh xạ vai → huy hiệu (dữ liệu, 4 huy hiệu: Giữ Cửa, Thắp Đèn, Dẫn Đường, Canh Gác) | icon theo SPEC-093-D2 §5d: ✋ Giữ Cửa · 💡 Thắp Đèn · 🚩 Dẫn Đường · 👀 Canh Gác | không huy hiệu thứ 5 |
| số bé thật trong nhiệm vụ | hiện / không hiện | < 2 ⇒ không hiện |

### 10.2 AC

| Mã | Given | When | Then (kiểm bằng máy) | Nguồn |
|---|---|---|---|---|
| AC-E2-13-1 | nhiệm vụ đội kết thúc, ≥ 2 bé thật | hiện bảng kết trận | **mỗi** bé có đúng **1** `role-badge` (icon + chữ ≤ 2 từ); không bé nào thiếu; e2e 2 ghế `coop_badge.spec.ts` | AC-092-10-1 |
| AC-E2-13-2 | bảng ánh xạ | đọc dữ liệu | nằm **trong dữ liệu** (không mã cứng); **huy hiệu = huy hiệu của vai gán lúc vào**; đổi vai giữa chừng (vai gộp khi bạn rớt) lấy **vai giữ lâu nhất**, hòa thì vai gán lúc đầu; **huy hiệu mặc định = vai gán lúc đầu**, luôn có; **không** huy hiệu thứ 5 | AC-092-10-2; PD-527 |
| AC-E2-13-3 | nhiệm vụ đội làm **một mình** | kết | **không** hiện huy hiệu (chỉ khi ≥ 2 bé thật); thưởng không đổi | AC-092-10-3 |
| AC-E2-13-4 | bảng kết trận | quét | không điểm số, không thứ hạng "1-2-3", không "thua" / MVP, không so sánh bé với nhau (regex chữ + số xếp hạng = 0) | AC-092-10-4 |
| AC-E2-13-5 | 3 khổ | mở bảng | không cuộn dọc; nút ≥ 44; icon trước chữ trong thứ tự DOM; trong `sa21`; `reduceMotion` bật thì **không** nhấp nháy | AC-092-10-5 |
| AC-E2-13-6 | sau trận, ≥ 2 bé thật | đọc save (`CharacterRecord`, hồ sơ) | **không** có trường lưu huy hiệu (diff save = rỗng); không dữ liệu cá nhân, không bảng xếp hạng toàn cầu | FC-092-10-6; G9 |
| AC-E2-13-7 | huy hiệu | tìm ở màn khác (Balo, Hồ sơ, Làng) | **không** hiện ở nơi nào ngoài bảng kết trận | G9 |
| AC-E2-13-8 | dữ liệu 0.9.3 | quét | huy hiệu **Dẫn Đường / Canh Gác** có trong bảng dữ liệu nhưng **không bé nào nhận** ở 0.9.3 (chưa có nhiệm vụ Mỏ; AC-E2-11-1) | PD-568; PD-527 |
| AC-E2-13-9 | `coopQuests` tắt | chơi | không có nhiệm vụ đội, không có huy hiệu; golden không đổi | AC-092-1-1 |

### 10.3 Ca biên
Đội 3 bé trong nhiệm vụ Rừng (2 vai): câu Q6. Bé rớt mạng giữa nhiệm vụ: nhận huy hiệu theo PD-527 (vai giữ lâu nhất). Không làm: lưu huy hiệu; bảng xếp hạng.

---

## 11. Câu hỏi mở (người quyết; mặc định đang dùng, PO ký Default-in-force, không chặn thẻ nào)

| Q | Thẻ | Câu hỏi (nghĩa thường) | Người quyết | Mặc định đang dùng | Nếu đổi |
|---|---|---|---|---|---|
| **Q1** | E2-12 | Khi 0.9.4 đưa Thử Đội co-op trở lại: mốc 30 là **boss tinh anh Rắn Độc Sương đánh chung** hay vẫn bước `together` / `role` như US-092-18? (PD-568 chỉ cắt, chưa chọn dạng) | **Mia** | viết lại US-092-18 thành "boss tinh anh đánh chung, mỗi bé một vai" | BA viết lại AC-092-18 ở 0.9.4 |
| **Q2** | E2-7 | Vật **Bất tử**: US-093-7 / Harry nêu **20 s**, mã live (`buffs.ts` `invincible`) là **30 s** | **Mia** | giữ **30 s** (đã live 0.9.2); AC-E2-7-6 không ghi con số | đổi dữ liệu 20 s, thêm 1 AC số |
| **Q3** | E2-7 | US-093-7 nói cờ `BUFF_PROP_LIVE` + `buffProps.json` + "màn thắng ghi phần thưởng nhận được"; mã không có hai thứ đầu (cờ thật `buffDrops`) và AC gốc không có AC cho màn thắng | **Mia** | D2 bám mã thật (AC-E2-7-9); màn thắng chỉ hồi quy 0.9.2; **không** AC mới | thêm AC màn thắng (S, FE) |
| **Q4** | E2-5 | Số EXP / vàng thưởng của 12 quest thử luyện ("≈ 1 hợp đồng Dễ cùng cấp, vàng ≈ 50 %"): lấy từ đâu | **Mia** | công thức `quests.json` `reward` × `difficulties.easy` (EXP) và 50 % (vàng), QC đo | Mia đưa bảng số |
| **Q5** | E2-5 | Tổ ≥ 2 bé trong Thử Luyện: "chết" = **thua màn** theo luồng thua có sẵn, hay từng bé ngã? | **Mia** | **ĐÃ TRẢ LỜI (PD-620):** tổ không vào Thử Luyện; thua ở tổ theo luồng đội có sẵn (về điểm an toàn, không về Làng, không đặt lại tiến độ quest), ngã vẫn được đỡ; «về Làng, tiến độ về 0» chỉ khi một mình (AC-E2-5-8) | không còn mở |
| **Q6** | E2-10 / 13 | Nhiệm vụ Rừng có **2 vai**; ván cho tới **3 bé**. Bé thứ 3 vai gì, huy hiệu gì? | **Mia** | bé thứ 3 nhận vai gán xoay vòng theo thứ tự ghế (Giữ Cửa, Thắp Đèn, Giữ Cửa); huy hiệu = vai đó | thêm vai thứ 3 = đổi dữ liệu Rừng |
| **Q7** | E2-5 | `earnLive` tắt: dữ liệu mới của 4a (boss ở mốc 20 / 30) vẫn có, cờ chỉ điều khiển **điểm + hộp cảnh báo**? | **Mia** (0.9.2; PD-576 đã nói "4a dời thì ngân sách 8") | đúng như vậy | tách thêm cờ dữ liệu quest |
| **Q8** | E2-6 | Nút nhỏ có `powerDelta = 0`: hiện "▲ +0" (theo chữ AC-093-5-1) hay ẩn dải? | **Dom** | hiện theo AC gốc | ẩn: sửa AC-E2-6-3 |
| **D1** | E2-3 | testid tab Trấn Phái: `talent-tab` hay `talent-lane-*` | **Dom** | **ĐÃ TRẢ LỜI (TRAN-PHAI-RING v1.00 §9):** bỏ `talent-tab[data-branch]`; vòng `talent-ring` + `talent-node-<id>` + `talent-detail`; Dom giữ tên khi vẽ v1.01; AC-E2-3-1, -2, -4, -6, -22 đã ghi | — |
| **D2** | E2-3 | "Chạm lần 2 = mua" (TRAN-PHAI mục 7) hay giữ nút `talent-buy` của 0.9.2 | **Dom** | cả hai cùng gọi một lệnh | chỉ một đường: sửa AC-E2-3-8 |
| **D8** (mới, K-470) | E2-3 | RING §5a có 5 nhóm hình (owned / ex / lock / none / can), Ben B3 chốt 7 giá trị `data-state` (owned / can / level / quest / prev / points / excl): giữ cả hai? | **Dom** | 7 giá trị là `data-state` (map 1-1 từ domain); 5 nhóm chỉ là cách vẽ | dùng 5 giá trị: sửa AC-E2-3-9 và `talentModel.ts` |
| **D9** (mới, K-478) | E2-3 | `data-kind` = `major` / `minor` (AC-E2-3-5, -6 và testid §2) không có trong RING §9 (chỉ `data-cost`, `data-type` L / F / V / H, `data-class`): thêm vào RING? | **Dom** | giữ `data-kind` trong AC (cỡ hitbox 56 / 44 cần phân biệt; suy từ `aria-label` "lớn/nhỏ" nếu RING không thêm) | Dom thêm `data-kind` vào RING §9; nếu không: AC-E2-3-5 đo theo `data-cost` và bỏ `data-kind` |
| **D10** (mới, K-478) | E2-3 | RING §7: thiếu Thử Luyện + thiếu cấp cùng "🔒 + 👑", thiếu nút trước "⬅ + icon nút trước"; AC-E2-3-13 tách 6 `data-reason` icon 📜 / 🔒 / ◆ / ⛓ / 🚫 / 🏘: Dom đổi RING §5a, §7 theo AC? | **Dom** | giữ AC (mỗi `data-reason` một icon đầu, kiểm được bằng máy; 🔒 + 👑 vẫn vẽ ở bảng chi tiết, icon đầu của `talent-reject` theo AC) | Dom sửa RING §7: thêm hàng thiếu Thử Luyện 📜, thiếu nút trước ⛓ (+ icon nút trước), hết điểm ◆ ✖ |
| **D11** (mới, K-478) | E2-3 | `aria-label` RING §5 ("<tên>, <giá> điểm"; "Điểm Trấn Phái còn N trên 12") khác AC-E2-3-6, -18 ("<tên> · <lớn/nhỏ> · <trạng thái> · giá <n>"; "đã dùng X trên N, còn Y điểm mở được") | **Dom** | giữ AC (đủ loại + trạng thái cho trình đọc; N theo AC-E2-3-15 / -16, không cố định 12) | Dom sửa RING §5 cho khớp AC |
| **D12** (mới, K-478) | E2-3 | RING §5a đặt tên 5 nhóm vẽ `ex` / `lock` / `none` trùng chữ với giá trị `data-state` (domain 7 giá trị): đổi tên cột RING? | **Dom** | giữ AC-E2-3-9 (7 giá trị; 5 nhóm là cách vẽ); Dev đọc AC | Dom đổi tên 5 nhóm (vd. `v-owned`, `v-excl`, `v-gate`, `v-dim`, `v-can`) cho khỏi nhầm |
| **D3** | E2-6 | Bảng icon ↔ khoá cho `talent-stat-row` (⏳ 💥 ◎ …) và cách hiện "trước" của chiêu **mới** (chưa có trước) | **Dom** | ⏳ `cooldownMs` / `cdr`, 💥 `burstMul` / sát thương, ◎ `range` / `radius` / `rangeTiles` / `widthTiles`; chiêu mới chỉ hiện số "sau" | sửa AC-E2-6-6, -7 |
| **D4** | E2-6 | Dải ▲ Chiến lực: vị trí, hiện bao lâu; cue âm nào của bộ có sẵn | **Dom** | hiện tới khi mua tiếp / đổi tab; cue mở khoá có sẵn | thêm số ms vào AC-E2-6-3 |
| **D5** | E2-8 | "Khung chọn màn phụ / boss" ở những chỗ nào; nhãn hiếm 🎒 lấy từ đâu | **Dom** | cửa `quest-door-*` đích màn phụ / boss; nhãn = hiếm cao nhất có thể rơi theo bảng (màu viền chip) | thêm vị trí: AC-E2-8-1 mở rộng |
| **D6** | E2-5 | Hình boss trong ván = **hình tinh anh có sẵn** của vùng (chỉ đổi tên), icon 🐅⚔ … chỉ ở hộp cảnh báo | **Dom** | đúng như vậy (không vẽ boss mới) | Dom vẽ hình: thêm việc ngoài EST |
| **D7** | E2-9 / 13 | Icon 4 vai (`role-mark`) và 4 huy hiệu; vị trí không đè joystick | **Dom** | **Đã chốt** SPEC-093-D2 v1.01 §5d: ✋ Giữ Cửa · 💡 Thắp Đèn · 🚩 Dẫn Đường · 👀 Canh Gác | đổi icon bằng dữ liệu |
| **B1** | E2-5 | Khoá tên boss ở stage `elite`: dùng `label` hay thêm `bossName` vào zod | **Ben** | **ĐÃ TRẢ LỜI (REVIEW-TP-POE v1.01 §7):** thêm `bossName` tuỳ chọn; `label` là câu "Hạ …"; AC-E2-5-3 đã ghi | — |
| **B2** | E2-9 | Cờ `coop` trong `hello.f` và `WorldOptions.coopQuests`; chỉ **thêm** cờ, `PROTOCOL_VERSION` giữ | **Ben** | **ĐÃ TRẢ LỜI (§7):** `COOP_FLAG = 'coop'`, host bật khi mọi ghế có cờ, `PROTOCOL_VERSION` 6; AC-E2-9-8 đã ghi | — |
| **B3** | E2-3 | `TierState 'lock'` của `talentModel.ts` (= cấp) trùng chữ với `lock` domain (= loại trừ) | **Ben** | **ĐÃ TRẢ LỜI (§7):** `TierState` = `owned / can / level / quest / prev / points / excl` (map 1-1 từ `TalentState`); AC-E2-3-9 đã ghi | — |
| **B4** | E2-9 | K-441 (chiêu phụ) có chạm `src/sim` không | **Ben** | **ĐÃ TRẢ LỜI (§7):** không (chỉ test `lanesMinor.test.ts`); E2-9 → E2-2R nối đuôi; mục 0.3 / 0.4 và AC-E2-9-14 đã ghi | — |

Hai câu trong D1 của DEVREADY-093-D1 (Q10, Q12, Q13) do Mia xử lý ở K-446, **không** lặp ở đây.

## 12. Bảng tổng số AC theo thẻ và độ phủ

| Thẻ | AC mới (D2) | Mã | AC gốc kế thừa (bảng đối chiếu) | Đã phủ |
|---|---|---|---|---|
| E2-3 | **22** | AC-E2-3-1…22 | AC-TP-2 → -1; AC-TP-4 → -11, -14; AC-TP-5 → -15, -16; AC-TP-6 → -13; AC-TP-7 → -19; AC-TP-10 → -1…-6, -10; AC-TP-17 → -16; AC-TP-19 → -1. **Ngoài D2** (thẻ R của Ben, REVIEW-TP-POE §8): AC-TP-12 (E2-7R, đo QC), AC-TP-16 (E2-6R quy đổi save), AC-TP-18 (E2-4R VŨ KHÍ + HỖ TRỢ) viết ở DEVREADY của thẻ R, không thêm AC vào D2 | 4/4 AC-TP giao diện + 3 AC-TP cấu trúc / điểm ở phần UI **[chờ Harry duyệt H-49]** |
| E2-5 | **15** | AC-E2-5-1…15 | AC-093-4a-1 → -1; 4a-2 → -2; 4a-3 → -5; 4a-4 → -6; 4a-5 → -8; 4a-6 → -9, -10; 4a-7 → -10, -11; 4a-8 → -12; 4a-9 → -3, -13; 4a-10 → -14, -15 | 10/10 + 5 AC mới (tên, thưởng, nhãn) |
| E2-6 | **12** | AC-E2-6-1…12 | AC-093-5-1 → -1…-3; 5-2 → -4…-7; 5-3 → -8, -10; 5-4 → -9; 5-5 → -12 | 5/5 |
| E2-7 | **9** | AC-E2-7-1…9 | AC-093-7-1 → -9; 7-2 → không áp (Q3); 7-4 → -5; 7-5 → -6; 7-6 → -1…-4; 7-7 → -7; 7-8 → -8; 7-3 bỏ (PD-569) | 6/8 (7-2 không áp, 7-3 bỏ) |
| E2-8 | **10** | AC-E2-8-1…10 | AC-093-8-5 → -1…-5; 8-6 → -6; 8-7 → -7 | 3/3 |
| E2-9 | **15** | AC-E2-9-1…15 | AC-092-1-2, -4, -5, FC-6; 092-7-1…9; FC-092-7-10 | 15/15 |
| E2-10 | **10** | AC-E2-10-1…10 | AC-092-8-1…6; FC-092-8-7; PD-528 | 7/7 + 3 mới (mở / thưởng, bảng 3 cột) |
| E2-11 | **2** | AC-E2-11-1…2 | AC-092-9-1…7 **hoãn 0.9.4** | chặn rò |
| E2-12 | **3** | AC-E2-12-1…3 | AC-092-18-1…7 **hoãn 0.9.4**; DR-17 hoãn | chặn rò |
| E2-13 | **9** | AC-E2-13-1…9 | AC-092-10-1…5; FC-092-10-6 | 6/6 |
| | **Cộng 107** | | | |

**DoR (BA tự soát):** mỗi AC có nguồn (US / PD / EST mục) ✔ · số đo + 3 khổ + ≥ 44 px + giảm chuyển động ở mọi AC giao diện ✔ · testid là đề xuất, Dom chốt (K-443) ✔ · đã chỉ rõ phần xong ở đợt 1, K-425/429/436 và K-441 đang làm (mục 0.3) ✔ · câu mở có người quyết + mặc định (mục 11) ✔ · 2 thẻ cắt (E2-11, E2-12) chỉ còn AC chặn rò, AC gốc giữ cho 0.9.4 ✔ · không thêm tính năng ngoài PLAN / EST / US ✔.
**Ước phát sinh so EST:** E2-3 **+1,0 → 3,0 "E2-3R"** theo Ben (REVIEW-TP-POE §8 thẻ 6: vẽ cây từ dữ liệu; rủi ro: đổi selector 56 e2e; chờ RING v1.01); E2-7 −0,5 (phần lớn đã ra 0.9.2, còn đo + khớp tài liệu) — đề xuất cho Ben, BA không tự đổi EST.

## Tư duy phía sau
Nguồn: 8 tài liệu 30/12 trên `origin/docs/us-093` + DECISIONS K410…K443 + mã `origin/release/0.9.3` (`talentTab.tsx`, `talentModel.ts`, `talentQuests.json`, `HudScene.ts` phần buff, `buffs.ts`, `buffIcons.ts`, `questBoard.tsx`; `git grep coop` rỗng). Chọn: giữ mã AC gốc ở cột Nguồn thay vì chép lại cả US-092 (tránh hai bản sự thật); với thẻ đã cắt (E2-11, 12) chỉ viết AC chặn rò vì PD-568 đã quyết, không tự viết lại Thử Đội co-op; lệch mã ↔ US (Bất tử 30 s / 20 s, `BUFF_PROP_LIVE`, tinh anh 1,3–1,5 / 1,2) đưa thành câu mở thay vì chọn một phía. Giả định: testid và khoá sự kiện (`talentUnlocked`, `bossName`, `hello.f.coop`) là hint; "chết" ở tổ nhiều bé = thua màn theo luồng sẵn có; ngưỡng ảnh 1 % chỉ là gợi ý cho QC. Độ tin cậy 80 %: chưa chạy test nào, "đã xong" dựa trên đọc commit và DECISIONS, E2-6 / E2-8 phụ thuộc SPEC-093-D2 của Dom.

**AC đổi chữ v1.04 → v1.05** (cho QC June sửa TC tương ứng; cũ → mới):

| AC | Cũ (v1.04) | Mới (v1.05) | Căn cứ | TC cần sửa |
|---|---|---|---|---|
| AC-E2-5-8 | đang làm quest thử luyện, thua màn theo luồng thua có sẵn → về Làng, `progress` về 0 (không nêu một mình hay tổ) | + «**khi chơi một mình**»; + tổ không vào Thử Luyện; thua ở tổ theo luồng đội có sẵn: về điểm an toàn, không về Làng, không đặt lại tiến độ, 0 mất đồ / vàng, cờ và `earned` không đổi | PD-620 (PO-DECISIONS v1.59) | TC-093-D2-X-2 (June đang sửa Expected theo PD-620): tổ không vào Thử Luyện qua UI; ván giả lập thua ở tổ → về điểm an toàn |
| §9 Q5 | câu hỏi mở cho Mia | đã trả lời theo PD-620; không còn mở | PD-620 | không |

**AC đổi chữ v1.03 → v1.04** (cho QC June sửa TC tương ứng; cũ → mới):

| AC | Cũ (v1.03) | Mới (v1.04) | Căn cứ | TC cần sửa |
|---|---|---|---|---|
| AC-E2-10-10 | qua đủ AC-E1-4-* (📍, 🧑, 🎁 thưởng, bước): không ngoại lệ | + ô 🎁 **chỉ icon, không in số EXP / vàng** (thưởng tính theo cấp bé); một ngoại lệ so với E1-4 | PD-619 | TC-093-D2-10-10: thẻ có 🎁, không có `⭐` / `🪙` |
| D1 AC-E1-4-7 (tệp `DEVREADY-093-D1.md` v1.03) | quest có `exp` / `gold` hiện `⭐` / `🪙`; quest có `grants` thêm 🎁 | + ngoại lệ: thẻ quest đội («Hai Đèn») chỉ 1 icon 🎁, không `⭐` / `🪙` | PD-619 | TC thẻ quest thường giữ; TC thẻ quest đội: ngược lại (có 🎁, thiếu ⭐ / 🪙) |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-30 | PD-620: AC-E2-5-8 thêm «khi chơi một mình» cho «về Làng, tiến độ về 0»; thêm tổ không vào Thử Luyện, thua ở tổ về điểm an toàn theo luồng đội (không về Làng, không đặt lại tiến độ); mục 9 Q5 ghi đã trả lời. +2 dòng bảng "AC đổi chữ v1.04 → v1.05" cho June. Tổng AC không đổi, không đổi mã | (BA) Celine (BA-1), K-251230-502 |
| v1.04 | 2026-12-30 | PD-619: AC-E2-10-10 ghi "ô 🎁 chỉ icon, không in số EXP / vàng"; ngoại lệ tương ứng ở D1 AC-E1-4-7 (D1 lên v1.03). +2 dòng bảng "AC đổi chữ v1.03 → v1.04" cho June. Không đổi phạm vi, không đổi mã | (BA) Celine (BA-1), K-251230-493 |
| v1.03 | 2026-12-30 | Sửa chữ, không đổi phạm vi: (1) AC-E2-8-10 "42 ca" → **8/8** (số đo được, Tiara B-2); (2) AC-E2-5-10 nói rõ cách đếm "≤ 12 từ" (Tiara B-2); (3) AC-E2-10-4 / -5: thưởng chỉ lần đầu, làm lại không cộng (PD-616); (4) D7 + §10.1: icon 4 vai chốt ✋ 💡 🚩 👀 (SPEC-093-D2 v1.01 §5d). Bảng "AC đổi chữ" cho QC ở cuối tệp | (BA) Celine (BA-1), K-251230-482 |
| v1.02 | 2026-12-30 | Sửa lệch nguồn (PD > RING > AC cũ): (1) ⭐ → ◆ cho điểm Trấn Phái (PD-598) ở AC-E2-3-7, -9, -13 và ma trận §1.1; (2) chọn bên AC cho icon từ chối, `aria-label`, `data-kind`, tên 5 nhóm vẽ, danh sách DQ D9–D12 cho Dom (không sửa RING); (3) PD-610 / PD-614: AC-E2-10-1 `together` → `role` (và Phạm vi §7). Bảng đổi v1.01 → v1.02 bên dưới | (BA) Celine (BA-1), K-251230-478 |
| v1.01 | 2026-12-30 | Cập nhật theo cây Trấn Phái mới (TRAN-PHAI v1.07, PD-590..609; RING v1.00; REVIEW-TP-POE v1.01 §7). Không thêm AC (vẫn 107); AC thuộc cây đánh dấu chờ Harry duyệt H-49. Bảng đổi AC bên dưới | (BA) Celine (BA-1), K-251230-470 |
| v1.00 | 2026-12-30 | Bản đầu: 10 thẻ đợt 2 (E2-3, 5, 6, 7, 8, 9, 10, 11, 12, 13) thành Dev-Ready, 107 AC (22 / 15 / 12 / 9 / 10 / 15 / 10 / 2 / 3 / 9), ma trận data × UI, testid đề xuất, phần đã xong ở đợt 1 / K-425 / K-429 / K-436 và K-441 đang làm, E2-11 và E2-12 cắt theo PD-568, 19 câu mở cho Mia / Dom / Ben; thẻ K-251230-442 | (BA) Celine (BA-1) |

**Bảng đổi AC v1.00 → v1.01** (cũ → mới; `H-49` = chờ Harry duyệt):

| AC | Cũ (v1.00) | Mới (v1.01) | Căn cứ | H-49 |
|---|---|---|---|---|
| AC-E2-3-1 | 4 `talent-tab` theo `branches` | 1 `talent-ring`; số nút = 16 / 16 / 14; 0 `talent-tab`; 0 cây Sát Thủ / Người Gọi Thú / Dược Sĩ | AC-TP-2, -10, -19; RING §9 | có |
| AC-E2-3-2 | tab ≥ 48 × 44, trong `sa21` | `talent-ring` + mọi nút trong `sa21`, 0 nút ngoài khung | RING §10 | có |
| AC-E2-3-3 | tab của Lối đang chọn `aria-selected` | `talent-detail` chọn sẵn nút `can` đầu (không có thì `owned` đầu); không đổi Lối | RING bảng chi tiết | có |
| AC-E2-3-4 | 4 hướng, 36 ca, ≤ 7 nút / hướng | 3 nghề × 3 khổ = 9 ca, đủ 16 / 16 / 14 nút, không giao hitbox | AC-TP-10, AC-093-4b-7 | có |
| AC-E2-3-6 | đọc `innerText` của `talent-tree` | đọc `talent-ring` | RING §9 | có |
| AC-E2-3-9 | `data-state` 7 giá trị, chữ `lock` còn nghĩa cấp | 7 giá trị chốt theo B3 (owned / can / level / quest / prev / points / excl); 5 nhóm RING = cách vẽ (D8) | B3 (Ben) | có (D8) |
| AC-E2-3-12 | tab nhánh phụ đối `data-excl`, opacity ≤ 0.6 | các nút còn lại của rẽ `excl` + 🚫, vẫn hiện | RING §5a; L6 | có |
| AC-E2-3-14 | cặp nút nhỏ rẽ T2 của 1 Lối | bộ rẽ bất kỳ (2 hoặc 3 nút, từ Tâm hoặc cuối chuỗi) | L6 | có |
| AC-E2-3-16 | tổng = `max(2k, spent)` | `earned(k)` = 0 / 2 / 5 / 8 / 12 | L3; AC-TP-17 | có |
| AC-E2-3-17 | `unowned` mọi nhánh, mọi kind | thêm "giá 1 / 2 / 3", mỗi bộ rẽ tính 1 nút | L2 | có |
| AC-E2-3-20 | chạm giữa 4 tab | chạm giữa các nút | RING §9 | có |
| AC-E2-3-22 | selector `talent-tab[data-lane-id]` | `talent-ring` + `talent-node-<id>` | D1 trả lời | có |
| AC-E2-5-3 | khoá tên chưa chốt (B1 mở) | `bossName` tuỳ chọn trong `StoryStageSchema`; không chép sang `QuestPlan` | B1 (Ben) | không |
| AC-E2-5-5 | +2 mỗi mốc, `earned = 8` | +2 / +3 / +3 / +4, `earned = 12` | L3; REVIEW-TP-POE §8 (a) | có |
| AC-E2-5-11 | icon 🎁 +2 | 🎁 +n (2 / 3 / 3 / 4) từ domain | L3; REVIEW-TP-POE §8 (a) | có |
| AC-E2-5-13 | tên nút T3, T4 của mọi nghề | mọi tên nút 3 cây (46 tên) | mục 7 | có |
| AC-E2-5-14 | "không +2" | "không cộng điểm Trấn Phái" (earnLive tắt = 8 như 0.9.2, giữ) | PD-576 | không |
| AC-E2-9-8 | cờ `coop` tên Dev-confirm | `COOP_FLAG = 'coop'`; host bật khi mọi ghế có cờ; `PROTOCOL_VERSION` 6 | B2 (Ben) | không |
| AC-E2-9-14 | không chạy cùng thẻ chạm `src/sim` | thêm E2-9 → E2-2R nối đuôi | B4 (Ben) | không |
| AC-E2-12-2 | mốc 30 +2 điểm | mốc 30 +3 điểm | L3 | có |
| AC-093-4b-7 (gốc, US-093-HARRY-1229) | tab hướng D2 | map vào AC-E2-3-4, -5, -6 trên `talent-ring` / `talent-node-<id>` (không cuộn dọc, ≥ 44 px, tên hiện khi chạm) | RING §9 | có |
| AC-TP-12 / -16 / -17 / -18 / -19 | (mục 9 v1.07 Mia) | -17 → AC-E2-3-16, AC-E2-5-5; -19 → AC-E2-3-1; -12, -16, -18 ngoài D2 (thẻ E2-7R / E2-6R / E2-4R của Ben) | v1.07 mục 9, 10 | có |

**Bảng đổi v1.01 → v1.02** (cũ → mới; theo PD > RING > AC cũ):

| Chỗ | Cũ (v1.01) | Mới (v1.02) | Căn cứ / bên được chọn |
|---|---|---|---|
| AC-E2-3-7 | giá icon ⭐ × số | icon ◆ × số | PD-598 (thắng AC cũ); RING §5, §7 |
| AC-E2-3-9 | `points` (⭐ xám) | `points` (◆ xám) | PD-598 |
| AC-E2-3-13 | hết điểm `points` ⭐ | hết điểm `points` ◆; ghi rõ chọn 6 icon theo AC | PD-598 |
| §1.1 hàng `talentBuyCheck` | `points` ⭐ | `points` ◆; thêm ghi chú RING §7 / D10 | PD-598 |
| AC-E2-3-13 icon từ chối | AC 6 icon (📜 🔒 ⭐ ⛓ 🚫 🏘) ↔ RING §7 gộp 🔒 + 👑, ⬅ | **giữ AC (6 icon)**; lý do: mỗi `data-reason` (domain 6 giá trị) cần đúng 1 icon đầu kiểm được bằng máy, RING gộp hai lý do vào một icon; **D10 cho Dom** sửa RING | chọn AC; RING không đổi |
| AC-E2-3-6, -18 `aria-label` | AC ↔ RING §5 chữ khác | **giữ AC**; lý do: đủ loại + trạng thái, N theo AC-E2-3-15 / -16 (không cố định 12); **D11 cho Dom** | chọn AC |
| `data-kind` (AC-E2-3-5, -6, testid §2) | RING §9 không có | **giữ AC**; lý do: hitbox major 56 / minor 44 cần phân biệt; **D9 cho Dom** thêm vào RING | chọn AC |
| AC-E2-3-9 tên 5 nhóm vẽ | RING §5a `ex` / `lock` / `none` trùng chữ `data-state` | **giữ AC** (7 giá trị, 5 nhóm là cách vẽ; B3 của Ben); **D12 cho Dom** đổi tên cột | chọn AC + B3 |
| AC-E2-10-1 | bước chỉ gồm `together`, `light` | bước chỉ gồm `role` (Giữ Cửa, Thắp Đèn; `st_role`, `mark` `hold_door` / `light`, 2 bước song song); không dùng `together` | PD-610, PD-614 |
| §7 Phạm vi | bước `together` + `light` | hai bước `role` song song | PD-610 |
| US-092 AC-092-8-1 (tệp `US-092.md` v1.05) | bước chỉ gồm `together`, `light` | bước chỉ gồm `role` (Giữ Cửa, Thắp Đèn); không dùng `together`; cùng dòng "Kế hoạch" và G8 phần Rừng | PD-610, PD-614 |

**AC đổi chữ v1.02 → v1.03** (cho QC June sửa TC tương ứng; cũ → mới):

| AC | Cũ (v1.02) | Mới (v1.03) | Căn cứ | TC cần sửa |
|---|---|---|---|---|
| AC-E2-8-10 | **42/42** ca xanh | **8/8** ca xanh (đo thật; số ca đổi thì đếm lại) | RUN-093-D2-L1 mục 3 B-2 | TC-093-D2-8-10: bỏ "42", đối chiếu 8/8 |
| AC-E2-5-10 | chữ ≤ 12 từ (không nói đếm gì) | ≤ 12 từ trong **câu cảnh báo**, từ tiếng Việt cách nhau bằng dấu cách; không tính icon, tên boss / vùng, chữ 2 nút | RUN-093-D2-L1 B-2 (Pass*, 8 từ vs 16 từ) | TC-093-D2-5-10: ghi cách đếm; bỏ dấu Pass* |
| AC-E2-10-4 | thưởng giống nhau ở 1, 2, 3 bé | + thưởng EXP / vàng / danh hiệu chỉ **lần đầu xong** | PD-616 | TC-093-D2-10-4: kiểm lần đầu |
| AC-E2-10-5 | làm lại không giới hạn lượt, không đếm ngược | + làm lại **không** cộng EXP / vàng / danh hiệu, không phạt, không báo lỗi đỏ | PD-616 | TC-093-D2-10-5: thêm bước làm lại lần 2, thưởng không đổi |
| D7 / §10.1 | Giữ Cửa 🛡, Dẫn Đường 🧭, Canh Gác ⭐ (tạm) | ✋ Giữ Cửa · 💡 Thắp Đèn · 🚩 Dẫn Đường · 👀 Canh Gác (chốt) | SPEC-093-D2 v1.01 §5d (Dom 4699d8fb) | TC của AC-E2-9-11 / E2-13: icon mong đợi theo §5d |
| US-092 AC-092-8-4 (tệp `US-092.md` v1.06) | EXP / vàng / vật giống nhau | + nhận **lần đầu xong** | PD-616 | TC 092-8-4 nếu có |
