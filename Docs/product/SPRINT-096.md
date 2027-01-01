# SPRINT-096 · Phạm vi sprint 0.9.6 (Mê Cung Ánh Sáng): nghề Sát Thủ
Phiên bản: v1.00 · 2026-12-31 · Mia (PO-1) · thẻ K-251231-547
Nguồn: `Docs/product/PO-DECISIONS.md` v1.65 (PD-636..638); `GAMEPLAY-NEXT-PLAN.md` v0.03+ (Mục 0B.1, 0B.2, bộ Bóng Đêm Sao, cây Sát Thủ ~dòng 495); `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.02 (Sát Thủ, ước tính cũ); `TRAN-PHAI-ASCENDANCY.md` v1.07 + `Docs/design/TRAN-PHAI-RING.md` (cây 16 nút [tạm]); `Docs/qa/REVIEW-TP-POE.md`; mã nguồn `v0.9.5` (đọc 31/12). Bản đã phát hành: 0.9.5.
Tất cả là chốt TẠM (Harry xem lại sau). Không thêm tính năng ngoài PLAN: chỉ xếp thẻ cho đúng phạm vi Harry đã duyệt (PLAN-1.0-GO 29/12, dời số bản theo PD-636).

## 1. Mục tiêu sprint
Bé chọn được nghề **Sát Thủ** (hệ Ám), chơi trọn từ Rừng tới Nhật Nguyệt một mình và chơi nhóm: tàng hình, lướt sau lưng, đòn hiểm, 3 vũ khí, 10 chiêu, bộ Bóng Đêm Sao, cây Trấn Phái 16 nút; 3 nghề cũ và golden n=1 không đổi 1 bit. Kèm 2 việc đã/đang làm: khoá Balo khi chơi nhóm (xong) và 3 bug spec (Alice).
Lộ trình sau dời (PD-636): 0.9.6 Sát Thủ → 0.9.7 Dược Sĩ → 0.9.8 Gọi Thú → 1.0.0 ván đội 4–6. Thứ tự và phạm vi giữ nguyên.

## 2. Độ sẵn sàng của Sát Thủ (kiểm 31/12 trên `docs/us-093` + `v0.9.5`)
| Hạng mục | Đã có | Còn thiếu | Ai làm |
|---|---|---|---|
| US / AC Dev-Ready | Chỉ ý tưởng trong PLAN Mục 0B (vai, tàng hình, lướt, đòn hiểm). **Không có US-xxx / AC / TC nào cho Sát Thủ** (grep `Docs/` chỉ ra PLAN, TECH, TRAN-PHAI, REVIEW-TP-POE) | US + AC Gherkin Dev-Ready, TC | BA (Celine) → QC (Helen) |
| Kế hoạch kỹ thuật | `GAMEPLAY-NEXT-TECH` v1.02: hành vi `stealth`, `pickTarget`, `dash.behind`, `backstabMul`, cờ `st`, 3 điều kiện golden; ước phần chung + Sát Thủ 12–15 agent-ngày (số cũ, đánh số bản 0.9.5) | Ben ước lại cho 0.9.6 (tách phần chung `cls2` khỏi Gọi Thú), cập nhật đường dẫn sau 0.9.5 | Ben |
| Code nền | Không. `ClassId` chỉ 3 nghề (`schemas.ts:12`), không có `cls2`, không `assassin` trong `src/` | ClassId + saveVersion + cờ `cls2` + `classKit.json` Sát Thủ | Justin (Dev BE) |
| Thiết kế: nghề (sprite / atlas) | Hình mock `p932-assassin-b8.png` (emoji 🥷 [tạm]); màu `#4B3B8F` [tạm] | Atlas Sát Thủ (đứng, chạy, đánh, ngã, tàng hình mờ) 3 vũ khí | Dom (Designer) |
| Thiết kế: icon | Icon dùng emoji [tạm] cho vũ khí (TRAN-PHAI-RING v1.0x mục 195: "N/A, vũ khí dùng emoji") | Icon 3 vũ khí, 10 chiêu, 16 nút cây, dấu 🌙 / "?" | Heather (Designer) |
| Thiết kế: cây Trấn Phái Sát Thủ | **Đủ**: 16 nút, hình "Dao chéo", tọa độ, giá, build mẫu (TRAN-PHAI-ASCENDANCY v1.07 §Sát Thủ + RING, 27/27 nút đo) | Chỉ thay icon [tạm] bằng icon thật; số [tạm] chờ Ben | Heather (icon), Ben (số) |
| Thiết kế: bộ đồ Bóng Đêm Sao | Ý hình + màu trong PLAN (mũ trùm tai nhọn, áo choàng chàm, vũ khí Đoản Đao Bóng / Song Đao Dài) | Hình đồ, icon đồ, mẫu vũ khí trên loại sim | Dom |
| Vũ khí | PLAN 0B.1: Song Đoản Đao (gần), Phi Tiêu Bóng (xa), Móng Vuốt Bóng (vùng); TECH: dùng lại loại sim `sword`/`wand`-kiểu, mẫu đồ mới | Dữ liệu vũ khí + `weaponSkills` | BA (số) + Justin |
| Skill (10 chiêu, 2 dòng Ám + Gió) | PLAN 0B.2 (bảng mốc 10..50, "dạng theo vũ khí" a/b/c) | `WEAPON-SKILL-VARIANTS` **chưa có Sát Thủ** (chỉ 55 chiêu cũ); số hồi chiêu / mana là [tạm] | BA (Kane) viết số, Ben soát |
| Hệ Ám / vòng khắc chế | PLAN + TECH đề xuất: Ám khắc Sáng, ngoài vòng 5 | Bảng số trong `combat.elements`, cờ `elements` | Ben (số), Justin |
| Co-op | TECH: bạn thấy Sát Thủ mờ 50 %, snapshot cờ `st`, boss không mất mục tiêu | Chưa có code, máy cũ phải bị chặn vào phòng | Justin |

Kết luận: **chưa sẵn sàng để code**. Thiếu US/AC, thiết kế hình và kế hoạch kỹ thuật cập nhật, nên Pha A (đặt thẻ BA / Designer / Ben trước) chạy trước Pha B (code).

## 3. Thẻ theo pha
Cỡ S/M/L là TẠM; số agent-ngày chỉ ghi khi Ben đã có (TECH v1.02, số cũ); còn lại cột "Ben ước?" = chờ thẻ S96-02. PIC theo TEAM_ROSTER; Jarvis có thể đổi người cùng vai.

### Pha A · Đặc tả và thiết kế (không đụng code)
| # | Thẻ | Vai · PIC | Cỡ | Xong khi (đo được) |
|---|---|---|---|---|
| S96-01 | US + AC Dev-Ready Sát Thủ (`US-096-SAT-THU.md`): chọn nghề, tàng hình (3 s, đánh hoặc trúng đòn thì hết), aggro (quái bỏ mục tiêu, n=1 lang thang, boss chỉ giảm ưu tiên), lướt sau lưng, đòn hiểm ×2,5 sau lưng không RNG, co-op mờ 50 %, dấu "?" trên quái, HUD không có chữ "giết" | BA · Celine | M | Mỗi AC dạng Given/When/Then có số (giây, ô, hệ số); ≥ 1 AC cho mỗi chiêu mốc 10 và mỗi vũ khí; AC tàng hình ghi rõ n=1 / n=2+; 0 dòng "tuỳ"/"khoảng" không số; Ben và Mia duyệt (nghiệm thu) |
| S96-02 | Kế hoạch kỹ thuật 0.9.6 cập nhật: tách phần chung `cls2` / saveVersion / `elements` khỏi Gọi Thú; ước lại; xác nhận 3 điều kiện golden | Tech Lead · Ben | S | `Docs/tech/` có mục "0.9.6 Sát Thủ" v mới: danh sách tệp đụng, ước agent-ngày (thay số cũ 12–15), 3 điều kiện golden viết thành test kiểm được; lệnh `git diff --stat src/sim/golden` = 0 ghi trong kế hoạch |
| S96-03 | Số chiêu Sát Thủ: bổ sung `WEAPON-SKILL-VARIANTS` cho 10 chiêu × 3 vũ khí (bỏ [tạm] nếu đã có số Ben) | BA · Kane | M | Bảng 10 chiêu × 3 dạng vũ khí đủ 30 ô, mỗi ô có mana, hồi chiêu, tầm; 0 ô trống; Ben soát |
| S96-04 | Atlas nghề Sát Thủ + bộ Bóng Đêm Sao (hình đồ, mẫu 3 vũ khí) | Designer · Dom | L | Hình đủ trạng thái đứng/chạy/đánh/ngã/tàng hình mờ; xem được ở 667×375 và 932×430; ảnh đặt trong `Docs/design/` kèm spec; Mia duyệt phong cách "ngầu, không máu me" (PLAN Mục 0B) |
| S96-05 | Icon: 3 vũ khí, 10 chiêu, 16 nút cây Sát Thủ (thay emoji [tạm]), dấu 🌙 tàng hình, dấu "?" quái, hiệu ứng Ám (vệt trăng, khói chàm, bóng mờ) | Designer · Heather | M | Số icon giao = 3 + 10 + 16 + 2 dấu; nút ≥ 44 px; bảng đo ma trận icon như TRAN-PHAI-RING §195 báo 0 thiếu |
| S96-06 | TC từ US/AC (sau S96-01) | QC · Helen | M | Mỗi AC có ≥ 1 TC; ma trận AC ↔ TC 0 AC không TC; có TC n=1 giống 3 nghề cũ |

### Pha B · Code (chỉ bắt đầu khi S96-01 và S96-02 được duyệt)
| # | Thẻ | Vai · PIC | Cỡ | Xong khi (đo được) |
|---|---|---|---|---|
| S96-07 | Nền `cls2`: `ClassId` + `assassin`, saveVersion, cờ `cls2`, `classKit.json` Sát Thủ, nạp save cũ | Dev BE · Justin | Ben ước? | `npx tsc --noEmit` sạch; `node tools/check-boundaries.mjs` sạch; save cũ 3 nghề mở lại đúng (test); `git diff --stat src/sim/golden` = 0 |
| S96-08 | Sim Sát Thủ: `stealthUntil`, nhánh `pickTarget` chỉ chạy khi `stealthUntil > time`, `dash.behind`, `backstabMul`, tham số boss trong `combat.json` | Dev BE · Hank (Justin soát chéo) | M (TECH cũ 4–5 agent-ngày) | Test bảng n = 1/2/3 xanh; `npx vitest run src/sim/golden` đạt 35/35, bitparity 3/3; `src/sim` không `Math.random`/`Date.now` |
| S96-09 | Hệ Ám + vòng khắc chế (cờ `elements`, bảng số trong `combat.elements`) | Dev BE · Justin | S–M | Cờ tắt thì sát thương 3 nghề cũ giống từng bit (golden 0 diff); cờ bật: bảng Ám/Sáng có test |
| S96-10 | 10 chiêu + 3 vũ khí + bộ Bóng Đêm Sao (dữ liệu, kiểu `weaponSkills`, mẫu đồ) | Dev BE · Justin | M | Mỗi chiêu mốc 10..50 chạy được ở 3 vũ khí (30 test); đồ rơi/mặc được; Chiến lực hiển thị đúng |
| S96-11 | UI: chọn nghề Sát Thủ, ô chiêu, HUD tàng hình (mờ + viền bóng + 🌙), dấu "?" trên quái, gắn atlas/icon S96-04/05 | Dev FE · Charlie | M | Không cuộn dọc ở 667×375 và 932×430; nút ≥ 44 px; giảm chuyển động tôn trọng `--sa-*`; ảnh chụp so mẫu Dom khớp |
| S96-12 | Cây Trấn Phái Sát Thủ 16 nút vào vòng tròn hiện có, khoá theo `cls2`, save giữ ô chiêu | Dev FE · Will | M | `[data-testid=talent-ring]` đúng 1, số `talent-node-*` = 16; 8 điểm mở đúng build mẫu (Bóng Đông, Phi Tiêu Gió, Vuốt Mèo); `cls2` tắt thì cây không hiện (AC-TP-19) |
| S96-13 | Co-op: snapshot cờ `st`, bạn thấy Sát Thủ mờ 50 %, máy cũ không vào phòng có Sát Thủ, bot biết tàng hình | Dev BE · Justin (Ben soát) | M | Test host + 1 khách: khách thấy mờ 50 %; quái bỏ mục tiêu đúng; máy không có `cls2` bị chặn rõ ràng; e2e `coop` xanh |

### Pha C · Kiểm và cổng phát hành
| # | Thẻ | Vai · PIC | Cỡ | Xong khi (đo được) |
|---|---|---|---|---|
| S96-14 | Chạy TC Sát Thủ (S96-06) trên Chromium | Tester · Anna | M | 100 % TC có kết quả Pass/Fail/Blocked; 0 TC "TBD" không PIC; bug ghi đủ bước tái hiện |
| S96-15 | Đo cân bằng Sát Thủ: 5 vùng × 3 seed (cách đo K507 / SPRINT-094 §3) | Tester · Helen | M | Trung vị số lần hạ mỗi vùng **≤ cột Hộ vệ ở SPRINT-094 §3.1** (Nhật Nguyệt ≤ 3, 4 vùng còn lại ≤ 3 [tạm]); 0 lượt kẹt (8 hạ) ở Rừng/Mỏ/Đầm/Thành; trung vị xong màn ≤ 600 s |
| S96-16 | Soát độc lập diff 0.9.6 | Tech Lead · Ben | S | Báo cáo chỉ lỗi; 0 lỗi Cao chưa xử lý |

Cổng phát hành 0.9.6: S96-01..16 xong; golden 35/35 + bitparity 3/3; `check-boundaries` sạch; hồi quy chỉ phần bị ảnh hưởng (vitest related, mobile_shell, core, coop) xanh; `npm run build` sạch; demo PO rồi owner.

## 4. Việc đã xong hoặc đang chạy (không phải thẻ mới)
| Việc | Trạng thái | Bằng chứng / PIC |
|---|---|---|
| Khoá Balo khi chơi nhóm (hướng B, PD-638): Balo, đổi chiêu, vũ khí, Trấn Phái khoá 🔒 giữa ván; đồ không tự mặc giữa ván | **Xong** (K-251230-545) | Charlie, commit `ffc6a139`; Ben soát gốc ROOT-K544; Alice/Helen kiểm trong lô QC 0.9.6 |
| 3 bug spec: BUG-K543-01 (KIT-REG-08 spec cũ), BUG-K543-02 (`talent_fx_element`), BUG-K530-01 (nút Chơi tên điền sẵn) | **Đang làm** (K-251231-546) | Alice (QC); xong khi 3 bug Pass lại, 0 bug mở trong 3 mã |
| Pháp sư Đầm (K-538) | **Chốt PA-1: giữ nguyên** (PD-637); không thẻ | ROOT-K538 `ad9c1b3d`; theo dõi bằng S96-15 cho nghề cũ |
| Lỗi nhỏ M-A (kit không làm mới khi đổi vũ khí giữa màn, K535-REVIEW) | **Ứng viên backlog**, chưa có thẻ; Jarvis cấp thẻ nếu muốn vào 0.9.6 (Dev FE, Low) | K535-REVIEW `fd0eb03e` |

## 5. Rủi ro và điểm cần Jarvis
- Đường găng: S96-01 → S96-02 → S96-07/08. Nếu S96-04 (atlas) trễ, Pha B vẫn chạy được bằng hình [tạm]; phát hành cần hình thật (Mia không nhận hình tạm ở bản phát hành).
- Số của Ben (12–15 agent-ngày) là số cũ cho nhịp 0.9.5; S96-02 phải thay bằng số mới trước khi Jarvis chốt ngày.
- Tàng hình làm quái "đứng im" khó hiểu với trẻ: AC dấu "?" bắt buộc trong S96-01 (rủi ro nêu ở TECH v1.02).
- Golden: không tạo lại `src/sim/golden/*`; nhánh tàng hình phải không chạy khi `stealthUntil = 0`.
- Không có thẻ mới cho 0.9.7 (Dược Sĩ) và 0.9.8 (Gọi Thú); PLAN giữ phạm vi, kế hoạch riêng sau khi 0.9.6 xong.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: độ sẵn sàng Sát Thủ, 16 thẻ 3 pha, khoá Balo co-op (xong), 3 bug spec (Alice), cổng 0.9.6 (K-251231-547) | Mia (PO-1) |
