# Câu chữ Cẩm nang đi map: đề xuất thay thế (MAP-GUIDE-TEXT)
Phiên bản: v1.01 · 2026-12-27 · (PO) Mia · thẻ K-251227-191 (Mason) · trạng thái: đã áp vào src (Mason, K-251227-191)

Nguồn: `/Users/harry/.claude/jobs/51cfd598/tmp/guide08/src/domain/mapGuide.ts` (bảng `MOVES`, `SUPPORT`, `ROLE_TIP`, `bossTip`, đọc 27/12), `src/content/data/enemies.json` (22 quái), `src/content/data/regions.json` + `src/sim/boss/*.ts` (5 boss). Không sửa src.

Luật câu: ≤ 10 từ; động từ cụ thể (né, chạy ra, vòng ra sau, đánh trước); không mũi tên, không từ khó ("tỏa", "hình quạt", "trụ"); đúng hành vi trong dữ liệu. Tên chiêu chỉ đổi khi tên cũ sai (đang là tên quái, không phải tên chiêu).

## 1. Quái thường / tinh anh (22 quái, 17 bảng hành vi)
Tên chiêu giữ nguyên trừ dòng `quartz`. Cột "Quái" liệt kê mọi quái dùng chung câu đó.
| Hành vi (id) | Quái | Câu cũ | Câu mới | Số từ |
|---|---|---|---|---|
| dasher | moss_wolf (Sói Thép Rêu) | Né sang bên lúc nó khựng, rồi đánh. | Nó khựng lại là sắp lao. Né sang bên! | 9 |
| shooter | leaf_beetle (Bọ Pháo Lá) | Bắn xa → áp sát, né đạn bằng cách đi chéo. | Đi chéo né đạn, rồi chạy lại đánh. | 8 |
| rammer | leaf_pangolin (Tê Tê Giáp Lá), golem_khien (Golem Khiên Lăng Kính), long_khien (Rùa Long) | Đánh từ bên hông hoặc sau lưng, đừng đánh mặt giáp. | Vòng ra sau lưng nó rồi đánh. | 7 |
| slam | golem_dam (Golem Đấm Thạch) | Thấy vòng cam thì chạy ra ngoài, rồi áp sát. | Thấy vòng cam thì chạy ra, rồi đánh. | 8 |
| fan | tinh_the (Tinh Thể Phóng Mảnh) | Đứng gần để mảnh không tỏa ra, hoặc lách giữa hai mảnh. | Đứng sát nó, hoặc lách giữa hai mảnh. | 8 |
| quartz | golem_thach_anh (Golem Thạch Anh Tím, tinh anh) | Đánh nhanh trước khi nó biến hình, giữ bình máu. · tên chiêu cũ "Thạch anh tím" (là tên quái) | Đánh nhanh, nó đổi dạng khi còn nửa máu. · tên chiêu mới "Đòn thạch anh" | 9 |
| shield_ram | nam_dam (Nấm Chiến Giáp) | Vòng ra sau lưng khi nó mở khiên. | Nó mở khiên là vòng ra sau lưng. | 8 |
| lob | nam_bao_tu (Nấm Phun Bào Tử) | Đừng đứng trong mây; áp sát để nó ném hụt. | Tránh mây bào tử, chạy lại gần đánh. | 8 |
| burrow | nam_lao (Nấm Lao Sương) | Rời khỏi vòng cam trước khi nó trồi lên. | Chạy khỏi vòng cam trước khi nó trồi lên. | 9 |
| saw | linh_cot (Lính Máy Dây Cót) | Lùi ra khỏi tầm quét rồi đánh lúc nó nghỉ. | Lùi khỏi lưỡi cưa, đánh lúc nó nghỉ. | 8 |
| hammer | linh_chot_bua (Lính Chốt Búa) | Né khi búa giơ lên, đánh khi nó hạ búa xong. | Né khi búa giơ lên, đánh lúc búa hạ. | 9 |
| rivet | phao_banh_rang (Pháo Bánh Răng) | Bắn xa → áp sát, đi chéo để né loạt đinh. | Đi chéo né đinh, rồi chạy lại đánh. | 8 |
| gear_shield | linh_khien (Lính Khiên Thành Lũy) | Đánh từ bên hông hoặc sau lưng. | Vòng ra sau lưng hoặc bên hông mà đánh. | 9 |
| dive | long_giap (Long Giáp Nhật Thực) | Rời khỏi vòng cam chỗ nó sẽ đáp. | Chạy khỏi vòng cam chỗ nó sẽ đáp. | 8 |
| moon_orb | long_phun (Long Phun Nguyệt) | Bắn xa → áp sát, né cầu sáng. | Né cầu sáng, rồi chạy lại đánh. | 7 |
| claw_pounce | long_vuot (Long Vuốt Thép) | Né sang bên lúc nó chồm, rồi đánh. | Nó chồm lên là né sang bên. | 7 |
| support · ward | tru_cong_huong (Trụ Cộng Hưởng) | Hạ trụ trước để khiên vỡ. | Đập trụ trước, quái khác hết khiên. | 7 |
| support · heal | nam_den (Nấm Đèn Hồi Năng), xa_long (Xà Long Nhật Quang) | Hạ nó trước, nó không đánh được bé. | Đánh nó trước kẻo quái khác hồi máu. | 8 |
| support · repair | tho_van_oc (Thợ Vặn Ốc) | Hạ nó trước để quái kia hết được sửa. | Đánh nó trước để quái khác hết được sửa. | 9 |

Câu theo vai (`ROLE_TIP`, dùng khi hành vi chưa có trong bảng; hiện cả 22 quái đã có hành vi nên chưa hiện):
| Vai | Câu cũ | Câu mới |
|---|---|---|
| ranged | Bắn xa → áp sát, né đạn. | Né đạn, rồi chạy lại gần đánh. |
| shield | Có giáp trước: đánh từ bên hông hoặc sau lưng. | Có khiên trước: vòng ra sau lưng đánh. |
| melee / support / elite | giữ nguyên | giữ nguyên (đã ≤ 10 từ, rõ) |
Lý do chung: mũi tên "→" và từ "áp sát", "tỏa", "trụ" trẻ chưa biết đọc/chưa hiểu; câu mới dùng lệnh ngắn một việc.

## 2. Boss (mỗi con 1 câu riêng, thay `bossTip` chung "N pha…")
Câu chung cũ: "N pha: máu giảm thì đòn đổi. Né vòng cam[, đánh mạnh khi lõi lộ]." (dùng chung 5 boss, không nói gì riêng). Tên chiêu chung cũ "Đòn vùng cam" cũng giữ cho đòn chung; mỗi boss thêm 1 câu riêng theo gợi ý đã có trong code (`hint`).
| Boss (id) | Câu cũ | Câu mới (≤ 10 từ) | Căn cứ hành vi |
|---|---|---|---|
| Gấu Rêu (moss_bear, 2 pha) | 2 pha: máu giảm thì đòn đổi. Né vòng cam… | Né vòng cam. Nửa máu, có thể có quân phụ. (Mason đối chiếu code: quân phụ chỉ xuất hiện khi độ khó Rất khó hoặc chơi chung) | phases 0,5; pha 2 gọi quái phụ (`spawnAdds`) |
| Cua Xe Khoan (crystal_crab, 2 pha) | 2 pha: … | Giẫm công tắc cho xe mỏ húc cua. | gợi ý: "giẫm công tắc cùng hàng để xe mỏ lao tới" |
| Nấm Lò Phản Ứng (giant_mushroom, 3 pha) | 3 pha: … | Sóng bùn tới: chạy vào khe trắng! | gợi ý: "Sóng Bùn — chạy vào khe trắng" |
| Hiệp Sĩ Máy (mech_knight, 3 pha) | 3 pha: … | Hiệp sĩ quỳ xuống là đánh ngay! | gợi ý: "quỳ nạp lõi — đánh ngay"; khiên chặn mặt trước; Lốc Bánh Răng có khe trắng |
| Rồng Vành Nhật Thực (eclipse_dragon, 3 pha) | 3 pha: … | Đánh gương cho xoay, rồng rơi thì đánh lõi. | gợi ý: "đánh gương để xoay về phía rồng", "Rồng rơi xuống — đánh lõi" |
Câu phụ cho khung "chiêu" (tùy Mason, không bắt buộc): Cua Xe Khoan "Cột vỡ: đứng công tắc 2 giây dựng lại"; Hiệp Sĩ Máy "Khiên chắn mặt: vòng ra sau"; Nấm Lò Phản Ứng "Lốc: chạy vào khe trắng". Không thêm hành vi mới; chỉ lấy từ gợi ý có sẵn.

Việc cần soát bởi người chạm `sim/boss` (Ben/Mason): xác nhận pha 2 Gấu Rêu gọi quái phụ (`spawnAdds` ở `base.ts` dòng 280, áp cho mọi boss pattern); đếm số pha từ `phases` (Gấu/Cua = 2, Nấm/Hiệp Sĩ/Rồng = 3). Nếu lệch thì sửa số trong câu, không đổi luật.

## Lịch sử
- v1.01 · 2026-12-27 · áp vào src/domain/mapGuide.ts; sửa câu Gấu Rêu theo `spawnAdds` (chỉ Rất khó / chơi chung) · (Dev FE) Mason
- v1.00 · 2026-12-27 · tạo mới: 22 quái + 5 boss, bảng id · câu cũ · câu mới · (PO) Mia · K-251227-191

## Tư duy phía sau
Nguồn là bảng hành vi trong `mapGuide.ts` và gợi ý có sẵn trong code boss. Chọn câu lệnh ngắn một việc vì người đọc là trẻ 5–10 tuổi (nhiều bé chưa đọc: nên Mason đọc thành tiếng hoặc icon hóa). Giả định: số pha lấy từ `phases` trong `regionBosses.ts` và `mossBear.ts`. Độ tin cậy: cao với quái, trung bình với Gấu Rêu (chưa đọc kỹ chiêu pha 2).
