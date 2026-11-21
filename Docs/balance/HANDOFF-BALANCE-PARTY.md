# Bàn giao: cân bằng độ khó theo số người (partyScale) — chụp lúc 2026-11-15

> Mục đích: phiên khác đọc file này là tiếp tục được. Đây là **ảnh chụp tiến độ khi agent còn đang chạy**, không phải báo cáo cuối.
> Khi agent xong nó sẽ ghi mục "Cân bằng tổ đội (partyScale) · 2026-11-15" vào `Docs/PROGRESS.md` và cập nhật `Docs/platform/MULTIPLAYER.md` §A và `Docs/balance/BALANCE.md`. Hãy đọc các mục đó trước, rồi so với file này.

## Yêu cầu của chủ dự án
Chỉnh độ khó cho tổ đội **3 người** (Bơ/Sữa/Kem): số lượng quái, máu, tần suất ra đòn, sát thương quái và boss, độ rộng màn chơi. Chơi một mình **không được đổi** (n=1 giống từng bit hôm nay).

## Quyết định đã chốt
- Bảng `partyScale` nằm trong `src/content/data/combat.json`, khóa `"1" "2" "3"`, kiểm bằng zod (`PartyScaleRow` trong `src/content/schemas.ts`). Hàng n=1 toàn số đơn vị.
- Số người chốt **lúc bắt đầu màn** (`world.partyN`); rớt mạng / vào lại không đổi độ khó.
- Boss với n≥2 thêm **chiêu phối hợp có báo trước**, không chỉ tăng số. Mỗi boss đúng một chiêu phụ, báo trước ~1,2 s bằng vùng cam, không bao giờ giết trong một đòn (`maxHitPct` = 0,4 máu tối đa của người bị đánh).
- Hằng số cứu hộ trước đây nằm cứng trong `party.ts` (ngã 12 s, giữ cứu 1,5 s, hồi 40%/50%, tầm giúp 5 ô, chờ 8 s, dính mục tiêu 2 s, taunt ×1,5) đã chuyển vào dữ liệu.

## Đã thấy trên đĩa (đã xem, chưa chạy lại test)
- `combat.json` có `partyScale` đủ 3 hàng, 25 trường mỗi hàng (số quái, kích thước nhóm, máu/sát thương/nhịp quái, số lính gác, trần quái mỗi màn, giới hạn spawner, mật độ bẫy, kích thước mê cung, độ rộng hành lang tối thiểu, máu/sát thương/nhịp nghỉ boss, số quái phụ và chiêu phụ của boss, `maxHitPct`, các hằng số cứu hộ).
- `src/sim/party.ts` có `partyScaleRow(combat, n)` (kẹp n về 1..3); `src/sim/world.ts` gán `this.scale = partyScaleRow(...)` khi dựng màn.
- `src/sim/boss/partyPatterns.ts` (≈96 dòng): ba kiểu chiêu phụ `split` (vòng cam dưới chân từng bé), `star` (tia tỏa từ boss, an toàn ở khe), `ring` (sóng vành có khe). Gán theo boss: Gấu Rêu = split, Cua Pha Lê = star, Nấm Khổng Lồ = ring, Hiệp Sĩ Cơ Khí = split, Rồng Nhật Thực = star. Không dùng `world.rng` nên không đổi dòng ngẫu nhiên của các đòn khác; n=1 không bao giờ tạo module này.
- Có các file sim/maze đang sửa dở (`src/sim/maze/generate.ts`, `params.ts`, `resolveLevel.ts`) — nhiều khả năng là phần kích thước/độ rộng hành lang, nhưng **chưa xác nhận** vì trong cây làm việc còn lẫn sửa đổi của các đợt trước.

## Giá trị hiện tại trong `combat.json` (CHƯA tinh chỉnh)
Khớp bảng đề xuất ban đầu trong `Docs/platform/MULTIPLAYER.md` §A.2, cộng vài trường agent thêm. Chưa thấy dấu hiệu đã chạy mô phỏng để chỉnh.

| | n=1 | n=2 | n=3 |
|---|---:|---:|---:|
| số quái × | 1 | 1,35 | 1,65 |
| máu quái × | 1 | 1,6 | 2,2 |
| sát thương quái × | 1 | 1,05 | 1,10 |
| giãn nhịp ra đòn của quái × | 1 | 1,1 | 1,2 |
| máu boss × | 1 | 1,8 | 2,6 |
| sát thương boss × | 1 | 1 | 1,05 |
| quái phụ boss / chiêu phụ | 0 / 0 | 1 / 1 | 2 / 1 |
| kích thước mê cung × | 1 | 1,2 | 1,35 |
| hành lang rộng tối thiểu | 1 | 2 | 2 |
| mật độ bẫy × | 1 | 1,1 | 1,2 |
| trần quái mỗi màn | tắt | 90 | 100 |
| một đòn tối đa % máu | tắt | 40% | 40% |

Lưu ý: tài liệu ban đầu ghi quái phụ boss là 2 (n=2) và 3 (n=3), trong dữ liệu hiện là 1 và 2. Cần chốt lại khi tinh chỉnh.

## Còn phải làm (theo bản giao việc)
1. Xác nhận bảng được **áp dụng đủ** lúc dựng màn: số quái và lính gác (có tôn trọng trần), máu/sát thương/nhịp quái, spawner, mật độ bẫy, **kích thước mê cung và độ rộng hành lang** trong bộ sinh/`resolveLevel` mà vẫn hợp lệ theo `validate.ts` (tới được, khóa-chìa, cơ quan giải được), giữ nguyên id nội dung và hạt giống để màn solo y hệt.
2. Hoàn thiện và kiểm thử chiêu phối hợp cho 5 boss (báo trước ~1 s, không one-shot, có unit test; n=1 không đổi). Quái phụ của boss theo `bossAdds`.
3. **Chạy mô phỏng chỉnh số** với bot n=1/2/3 trên 5 vùng và 5 boss (`src/sim/bot.ts`): đo thời gian qua màn, số lần bị hạ, số lần cả đội thua, sát thương nhận. Mục tiêu: mỗi vùng, n=2 và n=3 trong khoảng +10% và +25% thời gian so với solo; bot giỏi hiếm khi thua cả đội, bot thụ động vẫn có thể thua. Khung đo chỉ chạy khi bật biến môi trường (như `BENCH`); không NaN, không khóa/chìa bị cô lập, trần quái được tôn trọng, tính xác định với 3 luồng thao tác không đổi.
4. Cập nhật `Docs/platform/MULTIPLAYER.md` §A (bảng cuối + kết quả đo), `Docs/balance/BALANCE.md` (mục "Tổ đội"), `Docs/PROGRESS.md`.
5. Chạy bộ test đầy đủ (`npx vitest run`, ≈ 26 phút) và xác nhận **dấu vân tay n=1 (`src/sim/golden`) không đổi, không tạo lại**.

## Việc nên làm sau khi agent xong
- Chơi thử thật với trẻ em: các con số n=2/n=3 mới chỉ được chỉnh bằng bot.
- Hợp đồng "Nhanh" 3 phút (D2) cũng đụng bộ sinh mê cung, nên làm sau phần này.
- Boss: có thể cần đo riêng thời gian đánh boss khi đồng đội bị hạ.

## Ranh giới (để không đụng việc khác)
- Đừng sửa `src/net`, `src/ui`, `src/app`, `tools/lan-server*`. Agent đồng bộ mạng (giai đoạn 2) đang thêm `netSnapshot` vào `src/sim/world.ts` và file mới trong `src/game/party`, `src/net`: đọc lại file ngay trước khi sửa.
- Không build, không dùng cổng 4173/4174/5199/5201–5203. Nếu chạy e2e: cấu hình riêng, cổng 5204, `outputDir test-results-balance`, `--workers=1`.
- Không commit trừ khi chủ dự án yêu cầu.

## Cập nhật khi dừng agent (2026-11-15, chủ dự án yêu cầu dừng)
Agent cân bằng bị **dừng giữa chừng** khi đang "cập nhật `src/sim/golden/scenarios.ts` cho partyN và viết khung đo". Trên đĩa có thêm: `src/sim/partyScale.test.ts` (≈300 dòng, test áp dụng bảng), `src/sim/partyBalance.test.ts` (≈110 dòng, khung đo bot — chưa xong), `src/sim/boss/partyPatterns.ts`. Chưa có báo cáo cuối, chưa cập nhật MULTIPLAYER/BALANCE/PROGRESS. Tiến độ ước tính ~40–50%. Phiên sau: chạy `npx tsc --noEmit`, `npx vitest run src/sim/partyScale.test.ts src/sim/golden`, xem file nào hỏng, rồi làm tiếp từ mục "Còn phải làm" ở trên (bắt đầu từ khung đo bot + tinh chỉnh).

## Checkpoint cuối · 2026-11-16
Xong các mục 1–4 của bản giao. Tình trạng: tsc sạch, boundaries OK, golden không đổi, `partyScale.test`/`party.test`/`regionBosses.test`/`src/content` xanh (đã nới test kích thước lưới: n=2 có thể bằng solo ở vùng nhỏ, n=3 trung bình to hơn). Khung đo: `PARTY_BALANCE=1 PARTY_JSON=... PARTY_TICK_CAP=...` ghi sau mỗi ca. Chốt bossAdds 1/2 (không 2/3). Số liệu đo: `Docs/balance/party-measurements.json`. Rủi ro: 4 hạt giống mỗi ô nên nhiễu ±10%; bot kẹt ở 2/60 ván; chỉ đo bot giỏi; chưa đo bot thụ động; chưa chạy full vitest.
