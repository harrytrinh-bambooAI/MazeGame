# ROOT-K538 · Vì sao Pháp sư vẫn nhận ~100 đòn mỗi màn Đầm sau PA-D, và phương án
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-538 · sprint 0.9.6
Nguồn: code `origin/feat/cap-solo-095` `6b9fa162` (đã có PA-D / PD-635: bậc Đầm 0,07/7, bỏ 💨 `nam_lao`, trần 45); `Docs/balance/ROOT-K536.md` v1.00; probe sim từ `Docs/balance/k536/zz_b536.probe.test.ts.txt`, thêm chế độ `kidrange` và vài cờ đo (tạm, không commit). Chỉ phân tích, không sửa code / data, không tạo lại golden.

## Kết luận
- **Nghi ngờ "bot chỉ đánh ≤ 3 ô nên phí tầm xa" là sai.** Cho bot đánh hết tầm vũ khí (gậy 6 ô, cung 7 ô) thì Pháp sư vẫn nhận 96–115 đòn (≤ 3 ô: 94–103), Xạ thủ 65–69 (≤ 3 ô: 51–86). Tầm không phải gốc của khoảng cách giữa hai nghề.
- **Gốc thật: Pháp sư hạ quái chậm hơn.** Cùng 43 quái, Pháp sư cần 376–427 phát bắn (≈ 9–10 phát / quái), Xạ thủ 298–367 (≈ 7–8). Thời gian đánh dài hơn ~40 % (236–253 s so với 167–200 s), nên nhận nhiều đòn hơn. Lý do đọc được trong code: Xạ thủ có chí mạng ×2,41 (Pháp sư ×1,5) và tên xuyên mọi quái trên đường (`kitPierce`). Phần nào nặng hơn thì chưa tách riêng.
- **Thêm máu cho Pháp sư không có tác dụng.** Khi bật `creepLive`, đòn quái thường tính theo % máu bé (`minHitPct` × máu tối đa, `enemy.ts:140`). Pháp sư mang máu và giáp của Xạ thủ (1141) cho ra đúng từng số như bản gốc ở hạt p2 (94 đòn, 5 hạ).
- **Không cần sửa gì cho 0.9.6.** Sau PA-D, Pháp sư Đầm s3 là **5 hạ trong cả 3 hạt trận**, đạt ngưỡng ≤ 6 của PD-635. Khoảng cách 100 so với ~55 đòn là khác biệt giữa hai nghề, không phải lỗi kẹt.

## 1. Câu 1: chính sách kid trong probe có giống trẻ thật không?
- Game thật trên điện thoại: **giữ nút đánh là bắn liên tục** (`holdToAttack` mặc định bật, `settings.ts:68`, `InputMap.ts:87`). Đạn tầm xa **tự ngắm** quái gần nhất trong tầm, lệch tối đa ±50° so với hướng nhìn, không bị tường che (`aimRanged`, `world.ts:1035`). Trẻ giữ nút và đi về phía quái thì sẽ bắn ngay khi quái vào tầm 6 ô, không phải đợi tới 3 ô.
- Vậy "≤ 3 ô" là **giới hạn của bot đo** (đặt từ K-495/K-505 để giống Chromium của Helen), không phải cách trẻ chơi.
- Nhưng đo cho thấy giới hạn này **không làm lệch kết quả** ở Đầm: chế độ `kidrange` (đánh hết tầm, vẫn cần nhìn thấy quái) cho số hạ và số đòn ngang `kidlos`. Lý do: mê cung hẹp, quái đứng sau góc tường nên hiếm khi nhìn thấy quái ở xa hơn 3 ô; bot vẫn tiến về phía quái lúc bắn.
- ⇒ **Không sửa bot, cũng không sửa game** vì lý do tầm. Giữ `kidlos` làm chuẩn đo để còn so được với K-505 / K-531 / K-536 và Chromium.

## 2. Câu 2: trong game thật, Pháp sư có gì bù lại?
| Cơ chế | Pháp sư có không | Ghi chú |
|---|---|---|
| Tầm xa | Có: gậy 6 ô (cung 7 ô) | Đạn gậy bay 400 (cung 560), bán kính 9 (cung 7) |
| Tự ngắm | Có, mọi vũ khí tầm xa | ±50°, trong tầm, không bị tường che |
| Khiên | **Không** | Khiên chặn đòn chỉ cho Hộ vệ. Khiên từ đồ (`periodic_shield`) có cho mọi nghề nhưng bộ đồ tham chiếu không có |
| Hồi máu | **Không** | `hpRegenPct` Pháp sư 0 (Hộ vệ 0,01); khi bật `creepLive` mọi nghề chỉ hồi 0,25 %/s sau 5 s không đánh; 3 bình máu như mọi nghề |
| Chiêu | Có, toàn chiêu đánh / khống chế | Cấp 21: bắn mạnh, bắn nảy, vùng làm chậm; giảm hồi chiêu 15 %, hồi mana 3/s (cao nhất). Không có chiêu hồi máu hay khiên |
| Máu / giáp | Thấp nhất (951 / 86) | Không ảnh hưởng khi bật `creepLive`, vì đòn quái tính theo % máu |
| Chí mạng | ×1,5 | Xạ thủ ×2,41 |
| Xuyên | Không | Xạ thủ xuyên mọi quái trên đường |

## 3. Số đo (sim, Đầm s3, bé cấp 21, bản PA-D, dừng ở 8 hạ / 900 s / hết quái / tới cổng)
24 lượt chạy tuần tự trên máy chung, tải 32–38, không tạo tải giả. Mọi lượt đều tới cổng.

| Cấu hình | Nghề | Hạ (p1 / p2 / p3) | Đòn nhận | Phát bắn | Thời gian đánh (s) |
|---|---|---|---|---|---|
| `kidlos` (chuẩn) | Pháp sư | 5 / 5 / 5 | 103 / 94 / 103 | 427 / 376 / 383 | 253 / 236 / 239 |
| `kidlos` (chuẩn) | Xạ thủ | 1 / 2 / 4 | 51 / 57 / 86 | 343 / 298 / 367 | 179 / 167 / 200 |
| `kidrange` (đánh hết tầm) | Pháp sư | 5 / 5 / 6 | 100 / 96 / 115 | 499 / 492 / 544 | 263 / 257 / 269 |
| `kidrange` (đánh hết tầm) | Xạ thủ | 2 / 2 / 3 | 65 / 69 / 67 | 361 / 388 / 411 | 160 / 175 / 199 |
| Không dùng chiêu | Pháp sư | 4 / 5 | 88 / 109 | 504 / 477 | 271 / 259 |
| Máu + giáp của Xạ thủ (1141 / 89) | Pháp sư | 5 / 5 | 100 / 94 | 480 / 376 | 279 / 236 |
| Đạn gậy bay 560 (= cung) | Pháp sư | 4 / 5 / 5 | 93 / 95 / 105 | 412 / 415 / 434 | 242 / 246 / 260 |
| Chạy nhanh ×1,1 (= Xạ thủ) | Pháp sư | 4 / 4 / 6 | 99 / 86 / 108 | 423 / 371 / 489 | 260 / 223 / 287 |
| Tắt xuyên | Xạ thủ | 1 / 4 | 57 / 87 | 355 / 405 | 186 / 216 |

Đọc bảng: không biến đơn lẻ nào (tầm, chiêu, máu, tốc đạn, tốc chạy) kéo Pháp sư về mức ~55 đòn. Tắt xuyên làm Xạ thủ nặng hơn một chút (biên nhiễu ±1–2 hạ). Phần còn lại của khoảng cách nằm ở sát thương mỗi phát (chí mạng ×2,41 so với ×1,5).

## 4. Phương án
| | **PA-1 Giữ nguyên, theo dõi (đề xuất)** | PA-2 Tăng chí mạng Pháp sư | PA-3 Giảm đòn quái riêng lên Pháp sư |
|---|---|---|---|
| Cách | Không đổi game. Ghi nhận khoảng cách là bản sắc nghề (Xạ thủ chí mạng + xuyên). Helen đo Chromium sau PA-D như kế hoạch PD-635 | Nâng hệ số chí mạng của Pháp sư khi bật bộ chiêu nghề (Dev tra nguồn ×1,5 / ×2,41 trước, có thể nằm ở đồ hoặc ở bảng nghề) | Hệ số sát thương quái theo nghề (trường mới, có code), đã thử ×8/9 ở K-536 (PA-C) |
| Hiệu quả đo được | Pháp sư Đầm s3 5 hạ, đạt ≤ 6 | Chưa đo; cần probe trước khi chốt | K-536: ×8/9 không đủ (vẫn 8 hạ trước PA-D) |
| Chi phí | 0 Dev · Helen 0 thêm (nằm trong lượt đo PD-635) | Dev 0,25 (data + test) · probe 0,25 · Helen đo lại 0,5 | Dev 0,5 (schema + world + test) · Helen 0,5 |
| Golden Rừng / Làng / lõi | 0 bit | 0 bit nếu chỉ đổi phía bộ chiêu nghề (golden không bật cờ này); nếu hệ số nằm ở đồ tham chiếu thì có thể đổi kịch bản Pháp sư Rừng / Làng ⇒ **không được làm** theo cách đó | 0 bit nếu đặt sau cờ `creepLive` |
| Golden M4 (PD-418) | 0 bit | 0 bit (cùng lý do) | 0 bit |
| Rủi ro | Pháp sư vẫn khó hơn Xạ thủ ở mọi vùng chơi một mình | Đổi nhịp Pháp sư ở mọi vùng, cả boss | Thêm code theo nghề, lệch tinh thần "đòn quái theo % máu như nhau" |

Loại sau khi đo: sửa bot đánh hết tầm (không đổi kết quả); đạn gậy bay 560 (không đổi kết quả, và golden Pháp sư Rừng / Làng dùng gậy ⇒ cấm); tốc chạy Pháp sư 220 (không đổi kết quả); thêm máu (vô hiệu khi bật `creepLive`).

**Đề xuất: PA-1.** Lý do: ngưỡng kẹt đã đạt sau PA-D; không biến nào đo được mà rẻ và an toàn để kéo Pháp sư về mức Xạ thủ; PA-2 chỉ nên mở thành thẻ riêng nếu PO muốn cân bằng giữa các nghề (không phải lỗi kẹt), và phải probe trước.

## 5. Việc kế (chờ PO, không làm trong thẻ này)
1. Mia (PO) chọn PA-1 hoặc mở thẻ PA-2 (cân bằng giữa các nghề, sau 0.9.6); ghi dòng PD.
2. Nếu chọn PA-2: Dev tra nguồn hệ số chí mạng (bảng nghề hay đồ), Ben probe 3 hạt Đầm s3 + 1 hạt mỗi vùng trước khi sửa data.
3. Helen: trong lượt đo Chromium của PD-635, ghi thêm số đòn nhận của Pháp sư và Xạ thủ để đối chiếu với bảng mục 3.

## Độ tin cậy và giới hạn
- "Tầm không phải gốc": cao (6 lượt mỗi nghề, cả hai nghề cùng hướng).
- "Máu không có tác dụng khi bật `creepLive`": cao (đọc code `enemy.ts:140` và đo trùng từng số).
- "Gốc là sát thương mỗi phát (chí mạng + xuyên)": vừa. Đã loại các biến khác, nhưng chưa đo riêng Pháp sư với chí mạng ×2,41.
- Chỉ đo Đầm s3, đồ tham chiếu `refStats` của probe, 2–3 hạt mỗi ô; biên nhiễu một ca ≈ ±1–2 hạ.

## Lịch sử
- v1.00 · 2026-12-30 · (Tech Lead) Ben · bản đầu: 24 lượt sim; bác bỏ giả thuyết tầm (`kidrange` không đổi kết quả); gốc là Pháp sư hạ quái chậm (9–10 phát / quái so với 7–8); máu vô hiệu khi bật `creepLive`; 3 phương án, đề xuất PA-1 giữ nguyên.
