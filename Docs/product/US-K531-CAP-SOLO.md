# US-K531 · Trần tổng số quái khi chơi một mình (Đầm 45, Thành 55)
Phiên bản: v1.00 · 2026-12-30 · Mia (PO-1) · thẻ K-251230-531 · sprint 0.9.5
Nguồn: `Docs/balance/ROOT-K531.md` v1.00 (Ben, b4331fec); `Docs/qa/K515-VERIFY.md` v1.00 (Helen, nhánh `docs/tc-093`); PD-634, PD-418, PD-624 trong `PO-DECISIONS.md`. Chốt TẠM (Harry xem lại sau).

## Story
Là bé chơi một mình ở Đầm Sương Mù hoặc Thành Bánh Răng, em không bị gặp quá nhiều quái dồn một màn (seed dày) đến mức bị hạ liên tục và kẹt.

## Phạm vi
- IN: trần tổng quái thường khi chơi một mình: **Đầm 45, Thành 55**, bỏ bớt quái thường bằng đường trần nhóm đã có (`rng.fork('cap')`). Quái canh nhiệm vụ không bị bỏ.
- OUT (hậu quả nhìn thấy): không đổi số quái hay cân bằng ở Rừng, Mỏ, Nhật Nguyệt (Mỏ max 51 và Nhật Nguyệt không có ngưỡng kẹt đỏ); không hạ `enemyCellChance`; không trần theo mật độ. Chơi nhóm giữ trần nhóm hiện có.

## AC (đo được)
- AC-1 Đầm: mọi mê cung sinh một mình có ≤ 45 quái thường; Thành ≤ 55 (test phân bố trên 200 seed/vùng: 0 seed vượt trần).
- AC-2 Seed không vượt trần giữ từng bit so với trước (Ben đã kiểm 1000/1000 màn trùng JSON; Dev chạy lại).
- AC-3 Rừng, Mỏ, Nhật Nguyệt: số quái 200 seed đúng bằng trước (0 khác biệt). Chơi nhóm: không đổi.
- AC-4 Helen đo lại bằng Chromium (cách đo `kidlos` như K515, 3 nghề Hộ vệ / Xạ thủ / Pháp sư): Đầm s3, s40, s90 và Thành s2, s5, s137 = 6 seed x 3 nghề = 18 lượt. **Ngưỡng: 0/18 lượt kẹt (chạm 8 lần bị hạ).** Ngưỡng cũ của K515 (trung vị hạ, thời gian xong màn, "chậm") vẫn phải xanh.
- AC-5 Báo cáo Helen nêu số hạ từng lượt; lượt 5-7 hạ ghi rõ là "sát biên", lượt hết 900 s còn sống ghi "chậm" (không tính kẹt, PD-624).
- AC-6 Golden: Rừng/Làng/lõi (15 kịch bản) **không đổi một bit**; 17 kịch bản M4 còn lại không đổi; chỉ `citadel-gen-guardian-bot` (c2 = 70 quái > 55) được tạo lại. Gate golden 35/35 sau khi tạo lại c2, bitparity 3/3.

## Quy trình PD-418 (golden c2)
1. Story này đã duyệt (Mia, TẠM, 30/12).
2. Dev kèm báo cáo khác biệt: kịch bản nào đổi (chỉ c2), vì sao (70 quái bị cắt xuống 55).
3. Ben soát báo cáo.
4. Dòng PD: PD-634.
Chưa đủ 4 bước thì không được tạo lại c2; công cụ chặn golden giữ nguyên.

## Rủi ro ghi nhận
Sau trần, seed dày vẫn còn 5-7 lần bị hạ (sát 8): trần chỉ chặn đuôi, không thay cân bằng. Nếu AC-4 có lượt kẹt thì quay lại Ben/PO, không nâng ngưỡng. Mê cung có nhiệm vụ (quái canh cộng thêm) vẫn có thể vượt trần: chấp nhận, không đo trong thẻ này.

## Lịch sử
- v1.00 · 2026-12-30 · tạo story K-531 · Mia
