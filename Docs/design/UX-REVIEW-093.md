# UX-REVIEW-093: chơi thật bản 0.9.2, soát UX · product · thẩm mỹ · xu hướng
Phiên bản: v1.00 · 2026-12-30

Thẻ K-251230-403 · (Designer) Dom · nguồn: lời Harry 30/12 ("review lại những cái còn thiếu, cần cải thiện… đóng góp vào kế hoạch, không cần e dè").
Bản chơi: `origin/release/0.9.2` tip `4b030c4b` (29/12 22:13), dev server cục bộ cổng 5303, chặn mọi request ra ngoài localhost (không gọi server thật). Hồ sơ mới mỗi khổ, `?dev` chỉ để nâng cấp nhanh (dev.grant + 40 rương boss) rồi đi các màn bằng UI.
Khổ đã chơi: **932×430** (iPhone ngang), **667×375**, **812×375 + vùng an toàn 44/44/21**, **1920×1080** (PC Full HD). 28 màn × 4 khổ = 112 ảnh + số đo DOM (cuộn dọc, nút < 44 px, chữ dọc, chữ bị cắt, nút chồng nhau) ở `/Users/harry/.claude/jobs/51cfd598/tmp/d403shots/raw2/` (`<khổ>.json`). Ảnh chọn lọc trong `Docs/design/ux-review-093/`.
Không lặp: SKILL-VISUAL-AUDIT (hình chiêu trùng), TRAN-PHAI-ASCENDANCY §7 (bố cục cây Trấn Phái mới), UI-REVIEW-IP14PM UR-01…UR-31 (đã sửa phần lớn). Chỗ nào nối tiếp việc cũ thì ghi rõ.

**Ảnh tổng quan Top 10:** `Docs/design/ux-review-093/00-top10-tong-quan.jpg`

## 0. Kết luận (đọc 30 giây)
- Phần "đo được" đã sạch: 4 khổ, 28 màn, **0 cuộn dọc, 0 nút < 44 px**, chỉ 1 chữ dọc (tên đồ dài ở cửa hàng 667). Đội đã làm tốt phần kỹ thuật bố cục.
- Vấn đề lớn bây giờ là **trải nghiệm cho bé chưa biết đọc** và **cảm giác "game anh hùng"**: màn đầu là một form nhập liệu, nút to nhất ở màn chọn người chơi dẫn đi tạo người mới, mục tiêu trong trận là 3 dòng chữ, PC Full HD chỉ là bản điện thoại phóng to.
- Màn Căn cứ (Balo / Sách / Trấn Phái / Cửa hàng) quá dày icon nhỏ và có một cột "Chạm một món để xem" trống chiếm 1/4 màn. Bé 5–7 tuổi sẽ thấy rối.
- Đã tự sửa 3 lỗi thuần hình (mục 4). Còn lại 22 thẻ đề xuất (mục 5) để Jarvis + Mia xếp kế hoạch.

Mức: **Nặng** = bé dễ kẹt, bấm nhầm hoặc bỏ game · **Vừa** = khó hiểu, rối, xấu rõ · **Nhẹ** = thẩm mỹ, đánh bóng.
Góc nhìn: **UX** · **SP** (product / hướng đi) · **TM** (thẩm mỹ) · **XH** (xu hướng game trẻ em hiện nay, chỉ nói thể loại).

## 1. Top 10 theo tác động tới trẻ
| # | ID | Mức | Một dòng | Thẻ |
|---|---|---|---|---|
| 1 | UX-01 | Nặng | Màn chọn người chơi: nút cam to nhất là "+ Người chơi mới", còn chơi tiếp chỉ là thẻ nhân vật | DR-01 |
| 2 | UX-02 | Nặng | Đăng ký: phải gõ tên thì nút Bắt đầu mới sáng, bé chưa biết gõ bị kẹt ở màn đầu tiên | DR-02 |
| 3 | UX-04 | Nặng | Mục tiêu trong trận là 3 dòng chữ, che góc trên phải | DR-03 |
| 4 | UX-03 | Nặng | Màn đầu là một form trên nền tối: không logo, không anh hùng lớn | DR-04 |
| 5 | UX-05 | Nặng | PC 1920: HUD phóng to như điện thoại, vùng nhìn không rộng thêm | DR-05 |
| 6 | UX-09 | Vừa | Cột "Chạm một món để xem" trống chiếm 25–40 % bề ngang ở Balo / Sách / Trấn Phái / Cửa hàng | DR-06 |
| 7 | UX-06 | Vừa | Vào hang boss: 5 giây đầu không thấy boss, không có lúc giới thiệu boss | DR-07 |
| 8 | UX-07 | Vừa | Nút kỹ năng trên cảm ứng hiện chữ phím L / K / J; nút khoá chỉ có "Cấp 3" mờ | DR-08 |
| 9 | UX-12 | Vừa | Bản đồ: thanh vùng ghi "Cấp 11–20", 4 vùng khoá là 4 ảnh xám giống nhau | DR-09 |
| 10 | UX-13 | Vừa | Làng: sàn kim loại xám lặp lại, nhãn NPC bị HUD và cụm nút che | DR-10 |

## 2. Phát hiện chi tiết
Ảnh: tệp trong `Docs/design/ux-review-093/` (số ở cột Ảnh); ảnh thô đủ 4 khổ cùng tên màn trong `d403shots/raw2/`.

### 2.1 Vào game: chờ, đăng ký, chọn người chơi
| ID | Mức | Góc | Ảnh | Phát hiện (nói thẳng) | Đề xuất cụ thể |
|---|---|---|---|---|---|
| UX-01 | Nặng | UX | 02 | Bé quay lại game thấy nút **cam to nhất** là "+ Người chơi mới". Thẻ nhân vật của bé (nơi bấm để chơi tiếp) chỉ là khung viền, không có nút ▶. Bé 5–6 tuổi bấm nút to nhất → lạc vào màn tạo người mới, có thể tạo nhân vật thứ 2, 3 rồi mất tiến trình (theo cảm nhận của bé). Dòng phụ "Chính 8/40 · Phụ 0 · Đèn Trụ ●○○○○ · 1 phút · Mê cung dở: Hang Gấu Rêu" là chữ thuần. | Thẻ nhân vật gần nhất có nút **▶ Chơi** cam to (≥ 64 px) bên phải; "+ Người chơi mới" thành nút viền phụ, nhỏ hơn. Dòng phụ đổi thành 3 icon + số (⭐ 8 · 🏮 1/5 · 🌀 dở). |
| UX-02 | Nặng | UX · SP | 01 | Nút "Bắt đầu phiêu lưu ▶" xám cho tới khi gõ tên. Bé chưa biết đọc / gõ (một phần lớn người dùng) kẹt ngay màn đầu, phải nhờ người lớn. Ô gợi ý "Ví dụ: Sữa" chỉ là chữ mờ. | Điền sẵn tên theo nghề đang chọn (Sữa / Bơ / Kem, đã có trong HERO_PRESET) để nút sáng ngay; nút 🎲 đổi tên ngẫu nhiên từ danh sách tên an toàn; bé muốn thì sửa. Không đổi luật đặt tên (vẫn kiểm tên như cũ). |
| UX-03 | Nặng | TM · XH | 01 | Lần đầu mở game bé thấy **một form nhập liệu** trên nền gần đen: không logo, không anh hùng to, không chuyển động. Ba thẻ nghề là 3 hàng chữ với hình nhỏ. Với game "anh hùng ngầu", đây là ấn tượng đầu tiên yếu nhất. Xu hướng game hành động cho trẻ hiện nay: màn sảnh có nhân vật to đứng giữa (đổi trang phục / nghề bằng cách chạm vào nhân vật), logo lớn, một nút CHƠI duy nhất phát sáng. | Màn chào: logo "Mê Cung Ánh Sáng" + anh hùng đã chọn cao ~50 % màn đứng giữa, 3 nghề là 3 nút tròn hình đầu nhân vật bên dưới, chạm nghề → anh hùng đổi tư thế; tên điền sẵn (UX-02); một nút CHƠI. Dùng hình idle_down / attack có sẵn, không cần vẽ mới. |
| UX-14 | Vừa | TM | fix2-truoc / fix2-sau | Hình anh hùng trong thẻ nghề chỉ cao ~30 px (khung 56 px nhiều lề trong suốt) trong thẻ rộng 250–560 px. | **Đã sửa** (mục 4, S-2): phóng hình 1,45 lần, không đổi bố cục. |
| UX-15 | Vừa | UX | fix1-truoc / fix1-sau | 667×375: nút ↻ Tải lại (cố định góc trái trên) che chữ "Người chơi mới". | **Đã sửa** (mục 4, S-1). |

### 2.2 Trong mê cung: HUD, đánh quái, nhặt đồ, boss
| ID | Mức | Góc | Ảnh | Phát hiện | Đề xuất |
|---|---|---|---|---|---|
| UX-04 | Nặng | UX | 03, 16 | Khung "MỤC TIÊU" ở góc trên phải là **3 dòng chữ**: "Mê cung tự do · Tìm chìa khóa hình lá mở cổng · còn 3 cửa · có 0 chìa · +1", thêm "Quái Lv 2", "▼ xem hết", "Ngày · còn 4:21". Bé chưa đọc không biết phải làm gì; khung che ~28 % bề ngang ở 667. Nút 💡 Gợi ý có nhưng không nối với khung này. | Mục tiêu bằng icon: 🗝 0/3 → 🚪 (chìa nhặt được / số cửa) với chìa nhấp nháy khi nhặt; chữ chỉ hiện khi chạm khung hoặc bật Đọc to (tự đọc khi mục tiêu đổi). "Quái Lv 2" thành biểu tượng sọ + số hoặc bỏ khỏi HUD. Ngày/đêm thành mặt trời / trăng có vòng đếm, không chữ. |
| UX-05 | Nặng | UX · SP | 04, 13 | 1920×1080: HUD phóng to cùng tỉ lệ điện thoại: khung mục tiêu ~650 px, nút kỹ năng ~160 px, ô bản đồ nhỏ 340 px. Vùng nhìn mê cung **không rộng hơn** điện thoại, chỉ to hơn. PC trông như app điện thoại phóng to; các phím gợi ý (Esc / Tab / G / H / E / J / K / L) mọc thêm làm HUD rối hơn. | Khổ ≥ 1600: trần độ phóng HUD (khoảng 1,3–1,4 lần khổ 932) và cho camera thấy rộng hơn (thêm ô), hoặc khung chơi 16:9 có viền trang trí. Cần Ben ước vì đụng camera (FULLHD-ART đã có hình HD, đây là phần bố cục). |
| UX-06 | Vừa | UX · XH | 14 | Vào "Hang Gấu Rêu": 5 giây đầu chỉ thấy hành lang tối, chưa thấy boss; thanh máu boss chỉ hiện khi tới gần (HudScene bossBar). Không có lúc "giới thiệu boss". Xu hướng: trận boss trong game trẻ em có 1–2 giây giới thiệu (tên + hình boss lớn + nhạc đổi), thanh máu boss lớn trên đầu màn suốt trận. *Ảnh tĩnh, độ tin cậy vừa; cần xem bằng video.* | Khi vào hang: thẻ giới thiệu 1,5 s (hình boss + tên, tắt được khi giảm chuyển động), thanh máu boss hiện ngay từ đầu. |
| UX-07 | Vừa | UX | 05, 03 | Trên điện thoại (cảm ứng) nút kỹ năng vẫn hiện chữ phím **J / K / L** ở góc; nút chưa mở hiện chữ "L" to mờ + "Cấp 3". Chữ phím vô nghĩa với bé cầm điện thoại; nút khoá trông như nút hỏng. | Chế độ cảm ứng: ẩn chữ phím; nút khoá hiện 🔒 + số cấp lớn, viền đứt. (Code `TouchControls.setHints` ghi "cảm ứng → như cũ", nên đây là đổi quyết định, cần PO chốt.) |
| UX-16 | Vừa | UX · XH | 06 | Nhặt đồ hiện toast "Đã nhặt 1 món · Giữ 0 · Tự bán 1 · +43 vàng" (chữ dài) ở giữa đáy, cùng "Lên cấp 12!". Bé không đọc được, toast đè vùng chơi. Xu hướng: đồ / vàng **bay vào** icon Balo / túi vàng kèm số nảy "+43", không câu chữ. | Vàng / đồ nhặt: hiệu ứng bay vào icon Balo / vàng ở HUD, số nảy; toast chữ chỉ còn cho cảnh báo. Lên cấp: hiệu ứng toàn thân nhân vật + số cấp lớn 1 s. |
| UX-17 | Nhẹ | UX | 16 | 667×375: cụm nút phải (Nện, Búa Lao, Chấn Địa, Giáp Búa Kim, Dùng, Máu, bình) chiếm ~45 % bề ngang, bình và Máu nằm giữa vùng chơi. | Bình + Máu dời lên cột trên cụm nút hoặc gộp thành 1 nút túi đồ dùng nhanh ở khổ ≤ 700. |

### 2.3 Căn cứ: Balo, Sách, Trấn Phái, Cửa hàng, Pet
| ID | Mức | Góc | Ảnh | Phát hiện | Đề xuất |
|---|---|---|---|---|---|
| UX-09 | Vừa | UX · TM | 09, 18, 10 | Cột phải "👈 Chạm một món để xem" **trống** khi chưa chọn, chiếm ~25 % (932) đến ~40 % (667) bề ngang ở Balo, Sách, Trấn Phái, Cửa hàng. Phần giữa vì thế chật: Trấn Phái "Xem ở Nhật ký nhiệm vụ" gãy 3 dòng, tên đồ cửa hàng xuống 2 dòng, 1 tên đồ thành chữ dọc 4 dòng ở 667 ("Quyền Trượng Trăng Khuyết"). | Cột chi tiết chỉ mở khi đã chọn (ngăn kéo trượt từ phải, đóng bằng ✖), hoặc tự chọn món đầu tiên để cột luôn có nội dung. Ở Sách / Trấn Phái (đã có ô chi tiết riêng) thì ẩn hẳn cột này. |
| UX-08 | Vừa | TM | 07 | Mỗi ô đồ trong Balo có 2–4 dấu (mũi tên đỏ ↓, vòng tròn bộ, sao, số "1" góc dưới). Số "1" ở mọi ô trang bị là thừa (trang bị không chồng). Cả lưới nhìn "nhiễu", khó thấy món tốt. | Ẩn số lượng khi = 1; mỗi ô tối đa 1 dấu ưu tiên (▲ xanh "mạnh hơn" > bộ > sao); ↓ đỏ bỏ hẳn (món yếu hơn để màu ô tối đi là đủ). |
| UX-11 | Vừa | UX | 08 | Chi tiết món đồ: phần đồ bộ là 5 dòng số % nhỏ (12–13 px), dòng cuối bị cắt ("10 ⚔ +3.3% ❤ +4.4%"). Phần đầu đã gọn sau UR-01/UR-02, nhưng khối đồ bộ là mới. Bé chỉ cần biết "mạnh hơn hay yếu hơn". | Khối đồ bộ mặc định thu gọn: "🛡 Bộ 9/12 · ▲ mốc kế 10"; chạm mới mở bảng %. Đầu khung: một chip lớn ▲ +12 % Chiến lực (xanh) / ▼ (đỏ). |
| UX-10 | Vừa | UX · TM | 09 | Trấn Phái: hàng tab (📖 · ⭐ · lục giác · đũa · ◇◇◇ ◆8), 5 nút cây là 5 lục giác xám giống nhau, mũi tên ←, ◇◆◆◆, nhãn "Thử Gan", "Xem ở Nhật ký nhiệm vụ". Nút nào mua được, nút nào đang khoá vì lý do gì: bé không phân biệt bằng mắt. (Bố cục mới theo TRAN-PHAI-ASCENDANCY §7 sẽ thay; phát hiện này để giữ khi làm bản mới.) | Khi làm bản Ascendancy: nút mua được phải **khác hình** (sáng + viền nhấp nháy), không chỉ khác màu viền; lý do khoá là 1 icon to trên nút (📜 / 🔒 / ⭐); số điểm còn là 1 số to cạnh ngôi sao, không dùng chuỗi ◇◆. |
| UX-18 | Nhẹ | UX | sau-sửa-pet (after/p932, d1920) | Căn cứ: tab Balo còn vòng sáng (focus) trong khi tab Pet đang mở cũng sáng. Hai tab sáng cùng lúc, bé không biết đang ở đâu. | Vòng focus bàn phím / tay cầm khác kiểu với tab đang chọn (focus = viền đứt mảnh; đang chọn = nền sáng + gạch chân). |
| UX-19 | Nhẹ | TM | fix3-truoc / fix3-sau | Pet: hình pet ~20 px giữa thẻ rộng 240–500 px, trông như chấm nhỏ. | **Đã sửa** (mục 4, S-3). |

### 2.4 Bản đồ, Làng, Tổ đội, Tạm dừng, Cài đặt
| ID | Mức | Góc | Ảnh | Phát hiện | Đề xuất |
|---|---|---|---|---|---|
| UX-12 | Vừa | UX · XH | 11 | Thanh vùng ghi "Cấp 1–10 · Cấp 11–20 …" thay vì tên vùng; 4 vùng khoá là 4 ảnh chụp mê cung xám giống nhau. Không có gì gợi tò mò "vùng kế có gì". Xu hướng bản đồ thế giới trong game trẻ em: mỗi vùng một màu / biểu tượng riêng, vùng khoá vẫn thấy **bóng boss** và màu chủ đạo. Ngoài ra ở hồ sơ thử (cấp 26, đã hạ Gấu Rêu bằng lệnh dev) dòng dưới vẫn ghi "vùng kế cần cấp 11", có thể do trạng thái dev; cần Tester xác nhận bằng hồ sơ chơi thật. | Nút vùng: màu cổng (`gateColor` có sẵn trong regions.json) + bóng boss vùng đó + 🔒; chữ cấp nhỏ dưới. Thẻ Tester kiểm dòng "vùng kế cần cấp" với hồ sơ thật. |
| UX-13 | Vừa | TM · UX | 12, 13 | Làng là "nhà" của bé nhưng là sàn kim loại xám lặp, vài chậu cây; nhãn NPC "Robot Bin · Tự bán" bị khung HUD trái che, NPC bên phải bị cụm nút che; mục tiêu "đi tới cổng Rừng (phía trên)" là chữ. | Làng: lối đi sáng dẫn tới cổng (mũi tên chạy trên sàn), mỗi khu NPC một thảm màu + biển icon to; nhãn NPC tự né vùng HUD (đặt nhãn dưới chân khi ở mép). |
| UX-20 | Vừa | UX | 15 | Sảnh "Chơi cùng" khi không có mạng: hình địa cầu to mờ + 6 ô trống + "bạn ở xa", dấu 🌐✖ nhỏ ở góc. Bé không biết "không chơi qua mạng được lúc này"; không có lối khác rõ ràng. *(Chụp khi chặn mạng; bé mất wifi sẽ thấy giống vậy.)* | Trạng thái không mạng: 1 hình to (wifi gạch) + nút lớn "Chơi cùng trên 1 máy / cùng wifi" nếu có, + nút ↻ thử lại; bỏ 6 ô trống khi không dùng được. |
| UX-21 | Nhẹ | TM | 17 | Tạm dừng: 3 nút icon không chữ (↻ 🏠 🔓) xếp giữa, nhỏ hơn các nút chữ; "Phiên bản 0.9.1" trên bản `release/0.9.2` (package chưa nâng, đúng quy trình phát hành, nhưng người thử dễ hiểu nhầm). | 3 nút icon cùng cỡ hàng nút trên, có nhãn 1 từ (Tải lại · Làng · Khoá). Phiên bản: nhánh release ghi "0.9.2 (thử)" qua biến build, không nâng package. |

### 2.5 Product và hướng đi (góc nhìn chung)
| ID | Mức | Góc | Phát hiện | Đề xuất |
|---|---|---|---|---|
| SP-01 | Nặng | SP | Ở cấp 26 bé đã có: Balo 6 nhóm, đồ bộ 12 mốc, Sách chiêu + dạng 2 + Ấn, Trấn Phái 2 Lối, pet có sao, ghim cửa hàng, đua, chơi cùng, gacha điểm, sưu tập. Nhiều hệ chồng nhau, mỗi hệ một kiểu icon. Với bé 5–7 tuổi đây là quá tải; bé 8–10 thích nhưng cần dẫn dắt. | "Mở dần có ăn mừng": mỗi hệ mới chỉ hiện tab khi tới cấp mở, kèm 1 màn mở khoá to (đã có `tierUnlocked` cho chiêu, dùng cùng kiểu). Trước khi thêm hệ mới (0.9.3+), PO duyệt "ngân sách hệ" theo cấp. |
| SP-02 | Vừa | TM · XH | Bản sắc "anh hùng ngầu" mới nằm ở nhân vật; khung UI là thẻ bo tròn navy-tím, font tròn: an toàn nhưng chung chung, gần tông "app học tập" hơn "game siêu nhân / robot". Xu hướng game hành động cho trẻ: khung vát góc, vạch chéo, viền neon tương phản, chữ đậm hơi nghiêng, chuyển động bật nảy ngắn. | Một đợt "style pass" chỉ trên token (viền vát góc cho panel / nút chính, 1 màu nhấn neon, chữ tiêu đề đậm nghiêng), không đổi bố cục. Dom làm mẫu 3 màn (chào, HUD, Balo) trước để Harry duyệt. |
| SP-03 | Vừa | SP · UX | Chữ vẫn là kênh chính ở nhiều chỗ (mục tiêu, toast, nhiệm vụ, chi tiết đồ, Trấn Phái). Đã có Đọc to và icon trước chữ ở nhiều nút, nhưng chưa có luật chung "mọi thông tin bắt buộc phải có dạng không chữ". | Luật thiết kế "không chữ vẫn chơi được" (icon + số + đọc to) và một lượt soát theo luật đó cho 5 màn chính; ghi vào DoD của story UI. |

Tổng: **24 phát hiện** (Nặng 6 · Vừa 14 · Nhẹ 4), trong đó 3 đã sửa.

## 3. So với game trẻ em được ưa thích hiện nay (thể loại / xu hướng)
| Xu hướng | Game mình đang ở đâu | Khoảng cách |
|---|---|---|
| Sảnh có nhân vật to, một nút CHƠI | Form nhập tên + danh sách người chơi | Lớn (UX-01, UX-02, UX-03) |
| Thông tin bằng icon, số nảy, đồ bay vào túi | Toast chữ, mục tiêu chữ | Lớn (UX-04, UX-16) |
| Boss có giới thiệu, thanh máu lớn | Thanh máu khi tới gần | Vừa (UX-06) |
| Bản đồ thế giới nhiều màu, vùng khoá hé lộ | Thanh "Cấp 11–20" + ảnh xám | Vừa (UX-12) |
| Mở hệ dần, mỗi lần mở có ăn mừng | Nhiều hệ cùng lúc | Vừa (SP-01) |
| Không ép nạp, không hộp quà may rủi, chơi cùng an toàn | Đã đúng (luật dự án) | Không: giữ |
| Cảm ứng to, không cuộn | Đã đúng (0 cuộn, 0 nút < 44 px) | Không: giữ |

## 4. Đã sửa ngay (thuần hình, không đổi luật / màn / nút)
Commit `c28751ff` trên `release/0.9.2`; một tệp `src/ui/uiShared.css`, +6 dòng CSS.

| Mã | Lỗi | Sửa | Trước | Sau | Đo |
|---|---|---|---|---|---|
| S-1 | 667×375: nút ↻ che chữ "Người chơi mới" | `.register-panel > .eyebrow { padding-left: 48px }` khi cao ≤ 500 px (cùng cách B-280 của bảng Người chơi) | fix1-truoc-667 | fix1-sau-667 | nút ↻ 8–56 px, chữ bắt đầu x = 78 (667) / 112 (812 sa) / 124 (932): **không chồng** |
| S-2 | Hình anh hùng trong thẻ nghề ~30 px | `transform: scale(1.45)` cho `.register-panel .class-card .asprite` (không đổi bố cục) | fix2-truoc-932 | fix2-sau-932 | cuộn 0, nút nhỏ 0, chồng 0 ở 667 / 812 sa / 932 |
| S-3 | Hình pet ~20 px giữa thẻ trống | `transform: scale(1.5); transform-origin: center 85%` cho thẻ pet (lớn lên phía trên, không đè tên) | fix3-truoc-1920 / -667 | fix3-sau-1920 / -667 | cuộn 0, nút nhỏ 0, chồng 0 ở 667 / 812 sa / 932 / 1920 |

Kiểm: `npx tsc --noEmit` sạch · `node tools/check-boundaries.mjs` OK · golden không đổi (không đụng `src/sim`) · e2e các màn bị đụng (`ui_review_top10`, `ur_k245_iphone`, `b280_web_pad`, `smallfixes`; cổng 5303, chromium): **58/62 xanh**. 4 đỏ (Cài đặt tab icon 667 + 932, coach 932, Hành trình UR-19 667) **cũng đỏ trên bản gốc chưa sửa** (chạy lại không có CSS của thẻ này: 5/6 đỏ, UR-19 932 thêm đỏ = chập chờn), không thuộc màn bị đụng → thẻ DR-22.

## 5. Thẻ đề xuất cho backlog (Jarvis + Mia xếp kế hoạch)
Ước lượng: S ≤ ½ ngày-agent · M ≈ 1–2 · L ≥ 3. Ưu tiên đề xuất: Critical / High / Medium / Low. Không thẻ nào thêm chế độ chơi; các thẻ đổi luật hiển thị có ghi "cần PO chốt".

| Mã | Mô tả 1 dòng | Lý do (phát hiện) | Ước | Ưu tiên |
|---|---|---|---|---|
| DR-01 | Màn chọn người chơi: nút ▶ Chơi to trên thẻ nhân vật gần nhất; "+ Người chơi mới" thành nút phụ | UX-01: bé bấm nhầm tạo người mới | S | Critical |
| DR-02 | Đăng ký: điền sẵn tên theo nghề + nút 🎲 tên; nút Bắt đầu sáng ngay (vẫn kiểm tên như cũ) · cần PO chốt | UX-02: bé chưa biết gõ kẹt màn đầu | S | Critical |
| DR-03 | Mục tiêu HUD bằng icon (🗝 0/3 → 🚪), chữ khi chạm / Đọc to; ngày-đêm thành mặt trời / trăng | UX-04 | M | High |
| DR-04 | Màn chào: logo + anh hùng to giữa màn, 3 nút nghề hình đầu, một nút CHƠI (dùng hình có sẵn) | UX-03 | M | High |
| DR-05 | PC ≥ 1600: trần độ phóng HUD + camera thấy rộng hơn (Ben ước) | UX-05 | M | High |
| DR-06 | Căn cứ: cột chi tiết thành ngăn kéo chỉ mở khi chọn (hoặc tự chọn món đầu); ẩn ở Sách / Trấn Phái | UX-09 | M | High |
| DR-07 | Vào hang boss: thẻ giới thiệu 1,5 s + thanh máu boss hiện ngay | UX-06 (cần video xác nhận trước) | S | Medium |
| DR-08 | Cảm ứng: ẩn chữ phím J/K/L; nút khoá 🔒 + số cấp · cần PO chốt (đổi quyết định "như cũ") | UX-07 | S | Medium |
| DR-09 | Bản đồ: nút vùng có màu cổng + bóng boss + 🔒, chữ cấp nhỏ dưới | UX-12 | S | Medium |
| DR-10 | Làng: lối sáng dẫn tới cổng, thảm màu + biển icon khu NPC; nhãn NPC né HUD | UX-13 | M | Medium |
| DR-11 | Balo: ẩn số lượng = 1, mỗi ô tối đa 1 dấu ưu tiên, bỏ ↓ đỏ | UX-08 | S | Medium |
| DR-12 | Chi tiết đồ: khối đồ bộ thu gọn mặc định + chip ▲/▼ Chiến lực to | UX-11 | S | Medium |
| DR-13 | Nhặt đồ / vàng bay vào icon HUD, số nảy; lên cấp hiệu ứng nhân vật; toast chữ chỉ cho cảnh báo | UX-16 | M | Medium |
| DR-14 | "Mở dần có ăn mừng": tab hệ chỉ hiện khi tới cấp mở + màn mở khoá; PO duyệt "ngân sách hệ" theo cấp | SP-01 | L | High |
| DR-15 | Style pass "anh hùng ngầu" trên token (viền vát, neon nhấn, tiêu đề đậm nghiêng): mẫu 3 màn cho Harry duyệt | SP-02 | L | Medium |
| DR-16 | Luật "không chữ vẫn chơi được" vào DoD story UI + soát 5 màn chính | SP-03 | M | High |
| DR-17 | Sảnh Chơi cùng khi mất mạng: hình wifi gạch + lối "chơi trên 1 máy / cùng wifi" + ↻ | UX-20 | S | Medium |
| DR-18 | Tab Căn cứ: focus khác kiểu với tab đang chọn | UX-18 | S | Low |
| DR-19 | Tạm dừng: 3 nút icon cùng cỡ + nhãn 1 từ; nhánh release hiện "0.9.x (thử)" qua biến build | UX-21 | S | Low |
| DR-20 | 667: dời bình + Máu khỏi giữa vùng chơi (cột trên cụm nút) | UX-17 | S | Low |
| DR-21 | Tester: kiểm dòng "vùng kế cần cấp 11" trên bản đồ với hồ sơ chơi thật (không dùng lệnh dev) | UX-12 (nghi lệch chữ) | S | Medium |
| DR-22 | Dev/Tester: 4 e2e đỏ sẵn trên `release/0.9.2` @ 4b030c4b (`ui_review_top10` #3#9 cài đặt 667/932, #5 coach 932, `ur_k245_iphone` UR-19 hành trình) — sửa test hoặc code | Kiểm ở mục 4 | S | High |

Gợi ý gom đợt: **0.9.3 "Vào game dễ"** = DR-01, 02, 04 (+ 18) · **0.9.4 "Không chữ vẫn chơi"** = DR-03, 08, 13, 16 · **0.9.5 "Căn cứ gọn"** = DR-06, 11, 12, 14 · **PC Full HD** = DR-05 · **Thế giới sống** = DR-07, 09, 10, 15.

## 6. Căn cứ quyết định
- Đã đọc / chơi: `origin/release/0.9.2` @ `4b030c4b` (chơi thật 4 khổ, 28 màn); `Docs/design/SKILL-VISUAL-AUDIT.md` v1.00, `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.01 §7, `Docs/design/UI-REVIEW-IP14PM.md` v1.00 (nhánh `docs/us-092` @ `93ad63a6`) để không lặp; code `src/ui/{screens,base,talentTab,uiShared}.tsx/css`, `src/game/input/TouchControls.ts`, `src/game/scenes/HudScene.ts` (chỉ đọc để kiểm phát hiện).
- Cách xếp hạng: tác động tới bé 5–7 tuổi chưa đọc (kẹt / bấm nhầm > khó hiểu > xấu), nhân tần suất gặp (màn đầu, HUD > màn phụ).
- Chọn sửa 3 mục vì thuần CSS, không đổi bố cục / luật / chữ, đo được ở 4 khổ. Không sửa UX-07 (chữ phím) dù nhỏ vì code ghi rõ là quyết định cũ → để PO chốt (DR-08).
- Giả định: hồ sơ dùng lệnh dev nên một vài trạng thái (bản đồ "vùng kế cần cấp 11") có thể khác người chơi thật → tách thẻ Tester DR-21. Boss (UX-06) chỉ từ ảnh tĩnh → ghi độ tin cậy vừa.
- So xu hướng: chỉ nói thể loại / kiểu (sảnh nhân vật, icon thay chữ, boss intro, bản đồ thế giới), không chép game cụ thể.
- Độ tin cậy: cao cho phần đo DOM và ảnh; vừa cho phần cảm nhận thẩm mỹ / xu hướng (ý kiến chuyên môn, cần Harry duyệt).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Tạo: chơi thật 0.9.2 ở 4 khổ, 24 phát hiện, Top 10, 3 sửa CSS (S-1…S-3, commit c28751ff), 22 thẻ DR | (Designer) Dom · K-251230-403 |
