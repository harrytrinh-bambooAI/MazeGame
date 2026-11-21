# Đề xuất: công dụng Trang sách kỹ năng & Sách biến thể (chờ chốt — liên quan SKILL-01)

## Ràng buộc từ bible v1.2
- Sách chỉ **nâng bậc / biến thể của gói đã mở**; không quyết định có được gói hay không; không thêm slot kỹ năng (4.1, 1235, SQ-THU-03).
- Main đủ sức qua game không cần sách (sách là lợi thế của side, 1254).
- Sách được bảo vệ khỏi tự bán; rương "chọn 1" chỉ cấp 1 lựa chọn.

## Nguồn hiện có trong game
| Nguồn | Trang | Sách biến thể |
|---|---|---|
| SQ-THU-01…05 | 1 + 2 + 2 + 3 + 4 = **12** (bảo đảm) | THU-03: gói I · THU-05: gói II |
| Rương chọn 1 (BANDO-02, BUON-04) | 3 hoặc 4 (nếu chọn trang thay đồ) | — |
| BANDO-03 / 04 / 05 | — | gói I (chọn) · gói đang dùng (chọn) · gói II |
| Hợp đồng RQ02/03/06/09/14 | rơi thêm (đề xuất 1 trang/lần, độ khó cao 2) | hiếm |

## Phương án A — Bậc kỹ năng + Biến thể (đề xuất)
- **Trang = nâng bậc** kỹ năng gói đã mở: Bậc 1 → 2 tốn 2 trang, Bậc 2 → 3 tốn 4 trang (6 trang/kỹ năng, 18 trang để tối đa 3 gói).
  Mỗi bậc: −10% hồi chiêu và +10% hiệu lực (thời gian khiên, sát thương, bán kính) — nhỏ, nhìn thấy được, không phá cân bằng.
- **Sách biến thể = mở dạng thứ hai** của gói I / gói II; đổi qua lại miễn phí ở Căn cứ (làng). Bậc dùng chung cho cả hai dạng.
- Ý nghĩa: trang là "luyện tập" (tiến bộ dần), sách là "cách hiểu khác" (lối chơi). 12 trang bảo đảm ≈ tối đa 2 kỹ năng → người chơi tự chọn ưu tiên; hợp đồng giúp đủ dần.
- Chi phí làm: vừa (bảng bậc trong skills.json, nút "Luyện" ở tab Sách, chọn dạng ở Căn cứ, 6 biến thể).

## Phương án B — Chỉ biến thể, không chỉ số
- **4 trang ghép thành 1 sách biến thể** (tự chọn gói); sách tặng sẵn từ quest dùng luôn.
- Không có bậc, không tăng số — chỉ thêm cách chơi.
- Ý nghĩa: không lạm phát sức mạnh, dễ cân bằng, hợp trẻ nhỏ; nhưng người thích "lên cấp kỹ năng" sẽ thấy ít tiến bộ.
- Chi phí làm: thấp–vừa (6 biến thể + ghép trang).

## Phương án C — Ấn khảm (rune)
- **3 trang = 1 Ấn** gắn vào kỹ năng (mỗi kỹ năng 1 ô Ấn): Ấn Choáng (+0,5 s choáng), Ấn Hồi (hồi 5% máu khi trúng), Ấn Tiết Kiệm (−20% mana), Ấn Rộng (+20% bán kính). Sách biến thể = Ấn đặc biệt đổi hẳn hành vi.
- Ý nghĩa: tùy biến sâu, nhiều tổ hợp; nhưng thêm một hệ thống mới (giao diện, cân bằng tổ hợp), nặng hơn cho trẻ.
- Chi phí làm: cao.

## Biến thể đề xuất (dùng cho A hoặc B; tên tạm — SKILL-01)
| Nghề | Gói | Dạng gốc (đang có) | Biến thể |
|---|---|---|---|
| Hộ Vệ | I Khiên Sao | chặn phía trước + phản tia sao | **Khiên Neo**: cắm khiên tại chỗ 4 s, chặn đạn cho mọi người đứng sau (không phản đòn) |
| Hộ Vệ | II Bước Chân Sấm | lao 3 ô, đẩy lùi | **Sấm Rền**: không lao, nện tại chỗ, choáng quái quanh 1,5 ô trong 1 s |
| Xạ Thủ | I Tên Xuyên Lá | 1 mũi xuyên thẳng | **Tên Chẻ Ba**: 3 mũi hình quạt, mỗi mũi 60% sát thương |
| Xạ Thủ | II Bẫy Dây Leo | vùng làm chậm | **Dây Trói**: vùng nhỏ, quái đầu tiên chạm bị trói 2 s |
| Pháp Sư | I Cầu Lửa | nổ vùng | **Lửa Nảy**: nảy qua 3 quái, mỗi lần 70% |
| Pháp Sư | II Vòng Băng | vùng làm chậm | **Tường Băng**: tường 3 ô chặn đường 4 s (không đặt được lên lối duy nhất / người chơi) |
Gói III không có sách biến thể (bible chỉ trao gói I/II).

## Phương án ghép A + B + C (người dùng hỏi 2026-10-24; 6 biến thể đã chốt "dùng như đề xuất")
Mở dần theo tiến trình, mỗi lớp có thẻ hướng dẫn riêng:
1. **Bậc (A)** — mở cùng gói I (cấp 20 + nghi thức): trang nâng bậc 1→2 (2 trang), 2→3 (4 trang); mỗi bậc −10% hồi chiêu, +10% hiệu lực.
2. **Biến thể (B)** — mở khi nhận sách đầu tiên (SQ-THU-03): sách quest mở dạng thứ hai gói I/II, đổi miễn phí ở làng. Lỡ chọn đồ ở rương thì **đổi 6 trang lấy 1 sách** (lưới an toàn, không bắt buộc).
3. **Ấn (C, bản nhẹ)** — kỹ năng đạt bậc 3 mở 1 ô Ấn. Ấn chế ở Xưởng bằng **mảnh boss/huy hiệu vùng** (Mảnh Rêu Sáng, Mảnh Pha Lê… từ SQ-CANH), không dùng trang → trang không bị tranh dùng, mảnh boss có công dụng. 4 Ấn: Choáng (+0,5 s), Hồi (5% máu khi trúng, tối đa 1 lần/giây), Tiết Kiệm (−20% mana), Rộng (+20% bán kính/tầm). Tháo/gắn miễn phí ở làng.
Ngân sách: 18 trang để tối đa 3 gói (12 bảo đảm + rương/hợp đồng); Ấn đến cuối game (cấp ~35+). Ba lớp đều tùy chọn — main vẫn đủ qua game.
