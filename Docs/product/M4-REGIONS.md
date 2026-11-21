# M4 — Đặc tả triển khai Vùng 2–5

Ngày lập: 2026-10-17 · Dùng cho Epic **E15** (Docs/product/PLAN.md).
Nguồn: `Design/03-ban-do/{2..5}-*`, `Design/04-quai/map-{2..5}-*`, `Design/05-boss/boss-{2..5}-*`, `Design/02-nhan-vat/*/*-skills`, `Design/07-trang-bi/3-bo-trang-bi/equipment-sets`, `Design/08-cua-hang/forge`, `Design/00-tong-quan/Main`, `Input/me_cung_anh_sang_game_context_v1_1.md` (gọi tắt **Input**), `Design/_kit/DECISIONS.md` (**DEC**, ghi đè mọi chữ "đề xuất"/"cần chốt").
Quy ước: số trích nguyên văn từ bảng. **(*)** = suy luận/tự chọn, chưa có trên bảng hay trong DEC. **[cb]** = "[chờ cân bằng]".

---

## 0. Phương án dùng cho từng bảng

| Bảng | Phương án dùng | Căn cứ |
|---|---|---|
| Map 2 Mỏ Pha Lê | **A · Hầm khoan đường ray** | bảng "Đề xuất" (DEC không nhắc) |
| Map 3 Đầm Lầy Sương | **A · Cầu thép & ống dẫn** | bảng "Đề xuất" |
| Map 4 Thành Cổ Bánh Răng | **A · Xưởng dây chuyền** | bảng "Đề xuất" |
| Map 5 Lâu Đài Nhật Nguyệt | **A · Pháo đài gương** | DEC (ĐÃ CHỐT) |
| Quái Map 2 | **A · Golem pha lê** | bảng "Đề xuất" |
| Quái Map 3 | **A · Nấm Chiến Giáp** | DEC (ĐÃ CHỐT) |
| Quái Map 4 | **A · Lính Máy Dây Cót** | bảng "Đề xuất" |
| Quái Map 5 | **B · Long Giáp Nhật Thực** | bảng "Đề xuất" (bảng Map 5 A cũng tham chiếu "Long Giáp") |
| Boss 2 | **A · Cua Xe Khoan** | DEC |
| Boss 3 | **A · Nấm Lò Phản Ứng** | DEC |
| Boss 4 | **A · Hiệp Sĩ Thành Lũy** | bảng "Đề xuất" — **DEC không có mục Boss 4** |
| Boss 5 | **A · Rồng Vành Nhật Thực** | DEC |

Mã vùng/boss đã có trong `src/content/data/regions.json`: `crystal_mine/crystal_crab`, `mist_swamp/giant_mushroom`, `gear_citadel/mech_knight`, `sun_moon_castle/eclipse_dragon`.

---

## 1. Tiến trình chung

### 1.1 Vùng, cấp, quy mô (Input 7.1)
| # | Vùng | Cấp quái | Maze tham chiếu | Cơ chế (Input) | Boss tuyến chính | Màu cổng (DEC) |
|---|---|---|---|---|---|---|
| 2 | Mỏ Pha Lê | 11–20 | 35 × 35 | Công tắc, xe mỏ, cửa pha lê | Cua Pha Lê, cấp 20 | cyan |
| 3 | Đầm Lầy Sương | 21–30 | 45 × 45 | Sương, nền chậm, cầu cần sửa | Nấm Khổng Lồ, cấp 30 | hồng |
| 4 | Thành Cổ Bánh Răng | 31–40 | 55 × 55 | Tường đổi chỗ, phòng xoay, bẫy chu kỳ | Hiệp Sĩ Máy, cấp 40 | đồng |
| 5 | Lâu Đài Nhật Nguyệt | 41–50 | 65 × 65 | Kết hợp cơ chế, ánh sáng, đường nhiều lớp | Rồng Nhật Thực, cấp 50 | vàng |

Kích thước là cho **một maze tham chiếu**; maze lớn chia chặng + điểm an toàn; mỗi vùng có tuyến chính + mê cung phụ chơi lại được. Quái vùng cũ không tự tăng cấp theo người chơi.

### 1.2 Thứ tự mở vùng (Input 7.2 + DEC)
Rừng → Mỏ → Đầm → Thành Cổ → Lâu Đài (tuyến tính). Mở vùng kế tiếp **vĩnh viễn** khi: hoàn thành điều kiện cổng tuyến chính (đánh boss / khôi phục Đèn Trụ / đủ chìa) **và** đi tới lối thoát **và** tương tác xác nhận rời maze. Đánh boss mà chưa ra lối thoát = chưa mở. Thoát maze phụ không thay lối thoát tuyến chính. Cấp vùng chỉ là khuyến nghị — **không khóa cấp cứng**.
Tháp Đèn Trụ ở làng: 5 đoạn năng lượng, mỗi vùng hoàn thành thắp 1 đoạn (màu cổng vùng). Hiện cổng vùng 2–5 đang khóa (PROGRESS M3) → mở theo cờ vùng.

### 1.3 Quy tắc chung mọi vùng 2–5 (lặp lại trên cả 4 bảng map)
- Ô chuẩn 64 × 64 px. Chìa không bao giờ nằm sau cửa nó mở. Công tắc/cần gạt luôn **gạt lại để đặt lại**, không khóa đường.
- Rương mở xong giữ nắp mở (không biến mất). Điểm an toàn: vòng cyan chặn quái + đòn, hồi HP/mana, lưu.
- Lối thoát: tối khi chưa đủ điều kiện, sáng + mũi tên khi mở, tương tác để xác nhận rời.
- Cửa phòng boss nhìn thấy từ ~2 ngã rẽ trước; **điểm an toàn ngay ngoài cửa**.
- Ngày–đêm: chu kỳ 10 phút (5' ngày / 5' đêm). Ngày tầm nhìn 8–10 ô (vẽ 9 ô). Đêm phủ `#0B0E24` tới độ mờ .6, tầm nhìn co 9 → 4,5 ô trong **45 giây**, báo trước **10 giây** (biểu tượng trăng + chữ "Trời sắp tối"). Quái ngoài vùng sáng ẩn; vùng cam báo trước luôn vẽ trên lớp tối. Câu đố tuyến chính không phụ thuộc pha ngày/đêm. (Code hiện báo trước 20 s — PROGRESS M2; giữ hoặc đổi 10 s (*).)
- Nhạc ngày/đêm crossfade 8 giây.
- Quái thường: 20% rơi 1 trang bị; tinh anh: 60%, EXP/vàng cao hơn, độ hiếm tốt hơn. Mảnh/Lõi vùng **chỉ từ boss**, quái thường không rơi. Đồ ghi nhận ngay khi hạ quái; bay về chỉ là hình.
- Mọi số tốc độ/sát thương/hồi chiêu quái: [cb].

---

## 2. Vùng 2 · Mỏ Pha Lê (A · Hầm khoan đường ray)

**Bối cảnh:** hầm do máy khoan khổng lồ đào xuyên mạch pha lê; Bóng Tối thấm vào pha lê. Hầm thẳng khớp lưới; **đường ray chạy dọc tuyến chính** (nhìn ray là biết hướng). Dây tím nối cần gạt với cửa pha lê cùng màu. Rủi ro: tông đá xanh xám nặng mắt → dựa mạch pha lê + đèn máy tạo nhịp màu.

**Bảng màu (lấy từ SVG ô gạch):**
| Vai trò | Hex |
|---|---|
| Sàn hầm | `#1A2034`, ron `#222A40`, vết khoan `#262E45` |
| Tường đá | mặt `#3B4560`, cạnh sáng `#5E6A8A`, chân/tối `#262E45` |
| Mạch pha lê | cyan `#2DE2FF`, tím `#B266FF` (tím đậm `#8A4CE0`, sáng `#F2E6FF`) |
| Thép/máy | `#5B6478`, `#3E4658`, `#8C97AD`, sáng `#DDE6F5` |
| Gỗ tà vẹt ray | `#6B4A3A` |
| Cảnh báo | cam `#FF7A1A`, vàng sọc `#FFD23F` |
| Bóng Tối / cổng sinh quái | `#8A2BE2`, `#2A1747`, `#4A2D78`, lõi đỏ `#FF4D2E` |
| Đèn trạng thái | tắt `#4A4F5E`, bật lime `#9BFF3C` |

**Ô gạch & đạo cụ:** Sàn hầm khoan (vết khoan vòng cung, mảnh pha lê trang trí) · Tường đá mạch pha lê (ban đêm là điểm định hướng nhỏ) · Cửa khóa thép trượt 2 cánh + chìa pha lê (ổ thoi cyan) · Cần gạt công tắc (màu núm = màu cửa liên kết) · Bẫy đá rơi · Rương mỏ (ngõ cụt, cuối nhánh ray) · Điểm an toàn = trạm đèn mỏ · Lối thoát = lồng thang máy (sàn sáng cyan khi mở) · Xe mỏ · Ray + bộ ghi · Cửa pha lê · Máy khoan khổng lồ (địa danh) · Cổng sinh quái pha lê · Cửa phòng boss (cửa hầm tròn khảm pha lê, 2 đèn mắt đỏ cam).

**Cơ chế — luật chính xác:**
- **Xe mỏ:** đẩy hoặc ngồi lên; **chỉ chạy trên ray**; về điểm đầu bằng **nút đặt lại**. Nảy 1 khung ở mối nối ray. Khi chạy nhanh: tia lửa vàng ở bánh. Có còi/đèn báo trước khi chạy qua.
- **Ray + bộ ghi:** đèn cam chỉ nhánh đang chọn; đổi ghi → xe đi nhánh khác.
- **Cửa pha lê:** mở bằng công tắc cùng màu **hoặc chuỗi công tắc**; mở = tinh thể rút xuống sàn / vỡ thành mảnh tím → hạt cyan, sóng nhẫn 0,4 s; âm "ngân 3 nốt đi lên".
- **Bẫy đá rơi:** vòng cam nét đứt + bóng to dần **1 giây** + bụi rơi, rồi đá chạm đất (6 khung bóng → rơi 2 → vỡ 4 · 12 fps). Âm đá lạo xạo 1 s trước.
- **Cổng sinh quái:** phá lõi đỏ để đóng; thanh tẩy xong pha lê chuyển cyan (dùng cho nhiệm vụ loại 6 (*)).
- **Máy khoan:** địa danh 3 × 2 ô, mỗi nhánh lớn một máy, đèn mắt khác màu để nhớ nhánh; `drill_idle` quay khi có điện, đứng yên khi mất điện.
- Quái + ray (độ Khó): dụ Golem Đấm Thạch lên ray, xe mỏ chạy qua (có đèn báo) → choáng 2 giây.

**Ngày/đêm:** dưới lòng đất "ngày" = đèn hầm bật, "đêm" = đèn hầm tắt từng dãy (chập chờn 3 lần rồi tắt dần trong 45 s). Mạch pha lê lóe sáng nhẹ nhưng không soi đường. Đèn mỏ dự phòng ở trạm sáng bán kính 2,5 ô. Drone trong vùng sáng vẫn thấy, ở xa bị ẩn.

**Clip môi trường:** `crystal_glint` 6 khung · 10 fps lặp (lệch pha ngẫu nhiên) · `minecart_roll` 4 · 12 lặp · `drill_idle` 8 · 16 lặp · `rail_switch` 3 · 12 · `crystal_gate_open` 8 · 14 · `rockfall` 6+2+4 · 12.
**VFX:** bụi pha lê 15–25 hạt cyan/tím; pha lê nhiễm Bóng Tối: vết nứt tím nhịp 1,5 s.
**Âm:** ngày synth bass + gõ kim loại + kèn đồng ~112 BPM; đêm pad lạnh + chuông pha lê ~80 BPM.
**Địa danh:** máy khoan sọc cam đỗ giữa chừng; cửa hầm tròn phòng boss.

### 2.1 Quái Vùng 2 · A · Golem pha lê (cấp 11–20)
Tín hiệu chung: pha lê trên người **sáng lên = sắp đánh**. Bảng màu chung: đá `#262E45 #3B4560 #5B6478`, pha lê `#B266FF` / `#8A2BE2` / sáng `#F0E2FF`, mắt đỏ `#FF4D2E`. Kích thước: bảng không ghi (*: dùng khung quái chuẩn như Map 1).

| Tên | Vai | Hình dáng | Hành vi & báo trước | Xử lý |
|---|---|---|---|---|
| **Golem Đấm Thạch** | Cận chiến | golem đá vai mọc pha lê tím, nắm đấm đá khổng lồ, khe mắt đỏ | Đi chậm tới gần, giơ 2 nắm đấm, pha lê vai sáng rồi nện: **sóng xung kích tròn bán kính 1,5 ô**. Nắm đấm **cắm đất 1 s** | lùi ra ngoài vòng, đánh khi nắm đấm cắm |
| **Tinh Thể Phóng Mảnh** | Đánh xa | cụm 3 cột pha lê tím lơ lửng trên đế đá, 1 mắt đỏ | Giữ cách **5 ô**, chiếu **3 đường ngắm tím 0,6 s** rồi phóng 3 mảnh theo quạt hẹp; không xuyên tường | nấp sau cột đá/xe mỏ, hoặc đứng giữa 2 đường ngắm |
| **Golem Khiên Lăng Kính** | Phòng thủ | golem vai rộng cầm khiên lăng kính nhiều mặt | Khiên chặn mọi đòn phía trước; đạn bị **bật lệch sang bên** (không quay về người chơi). Đập khiên theo quạt cam, sau đó **khiên nhấc lên 1,5 s** | vòng ra sau / chờ cú đập |
| **Trụ Cộng Hưởng** | Hỗ trợ | cột pha lê tím trên đế đá 3 chân, vòng sóng | Đứng sau nhóm, **ngân 1 s** rồi phủ khiên pha lê (chặn **1 đòn**) lên quái trong vòng tím. Trụ bị hạ → mọi khiên vỡ | phá trụ trước |
| **Golem Thạch Anh Tím** | Tinh anh | khối đá kín → biến hình tách vỏ (4 mảnh) lộ lõi thạch anh + hàng gai sau lưng; hào quang `#8A2BE2` | Tách vỏ, **nạp 1 s** → hàng gai mọc dần theo chuỗi ô cam về phía người chơi; gai đứng **3 s** như tường tạm, **chặn cả đạn** | bước ngang khỏi chuỗi, rồi nấp sau gai |

**Biến thể độ khó:** Trung bình — nhóm 2–3; phòng có công tắc/cửa pha lê không đặt quái đánh xa canh cửa; cột đá/xe mỏ dừng luôn gần Tinh Thể. Khó — Trụ đứng sau cửa pha lê (phải bấm công tắc mở đường vòng); combo xe mỏ làm choáng 2 s. Rất khó — Thạch Anh Tím + Tinh Thể (gai vừa nguy hiểm vừa là chỗ nấp); Golem Khiên chắn trước Trụ.
**Clip (10 fps):** idle 6 lặp · move 8 lặp · windup 6 (0,6 s) · attack 4 (khung 2 = sát thương/phóng) · hurt 2 (khung 1 chớp trắng + vụn đá) · poof 10 (1–2 mắt tắt, 3–5 vỏ nứt, 6–10 pha lê tím → cyan). Tinh anh thêm: transform 10 · spikes 6 (mỗi khung 1 gai).
**VFX (24 fps):** mảnh pha lê tam giác `#B266FF` lõi trắng; đường ngắm tím nét đứt đậm dần; sóng xung kích nhẫn cam; khiên quái lục giác tím vỡ 6 mảnh.
**Âm:** đá nện "ầm" vang hang · "víu" pha lê · "keng" thủy tinh · "uuung" · vỏ nứt "rắc" + gai "xoảng".

### 2.2 Boss 2 · Cua Pha Lê — A · Cua Xe Khoan (cấp 20)
**Ngoại hình:** cua cơ giới thân thấp rộng như xe tăng, **6 chân thép**, đi ngang; lưng mọc chùm pha lê cyan + tím ("vỏ khóa"); kính mắt ngang 2 khe đỏ; **càng trái = mũi khoan** sọc cam cảnh báo, **càng phải = kìm lớn răng pha lê**; lõi tím dưới mặt nạ thân. Màu: `#8C97AD #5B6478 #232A45 #444C60`, pha lê `#2DE2FF #B266FF #8A2BE2`, mắt `#FF4D2E`. Cần viền thân thép rõ để không lẫn cột pha lê.
**Phòng:** hang chữ nhật, **2 đường ray xe mỏ chạy ngang**, **2 công tắc ở tường trái**, **3 cột pha lê** để nấp. Mọi đòn: vùng cam + tiếng báo 0,8–1 s. Biến hình giữa pha **2 s**, bất tử, không đánh. Độ khó cao: +1 lần lướt ngang, +1 vòng mưa pha lê, rút ngắn quãng nghỉ, **không rút ngắn báo trước**.

| Pha | HP | Đòn | Báo trước | Cơ chế phòng / xử lý | Sơ hở |
|---|---|---|---|---|---|
| GĐ1 Dạng Bọc Giáp | 100% → **50%** (DEC) | **Kẹp Đập**: vùng chữ nhật **3 × 2 ô** trước mặt. **Lướt Ngang**: chạy hết chiều phòng theo dải **2 ô**, dừng trên 1 đường ray | kìm giơ, răng sáng cyan + "cạch–cạch" **0,8 s**; lướt: 6 chân gõ **3 nhịp** + dải cam ngang **1 s** | Cua đứng trên ray → ray sáng lime `#9BFF3C`; bấm công tắc **cùng hàng** → xe mỏ lao tới đâm | trúng xe mỏ: **lật ngửa 3 s**, lõi tím dưới bụng lộ — đánh tự do |
| Biến hình | — | thu càng · tách vỏ · khóa pháo (3 nhịp) | — | vỏ tách làm 2 bệ pháo hai bên, mũi khoan bọc pha lê tím | — |
| GĐ2 Dạng Pháo Pha Lê | 50% → 0% | **Tia Lăng Kính**: 2 bệ hợp lại bắn tia thẳng về người chơi (tia giữ 0,6 s); cột pha lê chặn. **Mưa Pha Lê**: 3 khối rơi xuống 3 vòng (1 vòng luôn gần người chơi) | 2 mũi pháo sáng trắng + "ù–ù–ù" **1 s**, đường cam trên sàn; mưa: bóng tròn cam + đá nứt **1 s** | Mỗi tia làm cột nứt (3 mức); **cột vỡ sau 3 lần trúng** (DEC); đứng lên công tắc để dựng cột mới (**2 s**) | sau mỗi tia **quá nhiệt 3 s**, lõi tím nhấp nháy, đánh lõi sát thương tăng [cb] |

**Chống kẹt (DEC):** nếu người chơi **không bấm công tắc**, cua **tự lật sau 2 lần lướt**. (*) Cột vỡ hết vẫn dựng lại được bằng công tắc → luôn có chỗ nấp.
**Thanh tẩy:** bệ pháo gập về lưng, 6 chân khuỵu; vết nứt tím bong thành mảnh sáng, vỏ tím → trong suốt cyan, mắt đỏ → cyan; cua đứng dậy khoan mở lối hầm tiếp theo, ở lại mỏ làm "máy đào" giúp thợ mỏ.
**Thưởng mỗi chiến thắng hợp lệ:** EXP/vàng [cb] · 1 trang bị bảo đảm đúng nghề cấp 11–20, **ưu tiên Găng hoặc Giáp** chủ đề Pha Lê (DEC: ưu tiên theo slot trên bảng (*)) · **Mảnh Pha Lê ×2** (≥2) · **Huy hiệu Mỏ ×1** · **Lõi Pha Lê +1 xác suất 20%** · có thể thêm sách/trang bị. Thưởng 1 lần/chiến thắng; hành trình mới vẫn nhận nguyên liệu.
**Clip:** intro 24 · 12 fps (khoan thủng vách chui ra; pha lê sáng k18, mắt đỏ k22) · idle_bocgiap 8 · 10 lặp · di_ngang 8 · 12 lặp · kep_dap 12 · 12 (k1–8 chuẩn bị, **k9 sát thương**, 10–12 rút) · luot_ngang 6 chuẩn bị + 6 lướt lặp · 14 fps (k7 bắt đầu sát thương) · lat_ngua 10 vào + 4 lặp 3 s · 10 fps · bien_hinh_1to2 24 · 12 (2 s, không nhận sát thương) · tia_lang_kinh 14 · 12 (k1–12 nạp, k13–14 bắn) · mua_pha_le 10 · 12 · qua_nhiet 6 · 8 lặp 3 s · thanh_tay 30 · 12.
**VFX:** vùng cam `#FF7A1A` 35% viền nét đứt đậm dần 0,8–1 s; tia lăng kính trắng lõi cyan viền tím, va cột tỏa cầu vồng nhỏ.
**Âm:** nhạc boss điện tử + rock 126 BPM, celesta; GĐ2 thêm arpeggio + dàn dây. Còi xe mỏ "tu–tu" trước khi chạy.

---

## 3. Vùng 3 · Đầm Lầy Sương (A · Cầu thép & ống dẫn)

**Bối cảnh:** sương che lối, bùn làm chậm, cầu gãy cần bộ phận để sửa; dưới nước là ống dẫn + đèn tín hiệu của trạm cổ — nối lại mạng ánh sáng thì sương tan, đường mở. **Ván = đi được, nước = tường**. Lối đi hẹp đúng 1 ô; phòng chiến đấu là sàn rộng riêng; cần bộ ván nối: thẳng, góc, ngã ba, ngã tư, đầu cụt (+ gãy).

**Bảng màu:**
| Vai trò | Hex |
|---|---|
| Sàn ván cầu | `#7A6A52`, tối `#5E5040`, viền thép `#5B6478`, đinh `#DDE6F5` |
| Nước sâu (tường) | `#1F5A55`, `#2E7A72`; cọc ống thép `#3E4656` đai đồng `#B87333` |
| Bùn | `#6B5A40`, `#4A3F2E`, `#33291C`, `#2E2518` |
| Sương | `#BFE3DA` opacity .45, 2 lớp |
| Nấm/ quái phát quang | hồng `#FF4D8D`, `#E0407A`, `#D63B74`; tím `#C99BFF` |
| Đèn tín hiệu | cam `#FF7A1A`; van đỏ `#FF4D2E` → lime `#9BFF3C` |
| Khóa/lối thoát | vàng `#FFD23F`; bộ phận cầu cyan `#2DE2FF` |

**Ô gạch & đạo cụ:** Sàn cầu ván thép (5 mảnh nối, viền thép sáng = mép an toàn) · Tường nước sâu + cọc ống (cọc ở góc) · Cửa van khóa + chìa van (ổ vuông cùng hình chìa) · Cần gạt van (đèn đỏ → lime) · Mạch bùn phun (bẫy) · Rương chống nước · Điểm an toàn = phao tín hiệu · Lối thoát = cửa ống cống (sáng vàng + mũi tên) · Nền bùn chậm · Cầu gãy cần sửa · Sương + đèn xua sương · Cửa phòng Nấm Khổng Lồ (mái nấm hồng bọc thép, quầng tím).

**Cơ chế — luật chính xác:**
- **Nền bùn chậm:** màu sẫm hơn sàn, viền nét đứt; **tốc độ 60%** (đề xuất); **luôn có đường vòng không lội**.
- **Cầu gãy:** vạch vàng–đen ở mép gãy; tấm cầu "bóng ma" viền cyan chỉ chỗ đặt; bộ phận phát sáng cyan nằm ở **nhánh khác**. Đặt bộ phận → `bridge_repair` 8 khung · 12 fps, tia điện cyan chạy dọc ván, chữ "KHỚP!" (tùy chọn).
- **Sương + đèn xua sương:** sương che nhưng **không chặn đường**. Bật đèn → tan sương **bán kính 3 ô** (vòng sóng cyan đẩy sương trong 1,5 s). Nối đủ mạng đèn → mở đường (nhiệm vụ 9 Rất khó). Mảng sương ban đêm **không làm vùng sáng co dưới 4 ô**.
- **Mạch bùn phun:** vòng cam + bong bóng **1 s** trước khi phun; nhịp cố định, đi qua khi tắt; chu kỳ **4 s** (báo 4 khung → phun 3 → tắt 3 · 12 fps).
- **Cần gạt van:** gạt lại để đặt lại, không phá lượt thử.

**Ngày/đêm:** Lõi Ánh Sáng 4,5 ô; đèn tín hiệu cam bán kính 2,5 ô. Đèn tín hiệu trên cọc xuyên sương là địa danh + mạng đèn nhiệm vụ.
**Clip môi trường:** water_ripple 6 · 8 lặp · mist_drift 2 lớp thị sai 40 s/vòng · signal_blink 2 · 2 fps · mud_geyser (chu kỳ 4 s) · bridge_repair 8 · 12 · mushroom_pulse 4 · 6 lặp.
**Âm:** ngày synth bass + trống điện tử + marimba ~100 BPM; đêm pad tối + cello ~80 BPM. Bùn sủi tăng dần 1 s trước phun.
**Địa danh:** đèn tín hiệu cam trên cọc; cửa hang nấm quầng tím.

### 3.1 Quái Vùng 3 · A · Nấm Chiến Giáp (DEC, cấp 21–30)
Họ nấm bị nhiễm: thân tím than bọc giáp thép, mũ hồng góc cạnh có đốm phát quang. **3 tín hiệu luôn sáng xuyên sương/đêm:** đốm hồng `#FF4D8D`, mắt đỏ cam `#FF4D2E`, vết nứt tím `#8A2BE2`. Màu chung: giáp `#5B6478 #8C97AD #232A45`, thân `#2A1747`, mũ `#E0407A`. Phân vai bằng vũ khí + dáng mũ. Kích thước: không ghi (*).

| Tên | Vai | Hành vi & báo trước | Xử lý |
|---|---|---|---|
| **Nấm Búa Thép** (cầm búa thép) | Cận chiến | Đuổi chậm; giơ búa **0,8 s**, ô cam **2 × 2** phía trước rồi đập; búa **cắm đất 1 s** | lùi/bước ngang, đánh khi búa cắm |
| **Nấm Pháo Bào Tử** (vác pháo) | Đánh xa | Nòng nạp hồng **0,7 s**, bắn quả bào tử **bay chậm** đường thẳng, vệt hồng thấy trong sương; vỡ khi chạm tường | né ngang / nấp sau cọc ống |
| **Nấm Khiên Mũ** (khiên mũ) | Phòng thủ | Chắn mặt trước; khi đẩy khiên húc, viền **lóe trắng 0,6 s**; sau lưng có **điểm sáng vàng = chỗ yếu** | vòng ra sau / chờ húc trượt |
| **Nấm Đèn Hồi Năng** (đèn kính) | Hỗ trợ | Đứng sau; đèn sáng dần **1 s**, ăng-ten chớp xanh rồi trải vòng hồi **bán kính 1,5 ô** | hạ trước / kéo quái ra khỏi vòng |
| **Nấm Ảo Sương** | Tinh anh | Mở 4 cánh mũ (biến hình), phun sương rồi tan vào sương. Vòng hồng–cam hiện **đúng chỗ trồi lên 1 s trước**; trồi lên xong **đứng thở 2 s** | rời vòng; kỹ năng ánh sáng / bật đèn xua sương để nó không ẩn; dồn sát thương khi thở |

**Độ khó:** Trung bình — 2–3 nấm, sàn rộng, sương mỏng; Ảo Sương chỉ ẩn trong mảng sương có sẵn, trồi ở điểm cố định. Khó — trên cầu ván + bùn: Khiên Mũ chặn đầu cầu, Pháo bắn từ sương; chọn đường vòng không lội. Rất khó — Ảo Sương phun sương mới; Nấm Đèn hồi cho Nấm Khiên; thứ tự đúng: **đèn → nấm đèn → đánh khiên từ sau**. Báo trước không rút ngắn.
**Clip (10 fps):** idle 6 lặp · move 8 lặp · windup 4 (tinh anh 8) · attack 6 (k3 sát thương; búa k4) · hurt 3 · poof 10 · transform 6 (Ảo Sương mở/đóng mũ).
**VFX:** bào tử `#FF4D8D` có đuôi, chạm tường vỡ 6 hạt, **không để vũng** (khác boss); hào quang tinh anh quầng tím + sương xoáy.
**Âm:** búa kéo lê "ục" · khí nén "phụt" · khiên "cạch" · ngân điện trầm · xì hơi sương; báo trước hơi nén rít 0,6–0,8 s.

### 3.2 Boss 3 · Nấm Khổng Lồ — A · Nấm Lò Phản Ứng (cấp 30)
**Ngoại hình:** mech nấm khổng lồ 2 chân piston; mũ vòm giáp tím mận với **lỗ thông hơi lục giác hồng `#FF4D8D`**, khe sáng dưới mũ như mang nấm; thân thép ống neon hồng, kính mắt đỏ; tay trái thép 3 ngón, **tay phải ống pháo bào tử**. Màu: `#444C60 #232A45 #5B6478 #8C97AD`, mận `#6B2A5E`, lõi `#8A2BE2`. Viền mũ sáng để đọc hướng mặt.
**Phòng:** bãi đầm rộng có bùn, **3 đèn tín hiệu cổ**, các đảo nối bằng cầu. Biến hình **1,8 s** (bất động, không đánh). Báo trước 0,8–1 s. Độ khó cao: +1 bào tử mỗi loạt, sương quay lại nhanh hơn.

| Pha | HP (DEC) | Đòn | Báo trước | Cơ chế phòng | Sơ hở |
|---|---|---|---|---|---|
| GĐ1 Dạng Đi Bộ | 100 → **65%** | **Dậm Bùn**: sóng tròn **bán kính 3 ô**. **Bắn Bào Tử**: 3 quả cong rơi xuống 3 vòng, để lại vũng bùn tím | mũ hạ, piston xì + "ừmmm" 1 s; lỗ thông hơi sáng lần lượt "píp ×3" | **Bùn tím: đi chậm một nửa, tan sau 6 s** (DEC) | sau Dậm, chân **lún 2 s** |
| GĐ2 Dạng Tán Xoay | 65 → **30%** | **Lốc Bào Tử**: 2 dải bắt chéo dấu cộng quay chậm (**1 vòng/8 s**) | dải cam luôn hiện xuyên sương + "vù–vù" 1 s; mắt + trục hồng sáng trong sương | **Sương:** phòng tối, chỉ sáng quanh Lõi người chơi (**5 ô** — DEC; bảng ghi 4–5) và đèn đã thắp. Đứng cạnh đèn **1 s** để thắp; **đủ 3 đèn → sương tan** | sương tan → cánh **kẹt 3 s**, trục lộ |
| GĐ3 Lõi Nở Hoa | 30 → 0% | **Sóng Bùn**: vòng lan ra, **luôn chừa 1 khe** | lõi đập 2 nhịp + "bùm–bùm" 1 s; khe sáng trắng | Boss lùi về đảo, cầu sập. **Sửa 2 đoạn cầu** (DEC): đứng trên ô lime **2 s**/đoạn. **Cầu đã nối không bị phá lại** | cầu nối xong → cánh **khựng 4 s**, đánh lõi sát thương tăng [cb] |

**Chống kẹt:** cầu không bị phá lại; luôn có khe trong Sóng Bùn; đèn đã thắp (*) giữ nguyên nếu người chơi bị hạ. (*) Nếu bị hạ ở GĐ2/3, giữ mốc HP pha (như Boss 1).
**Thanh tẩy:** cánh mũ khép, nấm ngồi xuống bùn; sương tím bay khỏi mũ tan thành đốm sáng, lỗ thông hơi hồng → lime dịu, mắt → cyan; nấm phun sương trong, cầu tiếp theo tự nối, ở lại làm trạm lọc sương.
**Thưởng:** EXP/vàng [cb] · 1 trang bị cấp 21–30, **ưu tiên Mũ hoặc "Áo choàng"** (không có slot áo choàng → dùng **Áo** (*)) · **Mảnh Sương ×2** · **Huy hiệu Đầm Lầy ×1** · **Lõi Đầm Lầy 20%**.
**Clip:** intro 24 · 12 (trồi khỏi đầm; mở lỗ k16, mắt đỏ k20) · idle_dibo 8 · 10 · dam_bun 14 · 12 (**k11 chạm đất**, 12–14 lún) · ban_bao_tu 12 · 12 (k1–8 nạp, k9–11 bắn 3 quả) · loc_bao_tu 8 chuẩn bị + 6 quay lặp (suốt 8 s) · song_bun 12 · 12 (k10 phát sóng) · bien_hinh_1to2 / 2to3 22 · 12 (≈1,8 s) · ket_canh / lun_bun 6 · 8 lặp 2–4 s · thanh_tay 30 · 12.
**VFX:** vùng cam vẽ trên lớp sương; bào tử chạm đất nở vũng tím viền `#8A2BE2`; sương `#BFE3DA` 45% + phủ `#0B0E24` 60%; đèn thắp bừng `#FFD23F`; sửa cầu chớp lime.
**Âm:** điện tử + dàn nhạc 120 BPM, marimba + sáo trầm; GĐ2 pad mờ; GĐ3 guitar + dàn dây + hợp xướng "a".

---

## 4. Vùng 4 · Thành Cổ Bánh Răng (A · Xưởng dây chuyền)

**Bối cảnh:** thành phố-nhà máy cổ còn chạy: tường trượt trên ray, phòng xoay theo công tắc, búa + van hơi đập theo chu kỳ. Mê cung "sống": **mọi thay đổi báo trước, luôn còn đường**. Lưới vuông; tường trượt có ray nhìn thấy, ô đích khung vàng nét đứt. Rủi ro một màu sắt xám → **mã màu đèn theo khu (đỏ, cam, lime)** + vạch dẫn đường màu theo khu.

**Bảng màu:**
| Vai trò | Hex |
|---|---|
| Sàn tấm thép | `#3A4152`, ron `#2C3240`, đinh `#5B6478 #8C97AD` |
| Tường khối máy | `#5B6478` cạnh sáng `#8C97AD`, mặt `#3E4656`, đai đồng `#B87333` |
| Đồng tối | `#8A5626` / `#8A5424` |
| Cảnh báo | đèn đỏ `#FF4D2E`, vạch vàng–đen `#FFD23F`, cam `#FF7A1A` |
| Hơi nước | `#DDE6F5` opacity .5 (quái: `#BFC6D6`) |
| Đèn bật | lime `#9BFF3C` |

**Ô gạch & đạo cụ:** Sàn tấm thép (3 biến thể: trơn, lưới thoát hơi, vạch dẫn màu theo khu) · Tường khối máy (cao 1 ô, đỉnh sáng; đèn đỏ trên đỉnh **chỉ ở góc ngã rẽ**) · Cửa chớp khóa + thẻ bánh răng (thẻ không sau cửa, **không bị tường trượt che**) · Cần gạt điện (điều khiển tường trượt / phòng xoay gần nhất, **dây cáp sáng nối tới đích**) · Búa piston · Rương đồ nghề · Điểm an toàn = trạm sạc · Lối thoát = thang nâng · Tường đổi chỗ · Phòng xoay · Băng chuyền · Cửa phòng Hiệp Sĩ Máy (cổng mũ trụ, khe mắt đỏ sáng dần khi tới gần).

**Cơ chế — luật chính xác:**
- **Tường đổi chỗ:** vạch nhấp nháy + khung đích **2 s** trước khi trượt; trượt **0,8 s**; còi 2 nốt + tiếng xích. **Không trượt vào ô có người, NPC hoặc vật phẩm nhiệm vụ.** **Không bao giờ chặn lối vào trạm sạc.** Bản đồ nhỏ: đoạn vừa đổi chớp vàng 2 s. Validator (Input 8.3) phải kiểm mọi trạng thái tường.
- **Phòng xoay:** đĩa 3 × 3 ô vành răng đồng; **xoay 90° mỗi lần gạt** (1 s); **nút lime đặt lại** về trạng thái đầu; người đứng trên đĩa xoay cùng, không bị kẹt tường.
- **Búa piston (bẫy chu kỳ):** **3 đèn sáng lần lượt, mỗi nhịp 0,5 s**, rồi đập (2 khung) → nâng (4 khung) · 12 fps; **chu kỳ 3 s**; **có công tắc tắt**; 3 tiếng bíp cao dần; tia lửa cam 4–6 hạt.
- **Băng chuyền:** đẩy nhân vật theo mũi tên; đi ngược được nhưng chậm; dùng đưa hộp đè công tắc.
- **Rương:** nếu phòng đổi vị trí, rương đã sinh vẫn còn nguyên và hiện trên bản đồ.
- **Phòng boss không dùng tường đổi chỗ** (ngoài cơ chế trận).

**Ngày/đêm:** ngày có ánh trời qua mái kính vỡ. Đêm: đèn xưởng bật lần lượt theo dãy, sáng vàng bán kính 2,5 ô. **Đèn đỏ cảnh báo của tường trượt và bẫy luôn sáng trong tối.** Đèn đỏ quay quầng `#FF4D2E` chỉ bật khi cơ cấu sắp chuyển động.
**Clip môi trường:** gear_spin rig 1 vòng/6 s · conveyor_scroll 4 · 12 · piston_hammer (chu kỳ 3 s) · wall_shift báo 2 s → trượt 0,8 s · turntable_rotate 90°/1 s · steam_puff 6 · 12.
**Âm:** ngày dàn nhạc + trống công nghiệp ~120 BPM; đêm synth arp + tích tắc ~90 BPM.
**Địa danh:** bánh răng khảm sàn, băng chuyền, đèn đỏ quay.

### 4.1 Quái Vùng 4 · A · Lính Máy Dây Cót (cấp 31–40)
Lính gác cũ: thân đồng `#B87333`/`#8A5424`, khớp sắt `#5B6478 #3E4558`, **chìa dây cót sau lưng**, mắt đỏ `#FF4D2E`, vết nứt tím `#8A2BE2`. **Quái = đồng + mắt đỏ, anh hùng = xanh + Lõi cyan** để không lẫn. Báo trước cơ khí: chìa quay nhanh, van phụt hơi, mắt đỏ gắt. Hơi nước `#BFC6D6` chỉ dùng làm tín hiệu nạp đòn.

| Tên | Vai | Hành vi & báo trước | Xử lý |
|---|---|---|---|
| **Lính Chốt Búa** | Cận chiến | Đuổi theo, giơ búa **4 khung**, ô cam **2×2** trước mặt, van vai phụt hơi | lùi, đánh khi búa cắm đất |
| **Pháo Thủ Đinh Tán** | Đánh xa | Tia ngắm đỏ chiếu thẳng **1 hàng 0,8 s**, rồi bắn **3 đinh tán bay chậm**; không xuyên tường | bước ngang, nấp sau cột |
| **Khiên Bánh Răng** | Phòng thủ | Chặn mọi đòn phía trước, **quay theo người chơi chậm**; đập khiên xong van hơi sau lưng sáng cam | vòng ra sau / phản đòn sau cú đập |
| **Thợ Vặn Ốc** | Hỗ trợ | Đứng sau, nối **tia sửa chữa** hồi giáp cho **1 đồng đội**; cờ lê lách cách khi nối; **tia đứt khi bị tường chắn** | hạ trước |
| **Đội Trưởng Dây Cót** | Tinh anh | Chìa quay nhanh dần (tích-tắc dồn), **mở giáp ngực, xoay cưa** quanh mình (vòng cam **bán kính 2 ô**); sau đó **quá nhiệt**, đứng phụt hơi | ngắt bằng khống chế khi nạp, hoặc ra khỏi vòng rồi dồn kỹ năng |

**Độ khó:** Trung bình — 2–3 quái, mỗi nhóm 1 loại báo trước; quái ngoài phòng xoay; bẫy và đòn quái không trùng nhịp. Khó — Thợ đi kèm Khiên; quái đánh theo nhịp bẫy chu kỳ. Rất khó — Đội Trưởng chỉ huy: khiên đi trước, pháo thủ bắn qua khe khiên, phòng xoay giữa trận. Báo trước giữ nguyên.
**Clip (10 fps):** idle 6 · move 8 · windup 4 (tinh anh 8) · attack 6 (k3) · hurt 3 · poof 10 (tắt nguồn, giáp bung, chìa dây cót bật ra).
**VFX:** đinh tán vệt cam ngắn; tia ngắm đỏ nét đứt; hào quang tinh anh tím than + bánh răng tím mờ quay sau lưng.
**Âm:** bước sắt "kình", lên đạn "cạch-cạch", bánh răng nghiến, cờ lê, tích-tắc; báo trước xì hơi + servo 0,5–0,8 s.

### 4.2 Boss 4 · Hiệp Sĩ Máy — A · Hiệp Sĩ Thành Lũy (cấp 40) — *chưa có trong DEC*
**Ngoại hình:** mech hiệp sĩ khổng lồ khối vuông, giáp sắt viền đồng, mũ trụ khe mắt đỏ; **tay trái khiên tháp huy hiệu bánh răng, tay phải đại kiếm** chống đất; lõi tím khóa sau tấm ngực. Màu: `#232A45 #5B6478 #8C97AD`, đồng `#B87333 #8A5426`, mắt `#FF4D2E`, lõi `#8A2BE2`. Anh hùng cao tới đầu gối.
**Phòng:** phòng ngai vàng vuông, **4 cột bánh răng** để nấp. Biến hình **1,8 s**. Báo trước 0,8–1 s. Độ khó cao: rút ngắn nghỉ, tường đổi chỗ nhanh hơn.

| Pha | HP (bảng, [cb]) | Đòn | Báo trước | Cơ chế phòng | Sơ hở |
|---|---|---|---|---|---|
| GĐ1 Tuần Tra | 100 → 65% | **Chém Quét** quạt **120°** phía trước. **Nện Khiên** sóng tròn **bán kính 3 ô** | kiếm sáng đỏ + servo **0,8 s**; khiên giơ + "ừmmm" **1 s** | khiên chặn mọi đòn phía trước → đi vòng ra sau | sau Nện, khiên **cắm 2 s** — đánh hông/lưng |
| GĐ2 Mở Giáp Pháo | 65 → 30% | **Pháo Hơi Nước**: 2 luồng hơi thẳng nhắm người chơi, cột chặn | nòng sáng cam + nồi hơi sôi **1 s**; tường: đèn đỏ 2 đầu nhấp nháy + **3 tiếng "tinh"** | **Tường đổi chỗ:** 2 đoạn trượt sang ô kế bên theo chu kỳ (**8 s** [cb]) | sau mỗi loạt, vai **xả hơi 3 s** |
| GĐ3 Lõi Lộ Diện | 30 → 0% | **Lốc Bánh Răng**: xoay chém 1 vòng quanh thân, **chừa 2 khe** | vòng cam + 2 khe sáng trắng + bánh răng quay nhanh dần **1 s** | **Phòng xoay:** vành sàn ngoài quay chậm, kéo người chơi theo chiều kim đồng hồ | sau **2 vòng xoay**, quỳ nạp lõi **4 s** — đánh lõi, sát thương tăng [cb] |

Biến hình 1→2: cầu vai bật thành 2 nòng pháo, khiên tách đôi thành 2 cánh tay giáp. 2→3: cửa ngực mở lộ lõi, kiếm hóa lưỡi năng lượng đỏ, vòng bánh răng nổi sau lưng.
**Chống kẹt (*):** tường trượt tuân luật vùng 4 (không trượt vào ô có người, không nhốt người — validator); luôn có 2 khe trong Lốc; người đứng mép ngoài bị kéo nhưng không bị đẩy vào tường gây sát thương. Giữ mốc HP pha khi bị hạ.
**Thanh tẩy:** bánh răng dừng, xì hơi dài, quỳ một gối cắm kiếm; mắt đỏ → cyan, lõi tím → cyan–vàng; "không vỡ nát, không ngã gục"; đứng dậy chào kiếm, mở cổng thành, ở lại làm NPC hộ vệ.
**Thưởng:** EXP/vàng [cb] · 1 trang bị cấp 31–40, **ưu tiên Khiên hoặc Giáp** · **Mảnh Cơ Khí ×2** · **Huy hiệu Thành Cổ ×1** · **Lõi Bánh Răng 20%**.
**Clip:** intro 24 · 12 (mắt đỏ k18) · idle_tuantra 8 · 10 · chem_quet 12 · 12 (**k9**) · nen_khien 14 · 12 (k11 chạm đất, 12–14 kẹt) · phao_hoi 14 · 12 (k11–12 bắn) + xa_hoi 6 lặp 3 s · loc_banh_rang 16 · 12 (11–16 xoay, lặp 2 lần) · bien_hinh_1to2 / 2to3 22 · 12 · quy_nap_loi 6 · 8 lặp 4 s · thanh_tay 30 · 12.
**VFX:** chém quét vệt đỏ–cam; trúng khiên tóe tia đồng; pháo hơi trắng viền cam, va cột tỏa mây; lõi hào quang `#8A2BE2`.
**Âm:** rock dàn nhạc 132 BPM, gõ đe/bánh răng; GĐ2 + guitar; GĐ3 + dây + hợp xướng.

---

## 5. Vùng 5 · Lâu Đài Nhật Nguyệt (A · Pháo đài gương — DEC)

**Bối cảnh:** pháo đài đá trắng + vàng kim, Đèn Trụ cuối bị nhật thực che. Kết hợp cơ chế 4 vùng trước (chìa, công tắc, bẫy chu kỳ) + **gương dẫn ánh sáng** + **đường nhiều lớp** (phần phụ: cầu + cầu thang rải rác). Tia nắng ban ngày đổi thành ánh trăng ban đêm nhưng câu đố vẫn giải được. Tương phản cao nhất game.

**Bảng màu:**
| Vai trò | Hex |
|---|---|
| Sàn chàm | `#1C2045`, `#2A2550`, `#3A3468`; khảm kim cương vàng `#E6B84A` |
| Tường đá trắng | mặt trên `#E6E9F5`, mặt trước xám tím `#AEB4CF`, viền vàng `#E6B84A` |
| Cầu tầng trên | đá `#E6E9F5` / `#B8BED6`, lan can `#E6B84A`; tầng dưới tối `#1B1838` |
| Tia nắng | lõi `#FFD23F` 5 px + quầng `#FFB627` .3 |
| Tia trăng | `#C9B6FF` + quầng tím; đĩa nguyệt `#6A3DE8` |
| Nhật thực / Bóng Tối | `#8A2BE2`, cam `#FF7A1A`, mắt `#FF4D2E` |
| Gương | khung thép `#5B6478`, mặt `#DDF3FF` |
| Lối thoát mở | `#FFF4D0` |

**Ô gạch & đạo cụ:** Sàn đá chàm khảm vàng (**hoa văn kim cương mỗi 3 ô** để đếm ô) · Tường đá trắng viền vàng · Cửa nắng + chìa mặt trời (ổ khóa mặt trời) · **Đĩa nhật/nguyệt** (công tắc) · Bẫy tia nắng · Rương đá trắng · Điểm an toàn = đài trăng · Lối thoát = cổng nhật thực (tối viền tím → sáng vàng) · Gương xoay · Bộ thu ánh sáng (lục giác) · Đường nhiều lớp + cầu thang · Cửa phòng Rồng (vòm đá trắng, vành nhật thực cam–tím).

**Cơ chế — luật chính xác:**
- **Chuỗi ánh sáng:** thấu kính mặt trời → gương xoay → bộ thu → cửa nắng/cầu liên kết mở.
- **Gương xoay:** tương tác để xoay **90°** (`mirror_turn` 6 · 12, chốt "cạch"); **luôn có nút "đặt lại"**.
- **Bộ thu:** nhận tia **đúng màu** (nắng vàng / trăng tím) → mở cửa hoặc cầu liên kết; nạp `receptor_charge` 8 · 10, sóng nhẫn vàng + "MỞ!".
- **Đĩa nhật/nguyệt (DEC):** xoay để đổi nguồn sáng ngày ↔ đêm cho câu đố — **không bắt chờ pha**. Đêm: thấu kính tắt, đĩa trăng bật, **tia tím đi đúng đường cũ**. Tia sáng + bộ thu vẽ trên lớp tối. (*) Yêu cầu "đúng màu": vì tia ban đêm vẫn mở cửa như ban ngày, chỉ những bộ thu ghi rõ màu mới cần đĩa — thiết kế mặc định bộ thu nhận cả hai (*).
- **Bẫy tia nắng:** khe sàn sáng cam + vạch nét đứt **1 s** trước khi phóng; nhịp cố định; chu kỳ **4 s** (báo 4 → phóng 3 → tắt 3 · 12 fps).
- **Đường nhiều lớp:** cầu tầng trên lan can vàng, đổ bóng xuống tầng dưới; **cầu thang là điểm nối duy nhất**. (*) Camera không che nhân vật dưới cầu (rút từ option B).

**Ngày/đêm:** Lõi 4,5 ô; đèn trăng cyan soi **2 ô**. Quái ngoài vùng sáng ẩn, chỉ còn **chấm mắt mờ khi ở gần**.
**Clip môi trường:** light_beam 4 · 12 lặp · mirror_turn 6 · 12 · receptor_charge 8 · 10 · sun_trap (4 s) · banner_wave 6 · 8 · eclipse_ring 12 · 8 lặp.
**Âm:** ngày dàn dây + kèn đồng ~120 BPM; đêm choir pad + arp + timpani ~96 BPM.
**Địa danh:** cờ vàng kim trên tường thành, cửa vòm vành nhật thực.

### 5.1 Quái Vùng 5 · B · Long Giáp Nhật Thực (cấp 41–50)
Họ rồng giáp đá trắng `#E6E9F5`/`#B8BED6` + vàng kim `#E6B84A`/`#FFB627`, nhiễm Bóng Tối (`#2B1E6B`, `#8A2BE2`), mắt `#FF4D2E`. 5 bóng hình khác hẳn nhau. **Vảy đổi màu theo chu kỳ: ngày vàng, đêm tím.** Giữ rồng thường nhỏ, ít chi tiết để boss là đỉnh điểm. Đêm: viền mắt + vệt vảy phát sáng.

| Tên | Vai | Hình dáng | Hành vi & báo trước | Xử lý |
|---|---|---|---|---|
| **Long Vuốt Thép** | Cận chiến | rồng vuốt thép đứng 2 chân | Đuổi, **nhún 4 khung**, dải cam **3 ô thẳng** rồi lao vồ; **trượt thêm nửa ô** mới dừng | bước ngang, đánh lúc trượt dừng quay đầu |
| **Long Phun Nguyệt** | Đánh xa | rồng cổ dài | Ngẩng cổ, miệng sáng **0,8 s**, phun **cầu bay chậm** đường thẳng có vệt; đêm cầu sáng hơn; vỡ khi chạm tường | né ngang / nấp sau tường |
| **Rùa Long Vảy Gương** | Phòng thủ | rùa rồng mai gương | Mai gương **dội đạn** ở mặt trước; khi thò đầu cắn, mai **lóe vàng 1 s**; cạnh + lưng không dội | đổi góc / đánh gần khi thò đầu |
| **Xà Long Nhật Quang** | Hỗ trợ | xà long bay có vòng mặt trời | Vòng mặt trời xoay nhanh **1 s** rồi trải vòng hồi xanh dưới quái gần | hạ trước / kéo quái ra |
| **Phi Long Nhật Thực** | Tinh anh | phi long dang cánh, lõi nhật thực trên ngực | Dang cánh, lõi nạp sáng, bay lên: **bóng + vòng cam hiện đúng chỗ đáp**, đáp tạo sóng nhẫn; sau đó **đứng thở 2 s** | chạy khỏi vòng; khống chế + dồn sát thương khi thở |

**Độ khó:** Trung bình — 2–3 rồng cùng tầng, vảy giữ 1 dạng. Khó — vảy đổi theo ngày/đêm: **ngày vàng (nhanh hơn, vồ xa hơn), đêm tím (mai gương dội cả đạn phép)**; biểu tượng mặt trời/trăng trên đầu báo dạng. Rất khó — Long Phun Nguyệt bắn từ tầng trên qua khe có vùng báo; Xà Long hồi cho Rùa Long; phá vòng hồi → đánh rùa từ cạnh → né Phi Long.
**Clip (10 fps):** idle 6 · move 8 (bay: vỗ cánh 6) · windup 4 (tinh anh 8) · attack 6 (k3; tinh anh bổ nhào k5) · hurt 3 · poof 10 · **swap 6** (đổi vảy, chỉ từ Khó).
**VFX:** cầu trăng trắng–tím có đuôi; ban ngày cầu nhật vàng–cam; hào quang tinh anh vành nhật thực (đĩa tối viền cam) + quầng tím.
**Âm:** móng cào đá · ngân năng lượng · mai "keng" · chuông ấm · cánh thép + gầm điện tử ngắn (không rùng rợn); bổ nhào có gió rít to → nhỏ.

### 5.2 Boss 5 · Rồng Nhật Thực — A · Rồng Vành Nhật Thực (cấp 50, boss cuối)
**Ngoại hình:** rồng cơ khí **4 chân**, giáp đá trắng viền vàng kim, cổ dài, sừng vàng, khe mắt đỏ; **2 cánh lưỡi kiếm** gập trên lưng; giữa 2 cánh là **vành nhật thực** (đĩa tối `#140F33` viền cam `#FF7A1A`, quầng `#FFB627`); đuôi mũi giáo vàng. Màu: `#E6E9F5 #E6B84A #B9BED3`, nền tím `#1C1640 #3A3360 #2B1E6B`.
**Phòng:** ngai Đèn Trụ vuông, sàn đá trắng, **4 cột nấp**, **4 đèn nhật–nguyệt ở góc**, **3 Gương Hội Tụ quanh mép**. Biến hình **2 s**. Báo trước 0,8–1 s. Độ khó cao: +1 lần bổ nhào, đổi ngày–đêm nhanh hơn.

| Pha | HP (DEC) | Đòn | Báo trước | Cơ chế phòng | Sơ hở |
|---|---|---|---|---|---|
| GĐ1 Mặt Đất | 100 → **70%** | **Hơi Thở Nhật Quang**: nón cam phía trước (giữ 0,8 s), cột chặn. **Quật Đuôi**: vòng cung sau lưng khi người chơi đứng sau | cổ ngửa, miệng + vành sáng cam + nạp tăng **1 s**; đuôi giơ, mũi giáo sáng + servo **0,8 s** | cột đá chặn hơi thở | sau hơi thở **cúi đầu xả nhiệt 2 s** |
| GĐ2 Bay Ngày–Đêm | 70 → **35%** | **Ngày · Bổ Nhào**: lao xuống **3 điểm**, bóng tròn to dần. **Đêm · Cầu Trăng**: **2 cầu** bay chậm, có vệt | gió rít to→nhỏ **1 s**; chuông "ting" + vệt tím **0,8 s** | **Ngày–Đêm đổi mỗi 20 s** (DEC), biểu tượng + chữ báo trước **3 s**; đêm đèn góc tạo vùng sáng | sau bổ nhào thứ 3, **vuốt cắm sàn 3 s** |
| GĐ3 Nhật Thực Toàn Phần | 35 → 0% | **Tia Nhật Thực**: 1 tia quay chậm quanh rồng (**1 vòng/10 s**) | vành sáng cam + ngân cao 1 s, đường cam trước hướng quay; gương cần xoay nhấp nháy cyan + "tinh" | **Gương Hội Tụ:** gương đang sáng = gương tia sắp quét; **đánh gương 1 lần bằng nút đánh thường** (DEC) để xoay về phía rồng → tia bật ngược trúng lõi; đứng sau gương = gương chặn tia | trúng tia phản xạ: **rơi xuống sàn 4 s**, đánh lõi sát thương tăng [cb] |

Biến hình 1→2: cánh dang thành 6 lưỡi mỗi bên, chân co, bay lên trần. 2→3: vành phóng to thành hào quang, cánh xòe như tia mặt trời, giáp ngực tách lộ lõi tím.
**Chống kẹt (*):** không cần combo/chạy nhanh; gương luôn còn tác dụng (không vỡ); nếu không có gương nào được xoay sau 2 vòng tia (*), gương gần người chơi tự nhấp nháy mạnh + gợi ý. Giữ mốc HP pha khi bị hạ.
**Thanh tẩy:** hạ cánh, phục xuống; đĩa tối trượt khỏi vành → mặt trời `#FFF4C2` bừng (16 khung); mắt → cyan; cúi chào, **thắp lại Đèn Trụ cuối**; ở lại canh lâu đài. Nhạc chuông Đèn Trụ ngân **5 tiếng** (5 vùng).
**Sau boss 5 (DEC *):** cảnh kết thúc tuyến chính, rồi mở nội dung sau game (mục 6.5).
**Thưởng:** EXP/vàng [cb] · 1 trang bị cấp 41–50, **ưu tiên Vũ khí** chủ đề Nhật Thực · **Mảnh Nhật Nguyệt ×2** · **Huy hiệu Nhật Nguyệt ×1** · **Lõi Nhật Nguyệt 20%**.
**Clip:** intro 30 · 12 (đáp từ trần; vành tối k20, mắt đỏ k26) · idle_matdat 8 · 10 · hoi_tho 16 · 12 (k1–12 nạp, k13–16 phun) · quat_duoi 12 · 12 (**k10**) · bay_idle 6 · 12 lặp · bo_nhao 10 chuẩn bị + 4 lao (**k13 chạm đất**) · cau_trang 10 · 12 (k9 bắn) · tia_nhat_thuc 12 chuẩn bị + 8 lặp (suốt 10 s) · bien_hinh_1to2 / 2to3 24 · 12 (2 s) · cam_vuot / roi_san 6 · 8 lặp 3–4 s · thanh_tay 36 · 12.
**VFX:** đêm phủ `#0B0E24` 60%, vùng sáng Lõi 4–5 ô + đèn góc; cầu trăng `#D9C7FF`; tia gương trắng lõi cyan; trúng lõi chớp trắng 2 khung.
**Âm:** boss cuối 140 BPM rock dàn nhạc + điện tử; GĐ2 hai lớp theo pha (ngày kèn đồng, đêm pad + chuông); GĐ3 chủ đề game.

---

## 6. Hệ thống xuyên vùng

### 6.1 Mười lăm loại nhiệm vụ (Input 11.2) và vùng
Bảng thiết kế **không gán** loại nhiệm vụ cho vùng (chỉ Map 3 nhắc "nhiệm vụ 9"). Vùng 1 đã làm 5 loại (quests.json: 1, 3, 7, 8, 9). Đề xuất gán 10 loại còn lại theo cơ chế vùng (*); loại đã mở ở vùng trước vẫn xuất hiện ở vùng sau.

| # | Loại | Trung bình / Khó / Rất khó | Vùng xuất hiện từ |
|---|---|---|---|
| 1 | Tìm kho báu thất lạc | 1 manh mối tới rương / ghép 3 mảnh bản đồ / suy luận nhiều manh mối, mở phòng kho báu | 1 (đã có) |
| 2 | Tìm chìa khóa mở cổng | 1 chìa / 2 chìa ở 2 nhánh / chuỗi cửa theo thứ tự + đổi đường | **2** (*) |
| 3 | Giải cứu người mắc kẹt | mở lồng + đánh nhóm canh / nhiều người 2 vị trí / vô hiệu khóa + chặn tiếp viện | 1 (đã có) |
| 4 | Hộ tống qua mê cung | NPC đoạn ngắn / nhiều điểm dừng + phục kích / chọn tuyến, mở vật cản, bảo vệ NPC | **3** (*) |
| 5 | Bảo vệ cổng làng | 2 đợt 1 hướng / 2 lối vào / luân phiên nhiều lối + sửa cổng | **4** (*) |
| 6 | Đóng cổng sinh quái | phá 1 nguồn / tắt 2 trụ rồi đóng / nhiều cổng theo trình tự | **2** (*, Map 2 có ô "Cổng sinh quái pha lê") |
| 7 | Săn thủ lĩnh | 1 tinh anh / boss nhỏ 2 GĐ / boss nhiều GĐ + cơ chế phòng | 1 (đã có) |
| 8 | Thu hồi vật tư | 1 cụm phòng / nhiều nhánh có canh / chọn tuyến + mở đường vận chuyển | 1 (đã có) |
| 9 | Thắp sáng mê cung | 3 đèn / tìm nguồn năng lượng trước / **nối mạng ánh sáng xua sương mở đường** | 1 (đã có); bản Rất khó gắn sương **Vùng 3** (bảng Map 3) |
| 10 | Sửa cầu hoặc xe mỏ | tìm 2 bộ phận / tìm + đặt đúng chỗ / lắp cơ cấu, đổi ray, bảo vệ công trình | **2** (xe mỏ) + **3** (cầu) (*) |
| 11 | Giải mật mã cổ | ghép 3 biểu tượng / manh mối nhiều phòng / suy thứ tự từ bản đồ + môi trường | **5** (*) |
| 12 | Vượt hành lang bẫy | bẫy nhịp chậm / 2 loại bẫy / chọn đường + vô hiệu một phần | **4** (*, bẫy chu kỳ) |
| 13 | Truy tìm quái trộm đồ | theo dấu chân / dấu thật vs giả / chặn đường thoát | **3** (*, dấu chân trên bùn) |
| 14 | Vận chuyển ngọc năng lượng | mang ngọc tới 1 trụ / mở đường trước / chuyển qua các trạm duy trì cầu + cửa | **5** (*) |
| 15 | Ổn định mê cung sống | bật 1 máy / 2 máy khi hành lang đổi chỗ / mạng máy theo trình tự + bảo vệ | **4** (*, tường đổi chỗ) |

Quy tắc giữ nguyên (Input 11.1–11.3): 1 mục tiêu chính + 1–3 phụ/maze; không lặp ngay loại vừa xong; thưởng ×1,0/1,25/1,5; nhiệm vụ không đòi đúng 1 nghề; NPC hộ tống chờ người chơi, có điểm khôi phục; vật phẩm nhiệm vụ không bán/bỏ/tiêu nhầm.

### 6.2 Chuỗi thợ rèn (Bác Thiết) vùng 2–5
Nguồn: Input 11.4, 16.3–16.6 + bảng forge (A · Bàn rèn ba cột, ĐÃ CHỐT). Công thức là **cờ mở khóa vĩnh viễn**; thành công 100%; phí **25% giá mua tham chiếu**; biến thể Tấn công / Chống chịu / Năng lượng (mặc định Hộ vệ Chống chịu, Xạ thủ Tấn công, Pháp sư Năng lượng); vũ khí có bản riêng từng nghề, giáp/khiên công thức chung tô màu nghề. Đổi **4 Huy hiệu → 1 Lõi** cùng vùng ngay tại xưởng (phím X đề xuất).

| Vùng | Nhiệm vụ mở (tên theo bảng) | Công thức tham chiếu | Ví dụ món trên bảng forge |
|---|---|---|---|
| 2 | Nhiệm vụ thợ rèn vùng 2 | **Tím (Hiếm), cấp 20: 6 Mảnh Pha Lê + 1 Lõi Pha Lê** | Giáp Pha Lê (Áo), Giày Pha Lê; vũ khí Pha Lê: Kiếm/Búa · Cung/Nỏ/Pháo/Súng · Gậy/Quyền trượng |
| 3 | Nhiệm vụ thợ rèn vùng 3 | **Vàng (Huyền thoại), cấp 30: 12 Mảnh Sương + 2 Lõi Đầm Lầy** | Khiên Sương Mù · Huyền thoại |
| 4 | Nhiệm vụ **bộ trang bị** vùng 4 | **Vàng/đồ bộ, cấp 40: 16 Mảnh Cơ Khí + 3 Lõi Bánh Răng** | Giáp Bánh Răng · Huyền thoại; Pháo Bánh Răng (bảng ghi "thợ rèn vùng 4") |
| 5 | Nhiệm vụ **chinh phục** vùng 5 | **Bạch kim (Thần thoại), cấp 50: 20 Mảnh Nhật Nguyệt + 4 Lõi Nhật Nguyệt** | Giáp Nhật Nguyệt · Thần thoại |

Bước chuỗi (*, theo mẫu "Ánh Lửa Trong Xưởng"): nhận ở Bác Thiết khi vào vùng → hạ boss vùng (nhận nguyên liệu bảo đảm) → mang về xưởng → mở công thức vùng (+ ở vùng 4: công thức đồ bộ 3 bộ). Không yêu cầu mở-đóng shop hay chờ đồ hiếm. recipes.json đã có id `crystal_armor, crystal_boots, mist_shield, citadel_set_armor, sunmoon_armor`. Số công thức/vùng, tên món: [cb] / tên tạm.

### 6.3 Cư dân được cứu (NPC A)
Kỹ sư Lan (Rừng), **Thợ mỏ Đá (Mỏ)** — mũ đèn mỏ, máy khoan pha lê, vạch tím; **Robot Bin (Thành Cổ)** — robot bánh xích 1 kính, cyan. Đầm và Lâu Đài: bảng chưa có cư dân (*). Lõi ngực tắt khi mắc kẹt, bật khi được cứu; về làng giao nhiệm vụ mới.

### 6.4 Bộ trang bị 2/4/6 (Input 12.4 + equipment-sets)
Bộ = 6 món giáp (Mũ, Áo, Dây lưng, Quần, Bao tay, Giày); Khiên = món 7 tùy chọn chỉ cho Vệ Binh. Mốc cộng dồn; 1 món góp 1 bộ; phối 2 bộ được; hệ số theo **độ hiếm trung bình** ×1,0 → ×1,4. Bộ không gắn nghề.

| Bộ (phương án) | 2 món | 4 món | 6 món | VFX 6 món |
|---|---|---|---|---|
| Vệ Binh Bình Minh (A · Pháo Đài Bình Minh) | Tăng HP | Tăng hiệu quả phòng thủ | Khiên định kỳ khi chịu đòn | vòm khiên lục giác vàng |
| Lữ Khách Gió (A · Trinh Sát Khăn Gió) | Tăng cơ động (có trần) | Tăng hiệu quả đánh xa | Xuyên hoặc lan cho đòn đủ điều kiện | lốc gió + vệt mũi tên |
| Tinh Tú (B · Giáp Quỹ Đạo) | Tăng mana | Giảm chi phí kỹ năng | Kỹ năng kích hoạt phép hỗ trợ bổ sung | chòm sao + quỹ đạo |

Mọi mức: [cb]. VFX chồng lớp: 2 món viền sáng → 4 thêm vòng chân → 6 thêm hào quang. Cảnh báo dải đỏ khi số món rơi qua mốc (6→5, 4→3, 2→1), kể cả khi đổi vũ khí 2 tay tự cất Khiên Bình Minh. Năng lượng bộ: vàng `#FFD23F` (Vệ Binh, Tinh Tú), lime `#9BFF3C` (Lữ Khách). Code đã có `sets.json` + hệ số (M2); M4 cần: hiệu ứng mốc thật + nguồn đồ bộ (công thức vùng 4 (*), rơi/shop).

### 6.5 Nội dung cấp 50 / sau game
Input 19: **boss biến thể, maze đặc biệt, công thức bộ và ngoại hình** — nơi dùng gói kỹ năng cuối mà không vượt cấp 50. DEC (*): sau thanh tẩy Boss 5 → cảnh kết thúc tuyến chính → mở nội dung sau game. Chưa có bảng thiết kế chi tiết → đề xuất tối thiểu (*): boss 1–5 bản "Rất khó" cấp 50 (vẫn trong khoảng vùng — Input 10: boss độ khó cao vẫn trong khoảng cấp vùng ⇒ biến thể cấp 50 chỉ cho Boss 5, các boss khác tăng cơ chế không tăng cấp (*)), mê cung phụ chơi lại mọi vùng, công thức bạch kim vùng 5.

### 6.6 Gói kỹ năng cấp 20 / 40 / 50 (Input 6.2 + bảng kỹ năng)
Mỗi gói = 1 chủ động + 1 nội tại, cộng dồn; tối đa 3 phím ngoài J. Gói I **thay** kỹ năng nhập môn trên K. Mở gói: clip biến hình mini 0,8 s. **Mọi mana/hồi chiêu/bán kính/thời gian: [cb]** (DEC) — code hiện chỉ có số K nhập môn (PROGRESS M3).

| Nghề | Cấp 20 · K · Gói I | Cấp 40 · L · Gói II | Cấp 50 · Space · Gói III |
|---|---|---|---|
| **Hộ vệ** | **Khiên Sao**: tường khiên sao lớn phía trước (3 lục giác), đỡ đòn rồi **phản công tia sao** bắn ngược về quái đã đánh. Nội tại: tăng HP. Clip skill-cast 8 · 12 (k4 dựng), counter 5 · 14 (k2) | **Bước Chân Sấm**: lao ngắn theo hướng nhìn, đẩy quái sang 2 bên; **dừng trước tường**, không vượt nhịp bẫy. Nội tại: giảm làm chậm. Clip dash 6 · 16 (k3–5 lướt, gây đẩy), vệt sét `#FFD23F` | **Hộ Thần Ánh Sáng**: vòm lục giác quanh Hộ vệ, che nhân vật + pet khỏi đòn từ ngoài. Nội tại: khiên nhỏ định kỳ. Clip 12 · 12 (Lõi k6, vùng k8), hold 2 lặp; di chuyển được sau k12 |
| **Xạ thủ** | **Tên Xuyên Lá**: tên xuyên mọi quái trên đường thẳng, dừng ở tường. Nội tại: tăng hiệu quả đánh xa. Clip 8 · 12 (k5 nhả), lá lime xoáy | **Bẫy Dây Leo**: ném đĩa bẫy, bung lưới làm chậm theo vùng; không chặn đường bắt buộc, không xuyên tường. Nội tại: tăng cơ động (trong trần). Clip throw 6 · 14 (k4), deploy 6 · 16, idle 4 lặp | **Mưa Sao**: bắn tên lên trời, vòng báo trước cam, sao rơi **3 đợt** (DEC). Nội tại: hồi mana có giới hạn. Clip 12 · 12 (Lõi k5, bắn k7) |
| **Pháp sư** | **Cầu Lửa**: cầu lửa nổ vùng nhỏ (~1 ô minh họa), không cháy lan. Nội tại **Lõi Mana Mở Rộng** (+mana tối đa). Clip 10 · 12 (k7 ném, đạn ~0,4 s), nổ 8 bọt | **Vòng Băng**: đặt vòng băng trước mặt, quái bước vào bị làm chậm (phủ cyan 35% + bông tuyết). Nội tại **Mạch Hồi Năng** (tăng hồi mana). Clip 10 · 12 (k6 vòng), vòng loop 8 · 10, tan 6 | **Bão Ánh Sáng**: 3 đợt cột sáng xuống vùng lớn trước mặt, viền vàng báo trước, cách nhau ~0,25 s. Nội tại **Tinh Luyện Phép** (giảm mana tiêu hao). Clip ultimate 16 · 12 (k1–8 biến hình, đợt ở k9/12/15) |

Mở gói theo cấp **qua nhiệm vụ nghề** (Input 11.4 "Mốc nghề 20, 40, 50") — kỹ năng cốt lõi không phụ thuộc sách. Sách chỉ nâng bậc/mở biến thể trong gói. Icon kiểu B · Lõi Lục Giác (DEC). Búa 2 tay dùng chung bộ kỹ năng Hộ vệ (khiên phóng từ găng).

---

## 7. Quyết định còn mở / mâu thuẫn phát hiện

1. **Boss 4 không có trong DEC** (Boss 2, 3, 5 có). Spec dùng option bảng đề xuất A · Hiệp Sĩ Thành Lũy; ngưỡng 65%/30% và chu kỳ tường 8 s vẫn "cần chốt" → ghi DEC (*).
2. **Quái Map 2, Map 4, Map 5 và bố cục Map 2–4 không có trong DEC** (DEC chỉ chốt quái Map 3 và Map 5 bố cục A). Spec theo "Đề xuất" của bảng; quái Map 5 là **B** (không phải A).
3. **Tầm nhìn sương Boss 3:** bảng "4–5 ô", DEC chốt **5 ô** → dùng 5.
4. **Boss 3 trang bị bảo đảm "Áo choàng"** — không có slot áo choàng trong 11 ô → map sang Áo (*).
5. **Bảng ranger-skills** ghi "Bộ kỹ năng K/L/U/I giữ nguyên" (mục súng) — trái với K/L/Space ở mọi nơi khác → coi là lỗi chữ, dùng K/L/Space.
6. **Forge:** Pháo Bánh Răng ghi "Mở: nhiệm vụ thợ rèn vùng 4" trong khi Input 16.6/Giáp Bánh Răng ghi "nhiệm vụ bộ trang bị vùng 4" → coi là cùng một chuỗi vùng 4 (*).
7. **Tên boss:** Input/regions dùng tên chung (Cua Pha Lê, Nấm Khổng Lồ, Hiệp Sĩ Máy, Rồng Nhật Thực); option là tên dạng (Cua Xe Khoan…). Đề xuất: tên hiển thị = tên chung, option = mẫu thiết kế (*).
8. **Báo trước đêm:** bảng map 10 s; code (PROGRESS M2) 20 s → giữ 20 s hay đổi (*).
9. **Màu cổng Đầm "hồng"**: regions.json `#FF6FB5`, bảng quái/boss dùng hồng `#FF4D8D` — nên thống nhất (*).
10. **Gán 15 loại nhiệm vụ cho vùng** và **nội dung cấp 50**: chưa có bảng → toàn bộ mục 6.1/6.5 là (*).
11. Kích thước sprite quái vùng 2–5: bảng không ghi → dùng khung quái chuẩn Map 1; boss khung 128 phóng 1,5× như Boss 1 (*).
