# NGUONG-DO-NGHE-AN · Ngưỡng đo cân bằng nghề ẩn (Sát Thủ, Dược Sĩ)
Phiên bản: v1.01 · 2027-01-01 · (PO) Mia (PO-1) · thẻ K-251231-885 · PD-807, PD-809 (trước đó v1.00, K-251231-653, PD-661)

Nguồn: `Docs/qa/K610-SAT-THU-BALANCE.md` v1.00 (ngưỡng gốc, `origin/docs/tc-093`); `Docs/qa/K634-SAT-THU-RERUN.md` v1.00 (Helen, `origin/docs/tc-093` @77432374: đạt 1/5); `SPRINT-094.md` §3 (cách đo K507, ngưỡng K-505); `SPRINT-097.md` v1.00 (S97-09, S97-23); PD-653, PD-659, PD-660.

## 1. Vai trò (đọc trước)
- Đây là **sàn an toàn** để Helen đo và Dev biết "đủ chưa", **không thay cảm nhận của Harry** (thẻ H-51: Harry tự chơi thử và cân bằng nghề ẩn). Harry chỉnh số khác ngưỡng thì Harry thắng, PO ghi PD mới.
- Mọi số ở đây là **[TẠM]**. Nghề ẩn dưới cờ (`cls2`, `cls3`) **không chặn phát hành** khi chưa đạt (tiền lệ K-634); chỉ gắn nhãn [TẠM] và ghi rõ ngưỡng nào chưa đạt.
- Không sửa code, bot hay số cân bằng ở đây. Chỉ định nghĩa cách đo và ngưỡng.

## 2. Cách đo chung (giữ K507 / K610)
- Chromium thật, bé "kid", đồ tham chiếu đúng cấp (5 / 11 / 21 / 31 / 41), 5 vùng, máy tải < 40, không tạo tải giả.
- **Ô đo** = vùng × vũ khí. **Tối thiểu 3 seed mỗi ô** (s1..s3). Một nghề 3 vũ khí = 45 lượt.
- **Đối chứng** = trung vị của Pháp sư + Xạ thủ (30 lượt). Dùng lại bản đo cũ khi nghề cũ không đổi bit (như K-634). "Xong màn" = tới cổng hoặc hạ hết quái.
- **Luật nhiễu** (3 seed dao động lớn: vuốt Rừng s3 lần 5 hạ, lần 8 hạ): ngưỡng "mỗi lượt" bị vượt ở **đúng 1 lượt** thì đo thêm 3 seed (s4..s6) cho ô đó. Vượt ở **≥ 2 trong 6** = Không đạt; vượt ở 1/6 = **Đạt\*** (ghi ô, ghi nhận để Harry xem). Không vượt ở lượt nào = Đạt.
- Mỗi báo cáo đo ghi: bảng 5 ngưỡng (Đạt / Đạt\* / Không đạt), số từng lượt, nhãn ô nào chưa đo (TBD + PIC + lý do).

## 3. Năm ngưỡng cho nghề đánh thường (Sát Thủ; nghề tấn công khác dùng lại)
| # | Ngưỡng | Cách đo | Đạt khi | Đổi so với K-610 |
|---|---|---|---|---|
| N1 | Không kẹt | lượt chạm 8 lần hạ hoặc hết 900 s mà bé còn sống | **0 lượt** ở Rừng, Mỏ, Đầm, Thành; Nhật Nguyệt tối đa 1/9 lượt (K-505 §3.3) | giữ |
| N2 | Hạ tối đa mỗi lượt | số lần bị hạ cao nhất của từng lượt | **≤ 6** mọi lượt (luật nhiễu mục 2) | giữ |
| N3 | Thời gian xong màn | trung vị thời gian game | trung vị nghề trong **±25 %** đối chứng, **và** mỗi vũ khí trong ±25 % | giữ |
| N4 | Không vượt Pháp sư về sức đánh | **dps bot** = sát thương gây ra / thời gian game, tính cả chiêu bot bấm được (mục 5) | cả nghề **≤ +20 %**, mỗi vũ khí **≤ +30 %** so với dps bot trung vị Pháp sư | **đổi: đo bằng bot, không đo tĩnh** |
| N5 | Không yếu hẳn | **trung vị số hạ tối đa theo ô** (3 seed) | mỗi ô **≤ 3** (Nhật Nguyệt **≤ 4**) | **đổi: bỏ tỉ lệ so Xạ thủ** |

Lý do đổi (PD-661):
- **N4 bằng bot.** Bot đo cùng thước với N3 (dps bot gần như nghịch đảo thời gian qua màn). Đo tĩnh (quái bất động) làm dao 3 nhát không thể đạt mà vẫn giữ N3 (K-634: cần dao ≈ 0,39, thời gian +71 %). Với số K-634: tổng +18 %, dao +9 %, phi tiêu +24 %, vuốt +24 % thì đạt cả nghề và cả 3 vũ khí. **Đo tĩnh vẫn chạy làm chẩn đoán, không là cổng**; đọc là "cờ vàng" khi một vũ khí > ×2,0 Pháp sư, Helen ghi lý do (K-610: dao ×2,4–2,8 là cờ vàng; K-634: dao ×1,66–1,99 không).
- **N5 theo hạ tối đa.** Tỉ lệ "hạ Sát Thủ / hạ Xạ thủ" có mẫu số 8 (Pháp sư 1), một ô đổi 3 hạ làm tỉ lệ lệch hẳn (K-634: 27 / 8 = 3,4×, 12 trong 27 nằm ở một ô Rừng s3). Thước mới dùng số hạ từng ô (cùng kiểu K-505 §3.1 của nghề cũ), không có mẫu số nhỏ. N2 giữ trần cứng từng lượt; N5 là trần trung vị theo ô.
- Kiểm thử trên số K-634: N1 Không đạt (1/45), N2 Không đạt (8), N3 Đạt, N4 **Đạt**, N5 **Đạt** (trung vị ô cao nhất: vuốt Rừng 3, dao Rừng 2). Cho thấy chỉ còn lỗi thật (vuốt Rừng s3), không còn lỗi do thước.

## 3b. Từ vòng 3: cách gộp «tổng 5 vùng» (S) và trần từng vùng (PD-807)
Thay cách gộp của N3, N4, N4-D và lời Harry ≤ 100 %; N1, N2, N5 giữ nguyên.
- **Giờ:** Σ (trung bình giờ 3 seed của vũ khí, từng vùng) ÷ Σ (cùng vậy của Pháp sư và Xạ thủ). Ngưỡng ±25 %.
- **dps:** (Σ trung bình sát thương ÷ Σ trung bình giờ) của vũ khí ÷ cùng vậy của Pháp sư. Cả nghề gộp các vũ khí, trọng số bằng nhau.
- **Trần từng vùng, mỗi vũ khí:** giờ ≤ +50 % đối chứng cùng vùng; dps ≤ 125 % Pháp sư cùng vùng. Vượt một ô là vũ khí Không đạt.
- Ba nghề cũ (Hộ vệ, Pháp sư, Xạ thủ) đo và in cùng thước; vượt chỉ ghi nhận, không đổi số. Đối chứng vẫn là Pháp sư + Xạ thủ.
- Báo cáo luôn in cách cũ (gộp mọi lượt) bên cạnh, kèm bảng theo vùng.
- Kết luận chỉ tính trên seed mới s7–s9 (thêm s10–s12 theo luật nhiễu); không dùng số vòng 1–2.

## 4. Ngưỡng riêng cho nghề buff / độc (Dược Sĩ)
N1, N2, N3, N5 áp nguyên (theo vũ khí: Bình Ném, Vạc Thuốc, Ống Phun Bong Bóng). Sửa hai chỗ vì dps đơn không đo hết nghề này:
| # | Ngưỡng | Đạt khi |
|---|---|---|
| N4-D | dps bot **gồm sát thương độc** (độc bám quái nhịp 500 ms tính theo quái, không tính hai lần) | cả nghề **≤ +20 %**, mỗi vũ khí **≤ +30 %** Pháp sư (như N4), **và sàn: cả nghề ≥ 60 %** dps bot Pháp sư (không yếu hẳn) |
| B-D | **phần chiêu / độc trong tổng sát thương** (không chỉ dps đơn) | ≤ 70 % tổng sát thương của lượt đến từ chiêu + độc; đòn thường vẫn đóng góp ≥ 30 % (nghề không "chỉ bấm chiêu") |
Buff cho chính bé khi chơi một mình (PD-657): không có ngưỡng riêng; bé có buff vẫn phải qua N3. Hai lượt so sánh buff bật / tắt chỉ là chẩn đoán của Helen, chỉ làm khi bot biết uống buff (PD-659c); chưa có thì ghi **TBD · Ben / Justin · bot chưa uống buff**.
Giáp Cỗ Máy + T4: **không thuộc tài liệu này**, theo PD-660 (đo trần boss 3 seed, T4 chỉ bật khi Đạt).

## 5. Cách đo chiêu (bot chỉ bấm phím K)
- **Chiêu bot bấm được** (nhóm phím K: chiêu Ám của Sát Thủ): số thực chiến, vào N4 và dps chiêu như K-634.
- **Chiêu bot không bấm** (Gió, Lướt Liên Hoàn dạng b; phím L / Space): **không bịa số thực chiến**. Đo bằng **probe tĩnh** (vitest, quái bất động, 3 seed) và so với số đã chốt (Sát Thủ: Liên Hoàn b tổng 3,6 theo PD-653 / 655). Kết luận ghi "**chỉ probe, chưa thực chiến**", không tính vào N4. Mỗi lần đo ghi đúng dòng này.
- Số thực chiến cho chiêu Gió / Liên Hoàn chỉ có khi bot bấm L / Space, đó là việc sửa bot, **ngoài tài liệu này**; đề xuất Ben xét sau 0.9.7, mặc định **không làm ở 0.9.7** và **không chặn phát hành**. Dược Sĩ: bot ném bình / uống buff đã nằm trong PD-659(c), nên số chiêu Dược Sĩ đo được nếu S97 làm xong phần bot đó.

## 6. Khi đo và khi báo
- Helen đo **2 vòng** (PD-659b, S97-23): giữa Pha B (sau S97-13 + 15, trước khi gắn hình) và cuối. Số đổi giữa hai vòng thì liệt kê AC / TC kéo theo (PD-659e).
- Báo cáo ghi từng ngưỡng Đạt / Đạt\* / Không đạt; Không đạt thì kèm ô và seed, **không** tự đề xuất đổi thước (thước đổi chỉ qua PO).
- Mọi chỗ ngưỡng này không bao phủ (chiêu Gió, buff, T4) ghi TBD + PIC + lý do, không đánh Đạt.

## Lịch sử
- v1.01 · 2027-01-01 · +mục 3b: gộp «tổng 5 vùng», trần từng vùng, seed mới (PD-807, 809) · (PO) Mia
- v1.00 · 2026-12-31 · tạo: N4 bằng bot, N5 theo hạ tối đa mỗi ô, 3 seed + luật nhiễu 3 seed thêm, ngưỡng riêng nghề buff / độc, cách đo chiêu bot không bấm; PD-661 · (PO) Mia
