# K776 · Đo cân bằng Dược Sĩ, vòng cuối trước 0.9.7 (release/0.9.7 @e42c0bab)
Phiên bản: v1.00 · 2026-12-31 · (Tester) Anna (QT-2) · thẻ K-251231-776 (S97-23 phần Dược Sĩ)

## Kết luận
**Dược Sĩ phát hành được khi ẩn sau `?cls3`, giữ nhãn [TẠM]** (PD-661 mục 6, PD-659b: nghề ẩn dưới cờ không chặn phát hành), **nhưng chưa đạt đủ thước**: N2, N3, N5 Không đạt. Dược Sĩ yếu và chậm hơn Pháp sư / Xạ thủ, không phải quá mạnh; không phá thứ tự Pháp sư > Xạ thủ.

## Từng ngưỡng (PD-661, `NGUONG-DO-NGHE-AN.md` v1.00)
| Ngưỡng | Đạt khi | Đo được | Kết |
|---|---|---|---|
| N1 không kẹt | 0 lượt chạm 8 hạ / 900 s (Nhật Nguyệt ≤ 1/9) | Rừng Vạc 1/6 (s3, 8 hạ); Đầm Vạc 0/3 ở seed chính, 1 lượt ở phần đo thêm (s5, 8 hạ); các ô khác 0 | **Đạt\*** |
| N2 hạ tối đa mỗi lượt | ≤ 6 | Rừng Vạc 2/6 vượt (s2 7 hạ, s3 8 hạ: +1, +2). Đầm Vạc s5 8 hạ (ngoài 3 seed chính) | **Không đạt** |
| N3 thời gian qua màn | trung vị trong ±25 % đối chứng, cả nghề và từng vũ khí | đối chứng 231 s; nghề 371 s (**+60 %**); Bình Ném 292 s (+26 %, sát biên); Vạc 463 s (**+101 %**); Ống Phun 341 s (**+48 %**) | **Không đạt** |
| N4-D dps bot gồm độc | nghề ≤ +20 %, vũ khí ≤ +30 %, sàn ≥ 60 % Pháp sư | nghề 78,5 so Pháp sư 109,1 = **72 %**; Bình Ném 74 %, Vạc 68 %, Ống Phun 72 % | **Đạt** |
| B-D chiêu + độc | ≤ 70 % sát thương của lượt | cả nghề 37 % (độc 21 %); lượt cao nhất 57 % (tính cả seed đo thêm); đòn thường 63 % | **Đạt** |
| N5 trung vị hạ theo ô | ≤ 3 (Nhật Nguyệt ≤ 4) | Rừng Vạc 7 ở 3 seed (6 seed: 2,5; 2/6 lượt > 3); Thành Ống Phun 4 ở cả 3 và 6 seed (4/6 lượt > 3); 13 ô còn lại đạt | **Không đạt** |
| Thứ tự Pháp sư > Xạ thủ | giữ | dps bot Pháp sư 109,1 > Xạ thủ 102,5 (+6 %); Dược Sĩ 72 % Pháp sư, thấp hơn Pháp sư ở mọi ô | **Đạt** |

Ghi về thứ tự: chênh Pháp sư / Xạ thủ theo bot nhỏ và Xạ thủ cao hơn ở một số vùng (Mỏ 104 %, Thành 101 %, Nhật Nguyệt 109 %). Đây là hai nghề cũ, không do Dược Sĩ; ghi để PO biết.

## Bảng ô (vùng × vũ khí)
Số chính lấy seed s1..s3; số hạ trong ngoặc là seed đo thêm s4..s6. Đối chứng vùng = trung vị Pháp sư + Xạ thủ cùng vùng.

| Vùng | Vũ khí | Thời gian trung vị (s) / so đối chứng vùng | dps trung vị / % Pháp sư cùng vùng | Số hạ s1·s2·s3 (s4·s5·s6) | Trung vị (N5) | Chiêu + độc cao nhất |
|---|---|---|---|---|---|---|
| Rừng | Bình Ném | 165 / +121% | 40 / 48% | 1 · 2 · 4 (0 · 0 · 1) | 2 | 0 % |
| Rừng | Vạc Thuốc | 211 / +182% | 24 / 29% | 3 · 7 · 8 (2 · 1 · 1) | 7 | 0 % |
| Rừng | Ống Phun | 128 / +71% | 40 / 48% | 0 · 1 · 2 (1 · 0 · 0) | 1 | 0 % |
| Rừng | Pháp sư | 74 / -1% | 82 / 100% | 0 · 0 · 1 (0 · 0 · 0) | 0 | 43 % |
| Rừng | Xạ thủ | 104 / +39% | 62 / 75% | 0 · 1 · 1 (0 · 0 · 0) | 1 | 39 % |
| Mỏ | Bình Ném | 228 / +29% | 64 / 74% | 0 · 2 · 1 (0 · 1 · 2) | 1 | 29 % |
| Mỏ | Vạc Thuốc | 301 / +70% | 58 / 67% | 1 · 3 · 0 (0 · 2 · 3) | 1 | 25 % |
| Mỏ | Ống Phun | 237 / +34% | 53 / 61% | 0 · 4 · 1 (1 · 2 · 4) | 1 | 27 % |
| Mỏ | Pháp sư | 179 / +1% | 87 / 100% | 0 · 0 · 0 (0 · 0 · 0) | 0 | 39 % |
| Mỏ | Xạ thủ | 175 / -1% | 91 / 104% | 0 · 2 · 0 (1 · 1 · 2) | 0 | 34 % |
| Đầm | Bình Ném | 292 / +40% | 81 / 74% | 1 · 0 · 4 (3 · 5 · 2) | 1 | 45 % |
| Đầm | Vạc Thuốc | 491 / +136% | 74 / 68% | 3 · 1 · 6 (3 · 8 · 2) | 3 | 56 % |
| Đầm | Ống Phun | 283 / +36% | 78 / 72% | 1 · 0 · 2 (2 · 4 · 0) | 1 | 40 % |
| Đầm | Pháp sư | 198 / -5% | 109 / 100% | 0 · 0 · 1 (1 · 0 · 0) | 0 | 50 % |
| Đầm | Xạ thủ | 219 / +5% | 101 / 92% | 1 · 0 · 3 (1 · 3 · 1) | 1 | 30 % |
| Thành | Bình Ném | 503 / +30% | 104 / 75% | 1 · 4 · 3 (1 · 2 · 4) | 3 | 34 % |
| Thành | Vạc Thuốc | 546 / +41% | 98 / 71% | 0 · 4 · 3 (1 · 2 · 3) | 3 | 45 % |
| Thành | Ống Phun | 520 / +34% | 95 / 69% | 1 · 5 · 4 (1 · 4 · 5) | 4 | 37 % |
| Thành | Pháp sư | 407 / +5% | 138 / 100% | 0 · 1 · 0 | 0 | 45 % |
| Thành | Xạ thủ | 369 / -5% | 140 / 101% | 0 · 1 · 0 | 0 | 15 % |
| Nhật Nguyệt | Bình Ném | 552 / +28% | 101 / 68% | 0 · 1 · 4 | 1 | 43 % |
| Nhật Nguyệt | Vạc Thuốc | 624 / +45% | 97 / 66% | 2 · 1 · 5 | 2 | 49 % |
| Nhật Nguyệt | Ống Phun | 504 / +17% | 102 / 69% | 0 · 0 · 1 | 0 | 35 % |
| Nhật Nguyệt | Pháp sư | 447 / +4% | 148 / 100% | 0 · 0 · 1 | 0 | 48 % |
| Nhật Nguyệt | Xạ thủ | 396 / -8% | 161 / 109% | 0 · 0 · 1 | 0 | 44 % |

## Ô không đạt: mức vượt và nguyên nhân nghi ngờ (chưa kiểm chứng, không đổi số)
| Ô | Vượt | Nguyên nhân nghi ngờ |
|---|---|---|
| Rừng (cấp 5), cả 3 vũ khí | N3 +71 đến +182 % so đối chứng vùng; Vạc hạ 7 / 8 | Dược Sĩ cấp 5 **chưa có chiêu nào** (chiêu đầu ở cấp 10), trong khi Pháp sư có chiêu nhập môn từ cấp 3; đòn thường của Dược Sĩ chỉ bằng khoảng 50 % Pháp sư (đo tĩnh) |
| Vạc Thuốc, mọi vùng | N3 +41 đến +182 % theo vùng; N2 ở Rừng; 47 lần hạ / 15 lượt (Pháp sư 4) | cận chiến, ra đòn chậm (333 + 340 ms), bot phải áp sát; mỗi lần bị hạ quái được đặt lại nên thời gian dài thêm |
| Ống Phun Thành (cấp 31) | N5 4 hạ (+1) | chưa rõ; tầm ngắn (4 ô) làm bé đứng gần quái là một khả năng |
| Toàn nghề, N3 | +60 % | dps bot 72 % Pháp sư; bỏ riêng Rừng vẫn vượt ở cả 3 vũ khí (Bình Ném +38 %, Vạc +50 %, Ống Phun +26 %) |

## Chẩn đoán tĩnh (không phải cổng)
Quái bất động, chỉ đòn thường, 30 s × 3 seed, không giáp: cả 3 vũ khí Dược Sĩ bằng 49–51 % Pháp sư ở cấp 5, 11, 21, 31, 41. Không có "cờ vàng" > ×2,0. Số ở `k776/probe.jsonl`.

## Đối chiếu Chromium (tập nhỏ, KHÔNG phải đủ bộ)
S97-23 đòi Chromium; máy tải 70–110 nên chỉ chạy 1 ô mỗi vũ khí (cùng seed, game ×10).
| Ô (seed s1) | Chromium: s / dps / hạ | Mô phỏng: s / dps / hạ |
|---|---|---|
| Ống Phun Rừng | 80 / 47 / 0 | 76 / 50 / 0 |
| Vạc Mỏ | 372 / 52 / 3 | 300 / 58 / 1 |
| Bình Ném Đầm | 226 / 136 / 0 | 292 / 105 / 1 |

Một lượt lệch đến ±30 %, không cùng một chiều. Hiệu chuẩn thêm với 30 lượt trình duyệt Pháp sư / Xạ thủ của K-610 (bản 50e5eb45): thời gian trung vị 202 / 234 s (trình duyệt) so 198 / 244 s (mô phỏng), dps 114 / 113 so 109 / 103. Kết luận N3 của cả nghề và Vạc không đổi theo sai số này; Bình Ném N3 (+26 %) và Ống Phun Thành N5 (4 so 3) sát biên.

## Cách đo và giới hạn
- Mô phỏng headless (`k776/harness.ts.txt`): World dựng như `MazeScene` chơi một mình (`gen:<vùng>:s<n>`, cờ classKit, creepLive, buffDrops, coopQuests), đồ tham chiếu đúng cấp 5 / 11 / 21 / 31 / 41, cùng handler bot của spec K-610; một chỗ khác: chiêu bot đã chọn (bình, độc) không bị phím K ghi đè (`inp.skill ?? 'K'`; với Pháp sư / Xạ thủ không đổi gì). Đối chứng đo lại trên e42c0bab bằng cùng công cụ.
- Khác trình duyệt: không cộng XP / lên cấp giữa màn, không nhặt đồ, 3 bình máu cố định, không pet.
- Nhãn sát thương: đòn thường (vung Vạc / đạn bắn thường), độc (nhịp độc), còn lại là chiêu.
- Số ván: 129 lượt mô phỏng (75 lượt nền 3 seed, thêm 54 lượt đo thêm ở Rừng, Mỏ, Đầm, Thành) và 3 lượt Chromium. **Ván bị loại vì đứng yên > 20 s: 0** (đứng yên lâu nhất 9,4 s trong mô phỏng).
- Vitest báo "timeout 400 s" ở vài ô do máy tải cao; tệp kết quả của mọi lượt vẫn ghi đủ.
- TBD: Giáp Cỗ Máy + T4 và trần boss (PIC Helen, khoá ở 0.9.7, dời 0.9.8 theo PD-698). Buff cho bạn khi chơi nhóm chưa đo (PIC Helen, bot đơn không đo được; ngưỡng PD-661 không đòi). Thời gian hạ boss không đo (bot không tung chiêu lên boss; mê cung sinh không có boss).

## Bảng từng lượt mô phỏng
| Vùng | seed | vũ khí | t (s) | hạ | dps | chiêu + độc % | bình máu | kết thúc | đứng yên tối đa (s) |
|---|---|---|---|---|---|---|---|---|---|
| Rừng | s1 | flask | 70 | 1 | 64 | 0 | 3 | cleared | 0.6 |
| Rừng | s2 | flask | 165 | 2 | 32 | 0 | 3 | exit | 0.8 |
| Rừng | s3 | flask | 166 | 4 | 40 | 0 | 3 | cleared | 1.3 |
| Rừng | s4 | flask | 85 | 0 | 53 | 0 | 3 | cleared | 0.5 |
| Rừng | s5 | flask | 86 | 0 | 19 | 0 | 3 | exit | 1.9 |
| Rừng | s6 | flask | 130 | 1 | 29 | 0 | 2 | exit | 0.7 |
| Rừng | s1 | cauldron | 202 | 3 | 24 | 0 | 3 | exit | 0.9 |
| Rừng | s2 | cauldron | 301 | 7 | 20 | 0 | 3 | exit | 1.1 |
| Rừng | s3 | cauldron | 211 | 8 | 27 | 0 | 3 | maxDowns | 1.2 |
| Rừng | s4 | cauldron | 141 | 2 | 32 | 0 | 3 | exit | 1.8 |
| Rừng | s5 | cauldron | 117 | 1 | 16 | 0 | 3 | exit | 0.8 |
| Rừng | s6 | cauldron | 151 | 1 | 28 | 0 | 3 | exit | 0.9 |
| Rừng | s1 | bubbler | 76 | 0 | 50 | 0 | 1 | cleared | 0.5 |
| Rừng | s2 | bubbler | 127 | 1 | 40 | 0 | 3 | cleared | 0.8 |
| Rừng | s3 | bubbler | 148 | 2 | 36 | 0 | 3 | cleared | 0.6 |
| Rừng | s4 | bubbler | 81 | 1 | 54 | 0 | 1 | cleared | 1.2 |
| Rừng | s5 | bubbler | 85 | 0 | 18 | 0 | 2 | exit | 1.2 |
| Rừng | s6 | bubbler | 88 | 0 | 39 | 0 | 2 | cleared | 0.4 |
| Rừng | s1 | mage | 44 | 0 | 94 | 36 | 0 | cleared | 0.4 |
| Rừng | s2 | mage | 75 | 0 | 74 | 41 | 2 | cleared | 0.8 |
| Rừng | s3 | mage | 73 | 1 | 82 | 43 | 1 | cleared | 1.2 |
| Rừng | s4 | mage | 53 | 0 | 93 | 32 | 1 | cleared | 0.7 |
| Rừng | s5 | mage | 72 | 0 | 25 | 47 | 1 | exit | 0.5 |
| Rừng | s6 | mage | 68 | 0 | 59 | 43 | 0 | cleared | 0.4 |
| Rừng | s1 | ranger | 51 | 0 | 93 | 34 | 2 | cleared | 1.0 |
| Rừng | s2 | ranger | 104 | 1 | 59 | 39 | 2 | cleared | 0.8 |
| Rừng | s3 | ranger | 111 | 1 | 62 | 33 | 3 | cleared | 1.2 |
| Rừng | s4 | ranger | 68 | 0 | 81 | 36 | 3 | cleared | 1.1 |
| Rừng | s5 | ranger | 71 | 0 | 27 | 24 | 2 | exit | 0.5 |
| Rừng | s6 | ranger | 76 | 0 | 58 | 29 | 2 | cleared | 0.4 |
| Mỏ | s1 | flask | 228 | 0 | 64 | 24 | 3 | cleared | 1.0 |
| Mỏ | s2 | flask | 270 | 2 | 66 | 23 | 3 | exit | 1.1 |
| Mỏ | s3 | flask | 221 | 1 | 53 | 29 | 3 | exit | 1.2 |
| Mỏ | s4 | flask | 194 | 0 | 69 | 24 | 3 | exit | 0.7 |
| Mỏ | s5 | flask | 202 | 1 | 69 | 23 | 3 | cleared | 0.6 |
| Mỏ | s6 | flask | 245 | 2 | 76 | 29 | 3 | cleared | 1.5 |
| Mỏ | s1 | cauldron | 300 | 1 | 58 | 22 | 3 | cleared | 1.0 |
| Mỏ | s2 | cauldron | 370 | 3 | 56 | 25 | 3 | exit | 1.5 |
| Mỏ | s3 | cauldron | 211 | 0 | 64 | 22 | 3 | exit | 0.8 |
| Mỏ | s4 | cauldron | 224 | 0 | 66 | 21 | 3 | exit | 1.1 |
| Mỏ | s5 | cauldron | 283 | 2 | 54 | 28 | 3 | cleared | 1.1 |
| Mỏ | s6 | cauldron | 329 | 3 | 64 | 27 | 3 | exit | 1.1 |
| Mỏ | s1 | bubbler | 232 | 0 | 60 | 21 | 3 | cleared | 0.6 |
| Mỏ | s2 | bubbler | 340 | 4 | 53 | 27 | 3 | exit | 2.2 |
| Mỏ | s3 | bubbler | 236 | 1 | 49 | 22 | 3 | exit | 1.4 |
| Mỏ | s4 | bubbler | 278 | 1 | 47 | 26 | 3 | exit | 1.3 |
| Mỏ | s5 | bubbler | 286 | 2 | 46 | 28 | 3 | cleared | 1.5 |
| Mỏ | s6 | bubbler | 287 | 4 | 66 | 25 | 3 | cleared | 1.1 |
| Mỏ | s1 | mage | 178 | 0 | 87 | 36 | 2 | cleared | 0.9 |
| Mỏ | s2 | mage | 197 | 0 | 93 | 39 | 3 | exit | 1.0 |
| Mỏ | s3 | mage | 151 | 0 | 83 | 34 | 3 | exit | 0.5 |
| Mỏ | s4 | mage | 168 | 0 | 85 | 44 | 1 | exit | 0.6 |
| Mỏ | s5 | mage | 159 | 0 | 86 | 39 | 2 | cleared | 1.0 |
| Mỏ | s6 | mage | 141 | 0 | 135 | 43 | 3 | cleared | 0.8 |
| Mỏ | s1 | ranger | 174 | 0 | 103 | 26 | 2 | cleared | 0.7 |
| Mỏ | s2 | ranger | 243 | 2 | 91 | 34 | 3 | exit | 1.6 |
| Mỏ | s3 | ranger | 160 | 0 | 90 | 29 | 3 | exit | 2.0 |
| Mỏ | s4 | ranger | 188 | 1 | 105 | 36 | 3 | exit | 1.1 |
| Mỏ | s5 | ranger | 164 | 1 | 101 | 31 | 3 | cleared | 1.0 |
| Mỏ | s6 | ranger | 228 | 2 | 100 | 28 | 3 | cleared | 1.8 |
| Đầm | s1 | flask | 292 | 1 | 105 | 38 | 3 | cleared | 1.6 |
| Đầm | s2 | flask | 189 | 0 | 81 | 45 | 3 | cleared | 1.5 |
| Đầm | s3 | flask | 572 | 4 | 76 | 45 | 3 | exit | 1.4 |
| Đầm | s4 | flask | 377 | 3 | 105 | 36 | 3 | exit | 1.8 |
| Đầm | s5 | flask | 485 | 5 | 98 | 46 | 3 | exit | 1.6 |
| Đầm | s6 | flask | 323 | 2 | 82 | 41 | 3 | exit | 1.1 |
| Đầm | s1 | cauldron | 491 | 3 | 74 | 45 | 3 | exit | 1.5 |
| Đầm | s2 | cauldron | 222 | 1 | 80 | 56 | 3 | cleared | 1.3 |
| Đầm | s3 | cauldron | 722 | 6 | 67 | 56 | 3 | exit | 1.5 |
| Đầm | s4 | cauldron | 473 | 3 | 92 | 48 | 3 | exit | 1.6 |
| Đầm | s5 | cauldron | 422 | 8 | 92 | 57 | 3 | maxDowns | 1.6 |
| Đầm | s6 | cauldron | 317 | 2 | 82 | 47 | 3 | exit | 1.4 |
| Đầm | s1 | bubbler | 283 | 1 | 106 | 36 | 3 | cleared | 1.1 |
| Đầm | s2 | bubbler | 208 | 0 | 72 | 40 | 3 | cleared | 1.6 |
| Đầm | s3 | bubbler | 475 | 2 | 78 | 29 | 3 | exit | 1.5 |
| Đầm | s4 | bubbler | 395 | 2 | 94 | 30 | 3 | exit | 1.6 |
| Đầm | s5 | bubbler | 496 | 4 | 82 | 37 | 3 | exit | 1.3 |
| Đầm | s6 | bubbler | 230 | 0 | 110 | 35 | 3 | cleared | 1.0 |
| Đầm | s1 | mage | 197 | 0 | 175 | 50 | 3 | cleared | 1.1 |
| Đầm | s2 | mage | 174 | 0 | 97 | 44 | 2 | cleared | 1.0 |
| Đầm | s3 | mage | 404 | 1 | 109 | 44 | 3 | exit | 1.3 |
| Đầm | s4 | mage | 313 | 1 | 125 | 42 | 3 | exit | 1.3 |
| Đầm | s5 | mage | 278 | 0 | 151 | 50 | 3 | exit | 1.4 |
| Đầm | s6 | mage | 176 | 0 | 155 | 60 | 3 | cleared | 1.3 |
| Đầm | s1 | ranger | 218 | 1 | 161 | 27 | 3 | cleared | 1.6 |
| Đầm | s2 | ranger | 172 | 0 | 97 | 30 | 3 | cleared | 1.1 |
| Đầm | s3 | ranger | 462 | 3 | 101 | 29 | 3 | exit | 2.0 |
| Đầm | s4 | ranger | 323 | 1 | 128 | 27 | 3 | exit | 1.6 |
| Đầm | s5 | ranger | 368 | 3 | 142 | 28 | 3 | exit | 1.5 |
| Đầm | s6 | ranger | 214 | 1 | 134 | 29 | 3 | cleared | 1.2 |
| Thành | s1 | flask | 503 | 1 | 90 | 26 | 3 | exit | 2.4 |
| Thành | s2 | flask | 672 | 4 | 104 | 34 | 3 | exit | 1.8 |
| Thành | s3 | flask | 462 | 3 | 111 | 33 | 3 | exit | 2.7 |
| Thành | s4 | flask | 520 | 1 | 106 | 25 | 3 | exit | 2.1 |
| Thành | s5 | flask | 554 | 2 | 101 | 29 | 3 | exit | 2.0 |
| Thành | s6 | flask | 607 | 4 | 113 | 33 | 3 | exit | 2.5 |
| Thành | s1 | cauldron | 463 | 0 | 98 | 33 | 3 | exit | 0.9 |
| Thành | s2 | cauldron | 670 | 4 | 107 | 45 | 3 | exit | 1.7 |
| Thành | s3 | cauldron | 545 | 3 | 92 | 43 | 3 | exit | 3.7 |
| Thành | s4 | cauldron | 544 | 1 | 107 | 41 | 3 | exit | 1.2 |
| Thành | s5 | cauldron | 468 | 2 | 124 | 38 | 3 | exit | 1.8 |
| Thành | s6 | cauldron | 632 | 3 | 110 | 38 | 3 | exit | 2.5 |
| Thành | s1 | bubbler | 519 | 1 | 87 | 26 | 3 | exit | 1.6 |
| Thành | s2 | bubbler | 711 | 5 | 95 | 36 | 3 | exit | 1.5 |
| Thành | s3 | bubbler | 449 | 4 | 109 | 37 | 3 | exit | 1.4 |
| Thành | s4 | bubbler | 576 | 1 | 94 | 30 | 3 | exit | 2.0 |
| Thành | s5 | bubbler | 602 | 4 | 97 | 32 | 3 | exit | 3.0 |
| Thành | s6 | bubbler | 703 | 5 | 96 | 32 | 3 | exit | 2.5 |
| Thành | s1 | mage | 407 | 0 | 112 | 29 | 0 | exit | 0.9 |
| Thành | s2 | mage | 454 | 1 | 138 | 41 | 3 | exit | 2.0 |
| Thành | s3 | mage | 322 | 0 | 161 | 45 | 3 | exit | 1.2 |
| Thành | s1 | ranger | 368 | 0 | 122 | 14 | 2 | exit | 3.2 |
| Thành | s2 | ranger | 504 | 1 | 140 | 15 | 3 | exit | 1.8 |
| Thành | s3 | ranger | 321 | 0 | 170 | 14 | 3 | exit | 1.2 |
| Nhật Nguyệt | s1 | flask | 487 | 0 | 90 | 42 | 3 | exit | 1.4 |
| Nhật Nguyệt | s2 | flask | 551 | 1 | 101 | 43 | 3 | exit | 2.6 |
| Nhật Nguyệt | s3 | flask | 883 | 4 | 122 | 40 | 3 | exit | 3.9 |
| Nhật Nguyệt | s1 | cauldron | 565 | 2 | 93 | 41 | 3 | exit | 1.8 |
| Nhật Nguyệt | s2 | cauldron | 623 | 1 | 97 | 47 | 3 | exit | 1.3 |
| Nhật Nguyệt | s3 | cauldron | 868 | 5 | 134 | 49 | 3 | exit | 1.5 |
| Nhật Nguyệt | s1 | bubbler | 417 | 0 | 102 | 33 | 2 | exit | 1.1 |
| Nhật Nguyệt | s2 | bubbler | 503 | 0 | 102 | 27 | 3 | exit | 2.7 |
| Nhật Nguyệt | s3 | bubbler | 711 | 1 | 137 | 35 | 3 | exit | 1.4 |
| Nhật Nguyệt | s1 | mage | 414 | 0 | 129 | 35 | 3 | exit | 1.3 |
| Nhật Nguyệt | s2 | mage | 447 | 0 | 148 | 48 | 3 | exit | 2.6 |
| Nhật Nguyệt | s3 | mage | 601 | 1 | 215 | 43 | 3 | exit | 9.4 |
| Nhật Nguyệt | s1 | ranger | 381 | 0 | 144 | 44 | 3 | exit | 1.4 |
| Nhật Nguyệt | s2 | ranger | 395 | 0 | 161 | 40 | 3 | exit | 1.6 |
| Nhật Nguyệt | s3 | ranger | 577 | 1 | 216 | 36 | 3 | exit | 1.4 |

## Lịch sử
- v1.00 · 2026-12-31 · tạo: đo Dược Sĩ vòng cuối @e42c0bab, 129 lượt mô phỏng + 3 lượt Chromium · (Tester) Anna
