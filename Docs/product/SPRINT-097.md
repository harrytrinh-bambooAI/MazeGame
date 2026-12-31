# SPRINT-097 · Phạm vi sprint 0.9.7 (Mê Cung Ánh Sáng): nghề Dược Sĩ + Giáp Cỗ Máy / mở T4
Phiên bản: v1.05 · 2026-12-31 · Mia (PO-1) · thẻ K-251231-647, K-251231-661, K-251231-669, K-251231-742, K-251231-758, K-251231-771
Nguồn: `Docs/product/PO-DECISIONS.md` v1.73 (PD-636, 640..642, 647, 656..660 mới); `GAMEPLAY-NEXT-PLAN.md` v0.06 (Mục 0.2, 0B.1, 0B.2 Dược Sĩ, 3.3, 3.4, Mục 4 hàng Dược Sĩ, cây NGHỀ Dược Sĩ ~dòng 515, Giáp Cỗ Máy dòng 142); `TRAN-PHAI-ASCENDANCY.md` v1.07 (cây Dược Sĩ 13 nút, PD-604..609); `GAMEPLAY-NEXT-TECH.md` v1.04 (hàng Dược Sĩ, số cũ); `SPRINT-096.md` v1.00 (mẫu); `.claude/DECISIONS.md` dòng K-548..K-646 và 29/12 12:43 "HARRY-GIU-TIEN-DO" (đọc 31/12); mã nguồn `v0.9.6` (tag 49a957c2). Bản đã phát hành: 0.9.6 (Sát Thủ, ẩn sau `?cls2`).
Tất cả là chốt TẠM (Harry xem lại sau). Không thêm tính năng ngoài PLAN: chỉ xếp thẻ cho phạm vi Harry đã duyệt (PLAN-1.0-GO 29/12, dời số bản theo PD-636) và 4 thẻ backlog 0.9.7 đã có.

## 1. Mục tiêu sprint
Bé chọn được nghề **Dược Sĩ** (hệ Độc dược + Y dược), ẩn sau cờ riêng `?cls3` (cùng kiểu `?cls2` của Sát Thủ), chơi trọn từ Rừng tới Nhật Nguyệt một mình và chơi nhóm: ném bình, độc bám quái làm chậm + 💤, bình buff cho bạn (một mình thì buff chính mình), 3 vũ khí, 10 chiêu, 2 bộ đồ (Thầy Thuốc Đom Đóm, Pháp Chế Bong Bóng), cây Trấn Phái 13 nút; 4 nghề đã có và golden n=1 không đổi 1 bit. Kèm phần Harry giữ ở 0.9.7 (29/12): **Giáp Cỗ Máy** (trần sát thương cỗ máy lên boss/tinh anh, phần dư đổi thành vỡ giáp) và **mở T4**.
Lộ trình sau (PD-636, không đổi): 0.9.7 Dược Sĩ → 0.9.8 Gọi Thú → 1.0.0 ván đội 4–6.

## 2. Độ sẵn sàng của Dược Sĩ (kiểm 31/12 trên `docs/us-093` + `v0.9.6`)
| Hạng mục | Đã có | Còn thiếu | Ai làm |
|---|---|---|---|
| US / AC Dev-Ready | Ý trong PLAN Mục 3.3 (Dược Sĩ chi tiết), 0B.1 (3 vũ khí), 0B.2 (10 chiêu), cây NGHỀ ~dòng 515. **Không có US-xxx / AC / TC nào cho Dược Sĩ** (grep `Docs/`: chỉ PLAN, TECH, TRAN-PHAI) | US + AC Gherkin Dev-Ready, TC | BA (Celine) → QC (Tiara) |
| Kế hoạch kỹ thuật | `GAMEPLAY-NEXT-TECH` v1.03 mục Dược Sĩ: độc bám quái (`poisonUntil`, snapshot `pz`), buff đội, ném bình; ước cũ 12–15 / 17–22 / 20–25 (3 số khác nhau, đánh số bản 0.9.5, chưa tính Giáp) | Ben ước lại cho 0.9.7: phần dùng lại từ Sát Thủ (`cls2`, `elements`, saveVersion 4), phần riêng Dược Sĩ, và Giáp Cỗ Máy + T4 | Ben |
| Code nền | Sát Thủ đã có `ClassId`, `cls2`, saveVersion, `elements` (0.9.6). Không có `alchemist` trong `src/` | `ClassId` + cờ `cls3` + `classKit.json` Dược Sĩ + bảng theo nghề (`itemization`, `recipes` bắt đủ khoá) | Justin (Dev BE) |
| Sim | `Hero.buff` có từ 0.9.2 (TECH v1.04 hàng 0.9.5). Chưa có độc bám quái | Độc (lớp, nhịp 500 ms, chỉ chạy khi `poisonUntil > time`), bình buff (sát thương / tốc độ / phòng thủ), một mình buff lên mình | Justin / Hank |
| Thiết kế: nghề | PLAN Mục 3.3 (bong bóng lime, vòng hồng, "không đáng sợ"); emoji 🧪 [tạm] | Atlas Dược Sĩ (đứng, chạy, đánh, ngã, ném bình, uống/buff) 3 vũ khí | Dom |
| Thiết kế: icon + hiệu ứng | PLAN ghi icon từng chiêu (🧪🫧, 🧪💪, 🧪👟, 🧪🛡, 🧪❤♾, 🧪🌧…) [tạm]; cây 13 nút có icon [tạm] | Icon 3 vũ khí, 10 chiêu, 13 nút cây; bong bóng nổ "bụp", vòng hồng, 💤 trên quái, icon buff trên đầu bạn | Heather |
| Thiết kế: cây Trấn Phái | **Đủ**: 13 nút, tổng mở hết 23, build mẫu "Độc Lan / Thầy Thuốc / Ống Phun" (TRAN-PHAI v1.07, số [tạm]) | Chỉ thay icon [tạm]; số [tạm] chờ Ben | Heather (icon), Ben (số) |
| Bộ đồ | PLAN 3.4: **Thầy Thuốc Đom Đóm** (Y dược, hồng đào + trắng), **Pháp Chế Bong Bóng** (Độc dược, lime + xám than); màu TÍM (PD-643 mẫu Sát Thủ) | Hình đồ 2 bộ, icon, mẫu vũ khí | Dom |
| Vũ khí | PLAN 0B.1: Bình Ném (1 tay, xa, vòng cung), Vạc Thuốc (2 tay, vùng), Ống Phun Bong Bóng (1 tay, chùm 5) | Dữ liệu vũ khí + `weaponSkills` | BA (số) + Justin |
| Skill (10 chiêu, 2 dòng Độc + Y dược) | PLAN 0B.2 (bảng mốc 10..50, dạng a/b/c theo vũ khí) | `WEAPON-SKILL-VARIANTS` / bảng số **chưa có Dược Sĩ**; số hồi chiêu / mana [tạm] | BA (Kane) viết số, Ben soát |
| Hệ Độc dược / Y dược | PLAN 3.2: Độc dược trong vòng phụ (Gió → Độc dược → Sinh Vật → Ám → Sét), Y dược ngoài vòng; cờ `elements` đã có từ 0.9.6 | Hàng Độc dược / Y dược trong `combat.elements` | Ben (số), Justin |
| Co-op | TECH: buff / độc tính trên host qua snapshot; máy cũ không vào phòng có Dược Sĩ | Chưa có code; máy thiếu `cls3` phải bị chặn rõ ràng | Justin |
| Giáp Cỗ Máy + T4 | PLAN dòng 142: trần mỗi giây = X% máu tối đa [tạm 4% boss, 10% tinh anh], phần dư đổi thành vỡ giáp (boss choáng ngắn + nổ lớn); PD-500 / PD-516 / PD-525: `t4Live=false`, cỗ máy không đánh boss "tới 0.9.7" | US + AC, kế hoạch, code, đo trần boss; T4 tự mở theo cấp 40 + Thử Lòng, không tốn điểm (PD-591, PD-674) | BA, Ben, Justin, Helen |

Kết luận: **chưa sẵn sàng để code**. Thiếu US/AC, hình thật và kế hoạch kỹ thuật cập nhật, nên Pha A (đặt thẻ BA / Designer / Ben / PO trước) chạy trước Pha B (code).

## 3. Bài học 0.9.6 đưa vào sprint này (không phải tính năng mới)
| Bài học (DECISIONS K-548..K-646) | Biến thành | Ở thẻ |
|---|---|---|
| Nợ hình tạm: Sát Thủ phát hành rồi mới sửa 4 chỗ hình tạm (chân dung HUD / đội, nút J, popup đòn thường, clip đạn K-628), đạn phi tiêu vẽ arrow (K-632), sao ★ (K-640) | **Bảng 10 điểm gắn hình** viết trước ở S97-04/05; cổng phát hành: 0 điểm còn hình tạm (PD-659 a; xem "ba cổng rút từ 0.9.6" cuối mục 4) | S97-04, 05, 06, 22 |
| Cân bằng [TẠM]: đo muộn (K-610 sau khi code xong), 3 vòng sửa số, cuối vẫn 1/5 ngưỡng (K-634) | (PD-659 b) Ngưỡng định nghĩa **trước khi code** (K-642); Helen đo **2 vòng**: giữa Pha B và cuối | S97-09, 20, 21 |
| Đo bot: bot headless lệch (Hộ vệ ×0,25 chỉ đúng ở headless, K-609); bot phải biết tàng hình (K-589) | (PD-659 c) Bot biết ném bình / uống buff khi một mình; số liệu chốt bằng **Chromium**, không chỉ headless | S97-16, 21 |
| H1 đỡ đòn (K-623): hệ số sát thương nhận nhân trước kiểm đỡ đòn, Hộ vệ mọi đòn thành đỡ | (PD-659 d) Buff Dược Sĩ (+20 % sát thương, +25 % tốc độ, +25 % phòng thủ) phải qua **test đường thật** (`characterGear → applyGear → applyKit`) và rà **mọi đường `takeHit` / boss** (slam, dash, slow_zone), pet không thừa hưởng; buff cộng không ghi đè / không cộng hai lần (K-592, K-594) | S97-02, 13, 19 |
| Luật 14 (rà ngang): sửa một chỗ thì rà mọi chỗ cùng giả định (K-584: nút vũ khí Sát Thủ vẫn sword / bow / hammer) | Mỗi thẻ code ghi danh sách "chỗ giả định theo nghề cũ" đã rà (vũ khí `wand`, nhãn hệ, bot, UI sảnh, cây) | S97-12..19 |
| AC lệch TECH / số đổi kéo theo AC / TC (PD-650, 651, 653, 655) | (PD-659 e) Mỗi lần đổi số: liệt kê AC / TC bị kéo theo ngay ở PD; cổng "= 0 dòng" ghi ngoại lệ `tệp:dòng` | mọi thẻ BA / QC |
| Golden: 35/35, thêm đúng 1 dòng `scenarios.ts` được duyệt (AC-096-13-1) | Dược Sĩ cho phép đúng 1 dòng kiểu dữ liệu tương tự, ghi `tệp:dòng`; còn lại `git diff --stat src/sim/golden` = 0 | S97-02, 12 |

## 4. Thẻ theo pha
Cỡ S/M/L là TẠM; số agent-ngày chỉ ghi khi Ben đã có; còn lại "Ben ước?" = chờ thẻ S97-02 / S97-08. PIC theo TEAM_ROSTER; Jarvis có thể đổi người cùng vai (Celine gánh hai thẻ US nên S97-07 có thể đổi cho BA rảnh).

### Pha A · Đặc tả, thiết kế, ngưỡng đo (không đụng code)
| # | Thẻ | Vai · PIC | Cỡ | Đầu vào | Xong khi (đo được) |
|---|---|---|---|---|---|
| S97-01 | US + AC Dev-Ready Dược Sĩ (`US-097-DUOC-SI.md`): chọn nghề sau cờ `?cls3` (tắt thì thẻ ẩn, như PD-640), độc bám quái (chậm + 💤, nhịp, trần lớp), bình buff 3 loại (sát thương / tốc độ / phòng thủ, ném cho bạn, một mình áp lên mình), 10 chiêu, 3 vũ khí, 2 bộ đồ, cây 13 nút, co-op, độc / buff với boss, HUD không có chữ "giết", không đổi màu da / không máu (PLAN 3.3) | BA · Celine | M | PLAN 3.3 / 0B.1 / 0B.2 / cây ~dòng 515; TRAN-PHAI v1.07 mục Dược Sĩ; `US-096-SAT-THU.md` (mẫu); PD-656..659 | Mỗi AC dạng Given/When/Then có số (giây, ô, %, lớp); ≥ 1 AC cho mỗi chiêu mốc 10 và mỗi vũ khí; AC buff nêu thứ tự với đỡ đòn và pet; AC n=1 / n=2+ / một mình; 0 dòng "tuỳ" / "khoảng" không số; Ben và Mia duyệt |
| S97-02 | Kế hoạch kỹ thuật 0.9.7 (`TECH-DUOC-SI-097.md`): dùng lại phần chung `cls2` / `elements` / saveVersion; thêm `cls3`; độc bám quái; buff; co-op / máy cũ; ước lại; xác nhận điều kiện golden | Tech Lead · Ben | S | `TECH-SAT-THU-096.md` (mẫu); `GAMEPLAY-NEXT-TECH` v1.04; mã `v0.9.6` | `Docs/tech/` có mục "0.9.7 Dược Sĩ": danh sách tệp đụng, ước agent-ngày (thay 3 số cũ), điều kiện golden thành test, lệnh `git diff --stat src/sim/golden` = 0 (ngoại lệ 1 dòng `tệp:dòng`), bảng "mọi đường takeHit / dmg buff phải đi qua"; tên cờ `cls3` và byte snapshot `pz` ≤ 2 KB xác nhận |
| S97-03 | Số chiêu Dược Sĩ (`DUOC-SI-SKILL-NUMBERS.md`, theo mẫu `SAT-THU-SKILL-NUMBERS.md`): 10 chiêu × 3 vũ khí, số đòn thường, buff, độc, trần | BA · Kane | M | PLAN 0B.2 bảng Dược Sĩ; `SAT-THU-SKILL-NUMBERS.md` v1.05 (mẫu + bảng đòn thường); sau S97-01 | Bảng 10 chiêu × 3 dạng đủ 30 ô, mỗi ô có mana, hồi chiêu, tầm, số buff / độc; bảng đòn thường 3 vũ khí; biên cấp 10..50; 0 ô trống; số [TẠM] gắn nhãn; Ben soát |
| S97-04 | Atlas nghề Dược Sĩ + 2 bộ đồ (Thầy Thuốc Đom Đóm, Pháp Chế Bong Bóng): hình đồ, mẫu 3 vũ khí mỗi bộ; **bảng 10 điểm gắn hình** (sảnh / thẻ nghề, chân dung HUD, chân dung đội, nút J, popup đòn thường, nút chiêu, đạn từng vũ khí, hiệu ứng trúng, hạt hạ quái, màn kết quả) | Designer · Dom | L | PLAN 3.3, 3.4; K-596 / K-628 (danh sách chỗ hình tạm của Sát Thủ); H-50 (hướng mũ trùm / tai) | Hình đủ trạng thái đứng / chạy / đánh / ném bình / ngã / buff; xem được ở 667×375 và 932×430; ảnh trong `Docs/design/` kèm spec; bảng 10 điểm có hình thật cho từng dòng; chữ tên nghề tương phản ≥ 4,5:1 (PD-649); Mia duyệt "ngầu, không máu me, độc dược vui" |
| S97-05 | Icon: 3 vũ khí, 10 chiêu, 13 nút cây (thay emoji [tạm]), icon buff trên đầu bạn, dấu độc / 💤 trên quái; chạy `check-boundaries` trước khi giao (bài K-607) | Designer · Heather | M | TRAN-PHAI-RING (ma trận icon); icon Sát Thủ (K-584 mẫu) | Số icon giao = 3 + 10 + 13 + 2 dấu; nút ≥ 44 px; bảng đo ma trận icon báo 0 thiếu; `node tools/check-boundaries.mjs` sạch |
| S97-06 | Hiệu ứng Dược Sĩ + hai nợ hiệu ứng gộp: bong bóng nổ "bụp", vòng hồng buff, vệt hồng chạy nhanh, khiên hồng mờ; **K-639** hiệu ứng trúng riêng cho phi tiêu Sát Thủ (đang dùng `hit_ranger` chung); **K-643** sao choáng quái hết glyph '★' (`MazeScene.ts:987`, `render3d/run.ts:336`) | Designer · Heather | M | `fx_weapons` (K-640 mẫu); K-632 / K-639 / K-643 trong DECISIONS | Mỗi hiệu ứng có khung atlas, giảm chuyển động giữ khung đầu; ảnh 932×430 Jarvis xem đạt; grep `'★'` trong 2 tệp trên = 0 (ngoại lệ ghi `tệp:dòng`); phi tiêu có khung trúng riêng |
| S97-07 | US + AC Dev-Ready **Giáp Cỗ Máy + mở T4** (`US-097-GIAP-T4.md`): trần mỗi giây theo % máu tối đa boss / tinh anh, phần dư thành vỡ giáp (boss choáng ngắn + nổ lớn), áp cả chơi một mình, T4 tự mở, không tốn điểm, mở theo cấp 40 + Thử Lòng (PD-591, PD-674), vào Kho chiêu, thẻ map khó thêm giáp dày hơn; xử lý PD-525 "Lối không đánh boss" | BA · Celine (sau S97-01; Jarvis đổi người nếu rảnh) | M | PLAN Mục 0.2, 0.3, dòng 142–144; PD-499 / 500 / 516 / 525 / 532; `US-091.md`, `US-092.md`; `DEVREADY-093-D1/D2` (chỗ ghi `t4Live`) | Mỗi AC có số (% trần, giây, giá, cấp); AC ghi n=1 của 3 nghề cũ **trước và sau** khi mở T4 (golden 35/35); AC cho Dược Sĩ và Sát Thủ; số trần 4 % / 10 % [TẠM]; Ben và Mia duyệt |
| S97-08 | Kế hoạch kỹ thuật Giáp Cỗ Máy + T4: đường `bossHit` gọi cỗ máy, trần, vỡ giáp, nhả `t4Live`, save cũ kẹp ≤ T3 hiện có, hiệu năng bot 60 s × 6 bé × T4 ≥ 30 fps (PLAN dòng 137) | Tech Lead · Ben | S | PLAN dòng 137, 142; PD-500 / 516 / 525; mã `v0.9.6` | Mục "Giáp + T4" trong `TECH-DUOC-SI-097.md` hoặc tệp riêng: tệp đụng, ước agent-ngày, điều kiện golden n=1 (cờ tắt = từng bit), lệnh kiểm bench; điều kiện bật `t4Live` ghi rõ |
| S97-09 | **K-642** Định nghĩa lại ngưỡng đo cân bằng nghề ẩn: ngưỡng 4 (bot hay tĩnh) và ngưỡng 5 (hạ tối đa / lượt), và ngưỡng riêng cho nghề buff / độc (dps đơn không đo hết Dược Sĩ) | PO · Mia | S | `Docs/qa/K610-SAT-THU-BALANCE.md`, `K634-SAT-THU-RERUN.md`, `SPRINT-094.md` §3 (cách đo K507); phản hồi Harry H-51 (nếu có) | `Docs/qa/NGUONG-DO-NGHE-AN.md` v1.00: 5 ngưỡng, mỗi ngưỡng có công thức, nguồn đo, vì sao áp cho Dược Sĩ hay không; có cột "áp Sát Thủ" để đo lại K-634; xong **trước** S97-20 |
| S97-10 | TC Dược Sĩ từ US/AC (sau S97-01) | QC · Tiara | M | `US-097-DUOC-SI.md`; `TC-096` v1.07 (mẫu) | Mỗi AC có ≥ 1 TC; ma trận AC ↔ TC 0 AC không TC; có TC n=1 giống 4 nghề cũ, TC buff đường thật (đỡ đòn, boss, pet), TC bảng 10 điểm gắn hình |
| S97-11 | TC Giáp Cỗ Máy + T4 từ US/AC (sau S97-07) | QC · June | M | `US-097-GIAP-T4.md` | Mỗi AC có ≥ 1 TC; TC "T4 tắt = giống v0.9.6 từng bit"; TC trần boss; ma trận 0 AC không TC |

### Pha B · Code (chỉ bắt đầu khi S97-01, S97-02 (và S97-07, S97-08 cho thẻ 17–18) được duyệt)
| # | Thẻ | Vai · PIC | Cỡ | Đầu vào | Xong khi (đo được) |
|---|---|---|---|---|---|
| S97-12 | Nền `cls3`: `ClassId` + `alchemist`, cờ `cls3`, `classKit.json` Dược Sĩ, bảng theo nghề (`itemization` / `recipes` bắt đủ khoá), save cũ | Dev BE · Justin | Ben ước? | S97-02 | `npx tsc --noEmit` sạch; `node tools/check-boundaries.mjs` sạch; save 4 nghề cũ mở lại đúng (test); `cls3` tắt thì không dấu vết Dược Sĩ; `git diff --stat src/sim/golden` = 0 (ngoại lệ 1 dòng `tệp:dòng` đã duyệt) |
| S97-13 | Sim độc + buff: độc bám quái (lớp, nhịp 500 ms, chỉ chạy khi `poisonUntil > time`), bình buff 3 loại, một mình buff lên mình, trần lớp | Dev BE · Hank (Justin soát chéo) | M | S97-02, S97-03 | Test bảng n = 1/2/3 xanh; test **đường thật** buff qua `characterGear → applyGear → applyKit`; rà mọi `takeHit` / boss; pet không thừa hưởng; buff không cộng hai lần; `npx vitest run src/sim/golden` 35/35, bitparity 3/3; `src/sim` không `Math.random` / `Date.now` |
| S97-14 | Hệ Độc dược / Y dược trong `combat.elements` (cờ `elements`) | Dev BE · Justin | S | S97-02 | Cờ tắt: sát thương 4 nghề cũ giống từng bit (golden 0 diff); cờ bật: bảng Độc dược / Y dược có test; quái chưa gán hệ (PD-641) |
| S97-15 | 10 chiêu + 3 vũ khí + 2 bộ đồ (dữ liệu, `weaponSkills`, mẫu đồ, thưởng bộ chỉ hệ khi `elements` bật) | Dev BE · Justin | M | S97-03, S97-04 | Mỗi chiêu mốc 10..50 chạy ở 3 vũ khí (30 test); đồ rơi / mặc được; Chiến lực đúng; thưởng bộ có test áp cả boss (bài K-626) |
| S97-16 | UI: chọn nghề, ô chiêu, HUD buff / độc (icon trên đầu bạn, dấu trên quái), bot biết ném bình / uống buff; gắn atlas / icon / hiệu ứng S97-04..06; **bảng 10 điểm gắn hình** | Dev FE · Charlie | M | S97-04, 05, 06 | Không cuộn dọc ở 667×375 và 932×430; nút ≥ 44 px; tôn trọng `--sa-*`; ảnh chụp so mẫu Dom khớp; bảng 10 điểm 10/10 hình thật; test bot (≥ 4) |
| S97-17 | Cây Trấn Phái Dược Sĩ 13 nút vào vòng tròn hiện có, khoá theo `cls3`; nút "DÒNG" chỉ đổi tham số chiêu, chưa có động cơ Lối riêng (PD-658) | Dev FE · Will | M | S97-02, S97-05 | `[data-testid=talent-ring]` đúng 1, `talent-node-*` = 13; 8 điểm mở đúng build mẫu (Độc Lan / Thầy Thuốc / Ống Phun); `cls3` tắt thì cây không hiện; rà `talents.json` không còn giả định vũ khí nghề cũ (bài K-584) |
| S97-18 | Co-op: snapshot độc `pz` + buff, bạn thấy buff, máy thiếu `cls3` không vào phòng có Dược Sĩ, tổ 3 bé | Dev BE · Justin (Ben soát) | M | S97-02 | Test host + 1 khách: khách thấy vòng buff + độc; máy không có `cls3` bị chặn rõ ràng; byte snapshot ≤ 2 KB; e2e `coop` xanh |
| S97-19 | Giáp Cỗ Máy: trần mỗi giây lên boss / tinh anh, vỡ giáp (choáng ngắn + nổ), đường `bossHit` gọi cỗ máy; kitDmgMul mọi đường boss (bài K-624) | Dev BE · Hank | Ben ước? | S97-07, S97-08 | Test bảng: sát thương cỗ máy lên boss ≤ trần mỗi giây; phần dư thành vỡ giáp; cờ `t4Live=false` thì giống v0.9.6 từng bit; golden 35/35; boss* / live* test xanh |
| S97-20 | Mở T4: tự mở, không tốn điểm, cấp 40 + Thử Lòng (PD-591, PD-674), Kho chiêu, UI khoá nhả, save cũ | Dev FE · Will | Ben ước? | S97-07, S97-19 | Test `talent_t4_*`; 3 nghề cũ mua được T4 khi đủ điều kiện (cả 2 Lối mỗi nghề); Sát Thủ và Dược Sĩ không có T4 (PD-663, PD-648, PD-658); `t4Live` tắt thì y như 0.9.6 (e2e `talent_t4_lock`); không cuộn dọc 667×375 / 932×430 |
| S97-21 | **K-645** Nâng trần thời gian riêng cho ca dài story / contracts (Lâu Đài + MQ10, 355–685 s khi máy tải) | Dev BE · Justin | S | K-644 (trần tạm 1500 s, không commit) | Trần riêng ghi trong cấu hình test, các ca khác giữ 300 s; story 26/26 + contracts 26/26 xanh khi máy tải |

### Pha C · Kiểm và cổng phát hành
| # | Thẻ | Vai · PIC | Cỡ | Đầu vào | Xong khi (đo được) |
|---|---|---|---|---|---|
| S97-22 | Chạy TC Dược Sĩ + Giáp / T4 (S97-10, 11) trên Chromium | Tester · Anna | M | TC từ S97-10, 11 | 100 % TC có kết quả Pass / Fail / Blocked; 0 TC "TBD" không PIC; bug đủ bước tái hiện |
| S97-23 | Đo cân bằng Dược Sĩ **vòng 1** (khi S97-13 + 15 xong, trước khi gắn hình) và **vòng 2** (cuối), 5 vùng × 3 seed, **Chromium**, theo ngưỡng S97-09; kèm đo trần Giáp / T4 trên boss 3 seed | Tester · Helen | M | `NGUONG-DO-NGHE-AN.md`; cách đo K507 / K610 | Báo cáo `Docs/qa/` ghi từng ngưỡng Đạt / Không đạt; Dược Sĩ không phá vòng sát thương Pháp sư > Xạ thủ (CLASS-IDENTITY Harry 31/12); 0 lượt kẹt; số [TẠM] sửa theo PD ghi lại; boss không hạ trong 1 đòn cỗ máy |
| S97-24 | Soát độc lập diff: lần 1 giữa Pha B (sim buff / độc), lần 2 trước phát hành (cả diff) | Tech Lead · Ben | S | diff `release/0.9.7` | Báo cáo chỉ lỗi; 0 lỗi Cao chưa xử lý; kiểm riêng thứ tự buff / đỡ đòn (H1 0.9.6) |
| S97-25 | Rà hình tạm trước phát hành: 10 điểm gắn hình + `'★'` + đạn từng vũ khí + `grep` emoji [tạm] trong sảnh / HUD / popup | PO · Mia (Jarvis xem ảnh) | S | bảng 10 điểm từ S97-04 | 10/10 điểm ảnh thật ở 667×375 và 932×430; 0 dòng hình [tạm] còn ở điểm gắn (ngoại lệ ghi `tệp:dòng`); Mia không nhận hình tạm ở bản phát hành |

**Cổng phát hành 0.9.7:** (1) S97-01..25 xong; (2) golden 35/35 + bitparity 3/3 (ngoại lệ 1 dòng `scenarios.ts` đã ghi); `check-boundaries` sạch; hồi quy chỉ phần bị ảnh hưởng (vitest related, mobile_shell, core, coop, talent_t4) xanh; story 26/26 + contracts 26/26; `npm run build` sạch; (3) **ba cổng rút từ 0.9.6** (nhãn PD-659): (a) 0 hình tạm (S97-25); (b) ngưỡng cân bằng đã đo 2 vòng và ghi Đạt / lý do (S97-23); (d) test đường thật buff + rà mọi `takeHit` (S97-13, 24); (c) bot và (e) đổi số là luật thẻ, không phải cổng, không có cổng cờ ẩn co-op (cờ ẩn: PD-656 + PD-640); (4) demo PO rồi owner. Dược Sĩ ẩn sau `?cls3` nên số cân bằng [TẠM] không chặn phát hành (tiền lệ K-634); **0.9.7 phát hành với `t4Live=false`** (PD-698, mục "Chốt K-742"); S97-19 / 20 ở cổng này chỉ đòi "tắt = giống 0.9.6" và mã đã gộp; T4 bật khi đo Đạt ở 0.9.8 (PD-660).

## 5. Thẻ backlog 0.9.7 đang có và quyết định
| Thẻ | Nội dung | Quyết định | Vào thẻ |
|---|---|---|---|
| K-639 | Hiệu ứng trúng riêng cho phi tiêu (đang dùng `hit_ranger` chung) | **GỘP** vào Pha A: cùng việc Heather làm hiệu ứng Dược Sĩ, nợ hình tạm không để thêm một bản | S97-06 |
| K-642 | Định nghĩa ngưỡng 4 và 5 của đo cân bằng nghề ẩn | **GỘP** vào Pha A, Mia làm, phải xong trước lần đo đầu của Dược Sĩ | S97-09 |
| K-643 | Sao choáng quái còn là glyph '★' | **GỘP**, cùng chỗ hiệu ứng trạng thái quái với 💤 của Dược Sĩ; có từ trước 0.9.6, không phải tính năng mới | S97-06 |
| K-645 | Trần 300 s của story / contracts quá thấp cho ca Lâu Đài + MQ10 | **GỘP** vào Pha B, nhỏ, độc lập, cổng phát hành chạy hết story / contracts | S97-21 |
| Giáp Cỗ Máy + mở T4 | Harry giữ ở 0.9.7 (DECISIONS 29/12 12:43 "HARRY-GIU-TIEN-DO", PD-500 / 516 / 525) | **GIỮ ở 0.9.7**, không đổi lộ trình; thành nhánh thẻ riêng | S97-07, 08, 11, 19, 20 |
| Lỗi nhỏ M-A (kit không làm mới khi đổi vũ khí giữa màn, K535-REVIEW) | Ứng viên backlog từ 0.9.6, chưa có thẻ | **ĐỂ SAU** (Low, không dính Dược Sĩ); Jarvis cấp thẻ nếu muốn | không |

## 6. Rủi ro và điểm cần Jarvis
- Đường găng: S97-01 → S97-02 → S97-12 / 13. S97-04 (atlas + 2 bộ đồ, L) dễ trễ nhất; Pha B chạy được bằng hình [tạm] nhưng phát hành cần hình thật (cổng S97-25).
- **Sprint nặng:** Dược Sĩ (độc + buff là hành vi mới) cộng Giáp Cỗ Máy + T4 (đụng mọi người chơi, không ẩn sau cờ nghề). Ước cũ của Ben có 3 số khác nhau; S97-02 và S97-08 phải thay bằng số mới trước khi Jarvis chốt ngày. Nếu Ben ước quá lớn, báo Mia: không tự cắt, Mia đề xuất lại (đổi lộ trình chỉ Harry).
- Hai nhánh Dược Sĩ và Giáp / T4 độc lập về dữ liệu nhưng chung nhóm người (Celine, Justin, Hank, Will): Jarvis xếp để S97-19 / 20 không chen lên Dược Sĩ.
- Số buff mạnh có thể làm Dược Sĩ "bắt buộc phải có" khi chơi nhóm hoặc quá yếu khi chơi một mình (nghề buff đo dps đơn chưa đủ): S97-09 phải xong trước lần đo.
- Golden: không tạo lại `src/sim/golden/*`; nhánh độc / buff không chạy khi không có Dược Sĩ; Giáp / T4 tắt = giống v0.9.6 từng bit.
- Câu cần Harry (mặc định chạy tiếp, không chặn): xem bảng dưới.

| # | Câu (nghĩa lời thường) | Cần Harry xem | Cần anh trả lời | Mặc định nếu không trả |
|---|---|---|---|---|
| Q-H1 | **T4 (chiêu lớn cuối) bật cho mọi bé khi phát hành 0.9.7, khác với Dược Sĩ chỉ hiện khi gõ `?cls3`.** PLAN chỉ nói T4 mở khi có Giáp Cỗ Máy; chưa nói nếu đo Giáp chưa đạt thì làm sao | Nội dung: điều kiện bật T4 (PD-660) | "Bật T4 khi Helen đo đạt, không đạt thì để tắt, Dược Sĩ vẫn ra" hay "T4 bắt buộc có trong 0.9.7" | **Cập nhật K-742 (PD-698):** đã chọn tắt ở 0.9.7, dời bật sang 0.9.8. Trước đó: bật khi đạt; không đạt giữ `t4Live=false` và vẫn phát hành (không đổi lộ trình, chỉ T4 chờ) |
| Q-H2 | **Phản Ứng Hệ** (hai chiêu khác hệ chạm cùng quái thì bật hiệu ứng vui): PLAN ghi "nếu duyệt", chưa thấy duyệt; không có trong 0.9.7 | Nội dung: có đưa vào không | "Có / không / để sau 0.9.8" | **Không** đưa vào 0.9.7 (NO-EXTRA); nếu Harry duyệt thì thêm thẻ Pha A riêng |
| Q-H3 | H-50 (hướng mũ trùm / tai nhọn của hình Sát Thủ) và H-51 (Harry chơi thử + cân bằng Sát Thủ) còn chờ: Dom làm hình Dược Sĩ và Mia làm ngưỡng đo cần biết hướng | Cả hai thẻ đang trên board Harry | Trả lời H-50 / H-51 khi tiện | Dom giữ phong cách hiện tại, không tai nhọn; ngưỡng đo viết trên dữ liệu K-634, chỉnh sau khi Harry trả lời H-51 |

## Chốt K-661 (31/12, Mia): quyết định cho US Dược Sĩ v1.01 và bảng số v1.01
Nguồn: `REVIEW-US-097-DUOC-SI.md` v1.00 (Kane, 456bc469); PD-666..673 trong `PO-DECISIONS.md` v1.77. Tất cả TẠM.
| Việc | PD | Ai sửa |
|---|---|---|
| Buff cộng dồn tới trần +30 % mọi nguồn, thêm AC trần | PD-666 | Celine (US-097-DUOC-SI v1.01, thẻ K-662) |
| Trần lớp độc 6 | PD-667 | Celine |
| Bình buff dạng a ném 1 bạn gần nhất (hết bạn thì lên mình), b vùng quanh mình, c chùm | PD-668 | Celine (G10, AC-3-1, 3-2, 7-4) |
| Mưa Thuốc Thần +15 % mỗi loại; Phước Vô Tận +6 % mỗi bạn tối đa 5 | PD-669 | Celine (AC-7-9, 7-11) |
| 5 câu Q-PO còn lại nhận mặc định; 60 hạt giữ; migrate 3, 2 và chữ lời nhắc sảnh bỏ | PD-670, 671 | Celine |
| Buff Giáp, độc nhảy, nổ lớp, Q-Ben-5 | PD-672 chuyển Ben (K-656) | Ben; Kane ghi "chờ Ben" ở mục 7 (thẻ K-663) |
| Nhãn (a)..(e) PD-659, hướng sửa chung | PD-673 | Celine, Kane, Dom |
Chữ S97-20 đã sửa theo PD-663 (Sát Thủ và Dược Sĩ không có T4); nhãn PD-659 gán lại đúng ở mục 3 và cổng phát hành.

## Chốt K-742 (31/12, Mia): 0.9.7 phát hành với T4 tắt, bật T4 dời sang 0.9.8
PD-698..703. Harry **chưa trả lời H-53**. Chữ Harry 29/12 "Giáp + T4 giữ ở 0.9.7": mã vẫn vào 0.9.7 (tắt), phần **bật** dời; Jarvis báo Harry, Harry muốn khác thì đảo PD-698 và 0.9.7 lùi theo danh sách dời.
Vì sao: số mới chưa nối, giao diện T4 còn 3 lỗi (K-747), chưa test trình duyệt, chưa đo cân bằng; Dược Sĩ và các bản sửa lỗi 0.9.6 không cần chờ cờ.

### Còn lại để phát hành 0.9.7
| # | Việc | Thẻ | Ai |
|---|---|---|---|
| 1 | Gộp Dược Sĩ vào `release/0.9.7` (Ben soát K-743 xong: gộp được, 0 Cao / Trung, 7 điểm Thấp; kèm sửa trượt khi nhặt 👟 và quà mốc thiếu vũ khí); sửa mẹo sai + điểm Thấp | K-744 | Hank, Jarvis |
| 2 | Đo tốc gốc máy khách khi lên cấp giữa ván (sửa nếu lệch); Giày Gió dùng được | K-745, K-746 | Justin, Hank |
| 3 | Huy hiệu Kho chiêu, icon chiêu phụ, màu mô hình 3D Dược Sĩ | K-732 | Dom |
| 4 | **Chặn gộp Giáp:** e2e `lan_party` 3 bé, `lan_host_transfer`, `talent_ring` so với v0.9.6 khi tải < 25; rồi gộp Giáp **tắt** (mang theo sửa đổi chủ phòng mất cỗ máy) | K-734 | Tester, Jarvis |
| 5 | Chạy nốt TC: Dược Sĩ (S1, L1b, L3a, L3b, L3, L4) và TC Giáp chạy được khi tắt (3-1, 7-x, 8-7, 8-8, 10-x, phần cỗ máy của 9-8) | K-720, S97-22 | Tester |
| 6 | `npm run assets` đủ, so atlas; 19 ca `contracts` / `story` còn lại | K-736 | Dev |
| 7 | Đo cân bằng Dược Sĩ 2 vòng; soát diff lần 2; rà 0 hình tạm (kèm chụp đồ trong Balo); demo PO rồi Harry | S97-23, 24, 25 | Helen, Ben, Mia |

Các cổng còn lại ở mục 4 giữ nguyên.

### Dời sang 0.9.8 (cùng Gọi Thú; thứ tự lộ trình không đổi, khối lượng 0.9.8 tăng, Ben ước lại)
| Việc | Thẻ | Vì sao dời |
|---|---|---|
| Nối `capPctBoss` 0,0015 (sàn 1) + `bossBurstMul` 1,4, sửa 3 test đỏ; Kane đo bổ sung (PD-699 a-c) | S97-19, K-740 | chỉ có tác dụng khi cờ bật |
| Bố cục ô T4 667×375, Kho chiêu Pháp sư bị cắt, nút chiêu T4 trống hình | K-747 | chỉ thấy khi cờ bật |
| Hiệu ứng T4 (Heather đang làm: xong trước lúc gộp và không đổi gì khi cờ tắt thì gộp luôn, không chờ) | K-725 C9 | như trên |
| Test T4 / Giáp trên trình duyệt (TC cần `t4Live=true`) | S97-22 phần Giáp | như trên |
| Đo trần boss 12 ô × 3 seed (và đo Phép Kích Phép lên boss) | S97-23 phần Giáp | điều kiện bật, đo trên số đã nối |
| Lật `t4Live=true` + PD ghi số đo | S97-20, AC-097G-8-6 | chỉ khi Đạt |

Biết trước khi phát hành 0.9.7: Phép Kích Phép T3 hạ boss nhanh hơn không Lối 17,5 đến 38,5 % (có từ 0.9.6, không sửa ở bản này).

## Chốt K-758 (31/12, Mia): việc còn chặn 0.9.7 và việc xếp 0.9.8

Harry 31/12 giao Mia và Jarvis tự quyết việc nào vào bản nào.

| Bản | Việc | PD | Người |
|---|---|---|---|
| 0.9.7 (xong) | 11 ảnh đã chụp, PO ký TC 10-17, 11-13 Đạt | PD-704, 712 | Anna, Mia |
| 0.9.7 | Chuỗi «tự uống» đã sửa (`d63b8d04`, cần gộp `release/0.9.7`); còn thêm TC 12-11 | PD-705 | Justin, June |
| 0.9.7 | Chỉ sửa chữ AC-097-8-12, 10-9 và kỳ vọng TC 8-13, 10-9 (không sửa mã) | PD-706, 707 | June |
| 0.9.8 | Bỏ La bàn, Bùa khỏi bảng rơi | PD-708 | Dev BE |
| 0.9.7 (xong, chờ gộp) | Khiên bong bóng dùng được trong Balo (`592e31c9`) | PD-709 | Jarvis giữ ở 0.9.7 |
| 0.9.8 | Bản 3D không trừ đèn lồng | PD-711 | Dev FE |
| không làm | Lối dùng món khi chơi chung | PD-710 | |

## Chốt K-771 (31/12, Mia)

**Việc đầu tiên của 0.9.8:** bản đồ phóng to có bảng nhiệm vụ và thông tin quái. Harry yêu cầu 31/12. K-251231-770, Heather đang vẽ mẫu. **Chưa viết US** (PD-718).

| Bản | Việc | PD |
|---|---|---|
| 0.9.7 | Gộp `feat/duoc-si-097` (có `d63b8d04`, `592e31c9`) vào `release/0.9.7` trước tag | PD-709, 712 |
| 0.9.7 | Sửa chữ TC 10-17 (bỏ emote), TC 8-11 (hiệu ứng theo vũ khí): June | PD-713, 717 |
| 0.9.8 (sau bản đồ) | Hàng icon buff đè nhau (BUG-K760-01, Thấp) | PD-714 |
| 0.9.8 | Thưởng bộ đồ khi chơi chung (`fix/coop-set-tier-098`), kèm đo cân bằng boss | PD-716 |
| không sửa | Sảnh đếm 3-2-1 | PD-715 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-31 | +mục "Chốt K-771" (PD-712..718), cập nhật bảng K-758; việc đầu tiên 0.9.8 = bản đồ phóng to | Mia (PO-1) |
| v1.04 | 2026-12-31 | +mục "Chốt K-758" (PD-704..711) | Mia (PO-1) |
| v1.03 | 2026-12-31 | +mục "Chốt K-742" (PD-698..703): 0.9.7 phát hành T4 tắt, danh sách còn lại và danh sách dời 0.9.8; sửa câu cổng phát hành và Q-H1 (K-251231-742) | Mia (PO-1) |
| v1.02 | 2026-12-31 | Sửa chữ "giá 3" và "mở cấp 35 + ⭐4" của S97-07 / S97-20 / mục 5 theo PD-591, PD-674 (review K-659) | Mia (PO-1) |
| v1.01 | 2026-12-31 | +mục "Chốt K-661" (PD-666..673); sửa chữ S97-20 theo PD-663; gán đúng nhãn (a)..(e) của PD-659 ở mục 3 và cổng phát hành | Mia (PO-1) |
| v1.00 | 2026-12-31 | Bản đầu: độ sẵn sàng Dược Sĩ, bài học 0.9.6 thành thẻ / cổng, 25 thẻ 3 pha (Pha A 11 thẻ), xử lý 4 thẻ backlog 0.9.7 + Giáp Cỗ Máy / T4 + M-A, 3 câu cho Harry kèm mặc định, cổng 0.9.7 (K-251231-647) | Mia (PO-1) |
