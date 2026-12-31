# SPRINT-098 · Phạm vi 0.9.8 (bản đồ phóng to, màn chào, bật T4 / Giáp, lỗi còn lại) và 0.9.9 (Người Gọi Thú)
Phiên bản: v1.01 · 2026-12-31 · Mia (PO-1) · thẻ K-251231-785
Nguồn (đọc 31/12, `origin/docs/us-093` @705ba0c8): `SPRINT-097.md` v1.05 (mẫu); `PO-DECISIONS.md` v1.88; `US-098-BAN-DO-LON.md` v1.00; `MAP-GUIDE-TEXT.md`; `Docs/design/MAP-FULL-098.md` v1.01, `SPLASH-098.md` v1.00, `T4-LAYOUT-098.md`; `GAMEPLAY-NEXT-PLAN.md` §3, §5, §7; `GAMEPLAY-NEXT-TECH.md`; `NGUONG-DO-NGHE-AN.md`; `.claude/queue.md` thẻ REL-0.9.8 và `.claude/DECISIONS.md` (tới 31/12 22:21).
Tất cả là chốt TẠM. Không thêm tính năng: chỉ xếp việc Harry đã giao, việc trong PLAN và lỗi đã ghi thẻ. Cỡ và agent-ngày chỉ lấy từ Ben, chưa có thì ghi "chờ Ben".

## 1. Tách làm hai bản (PD-721)
| Bản | Gồm | Đánh dấu chờ Harry |
|---|---|---|
| **0.9.8** | Bản đồ phóng to (làm đầu tiên) · màn chào · bật T4 và Giáp Cỗ Máy · lỗi còn lại | H-55 (bản đồ), H-56 (màn chào) |
| **0.9.9** | Người Gọi Thú (nghề thứ sáu) | H-56 (hình Gọi Thú) |
| 1.0.0 | **Đổi nghề, Tủ đồ nghề, Phòng Thử Chiêu (PD-747)**; mở ba nghề ẩn (PD-730); bật `coop`, `party6`, hệ; ván đội 4–6. Các bản 1.0.1–1.0.3: `GAMEPLAY-NEXT-PLAN.md` §7.1 | H-51 (Sát Thủ) |

Vì sao tách: Gọi Thú là một nghề trọn (US, kỹ thuật, số, hình, icon, hiệu ứng, cây, co-op, TC, đo), cỡ ngang cả 0.9.7, và Ben coi thú triệu hồi là phần nặng nhất. Gộp chung thì bản đồ phóng to và T4 phải chờ, bản soát và bản quay lui quá lớn. Đã dừng deploy nên tách không làm bé thấy gì chậm hơn. Không cắt việc nào. Thẻ đặc tả và thiết kế Gọi Thú (mục 3, Pha A) chạy song song ngay trong lúc làm 0.9.8.

Chưa tính vào 0.9.8: thẻ còn mở của 0.9.7 (K-769, 776, 778, 788) làm xong ở 0.9.7.

## 2. Thẻ 0.9.8 theo thứ tự
PIC theo TEAM_ROSTER, Jarvis đổi người cùng vai được. Ước: **chờ Ben** cho mọi thẻ code (S98-00).

| # | Việc | Vai · PIC | Cần trước | Chờ Harry | Xong khi (kiểm được) |
|---|---|---|---|---|---|
| S98-00 | Ước 0.9.8 và 0.9.9 | Tech Lead · Ben | — | không | Mỗi thẻ code dưới đây có số agent-ngày hoặc ghi "không ước được vì …" |
| **A. Bản đồ phóng to (làm đầu tiên, PD-718)** | | | | | |
| S98-01 | US-098 cập nhật Q-1..Q-6 (PD-722..727), chữ bẫy mới (PD-728), đếm lại trang (K-786) | BA · Celine | PD này | không | US lên phiên bản; 0 chữ "[TẠM] (Q-n)"; AC-098M-5-4 khớp số đếm |
| S98-02 | BD-1: dữ liệu màn, thêm mã bước cho `nextGoal()` | Dev FE | S98-01 | không | vitest AC 3-x, 4-x, 5-3 xanh; golden không đổi |
| S98-03 | BD-2: khung 3 cột, mở / đóng, 4 cỡ | Dev FE | H-55 | **H-55** (duyệt mẫu) | e2e AC 1-x, 2-x xanh; không cuộn 667×375 và 932×430 |
| S98-04 | BD-3: hai cột, chia trang, tay cầm; gộp hình `art/098-map` và nối Sét T0 (K-787, sau gộp Giáp) | Dev FE | S98-02, 03 | **H-55** | e2e AC 3-x, 5-x xanh; 0 dòng Chú ý thiếu hình; ảnh Jarvis xem đạt |
| S98-05 | BD-4: chơi chung | Dev FE | S98-04 | không thêm | e2e 2 máy AC 6-1..6-4 |
| S98-06 | BD-5: bước chưa tới lượt (chữ mờ hoặc "?") | Dev FE | S98-04 | **H-55 (1)** | vitest 8A hoặc 8B; khối không chọn đã xoá khỏi US |
| S98-07 | BD-6: nút Dừng (mở thẳng màn hoặc thêm nút Bản đồ) | Dev FE | S98-03 | **H-55 (2)** | e2e 9A hoặc 9B; đủ mọi nút của bảng Dừng cũ |
| S98-08 | TC + chạy bản đồ to | QC · June → Tester | S98-01; TC mục 8 chờ H-55 | **H-55** (phần mục 8) | 100 % TC có Pass / Fail / Blocked; 0 Cao còn mở |
| **B. Màn chào** | | | | | |
| S98-09 | Màn chào đủ 6 nhân vật + boss, tờ ảnh riêng (`SPLASH-098.md`; Gọi Thú dùng khung hướng ngang của `art/098-splash`) | Designer · Dom → Dev FE | H-56 | **H-56** (chọn A / B, hình Gọi Thú) | Ảnh 4 cỡ khớp mẫu; tờ ảnh ≤ số ở SPLASH-098; đo thời gian vào làng trước / sau; thử đủ 3 nút |
| **C. Bật T4 và Giáp Cỗ Máy** (mã đã gộp ở 0.9.7, đang tắt) | | | | | |
| S98-10 | Số Phép T4 và ca boss có quái phụ (K-749) | BA · Kane → Mia chốt | — | không | Không ô nào chậm hơn không Lối quá 16,7 %; Phép T4 ≥ T3; PD ghi số |
| S98-11 | Nối `capPctBoss` 0,0015 (sàn 1) + `bossBurstMul` 1,4 (PD-699) | Dev BE · Hank / Justin | S98-10 | không | test xanh; `t4Live` tắt giống 0.9.6 từng bit |
| S98-12 | Bố cục ô T4, icon, nút HUD T4 (K-779); hình còn hở: 3D, boss, lửa cắt khung (K-752) | Dev FE + Designer | gộp Giáp xong | không | `checkLayout` so cả nhãn: 0 chồng; ảnh Jarvis xem đạt |
| S98-13 | TC Giáp / T4 theo US v1.07 (K-750) + chạy trên trình duyệt | QC · June → Tester | S98-11 | không | 100 % TC có kết quả; 0 Cao |
| S98-14 | Đo trần boss 12 ô × 3 seed | Tester · Helen | S98-11, 12 | không | Báo cáo ghi Đạt / Không đạt theo PD-660, PD-699 |
| S98-15 | Lật `t4Live = true` + PD ghi số đo | Dev FE · Will, Mia | S98-13, 14 Đạt | không | AC-097G-8-6 xanh. Không đạt: giữ tắt, sửa số, đo lại; không chặn tag 0.9.8. Tới cổng 1.0.3 vẫn chưa đạt thì deploy với T4 tắt và Jarvis báo Harry |
| **D. Lỗi còn lại** | | | | | |
| S98-16 | Chơi chung thưởng bộ đồ như một mình (K-762) sau khi đo hạ boss (K-763) | BA · Kane → Mia → Dev BE · Justin | K-763 | không | Đội 3 bé nhanh hơn ≤ 16,7 % (≥ 20 seed) hoặc có PD đổi `partyScale`; rồi gộp `fix/coop-set-tier-098` |
| S98-17 | Bỏ La bàn, Bùa khỏi bảng rơi; bản 3D không trừ đèn lồng (K-761, PD-708, 711) | Dev BE | — | không | test loot xanh; golden không đổi, lệch thì dừng và báo |
| S98-18 | Đổi chủ phòng: sàn máu quái, buff đang chạy (K-739), trần khiên 30 % (K-780) | Dev BE · Justin | — | không | đo trước khi sửa; test tái hiện đỏ rồi xanh |
| S98-19 | Icon buff đè nhau khi 2 bé đứng sát (K-777, PD-714) | Dev FE | — | không | ảnh 667×375: 3 buff × 2 bé không đè |
| S98-20 | Rùa Long ở góc tường không mở khiên (K-767) | PO · Mia chốt → Dev | — | không | PD ghi đổi hay giữ; đổi thì có test tái hiện |
| S98-21 | Nợ backlog nếu 0.9.7 chưa xong: K-639, K-643, K-645 | Designer · Heather; Dev BE · Justin | — | không | thẻ done kèm commit |
| **E. Cổng 0.9.8** | | | | | |
| S98-22 | Soát độc lập diff + demo PO rồi Harry | Ben, Mia | A..D | Harry xem khi tiện | 0 Cao chưa xử lý; golden n=1 xanh toàn bộ; `check-boundaries` sạch; `npm run build` sạch; test phần bị ảnh hưởng xanh; 0 hình tạm; tag + push, **không deploy** |

Việc A, B, D không chờ nhau. Khi H-55 chưa trả lời: chỉ S98-01, 02 và nhóm C, D chạy.

## 3. Thẻ 0.9.9: Người Gọi Thú
Phạm vi theo PLAN §3, §7: nghề Gọi Thú pha 1 (thú chớp), hệ Sinh Vật, 3 vũ khí, 10 chiêu, bộ đồ Bạn Thú Giáp, cây Trấn Phái; ẩn sau cờ riêng **`?cls4`** (PD-729); không có T4, Lối là thẻ sau (như PD-658). Pha 2 (thú ở lại) theo PLAN ở 1.0.0 nếu Ben duyệt. Ước cũ của Ben (10–13 agent-ngày không Lối; 22–28 cho bản có Lối) đã cũ, **chờ Ben ước lại** (S98-00).

| # | Việc | Vai · PIC | Cần trước | Chờ Harry | Xong khi |
|---|---|---|---|---|---|
| S99-01 | US + AC (`US-099-GOI-THU.md`) | BA · Celine | PLAN | không | mỗi AC Given / When / Then có số; Mia + Ben duyệt |
| S99-02 | Kế hoạch kỹ thuật (thú, snapshot, máy cũ, golden) | Ben | S99-01 | không | tệp đụng, agent-ngày, điều kiện golden thành test |
| S99-03 | Số 10 chiêu × 3 vũ khí | BA · Kane | S99-01 | không | 30 ô đủ số, gắn [TẠM] |
| S99-04 | Atlas nghề, bộ đồ, thú | Designer · Dom | H-56 (dáng gốc) | **H-56** | đủ trạng thái; bảng 10 điểm gắn hình như PD-659 |
| S99-05 | Icon + hiệu ứng | Designer · Heather | S99-01 | **H-56** (màu, dáng) | 0 icon thiếu; 0 emoji tạm |
| S99-06 | Ngưỡng đo (dùng PD-661, thêm phần thú) | PO · Mia | S99-01 | không | ghi xong trước lần đo đầu |
| S99-07 | TC | QC · Tiara | S99-01, 03 | không | ma trận 10 chiêu × 3 vũ khí đủ |
| S99-08 | Code: nghề + thú + chiêu + đồ; UI + cây; co-op | Dev BE · Justin; Dev FE · Charlie, Will | S99-02..05 | hình: **H-56** | `cls4` tắt giống 0.9.8; golden không đổi |
| S99-09 | Chạy TC, đo 2 vòng, soát diff | Tester, Helen, Ben | S99-07, 08 | không | 0 Cao; báo cáo ngưỡng; 0 hình tạm; tag + push, không deploy |

## 4. Mốc deploy mới và cổng kiểm thêm (PD-732)
Harry 31/12: **chỉ deploy sau khi xong 1.0.3.** Live đứng ở 0.9.6. Thứ tự: 0.9.7 → 0.9.8 → 0.9.9 → 1.0.0 → 1.0.1 → 1.0.2 → 1.0.3 → deploy. Mỗi bản vẫn có tag, push và cổng riêng. Vì bé sẽ nhảy thẳng 0.9.6 → 1.0.3, trước lần deploy phải qua thêm (thẻ G, làm trên bản ứng viên 1.0.3):

| # | Cổng | Đạt khi | Ai |
|---|---|---|---|
| G1 | Bản lưu 0.9.6 mở thẳng bằng 1.0.3 (saveVersion 4 → mới nhất, không qua bản giữa): đủ nghề kể cả Sát Thủ, mê cung đang dở, Balo có La bàn / Bùa, có Lối và T3 | 0 lỗi; cấp, vàng, đồ, nhiệm vụ, chiêu không mất; dữ liệu mẫu lưu thành test | QC + Dev BE |
| G2 | PWA đã cài 0.9.6 tự cập nhật lên 1.0.3 | có bản mới, tải lại xong vào được, chơi được khi mất mạng; 0 màn trắng | Tester |
| G3 | Máy cũ (0.9.6) và máy mới chơi chung, cả hai chiều chủ phòng và đổi chủ | chơi được hoặc bị chặn kèm lời nhắc bằng icon; 0 treo, 0 sập. Kiểm cả số `PROTOCOL_VERSION` còn đúng khi dữ liệu đã đổi qua nhiều bản | Tester + Ben |
| G4 | Máy chủ chuyển tiếp deploy cùng lượt, máy 0.9.6 chưa cập nhật vẫn vào được hoặc bị báo rõ | như G3 | Dev BE |
| G5 | Chạy với cờ mặc định (không gõ `?cls…`): 6 thẻ nghề, T4, cờ khác bật đúng như sẽ phát hành | e2e core xanh; đăng ký không cuộn dọc 667×375 / 932×430 | Tester |
| G6 | n=1 so với v0.9.6 | golden + bitparity xanh, ngoại lệ liệt kê đủ PD | Ben |
| G7 | Máy cũ, yếu: dung lượng tải, thời gian vào làng, 30 fps khi 6 bé có T4 | số đo ghi cạnh số 0.9.6 | Helen |
| G8 | Quay lui: deploy 0.9.6 còn giữ; bản lưu đã nâng mở bằng 0.9.6 không bị xoá | thử thật; không được thì ghi rõ "không quay lui" trước khi deploy | Jarvis + QC |
| G9 | Soát an toàn trẻ em và hồi quy mọi phần đã đổi tính từ v0.9.6 (một lần, trên tag 1.0.3) | 0 Cao; CHANGELOG đủ từng bản | Mia, Tester |

## 5. Còn chờ Harry (không chặn nhóm C, D)
| Mã | Cần trả lời | Mặc định |
|---|---|---|
| H-55 | (1) bước chưa tới lượt chữ mờ hay "?"; (2) nút Dừng mở thẳng màn hay thêm nút Bản đồ; duyệt mẫu | không tự chốt: thẻ S98-03, 04, 06, 07 chờ |
| H-56 | màn chào A hay B; hình Người Gọi Thú | không tự chốt: S98-09, S99-04, 05 chờ |
| H-51 | chơi thử Sát Thủ rồi cân bằng | PD-731 |
| (mới) | Đã dừng deploy thì Harry chơi thử bằng gì | Jarvis đưa bản chạy tại chỗ (mạng nhà); không deploy |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Dòng 1.0.0 thêm đổi nghề; trỏ lộ trình §7.1 (PD-747..754) | Mia (PO-1), K-251231-798 |
| v1.00 | 2026-12-31 | Tạo: phạm vi 0.9.8 / 0.9.9, thứ tự thẻ, cổng deploy 1.0.3; PD-721..732 | Mia (PO-1), K-251231-785 |
