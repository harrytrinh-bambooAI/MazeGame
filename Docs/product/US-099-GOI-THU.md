Phiên bản: v1.13 · 2027-01-01

# 0.9.9 · Người Gọi Thú (hệ Sinh Vật + Thực vật) · User Story + AC Dev-Ready

Thẻ K-251231-789 (S99-01), K-251231-822 (S99-13: PD-777, 782, 783) · (BA) Celine (BA-1) · nghề thứ sáu, sau cờ `?cls4`. Trạng thái: **Mia (PO) duyệt v1.03 ngày 31/12 (PD-784)**; chờ Ben (Tech Lead) duyệt.

Nguồn (đọc 31/12/2026, `origin/docs/us-093` từ `0eef1a3f`):
- `Docs/product/SPRINT-098.md` v1.00 mục 1, 3 · `PO-DECISIONS.md` PD-721, 729, 730, 732, 739..748, 752, 754 (PD-747, 748 thay PD-742, 739), 560, 649, 652, 658, 659, 661, 662, 694, 695, 697, 703, 705.
- `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.09 (gọi tắt PLAN): mục 0.4, 0B, 2.4, 3, 4, 5, 7, 8.
- `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.07 (gọi tắt TP): mục 4, 5, 7, 8 (cây Người Gọi Thú).
- `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.04 (gọi tắt TECH): mục 2.3, 2.6, 8.
- Mã `origin/release/0.9.7` (`e42c0bab`): `ClassId` 5 nghề, `SAVE_VERSION = 5`, `PROTOCOL_VERSION = 6`, `MAX_PARTY = 3`.
- Mẫu format: `US-097-DUOC-SI.md` v1.16; bài học `REVIEW-US-097-DUOC-SI.md` (34 phát hiện).
- Cập nhật v1.02: `PO-DECISIONS.md` PD-777..783; `SPRINT-098.md` v1.06 (S99-13, S99-14, AC-NM-1..6, AC-SB-1..6); `BALANCE-NEW-CLASSES.md` v1.01 mục 2, 7; mã chiêu nhập môn của Sát Thủ / Dược Sĩ `origin/feat/nhap-mon-098` (`21547447`), khoá món theo nghề `cls2Only` / `cls3Only` (`items.ts`, `items.json` ở `102287ac`).

Chỉ tài liệu; chưa chạy test, chưa sửa mã. **[TẠM]** = số hoặc cách làm chưa có nguồn chốt, ghi kèm người chốt (Kane: số chiêu; Ben: kỹ thuật; Mia: luật; Dom: hình). Hình nhân vật, thú và màu chờ Harry (**H-56**).

## 0. Phạm vi và luật cứng

**Làm (SPRINT-098 mục 3):** nghề Người Gọi Thú pha 1 (**thú chớp**), hệ Sinh Vật, 3 vũ khí, chiêu nhập môn cấp 3 (PD-777) và 10 chiêu mốc, bộ đồ Bạn Thú Giáp, cây Trấn Phái 16 nút.

**Không làm:** thú đi theo / có máu / bị quái đánh (pha 2, 1.1 theo PD-754); động cơ Lối và T4 (PD-729; Lối ở 1.1, PD-752); 8 chiêu học chéo (1.0.1, PD-748); nội tại riêng (PD-740); Phản Ứng Hệ (1.0.1, PD-749); đổi nghề (1.0.0, PD-747); ván đội 4–6 bé; gán hệ cho quái (PD-641); số chiêu (S99-03); kế hoạch kỹ thuật (S99-02); TC (S99-07); vẽ (S99-04, 05); ngưỡng đo (S99-06).

**Pha 1 nghĩa là gì (PD-746):** không có con thú tự đi, có máu. Thú hoặc lao một lần rồi tan (**thú chớp**), hoặc ở lại đủ số giây của chiêu (**vật thú**: gấu, hổ, thú cây, cây lớn đứng yên; chim bay quanh bé). Không đi theo, quái không đánh, không chặn đường; tối đa 2 mỗi bé và 4 mỗi ván. Cách làm kỹ thuật (thực thể hay hiệu ứng) Ben chốt ở K-251231-791 (Q-Ben-2).

**Luật cứng (đo ở US-099-11):** cờ `cls4` mặc định tắt; golden không đổi; `src/sim` không `Math.random` / `Date.now`; không cuộn dọc ở 667×375 và 932×430; nút ≥ 44 px; icon trước chữ; `--sa-*`; giảm chuyển động; không PvP, không chat chữ, không dữ liệu cá nhân, không hộp may rủi, không ép nạp, không streak; không máu; không chữ "giết".

## 1. Từ điển

| Từ | Nghĩa |
|---|---|
| Người Gọi Thú | `classId = beastmaster` [TẠM] (Ben; TP đã dùng `TL-beastmaster-N`); phụ đề "Bạn Của Thú", icon 🐾 |
| `cls4` | cờ bật nghề, bật bằng `?cls4` (PD-729) |
| `elements` | cờ hệ số hệ, mặc định tắt |
| Còi Thú · Trượng Bạn Thú · Roi Dây Leo | 3 vũ khí; mã loại `whistle` / `beaststaff` / `vinewhip` [TẠM] (Ben); dạng chiêu a / b / c theo thứ tự này |
| Thú chớp | hình thú lao ra đánh một lần rồi tan; không máu, không chặn đường, không bị nhắm |
| Vật thú | hình thú có thời hạn, đứng yên tại chỗ (riêng chim bay quanh bé gọi, TP / PLAN 0B.2); không máu, không tự đi đánh, không bị nhắm |
| Trói | quái đứng yên tại chỗ trong thời hạn (hành vi `root_zone`), khác với chậm |
| Đánh dấu | dấu trên quái do chim; một quái tối đa 1 dấu |
| Pet | thú đồng hành có sẵn, không đánh, không phải thú của nghề này |
| Chiêu nhập môn | «Gọi Sói · Nhập môn»: bản nhẹ của Gọi Sói mốc 10, ô K, mở cấp 3, mốc 10 thay chỗ (PD-777). Không tính trong 10 chiêu mốc |
| `cls4Only` | cờ ẩn trên mẫu đồ: món chỉ được chọn khi người nhận là Người Gọi Thú (như `cls2Only`, `cls3Only`); khác cờ bật nghề `cls4`. Tên [TẠM] (Ben) |
| 1 ô | 64 đơn vị sim |

## 2. Giả định TẠM của BA

| # | Giả định | Ai chốt |
|---|---|---|
| G1 | Dữ liệu `beastmaster` luôn được nạp; cờ chỉ ẩn thẻ, ghế, rơi đồ, hiển thị (tiền lệ Dược Sĩ) | Ben |
| G2 | Đòn của thú tính bằng chỉ số của bé gọi, công hạ quái và nhiệm vụ tính cho bé đó (TECH 2.3) | Ben |
| G3 | Sát thương của thú không chịu trần Giáp Cỗ Máy, không cộng thanh Giáp | đã chốt PD-743 |
| G4 | Boss không bị kéo, không bị trói; vẫn nhận sát thương và dấu. Tinh anh chịu như quái thường | boss: đã chốt PD-743; tinh anh: Ben |
| G5 | "Gấu kéo quái" làm bằng lực kéo về chỗ gấu (`pull` có sẵn), không đổi luật quái chọn mục tiêu | Ben |
| G6 | "Chim soi bẫy / quái ẩn" = hiện dấu trên bẫy đang ẩn và quái chưa trồi lên trong tầm chim | Ben |

## 3. Thứ tự làm (gợi ý; Ben chốt)

US-099-1 → 2, 3 → 4, 5, 6 → 7, 8 → 9 → 10; US-099-11 áp cho mọi thẻ.

## 4. Các User Story

Bảng AC: **Mã · Gốc · Cho · Khi · Thì · Kiểm bằng.**

### US-099-1 · Nghề và chọn nghề

**Là** bé, **con muốn** chọn Người Gọi Thú khi tạo nhân vật, **để** có bạn thú đánh cùng.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-1-1 | TECH 2.3 | Mã nguồn | Thêm `beastmaster` vào `ClassId` | `npx tsc --noEmit` 0 lỗi; `classes.json` có đúng 3 vũ khí của nghề; `classKit.json` có lớp này với 2 dòng (Sinh Vật, Thực vật) | tsc + vitest content |
| AC-099-1-2 | PD-729 | Không có `?cls4` (`cls2`, `cls3` như nhau ở hai bản) | Mở màn đăng ký | Số `.class-card` và ảnh màn giống 0.9.8; không thẻ Gọi Thú, không thẻ "Sắp có" | e2e + ảnh |
| AC-099-1-3 | PD-729 · PLAN 3.1 · PD-649 | Chỉ `?cls4` | Mở màn đăng ký | 4 `.class-card`; thẻ mới: icon 🐾 đứng trước chữ, tên "Người Gọi Thú", phụ đề "Bạn Của Thú"; chữ tên nghề tương phản ≥ 4,5 : 1 | e2e |
| AC-099-1-4 | PLAN 3 | Có `?cls2&cls3&cls4`, 667×375 (chừa dưới 21 px) và 932×430 | Mở màn đăng ký | 6 thẻ, không trùng, không cuộn dọc, mỗi thẻ ≥ 44 × 44 px | e2e |
| AC-099-1-5 | mã đăng ký có sẵn | `cls4` bật | Bấm thẻ Gọi Thú rồi Chơi | Nhân vật tạo ra có `classId = beastmaster`, cầm Còi Thú, giới tính giữ như đang chọn | e2e |
| AC-099-1-6 | tiền lệ `SAVE_VERSION` | Bản lưu 0.9.8 | Mở bằng 0.9.9 | `SAVE_VERSION` tăng đúng 1 so với 0.9.8 [TẠM] (Ben); migrate không mất khoá, không đổi giá trị | vitest migrate |
| AC-099-1-7 | PD-761, 775, 786 · fail-loud | Bản game 0.9.8 (bản lưu 5); dữ liệu do 0.9.9 ghi (bản lưu 6) | Mở game trên máy đó; hoặc nhập tệp sao lưu bản 6 | Không nhận và không sửa dữ liệu bản 6. Mở máy: vẫn chơi được trên bản chép trong bộ nhớ, không lưu, không khôi phục bản sao cũ, dữ liệu trên máy còn nguyên, hiện 🔄. Nhập tệp: chỉ tệp bị từ chối, báo «File save từ phiên bản game mới hơn — hãy cập nhật game.», dữ liệu đang có không đổi (`services/local/LocalGameService.ts:58-62`; `storage/saveBundle.ts:139`) | vitest |
| AC-099-1-8 | PD-697 | Nhân vật Gọi Thú đã tạo | Mở lại không có `?cls4` | Nhân vật vẫn hiện và chơi đủ vũ khí, chiêu, đồ, cây | e2e |

### US-099-2 · Thú xuất hiện và biến mất

**Là** bé, **con muốn** thấy bạn thú nhảy ra khi con gọi rồi về, **để** biết thú của con vừa làm gì.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-2-1 | PLAN 3.1 pha 1 · TECH-099 mục 9 (Ben) | Đủ mana, hết hồi, có quái trong tầm | Nhả chiêu thú chớp (hết thời gian tung `castMs`, chiêu nhập môn và Gọi Sói dạng a là 300 ms) | Ngay tick nhả (≤ 100 ms sau khi nhả, không tính từ lúc bấm) có hình thú xuất phát từ chỗ bé, lao tới quái gần nhất; cùng khoảng cách thì chọn `uid` nhỏ hơn (`sim/world.ts:1103`; `content/data/classKit.json:1648`; `sim/beasts.ts:104-113`) | vitest sim |
| AC-099-2-2 | PLAN 0B.2 | Thú chớp đang lao | Chạm đích | Gây đòn đúng 1 lần (trừ phần cắn thêm của AC-099-5-2, 5-7), rồi tan trong ≤ 300 ms [TẠM] (Dom) | vitest sim + ảnh |
| AC-099-2-3 | hành vi `beast_rush` (`src/sim/skills.ts:488`, hướng nhìn khi không có quái: `:497`) | Không quái trong tầm | Gọi thú chớp | Thú lao theo hướng bé đang quay, hết tầm thì tan; mana và hồi chiêu tính như chiêu thường; 0 lỗi | vitest sim |
| AC-099-2-4 | PLAN 3.1 | Vật thú đang đứng | Hết thời hạn của chiêu (AC-099-5) | Vật thú và hiệu lực của nó tắt cùng một nhịp; không còn hình sót | vitest + e2e |
| AC-099-2-5 | TECH 2.3 | Vật thú của một bé đang đứng | Bé đó ngã, rời phòng, hoặc đổi map | Vật thú và hiệu lực tắt ngay | vitest |
| AC-099-2-6 | PD-746 · TECH-099 mục 2 | Đã có 2 vật thú của một bé, hoặc 4 trong ván | Gọi thêm một vật thú | Vật cũ nhất (của bé đó; với trần ván là của cả ván) tắt, vật mới hiện; không bao giờ quá 2 mỗi bé và 4 mỗi ván. Rừng Thú (`grove`) không tính vào trần và không đẩy vật thú nào ra (`sim/beasts.ts:36`, `:46-56`) | vitest |
| AC-099-2-7 | TECH 2.3 | Vật thú đang đứng cạnh quái | Quái chọn mục tiêu, bé đi ngang | Quái không nhắm vật thú; vật thú không chặn bé, quái, đạn; chỉ tường chặn thú chớp | vitest |
| AC-099-2-8 | `setMapPause` | Chơi một mình | Tạm dừng 10 s rồi chơi tiếp | Thời hạn vật thú không trôi trong lúc dừng | vitest |
| AC-099-2-9 | TECH 2.3 | Pet đồng hành đang theo bé | Gọi thú | Pet vẫn đi theo, vẫn đánh 25 % công như thường (AC-099-6-4, PD-973); hình thú của nghề khác hẳn hình pet (khung atlas khác) | vitest + ảnh |
| AC-099-2-10 | PD-746 | Gấu, chim, hổ, thú cây, cây lớn đang ở lại | Nhìn trong đủ thời hạn, cả máy chủ phòng và máy khách | Thấy thú đang làm gì: gấu kéo quái lại, chim gắn dấu, đòn của hổ phát ra từ chỗ hổ, thú cây và cây lớn trói / hồi; không lúc nào hình còn mà hết tác dụng, hay còn tác dụng mà mất hình | e2e + ảnh đầu, giữa, cuối thời hạn |

### US-099-3 · Hệ Sinh Vật

**Là** bé, **con muốn** chiêu gọi thú có hệ riêng dễ nhận, **để** biết đánh quái nào lợi hơn.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-3-1 | PLAN 3.2 | Dữ liệu chiêu | Quét | Đủ 5 chiêu mốc hệ Sinh Vật và 5 chiêu mốc hệ Thực vật đúng bảng US-099-5; ngoài ra đúng 1 chiêu nhập môn hệ Sinh Vật (AC-099-5-17) | vitest content |
| AC-099-3-2 | PLAN 3.2 vòng phụ | `elements` bật, quái thử hệ Ám | Đòn Sinh Vật trúng | Sát thương × 1,25 [TẠM] (Kane), viền sáng kèm ▲, không chữ, không số | vitest dữ liệu thử + ảnh |
| AC-099-3-3 | PLAN 3.2 | `elements` bật, quái thử hệ Độc dược | Đòn Sinh Vật trúng | Sát thương × 0,8 [TẠM] (Kane), viền mờ kèm ▽ | vitest + ảnh |
| AC-099-3-4 | PD-641 | `enemies.json` bản phát hành | Quét, rồi đánh với `elements` bật | 0 quái có hệ; mọi đòn × 1 | vitest |
| AC-099-3-5 | PLAN 3.2 | Hiệu ứng Sinh Vật | Xem | Màu hổ phách `#FFC857` + kem, icon 🐾, dấu chân sáng và lông bay; màu cuối chờ H-56 | ảnh + Dom duyệt |

### US-099-4 · Ba vũ khí

**Là** bé, **con muốn** 3 vũ khí gọi thú khác nhau, **để** chọn cách đánh mình thích.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-4-1 | PLAN 0B.1 | Dữ liệu vũ khí | Quét | Đúng 3 vũ khí: Còi Thú (1 tay, xa), Trượng Bạn Thú (2 tay, vùng), Roi Dây Leo (1 tay, gần - trung); đủ tên, icon, hình, chỉ số > 0 | vitest content |
| AC-099-4-2 | tiền lệ `WRONG_CLASS` | 5 nghề cũ | Thử mặc 3 vũ khí này | Bị từ chối `WRONG_CLASS`; dữ liệu vũ khí nghề cũ không đổi | vitest + git diff |
| AC-099-4-3 | PLAN 0B.1 | Cầm Còi Thú | Đánh thường | Sóng còi tầm tối đa 5 ô (320) | vitest sim |
| AC-099-4-4 | PLAN 0B.1 | Cầm Còi Thú, đã có 2 đòn thường trúng | Đòn thường thứ 3 trúng | Đúng 1 thú nhỏ lao theo mục tiêu đó rồi tan; bộ đếm về 0; đòn trượt không đếm [TẠM] (Kane: đếm đòn trúng, sát thương thú nhỏ) | vitest sim |
| AC-099-4-5 | PLAN 0B.1 · PD-847 | Cầm Trượng; ngắm như mọi vũ khí xa: quái trong ±50° trước mặt, tầm 5 ô, ưu tiên gần và thẳng hướng; không có thì bắn theo hướng mặt | Đánh thường | Đạn bay về đích; chỗ trúng nổ vùng 64 px, mọi quái trong vùng nhận đòn đúng 1 lần. Quái gần hơn nhưng ở sau lưng không bị chọn làm đích | vitest sim |
| AC-099-4-6 | PLAN 0B.1 "chậm" | Cầm Trượng | Giữ nút đánh 6 s | Số đòn ít hơn số đòn của Còi Thú trong cùng 6 s; nhịp ghi ở dữ liệu [TẠM] (Kane) | vitest sim |
| AC-099-4-7 | PLAN 0B.1 | Cầm Roi, quái cách ≤ 3 ô (192) trong cung trước mặt | Đánh thường | Quái trong cung nhận đòn và bị trói 0,5 s; góc cung [TẠM] (Kane) | vitest sim |
| AC-099-4-8 | G4 | Cầm Roi | Quất trúng boss | Boss nhận sát thương, không bị trói | vitest sim |

### US-099-5 · Mười chiêu

**Là** bé, **con muốn** có chiêu gọi sói từ cấp 3, rồi 10 chiêu gọi thú và cây để chọn 3 chiêu mang theo, **để** đổi bạn thú tuỳ thích.

Mana, hồi chiêu dưới đây là của **dạng a** theo PLAN 0B.2 [TẠM] (Kane). Dạng b, c, sát thương, tầm, bán kính, hồi máu: theo **hàng tương ứng** của `GOI-THU-SKILL-NUMBERS.md` (S99-03, Kane); kiểm máy bằng so dữ liệu với bảng đó.

Hồi chiêu ghi trong bảng là **số gốc** (`cooldownMs`). Hồi thực = `làm tròn(gốc × (1 − min(40 %, 10 % nghề + % giảm từ đồ)))` (`src/sim/hero.ts:204`, `:244-245`; `classKit.json:231`; `combat.json:198`; PD-822).

| Mã | Gốc (mốc, dòng) | Chiêu · mana · hồi (dạng a) | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-5-1 | 10 Sinh Vật | 🐺 Gọi Sói · 16 · 5 s | Tung | 1 sói chớp lao cắn quái gần nhất đúng 1 lần (khi chưa mở nút cây) rồi tan. a: sói nhanh · b: sói to · c: sói cắn kèm trói | vitest sim × 3 vũ khí |
| AC-099-5-2 | TP `loi1.1` | Gọi Sói có nút Sói Con | Tung | Thêm đúng 1 sói con: tổng 2 đòn cắn, mỗi sói 1 đòn | vitest |
| AC-099-5-3 | 10 Thực vật | 🌿🪢 Roi Dây · 14 · 5 s | Tung trúng vùng | Quái thường / tinh anh trong vùng nhỏ bị trói 1 s | vitest sim × 3 |
| AC-099-5-4 | 20 Sinh Vật | 🐦 Gọi Chim Sáng · 18 · 8 s | Tung | 1 chim bay quanh bé 8 s (là vật thú theo bé, không đánh). a: chim nhỏ · b: chim lớn · c: chim kéo dây (trói) | vitest + e2e |
| AC-099-5-5 | 20 · G6 | Gọi Chim Sáng đang bay | Bẫy ẩn hoặc quái chưa trồi vào tầm chim | Hiện dấu tại chỗ đó; chim hết thì dấu tắt | vitest + ảnh |
| AC-099-5-6 | 20 · PLAN 0.4 | Gọi Chim Sáng đang bay | Quái vào tầm chim | Quái có đúng 1 dấu (kể cả 2 bé cùng gọi chim); chưa mở nút cây thì dấu **không** đổi sát thương (PD-743) | vitest |
| AC-099-5-7 | 40 Sinh Vật | 🐺🐺 Bầy Sói · 34 · 14 s | Tung | Nhiều sói chớp lao cắn, mỗi sói đẻ 1 sói con cắn 1 lần; sói con không đẻ tiếp; số sói [TẠM] (Kane), tổng ≤ 8 đòn một lần tung [TẠM] | vitest sim |
| AC-099-5-8 | 20 Thực vật | 🌿↗ Dây Trói Lan · 20 · 7 s | Trúng 1 quái, có quái kề | Trói quái đó, dây lan sang quái kề; mỗi quái bị trói 1 lần mỗi lần tung; số quái lan và giây trói [TẠM] (Kane) | vitest sim |
| AC-099-5-9 | 30 Sinh Vật · G5 | 🐻 Gọi Gấu Giữ Quái · 24 · 10 s | Tung | Gấu đứng yên 5 s, quái thường / tinh anh trong tầm bị kéo về phía gấu. a: gấu nhỏ · b: gấu to · c: gấu kéo kèm trói | vitest sim |
| AC-099-5-10 | 30 · G4 | Gấu đang đứng gần boss | Chạy 5 s | Boss không bị dời chỗ, không đổi mục tiêu | vitest sim |
| AC-099-5-11 | 30 Thực vật | 🌿🐾 Thú Cây Nở · 24 · 9 s | Tung | Thú cây trồi tại chỗ, trói quái trong vùng và hồi nhẹ máu bé trong vùng; giây trói, % hồi [TẠM] (Kane); không hồi quá máu tối đa | vitest sim |
| AC-099-5-12 | 40 Thực vật | 🌿🐾 Rừng Thú · 34 · 14 s | Tung | Vùng rừng tồn tại 5 s, thú cây nhỏ (hình) nở trong vùng và trói quái trúng; số thú nở [TẠM] (Kane) | vitest sim + ảnh |
| AC-099-5-13 | 50 Sinh Vật | 🐯 Gọi Thú Lớn · 44 · 20 s | Tung | Hổ đứng tại chỗ 8 s, đánh quái trong tầm theo nhịp. a: hổ nhanh · b: hổ to · c: hổ đánh kèm trói; nhịp, tầm [TẠM] (Kane) | vitest sim |
| AC-099-5-14 | 50 Thực vật | 🌳 Cây Sinh Mệnh · 44 · 20 s | Tung | Cây lớn đứng 6 s, hồi nhẹ bé trong vùng và trói quái trong vùng | vitest sim |
| AC-099-5-15 | PLAN 0B.2 · PD-777 | Bé cấp 3, rồi 10 / 20 / 30 / 40 / 50 | Mở kho chiêu | Cấp 3–9: đúng 1 chiêu (nhập môn). Cấp 10 trở lên: mỗi mốc mở đúng 2 chiêu (1 Sinh Vật, 1 Thực vật), kho không còn bản nhập môn; gắn tối đa 3 chiêu vào K, L, SPACE | vitest |
| AC-099-5-16 | TECH 2.3 | 5 chiêu trói / gấu / cây | Đánh boss | Boss nhận sát thương (nếu chiêu có), không bị trói (G4) | vitest sim |
| AC-099-5-17 | PD-777 · AC-NM-1 | `skills.json`, bé Gọi Thú cấp 1 và 2 | Quét dữ liệu; vào màn | Có đúng 1 dòng «Gọi Sói · Nhập môn»: `classId` beastmaster, `key` K, `unlock` `skill_k_intro`, hệ Sinh Vật, 12 mana, hồi gốc 4,5 s, mượn icon và hiệu ứng của Gọi Sói mốc 10 (trường `art`, như Sát Thủ / Dược Sĩ). Cấp 1–2: ô K, L, SPACE trống | vitest content + sim |
| AC-099-5-18 | PD-777 · AC-NM-2 | Cấp 3, rồi cấp 9; lần lượt Còi, Trượng, Roi | Vào màn, bấm K khi có 1 quái trong tầm | Ô K có chiêu nhập môn, L và SPACE trống; trừ 12 mana; đúng 1 sói chớp cắn quái gần nhất đúng 1 lần rồi tan, không trói, không sói con; hồi thực 4,05 s khi không có đồ giảm hồi chiêu (4,5 s × 0,9, PD-777 + PD-822): bấm lại ở 4,0 s chưa tung được, ở 4,1 s tung được. Đạt 3 vũ khí | vitest sim 2 cấp × 3 vũ khí + e2e |
| AC-099-5-19 | PD-777 · BALANCE mục 2 **[TẠM]** (Kane) | Cùng bé, cùng quái thử không hệ, không chí mạng | So sát thương chiêu nhập môn với Gọi Sói dạng a mốc 10 | Bằng 0,85 × sát thương Gọi Sói mốc 10 (sai số ≤ 1 HP do làm tròn). Số gốc theo S99-03 | vitest |
| AC-099-5-20 | PD-777 · AC-NM-3 | Nhân vật Gọi Thú tạo ở cấp 1 đang ở `MQ01-03`; một bản lưu cấp 6 chưa từng có chiêu | Lên cấp 3 ngay trong lúc chơi; mở bản lưu cấp 6. Bấm K lên bia tập | Có chiêu ngay, không tạo lại nhân vật; bước `skill` của `MQ01-03` đạt 1/1, nhiệm vụ đi tiếp; đi hết `MQ01-01`..`MQ01-04` không bước nào đứng (AC-NM-6) | vitest cấp 3, 6, 9 + e2e |
| AC-099-5-21 | PD-777 · AC-NM-4 | Bé cấp 9 có chiêu nhập môn ở ô K | Lên cấp 10 | Ô K là 🐺 Gọi Sói **[TẠM chiêu nào vào K]** (Ben); kho không còn bản nhập môn; đóng mở game vẫn vậy | vitest |
| AC-099-5-22 | PD-777 · TECH 2.3 | Chủ phòng và 2 khách đều có `cls4`, bé Gọi Thú cấp 3 ở máy khách | Bấm K | Cả 3 máy thấy sói đúng chỗ rồi tan; sát thương do chủ phòng tính, trúng đúng 1 lần; mana và hồi chiêu của bé đúng như khi chơi một mình | e2e 3 máy |
| AC-099-5-23 | PD-777 · AC-NM-5 | 5 nghề cũ, `cls4` tắt | So với bản trước khi thêm chiêu | Không đổi số, kho chiêu không đổi; golden n = 1 giữ từng bit | golden + vitest |

**Dẫn chứng số chiêu nhập môn** (mã `wk/jv099b` `3f806966`, thư mục `src/`):

| Số trong AC | Giá trị | Tệp:dòng |
|---|---|---|
| Id, ô K, khoá mở (5-17) | `wolf_call_intro` · K · `skill_k_intro` | `content/data/skills.json:402`, `:405-406` |
| Cấp mở 3, mốc thay chỗ 10 (5-15, 5-21) | 3 · 10 | `content/data/progression.json:19-20`; `domain/character/classKit.ts:18`, `:203-207` |
| Mana (5-17, 5-18) | 12 | `content/data/skills.json:407` |
| Hồi gốc (5-17) | 4500 ms | `content/data/skills.json:408` |
| Hồi thực (5-18) | 4050 ms | `sim/hero.ts:204`, `:244-245`; `content/data/classKit.json:231` |
| Hành vi, hệ, hình (5-17) | `beast_rush` · `sinhvat` · `art` mốc 10 | `content/data/skills.json:410-412` |
| 1 sói, quái gần nhất, cắn 1 lần, không trói, không sói con (5-18) | không có `count`, `stunMs`, `cubMul` | `content/data/skills.json:413`; `sim/skills.ts:494`, `:510`; `sim/beasts.ts:113` |
| Sát thương (5-19) | 1,7 = 0,85 × 2,0; tầm 6 ô | `content/data/skills.json:413`; `content/data/classKit.json:1651` |

### US-099-6 · Thú với boss và tinh anh

**Là** bé, **con muốn** bạn thú giúp đánh trùm, **để** không phải đánh một mình.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-6-1 | G2 · PD-659 (d) | 5 boss, mỗi đường sát thương của thú (chớp, vùng, nhịp, thú nhỏ của Còi) | Thú đánh boss | Máu boss giảm đúng theo chỉ số và buff của bé gọi, qua cùng đường sát thương như đòn của bé; khiên / giai đoạn của boss chặn thì đòn thú cũng bị chặn | vitest 5 boss |
| AC-099-6-2 | G3 · PD-662 | `t4Live` bật | Thú đánh boss | Không bị trần Giáp, không cộng vào thanh Giáp | vitest |
| AC-099-6-3 | G2 | Đòn cuối do thú | Quái hoặc boss ngất | Công hạ, EXP, đồ, tiến độ nhiệm vụ tính cho bé gọi như đòn thường; quái tan thành đom đóm | vitest + e2e |
| AC-099-6-4 | đường thật · PD-659 (d), PD-868, PD-883 | Bé mặc đồ, có cây, có vật bổ trợ, có buff thú | Dựng qua `characterGear → applyGear → applyKit` | Đòn thú dùng đúng chỉ số đó, không cộng hai lần. Pet đánh 25 % **công hiện tại của bé** (công này đã gồm đồ, cây, vật bổ trợ): không chí mạng, không hệ số nghề, không nhận buff riêng của thú, không cộng lần hai. +6 % của dấu chim không thuộc nhóm này vì dấu nằm trên quái (AC-099-8-6, PD-868). Không đổi mã | vitest |

### US-099-7 · Bộ đồ Bạn Thú Giáp

**Là** bé, **con muốn** gom bộ giáp tai thú, **để** trông như bạn của thú.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-7-1 | PLAN 3.4 · tiền lệ 13 mẫu (PD-643) · PD-743, 744 | `sets.json` | Quét | Bộ "Bạn Thú Giáp", hệ Sinh Vật, `classAffinity = beastmaster`: 10 ô đồ mặc + 3 mẫu vũ khí = 13 mẫu (3 vũ khí: Còi Thú, Trượng Bạn Thú, Roi Dây Leo) | vitest content |
| AC-099-7-2 | PLAN 3.4 · SET-TIER-COLOR · mã | Dữ liệu bậc màu | Quét | Bộ dùng nấc màu chung như bộ nghề khác: Xanh / Tím / Hoàng kim / Huyền thoại, hệ số 1,1 / 1,2 / 1,3 / 1,4; không có màu riêng theo hệ Sinh Vật (`colorByElement.sinhvat`), không cố định màu tím; không thêm hiệu ứng số mới; không chấm icon hệ trên thẻ món (PD-694) (`content/data/setTiers.json:9-38`, `:39-58`) | vitest |
| AC-099-7-3 | PD-652 (tiền lệ) · PD-743 | Mặc ≥ 6 món, `elements` bật | Đánh quái và boss | +8 % sát thương hệ Sinh Vật [TẠM] (đo ở S99-06); `elements` tắt hoặc < 6 món = 0 | vitest |
| AC-099-7-4 | PLAN 3.4 | `cls4` bật | Boss, tinh anh rơi đồ, xưởng chế, Thử Luyện có sẵn | Mỗi ô rơi được ≥ 1 mẫu, tỉ lệ như bộ nghề khác; không nguồn rơi mới, không hộp may rủi | vitest drop |
| AC-099-7-5 | PD-695 | Bé Gọi Thú nhận quà mốc hoặc rương "chọn 1" có món bộ | Nhận | Món thuộc Bạn Thú Giáp, nhãn ghi đúng tên bộ | vitest |
| AC-099-7-6 | PD-729 | `cls4` tắt, chưa có nhân vật Gọi Thú | Rơi đồ, mở Balo | 0 mẫu của bộ này rơi hoặc hiện | vitest |
| AC-099-7-7 | PLAN 3.4 (ART-SYNC) | 13 mẫu | Đối chiếu ở Balo 667×375 | Đủ 13 icon đọc được ở 44 px; icon, hình món, hệ cùng ý (mũ tai thú, áo choàng có đuôi, bao tay vuốt, giày dấu chân); hình chờ H-56 | script + Dom |
| AC-099-7-8 | PD-783 (1) · BALANCE 7.3 | `items.json` | Quét | Có đủ 3 vũ khí quà mốc `guide_whistle`, `guide_beaststaff`, `guide_vinewhip`, đúng loại, đủ tên, icon, chỉ số > 0 | vitest content |
| AC-099-7-9 | PD-783 (1) | Bé Gọi Thú lần lượt cầm Còi, Trượng, Roi, rồi không cầm vũ khí | Nhận quà mốc tuyến chính (`MQxx-04`, `MQ10-03`) | Vũ khí quà đúng loại đang cầm; không cầm gì thì `guide_whistle`; nhận đúng 1 lần, mặc được ngay theo cấp. 0 lần ra quà thiếu vũ khí | vitest 4 ca × mọi mốc |
| AC-099-7-10 | PD-783 (2) **[TẠM]** (Kane) | Cùng mẫu, cấp, độ hiếm | Sinh vũ khí và món quà mốc cho Gọi Thú và Dược Sĩ | Biến thể chỉ số của Gọi Thú là `energy` (không rơi về `attack`), như Pháp sư, Dược Sĩ | vitest |
| AC-099-7-11 | PD-783 (3) · `recipes.json` | 14 công thức có `byClass` (đếm ở `102287ac`: 6 vũ khí, 8 mảnh bộ) | Quét; bé Gọi Thú rèn từng công thức khi đủ nguyên liệu | 14 / 14 có khoá `beastmaster`, nạp dữ liệu 0 lỗi. 6 công thức vũ khí ra Còi Thú của vùng đó; 8 công thức đồ ra đúng ô tương ứng của Bạn Thú Giáp; nguyên liệu, giá, tỉ lệ không đổi | vitest content + rèn 14 ca |
| AC-099-7-12 | PD-783 (3) **[TẠM mã]** (Ben) | `items.json` | Quét mẫu Còi Thú thường | Có đủ mẫu để AC-099-7-11 và đồ khởi đầu trỏ tới, theo mẫu `*_flask`: `forest_`, `craft_moss_`, `mine_`, `swamp_`, `citadel_`, `castle_whistle` (6 mẫu), ngoài 13 mẫu của bộ và 3 mẫu `guide_` | vitest content |
| AC-099-7-13 | yêu cầu K-251231-822 · mã `cls2Only` / `cls3Only` | Toàn bộ `items.json` | Lọc mẫu có `classAffinity = beastmaster` hoặc loại vũ khí `whistle`, `beaststaff`, `vinewhip` (gồm bộ, `guide_`, khởi đầu, theo vùng) | 100 % có `cls4Only`; 0 mẫu sót. Món dùng chung của mọi nghề không gắn cờ này | vitest quét |
| AC-099-7-14 | AC-099-7-13 | 5 nghề cũ, `cls4` bật, mỗi nghề mỗi nguồn 10 000 lần với seed cố định | Quái, tinh anh, boss rơi, rương, hợp đồng, quà mốc, rương chọn, xưởng rèn, cửa hàng | 0 lần ra mẫu có `cls4Only`. Bé Gọi Thú cũng không nhận mẫu `cls2Only` / `cls3Only` từ các nguồn đó | vitest drop |
| AC-099-7-15 | PD-782 · AC-SB-3 | Bé Gọi Thú (dữ liệu 0 chiêu có biến thể) | Nhận `SQ-THU-03`, `SQ-THU-05`, `SQ-BANDO-05` | Mỗi 1 sách đổi thành 6 trang (`pagesPerBook`), cộng trang sẵn có của thưởng; 0 sách biến thể vào Balo; nhận đúng 1 lần | vitest 3 nhiệm vụ |
| AC-099-7-16 | PD-782 · AC-SB-4 | Như trên | Mở rương chọn `SQ-BANDO-03`, `-04` | Lựa chọn sách hiện icon trang + số 6; chọn thì được 6 trang; lựa chọn khác không đổi | vitest + e2e |
| AC-099-7-17 | PD-790 (thay PD-781, sửa PD-782) · AC-SB-5 | Nhân vật Gọi Thú đã có sách biến thể trong Balo (dựng bằng dữ liệu thử), cờ `classKit` bật | Mở nhân vật ở bản mới, rồi đóng mở lại | Mỗi cuốn đổi một lần thành 6 trang (`pagesPerBook`), 0 sách biến thể còn trong Balo; mở lại không cộng thêm; không nâng `SAVE_VERSION` (`services/local/LocalGameService.ts:176-178`; `domain/commands/skillBookCommands.ts:41-51`) | vitest |
| AC-099-7-18 | PD-848 · PD-652 | Bé Gọi Thú mặc ≥ 6 món bộ, `elements` bật, cầm Còi | Đòn thường và thú nhỏ trúng quái; rồi tung chiêu hệ Sinh Vật | Đòn thường và thú nhỏ không được cộng 8 %; chiêu được cộng (AC-099-7-3) | vitest sim |

#### Số GT-6 đang mượn tạm (K-251231-971; đề xuất cho 1.0.0, trạng thái TẠM, chờ (PO) Mia chốt)

Đường dẫn dưới đây tính từ `src/content/data/` ở `wk/jv099b` `3f806966`.

| # | Đang dùng | Mượn từ | Đề xuất 1.0.0 [TẠM] | Lý do |
|---|---|---|---|---|
| 1 | 22 mẫu đồ: 6 Còi theo vùng (cấp 1-10, 11-20, 21-30, 31-40, 41-50; rèn Rêu Sáng 1-10), 3 `guide_` (1-50), 13 mẫu bộ (5-50). `items.json:3271-3525`. Mẫu không có chỉ số riêng, chỉ số tính theo cấp, độ hiếm, ô | Dược Sĩ: mỗi mẫu có mẫu cùng ô, khoảng cấp, cờ | **Giữ cả 22, cùng khoảng cấp** | Chỉ số đến từ công thức chung mọi nghề; đổi riêng là đổi cân bằng mà chưa có số đo |
| 2 | Bảng bậc màu: màu mặc định Xanh / Tím / Hoàng kim / Huyền thoại, hệ số 1,1 / 1,2 / 1,3 / 1,4 (`setTiers.json:9`); mốc 2 tốc +2 / 3 / 4 / 5 % (`:59`, `:72`). Mốc bộ (`:346`): 2 tốc +4 %, 4 công +6 %, 8 tốc +3 % công +3 %, 10 công +4 % tốc +3 %, 12 công +2 % tốc +2 % tốn mana −2 % | Màu và hệ số: bảng chung. Mốc 2, 4, 8, 10, 12: trùng `bubble_lab` (Dược Sĩ) | **Giữ nguyên; không thêm `colorByElement.sinhvat`** | AC-099-7-2 đã chốt dùng bảng có sẵn; màu riêng là việc hình (H-56), không phải số |
| 3 | Biến thể chỉ số `energy`: `mana`, `manaRegen`, `cdr`, `atk`, `hp` (`itemization.json:71`, `:74`; `domain/story/milestone.ts:11`) | Pháp Sư, Dược Sĩ (PD-783 (2)) | **Giữ `energy`** | Nghề dùng mana, chiêu 16-44 mana, hồi mana gốc 3. Đo S99-06 mà nghề đủ mana suốt trận thì xét `attack` |
| 4 | Bộ 6 món: +8 % sát thương hệ Sinh Vật (`sets.json:95`) | PD-652 (Sát Thủ), PD-743; cùng số với `bubble_lab` | **Giữ 0,08** | Cùng mức Bóng Đêm Sao và Pháp Chế Bong Bóng. Hai bộ đó ở mốc 6 còn có tốn mana −5 %, Bạn Thú Giáp không có: chỉ thêm khi S99-06 cho thấy thiếu mana |

Hai điều Mia cần biết khi chốt (không đề xuất thêm nội dung trong thẻ này):
- +8 % chỉ cộng chiêu hệ Sinh Vật: chiêu Thực vật không mang hệ, đòn thường và thú nhỏ cũng không (PD-848).
- Dược Sĩ có mẫu theo vùng cho cả 3 vũ khí; Gọi Thú chỉ có cho Còi, đúng AC-099-7-11, 7-12. Bé cầm Trượng / Roi rèn công thức vũ khí sẽ ra Còi.

### US-099-8 · Cây Trấn Phái "Bầy Bạn Thú"

**Là** bé, **con muốn** cây riêng cho bạn thú, **để** tiêu điểm theo con thú mình thích.

Nguồn: TP mục 7, bảng "Người Gọi Thú" (16 nút; bảng 5 hướng ở PLAN 5.5 hết dùng, PD-745). Nút DÒNG chỉ đổi tham số chiêu, không có động cơ Lối (PD-729, như PD-658). Số là [TẠM] (Kane, Ben).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-8-1 | TP mục 7 | `talents.json` | Quét cây | 16 nút đúng id, giá, cổng cấp, Requires, Excludes của bảng; mở hết 23 điểm; 2 rẽ chọn 1 (`he1`, `vk3`) | vitest |
| AC-099-8-2 | TP mục 5 · PD-560 | Cấp 10 / 20 / 30 / 40 | Qua Thử Luyện `TL-beastmaster-N` | Điểm 2 / 5 / 8 / 12; `earned ≤ 12`; không kẹt điểm; lưu theo (bé, nghề) | vitest |
| AC-099-8-3 | TP mục 8 | Ba build Đàn Sói, Bạn Cây, Gấu Giữ | Mua 8 rồi 12 điểm | Mua được đúng danh sách nút; Chiến lực lệch nhau ≤ 12 % | vitest |
| AC-099-8-4 | `loi1.2` | Có nút Sói Nhanh | Đo hồi Gọi Sói, Bầy Sói | Giảm 3 % [TẠM]; chiêu khác không đổi | vitest |
| AC-099-8-5 | `loi1.3` | Có nút Sói Đàn | Tung Gọi Sói, Bầy Sói | Số sói tối đa +1 so với khi chưa mua | vitest |
| AC-099-8-6 | `loi2.1` | Có nút Chim Sáng, quái mang dấu | Đòn của bất kỳ bé nào trong đội, đòn thú hoặc đòn pet trúng quái đó (PD-868) | Sát thương của đòn đó +6 % [TẠM] (ví dụ đòn pet 100 thành 106); 2 nguồn dấu vẫn +6 %; quái không mang dấu thì không cộng | vitest |
| AC-099-8-7 | `he1.f0` / `he1.f1` | Mua một trong hai | Tung chiêu chủ [TẠM] (Kane) | Gấu Chắn: gấu phụ đứng 4 s; hoặc Dây Siết: trói 3 s; mua cái này thì cái kia khoá | vitest |
| AC-099-8-8 | `vk1.*` | Cầm Còi Thú | Tính chỉ số | Còi Vang: tầm sóng 5,5 ô; Còi Gấp: thú nhỏ lao nhanh hơn 6 % [TẠM] | vitest |
| AC-099-8-9 | `vk2.*` · PD-596 | Cầm Trượng | Đo đòn thường | Chỉ Thú: sát thương đòn thường +8 %; Chỉ Rộng: bán kính +0,5 ô. Ben xác nhận tham số có tác dụng với vũ khí này (Q-Ben-3) | vitest sim |
| AC-099-8-10 | `vk3.*` | Cầm Roi | Đo đòn thường | Roi Dài: tầm 3,5 ô; Roi Trói: trói 0,6 s (PD-823); Roi Hoa: đòn roi trúng thì bé cầm Roi và bạn trong 160 px hồi 1 % máu tối đa, giãn 2 s, chơi một mình vẫn hồi (PD-835) [TẠM]; hai nút cuối chọn 1 | vitest sim |
| AC-099-8-11 | TP AC-TP-18 | Có nút vũ khí | Cầm vũ khí khác loại | Chỉ số và hành vi y như chưa mua | vitest |
| AC-099-8-12 | `ht1.*` | Mua 3 nút, cầm bất kỳ vũ khí | Tính chỉ số | `def` +7,5 %, tốc +6 %, hồi máu +0,0075 [TẠM] | vitest `characterStats` |
| AC-099-8-13 | luật cứng | 667×375, 932×430 | Mở cây | 16 nút ≥ 44 px, icon trước chữ, không cuộn dọc, hình khác 5 cây kia | e2e |

### US-099-9 · Một mình, chơi chung, máy cũ, đổi chủ phòng

**Là** bé, **con muốn** bạn trong đội cũng thấy thú của con, **để** cùng chơi vui.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-9-1 | PLAN 3.1 | Một mình, không bạn | Tung đủ 10 chiêu mốc và chiêu nhập môn | Chiêu nào cũng có tác dụng; hồi của cây / thú cây áp lên chính bé | vitest sim |
| AC-099-9-2 | TECH 2.3 | Chủ phòng và 2 khách đều có `cls4` | Một bé gọi thú | Cả 3 máy thấy hình thú đúng chỗ, đúng thời hạn; sát thương, trói, kéo, dấu do chủ phòng tính | e2e 3 máy |
| AC-099-9-3 | TECH 2.3 | Khách là Gọi Thú | Tung chiêu | Công hạ tính cho khách; lệch vị trí hình giữa hai máy ≤ 1 ô [TẠM] (Ben) ở RTT 220 ms | e2e có trễ |
| AC-099-9-4 | PD-729 | Một máy không có `cls4` | Phòng có bé Gọi Thú | Ghế đó khoá bằng icon 🔒, ván không bắt đầu; máy thiếu cờ không nhận tin `start` chứa `beastmaster` hay vũ khí mới; không treo | e2e `lan_party` |
| AC-099-9-5 | PD-729 | Chủ phòng tắt `cls4`, khách bật | Khách vào phòng | Khách không chọn được Gọi Thú trong phòng đó | e2e |
| AC-099-9-6 | tiền lệ `cls3` | Mã giao thức | Thêm cờ `cls4` ở danh sách cờ thứ hai `hello.x` (KT-1), không thêm vào `hello.f` (PD-784) | `PROTOCOL_VERSION` không đổi; phòng không có Gọi Thú chơi như 0.9.8, snapshot không thêm trường [TẠM] (Ben) | vitest net |
| AC-099-9-7 | PD-521 · TECH 2.6 | Đội 3 Gọi Thú | Cả 3 gọi vật thú liên tục 60 s | Không quá 4 vật thú trong ván (AC-099-2-6); snapshot thêm ≤ 2 KB [TẠM] (Ben) | bench |
| AC-099-9-8 | PD-703 · S98-18 [TẠM] (Ben) | Vật thú đang đứng, chủ phòng rời | Khách lên làm chủ | Vật thú đang chạy tắt; không nhân đôi; hồi chiêu đã tính giữ nguyên; chiêu mới dùng được; 0 lỗi console | e2e đổi chủ |
| AC-099-9-9 | PD-638 | Ván nhóm | Mở Balo, đổi chiêu, vũ khí, cây giữa ván | Khoá 🔒 như nghề cũ | e2e |
| AC-099-9-10 | PD-869 · SPRINT-098 mục 7 | Phòng đủ bạn, có ít nhất một bé mang nghề mà không phải máy nào trong phòng cũng chơi được | Nhìn màn phòng ở 667×375 và 932×430 | Nút «Bắt đầu» của chủ phòng mờ (`aria-disabled`), góc nút hiện 🔒 thay vì 👤+; không đếm 3-2-1 | vitest + e2e |
| AC-099-9-11 | PD-869 · SPRINT-098 mục 7 | Như AC-099-9-10 | Chạm nút mờ | Nút rung nhẹ (bật giảm chuyển động: không rung); đọc «Có bạn chưa vào được. Đổi nhân vật nhé»; dòng của bé mang nghề bị khoá nháy 🔒🔄 (bật giảm chuyển động: viền đứng yên) | e2e |
| AC-099-9-12 | PD-869 · SPRINT-098 mục 7 | Bé mang nghề bị khoá (chủ phòng hoặc khách) có ≥ 2 nhân vật | Chạm chân dung khác trong hàng đổi nhân vật sẵn có | Nghề bị khoá vẫn 🔒; chọn nhân vật có nghề khác thì nút của chủ phòng sáng lại và bắt đầu được | e2e hai máy |
| AC-099-9-13 | PD-869 · SPRINT-098 mục 7 | Mọi máy trong phòng đều chơi được mọi nghề đang có trong phòng | Vào phòng | Màn phòng như hiện nay, không có 🔒 nào | e2e |

AC-099-9-10..13 làm ở 1.0.0, trước khi bật cờ (K-260101-13); thay phần «chỉ 🔒» của PD-671, không thêm chữ trên màn. Bé chỉ có một nhân vật: giữ nút mờ và câu đọc; cách gỡ còn lại là máy kia cập nhật (🔄).

### US-099-10 · HUD, hình thật, giảm chuyển động, máy yếu, an toàn trẻ

**Là** bé chưa biết đọc, **con muốn** nhìn hình là biết thú nào đang giúp, **để** không bị rối.

**10 điểm gắn hình** (như Dược Sĩ): 1 thẻ nghề · 2 chân dung HUD · 3 chân dung đội · 4 nút J · 5 popup đòn thường · 6 nút chiêu · 7 đạn / đòn của từng vũ khí · 8 hiệu ứng trúng · 9 hạt hạ quái · 10 màn kết quả.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-10-1 | PD-659 (a) · H-56 | Bản phát hành | Quét 10 điểm ở 667×375 và 932×430 | 10 / 10 hình thật của Gọi Thú; 0 emoji, 0 hình nghề khác | e2e ảnh |
| AC-099-10-2 | SPRINT S99-04 · H-56 | Atlas | Quét clip | Nghề: đứng, chạy, đánh, gọi thú, ngã × 3 vũ khí cho mỗi giới Dom chốt; thú: sói, chim, gấu, thú cây, hổ, cây lớn, thú nhỏ của Còi, 0 thiếu | script |
| AC-099-10-3 | PLAN 3.1 | Vật thú đè lên hình một bé | Vẽ | Vật thú mờ còn 50 % [TẠM] (Dom); bé vẫn thấy mình | ảnh |
| AC-099-10-4 | PLAN 3.1 | Mọi hình thú | Đo | Sói, chim, thú nhỏ ≤ 1 ô; gấu, hổ, cây lớn ≤ 2 × 2 ô [TẠM] (Dom); không che nút và khung HUD | ảnh 667×375 |
| AC-099-10-5 | PLAN 3.1 | Hình thú | Dom, Mia xem | Thú ngầu, dáng anh hùng (giáp, mắt neon), không vẽ kiểu dễ thương (PD-832); đòn cắn không máu, không vết thương; thú tan thành dấu chân sáng, không "chết" | review |
| AC-099-10-6 | luật cứng | Giảm chuyển động bật | Gọi thú | Thú chớp hiện tại đích khung đầu trong ≤ 300 ms, không bay, không nhấp nháy, không rung màn; hiệu lực không đổi | e2e 2 ảnh |
| AC-099-10-7 | PLAN 0.8 | 3 bé Gọi Thú, máy thấp, 667×375 | Gọi thú liên tục 60 s | ≥ 30 fps; hạt / vòng cùng lúc ≤ 60 (gộp khi vượt); kết quả sim không đổi theo cấu hình máy. Phần máy thật làm trước deploy 1.0.3 (G7, PD-964). | bench `BENCH=1 BENCH_N=3` + máy thật |
| AC-099-10-8 | luật cứng | Ô 3 chiêu | Xem 2 cỡ màn | Icon đúng chiêu, nút ≥ 44 px, hồi chiêu hiện như nghề khác, không thêm nút mới | e2e |
| AC-099-10-9 | PD-705 · luật trẻ em | Mọi tên, mô tả, tên đọc của nghề | Quét | 0 chữ "giết"; mô tả chiêu ≤ 12 từ; 0 chat chữ, 0 dữ liệu cá nhân; không tên thú do bé gõ | vitest quét chuỗi + Mia |
| AC-099-10-10 | luật cứng | Co-op | Quét | Không chiêu thú nào đánh, trói, kéo bé khác | vitest |

### US-099-11 · Điều kiện chung

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-099-11-1 | CLAUDE.md | Mọi thẻ code | Trước handoff | `npx vitest run src/sim/golden` và bitparity đạt 100 %; `git diff --stat v0.9.6 -- src/sim/golden` = 0 dòng, ngoại lệ tối đa 1 dòng kiểu dữ liệu vũ khí ở `scenarios.ts` (Jarvis duyệt) | lệnh máy |
| AC-099-11-2 | PD-729 | `cls4` và `elements` tắt | Chạy 5 nghề cũ | Hành vi và số giống 0.9.8 từng bit; không rút thêm `rng` | golden + vitest |
| AC-099-11-3 | CLAUDE.md | Mọi thẻ code | Trước handoff | `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch; `npm run build` sạch | lệnh máy |
| AC-099-11-4 | PD-661 · S99-06 · PD-659 (b) | Bench nghề mới, 5 vùng × ≥ 3 seed, Chromium, 2 vòng | Đo | Từng ngưỡng của S99-06 ghi Đạt / Không đạt. Headless là số chính, mỗi vũ khí mỗi vòng 1 ô Chromium (PD-958); ngưỡng chặn / ghi nhận theo PD-956. | báo cáo Helen |
| AC-099-11-5 | PD-659 (c) | Bot một mình và 3 bé | Chạy ván | Bot gọi thú ≥ 1 lần mỗi ván; 0 ngoại lệ, 0 lượt kẹt | vitest bot |
| AC-099-11-6 | PD-659 (e) | Đổi số hoặc AC trong tệp này | Sửa | Lịch sử liệt kê AC / TC bị kéo theo | review |

## 5. Nguồn ↔ AC (mọi ý của PLAN về Gọi Thú)

| Ý trong PLAN | Mục | AC, hoặc lý do bỏ |
|---|---|---|
| Vai "đánh cùng bạn thú": sói đánh, gấu giữ, thú cây trói, đội "có thêm bạn" | 3, 3.1 | 5-1, 5-9, 5-11, 9-2 |
| Tên, phụ đề "Bạn Của Thú" 🐾 | 3.1 | 1-3 |
| Bé thích đổi thú; mang tối đa 3 thú trong 3 ô chiêu | 3.1 | 5-15 |
| Thú ngầu (giáp, mắt neon), PD-832 | 3.1 | 10-5 |
| Rủi ro thú che tầm nhìn: giới hạn cỡ, mờ khi bé chạm | 3.1 | 10-3, 10-4 |
| Pha 1 thú chớp bằng hành vi có sẵn | 3.1 | 2-1..2-3 |
| Pha 2 thú ở lại, thực thể thật | 3.1 | Bỏ: 1.1 (PD-754). Thú của chiêu ở lại đủ giây: 2-6, 2-10 (PD-746) |
| Hai dòng Sinh Vật + Thực vật, 10 chiêu mốc 10..50, chọn 3 | 0B.2, 3.1 | 5-1..5-16 |
| Dạng a / b / c theo vũ khí | 0B.2 | 5-1, 5-4, 5-9, 5-13; số ở S99-03 |
| Nội tại riêng | 3.1 | Bỏ: không có ở 0.9.9 (PD-740) |
| 3 vũ khí riêng Còi, Trượng, Roi | 0B.1 | 4-1..4-8 |
| Bảng 3.1 chỉ 2 vũ khí (Còi Thú, Trượng Thú) | 3.1 | Thay bằng 3 vũ khí của 0B.1 (SPRINT-098) |
| Vũ khí dùng clip gậy / quyền trượng, Roi vẽ mới | 0B.1 | 10-2; kỹ thuật ở S99-02 |
| Hệ Sinh Vật: màu, icon, họ hình, hiệu ứng, tiếng thú nhỏ | 3.2 | 3-5; âm thanh: dùng âm có sẵn (PD-741) |
| Vòng khắc chế phụ, ▲ / ▽, hệ số ×1,25 / ×0,8 | 3.2 | 3-2..3-4 |
| Phản Ứng Hệ (Ám + Sinh Vật) | 3.3 | Bỏ: 1.0.1 (PD-749) |
| F2 pet đánh | 3.3 | Bỏ: chỉ xét khi xong pha 2 |
| Bộ Bạn Thú Giáp, màu theo nấc chung (PLAN ghi «tím», xem AC-099-7-2, Q-Mia-7), vũ khí của bộ, nguồn rơi | 3.4 | 7-1..7-7 |
| Chấm icon hệ trên thẻ món | 3.4 | Bỏ: PD-694 |
| Thưởng "+ % sát thương hệ" | TECH 2.3 | 7-3 |
| 5 Lối: Bầy Sói, Chim Đánh Dấu, Gấu Gầm Dồn, Dây Lan, Thú Hợp Thể; combo; T4; Độ Thuần Thục; "gợi ý Lối" | 0 | Bỏ: Lối ở 1.1 (PD-729, 752). "Mỗi sói đẻ sói con" giữ ở 5-7 vì là chữ của chiêu |
| 8 chiêu học chéo, gồm Gọi Chim Nhỏ, Gọi Sói Đôi cho nghề cũ | 0B.3 | Bỏ: 1.0.1 (PD-748) |
| Vai đội bằng icon 🐾 / 💚, HUD 6 bé, gợi ý đội hình | 2.4 | Bỏ: thuộc đợt 6 bé, không thuộc 0.9.9 |
| Chọn bé tách nghề, đổi nghề miễn phí ở Làng, Tủ đồ nghề, `look` | 4 | Bỏ: 1.0.0 cùng lúc mở 3 nghề (PD-747); 0.9.9 chọn nghề khi tạo nhân vật (1-5) |
| Nghề khoá trong ván, không ép đội hình | 4.5 | 9-9 |
| Cây "Bầy Bạn Thú" 5 hướng, ngân sách 8 | 5.5 | Thay bằng TP v1.07 16 nút (PD-604..609, 745): 8-1..8-13 |
| Thử Luyện theo mốc | 5.2 | 8-2; dùng cơ chế có sẵn, không viết nhiệm vụ mới |
| Cân bằng, ngưỡng đo | 0.9, 7 | 11-4 |
| Luật an toàn trẻ em | 8 | 10-9, 10-10 |
| Chiêu nhập môn cấp 3 (PD-777) | 7 (PD) | 5-15, 5-17..5-23 |
| Quà mốc, chỉ số, rèn (PD-783 1–3) | BALANCE 7.3 | 7-8..7-12 |
| Sách biến thể thành trang (PD-782, 783 4) | BALANCE 7.2 dòng 1 | 7-15..7-17 |
| Món Gọi Thú không lọt sang nghề khác | K-251231-822 | 7-13, 7-14 |

## 6. Câu hỏi còn mở (làm theo mặc định, không chặn)

| Mã | Hỏi | Ai | Mặc định |
|---|---|---|---|
| H-56 | Hình người Gọi Thú, thú, màu | Harry | chưa chốt: S99-04, 05 chờ |
| Q-Ben-1 | Mã `beastmaster`, 3 mã vũ khí, `SAVE_VERSION` + 1 | Ben | như mục 1, 1-6 |
| Q-Ben-2 | Phần bé thấy đã chốt (PD-746: thú ở lại đủ giây, đứng yên, 2 mỗi bé / 4 mỗi ván). Còn cách làm kỹ thuật: thực thể `Summon` (TECH 2.3) hay hiệu ứng từ hành vi có sẵn | Ben (K-251231-791) | theo Ben, giữ hành vi ở PD-746 |
| Q-Ben-3 | `basicMul`, bán kính của nút Trượng có tác dụng với vũ khí này không (bài PD-596)? | Ben | đổi sang tham số có tác dụng, giữ 8 % |
| Q-Ben-4 | Kéo quái (`pull`), soi bẫy ẩn (G6), đổi chủ phòng (9-8), trần vật thú (2-6: TECH ghi ≤ 4 mỗi ván ở 2.3, ≤ 6 khi ≥ 4 bé ở 2.6) | Ben | như đã ghi |
| Q-Kane-1 | Bảng số 10 chiêu × 3 vũ khí, gồm dạng b / c của 4 chiêu cây chưa mô tả | Kane | S99-03 |
| Q-Kane-2 | Số của Còi (đếm đòn, sát thương thú nhỏ), Trượng (vùng, nhịp), Roi (góc), Bầy Sói (số sói), chiêu chủ của `he1` | Kane | như đã ghi |
| Q-Kane-3 | Số chiêu nhập môn (12 mana, 4,5 s, × 0,85 so dạng a) và `energy` của quà mốc | Kane | như đã ghi, PD-777, PD-783 [TẠM] |
| Q-Ben-5 | Cấp 10 ô K nhận Gọi Sói (không phải Roi Dây)? Tên cờ `cls4Only`, mã 6 mẫu Còi theo vùng | Ben | như AC 5-21, 7-12, 7-13 |
| Q-Mia-6 | Dược Sĩ có vũ khí rơi theo vùng đủ 3 loại × 5 vùng; PD-783 chỉ nêu Còi cho công thức rèn. Trượng Bạn Thú và Roi có mẫu theo vùng không? | Mia | **Đóng (PD-784):** không thêm; 2 loại này rơi qua mẫu của bộ và quà mốc |
| Q-Mia-7 | PLAN 3.4 ghi bộ Bạn Thú Giáp «màu tím», mã dùng nấc màu chung (chỉ nấc Tím mới tím). Giữ theo mã hay đặt tím cho mọi nấc? | Mia | **Đóng (PD-864): giữ nấc màu chung**, không sửa mã |

**Câu đã đóng (PO Mia):** Q-Mia-1 học chéo: 1.0.1 (PD-748). Q-Mia-2 nội tại: không (PD-740). Q-Mia-3 âm thanh: âm có sẵn (PD-741). Q-Mia-4 đổi nghề: 1.0.0, không thuộc 0.9.9 (PD-747). Q-Mia-5: nhận G3, G4, bộ 13 mẫu, +8 %, dấu chim không tăng sát thương (PD-743).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.13 | 2027-01-01 | K-260101-138: PD-958 (AC-099-11-4 headless + 1 ô Chromium mỗi vũ khí mỗi vòng), PD-973 (chữ AC-099-2-9), PD-964 (máy thật của AC-099-10-7 làm ở G7). Số AC không đổi | (PO) Mia |
| v1.12 | 2027-01-01 | K-260101-37: AC-099-6-4 sửa chữ theo PD-883 (pet 25 % công hiện tại, đã gồm đồ và cây); mã không đổi. TC: TC-099-6-5 giữ cách chấm, đóng Q-QC-099-5 (June) | (BA) Celine |
| v1.11 | 2027-01-01 | K-260101-29: AC-099-6-4, 8-6 theo PD-868 (dấu chim +6 % cả đòn pet); +AC-099-9-10..13 theo PD-869 (nút «Bắt đầu» khi phòng có nghề còn khoá). Dòng AC: 114 → 118. TC kéo theo (June): sửa TC-099-6-5 (AC 6-4), TC-099-8-6; thêm ca mới cho AC 9-10..13 (số TC 9-10..12 đã dùng cho ý khác) | (BA) Celine |
| v1.10 | 2027-01-01 | K-251231-992: AC-099-11-1 mốc golden `v0.9.6` (PD-856); đóng Q-Mia-7 (PD-864). TC kéo theo: 11-1 | (PO) Mia |
| v1.09 | 2027-01-01 | K-251231-926: sửa chữ 5 AC cho khớp PD và mã `3f806966`: 1-7 (PD-775, 786), 2-1 (đo từ lúc nhả chiêu, TECH-099), 2-6 (Rừng Thú ngoài trần), 7-2 (nấc màu chung, thêm Q-Mia-7), 7-17 (PD-790: sách cũ đổi thành trang). Không thêm AC, không sửa mã. TC kéo theo (chưa có TC US-099): 1-7, 2-1, 2-6 (và 9-7), 7-2, 7-17 | (BA) Celine |
| v1.08 | 2027-01-01 | K-251231-971: AC-099-2-3 `power_shot` → `beast_rush`; AC-099-5-18 hồi thực 4,05 s (thay 4,4 / 4,5); 5-17 ghi rõ hồi gốc; thêm bảng dẫn chứng mã và bảng số GT-6 mượn (TẠM, chờ Mia). TC kéo theo (S99-07): 2-3, 5-18 | (BA) Kane |
| v1.07 | 2027-01-01 | K-251231-951: AC-099-4-5 theo mã (PD-847); +AC-099-7-18 (PD-848). TC kéo theo: 4-5, 7-18 | (PO) Mia |
| v1.06 | 2027-01-01 | K-251231-942: AC-099-8-10 Roi Hoa hồi cả bé cầm Roi (PD-835). TC kéo theo: 8-10 | (PO) Mia |
| v1.05 | 2027-01-01 | K-251231-932: sửa AC-099-10-5 và bảng đối chiếu, bỏ «dễ thương» (PD-832). TC kéo theo: 10-5 | (PO) Mia |
| v1.04 | 2027-01-01 | K-251231-920: AC-099-8-10 Roi Trói 1,0 → 0,6 s (PD-823). TC kéo theo: 8-10 | (PO) Mia |
| v1.03 | 2026-12-31 | K-251231-830: PO duyệt; AC-099-9-6 đổi `hello.f` → `hello.x`; đóng Q-Mia-6 (PD-784). TC kéo theo: 9-6 | (PO) Mia |
| v1.02 | 2026-12-31 | K-251231-822 (S99-13): thêm chiêu «Gọi Sói · Nhập môn» (PD-777: 5-17..5-23), quà mốc / `energy` / rèn (PD-783: 7-8..7-12), khoá món `cls4Only` (7-13, 7-14), sách thành trang (PD-782: 7-15..7-17); sửa AC 3-1, 5-15, 9-1, mục 0, từ điển, bảng nguồn. TC kéo theo (S99-07, chưa viết): 17 AC mới và 3-1, 5-15, 9-1 | (BA) Celine |
| v1.01 | 2026-12-31 | K-251231-799: đóng Q-Mia-1..5 (PD-740, 741, 743, 747, 748); áp PD-744..746, 752, 754; thêm AC 2-10; sửa AC 2-6, 5-6, 7-1, 7-3, G3, G4, mục 0, bảng nguồn. TC kéo theo: chưa có TC (S99-07) | (BA) Celine |
| v1.00 | 2026-12-31 | K-251231-789 (S99-01): tạo mới | (BA) Celine |
