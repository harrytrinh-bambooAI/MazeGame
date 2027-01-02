# SPRINT-098 · Phạm vi 0.9.8 (bản đồ phóng to, màn chào, bật T4 / Giáp, lỗi còn lại) và 0.9.9 (Người Gọi Thú)
Phiên bản: v1.18 · 2027-01-03 · Mia (PO-1) · thẻ K-260101-481 (trước đó v1.17, K-260101-23; v1.16, K-251231-992; v1.15, K-251231-962; v1.14, K-251231-951; v1.13, K-251231-912; v1.12, K-251231-896; v1.11, K-251231-885; v1.10, K-251231-873; v1.09, K-251231-853; v1.08, K-251231-835; v1.07, K-251231-830; v1.06, K-251231-826; v1.05, K-251231-820; v1.04, K-251231-816; v1.03, K-251231-806; v1.02, K-251231-803; v1.01, K-251231-785 / 798)
Nguồn (đọc 31/12, `origin/docs/us-093` @705ba0c8): `SPRINT-097.md` v1.05 (mẫu); `PO-DECISIONS.md` v1.88; `US-098-BAN-DO-LON.md` v1.00; `MAP-GUIDE-TEXT.md`; `Docs/design/MAP-FULL-098.md` v1.01, `SPLASH-098.md` v1.00, `T4-LAYOUT-098.md`; `GAMEPLAY-NEXT-PLAN.md` §3, §5, §7; `GAMEPLAY-NEXT-TECH.md`; `NGUONG-DO-NGHE-AN.md`; `.claude/queue.md` thẻ REL-0.9.8 và `.claude/DECISIONS.md` (tới 31/12 22:21).
Tất cả là chốt TẠM. Không thêm tính năng: chỉ xếp việc Harry đã giao, việc trong PLAN và lỗi đã ghi thẻ. Cỡ và agent-ngày chỉ lấy từ Ben (`Docs/tech/EST-098-103.md` v1.00), chưa có thì ghi "chờ Ben". Lộ trình đủ sáu bản: mục 6.

## 1. Tách làm hai bản (PD-721)
| Bản | Gồm | Đánh dấu chờ Harry |
|---|---|---|
| **0.9.8** | Bản đồ phóng to (làm đầu tiên) · màn chào · bật T4 và Giáp Cỗ Máy · lỗi còn lại · bảo vệ bản lưu, `hello.x`, bốn phần giao diện từ nhánh cũ (PD-761, 764) | H-55 (bản đồ), H-56 (màn chào) |
| **0.9.9** | Người Gọi Thú (nghề thứ sáu) · lõi đổi nghề + Tủ đồ sau cờ (PD-756) | H-56 (hình Gọi Thú) |
| 1.0.0 | **Đổi nghề, Tủ đồ nghề, Phòng Thử Chiêu (PD-747; lõi code làm sớm ở 0.9.9, PD-756)**; mở ba nghề ẩn (PD-730); bật `coop`, hệ; ván đội vẫn tối đa 3 (PD-755); tổ 6 ở làng sang 1.0.1 (PD-788). **Đổi nghề 1.0.0 = Dev 13,5, cả bản Dev 23 · QC 17,5 (rủi ro trễ);** Phòng Thử (DN-11, 12) làm sau cùng. Các bản 1.0.1–1.0.3: mục 6 | H-51 (Sát Thủ) |

Vì sao tách: Gọi Thú là một nghề trọn (US, kỹ thuật, số, hình, icon, hiệu ứng, cây, co-op, TC, đo), cỡ ngang cả 0.9.7, và Ben coi thú triệu hồi là phần nặng nhất. Gộp chung thì bản đồ phóng to và T4 phải chờ, bản soát và bản quay lui quá lớn. Đã dừng deploy nên tách không làm bé thấy gì chậm hơn. Không cắt việc nào. Thẻ đặc tả và thiết kế Gọi Thú (mục 3, Pha A) chạy song song ngay trong lúc làm 0.9.8.

Chưa tính vào 0.9.8: thẻ còn mở của 0.9.7 (K-769, 776, 778, 788) làm xong ở 0.9.7.

## 2. Thẻ 0.9.8 theo thứ tự
PIC theo TEAM_ROSTER, Jarvis đổi người cùng vai được. Ước (S98-00 đã xong): 0.9.8 = Dev 21,25 (20,75 của Ben + 0,5 chặn ghi đè chuyển từ 1.0.3, PD-761) · Designer 3,5 · QC 11,75; phần app của S98-25 chờ Ben ước. K-251231-835 thêm (ước của PO): Dev ≈ +1,25 (S99-14 nới, S98-31..33, trừ S98-29) · QC ≈ +1. K-251231-853 thêm S98-35: Dev ≈ +0,85 · QC ≈ +0,75.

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
| S98-09 | Màn chào đủ 6 nhân vật + boss, tờ ảnh riêng (`SPLASH-098.md`; Gọi Thú dùng khung hướng ngang của `art/098-splash`) | Designer · Dom → Dev FE | H-56 | **H-56** (chọn A / B, hình Gọi Thú) | Ảnh 4 cỡ khớp mẫu; tờ ảnh ≤ số ở SPLASH-098; đo thời gian vào làng trước / sau (AC-VL-1); thử 1 và 2 nút, không quá 2 (PD-810) |
| **C. Bật T4 và Giáp Cỗ Máy** (mã đã gộp ở 0.9.7, đang tắt) | | | | | |
| S98-10 **→ 1.0.1 (PD-842)** | Số Phép T4 và ca boss có quái phụ (K-749) | BA · Kane → Mia chốt | — | không | Không ô nào chậm hơn không Lối quá 16,7 %; Phép T4 ≥ T3; PD ghi số |
| S98-11 **→ 1.0.1 (PD-842)** | Nối `capPctBoss` 0,0015 (sàn 1) + `bossBurstMul` 1,4 (PD-699) | Dev BE · Hank / Justin | S98-10 | không | test xanh; `t4Live` tắt giống 0.9.6 từng bit |
| S98-12 | Bố cục ô T4, icon, nút HUD T4 (K-779); hình còn hở: 3D, boss, lửa cắt khung (K-752) | Dev FE + Designer | gộp Giáp xong | không | `checkLayout` so cả nhãn: 0 chồng; ảnh Jarvis xem đạt |
| S98-13 **→ 1.0.1 (PD-842)** | TC Giáp / T4 theo US v1.07 (K-750) + chạy trên trình duyệt | QC · June → Tester | S98-11 | không | 100 % TC có kết quả; 0 Cao |
| S98-14 **→ 1.0.1 (PD-842)** | Đo trần boss 12 ô × 3 seed | Tester · Helen | S98-11, 12 | không | Báo cáo ghi Đạt / Không đạt theo PD-660, PD-699 |
| S98-15 **→ 1.0.1 (PD-842)** | Lật `t4Live = true` + PD ghi số đo | Dev FE · Will, Mia | S98-13, 14 Đạt | không | AC-097G-8-6 xanh. Không đạt: giữ tắt, sửa số, đo lại; không chặn tag 0.9.8. Tới cổng 1.0.3 vẫn chưa đạt thì deploy với T4 tắt và Jarvis báo Harry |
| **D. Lỗi còn lại** | | | | | |
| S98-16 **→ 1.0.0 (PD-841)** | Chơi chung thưởng bộ đồ như một mình (K-762) sau khi đo hạ boss (K-763) | BA · Kane → Mia → Dev BE · Justin | K-763 | không | Đội 3 bé nhanh hơn ≤ 16,7 % (≥ 20 seed) hoặc có PD đổi `partyScale`; rồi gộp `fix/coop-set-tier-098` |
| S98-17 | Bỏ La bàn, Bùa khỏi bảng rơi; bản 3D không trừ đèn lồng (K-761, PD-708, 711) | Dev BE | — | không | test loot xanh; golden không đổi, lệch thì dừng và báo |
| S98-18 | Đổi chủ phòng: sàn máu quái, buff đang chạy (K-739), trần khiên 30 % (K-780) | Dev BE · Justin | — | không | đo trước khi sửa; test tái hiện đỏ rồi xanh |
| S98-19 | Icon buff đè nhau khi 2 bé đứng sát (K-777, PD-714) | Dev FE | — | không | ảnh 667×375: 3 buff × 2 bé không đè |
| S98-20 | Rùa Long ở góc tường không mở khiên (K-767): **GIỮ, không sửa (PD-817)** | PO · Mia | — | không | PD-817 đã ghi; đóng K-767 |
| S98-21 **639, 643 xong; 645 → 0.9.9 (PD-843)** | Nợ backlog nếu 0.9.7 chưa xong: K-639, K-643, K-645 | Designer · Heather; Dev BE · Justin | — | không | thẻ done kèm commit |
| **F. Thêm theo EST-098-103 (làm trước nhóm E)** | | | | | |
| S98-23 | Bốn phần giao diện làm lại từ `pet-preview` / `k207` (KT-2, PD-764): Xưởng chưa mở, hình pet lớn, Balo / kệ ghim trống, Màn thắng. Làm lại bằng tay, không gộp nhánh | Dev FE; Designer · Dom xem ảnh | — | không | ảnh 667×375 và 932×430 từng phần, Dom ghi đạt; không cuộn dọc; Màn thắng đủ 5 nghề (Gọi Thú bổ sung ở 0.9.9) |
| S98-24 | Danh sách cờ mạng thứ hai `hello.x` (KT-1) | Dev BE | — | không | test: máy 0.9.6 nhận được `hello` khi có cờ `cls4`; `hello.f` ≤ 8 |
| S98-25 | **Bảo vệ bản lưu (BL, PD-761, 762)**: máy chủ không nhận bản lưu số thấp hơn bản đang giữ; app gặp dữ liệu mới hơn thì không khôi phục bản sao cũ, không ghi, hiện 🔄. Làm đầu tiên trong nhóm code không chờ Harry | Dev BE · Justin; Dev FE; soát Ben | — | không | test đỏ rồi xanh: PUT bản lưu 4 lên bản 5 → `saved:false`, dữ liệu máy chủ không đổi; mở app với số bản lưu máy lớn hơn app và có bản sao cũ → dữ liệu không đổi, số không hạ; e2e nút 🔄 ≥ 44 px ở 667×375 |
| S98-26 | Sửa lỗi đồng bộ khi máy chủ giữ bản mới hơn (PD-774, 775); làm cùng S98-25 | Dev FE; soát Ben | S98-25 | không | AC-BL-1..5 xanh, test đỏ trước khi sửa |
| S98-27 | Chiêu nhập môn cấp 3 cho Sát Thủ, Dược Sĩ (PD-777) | Dev BE; soát Ben | — | không | AC-NM-1..6 xanh |
| S98-28 | Áp số Dược Sĩ (PD-778), đo lại (K-815), đo và nếu cần chỉnh Móng Vuốt (PD-780) | Dev BE; Tester · Helen; BA · Kane | S98-27 | không | báo cáo đo ghi Đạt / Không đạt theo PD-661 cho từng vũ khí Dược Sĩ và Sát Thủ Rừng |
| S98-29 | **BỎ (PD-790):** không sửa chữ hộp hướng dẫn «Sách biến thể»; đóng K-251231-829, việc chuyển sang S99-14 | — | — | không | — |
| S98-30 | DN-0: hình nghề ẩn chỉ nạp khi cần (`isHeroGroup`, lọc trang hiệu ứng theo danh sách nghề; TECH-100 mục 5.1). Dev 0,25 | Dev FE; soát Ben | — | không | test đỏ trước: bé Hộ vệ không nạp `assassin_*`, `alchemist_*` lúc mở; bé Sát Thủ / Dược Sĩ vẫn đủ hình và chiêu; golden không đổi |
| S99-14 | Sách biến thể thành 6 trang cho MỌI nghề khi `classKit` bật, đổi cả sách đã có (PD-790; thay phạm vi PD-782). Dev ≤ 0,75 | Dev BE; Dev FE (nhãn rương, chữ thưởng) | — | không | AC-SB-3..7 xanh |
| S98-31 | Bản do app tự khôi phục không được đè bản tốt trên máy chủ (PD-791, L5). Dev 0,5 | Dev FE; soát Ben | S98-25, 26 | không | AC-KP-1..5 xanh, test đỏ trước khi sửa |
| S98-32 | Nút 🔄 không đè ô nhiệm vụ (PD-792, BUG-K824-01). Dev 0,25 | Dev FE | S98-25 | không | AC-NU-1 |
| S98-33 | Bố cục dòng biến thể, nút «Đổi 6 trang» (PD-793, BUG-K827-01). Dev 0,25 | Dev FE | S99-14 | không | AC-BC-1 |
| S98-34 | Đỡ bạn dậy khi mạng khựng, giữ tối đa 3 s (PD-794; đã code `85dfe980`, gộp `rc/0.9.8`) | QC kiểm | — | không | AC-DD-1, 2; golden n = 1 không đổi |
| S98-35 | Ba chỗ hở còn lại của bản lưu (PD-795..798; Ben M3, M4, M5, M7). Dev 0,85. Làm trên `feat/restore-guard-098`, trước deploy | Dev FE; soát Ben | S98-31 | không | AC-KP-6..12 xanh, test đỏ trước khi sửa; AC-KP-1..5 vẫn xanh |
| S98-36 | Số cân bằng bước 2 Vạc và Sát Thủ (PD-802, 803), đo vòng 2 (PD-805). Dev 0,25 | Dev BE; Tester; BA · Kane | — | không | AC-CB-1..4 |
| S98-37 | Màn bản đồ: nhóm một bước không hiện số ở đầu nhóm; icon Học chơi, Đọc to (PD-813). Dev 0,15 | Dev FE | — | không | AC-098M-3-3, 9A-7 |
| S98-38 | Nhập ID khi mất mạng báo đúng (PD-815). Dev 0,15 | Dev FE; soát Ben | — | không | AC-ID-1..3, test đỏ trước khi sửa |
| S98-39 | Câu báo bản lưu hỏng cho bé / bố mẹ (PD-816). Dev 0,1 | Dev FE | — | không | AC-LB-1, 2 |
| S98-40 | Bỏ trái tim trên cây kỹ năng (PD-818). Dev 0,1 | Dev FE | — | không | AC-TT-1, 2 |
| **E. Cổng 0.9.8** | | | | | |
| S98-22 | Soát độc lập diff + demo PO rồi Harry | Ben, Mia | A..D, F | Harry xem khi tiện | 0 Cao chưa xử lý; golden n=1 xanh toàn bộ; `check-boundaries` sạch; `npm run build` sạch; test phần bị ảnh hưởng xanh; 0 hình tạm; tag + push, **không deploy** |

Việc A, B, D, F không chờ nhau. Khi H-55 chưa trả lời: chỉ S98-01, 02 và nhóm C, D, F chạy.

### AC của S98-26 (đồng bộ khi máy chủ giữ bản lưu định dạng mới hơn app)
| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-BL-1 | Máy có nhân vật; máy chủ giữ bản định dạng mới hơn | Chọn nhân vật ở màn chính | Vào được trong ≤ 3 s bằng bản trên máy; bản trên máy không bị bản máy chủ ghi vào; 0 lỗi không bắt; hiện 🔄 (không đoạn chữ) và hỏi bản mới | vitest + e2e |
| AC-BL-2 | Như trên | Nhập ID của nhân vật đó trên bàn phím ID | Vào được bằng bản trên máy, hiện 🔄; bàn phím không đơ (đồng bộ ném lỗi bất kỳ cũng vậy). **409 do máy khác lấy chỗ không thuộc ca này:** theo AC-103ID-2-1..2-4 (PD-1225) | vitest + e2e |
| AC-BL-3 | Hai nhân vật, đồng bộ cái đầu gặp bản mới hơn | Đồng bộ nền | Cái sau vẫn đồng bộ | vitest |
| AC-BL-4 | Máy chưa có nhân vật; ID đang được máy khác dùng, bản máy chủ mới hơn | Nhập ID | Hiện 🔄, không «❓ ID chưa đúng», không tính lần sai, không tạo nhân vật; máy kia không bị đá (lần đồng bộ sau của nó vẫn được) | vitest relay + e2e |
| AC-BL-5 | Mất mạng, sai ID, bị đá phiên | Như hiện nay | Hành vi và lời báo không đổi, trừ 409 do bị lấy chỗ lúc nhập ID / chọn bé: không vào bản cũ (AC-103ID-2, PD-1225) | test hiện có xanh |

### AC của S98-27 (chiêu nhập môn, PD-777; số ở `BALANCE-NEW-CLASSES.md` mục 2)
| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-NM-1 | Sát Thủ / Dược Sĩ cấp 1–2 | Mở màn chơi | Ô K trống (như 3 nghề cũ) | vitest |
| AC-NM-2 | Cấp 3 đến 9, mọi vũ khí của nghề | Vào màn | Ô K có đúng chiêu nhập môn của nghề, tung được; L và Space trống | vitest 2 nghề × mọi vũ khí + e2e |
| AC-NM-3 | Nhân vật Sát Thủ / Dược Sĩ cấp 3–9 tạo từ bản cũ, đang đứng ở `MQ01-03` | Mở ở bản mới, bấm K lên bia tập | Có chiêu ngay, không làm lại nhân vật; bước 1 đạt 1/1, nhiệm vụ đi tiếp | vitest từ bản lưu cũ cấp 3, 6, 9 |
| AC-NM-4 | Đạt cấp 10 | Mở ô chiêu | Chiêu mốc 10 thay chiêu nhập môn; kho không còn bản nhập môn | vitest |
| AC-NM-5 | 3 nghề cũ | So với trước | Không đổi số; golden n = 1 giữ từng bit | golden |
| AC-NM-6 | Sát Thủ / Dược Sĩ từ cấp 3, nhiệm vụ chính từ `MQ01-01` | Đi tới `MQ01-04` | Không bước nào đứng | e2e |

### AC của S99-14 (PD-790; làm ở 0.9.8, Gọi Thú kiểm lại bằng AC-099-7-15 ở 0.9.9)
AC-SB-1, 2 (sửa chữ hướng dẫn, S98-29) bỏ theo PD-790.

| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-SB-3 | Mọi nghề, mọi vũ khí, `classKit` bật | Nhận `SQ-THU-03`, `-05`, `SQ-BANDO-05` | Mỗi 1 sách thành 6 trang (`pagesPerBook`), cộng trang sẵn có của thưởng; 0 sách biến thể vào Balo; hộp «Sách biến thể» không bật; nhận đúng 1 lần | vitest 3 nhiệm vụ × mọi nghề |
| AC-SB-4 | Như trên | Xem nhiệm vụ, mở rương chọn `SQ-BANDO-03`, `-04` | Lựa chọn và chữ thưởng của 5 nhiệm vụ ghi trang sách, không còn «sách biến thể»; chọn thì được 6 trang; lựa chọn khác không đổi | vitest + e2e 667×375 |
| AC-SB-5 | Nhân vật đã có `book:variant*` (mọi nghề, nhiều cuốn) | Mở ở bản mới, rồi mở lại | Mỗi cuốn thành 6 trang đúng một lần, 0 sách còn lại, trang cũ không mất; `SAVE_VERSION` không đổi | vitest từ bản lưu cũ |
| AC-SB-6 | Cầm búa / quyền trượng / nỏ / súng / pháo, đủ cấp, ≥ 6 trang | Chọn chiêu cấp 10 / 20 | «Đổi 6 trang» học được dạng 2; dạng đã học từ trước còn nguyên | e2e / test hiện có |
| AC-SB-7 | `classKit` tắt | Nhận thưởng | Như cũ (nhận sách); golden không đổi | test hiện có + golden |

### AC của S98-31 (PD-791)
| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-KP-1 | Máy chủ giữ 500 vàng; kho máy hỏng 1 bản ghi, bản sao cũ hơn, tiến độ máy chủ ≥ bản sao | Mở app, đồng bộ | Máy nhận bản máy chủ (500 vàng); máy chủ không đổi; bản vừa khôi phục được sao lưu trước khi thay | vitest relay |
| AC-KP-2 | Như trên nhưng mất mạng lúc khôi phục, rồi tải lại app | Có mạng lại | Như AC-KP-1 (dấu còn qua tải lại) | vitest |
| AC-KP-3 | Sau khôi phục, chơi ngoài mạng tới cấp / EXP cao hơn máy chủ | Đồng bộ | Máy này thắng, đẩy lên; dấu được xoá | vitest |
| AC-KP-4 | Phụ huynh nhập tệp `.json` cũ, máy chủ không đổi từ lần đồng bộ trước | Đồng bộ | Tệp thắng, đẩy lên như hiện nay (kể cả khi trước đó đang có dấu khôi phục) | vitest |
| AC-KP-5 | Không khôi phục gì | Đồng bộ | Luật hiện hành không đổi | test hiện có xanh |

### AC của S98-35 (PD-795..798)
«Mốc» = lần đồng bộ thành công gần nhất của máy này.

| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-KP-6 | Máy chủ 500 vàng; sau mốc bé chơi ngoài mạng lên 750 (cùng cấp + EXP, gồm cấp tối đa), app đã sao lưu; kho hỏng, khôi phục đúng bản 750; máy chủ chưa đổi | Đồng bộ | Đẩy lên, máy và máy chủ đều 750; dấu được xóa | vitest relay, cấp thường + cấp tối đa |
| AC-KP-7 | Bản sao có từ trước mốc (hoặc đúng bằng mốc); khôi phục rồi chơi tiếp ngoài mạng, cùng cấp + EXP | Đồng bộ | Máy chủ thắng như AC-KP-1 (xét `updatedAt` lúc khôi phục, không xét lúc đồng bộ) | vitest |
| AC-KP-8 | Giờ máy bị chỉnh lùi 1 ngày, rồi chơi / đồng bộ / sao lưu | Lặp AC-KP-6 và AC-KP-7 | `updatedAt` của nhân vật vẫn tăng sau mỗi thay đổi; kết quả như hai ca trên | vitest giờ giả |
| AC-KP-9 | ID còn trên máy, dữ liệu nhân vật không còn (tạo sau lần sao lưu rồi bị khôi phục); máy chủ còn bản | Nhập đúng ID, có mạng | Nhân vật tải về, vào được | vitest relay + e2e |
| AC-KP-10 | Như trên nhưng mất mạng | Nhập ID, sau đó có mạng nhập lại | Không lỗi không bắt, không ghi gì lên máy chủ; lần sau tải về được | vitest |
| AC-KP-11 | Kho và mọi bản sao đều không qua kiểm; máy chủ có bản (cấp thấp hơn hoặc cao hơn số đọc được ở bản hỏng) | Mở app, đồng bộ; mất mạng rồi tải lại rồi đồng bộ | Máy chủ không nhận gì từ bản hỏng; máy nhận bản máy chủ; máy chủ chưa có bản thì không gửi | vitest relay |
| AC-KP-12 | Dấu được xóa bởi một lần đồng bộ khác đúng lúc đang đọc bản khôi phục | Đồng bộ | Không có ca nào gửi dữ liệu khôi phục mà thiếu dấu (đọc dấu trước dữ liệu) | vitest ép thứ tự |

### AC của S98-36 (PD-802..805)
| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-CB-1 | `src/content/data/combat.json` | Đọc | `cauldron.range` = 160, `cauldron.damageMul` = 1.70, `dagger.damageMul` = 0.60, `ranged.shuriken.damageMul` = 0.42 (PD-808), `claw.damageMul` = 1.20; không khóa nào khác đổi | test dữ liệu + diff |
| AC-CB-2 | Sau đổi số | Chạy golden và test 3 nghề cũ | Không đổi bit; Bình Ném, Ống Phun không đổi số | golden |
| AC-CB-3 | 73 lượt vòng 2 | Chấm theo `NGUONG-DO-NGHE-AN.md`, cách gộp cũ | Báo cáo ghi từng ngưỡng Đạt / Đạt* / Không đạt cho Vạc và 3 vũ khí Sát Thủ; cách theo vùng chỉ tham khảo | báo cáo đo |
| AC-CB-4 | Như trên | So dps với Pháp sư | Trung vị cả nghề và từng vũ khí ≤ 100 %; vượt thì ghi Không đạt, xử theo PD-802 (Vạc) hoặc PD mới | báo cáo đo |

### AC thêm (PD-809..811)
| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-CB-5 | Số sau PD-808 | Đo vòng 3: 137 lượt theo PD-809 | Chấm theo `NGUONG-DO-NGHE-AN.md` mục 3b; có bảng theo vùng, cách cũ bên cạnh, ba nghề cũ; không kết luận từ seed s1–s6 | báo cáo đo |
| AC-VL-1 | Màn chào mới, cache trống, cùng máy và mạng, tải < 40 | Đo 3 lần từ «Bắt đầu» tới vào làng, so 0.9.6 | Trung vị ≤ 0.9.6 + 10 %; vượt thì ghi Không đạt và báo | đo e2e |
| AC-KM-1 | Khung món đồ, 667×375 và 932×430, gồm nhãn dài nhất («Bỏ ưa thích», «Bán · 123.456») | Mở món trong Balo | 4 nút một hàng, mỗi nút ≥ 44×44 px, chữ không cắt, không đè nhau; ◀ góc phải ≥ 44 px, không đè ✖; không cuộn dọc cả trang | e2e đo khung + ảnh |
| AC-KM-2 | Như trên; Cửa hàng và Lò Rèn | Bấm Mặc / Khóa / Ưa thích / Bán, chọn chip | Hành vi và hỏi lại khi bán đồ hiếm không đổi; chip một hàng ≥ 44 px, chọn đúng loại | test hiện có + e2e |

### AC của S98-32, 33, 34 (PD-792..794)
| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-NU-1 | Đang không được lưu, trong ván, 667×375 và 932×430 | Màn đang chạy | Nút 🔄 viền vàng ≥ 44 px, giao 0 px với HUD (gồm ô nhiệm vụ), bấm thì hỏi trước | e2e đo khung |
| AC-BC-1 | Cầm búa / quyền trượng / súng, chưa học dạng 2, 667×375 và 932×430 | Balo → Sách → chiêu có biến thể | Mô tả không xuống dòng từng từ; nút «Đổi 6 trang» nằm trọn trong khung, đủ chữ; không cuộn dọc | e2e + ảnh |
| AC-DD-1 | Đang đỡ bạn dở, gói phím của người đỡ trễ ≤ 3 s | Mạng khựng rồi về | Tiến độ đứng, không tăng, không về 0, đỡ tiếp được | vitest `link.test` |
| AC-DD-2 | Trễ > 3 s, hoặc người đỡ thả nút / đi ra | — | Như trước bản sửa | vitest |

### AC của S98-38..40 (PD-815, 816, 818)
| Mã | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|
| AC-ID-1 | ID không mở được ngay trên máy; gọi máy chủ lỗi mạng hoặc lỗi khác 404 / 429 | Nhập đủ ID | Hiện «📶 Chưa có mạng», đọc to «Chưa có mạng. Nhờ bố mẹ bật mạng rồi thử lại nhé»; không hiện, không đọc «ID chưa đúng»; không ghi gì lên máy chủ | vitest + e2e |
| AC-ID-2 | Máy chủ trả 404; hoặc ID sai trên máy không dùng máy chủ | Nhập đủ ID | Vẫn «❓ ID chưa đúng» và đọc «ID chưa đúng, thử lại nhé» | test hiện có |
| AC-ID-3 | Mất mạng, nhập sai nhiều lần tới ngưỡng khóa | Nhập tiếp | Khóa và câu chờ như hiện nay (ưu tiên hơn câu mất mạng); số lần đếm không đổi so với trước | vitest |
| AC-LB-1 | Bản lưu hỏng, không có bản sao hợp lệ (ca KP-8), và ca lỗi nâng dữ liệu | Mở app | Thanh báo đúng nguyên văn «🛠️ Bản lưu bị lỗi. Nhờ bố mẹ bật mạng rồi mở lại game.»; không có chữ tiếng Anh; không đọc to; chi tiết lỗi vẫn có trong nhật ký lỗi / console; 667×375 không cuộn dọc | vitest + e2e |
| AC-LB-2 | Như trên | Đồng bộ | AC-KP-11 vẫn xanh | vitest relay |
| AC-TT-1 | `talents.json` của bản phát hành | Quét mọi `icon` và dòng mô tả | Không còn ❤ ❤️ 💖; 7 nút và các dòng chữ đổi đúng bảng ở PD-818; số và luật kỹ năng không đổi | vitest quét + test hiện có |
| AC-TT-2 | Bảng kỹ năng của cả 5 nghề, 667×375 | Mở | Nút đã đổi hiện đủ hình, không ô trống, không cuộn dọc | e2e + ảnh |

### AC của S99-16 (PD-819)
- AC-TT-3: trong `src` (trừ test) có 0 ký tự trái tim (❤ ♥ 💖 💚 và các màu khác) và 0 chỗ dùng `frame="heart"`. Chỉ số HP ở chân Balo, bảng nhân vật, thẻ thông tin, dòng thưởng bộ, so sánh đồ đều hiện bình `potion_hp`.
- AC-TT-4: chơi chung, bé bấm biểu cảm số 2 (chỉ số 2, đếm từ 0) thì cả hai máy bản mới hiện 💪, nhãn «Cố lên»; tin gửi vẫn là `{k:'emote', e:2}`; `PROTOCOL_VERSION` không đổi.
- AC-TT-5: `git diff v0.9.6 -- src/sim/golden` vẫn chỉ 1 dòng `scenarios.ts`; golden và bitparity xanh.

### AC của S99-17 (PD-820)
- AC-BD-1: Balo, chọn món thuộc bộ 12 món, ở 667×375, 932×430 và iPad 1180×820: đáy của mốc cuối đang hiện nằm trong vùng nhìn thấy của khung, khung không cần cuộn. Thử mọi bộ 12 món, kể cả bộ có mốc ✨.
- AC-BD-2: đủ 6 mốc 2..12; riêng màn thấp ≤ 500 px nếu dùng đường lùi của PD-820 thì có mốc đang bật + mốc kế + 6 chấm mốc.
- AC-BD-3: chữ ≥ 12 px; 4 nút dưới khung giữ nguyên vị trí và ≥ 44 px (AC-KM-1, 2 vẫn xanh).

### AC của K-910 (PD-821; bản 1.0.1)
- AC-RT-1: tổ đủ 3 chỗ, 1 bé rời: nút ➕ hiện lại, mời được bé mới, bé mới lái đúng anh hùng, pet, cỗ máy của mình.
- AC-RT-2: còn máy bản cũ (không có cờ mới) trong phòng thì không mời thay chỗ; không ai bị lái nhầm.
- AC-RT-3: tiến trình của bé đã rời không đổi, không mất đồ / vàng / cấp.
- AC-RT-4: golden n = 1 không đổi; tổng cờ mạng ≤ 8 (cổng G11).

### Đóng 0.9.8: thẻ chưa xong đi đâu (PD-841..848)
| Thẻ | Sang | Điều kiện mở | PD |
|---|---|---|---|
| S98-16 (K-762, K-763) | 1.0.0 | đo ≥ 20 seed, đạt ≤ 16,7 % hoặc có PD `partyScale`; xong trước tag 1.0.0 | 841 |
| S98-10, 11, 13, 14, 15 (K-749, 750, 792), T4 vẫn tắt | 1.0.1 | 1.0.0 đã gắn thẻ; chưa Đạt ở cổng 1.0.3 thì deploy T4 tắt | 842 |
| S98-21: K-639, K-643 | đã xong `69c5753f` | đóng thẻ | 843 |
| S98-21: K-645 | 0.9.9 | sau khi gộp GT-5, trước tag 0.9.9 | 843 |
| K-904 (TC theo US-098 v1.05) | 0.9.9 | Anna xong K-906; trước tag 0.9.9 | 844 |
| S98-09: AC-VL-1 | cổng deploy G7 | đo trên bản ứng viên 1.0.3 | 845 |
| Z1, Z2, Z3 (K-952), S3 | 0.9.9 | sau K-939; trước tag 0.9.9 | 846 |

Còn trên đường đóng 0.9.8: Anna K-251231-906 (gồm hai ca TBD của S98-08), đổi số bản và dọn CHANGELOG (Jarvis).

## 3. Thẻ 0.9.9: Người Gọi Thú
Phạm vi theo PLAN §3, §7: nghề Gọi Thú pha 1 (thú chớp), hệ Sinh Vật, 3 vũ khí, 10 chiêu, bộ đồ Bạn Thú Giáp, cây Trấn Phái; ẩn sau cờ riêng **`?cls4`** (PD-729); không có T4, Lối là thẻ sau (như PD-658). Pha 2 (thú đi theo, có máu) ở 1.1, sau 1.03 (PD-754). Ước của Ben (`EST-098-103.md`): 0.9.9 cả bản = Dev 25 (Gọi Thú 16,5 + vũ khí 2 + lõi đổi nghề và Tủ đồ 6,5) · Designer 9 · QC 11,5.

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
| S99-10 | US đổi nghề + Tủ đồ + Phòng Thử Chiêu (`US-100-DOI-NGHE.md`), có vũ khí khởi đầu PD-760 | BA · Celine | PD-756 | không | v1.02 (PD-785..787); Mia + Ben duyệt **trước khi** S99-11 code |
| S99-11 | Lõi đổi nghề + Tủ đồ, khoá sau `HERO_PICK_LIVE` (tắt); nâng bản lưu 5 → 6 **một lần**, chung với `beastmaster` | Dev BE (thẻ DN-1..6 của TECH-100, Dev 6,5) | S99-10, nền Gọi Thú | không | cờ tắt giống 0.9.8; test bản lưu cũ; golden không đổi |
| S99-12 | Bảng hệ cho 22 quái (PD-759), chỉ tài liệu | BA · Kane → Mia chốt, Ben soát | — | không | 22/22 quái có dòng hệ hoặc ghi "không hệ" kèm lý do; PD ghi bảng |
| S99-13 | Sửa `US-099-GOI-THU.md`: thêm chiêu Gọi Sói · Nhập môn cấp 3 (PD-777, AC theo AC-NM-1..6); ghi 1 dòng trỏ PD-777 vào US-096, US-097 | BA · Celine | PD-777 | không | US lên phiên bản; AC-099-5-15 không còn chỉ tính mốc 10..50; thêm 4 AC theo PD-783 (K-822); Mia duyệt **trước khi** S99-08 code |
| S99-15 | Khôi phục lúc mở app theo từng nhân vật, không thay cả kho (PD-806, K-251231-861). Dev 0,5 | Dev BE · Justin; soát Ben | — | không | test đỏ trước: Kem hỏng, Bơ lành → Bơ giữ đủ phần chơi ngoài mạng, Kem lấy bản sao; ca đóng app lúc đang khôi phục vẫn xanh |
| S99-16 | Bỏ trái tim ngoài cây kỹ năng, chỉ đổi hình (PD-819, K-903). Dev ≈ 0,25 (PO ước) · QC ≈ 0,25 | Dev FE; soát Ben | — | không | AC-TT-3..5 xanh |
| S99-17 | Khung chi tiết món: 6 mốc thưởng bộ 12 món hiện đủ (PD-820, K-907). Dev ≈ 0,25 (PO ước) · QC ≈ 0,25 | Dev FE; Designer · Dom xem ảnh | — | không | AC-BD-1..3 xanh |
| S99-18 | Nén gzip gói nhân vật khi gửi, máy chủ giải nén, vẫn nhận gói không nén (PD-849). Bắt buộc trước deploy 1.0.3. Dev ≈ 0,5 (PO ước) | Dev BE · Justin; Dev FE · Hank; soát Ben | gộp `fix/grants-099` | không | test đỏ trước: 3.000 món chưa bán → `saved:true`, tải về đủ món đủ trường, thân nén ≤ 358 KB; gói không nén vẫn nhận; sau giải nén > 4 MB → 413 |
| S99-19 | Hai tên chỉ số «Tốn mana», «Chiêu Thú», dòng bộ «Chiêu thú mạnh hơn», số lẻ dùng dấu phẩy (PD-853, 854). Dev ≈ 0,25 (PO ước) | Dev FE | — | không | `statText.test.ts` xanh với «−2,2%»; không còn số lẻ dấu chấm ở 4 tệp PD-854 nêu |

### 3b. Điều kiện đóng 0.9.9 (PD-866, 867)
Đóng = tag `v0.9.9` + push, **không deploy**. Người Gọi Thú (`?cls4`) và đổi nghề (`HERO_PICK_LIVE`) vẫn **khoá**. Đạt đủ C1–C10 mới đóng; ghi số và mã commit, chưa chạy thì ghi TBD.

**Phạm vi phải có trên `rc/0.9.9`:** nghề Người Gọi Thú (GT-1..GT-12, GT-13 sửa theo lỗi); DN-1..DN-6; S99-15..S99-19; chữa bản lưu / mạng đã làm trong bản (K-915, 936, 956, 964, 967, 972).

| # | Điều kiện | Kiểm |
|---|---|---|
| C1 | 0.9.8 đã gắn thẻ; mọi sửa ở `rc/0.9.8` đã gộp sang `rc/0.9.9` | `git merge-base --is-ancestor v0.9.8 rc/0.9.9` |
| C2 | Đã gộp và đẩy: GT-5, GT-6, GT-7, GT-9; DN-6 (sau Ben K-984); K-952, 968, 969, 976, 980; hai hình K-986 nối bằng K-987 | mỗi nhánh là tổ tiên của `rc/0.9.9` |
| C3 | Lỗi phải xong: **K-989** (S2, kho đầy và 413), **K-982**, **K-981** (bài đỏ trước, không đỏ thì đóng, ghi lý do), **K-990** phần B1 (máu trùm 150 %). B2, B3 (S4) được sang 1.0.0. Lỗi mới từ TC: 0 S1 / S2; S3 sửa hoặc có PD dời | bảng lỗi + thẻ |
| C4 | Nợ bài kiểm đã hứa: K-645 (PD-843), K-904 (PD-844), K-930 (phân loại 28 ca đỏ; lỗi game S1 / S2 phải sửa) | thẻ `done` |
| C5 | Hình: 0 hình mượn, 0 emoji ở 10 điểm của Gọi Thú (GT-11, AC-099-10-1, 10-2); ảnh Rừng Thú đạt (PD-865); Dom, Mia xem | ảnh 667×375 và 932×430 |
| C6 | Lô TC: TC-099 đủ 5 lô, TC-100 đủ 3 lô trên mã `rc/0.9.9` đã đẩy, người chạy khác June, đối chiếu số chứ không theo tên bài; có bài tự động bản 5 mới giờ hơn không đè bản 6 (PD-860) | báo cáo K-993 |
| C7 | Khoá còn khoá: không `?cls4` thì màn đăng ký giống 0.9.8 (PD-857); `HERO_PICK_LIVE` tắt trong mã đã gộp; bản lưu 0.9.6 và 0.9.8 mở được, không mất gì | AC-099-1-2, TC-100 lô cờ tắt |
| C8 | `tsc` mã 0; `check-boundaries` sạch; golden + bitparity xanh; `git diff --stat v0.9.6 -- src/sim/golden` tối đa 1 dòng `scenarios.ts`; vitest các tệp bị đụng xanh | lệnh máy |
| C9 | e2e các phần đã đổi: đỏ mới so với `v0.9.6` = 0; đỏ vì tải thì chạy riêng lại; bot Gọi Thú một mình và 3 bé 0 ngoại lệ, 0 kẹt (AC-099-11-5) | báo cáo |
| C10 | Ben soát xong diff đã gộp; `npm version 0.9.9`; CHANGELOG đủ, không còn dấu xung đột | `git grep` rỗng |

**Sang 1.0.0, trước khi mở cờ (PD-867):** S99-06 và đo 2 vòng (AC-099-11-4); 30 fps trên máy thật (AC-099-10-7); bảng hệ S99-12 (trước khi bật hệ); đo cân bằng K-890; số mượn GT-6 (K-979); ≤ 2 s trên điện thoại thật (K-985); H-60 và DN-7..13.
**Để cổng deploy 1.0.3 (không chặn đóng):** độ trễ hai máy K-940 (G3); thử điện thoại thật, Z4 (G2); K-975, K-991; máy chủ thật không deploy trước khi K-989 đã gộp và qua cổng kho thử (K973 mục A.6).

## 4. Mốc deploy mới và cổng kiểm thêm (PD-732)
Harry 31/12: **chỉ deploy sau khi xong 1.0.3.** Live đứng ở 0.9.6. Thứ tự: 0.9.7 → 0.9.8 → 0.9.9 → 1.0.0 → 1.0.1 → 1.0.2 → 1.0.3 → deploy. Mỗi bản vẫn có tag, push và cổng riêng. Vì bé sẽ nhảy thẳng 0.9.6 → 1.0.3, trước lần deploy phải qua thêm (thẻ G, làm trên bản ứng viên 1.0.3):

| # | Cổng | Đạt khi | Ai |
|---|---|---|---|
| G1 | Bản lưu 0.9.6 mở thẳng bằng 1.0.3 (saveVersion 4 → mới nhất, không qua bản giữa): đủ nghề kể cả Sát Thủ, mê cung đang dở, Balo có La bàn / Bùa, có Lối và T3 | 0 lỗi; cấp, vàng, đồ, nhiệm vụ, chiêu không mất; dữ liệu mẫu lưu thành test | QC + Dev BE |
| G2 | PWA đã cài 0.9.6 tự cập nhật lên 1.0.3 | có bản mới, tải lại xong vào được, chơi được khi mất mạng; 0 màn trắng | Tester |
| G3 | Máy cũ (0.9.6) và máy mới chơi chung, cả hai chiều chủ phòng và đổi chủ | chơi được hoặc bị chặn kèm lời nhắc bằng icon; 0 treo, 0 sập. Kiểm cả số `PROTOCOL_VERSION` còn đúng khi dữ liệu đã đổi qua nhiều bản | Tester + Ben |
| G4 (sửa) | Máy chủ chuyển tiếp lên **trước**, kiểm xong mới lên app (bật `party6` thì máy gửi giao thức 7) | máy chủ mới chạy và thử được với máy 0.9.6 rồi mới deploy app; máy 0.9.6 vẫn vào được hoặc bị báo rõ | Dev BE + Ben |
| G5 | Chạy với cờ mặc định (không gõ `?cls…`): 6 thẻ nghề, T4, cờ khác bật đúng như sẽ phát hành | e2e core xanh; đăng ký không cuộn dọc 667×375 / 932×430 | Tester |
| G6 | n=1 so với v0.9.6 | golden + bitparity xanh, ngoại lệ liệt kê đủ PD | Ben |
| G7 | Máy cũ, yếu: dung lượng tải, thời gian vào làng, 30 fps khi 6 bé có T4 | số đo ghi cạnh số 0.9.6; thời gian vào làng theo AC-VL-1: trung vị 3 lần ≤ 0.9.6 + 10 % (PD-845) | Helen |
| G8 (sửa, PD-776) | **Không deploy lại tag cũ** (0.9.6 … 0.9.9); bản lùi dựng từ mã 1.0.3, giữ đủ 3 bước cấu trúc kho và nhận gói nén (PD-855) | bản lùi cùng `SAVE_VERSION` và `PROTOCOL_VERSION`, giữ chặn ghi đè máy chủ và PD-774, chỉ tắt cờ tính năng lỗi, `sw.js` khác bản đang chạy; thử trên bản sao dữ liệu: 0 nhân vật mất, 0 trường mất, nghề mới vẫn mở được | Jarvis + QC |
| G9 | Soát an toàn trẻ em và hồi quy mọi phần đã đổi tính từ v0.9.6 (một lần, trên tag 1.0.3) | 0 Cao; CHANGELOG đủ từng bản | Mia, Tester |
| G10 | Máy cũ không đè bản lưu mới trên máy chủ (làm ở S98-25, kiểm lại ở đây) | máy 0.9.6 chơi cấp cao hơn vẫn không ghi được lên bản mới | Tester + Ben |
| G11 | Không quá 8 cờ mạng (cờ thứ 9 làm máy 0.9.6 bỏ cả tin `hello`) | máy 1.0.3 bật mọi cờ vào phòng máy 0.9.6 hai chiều; test đếm `hello.f` ≤ 8 | Dev BE + Tester |
| G12 | Bật mọi cờ cùng nhau | bot 6 nghề × 5 vùng × 1 / 3 / 6 bé với cờ mặc định: 0 ngoại lệ, ngưỡng PD-661 vẫn đạt | Helen |
| G13 | Cỡ bản lưu (trần 512 KB) | bản lưu nặng nhất (3.000 món chưa bán, thân nén theo PD-849) ≤ 70 % trần | Dev BE |
| G14 | Tắt nhanh từng tính năng lớn | mỗi cái tắt được bằng một dòng và đã thử tắt; nhân vật nghề mới vẫn mở được | Dev FE |
| G15 (**chờ Harry H-58; mặc định KHÔNG chạy toàn bộ**, PD-773) | Lỗi trôi giữa các bản | Harry đồng ý ở H-58: toàn bộ vitest + e2e xanh một lần tại tag 1.0.0 và một lần tại 1.0.3. Chưa đồng ý: chỉ test phần bị ảnh hưởng như lệ thường | QC |

## 5. Còn chờ Harry (không chặn nhóm C, D)
| Mã | Cần trả lời | Mặc định |
|---|---|---|
| H-55 | (1) bước chưa tới lượt chữ mờ hay "?"; (2) nút Dừng mở thẳng màn hay thêm nút Bản đồ; duyệt mẫu | không tự chốt: thẻ S98-03, 04, 06, 07 chờ |
| H-56 | màn chào A hay B; hình Người Gọi Thú | không tự chốt: S98-09, S99-04, 05 chờ |
| H-51 | chơi thử Sát Thủ rồi cân bằng | PD-731 |
| (mới) | Đã dừng deploy thì Harry chơi thử bằng gì | Jarvis đưa bản chạy tại chỗ (mạng nhà); không deploy |

## 6. Lộ trình (cùng bảng với `GAMEPLAY-NEXT-PLAN.md` §7.1; PD-747..764, 871; chi tiết, đường găng, cổng: `PLAN-100-103.md`)
| Bản | Gồm (số `[#n]` = mục của `PLAN-GAP-10.md`) |
|---|---|
| 0.9.8 | bản đồ to [#33] + cẩm nang [#32], màn chào [#34], T4 / Giáp [#35] (T4 còn tắt, bật ở 1.0.1: PD-842), bốn phần giao diện từ hai nhánh cũ [KT-2], danh sách cờ mạng thứ hai [KT-1], bảo vệ bản lưu [BL] |
| 0.9.9 | Người Gọi Thú [#18] + 3 vũ khí [#38]; làm sớm phần lõi đổi nghề và Tủ đồ, khoá sau cờ (bé chưa thấy) |
| 1.0.0 | Bé đổi nghề, ba nghề mới mở: [#11] [#12] [#13] [#14] [#16] [#22] [#24] + S98-16 và thẻ lỗi (PD-871) |
| 1.0.1 | Chơi chung 4–6 bé: [#6] [#7] [#8] [#9] [#10] [#20] [#23] [#67], K-910, K-950 |
| 1.0.2 | Đồ chơi mới để đánh: [#15] [#17] [#21] [#35b] [#37] [#55a] [#55b] |
| 1.0.3 | Gọn mắt rồi deploy: [#30] [#66] [#55c] [#55d] [#57..#63], K-991 · sau bản này mới deploy |
| 1.1 (sau 1.03) | thú pha 2 [#19], Môn Phái [#26], Thẻ Map [#29], Lối 3 nghề mới [#36], DR-14 [#64], 15 [#65], Bản Đồ Kho Báu, Đom Đóm Vàng |
| 1.2 (sau 1.03) | Đá Ghép [#28], Cưỡi Thú, Lễ Hội đèn lồng, Chụp Ảnh Tổ |
| 1.3 (sau 1.03) | Bé Hoá Boss, Thời Tiết Đổi Trận, Mê Cung Tự Xây |
| 1.4 (sau 1.03) | hàng «Sau 1.0» [#31]: Cơ Thủ + Cơ Khí, Boss chia vai, Căn Nhà Đom Đóm, Cùng Gia Đình |

## 7. Phòng có nghề còn khoá: AC thêm (PD-869; làm ở 1.0.0, trước khi bật cờ)
| AC | Given | When | Then | Kiểm |
|---|---|---|---|---|
| AC-099-9-10 | Phòng có ít nhất một bé mang nghề mà không phải máy nào trong phòng cũng chơi được, đủ bạn | Nhìn màn phòng | Nút «Bắt đầu» của chủ mờ (`aria-disabled`), góc có 🔒 thay vì 👤+; không đếm 3-2-1 | vitest + e2e 667×375, 932×430 |
| AC-099-9-11 | Như trên | Chạm nút mờ | Rung nhẹ (tắt khi giảm chuyển động), đọc «Có bạn chưa vào được. Đổi nhân vật nhé», dòng bé bị khoá 🔒🔄 nháy (giảm chuyển động: viền đứng yên) | e2e |
| AC-099-9-12 | Bé mang nghề bị khoá (chủ hay khách) có ≥ 2 nhân vật | Chạm chân dung khác trong hàng đổi nhân vật sẵn có | Nghề bị khoá vẫn 🔒; chọn nghề khác thì nút chủ sáng lại, bắt đầu được | e2e hai máy |
| AC-099-9-13 | Mọi máy đều chơi được mọi nghề đang có trong phòng | Vào phòng | Như hiện nay, không có 🔒 | e2e |

Bé chỉ có một nhân vật: giữ nút mờ và câu đọc; cách gỡ còn lại là máy kia cập nhật (🔄).

## 8. Đo Gấu Rêu khi chơi thật (PD-870; trước tag 1.0.0; không đổi số ở lượt này)
| Bước | Ai | Làm gì | Xong khi |
|---|---|---|---|
| 1 | Justin | Máy tự chơi, `creepLive` bật, mức Dễ, mọi nghề có ở từng bản × tổ 1 và tổ 3, cấp và đồ theo màn, trần 8 phút, ≥ 3 seed (một seed trượt thì thêm 3), trên `v0.9.6` và `rc/0.9.9` | bảng: thắng / tổng, giây, số lần bị hạ, % máu trùm còn khi hết giờ |
| 2 | Helen | Ô trượt: chơi tay trên Chromium ≥ 3 trận | ghi người thắng hay thua; người thắng thì sửa máy tự chơi, không đổi số |
| 3 | Kane → Mia | Người cũng thua: đề xuất số ở lớp `creepLive` | golden + bitparity xanh; đo lại đạt ngưỡng PD-870 |

Ô đã trượt y hệt trên `v0.9.6` là lỗi đang có ở bản live: Jarvis báo Harry kèm số. Xong thì thêm một bài trùm bật `creepLive`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.18 | 2027-01-03 | AC-BL-2, AC-BL-5: tách 409 bị lấy chỗ khỏi app cũ (PD-1225) | Mia (PO-1), K-260101-481 |
| v1.17 | 2027-01-01 | Mục 6 xếp lại 1.0.x; +mục 7 (AC-099-9-10..13), mục 8 (đo Gấu Rêu) (PD-868..872) | Mia (PO-1), K-260101-23 |
| v1.16 | 2027-01-01 | +mục 3b điều kiện đóng 0.9.9 C1..C10; S99-06, S99-12, đo máy thật sang 1.0.0 (PD-856..867) | Mia (PO-1), K-251231-992 |
| v1.15 | 2027-01-01 | +S99-18, S99-19; G8 theo PD-855, G13 theo PD-849 | Mia (PO-1), K-251231-962 |
| v1.14 | 2027-01-01 | Thẻ chưa xong của 0.9.8 ghi bản mới (PD-841..845); Z1..Z3 sang 0.9.9 (PD-846); G7 nhận AC-VL-1 | Mia (PO-1), K-251231-951 |
| v1.13 | 2027-01-01 | +S99-16, S99-17, AC-TT-3..5, BD-1..3, RT-1..4; 1.0.1 nhận K-910 (PD-819..821). 0.9.9 thêm Dev ≈ +0,5 · QC ≈ +0,5; 0.9.8 không đổi | Mia (PO-1), K-251231-912 |
| v1.12 | 2027-01-01 | +S98-37..40, AC-ID-1..3, LB-1, 2, TT-1, 2; S98-20 chốt giữ (PD-812..818). Ước thêm của PO: Dev ≈ +0,5 · QC ≈ +0,5 | Mia (PO-1), K-251231-896 |
| v1.11 | 2027-01-01 | AC-CB-1 Phi Tiêu 0.42; +AC-CB-5, VL-1, KM-1, 2; S98-09 thử 1 và 2 nút (PD-807..811) | Mia (PO-1), K-251231-885 |
| v1.10 | 2027-01-01 | +S98-36, S99-15, AC-CB-1..4 (PD-802..806) | Mia (PO-1), K-251231-873 |
| v1.09 | 2027-01-01 | +S98-35, AC-KP-6..12 (PD-795..798); S98-23 sửa «đủ 6 nghề» → 5 nghề | Mia (PO-1), K-251231-853 |
| v1.08 | 2027-01-01 | S98-29 bỏ; S99-14 nới cho mọi nghề + đổi sách đã có; +S98-31..34; AC-SB-3..7 (bỏ SB-1, 2), AC-KP-1..5, NU-1, BC-1, DD-1, 2 (PD-790..794) | Mia (PO-1), K-251231-835 |
| v1.07 | 2026-12-31 | +S98-30 (DN-0); S99-14 sang 0.9.8; tổ 6 sang 1.0.1; 0.9.9 đầy (Dev 25), H-56 còn chặn thì kéo DN-7 (dây chuyền + 1 cặp) sang lúc rảnh (PD-784..789) | Mia (PO-1), K-251231-830 |
| v1.06 | 2026-12-31 | +S98-29, S99-14, AC-SB-1..6; S99-13 thêm 4 AC Gọi Thú (PD-781..783) | Mia (PO-1), K-251231-826 |
| v1.05 | 2026-12-31 | +S98-27, S98-28, S99-13, AC-NM-1..6 (PD-777..780) | Mia (PO-1), K-251231-820 |
| v1.04 | 2026-12-31 | +S98-26 và AC-BL-1..5; cổng G8 theo PD-776 (PD-774..776) | Mia (PO-1), K-251231-816 |
| v1.03 | 2026-12-31 | G15 chờ H-58 (PD-773); S99-10 trỏ US-100 v1.01 | Mia (PO-1), K-251231-806 |
| v1.02 | 2026-12-31 | +thẻ S98-23..25, S99-10..12; cổng G4, G8 sửa, +G10..G15; mục 6 lộ trình; thú pha 2 ghi 1.1 (PD-755..764) | Mia (PO-1), K-251231-803 |
| v1.01 | 2026-12-31 | Dòng 1.0.0 thêm đổi nghề; trỏ lộ trình §7.1 (PD-747..754) | Mia (PO-1), K-251231-798 |
| v1.00 | 2026-12-31 | Tạo: phạm vi 0.9.8 / 0.9.9, thứ tự thẻ, cổng deploy 1.0.3; PD-721..732 | Mia (PO-1), K-251231-785 |
