Phiên bản: v1.09 · 2027-01-02

# 1.0.2 · Chế độ «Giữ Đèn» (giữ Đèn Trụ giữa map) · User Story + AC Dev-Ready

Thẻ K-260101-62 · (BA) Celine (BA-1) · mục #21 (`PLAN-100-103.md` v1.00), đi sau #55b «Giữ Cổng». Trạng thái: chờ Mia nghiệm thu. Chỉ tài liệu, chưa sửa mã, chưa chạy test.

**Story:** là bé, con muốn cùng bạn giữ Đèn Trụ sáng qua từng đợt quái, **để** chơi cùng thêm một trò mà không phải học luật mới.

## 0. Nguồn, phạm vi, luật

| Mã gốc | Nội dung |
|---|---|
| G8 | `GAMEPLAY-NEXT-PLAN.md` v0.13 mục 6, dòng G8: ván 5–8 phút cho 3 bé (1–3; 6 bé ở pha 2); giữ Đèn Trụ giữa map; quái tới theo 3–4 đợt, cuối là boss nhỏ; Đèn có thanh sáng, quái đánh thì tối dần; thua thì «đèn tắt, thử lại», không mất đồ; thưởng cosmetic + EXP cố định; một mình có thêm đèn phụ tự giữ; không PvP. **Đã thay:** thời gian ván (PD-907), EXP (PD-908), đèn phụ (PD-910) |
| FUN §2 | `FUN-IDEAS-POST10.md` v1.05 mục 2: hai map, chung động cơ đợt quái; Giữ Đèn = giữ một Đèn Trụ giữa map, Giữ Cổng = giữ lối vào có chỗ đứng chọn trước |
| PD-631, 733 | Tách hai map, chung động cơ; Giữ Cổng làm động cơ trước, Giữ Đèn là map thứ hai cùng bản 1.0.2 |
| PD-892, 895, 898 | 1–3 bé, một bé chơi được; phòng đông thì xoay vòng và đọc M10; chế độ giữ tên «Giữ Đèn», danh hiệu của Hai Đèn đổi thành «Người Thắp Đèn» |
| PD-904..910, 912 | `PO-DECISIONS.md` v1.115 (TẠM): luật Giữ Cổng áp sang, phía quái, bắt đầu đợt, thời gian ván, thưởng, danh hiệu, không đèn phụ, 5 thẻ một trang |
| H3, H4 | Lời Harry: tạo phòng luôn có lựa chọn chế độ, kèm giải thích và hình minh hoạ |
| GC x-y | AC-102-x-y của `US-102-GIU-CONG.md` v1.05: luật được dùng lại (gốc phụ, không đứng một mình) |

Đọc thêm: `EST-POST10.md` mục 3, `Docs/tech/EST-098-103.md` (#21: Dev 3), `PLAN-100-103.md`, `US-102-CHON-CHE-DO.md` v1.01, `Docs/balance/BALANCE-101-102.md` v1.01 (gọi tắt **BALANCE**; mọi số **đề xuất, chưa đo**, và phần 2 viết cho Giữ Cổng). Mã chỉ đọc: `origin/rc/0.9.9` @ `bdc390ae`.

**Trong phạm vi:** map Giữ Đèn, ván từ lúc chọn chế độ tới màn kết quả, thẻ 💡. **Ngoài phạm vi:** bản 6 bé (PD-755, sau #20 và #67), màn chọn chế độ (#55a, chỉ nêu điểm nối), đặt tháp hay mua lính, PvP.

**Đọc luật thế nào:** Giữ Đèn dùng lại luật «Giữ Cổng» trừ bảng mục 1. Các PD viết cho Giữ Cổng (PD-874..882, 891, 902) áp cho Giữ Đèn (PD-904, TẠM). PD-924..930 (chốt thêm cho Giữ Cổng) áp theo cùng luật đó.

## 1. Khác «Giữ Cổng» ở đâu

| Điểm | Giữ Cổng | Giữ Đèn | Gốc | AC |
|---|---|---|---|---|
| Vật phải giữ | Cổng ở một đầu map | Đèn Trụ ở giữa map | G8, FUN §2 | 2-3, 3-1 |
| Đường quái | một lối từ cửa tới cổng | đội 2–3: từ hai phía vào giữa, đợt 1 chỉ một phía; một mình: mỗi đợt một phía | FUN §2, PD-905 | 4-3, 4-6, 5-6 |
| Chỗ đứng | 3 ô vai 🛡 ⚔️ ➕ (dấu cộng xanh lá) | không ô vai; một vòng sáng quanh Đèn để «bấm bắt đầu bằng chân» | FUN §2, PD-906 | 4-1, 4-2 |
| Thời gian ván 3 bé | 3–5 phút (BALANCE 2.4) | như Giữ Cổng: 3–5 phút | PD-907 | 2-9 |
| Thưởng | vàng cố định + «Người Giữ Cổng» | cùng mức vàng + «Người Giữ Đèn», không EXP | PD-908, 909, 902 | 6-1, 6-2 |
| Một mình | không cổng phụ | không đèn phụ; quái mỗi đợt một phía | PD-910, 905, 874 | 2-4, 4-3 |

Giống hệt: 1–3 bé, 3–4 đợt rồi boss nhỏ, thanh sáng 3 mức, ngã / đỡ, thua thử lại không mất gì, sức quái theo cấp bé, rớt mạng, đổi chủ, vào giữa, tải lại, tạm dừng.

## 2. Kịch bản chơi

| # | Bé làm | Bé thấy / nghe |
|---|---|---|
| 1 | Tạo phòng, chạm thẻ 💡 | Đọc D1, 3 hình cách chơi |
| 2 | 🔓, ✓, bấm 🚀 (một bé cũng được) | 3-2-1, map có Đèn Trụ sáng ở giữa |
| 3 | Đứng vào vòng sáng hoặc đội trưởng chạm ▶ | Mũi tên phía quái tới; đợt 1, đọc D3 |
| 4 | Đánh quái trên đường | Quái chạm Đèn thì thanh tụt, Đèn mờ dần |
| 5 | Bé ngã | 💤 rồi đứng dậy cạnh Đèn; ván không đặt lại |
| 6 | Qua các đợt, hạ boss nhỏ | Màn thắng: vàng, danh hiệu |
| 6b | Hoặc Đèn hết máu | «Đèn tắt», 🔁 / 🏠 |

Một ván của 3 bé dài 3–5 phút (PD-907). Chơi một mình thì mỗi đợt quái chỉ tới từ một phía (PD-905).

2–3 bé: đội trưởng chọn trò, khách thấy thẻ; ngã thì đỡ nhau; thắng / thua chung, thưởng riêng. Phòng 4–6: xoay vòng (AC-102D-2-8).

## 3. User Story và AC

### US-102D-1 · Chọn «Giữ Đèn» bằng hình

**Là** bé chưa biết đọc, **con muốn** thấy hình và nghe lời kể của trò, **để** biết chơi thế nào trước khi vào.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-1-1 | H3 · PD-632 · PD-631 · GC 1-1 · PD-912 | Cờ Giữ Đèn và danh sách chế độ (`US-102-CHON-CHE-DO.md`) bật, mạng được | Mở tạo phòng ở 667×375 và 932×430 | Có thẻ 💡 «Giữ Đèn», riêng với thẻ 🏰 và thẻ 🔦; thẻ ≥ 44 × 44 px, không cuộn dọc; 5 thẻ nằm cùng một trang, không cần lật (AC-102A-6-2) | e2e + ảnh |
| AC-102D-1-2 | H4 · PD-632 · G8 · GC 1-2 | Như trên | Nhìn thẻ | Ảnh thẻ thấy được Đèn Trụ ở giữa, quái đi tới và bé đứng giữ; icon 💡 đứng trước chữ «Giữ Đèn»; khác ảnh và icon của 🏰 và 🔦 | soát ảnh (Dom) + vitest dữ liệu |
| AC-102D-1-3 | H4 · PD-632 · G8 · GC 1-3 | Như trên | Chạm thẻ | Thẻ được chọn (viền sáng + ✓), đọc D1, hiện 3 hình không chữ theo thứ tự: đứng cạnh Đèn, đánh quái đang tới, Đèn còn sáng là thắng | e2e |
| AC-102D-1-4 | H3 · PD-869 · GC 1-6 | Có ghế dùng máy không chơi được Giữ Đèn (bản cũ hoặc cờ tắt; máy chơi được Giữ Cổng vẫn có thể thiếu Giữ Đèn) | Đội trưởng chọn 💡 | 🚀 mờ 🔒, không đếm; chạm thì rung (tắt khi giảm chuyển động), đọc V9; dòng bé đó hiện 🔒🔄; đổi sang trò bé đó chơi được thì 🚀 sáng lại | e2e hai bản |
| AC-102D-1-5 | PD-631 · GC 1-7 | Cờ Giữ Đèn tắt | Mở tạo phòng, chơi trò khác | Không có thẻ 💡, không có chữ «sắp có»; 🏰 và mê cung chạy như trước; golden và bitparity 0 khác biệt | e2e + golden |

### US-102D-2 · Vào ván: 1, 2, 3 bé

**Là** bé, **con muốn** chơi một mình cũng được mà rủ bạn cũng được, **để** lúc nào cũng giữ đèn được.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-2-1 | PD-892 · GC 2-1 · PD-938 | Đội trưởng một mình trong phòng, thẻ 💡, máy có mạng | Bấm 🚀 | Bắt đầu được thật (vào tới ván, không chỉ nút sáng), tính là chơi một mình (ván chỉ một ghế; bạn vắng chưa quá 150 giây vẫn giữ ghế). **[CHỜ H-63]** không có mạng thì không có thẻ 💡, mê cung thường vẫn chơi được | e2e |
| AC-102D-2-2 | PD-892 · PD-631 · GC 2-2 | Phòng 2 bé, rồi 3 bé | Đội trưởng bấm 🚀 | Đếm 3-2-1, cả nhóm vào cùng map Giữ Đèn; mọi máy thấy cùng máu Đèn và cùng số đợt | e2e 2 và 3 máy |
| AC-102D-2-3 | G8 · PD-631 · GC 2-3 | Vừa vào ván | Nhìn màn ở 667×375 và 932×430 | Thấy Đèn Trụ giữa map, thanh sáng đầy, dãy chấm đợt, icon quái đợt 1 kèm mũi tên phía quái tới, nút ▶; không cuộn dọc, nút ≥ 44 px, trong `--sa-*` | e2e + ảnh |
| AC-102D-2-4 | PD-631 · PD-874 · GC 2-4 · PD-910 · PD-904 | Đội 1, 2, 3 bé | Đợt quái được sinh | Số quái, máu, sát thương theo cỡ đội (khởi điểm: BALANCE mục 2.2, 2.3; số riêng của Đèn: Kane, chưa đo); một bé ít quái hơn ba bé; không có đèn phụ hay vật tự đánh | vitest + bảng số |
| AC-102D-2-5 | PD-882 · GC 2-9 · PD-904 | Một mức, mở sẵn; bé hoặc đội cấp thấp, cấp cao, lệch cấp | Vào ván | Máu và sát thương quái, boss nhỏ tính theo cấp bé như BALANCE mục 2.3 (chưa đo); không nút chọn mức, không mở khoá | vitest + probe theo cấp |
| AC-102D-2-6 | PD-631 · GC 2-6 · PD-936 · PD-904 | Bé có nghề, đồ, cây, pet bất kỳ | Vào ván | Dùng đúng nghề, đồ, chiêu, cây, pet như ván thường; chế độ không cho thêm sức mạnh riêng. Với đòn quái và trùm tính theo % máu: chỉ chiêu khiên và phần đỡ của Hộ vệ giảm; chỉ số Phòng thủ (giáp từ đồ, cấp) không giảm; ngoại lệ đòn dưới chân (PD-401) giữ nguyên (chờ Kane ghi vào BALANCE mục 2.3, chưa đo) | vitest (giáp cao / không giáp như nhau; khiên, Hộ vệ đỡ) |
| AC-102D-2-7 | PD-877 · GC 2-7 · PD-904 | Cổng và quái đợt của Giữ Đèn | Đếm nhiệm vụ sau ván | Không nhiệm vụ cốt truyện, hợp đồng, nhiệm vụ đội nào tiến bước vì ván Giữ Đèn | vitest |
| AC-102D-2-8 | PD-895 · PD-884 · PD-892 · GC 2-8 | Phòng 4–6 bé | Đội trưởng chọn 💡 và bấm 🚀 | Không ván nào quá 3 bé; chia theo luật tổ sẵn có (xoay vòng), không thêm màn; bé chờ thấy ⏳, nghe V10 một lần lúc ở lại và khi chạm ⏳. Bản 6 bé đi sau (PD-755), không có trong tài liệu này | e2e 4 và 6 bé |
| AC-102D-2-9 | G8 · FUN §2 · PD-907 · PD-1052 | Mục tiêu một ván 3 bé | Đo bằng bot 1, 2, 3 bé (cách đo: BALANCE mục 2.6) | Tỉ lệ thắng, thời gian, Đèn còn, số lần ngã đạt ngưỡng dưới đây; chưa đo thì ghi TBD, không ghi Đạt Ngưỡng đạt (PD-1052): như Giữ Cổng (BALANCE mục 2.9, đọc «cổng» là «Đèn»); thời gian giữa 2,3–5 phút. | probe + báo cáo |
| AC-102D-2-10 | GC 2-14 · PD-869 · PD-882 · PD-1064 | Bảng thắng; có bạn đang chờ ⏳ ở sảnh vì máy không chơi được Giữ Đèn (bản cũ hoặc cờ tắt) | Đội trưởng bấm 🔁 | 🔁 đi cùng luật vào ván với 🚀: chỉ bé chơi được trò vào ván (tối đa 3, đông hơn thì xoay vòng); bạn thiếu trò ở lại ⏳: không vào ván, không đứng trong đội, không tính vào cỡ đội; 0 lỗi console ở mọi máy. Bạn chưa mở vùng hoặc chưa đủ cấp mê cung thường vẫn vào: 🔁 không mờ vì lý do đó. Máy đội trưởng đang nối lại thì bấm chưa vào, không mở ván riêng | vitest + e2e: một máy thiếu cờ, một máy 1.0.0; bé cấp thấp chưa mở vùng |
| AC-102D-2-11 | GC 2-15 · PD-873 · PD-1064 | Một bé một mình trong phòng vừa thắng, còn mạng | Bấm 🔁 | Ván mới chạy trong phòng: phòng và mã phòng còn nguyên, bạn gõ mã vẫn vào giữa ván được; bạn đang vắng còn hạn thì vẫn giữ chỗ | e2e: 🔁 rồi máy thứ hai gõ mã |
| AC-102D-2-12 | GC 2-16 · PD-937 · PD-1059 · PD-1063 | Bảng thắng | Đội trưởng bấm 🔁 | 🔁 sau thắng là **ván mới**: hạt giống mới; vùng quái và cấp màn chọn lại theo bé cấp thấp nhất trong nhóm vào ván lúc đó (BALANCE mục 2.3); thưởng ván mới tính riêng, mỗi bé một lần. Khác 🔁 Thử lại ở màn thua (giữ loại quái) | vitest: đổi thành phần đội giữa hai ván |
| AC-102D-2-13 | GC 2-17 · PD-1065 | Bảng thắng mà máy không còn phòng (đã đóng, hoặc thôi giữ) | Bé bấm 🔁 hoặc 🏠 | Đội trưởng lúc thắng: 🔁 mở lại đúng map vừa chơi cho một mình, thắng vẫn nhận thưởng. Khách: 🔁 mờ ⏳. Mọi bé: 🏠 về Làng được. **[CHỜ H-63]** cho ca không có mạng | e2e: đóng máy chủ chuyển tiếp ở bảng thắng |

### US-102D-3 · Đèn Trụ có máu

**Là** bé, **con muốn** nhìn thanh sáng là biết Đèn còn khoẻ không, **để** chạy về kịp.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-3-1 | G8 · PD-631 · GC 3-1 | Ván bắt đầu | Quái chưa tới Đèn | Đèn đầy máu; thanh sáng luôn hiện trên HUD kể cả khi Đèn ngoài màn hình; không cần đọc số | e2e + ảnh |
| AC-102D-3-2 | G8 · PD-874 · GC 3-2 · PD-904 · PD-925 · PD-1050 | Quái đợt hoặc boss nhỏ tới sát Đèn | Quái đánh Đèn | Máu Đèn giảm, thanh tụt; quái đứng đánh tới khi bị hạ; tối đa **6 quái** đánh Đèn cùng lúc, quái bắn xa tính chung; con đến sau chờ ngoài và vào thế khi có con bị hạ Quái phá Đèn (AC-102D-4-4) đánh Đèn mạnh hơn quái thường theo `rusherDamageMul` (PD-1050). | vitest sim: ≤ 6 con gồm cả bắn xa |
| AC-102D-3-3 | G8 · GC 3-3 | Máu Đèn cao, vừa, thấp | Nhìn Đèn và thanh | 3 hình: sáng, mờ, tối; ngưỡng khởi điểm BALANCE mục 2.1 (chưa đo); phân biệt được khi không nhìn màu | ảnh (Dom) + vitest ngưỡng |
| AC-102D-3-4 | PD-874 · GC 3-4 · PD-904 | Đèn còn máu giữa hai đợt | Đợt mới bắt đầu | Máu Đèn giữ nguyên, không tự đầy | vitest sim |
| AC-102D-3-5 | PD-631 · GC 3-5 | Bé đánh, ném chiêu vào Đèn; thú, pet đứng cạnh | Đòn chạm Đèn | Đèn không mất máu vì đòn của bé, thú, pet | vitest sim |
| AC-102D-3-6 | PD-631 · PD-419 · GC 3-6 | Đèn đang bị đánh | Thanh tụt | Thanh và Đèn báo bị đánh, chớp ≤ 3 lần mỗi giây; giảm chuyển động: không rung, không chớp, chỉ đổi hình; D5 đọc tối đa một lần khi vào mờ, một lần khi vào tối | e2e |

### US-102D-4 · Chuẩn bị, đợt quái, đường tới Đèn

**Là** bé, **con muốn** biết quái sắp tới từ phía nào, **để** chạy đúng chỗ.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-4-1 | G8 · PD-876 · GC 4-1 · PD-906 · PD-904 · PD-1051 | Trước mỗi đợt, kể cả boss nhỏ | Quãng chuẩn bị | Không quái đang tới; hiện icon quái đợt sắp tới, mũi tên phía quái tới và ▶; không ô vai; không đồng hồ đếm ngược; đọc D2 ở lần đầu Trong lúc đánh, mũi tên chỉ phía của **nhóm kế** (PD-1051). | e2e |
| AC-102D-4-2 | PD-876 · PD-891 · GC 4-2 · PD-906 · PD-904 · PD-929 · PD-940 · PD-1057 | Chuẩn bị | Đội trưởng chạm ▶, hoặc mọi bé đang nối đã bước vào vòng sáng quanh Đèn rồi dừng một nhịp (khởi điểm 1000 ms, BALANCE mục 2.2) | Đợt bắt đầu, đọc D3 (D4 với boss nhỏ). Đi ngang không tính; đứng sẵn trong vòng từ đợt trước không tính (phải ra, vào lại). Bé còn nằm dậy theo giờ; chưa dậy thì chưa được tính, ▶ của đội trưởng vẫn dùng được. Khách chạm ▶ chỉ đọc V8. Bé ngã trong vòng sáng, được đỡ dậy hoặc tự dậy rồi đứng yên: chưa được tính, vòng không đổi hình cho bé đó; phải bước ra, vào lại và dừng một nhịp Vòng sáng tính 2 ô từ **mép** Đèn; bé vào ván và dậy đứng ngay ngoài vòng, cạnh Đèn (PD-1057). | vitest + e2e |
| AC-102D-4-3 | G8 · FUN §2 · PD-905 | Đợt bắt đầu, với đội 1 bé và đội 2–3 bé | Quái xuất hiện | Quái vào từ cửa ở hai phía của map, đi theo đường vẽ sẵn tới Đèn ở giữa, không xuyên tường; đường và mũi tên phía tới thấy được trước khi quái ra. Một mình: mỗi đợt, kể cả boss nhỏ, chỉ vào từ một phía, đợt kế đổi sang phía kia. Đội 2–3: đợt 1 chỉ một phía, đợt sau có thể cả hai. Cỡ đội dùng để chọn phía là cỡ đội tính quái lúc đợt bắt đầu | vitest sim đội 1, 2, 3 + ảnh |
| AC-102D-4-4 | G8 · PD-631 · GC 4-5 · PD-932 · PD-904 · PD-1050 | Quái đang đi tới Đèn | Bé đứng xa, hoặc tới gần / đánh nó | Bé xa: quái đi tiếp tới Đèn. Bé gần hoặc đánh: quái đánh bé; bé đi khỏi hoặc ngã thì quái quay lại đường (khoảng cách: BALANCE mục 2.2, chưa đo). Quái cận chiến rẽ sang bé / bỏ bé theo 2 ô / 3 ô. Quái bắn xa: khoảng bỏ bé lớn hơn tầm bắn; bị đánh từ xa thì quay sang bé đó một thời gian tối thiểu rồi mới xét quay về đường. Bỏ bé khi cách quá 7 ô, đuổi ít nhất 3 giây (BALANCE v1.02, chưa đo) **Trừ quái phá Đèn (PD-1050, cùng luật AC-102-4-18):** một phần quái cận chiến mỗi đợt (số theo số bé chốt lúc đợt bắt đầu, `rushers`) không rẽ sang bé, không làm bé mất máu, không bị thú, pet, cỗ máy, chim mồi dụ; đi thẳng tới Đèn, trên đầu có hình Đèn; vẫn bị đánh, choáng, đẩy lùi, hạ được. | vitest sim: bắn từ xa thì nó đánh trả; chạy khỏi thì nó đi tiếp tới Đèn; đứng sát và đánh quái phá Đèn: nó vẫn đi, bé đủ máu |
| AC-102D-4-5 | PD-631 · PD-733 · GC 4-6 · PD-1051 | Đợt đang chạy | Quái cuối của đợt bị hạ | Đợt kế chỉ ra sau khi đợt này hạ hết; sang chuẩn bị; dãy chấm sáng thêm một Trong một đợt, nhóm kế ra sau khi sân hết quái sống khoảng 3 giây, muộn nhất theo mốc nhịp nhóm (số ở `hold.json`: `groupClearDelayMs`, `groupIntervalMs`; PD-1051). | vitest sim |
| AC-102D-4-6 | G8 · PD-878 · GC 4-7 · PD-905 · PD-904 | Đợt cuối đã hạ | Hết chuẩn bị | Boss nhỏ là tinh anh to dựng từ hình và đòn có sẵn, ra theo đường quái đi, từ một phía (một mình: đổi phía so với đợt trước) | vitest sim |
| AC-102D-4-7 | G8 · GC 4-8 | Cả ván | Đếm đợt | 3 hoặc 4 đợt rồi boss nhỏ (khởi điểm 3, BALANCE mục 2.2); cùng cỡ đội gặp đúng cùng thứ tự đợt, không bốc ngẫu nhiên | vitest |
| AC-102D-4-8 | PD-631 · GC 4-9 | Bất kỳ đợt nào | Bé đi khắp map | Map riêng vẽ sẵn, khác map Giữ Cổng, không bẫy, không lối ra vùng khác; chỉ rời bằng màn kết quả hoặc 🏠 | vitest + e2e |
| AC-102D-4-9 | PD-930 · PD-904 | Quái đợt hoặc boss nhỏ bất kỳ, mọi đợt, cả hai đường | Đợt đang chạy | 0 quái đứng yên quá 5 giây, trừ khi đang đánh Đèn, chờ chỗ ở Đèn, giao chiến với bé, hoặc đang bị choáng / giữ chân. Bị đánh bật lùi thì đo tiến độ lại từ chỗ rơi xuống; bị bé chắn không đẩy được quái đang đi; bị làm chậm thì đồng hồ kẹt chạy chậm theo (PD-1053); mọi quái về lại được đường | vitest sim + bot chạy hết các đợt |

### US-102D-5 · Thắng, thua, bé ngã

**Là** bé, **con muốn** đèn tắt thì thử lại ngay, **để** không sợ chơi.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-5-1 | G8 · PD-631 · GC 5-1 · PD-935 · PD-904 | Đợt cuối và boss nhỏ đã hạ, Đèn còn máu > 0 | Quái cuối ngất | Thắng: quái tan thành đom đóm, Đèn sáng rực, màn thắng, đọc D6. Đom đóm ở đây chỉ là hình: không cộng đom đóm (AC-102D-6-4) | vitest + e2e |
| AC-102D-5-2 | G8 · PD-631 · GC 5-2 | Đèn còn > 0 | Máu Đèn về 0 | Thua: Đèn tắt, quái dừng, đọc D7; 2 nút icon 🔁 Thử lại và 🏠 Về làng, không đếm ngược | vitest + e2e |
| AC-102D-5-3 | PD-878 · GC 5-3 · PD-904 | Boss nhỏ ngất và Đèn về 0 cùng một nhịp | Xử lý nhịp đó | Tính thắng | vitest sim |
| AC-102D-5-4 | PD-878 · GC 5-4 · PD-904 | Màn thua | Đội trưởng bấm 🔁 | Ván mới từ đợt 1, Đèn đầy, mọi bé đứng dậy, không giới hạn lượt; khách bấm 🏠 rời riêng được | e2e |
| AC-102D-5-5 | PD-631 · PD-878 · GC 5-5, 5-6 · PD-904 | Màn thua, hoặc bấm 🏠 giữa ván | So bản lưu trước và sau | Không mất đồ, vàng, EXP, cấp; bình đã uống là đã dùng; không màn «mua để chơi tiếp» | vitest |
| AC-102D-5-6 | PD-875 · GC 5-7 · PD-905 · PD-904 · PD-924 | Một bé bị hạ, chơi một mình | Hết giờ nằm (BALANCE mục 3.1, `hold.json`; PD-1060) | Bé đứng dậy cạnh Đèn, máu khi dậy theo BALANCE mục 2.1; đợt, quái, máu Đèn giữ nguyên, không đặt lại màn; một lần ngã khi Đèn còn đầy không thể tự làm thua, quái mỗi đợt chỉ tới từ một phía (AC-102D-4-3) | vitest sim |
| AC-102D-5-7 | PD-631 · GC 5-8 · PD-924 · PD-904 | Đội 2–3, một bé bị hạ | Bạn đỡ 1,5 giây, hoặc hết giờ nằm | Đỡ được hoặc tự dậy sau giờ nằm của chế độ (BALANCE mục 3.1, `hold.json`; PD-1060), không phải giờ nằm của luật đội, máu khi dậy theo BALANCE mục 2.1; không thua vì bé ngã | vitest sim |
| AC-102D-5-8 | PD-875 · GC 5-9 · PD-904 | Đội 2–3, cả đội cùng ngã, Đèn còn máu | Chờ | Không đặt lại màn; quái vẫn đi tới Đèn; bé lần lượt tự dậy; chỉ thua khi Đèn về 0; cả đội ngã một lần khi Đèn còn đầy không tự làm thua | vitest sim |
| AC-102D-5-9 | GC 5-12 · PD-613 · PD-1061 | Bảng thắng, đội ≥ 2 | Đội trưởng rời hẳn; bé được đưa lên đội trưởng có máy chơi được trò | Trong 2 giây trên máy chủ chuyển tiếp cục bộ, 🔁 của bé đó sáng (mất ⏳) và bấm được; bé khác vẫn ⏳ | e2e đổi chủ ở bảng thắng |
| AC-102D-5-10 | GC 5-13 · PD-1061 | Bảng thắng, đội ≥ 2 | Đội trưởng rời hẳn; bé được đưa lên đội trưởng có máy **thiếu** trò đó | Không đổi cách chọn đội trưởng. Các bé ở bảng thắng: 🔁 giữ ⏳, chạm đọc V8; **🏠 luôn bấm được**; 0 lỗi console. Đội trưởng mới thấy thẻ 🔄, 🚀 mờ cho tới khi đổi cách chơi (AC-102A-5-2); đổi rồi bấm 🚀 thì bé được xếp vào nhóm vào ván được | e2e: đội trưởng mới là máy thiếu cờ |
| AC-102D-5-11 | PD-1192 · GC 5-14 | Bảng thắng, phòng 2 hoặc 3–6 bé; đội trưởng **mất sóng** (không bấm rời), còn ít nhất một bạn đang nối | Bạn chờ | Trong hạn giữ chỗ 150 s: bạn thấy «⏳ Chờ đội trưởng…», không có nút đi tiếp; 🚪 «Rời đội» luôn bấm được (về Làng, thưởng ván vừa thắng giữ nguyên). Hết hạn (đo: ≤ 170 s từ lúc mất sóng): bạn đang nối ở chỗ nhỏ nhất lên đội trưởng, trong 2 s hết ⏳, hiện nút đi tiếp (▶ / 🔁 theo chế độ) bấm được và 🏡 «Về làng»; bạn khác vẫn ⏳; 0 lỗi console. Phòng 2 bé giống phòng đông | e2e đổi chủ ở bảng thắng (máy chủ thử đặt hạn ngắn được) |
| AC-102D-5-12 | PD-1192 · GC 5-14 | Như trên | Đội trưởng nối lại trong 150 s | Vẫn là đội trưởng; bấm đi tiếp thì bạn đang chờ vào ván mới cùng, mỗi bé không nhận thưởng ván cũ lần hai | e2e |

### US-102D-6 · Thưởng

**Là** bé, **con muốn** thắng thì nhận quà biết trước, **để** vui mà không phải hên xui.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-6-1 | G8 · PD-902 · GC 6-1 · PD-908 · PD-909 · PD-904 · PD-928 · PD-929 · PD-934 · PD-945 · PD-1058 · PD-1060 | Bé thắng Giữ Đèn lần đầu | Màn thắng | Mỗi bé có mặt (đang ngã vẫn tính; đang vắng thì theo AC-102D-7-9) nhận số vàng cố định cho lần đầu theo cấp của bé (BALANCE mục 2.5, `hold.json`; chưa đo; PD-1060) và một danh hiệu trang trí «Người Giữ Đèn», icon sẵn có, không cộng chỉ số; không EXP, đồ, trang sách, rương; vàng không nhân +% nào; bé vắng không mất gì vĩnh viễn: lần thắng sau vẫn nhận đủ vàng lần đầu và danh hiệu (theo bản lưu). Nơi hiện: màn thắng lần đầu (icon danh hiệu + chữ) và dưới tên bé, xếp cuối theo thứ tự Mở Lối → Đưa Thư → Giữ Cổng → Giữ Đèn («Người Thắp Đèn» hôm nay không hiện dưới tên, giữ vậy; sau này có hiện thì đứng trước «Giữ Cổng») **[TẠM]**. Ghi cờ riêng, không vào bảng kỷ vật, không cộng +1 Tấn công | vitest cấp 1, 10, 50; bé ngã, bé vắng lúc thắng rồi thắng lại; Chiến lực bằng nhau; bé đã có danh hiệu cũ |
| AC-102D-6-2 | PD-879 · GC 6-4 · PD-908 · PD-904 · PD-929 · PD-1060 | Đã thắng ít nhất một lần | Thắng lại | Mỗi lần thắng lại mỗi bé nhận số vàng cố định cho lần lại theo cấp của bé (BALANCE mục 2.5, `hold.json`; chưa đo; PD-1060); không nhân +% nào; không trần ngày, không thưởng chuỗi; vàng mỗi phút thấp hơn mê cung thường cùng cấp | vitest + probe vàng / phút |
| AC-102D-6-3 | PD-615 · GC 6-3 | Cùng cấp bé, đội 1, 2, 3 | Thắng | Thưởng mỗi bé giống nhau, không chia đầu người, không xếp hạng | vitest |
| AC-102D-6-4 | PD-877 · GC 6-5 · PD-904 · PD-935 | Hạ quái đợt và boss nhỏ | Trong ván, và ở màn kết quả (thắng hoặc thua) | Không rơi đồ, trang sách; không EXP, vàng lẻ; chỉ thưởng ở màn thắng. Quái không thả vật bổ trợ; màn kết quả không có thẻ đom đóm, không cộng đom đóm, không tính chuỗi Lời Nhắn. Bình thuốc mang theo vẫn uống được | vitest sim: 0 vật rơi; đom đóm, chuỗi Lời Nhắn trước / sau bằng nhau |
| AC-102D-6-5 | PD-629 · GC 6-6 | Thưởng đã nhận | Tải lại trang ở màn thắng rồi mở lại | Không nhận hai lần, không mất phần đã nhận; phần «lần đầu» của Đèn và của Cổng tính riêng | vitest + e2e |

### US-102D-7 · Rớt mạng, đổi chủ phòng, vào giữa chừng

**Là** bé, **con muốn** mạng chập chờn thì Đèn vẫn còn đó, **để** không phải chơi lại.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-7-1 | PD-529 · PD-613 · GC 7-1 | Đội ≥ 2, một khách rớt mạng giữa đợt | Trong lúc vắng | Bé đứng yên, quái không đánh; đợt và Đèn chạy tiếp; cỡ đội của quái đang sống không đổi; không đếm ngược | e2e đóng socket |
| AC-102D-7-2 | PD-613 · GC 7-2 · PD-1054 | Bé đó nối lại trong 150 s | Bấm «↩ Về đội» | Vào đúng chỗ cũ, đứng dậy cạnh Đèn, thấy đúng đợt và máu Đèn **Ngoại lệ (PD-1047, 1054):** chủ bấm rời lúc không còn bạn nào đang nối thì phòng đóng ngay; bạn về thì ở Làng: không thưởng, không hiện «thua», không mất đồ, vàng, EXP. **Ngoại lệ (PD-1189):** phòng 2 bé, đội trưởng rớt mạng đúng lúc bạn đang vắng thì phòng đóng (không còn máy nào giữ ván); ai về thấy «😴 Đội nghỉ rồi», về Làng, không thưởng ván đó. | e2e |
| AC-102D-7-3 | PD-613 · GC 7-3 | Bé về sau 150 s, ván còn chạy | Vào lại bằng mã phòng | Vào như bé mới (AC-102D-7-7), không nhân đôi nhân vật | e2e |
| AC-102D-7-4 | PD-703 · PD-529 · GC 7-4 | Chủ phòng rớt hoặc rời giữa đợt, còn khách | Khách lên làm chủ | Giữ đúng máu Đèn, số đợt, quái đang sống (không sinh lại đủ đợt, không mất đợt), máu boss nhỏ; 0 lỗi console. **PD-1049:** thông báo («Một bạn mất sóng», «Đội trưởng mới») không đè ▶ hay nút nào và đọc được trọn câu ở 667×375, 932×430; ▶ không đổi chỗ | e2e đổi chủ |
| AC-102D-7-5 | PD-703 · GC 7-5 | Đổi chủ đúng lúc chuẩn bị, hoặc đúng lúc quái chạm Đèn ở đợt cuối | Chủ mới nhận ván | Không kẹt: ▶ hiện cho chủ mới; thắng / thua xảy ra đúng một lần | e2e đổi chủ |
| AC-102D-7-6 | PD-892 · GC 7-6 · PD-927 · PD-904 · PD-931 · PD-938 · PD-939 · PD-944 · PD-1054 | Chơi một mình (phòng chỉ một ghế), mất mạng giữa đợt | Có mạng lại trong 150 giây, hoặc quá 150 giây | Ván tạm dừng khi mất kết nối, Đèn không mất máu trong lúc chờ. **≤ 150 giây:** nối lại, chạy tiếp đúng chỗ. **Quá 150 giây:** ván kết thúc, bé về Làng; không mất đồ, vàng, EXP; không thưởng; không hiện «thua»; báo «😴 Ván nghỉ rồi», không nói «Đội». Máy chủ giữ phòng một ghế đủ 150 giây (mã hiện đóng sau 15 giây: phải sửa). Phòng từ 2 ghế giữ như hôm nay. **Một bé chơi, bạn đang chờ trong phòng [TẠM]:** bé mất mạng quá 15 giây mà bạn đó còn nối thì bạn lên chủ, ván của bé kết thúc: không thưởng, không hiện «thua», không mất đồ, vàng, EXP; không thêm màn, không thêm chữ. Bạn đó rời hoặc rớt trước khi hết 15 giây thì không còn ai chờ: giữ đủ 150 giây như một mình **Không còn bạn nào đang nối lúc hết 15 giây (PD-1041, 1054):** giữ phòng đủ 150 giây tính từ lúc chủ rớt, dù ván đang mấy ghế. **Bạn vào sau mốc 15 giây (PD-1042):** chờ tới khi chủ về hoặc phòng đóng, không chuyển quyền. Chủ cũ còn trong hạn mà không ai nhận ván thì trả quyền chủ cho chủ cũ (PD-1047). | e2e: mất mạng 14, 16, 149, 151 giây; bạn chờ trong phòng, mất mạng 14, 16 giây; bạn chờ rời trong 15 giây rồi mất mạng tới 149, 151 giây; 2 ghế, bạn rời / rớt trong 15 giây rồi chủ về ở giây 149, 151 |
| AC-102D-7-7 | PD-476 · GC 7-7 · PD-937 · PD-904 · PD-1059 | Ván đang chạy, đội < 3, máy bé mới chơi được Giữ Đèn | Bé mới vào phòng | Vào cạnh Đèn, bất tử ngắn như luật sẵn có; Đèn giữ máu; quái đang sống giữ hệ số cũ, đợt sau theo cỡ đội mới (BALANCE mục 2.3). Loại quái đã chốt lúc bấm 🚀: bé cấp thấp hơn vào giữa không đổi loại quái; 🔁 Thử lại **giữ nguyên loại quái** đã chốt (PD-1059); máu, đòn vẫn tính theo bé đang có mặt; ván mới (từ sảnh hoặc 🔁 ở bảng thắng, PD-1063) mới chọn lại | vitest + e2e: vào giữa bằng bé cấp thấp |
| AC-102D-7-8 | PD-869 · PD-476 · GC 7-8 | Ván đang chạy, máy bé mới không chơi được Giữ Đèn | Bé mới xin vào | Không vào ván, hiện 🔄; ván của đội không đổi, không lỗi | e2e hai bản |
| AC-102D-7-9 | PD-880 · GC 7-9 · PD-904 · PD-928 · PD-1058 | Bé vào giữa chừng hoặc chơi từ đầu | Ván thắng | Có mặt lúc thắng (kể cả đang ngã): nhận thưởng như bé khác; **Đứt mạng đúng lúc thắng (PD-1022, 1058):** còn trong ván (chưa tự rời, chưa tải lại trang) và nối lại trong 150 giây thì nhận kết quả và thưởng đúng một lần; đã tự rời, tải lại trang hoặc quá 150 giây: không nhận. Lần đầu hay lần lại theo bản lưu của từng bé | vitest: vào giữa, đang ngã, đang vắng; đứt đúng lúc thắng rồi nối lại: nhận đúng một lần |
| AC-102D-7-10 | PD-926 · PD-904 | Đội ≥ 2, đang chơi; một bé khách rời hẳn (bấm 🏠 hoặc vắng quá 150 giây) | Ván chạy tiếp, sang đợt sau hoặc thử lại | Quái và trùm đang sống giữ nguyên; đợt sau và trùm chưa ra tính theo số bé còn lại (cả cách chọn phía quái, AC-102D-4-3); vòng sáng không đòi bé đã rời; 🔁 dựng ván theo số bé hiện có | vitest + e2e: rời bằng 🏠 và quá 150 giây, 3→2, 2→1 |
| AC-102D-7-11 | GC 7-11 · PD-1065 · AC-101-6-10 | Bé đã chơi trong phòng, đang vắng lúc đội trưởng bấm 🚀 hoặc 🔁 | Bé nối lại: lúc đang đếm 3-2-1, hoặc khi ván đã chạy | Đang đếm: máy chơi được trò và còn chỗ thì vào nhóm, giờ đếm không đổi; máy thiếu trò thì không thêm và **không huỷ đếm**. Ván đã chạy: máy chơi được trò và ván < 3 bé thì «↩ Về đội» vào được; không thì chờ ⏳ | vitest net + e2e |

### US-102D-8 · Tải lại trang và tạm dừng

**Là** bé, **con muốn** nghỉ tay được, **để** không bị thua lúc mẹ gọi.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-8-1 | PD-892 · PD-881 · GC 8-1 · PD-904 · PD-938 · PD-939 · PD-944 · PD-1055 | Chơi một mình (ván chỉ một ghế, kể cả trong phòng tổ hoặc sau khi bạn rời hẳn) | Bấm ⏸ / Esc giữa đợt, đợi 60 s, chơi tiếp | Quái, đợt, máu Đèn đứng yên; chơi tiếp đúng chỗ. ⏸ không kéo dài mốc giữ chỗ: khoá máy hoặc chuyển app quá 150 giây khi đang ⏸ thì phòng đóng, bé về Làng; không mất gì, không thưởng, không «thua», báo «😴 Ván nghỉ rồi». Còn bạn đang chờ trong phòng thì theo AC-102D-7-6 (bạn lên chủ sau 15 giây) **[TẠM]** **Mọi bạn còn giữ ghế đều đang vắng thì ⏸ cũng dừng ván; bạn nối lại thì ván chạy lại (PD-1055).** | e2e: thêm ⏸ rồi khoá máy 151 giây; bạn rời hẳn rồi ⏸; ⏸ lúc bạn vắng, bạn nối lại |
| AC-102D-8-2 | PD-892 · PD-631 · GC 8-2 · PD-929 | Đội ≥ 2, một khách bấm ⏸; hoặc chơi một mình đang ⏸ thì có bạn vào phòng | Bảng dừng đang mở, hoặc lúc bạn vào | Ván không dừng cho đội, chỉ khoá điều khiển của bé đang mở bảng. Đang ⏸ một mình mà bạn vào: thành đội, ván chạy lại | e2e 2 máy: khách ⏸; ⏸ một mình rồi bạn vào |
| AC-102D-8-3 | PD-631 · GC 8-3 | Đội ≥ 2, chủ phòng ẩn trang | Trong lúc ẩn | Sim dừng cho cả đội, Đèn không mất máu; hiện lại thì chạy tiếp | e2e 2 máy |
| AC-102D-8-4 | PD-881 · GC 8-4 · PD-904 · PD-938 | Chơi một mình (ván chỉ một ghế), tải lại trang hoặc tắt app giữa ván | Mở lại | Về Làng; không lưu dở, không «Chơi tiếp» cho Giữ Đèn; không mất đồ, EXP, vàng; lượt mê cung dở của chế độ khác còn nguyên; không có «↩ Về đội» | e2e |
| AC-102D-8-5 | PD-613 · GC 8-5 | Đội ≥ 2, một bé tải lại trang | Mở lại trong 150 s | Có «↩ Về đội», vào đúng chỗ, đúng đợt và máu Đèn | e2e |
| AC-102D-8-6 | PD-638 · GC 8-6 | Đội ≥ 2, giữa ván | Mở Balo, đổi chiêu, vũ khí, cây | Khoá 🔒, chỉ xem; chơi một mình giữ như ván thường | e2e |

### US-102D-9 · Bé chưa biết đọc, giảm chuyển động, hai cỡ màn

**Là** bé chưa biết đọc, **con muốn** nhìn hình là chơi được.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102D-9-1 | H4 · PD-632 · GC 9-1 | Tắt hoặc bật âm | Chơi trọn một ván chỉ dựa vào icon, hình Đèn, thanh sáng, mũi tên, chấm đợt | Nhận ra chuẩn bị, đang đợt, phía quái tới, boss, thắng, thua mà không cần đọc chữ; chữ chỉ là nhãn ngắn sau icon | soát tay (Dom) + ảnh |
| AC-102D-9-2 | H4 · PD-631 · GC 9-2 · PD-1056 | Bật âm | Các mốc ở mục 5 | Đọc đúng câu bằng giọng sẵn có, theo công tắc âm thanh; không đọc chồng, không lặp mỗi nhịp Câu đọc trong ván theo nút tắt tiếng và âm lượng giọng, không đòi bật «Đọc to» (PD-1056). | vitest + e2e; 3 trạng thái: bật, tắt tiếng, giọng 0 |
| AC-102D-9-3 | PD-419 · GC 9-3 | Bật giảm chuyển động | Đèn bị đánh, đợt mới, mũi tên, boss ra, thắng, thua, thẻ | Không rung, không chớp, không phóng to; đổi hình đặc hoặc mờ dần; không mất thông tin | e2e |
| AC-102D-9-4 | PD-632 · GC 9-4 | 667×375 (chừa dưới 21 px) và 932×430 | Chuẩn bị, đang đợt, thắng, thua, bảng dừng | Không cuộn dọc, không chữ bị cắt, HUD Đèn không đè cần điều khiển, nút chiêu, HUD đội 3; nút ≥ 44 px | e2e + ảnh |
| AC-102D-9-5 | PD-629 · PD-631 · GC 9-5 | Cả chế độ | Soát mọi màn | Không PvP, không chat chữ, không nhập tên, không bảng xếp hạng, không đếm ngược thúc, không streak, không hộp quà may rủi, không mua bán | soát |

## 4. Bảng dữ liệu × giao diện

| Dữ liệu | Nguồn | Giao diện | Đang tải / thiếu | Giá trị biên | Đội ≥ 2 | AC |
|---|---|---|---|---|---|---|
| Chế độ đang chọn | đội trưởng | thẻ 💡 | ảnh chưa tải: icon 💡 to, vẫn chọn được; không mạng: không có thẻ [CHỜ H-63] | máy không chơi được: 🚀 mờ 🔒 | khách chỉ xem | 1-1..1-5 |
| Máu Đèn | sim (chủ phòng) | thanh sáng HUD + hình Đèn | khách chờ ảnh đầu: không vẽ thanh rỗng | đầy / mờ / tối / 0 | mọi máy cùng giá trị | 3-1..3-6, 7-4 |
| Đợt đã qua / tổng | sim | dãy chấm | — | đợt đầu, cuối, boss | như trên | 2-3, 4-5, 4-7 |
| Đợt sắp tới và phía tới | dữ liệu map | icon quái + mũi tên | thiếu hình: hình lùi sẵn có | một phía / hai phía; một mình luôn một phía | như trên | 4-1, 4-3 |
| Giai đoạn (chuẩn bị, đợt, boss, thắng, thua) | sim | vòng sáng + ▶ / quái / boss / kết quả | — | đổi chủ đúng lúc chuyển | như trên | 4-2, 5-1, 5-2, 7-5 |
| Bé trong vòng sáng | vị trí bé | vòng đổi hình, đủ bé thì đợt tới | — | đi ngang không tính; đứng sẵn không tính | mọi máy thấy | 4-2 |
| Trạng thái bé | sim | 💤, chân dung đội | — | cả đội ngã | như ván thường | 5-6..5-8 |
| Thưởng | lệnh thưởng | icon + số; danh hiệu | lưu chưa xong: theo luật bản lưu sẵn có | lần đầu / lần lại | mỗi bé một phần | 6-1..6-5 |
| Kết nối | relay | 📡 / «↩ Về đội» | đang nối lại | quá 150 s | — | 7-1..7-9, 8-5 |

## 5. Lời đọc và chữ ngắn [TẠM] (người viết kịch bản soát; không câu nào quá 20 từ)

| Mã | Lúc | Đọc | Chữ trên màn |
|---|---|---|---|
| D1 (= M5) | chạm thẻ | «Cùng giữ đèn sáng, đừng để quái dập đèn.» | «Giữ Đèn» |
| D2 | chuẩn bị lần đầu | «Đứng cạnh Đèn, hoặc bấm nút tam giác nhé.» | ▶ |
| D3 (= V3) | đợt bắt đầu | «Quái đến rồi!» | 🌊 |
| D4 | boss nhỏ | «Trùm nhỏ tới. Cùng giữ đèn!» | 👑 quái |
| D5 | Đèn xuống mờ, tối | «Đèn yếu rồi, mau về giữ đèn!» | 💡❗ |
| D6 | thắng | «Đèn vẫn sáng. Con giữ giỏi lắm!» | «Thắng!» |
| D7 | thua | «Đèn tắt rồi. Mình thử lại nhé!» | 🔁 «Thử lại» |
| V11 | một mình vắng quá 150 giây, về Làng | (PD-939 không đòi đọc) | «😴 Ván nghỉ rồi» |
| V8, V9, V10 | khách chạm ▶ · chạm 🚀 mờ · chờ lượt | như `US-102-GIU-CONG.md` mục 5 | ⏳ 🔒 ⏳ |

## 6. Hình và tiếng cần làm

| Thứ | Số lượng | Ai | Ghi chú |
|---|---|---|---|
| Ảnh thẻ 💡 và icon 💡 (khác 🔦) | 1 + 1 | Dom | đã có trong danh sách của `US-102-CHON-CHE-DO.md` mục 6 |
| Hình cách chơi 3 bước | 3 | Dom | không chữ (AC-102D-1-3) |
| Đèn Trụ 3 trạng thái: sáng, mờ, tối | 3 | Dom | phong cách anh hùng ngầu |
| Nền map: Đèn giữa, đường hai phía, hai cửa vào, vòng sáng | 1 map | Dom + Dev | đề xuất theo Rừng (ví dụ ở G8); ưu tiên gạch / đồ vật sẵn có |
| Mũi tên phía quái tới; icon boss nhỏ | 1 bộ | Dom | thanh sáng, chấm đợt, ▶ dùng lại của Giữ Cổng |
| Icon danh hiệu | 0 | — | dùng icon sẵn có (như PD-880) |
| Âm: Đèn bị đánh, đợt tới, đèn tắt, thắng | 0 mới | Dev | dùng lại tiếng của Giữ Cổng |
| Giọng đọc D1, D2, D4–D7 | 6 câu | Dev | D3, V8–V10 dùng lại bản thu của Giữ Cổng |

## 7. Đã có trong mã `rc/0.9.9` và phải làm mới

| Phần | Đã có trong `rc/0.9.9` | Đến từ thẻ «Giữ Cổng» (#55b, chưa có mã) | Làm mới cho Giữ Đèn |
|---|---|---|---|
| Đợt quái | `World.updateWaves`, sự kiện `gate_wave` (`sim/world.ts`) | đợt không gắn nhiệm vụ vùng, quãng chuẩn bị, boss nhỏ | quái ra từ hai phía, mũi tên báo phía |
| Vật có máu, quái đánh vật | chưa có | làm ở Giữ Cổng | dùng lại với hình Đèn |
| Thua, thử lại, dậy riêng | chưa có | làm ở Giữ Cổng | dùng lại |
| Ảnh mạng, đổi chủ | `takeOver`, `restoreSpawnerCounts` | máu vật, giai đoạn, đợt | dùng lại |
| Bắt đầu đợt | chưa có | ô vai + ▶ | vòng sáng quanh Đèn |
| Map | màn dựng từ chữ (`parseAsciiLevel`) | — | 1 map Giữ Đèn |
| Danh hiệu | `title:giu_den` của Hai Đèn (đổi tên hiện thành «Người Thắp Đèn», PD-898) | khuôn danh hiệu «Người Giữ Cổng» | mã danh hiệu **mới**, không dùng lại `title:giu_den` |
| Lượt dở | màn ngắn không lưu (`isShortRun`) | Giữ Cổng vào loại không lưu | Giữ Đèn cũng vậy |

Nhiệm vụ đội «Hai Đèn» (`coopQuests.json`) là chế độ khác, không đổi. Điểm nối #55a: thêm một mục chế độ (mã, icon 💡, ảnh, chữ, D1, 3 hình, cờ app, cờ máy riêng, bé 1–3, không chọn vùng, không mức trùm, thứ tự sau 🏰).

## 8. Ma trận AC ↔ gốc

Sinh từ cột «Gốc». Mã viết tắt, bỏ «AC-102D-».

| Gốc | Số AC | AC |
|---|---|---|
| H3 | 2 | 1-1, 1-4 |
| H4 | 4 | 1-2, 1-3, 9-1, 9-2 |
| FUN §2 | 2 | 2-9, 4-3 |
| G8 | 15 | 1-2, 1-3, 2-3, 2-9, 3-1, 3-2, 3-3, 4-1, 4-3, 4-4, 4-6, 4-7, 5-1, 5-2, 6-1 |
| PD-419 | 2 | 3-6, 9-3 |
| PD-476 | 2 | 7-7, 7-8 |
| PD-529 | 2 | 7-1, 7-4 |
| PD-613 | 4 | 7-1, 7-2, 7-3, 8-5 |
| PD-615 | 1 | 6-3 |
| PD-629 | 2 | 6-5, 9-5 |
| PD-631 | 20 | 1-1, 1-5, 2-2, 2-3, 2-4, 2-6, 3-1, 3-5, 3-6, 4-4, 4-5, 4-8, 5-1, 5-2, 5-5, 5-7, 8-2, 8-3, 9-2, 9-5 |
| PD-632 | 5 | 1-1, 1-2, 1-3, 9-1, 9-4 |
| PD-638 | 1 | 8-6 |
| PD-703 | 2 | 7-4, 7-5 |
| PD-733 | 1 | 4-5 |
| PD-869 | 2 | 1-4, 7-8 |
| PD-874 | 3 | 2-4, 3-2, 3-4 |
| PD-875 | 2 | 5-6, 5-8 |
| PD-876 | 2 | 4-1, 4-2 |
| PD-877 | 2 | 2-7, 6-4 |
| PD-878 | 4 | 4-6, 5-3, 5-4, 5-5 |
| PD-879 | 1 | 6-2 |
| PD-880 | 1 | 7-9 |
| PD-881 | 2 | 8-1, 8-4 |
| PD-882 | 1 | 2-5 |
| PD-884 | 1 | 2-8 |
| PD-891 | 1 | 4-2 |
| PD-892 | 6 | 2-1, 2-2, 2-8, 7-6, 8-1, 8-2 |
| PD-895 | 1 | 2-8 |
| PD-902 | 1 | 6-1 |
| PD-904 | 27 | 2-4, 2-5, 2-6, 2-7, 3-2, 3-4, 4-1, 4-2, 4-4, 4-6, 4-9, 5-1, 5-3, 5-4, 5-5, 5-6, 5-7, 5-8, 6-1, 6-2, 6-4, 7-6, 7-7, 7-9, 7-10, 8-1, 8-4 |
| PD-905 | 3 | 4-3, 4-6, 5-6 |
| PD-906 | 2 | 4-1, 4-2 |
| PD-907 | 1 | 2-9 |
| PD-908 | 2 | 6-1, 6-2 |
| PD-909 | 1 | 6-1 |
| PD-910 | 1 | 2-4 |
| PD-912 | 1 | 1-1 |
| PD-924 | 2 | 5-6, 5-7 |
| PD-925 | 1 | 3-2 |
| PD-926 | 1 | 7-10 |
| PD-927 | 1 | 7-6 |
| PD-928 | 2 | 6-1, 7-9 |
| PD-929 | 4 | 4-2, 6-1, 6-2, 8-2 |
| PD-930 | 1 | 4-9 |
| PD-931 | 1 | 7-6 |
| PD-932 | 1 | 4-4 |
| PD-934 | 1 | 6-1 |
| PD-935 | 2 | 5-1, 6-4 |
| PD-936 | 1 | 2-6 |
| PD-937 | 1 | 7-7 |
| PD-938 | 4 | 2-1, 7-6, 8-1, 8-4 |
| PD-939 | 2 | 7-6, 8-1 |
| PD-940 | 1 | 4-2 |

Tổng 9 US, 63 AC; AC không có gốc H / G8 / FUN / PD: 0. AC mới, không dùng lại Giữ Cổng: 2-9, 4-3.

## 9. Câu hỏi đã chốt TẠM (Mia, `PO-DECISIONS.md` v1.115)

| Mã | Câu hỏi bằng lời thường | Quyết định | AC |
|---|---|---|---|
| Q-1 | Luật đã chốt cho Giữ Cổng có áp cho Giữ Đèn không? | PD-904: có, trừ bảng mục 1 | mục 3 |
| Q-2 | Đèn ở giữa map thì quái đi tới từ mấy phía? | PD-905: đội 2–3 hai phía, đợt 1 chỉ một phía; một mình thì mỗi đợt một phía; luôn có mũi tên báo trước | 4-3, 4-6, 5-6 |
| Q-3 | Có ô chọn vai không, đợt bắt đầu lúc nào? | PD-906: không ô vai; đội trưởng chạm ▶, hoặc mọi bé đứng vào vòng sáng quanh Đèn một nhịp | 4-1, 4-2 |
| Q-4 | Một ván dài bao lâu? | PD-907: 3–5 phút cho 3 bé, như Giữ Cổng (thay «5–8 phút» của G8) | 2-9 |
| Q-5 | Thắng cho EXP không, bao nhiêu vàng? | PD-908: không EXP; vàng theo Giữ Cổng | 6-1, 6-2 |
| Q-6 | Có danh hiệu lần đầu không, tên gì? | PD-909: «Người Giữ Đèn», mã mới, icon sẵn có | 6-1 |
| Q-7 | Một mình có đèn phụ tự giữ không? | PD-910: không; ít quái hơn và quái một phía | 2-4 |

Chốt thêm cho Giữ Cổng ở v1.116, áp sang đây theo PD-904 (TẠM): PD-924 (5-6, 5-7), PD-925 (3-2), PD-926 (7-10), PD-927 (7-6), PD-928 (6-1, 7-9), PD-929 (4-2, 6-1, 6-2, 8-2), PD-930 (4-9).

Chốt thêm ở v1.118 (TẠM): PD-944 (7-6, 8-1), PD-945 (6-1).

Chốt thêm ở v1.117, áp sang đây (TẠM): PD-931, 938, 939 (2-1, 7-6, 8-1, 8-4; một mình: 🚀 vào được thật, ⏸ dừng ván, tải lại không «↩»), PD-932 (4-4), PD-934 (6-1), PD-935 (5-1, 6-4), PD-936 (2-6), PD-937 (7-7), PD-940 (4-2). PD-933 không đổi AC (7-3, 7-7 đã đòi). PD-941: `US-102-CHON-CHE-DO.md` AC-102A-5-9.

**Việc cho Kane:** số riêng cho Giữ Đèn: máu Đèn và trần chỗ đánh khi quái đến hai phía; thứ tự phía quái theo cỡ đội (PD-905); quái từng đợt theo 1 / 2 / 3 bé; đo ván 3–5 phút (PD-907); phép kiểm «một lần ngã không làm thua» với hai đường; vàng mỗi phút với ván 3–5 phút (PD-908). Khởi điểm: BALANCE phần 2.
**Việc cho Designer:** mục 6; bố cục map hai phía ở 667×375; vòng sáng phân biệt được khi không nhìn màu.
**Chờ Ben:** cờ app và cờ máy riêng, dữ liệu hai cửa vào, ước lại Dev 3 nếu hai đường và vòng sáng tốn thêm.

Chốt thêm ở v1.134 (TẠM, K-260101-234, trả lời Q-L1..Q-L11 của `TECH-102-GIU-DEN.md`): PD-1050 (3-2, 4-4), 1051 (4-1, 4-5), 1052 (2-9), 1053 (4-9), 1054 (7-2, 7-6), 1055 (8-1), 1056 (9-2), 1057 (4-2), 1058 (6-1, 7-9), 1059 (7-7), 1060 (5-6, 5-7, 6-1, 6-2).

## 10. Điều chưa kiểm
Chưa chạy game. Mã «Giữ Cổng» ở `origin/wk/102-int`; phần «dùng lại» cho Đèn mới đọc mã (TECH-102-GIU-DEN), chưa chạy. Chưa hỏi Ben, Kane, Dom. Lời đọc và tên danh hiệu là nháp. Chưa có ảnh mẫu màn.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.09 | 2027-01-02 | K-260101-379: +AC-102D-5-11, 5-12 đội trưởng mất sóng ở bảng thắng (PD-1192) | (PO) Mia |
| v1.08 | 2027-01-02 | K-260101-371: AC-102D-7-2 thêm ngoại lệ phòng 2 bé (PD-1189) | (PO) Mia |
| v1.07 | 2027-01-02 | K-260101-254: PD-1061..1065: +AC-102D-2-10..2-13, +5-9, 5-10, 7-11; 7-4 thêm PD-1049; 7-7 (PD-1063). 70 AC | (PO) Mia |
| v1.06 | 2027-01-02 | K-260101-234: PD-1050..1060 (quái phá Đèn, nhịp nhóm, ngưỡng, kẹt, phòng, ⏸, giọng, vòng sáng, thưởng khi đứt lúc thắng, 🔁, trỏ số). Số AC không đổi (63) | (PO) Mia |
| v1.05 | 2027-01-01 | K-260101-95: PD-944 (AC-102D-7-6, 8-1: một bé chơi, bạn đang chờ), PD-945 (AC-102D-6-1: thứ tự danh hiệu, «Người Thắp Đèn»). Số AC không đổi (63) | (BA) Celine |
| v1.04 | 2027-01-01 | AC-102D-4-4: 7 ô thay 6 ô, theo BALANCE v1.02 (K-260101-67). 63 AC | Jarvis |
| v1.03 | 2027-01-01 | K-260101-85: PD-931..940: 2-1, 2-6, 4-2, 4-4, 5-1, 6-1, 6-4, 7-6, 7-7, 8-1, 8-4; mục 5 (V11), 8, 9. 63 AC | (BA) Celine |
| v1.02 | 2027-01-01 | K-260101-76: PD-924..930 áp sang theo PD-904: 3-2, 4-2, 5-6, 5-7, 6-1, 6-2, 7-6, 7-9, 8-2; +AC-102D-4-9, +AC-102D-7-10; Jarvis nhận hai mặc định của K-260101-73 (một mình đổi phía giữa hai đợt; khách nghe câu chế độ rồi câu vùng), không còn gì chờ. 63 AC | (BA) Celine |
| v1.01 | 2027-01-01 | K-260101-73: PD-904..912: bỏ [TẠM Q-1..Q-7]; ván 3–5 phút (2-9, mục 1, 2); một mình mỗi đợt quái một phía (4-3, 4-6, 5-6); 5 thẻ một trang (1-1); ô 💚 thành ➕; ma trận sinh lại, mục 9 đóng câu hỏi. 61 AC, không thêm bớt | (BA) Celine |
| v1.00 | 2027-01-01 | K-260101-62: tạo mới (9 US, 61 AC) | (BA) Celine |
