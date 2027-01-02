# TC · 1.0.3 «Làng mới»: sàn 5 vùng, biểu tượng giữa, 5 lối sáng · AC-103L
Phiên bản: v1.00 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-332 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `f5499107`: `US-103-LANG-5-VUNG.md` v1.00, `US-103-GON-MAT.md` mục 5, PD-1140..1144. Mã `origin/wip/103-next` @ `f851ccfd` (bản TRƯỚC khi dựng, dùng làm mốc so): `sim/village.ts`, `game/view/villageArt.ts`, `villageView.ts`, `MazeScene.ts` (`gateUse`), `ui/journeys.tsx`, `ui/screens.tsx`, `App.ts`, `mapSkins.json`, `regions.json`, `voiceNudge.json`.

**93 ca** · AC 26 / 26 · CHẶN 72 (313 phút) · SAU 21 (84 phút) · tổng ước tính **397 phút** (chưa đo) · ưu tiên: High 65, Medium 28.
Tầng chạy: Đơn vị 12 (14 phút), Một máy 50 (224 phút), Nhiều máy 7 (44 phút), Mắt người 20 (89 phút), Máy thật 4 (26 phút).

## 0. Quy ước

- **Cách:** `VS` lệnh đo / bài có sẵn · `VM` vitest · `ES` trình duyệt theo kịch bản · `MN` mắt người soát ảnh / khung hình · `MT` máy thật.
- **Tầng chạy:** Đơn vị · Một máy (trình duyệt) · Nhiều máy (relay `ws://localhost`, ID thử) · Mắt người · Máy thật.
- **1.0.3:** `CHẶN` = chưa Đạt thì không gắn nhãn · `SAU` = chạy sau được, lỗi thì mở thẻ.
- **Bé thử:** `B0` mới, chỉ mở Rừng, cờ rỗng · `B3` mở Rừng + Mỏ · `B5` mở đủ 5 vùng.
- **Ba kiểu của Làng** (chủ dự án chơi Neon, sàn gần đen): `K-Gốc` không cờ · `K-Neon` cờ `mapskin:village:neon` · `K-Cây` cờ `mapskin:village:treebase` + `boss:moss_bear` (nên bé mới tinh không có Nhà Cây).
- **Khổ:** 667×375, 932×430; iPad 1024×768, 1180×820; PC 1280×720, 1920×1080.
- Ca phụ thuộc câu Q-n (mục 5): đo và ghi số; tiêu chí chưa chốt thì ghi TBD + Q-n, không ghi Đạt.
- Ca hình chạy được khi mẫu của Heather (`art/103-village-floor`) đã được chủ dự án duyệt và đã vào mã; trước đó TBD.

## 1. US-103L-1 · Sàn theo vùng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|

## 2. US-103L-2 · Biểu tượng giữa

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|

## 3. US-103L-3 · Năm lối sáng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|

## 4. US-103L-4 · Màn nhỏ, giảm chuyển động, câu nhắc

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|

## 5. AC mơ hồ hoặc chưa đo được (cho Mia sửa)

| # | AC | Vướng | Đề xuất (chỉ đề xuất) |
|---|---|---|---|
| Q-1 | 1-1, 1-2, 1-3 | «Sàn của bản đồ vùng đó» là bộ Gốc, bộ bé đang chọn cho vùng đó (`mapskin:<vùng>:*`, chọn độc lập với kiểu Làng), hay theo kiểu Làng? Neon có đủ 5 bộ, Nhà Cây chỉ có bộ Làng | Theo bộ bé đang chọn cho vùng đó; ghi vào AC |
| Q-2 | 1-1, 1-2 | Không nói mảng sàn rộng mấy ô, khu gồm ô nào; «5 loại khác nhau» không có ngưỡng, dễ không phân biệt được trên Neon | Bảng ô cho 5 mảng (theo mẫu đã duyệt); đạt = người soát gọi đúng 5/5 |
| Q-3 | 1-4 | «Viền lối» là vòng màu hay viền tối `#14122B` (trên sàn Neon gần 1:1); lấy trung vị hay điểm thấp nhất; lối khoá «mờ» (PD-1142) có phải đạt 3:1; nhãn NPC vs biển | Viền = vòng màu; lấy trung vị, điểm thấp nhất ≥ 2,5:1; lối khoá miễn, 🔒 ≥ 3:1 |
| Q-4 | 2-1 | «Rõ là bấm được» không đo được | Cạnh ≥ 44 px + viền sáng khác thân tháp, Designer ký ảnh |
| Q-5 | 2-2, 2-5 | Đang giữ cần, ngón thứ hai chạm biểu tượng: mở hay không? | Mở, và nhả cần |
| Q-6 | 3-2 | «Sáng và rộng nhất», «dịu hơn», «mờ» không có số | Rộng hiện tại ≥ 1,2 lần lối khác; độ đục đã mở và khoá ghi số theo mẫu |
| Q-7 | 2-3 | «Đứng sát»: ô chéo góc có tính? Cùng lúc gần NPC và tháp thì ai được? | Không tính chéo; NPC được trước |
| Q-8 | 2-8 | AC ghi «luật tổ (khoá lối một mình khi ≥ 2 bé) y như qua cổng hôm nay», nhưng đọc mã `f851ccfd` thì màn Hành trình KHÔNG khoá trong tổ (chỉ trạm vùng và Thử Luyện khoá, PD-620): bấm ▶ thì `play` gọi `endParty`, bé rời tổ. Hai vế mâu thuẫn. Chưa chạy để xác nhận | Nói rõ: giữ nguyên như cổng (không khoá), hoặc là yêu cầu mới (cần AC và thẻ) |
| Q-9 | 4-3 | «Công tắc game hoặc máy»: bé tự tắt công tắc mà máy vẫn bật giảm chuyển động thì theo ai (mã hiện theo công tắc) | Theo công tắc bé đã chọn |

Hai câu chủ dự án còn treo: H-a (hình biểu tượng), H-b (chạm từ xa); ca viết theo mặc định của US.

## 6. Ma trận AC ↔ TC (26 / 26, AC chưa phủ: 0)

| AC | Số ca | TC |
|---|---|---|
| AC-103L-1-1 | 4 | TC-103L-1-1-1, TC-103L-1-1-2, TC-103L-1-1-3, TC-103L-1-1-4 |
| AC-103L-1-2 | 4 | TC-103L-1-2-1, TC-103L-1-2-2, TC-103L-1-2-3, TC-103L-1-2-4 |
| AC-103L-1-3 | 2 | TC-103L-1-3-1, TC-103L-1-3-2 |
| AC-103L-1-4 | 9 | TC-103L-1-4-1, TC-103L-1-4-2, TC-103L-1-4-3, TC-103L-1-4-4, TC-103L-1-4-5, TC-103L-1-4-6, TC-103L-1-4-7, TC-103L-1-4-8, TC-103L-1-4-9 |
| AC-103L-2-1 | 4 | TC-103L-2-1-1, TC-103L-2-1-2, TC-103L-2-1-3, TC-103L-2-1-4 |
| AC-103L-2-2 | 7 | TC-103L-2-2-1, TC-103L-2-2-2, TC-103L-2-2-3, TC-103L-2-2-4, TC-103L-2-2-5, TC-103L-2-2-6, TC-103L-2-2-7 |
| AC-103L-2-3 | 4 | TC-103L-2-3-1, TC-103L-2-3-2, TC-103L-2-3-3, TC-103L-2-3-4 |
| AC-103L-2-4 | 2 | TC-103L-2-4-1, TC-103L-2-4-2 |
| AC-103L-2-5 | 4 | TC-103L-2-5-1, TC-103L-2-5-2, TC-103L-2-5-3, TC-103L-2-5-4 |
| AC-103L-2-6 | 2 | TC-103L-2-6-1, TC-103L-2-6-2 |
| AC-103L-2-7 | 2 | TC-103L-2-7-1, TC-103L-2-7-2 |
| AC-103L-2-8 | 5 | TC-103L-2-8-1, TC-103L-2-8-2, TC-103L-2-8-3, TC-103L-2-8-4, TC-103L-2-8-5 |
| AC-103L-2-9 | 2 | TC-103L-2-9-1, TC-103L-2-9-2 |
| AC-103L-3-1 | 4 | TC-103L-3-1-1, TC-103L-3-1-2, TC-103L-3-1-3, TC-103L-3-1-4 |
| AC-103L-3-2 | 4 | TC-103L-3-2-1, TC-103L-3-2-2, TC-103L-3-2-3, TC-103L-3-2-4 |
| AC-103L-3-3 | 3 | TC-103L-3-3-1, TC-103L-3-3-2, TC-103L-3-3-3 |
| AC-103L-3-4 | 2 | TC-103L-3-4-1, TC-103L-3-4-2 |
| AC-103L-3-5 | 2 | TC-103L-3-5-1, TC-103L-3-5-2 |
| AC-103L-3-6 | 2 | TC-103L-3-6-1, TC-103L-3-6-2 |
| AC-103L-3-7 | 2 | TC-103L-3-7-1, TC-103L-3-7-2 |
| AC-103L-4-1 | 4 | TC-103L-4-1-1, TC-103L-4-1-2, TC-103L-4-1-3, TC-103L-4-1-4 |
| AC-103L-4-2 | 4 | TC-103L-4-2-1, TC-103L-4-2-2, TC-103L-4-2-3, TC-103L-4-2-4 |
| AC-103L-4-3 | 6 | TC-103L-4-3-1, TC-103L-4-3-2, TC-103L-4-3-3, TC-103L-4-3-4, TC-103L-4-3-5, TC-103L-4-3-6 |
| AC-103L-4-4 | 4 | TC-103L-4-4-1, TC-103L-4-4-2, TC-103L-4-4-3, TC-103L-4-4-4 |
| AC-103L-4-5 | 3 | TC-103L-4-5-1, TC-103L-4-5-2, TC-103L-4-5-3 |
| AC-103L-4-6 | 2 | TC-103L-4-6-1, TC-103L-4-6-2 |

**Ca cũ của #60** (`TC-103-GON-MAT.md` mục 10, đã đánh dấu tại chỗ ở v1.01): 60-1-1 THAY bởi 3-1..3-6; 60-2-1 SỬA (khu vùng theo 1-1, 1-2; khu dịch vụ giữ); 60-3-1 GIỮ; 60-4-1 THAY bởi 4-3; 60-5-1 GIỮ (nhắc lại ở 4-4); 60-6-1 THAY bởi 3-7.

## Lệnh đếm (chạy ở gốc repo)

```
grep -c '^| TC-103L' Docs/qa/TC-103-LANG-5-VUNG.md
grep '^| TC-103L' Docs/qa/TC-103-LANG-5-VUNG.md | awk -F'|' '{print $2}' | sort | uniq -d   # phải rỗng
```

## Lịch sử

- v1.00 · 2027-01-02 · (QC) June · bản đầu, thẻ K-260101-332: 93 ca, 26 AC. Chưa chạy.
