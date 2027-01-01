Phiên bản: v1.00 · 2026-12-30

# EST-POST10 · Ước công kỹ thuật 10 ý sau 1.0

Thẻ K-251230-524 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, không đổi code / test / golden.
Nguồn (đọc 30/12/2026, nhánh `origin/docs/us-093` @ 52b88589): `Docs/product/FUN-IDEAS-POST10.md` v1.01 (Mia) · PD-630..633 (`Docs/product/PO-DECISIONS.md` v1.62) · `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.04 §7.3 (G8). Mã đọc bằng grep có mục tiêu, đường dẫn ghi trong từng mục.
Đơn vị: **agent-ngày** (1 agent, 1 ngày, gồm test của chính thẻ + tự soát), làm tròn 0,5. Dev = FE + BE/sim; Designer = ảnh, icon, khung; QC = viết TC + chạy.
Cột «Sim / golden / giao thức»: **0** = không chạm; **sim-cờ** = chạm `src/sim` sau cờ, golden phải 0 khác biệt; **cờ f** = thêm cờ trong `hello.f`, `PROTOCOL_VERSION` giữ nguyên (6 / 7).

## 1. Kết quả chính (đọc 30 giây)
- **Tổng 10 ý ≈ Dev 52,5 · Designer 24,5 · QC 20** agent-ngày (chưa đệm; cộng 15 % đệm tích hợp ⇒ Dev ≈ 60).
- **Không ý nào cần đổi `PROTOCOL_VERSION` hay tạo lại golden** nếu làm sau cờ đúng cách (mục 4). 5 ý chạm sim sau cờ: Giữ Cổng, Kho Báu, Cưỡi Thú, Bé Hoá Boss, Thời Tiết.
- **Chọn chế độ khi tạo phòng (1.0.1): Dev 3.** Thẻ phòng relay **không cần** thêm trường chế độ / map ở 1.0.1. Nhưng **không được thêm giá trị mới vào `pick.m`** (máy cũ bỏ cả tin), phải dùng trường mới + cờ f (mục 2.3).
- **Giữ Cổng (1.0.2): Dev 10 nếu tự làm động cơ, 5,5 nếu Giữ Đèn đã có động cơ.** G8 Giữ Đèn **chưa có dòng code nào** trên nhánh này (mục 3.1), nên câu «Giữ Đèn ra 1.0.0 đã có cờ» ở PD-631 cần PO kiểm lại.
- Thứ tự bản của Mia **không vướng phụ thuộc chặn**; chỉ đề xuất 2 điều chỉnh nhỏ (mục 6).

## 2. (1) Chọn chế độ khi tạo phòng · bản 1.0.1 · ước kỹ

### 2.1 Hiện trạng (đọc code)
- `src/ui/lobby.tsx:232` `CreateRoom({ onCreate, onCancel })`: chỉ 🔓 / 🔒 + bàn phím PIN 4 số, rồi gọi `onCreate(pin?)`.
- `src/net/session.ts:497` `create(pin?)` gửi `{ t:'create', pin?, max? }`; relay `tools/relay/core.mjs:351` dựng phòng và **chỉ chép trường nó biết** (`pin`, `max`); trường lạ bị bỏ qua.
- Chế độ chọn TRONG phòng: `lobby.tsx:586` `useState<'s'|'f'>('f')`, nút 📜 / 🌀 ở `:991–993`, gửi qua `s.setPick(region, lv, m, d)` (`session.ts:325`) = tin app `pick` với `m: z.enum(['s','f']).optional()` (`protocol.ts:199`). Khách theo chế độ của đội trưởng qua `roomNow.picks[host].m`.
- Thẻ phòng `RoomCard` (`protocol.ts:282`) có `code, host, n, max, full, r?, p?, lk?`; relay `roomList()` (`core.mjs:589`) dựng thẻ, `r` = bản đồ ván đang chơi (lấy từ `lock.r`).

### 2.2 Trả lời: thẻ phòng relay có cần thêm trường chế độ / map không?
**Không cần ở 1.0.1.** Chế độ là việc của đội trưởng (host): chọn lúc tạo phòng thì giữ ở máy host, sau `created` gửi ngay bằng `pick` như hiện nay; khách vào phòng nhận `pick` như cũ. Relay không đọc chế độ ⇒ **không phải triển khai lại relay**, `PROTOCOL_VERSION` giữ nguyên.
Chỉ cần thêm trường vào thẻ phòng nếu PO muốn **danh sách phòng ở sảnh hiện chế độ trước khi vào** (bé chọn phòng «Giữ Cổng» từ ngoài). Khi đó: `create.md` (chuỗi ≤ 12, tuỳ chọn) + `RoomCard.md` tuỳ chọn; máy khách cũ dùng `z.object` không strict nên bỏ trường lạ, relay cũ bỏ `create.md`. Phải triển khai relay trước bản app. **+0,5 Dev**, đề xuất đi cùng Giữ Cổng (1.0.2), không ở 1.0.1.

### 2.3 Bẫy tương thích phải tránh
`pick.m` là `z.enum(['s','f'])`. Nếu thêm `'g'` (Giữ Cổng) hay `'q'` (Đố Vui) vào enum, máy bản cũ gặp `AppMsg.safeParse` lỗi ⇒ `parseAppMsg` trả `null` ⇒ **bỏ cả tin `pick`** ⇒ khách cũ mất cả bản đồ của đội trưởng, không chỉ chế độ. Cách đúng (giống `COOP_FLAG` / `ENG_FLAG`):
1. Giữ `m: 's'|'f'` cho 2 chế độ cũ (máy cũ vẫn hiểu).
2. Chế độ mới đi trong trường mới `md` (chuỗi id chế độ, tuỳ chọn) của `pick`.
3. Cờ `modes` trong `hello.f` (`hello.f` ≤ 8 cờ, đang dùng 5). Đội trưởng chỉ bật được thẻ chế độ mới khi mọi ghế có cờ; thiếu thì thẻ mờ kèm icon ⏳ (không chữ).

### 2.4 Việc và ước
| Việc | Tệp | Vai | A-ngày |
|---|---|---|---|
| Danh sách chế độ dạng dữ liệu (id, icon, ảnh, cờ app, có cần tổ, có ra mắt chưa); thêm chế độ = thêm 1 dòng | `src/content/data/` (tệp mới) + schema | Dev | 0,5 |
| `CreateRoom` 2 bước: (1) lưới thẻ chế độ ≤ 4 thẻ/trang, lật trang ngang; (2) 🔓/🔒 + PIN như cũ. Không cuộn dọc 667×375, 932×430 | `src/ui/lobby.tsx`, css | Dev | 1,5 |
| Truyền chế độ từ `onCreate` vào state phòng; 📜/🌀 trong phòng giữ hành vi, khởi đầu theo lựa chọn lúc tạo; `md` + cờ `modes`; test net (2 máy mới, máy mới + máy cũ) | `lobby.tsx`, `session.ts`, `protocol.ts`, `src/net/*.test.ts` | Dev | 1,0 |
| Ảnh minh hoạ 3 thẻ (Cốt truyện, Tự do, Đố Vui) + khung thẻ + icon «chưa mở» | `public/ui/modes/` | Designer | 1,5 |
| TC: 2 cỡ màn, cờ tắt = y như 0.9.x, máy cũ vào phòng có chế độ mới, nút ≥ 44 px | `Docs/qa/` | QC | 1,5 |
**Tổng: Dev 3 · Designer 1,5 · QC 1,5.** Sim 0 · golden 0 · giao thức: cờ f + trường `md` tuỳ chọn, `PROTOCOL_VERSION` giữ nguyên.
Rủi ro chính: lưới thẻ + PIN cùng một màn không vừa 667×375 ⇒ phải tách 2 bước (đã tính). Phụ thuộc: ảnh của Designer (có thể ra trước với icon to, ảnh thay sau). Mỗi chế độ mới về sau: +0,5 Designer (ảnh thẻ), Dev ≈ 0 (1 dòng dữ liệu).

## 3. (2) Giữ Cổng · bản 1.0.2 · ước kỹ

### 3.1 Hiện trạng (đọc code)
Đã có (dùng lại được):
- Quái theo đợt kề cổng: bước `st_defeat` có `waves` / `lanes` / `rotate` (`src/sim/quests.ts:277–297`, US-M4GEAR-20): quái đứng ở ô kề cổng, đợt sau chỉ xuất hiện khi đợt trước bị hạ hết (`src/sim/world.ts:1484–1506`, phát `bossFx 'gate_wave'`).
- `spawner` (cổng sinh quái, `world.ts:1400`, `spawnerState`), `elite` (`world.ts:385`, luật tinh anh), `light` (cột đèn tương tác, `quests.ts:140`), `partyScale` / `partyCreepMul` cho 1–6 bé, level dựng từ chữ `parseAsciiLevel` (map vẽ tay, không sinh ngẫu nhiên).
Chưa có (cả Giữ Đèn G8 lẫn Giữ Cổng đều cần):
- **Thực thể mục tiêu có máu** (Đèn Trụ / Cổng) và thanh sáng; grep 30/12 không thấy `lamp`, `objective` hay vật có máu nào trong `src/sim`.
- **Quái nhắm mục tiêu**: `pickTarget` (`world.ts:601`) chỉ trả `Hero`; quái đợt hiện đặt `aggro = true` để kéo về phía bé, không về phía cổng.
- **Điều kiện thua** «cổng tối, thử lại» không mất đồ (khác hồi sinh bé hiện có), pha chuẩn bị chọn chỗ đứng trước mỗi đợt, máu cổng trong ảnh `snap` cho khách.
⇒ G8 Giữ Đèn (ước gốc L 9–12, `GAMEPLAY-NEXT-TECH.md` §7.3, đề xuất «sau 1.0») **chưa được làm**; chỉ có nhiệm vụ đội «Hai Đèn» với danh hiệu `title:giu_den` (PD-615), không phải chế độ G8.

### 3.2 Gộp hay tách với Giữ Đèn
Khoảng 70 % việc là chung (mục tiêu có máu, quái nhắm mục tiêu, thua, đợt, ảnh `snap`). **Động cơ phải làm một lần; map tách được bằng dữ liệu** — khớp PD-631 (tách map, chung động cơ). Gộp hẳn thành một map không rẻ hơn rõ rệt (chỉ đỡ ≈ 1 ngày level + 0,5 cân bằng), nên **không đề xuất gộp**.
Điều PO cần chốt (ghi PD): **bản nào trả tiền động cơ.**
- (A) Giữ Đèn vẫn ra ở 1.0.0 ⇒ động cơ có sẵn, Giữ Cổng 1.0.2 = **Dev 5,5**.
- (B) Giữ Đèn chưa có thẻ / trượt khỏi 1.0.0 ⇒ Giữ Cổng 1.0.2 làm động cơ = **Dev 10**; Giữ Đèn thành map thứ hai sau đó = **Dev 3**.
Ben khuyên (B) nếu 1.0.0 đang chật: tổng hai chế độ 13 thay vì ≈ 20 nếu mỗi map tự làm.

### 3.3 Việc và ước (phương án B: tự làm động cơ)
| Việc | Tệp | Vai | A-ngày |
|---|---|---|---|
| Thực thể mục tiêu có máu trong `World` (vị trí, máu, bị quái đánh); chỉ tồn tại khi level khai báo ⇒ level cũ không chạy nhánh mới | `src/sim/world.ts`, `level.ts`, test | Dev | 1,5 |
| Quái đợt nhắm mục tiêu: nhánh riêng trước `pickTarget` khi có mục tiêu và bé không ở gần; giữ nguyên đường cũ | `world.ts`, `enemy.ts`, test bitparity | Dev | 1,5 |
| Thua / thắng: cổng tối ⇒ màn «thử lại» giữ nguyên đồ; hết đợt cuối còn sáng ⇒ thắng, thưởng cố định | `world.ts`, `src/app`, `victory.tsx` | Dev | 1,0 |
| Pha chuẩn bị: hẹn giờ đợt dừng tới khi mọi bé đứng vào ô vai (🛡 ⚔️ 💚) hoặc chạm ▶; không ép vai | `quests.ts` / `world.ts`, HUD | Dev | 1,5 |
| Map Giữ Cổng (chữ ASCII) + 3–4 đợt + boss nhỏ cuối (quái / boss có sẵn) | `src/content/data/` | Dev | 1,0 |
| Ảnh `snap` thêm máu cổng (trường tuỳ chọn) + cờ f `gate`; khách vẽ thanh | `protocol.ts`, `src/party/*` | Dev | 1,0 |
| HUD thanh sáng cổng, icon đợt, ô vai, thẻ chế độ trong danh sách mục 2 | `HudScene.ts`, `lobby.tsx` | Dev | 1,0 |
| Cân bằng 1 / 2 / 3 / 6 bé bằng probe sim (mỗi cỡ tổ ≥ 10 ván, thắng 60–85 %) | probe vitest, `partyScale` | Dev | 1,5 |
| Tile cổng 3 trạng thái (sáng / mờ / tối), icon 4 đợt + boss, ô vai, ảnh thẻ chế độ | `public/` | Designer | 2,5 |
| TC: một mình, 2–3 bé, 6 bé, thua / thử lại, máy cũ không chọn được, cờ tắt | `Docs/qa/` | QC | 3,0 |
**Tổng (B): Dev 10 · Designer 2,5 · QC 3.** Phương án (A): Dev 5,5 (bỏ 3 dòng đầu + nửa dòng `snap`).
Sim / golden / giao thức: **sim-cờ** (nhánh mới chỉ chạy khi level có mục tiêu; `npx vitest run src/sim/golden` + bitparity phải 0 khác biệt) · cờ f `gate`, `PROTOCOL_VERSION` giữ nguyên.
Rủi ro chính: (1) đổi đường chọn mục tiêu của quái là chỗ nóng nhất của sim; nếu nhánh mới chạm RNG chung hay thứ tự quái thì lệch bit ⇒ bắt buộc chỉ rẽ nhánh khi có mục tiêu, có test bitparity. (2) «Cổng phụ tự giữ» khi chơi một mình (FUN-IDEAS §2) hiểu là **ít quái hơn theo `partyScale`**, không làm bạn đồng hành AI; nếu PO muốn cổng phụ thật thì +2 Dev. (3) Cân bằng 6 bé phụ thuộc ván đội 1.0.0.
Phụ thuộc: mục 2 (danh sách chế độ) trước; quyết định A/B của PO; ván đội 6 bé (1.0.0) cho dòng cân bằng 6 bé.

## 4. 8 ý còn lại · ước sơ bộ (độ tin cậy 50–60 %, chưa có mô tả dài)
| Bản | Ý | Dev | Des | QC | Sim / golden / giao thức | Rủi ro chính | Phụ thuộc |
|---|---|---|---|---|---|---|---|
| 1.1 | Bản Đồ Kho Báu (ghép mảnh) | 5 | 2 | 2 | sim-cờ (rương đặt sau khi sinh mê cung, vị trí từ hash seed riêng, không rút RNG sim) · cờ f nếu rương chung tổ | Bảng thưởng `loot.treasure` hiện có **xác suất** (`rarityWeights`) ⇒ vi phạm PD-629; phải bảng thưởng cố định mới | Cách đặt vật sau sinh mê cung (làm chung với Đom Đóm Vàng) |
| 1.1 | Đom Đóm Vàng | 2,5 | 1 | 1 | 0 (vị trí suy từ id màn / seed, nhặt ở lớp scene theo vị trí bé, lưu save) · giao thức 0 (mỗi máy tự nhặt) | Mê cung tự do sinh ngẫu nhiên ⇒ «cố định theo màn» chỉ đúng với màn cốt truyện; tự do dùng hash seed | Dùng lại hệ Ba Đom Đóm (`src/app/fireflies.ts`, `fireflyCard.tsx`) |
| 1.2 | Cưỡi Thú | 6 | 5 | 2,5 | sim-cờ (tốc độ bé, va chạm) · cờ f + trường `snap` tuỳ chọn | Tốc độ phá cân bằng và kẹt tường; vẽ nhiều: 3 bé × thú × 4 hướng | Pet đi nhặt (1.0.3, dùng chung thực thể thú); đo cân bằng 1.0 |
| 1.2 | Lễ Hội đèn lồng (giữ mãi) | 2,5 | 3 | 1 | 0 nếu chỉ trang trí ở lớp vẽ; **không đặt vật vào level `village` của sim** (như §7.3 GAMEPLAY-NEXT-TECH) | Lỡ đặt vật vào level sim ⇒ đụng golden làng | Không |
| 1.2 | Chụp Ảnh Tổ | 1,5 | 0,5 | 1 | 0 · giao thức 0 (roster đã có `cls`, `g`) | Lưu ảnh trên Safari iOS khác Android; chỉ tải về máy, không chia sẻ | Dùng lại thẻ kỷ niệm 📸 `src/ui/memoryCard.ts` (canvas PNG cục bộ, đang vẽ 1 bé) |
| 1.3 | Bé Hoá Boss | 9 | 4 | 3 | sim-cờ (bé mang hình / kit / hitbox boss) · cờ f | **Chưa rõ bé-boss đánh ai**: nếu đánh tổ của bạn thì là PvP (cấm); PO cần định nghĩa trước khi ước lại (độ tin cậy 40 %) | Boss chia vai mọi vùng |
| 1.3 | Thời Tiết Đổi Trận | 5 | 2 | 2 | sim-cờ (`WorldOptions` mới, vắng = như cũ; sương = tầm nhìn, mưa = vùng chậm có sẵn) · cờ f + `StartInfo` tuỳ chọn | Chọn thời tiết không được rút RNG sim (lệch bit n=1); tầm nhìn là sim nên khách phải nhận cùng thời tiết | Không |
| 1.3 | Mê Cung Tự Xây | 8 | 3 | 3 | 0 (chơi bằng `parseAsciiLevel` có sẵn) · giao thức 0 (chỉ máy mình) | Trình xây chạm trên điện thoại ngang cho bé chưa biết đọc, không cuộn dọc; kiểm có đường tới lối ra | Danh sách chế độ (mục 2) |

## 5. Tổng theo bản
| Bản | Ý (đã có ước cũ ghi trong ngoặc) | Dev | Des | QC |
|---|---|---|---|---|
| 1.0.1 | Chọn chế độ 3 (+ Đố Vui 2) | 3 (5) | 1,5 | 1,5 |
| 1.0.2 | Giữ Cổng (B) / (A) | 10 / 5,5 | 2,5 | 3 |
| 1.0.3 | (Pet đi nhặt 4 + Truyện tranh 1) | — | — | — |
| 1.1 | Kho Báu + Đom Đóm Vàng | 7,5 | 3 | 3 |
| 1.2 | Cưỡi Thú + Lễ Hội + Chụp Ảnh Tổ | 10 | 8,5 | 4,5 |
| 1.3 | Bé Hoá Boss + Thời Tiết + Tự Xây | 22 | 9 | 8 |
| **10 ý** | | **52,5** | **24,5** | **20** |

## 6. Thứ tự bản 1.0.1 → 1.3: đề xuất
Không có phụ thuộc kỹ thuật nào buộc đổi bản. Hai điều chỉnh nhỏ (PO quyết, ghi PD):
1. **Trong 1.1: Đom Đóm Vàng làm trước Kho Báu.** Cả hai cần «đặt vật sau khi sinh mê cung, không rút RNG sim»; làm ở ý nhỏ trước, Kho Báu dùng lại.
2. **Giữ Cổng 1.0.2 phụ thuộc quyết định A/B (mục 3.2).** Nếu Giữ Đèn không chắc có ở 1.0.0 thì ghi rõ Giữ Cổng trả động cơ (Dev 10), 1.0.2 nặng hơn cỡ TẠM L; Giữ Đèn thành map thứ hai (Dev 3) xếp ngay sau.
Ghi thêm (không đổi bản): Bé Hoá Boss cần PO định nghĩa «không PvP» trước khi ước lại; thẻ phòng có chế độ (`RoomCard.md`, +0,5) nên đi cùng Giữ Cổng.

## Tư duy phía sau
Nguồn: FUN-IDEAS-POST10 v1.01 + PD-630..633 (30/12) + grep `src/` tại 52b88589 (`lobby.tsx`, `session.ts`, `protocol.ts`, `tools/relay/core.mjs`, `world.ts`, `quests.ts`, `memoryCard.ts`, `fireflies.ts`, `loot.json`). Lựa chọn: ước 2 mục đầu theo tệp thật; 8 ý còn lại ước theo chỗ dùng lại được trong code. Vì sao `md` thay vì mở rộng `pick.m`: zod enum ở máy cũ làm hỏng cả tin. Giả định: 1 agent-ngày ≈ một thẻ S gồm test; «cổng phụ tự giữ» = ít quái hơn; ảnh vẽ theo khuôn hiện có. Độ tin cậy: mục 2 cao (80 %), mục 3 trung bình (65 %, phụ thuộc A/B), mục 4 thấp–trung bình (50–60 %; Bé Hoá Boss 40 %). Mindset: DV3 (không tin máy khách cũ đã lọc), DV7 (tương thích máy / relay cũ), DV8 (nêu rõ chỗ G8 chưa có).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: ước 10 ý sau 1.0 (Dev 52,5 · Des 24,5 · QC 20); Chọn chế độ Dev 3, relay không cần trường mới ở 1.0.1, bẫy `pick.m` enum; Giữ Cổng Dev 10 / 5,5 theo A/B vì G8 chưa có code; 2 đề xuất thứ tự; thẻ K-251230-524 | (Tech Lead) Ben (TL-1) |
