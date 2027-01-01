# REVIEW-DUOC-SI-C12 · Soát độc lập Dược Sĩ trước khi gộp (HUD, bot, độc, 💤, cây, đồ, tốc chạy)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-743

Nguồn: `ebdb6401..cc835c63` và `1f930254` (Justin, K-727) trên `origin/feat/duoc-si-097`. Tiêu chí: `US-097-DUOC-SI.md` v1.12, `TECH-DUOC-SI-097.md` v1.05, bảng số v1.07, PD-687..697. Mọi `tệp:dòng` theo `1f930254`. Chỉ báo lỗi, không sửa mã. Không soát nhánh Giáp và hình Dom đẩy sau `1f930254`.

## Kết luận: **Gộp được `1f930254` (gồm `cc835c63`) vào `release/0.9.7`**
- **Không xung đột.** `release/0.9.7` (`69cf6eb8`) là tổ tiên của `1f930254`; thử trong worktree tạm: `git merge --ff-only` chạy thẳng.
- Không có lỗi Cao hay Trung. 7 điểm Thấp, không điểm nào chặn gộp.
- Ba nghề cũ và Sát Thủ: ván mô phỏng giống `v0.9.6` ở mọi tổ hợp đã đo.
- Kết luận dựa trên vitest và đọc mã. Chưa mở trình duyệt, chưa chạy e2e, chưa chạy hai máy thật.

## Lệnh kiểm
| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit`, `node tools/check-boundaries.mjs` (ở `cc835c63` và `1f930254`) | exit 0; `boundaries: OK` |
| `npx vitest run` 24 tệp đích ở `cc835c63` | **298 / 298 đạt** |
| `npx vitest run` link, predict, alchemistBuff, buffs, netSnapshotAlch, golden ở `1f930254` | **117 đạt / 0 đỏ / 3 bỏ qua** |
| `git diff --stat v0.9.6 1f930254 -- src/sim/golden` | chỉ `scenarios.ts` +1 / −1 (đã biết từ C1); `*.json` 0 dòng |
| So với mã `v0.9.6` | bảng dưới |
| 18 đột biến (bản chép riêng) | 13 bị bắt, 5 lọt |

### So nghề cũ với `v0.9.6` (cùng một tệp đo chạy ở hai bản)
| Đo gì | Kết quả |
|---|---|
| 18 ván bot 3 bé × 600 khung (Hộ vệ / Pháp sư / Sát Thủ đi đầu; Rừng, Đầm Lầy, boss Rừng; có và không 👟), ở `1f930254` | Trạng thái **18 / 18** giống từng khung. Ảnh mạng 12 / 12 ván mê cung giống từng byte; ván boss chỉ thêm 5 khoá `poison*` = 0 ở ảnh đầu (có từ C3) |
| Tung từng chiêu của 4 nghề (gồm chiêu phụ của cây) vào 5 quái, 180 khung, kèm ảnh mạng (ở `cc835c63`) | 4 / 4 giống |
| Quà mốc 3 nghề cũ × mọi vũ khí × mọi mốc | giống |
| Rơi đồ, rơi theo vùng, chọn mẫu, cửa hàng, rương chọn 1, cho 4 nghề (ở `cc835c63`; `1f930254` không đụng dữ liệu) | giống; 0 / 680 lần rơi ra đồ Dược Sĩ cho mỗi nghề |
| Khác biệt có chủ ý | Sát Thủ có thêm vũ khí Dẫn Lối ở quà mốc (K-738); pop-up Sát Thủ bỏ "Làm chậm 0%" (K-731) |

## Phát hiện
| # | Mức | Tệp:dòng | Phát hiện | Đề xuất | Ai sửa |
|---|---|---|---|---|---|
| U1 | Thấp | `src/sim/world.ts:2011` | Vòng thêm lớp của **vùng** so `nextAt <= now` không có `TIME_EPS`, trong khi vòng nhịp đã có. Vạc Độc (`tal_alchemist_loi1_f0`) vẫn lệch theo lúc tung: 11 / 90 pha được 11 nhịp, 79 / 90 pha được 12. Tổng 2,1 đến 2,3 × ATK, vẫn trong 2,2 ± 0,1 (AC-097-9-22). Vạc Bong Bóng Lớn đủ 19 nhịp ở mọi pha | Dùng cùng `TIME_EPS`. Khi đó mọi pha ra 2,3, đúng mép dung sai, nên Kane xem lại số ghi trong AC cùng lúc | Will; Kane xem số |
| U2 | Thấp | `src/game/scenes/HudScene.ts:1588-1597` | `svgAsked` không được xoá khi HUD dựng lại (`slotIcons` thì có, dòng 339). Nếu rời màn đúng lúc icon chiêu phụ đang nạp, hoặc nạp lỗi một lần, ô chiêu phụ trống icon tới khi tải lại trang. Áp cho cả nghề cũ. Thấy khi đọc mã, chưa tái hiện trên trình duyệt | Đặt lại `svgAsked` cạnh dòng 339 | Charlie |
| U3 | Thấp | `src/sim/world.ts:1517`, `src/sim/netSnapshot.ts:261` | Quái đã chết trong vùng ngủ gật vẫn được gửi `su` (đo: `hp` 0, `su` 6000). Không vẽ sai vì lớp hình xét `alive`; chỉ tốn vài byte mỗi xác | Bỏ qua quái không còn `alive` trong `drowsyUntil` | Charlie |
| U4 | Thấp | `src/game/view/FxView.ts:375, 449` | Clip bong bóng nổ `alc_bubble_pop` vẫn chạy đủ khung khi giảm chuyển động. Clip phát một lần, không lặp; `crossbow_hit` / `cannon_hit` đã có nhánh đứng yên | Dom xác nhận AC-097-5-8 có tính clip này không; có thì thêm vào nhánh sẵn có | Dom quyết, Charlie sửa |
| U5 | Thấp | `src/sim/bot.ts:315` | `fightBoss` không tung chiêu nào (mọi nghề, có từ trước), nên bot Dược Sĩ không ném bình và không dùng Độc trong trận boss. Số đo boss bằng bot sẽ thấp hơn thật | Không sửa bot; Helen không dùng bot để đo thời gian hạ boss ở S97-23 | Helen lưu ý |
| U6 | Thấp | `src/sim/alchemistPoisonCap.test.ts`, `src/sim/netSnapshotAlch.test.ts` | Hai luật đúng trong mã nhưng test không giữ: (a) bỏ `fromZone` ở nhánh **boss** (`world.ts:2018`) thì 0 đỏ; (b) bỏ `e.slowUntil = 0` khi chuyển chủ phòng thì 0 đỏ, dù đo thật quái giữ 💤 tới mốc 6000 trên chủ phòng mới | Thêm ca boss vào test trần vùng; ca chuyển quyền phải gắn 💤 từ chủ phòng cũ qua ảnh thật | Will (a), Charlie (b) |
| U7 | Thấp | `src/game/scenes/MazeScene.ts:754`, `src/game/view/ActorView.ts:544`, `src/game/view/FxView.ts:444` | Ba chỗ nối ở lớp hình không có vitest giữ: bỏ `drowsyUntil` khi vẽ, bỏ huỷ dấu trên quái, đảo màu vùng Vạc Độc đều 0 đỏ. Màu hai vùng đã có e2e `alch_hud_097` (dòng 84); 💤 ở e2e gắn thẳng `slowUntil` (dòng 62) nên không bắt được dạng Vạc | Ca 💤 trong e2e dùng vùng thật của Bong Bóng Ngủ Gật dạng Vạc | Charlie |

## Đối chiếu theo vùng rủi ro
| Vùng | Kết quả | Bằng chứng |
|---|---|---|
| 1. Nghề cũ, ván không có Dược Sĩ | ✅ | Bảng so `v0.9.6` ở trên; vùng chậm nghề cũ không có `drowsy` nên không 💤 |
| 2. Độc: trần của vùng | ✅ | Quái và boss đều 6 / 5 / 5 lớp, 19 nhịp. Tổng danh nghĩa 8,9 / 7,4 / 7,4 khớp bảng số |
| 2. Độc: đủ nhịp, không thừa | ✅ (trừ U1) | Quái: 90 pha × 3 mốc bắt đầu (0, 1 giờ, 4 giờ) × 6 chiêu. Boss: 60 pha × 3 dạng Vạc Lớn |
| 3. 💤 chỉ để vẽ | ✅ | `drowsyUntil` chỉ được gọi ở ảnh mạng và lớp hình; tốc độ vẫn qua `slowAt` và `slowMul` |
| 3. Máy 0.9.6 nhận ảnh có `su`, ảnh boss có `poison*` | ✅ | Mã `v0.9.6` áp hai ảnh này không lỗi, vị trí và máu đúng. Phòng có Dược Sĩ vẫn chặn máy cũ bằng `cls3` |
| 3. Đổi chủ phòng giữa ván | ✅ | Chủ mới xoá 💤, máy khách còn lại nhận ảnh đầy đủ thì 💤 về 0. Vùng đang chạy mất khi chuyển quyền, như mọi vùng từ trước |
| 4. HUD, hiệu ứng | ✅ (đọc mã) | Dấu và icon buff tạo một lần rồi ẩn / hiện, huỷ cùng quái / bé / boss; vòng vùng tự huỷ sau `ms`; hiệu ứng buff đứng yên khi giảm chuyển động |
| 4. Bot | ✅ | 4 / 4 test; bỏ nhánh ném bình thì 4 đỏ. Điều kiện chỉ khớp chiêu Dược Sĩ |
| 5. Độc Chồng +1 ngưỡng | ✅ | Chỉ chiêu có `burstAt`; vùng `poisonEveryMs` không đổi. Đóng T1 của REVIEW-DUOC-SI-C10 |
| 5. Icon chiêu phụ, 26 icon đồ | ✅ | Có khung thật trong cả hai atlas; bỏ nhánh `tal_` thì 2 đỏ |
| 5. 6 mẫu `guide_*` | ✅ | `questOnly`; bị loại ở rơi đồ, cửa hàng, trao đổi; không có công thức rèn |
| 5. 4 tên món (PD-696), 2 tên nút (PD-687), toast 🔒🔄 (PD-688) | ✅ | Khớp chữ từng tên; test `victoryCls` |

## `1f930254`: tốc chạy dùng chung `Hero.runSpeed`
| Câu hỏi | Trả lời | Căn cứ |
|---|---|---|
| Chủ phòng và ván một mình có giống từng bit không? | **Có** | Cùng biểu thức, cùng thứ tự nhân: `speed * factor * (1 + buffAmt) * dt / 1000` (`hero.ts:299`, `world.ts:1089`). Golden đạt; 18 ván (9 ván có 👟) giống `v0.9.6` |
| Có nguồn tốc nào bị nhân hai lần không? | **Không** | `buffAmt` lấy **lớn nhất** giữa 👟 và tổng Dược Sĩ. Ô, boss, vùng chậm, đánh / niệm / đỡ nằm trong `factor`; đồ nằm sẵn trong `speed`. Cố ý nhân hai lần thì 2 test đỏ |
| Máy khách biết 👟 không? | Có | Ảnh mạng đã gửi hạn buff (`bf`, `netSnapshot.ts:220`) từ trước |
| Trượt khi thả cần | 4,6 px (trần 6) | RTT 80 và 220 ms, cả hai nguồn; không buff là 3,6 px. Máy khách dẫn trước 13,9 / 32,2 px, không âm |

Thay đổi này cũng sửa trượt cho nghề cũ khi làm khách và nhặt 👟.

## Đột biến
| Đột biến | Kết quả |
|---|---|
| Bỏ `fromZone` cho quái | ✅ 3 đỏ |
| Bỏ `fromZone` cho boss | ❌ 0 đỏ (U6) |
| Bỏ sai số ở nhịp độc · sai số quá lớn (thừa nhịp) · bỏ sai số lúc hết hạn | ✅ 2 · 10 · 1 đỏ |
| Mọi vùng chậm đều 💤 · không gửi `su` 0 · `su` chỉ theo quái | ✅ 1 · 5 · 4 đỏ |
| Chuyển chủ phòng giữ `slowUntil` | ❌ 0 đỏ (U6) |
| Độc Chồng bỏ +1 ngưỡng | ✅ 4 đỏ |
| Icon chiêu phụ về luật cũ · bot không ném bình | ✅ 2 · 4 đỏ |
| Đảo màu hai vùng chiêu phụ · không vẽ theo `drowsyUntil` · không huỷ dấu quái | ❌ 0 đỏ (U7) |
| Máy khách về `alchAmt` · nhân tốc hai lần · tốc bỏ qua 👟 | ✅ 2 · 2 · 3 đỏ |

## Chưa kiểm
- e2e `alch_hud_097`, `talent_ring_duocsi`; rò đối tượng Phaser đo thật trên trình duyệt; hai máy thật. PIC: tester được Jarvis giao.
- Toàn bộ `src/sim` (K-736).

## Tư duy phía sau
Nguồn: diff và các tài liệu ở đầu tệp (31/12). Cách làm: chạy cùng một tệp đo ở mã `v0.9.6` và mã mới, vì ảnh băm trong test `su` được chụp trên chính nhánh này nên không chứng minh được gì về 0.9.6. Lượt đo đầu thấy cả 11 ván bot lệch; tách trạng thái khỏi ảnh mạng thì chỉ còn 5 khoá `poison*` = 0 của boss, có từ C3 và vô hại với máy cũ. Lựa chọn: để U1 ở mức Thấp vì tổng vẫn trong dung sai AC. Giả định: bot và chuỗi chiêu đã chạy đại diện cho ván thật của nghề cũ. Độ tin cậy: cao với phần mô phỏng, mạng và tốc chạy; vừa với HUD và hiệu ứng vì chỉ đọc mã. Mindset: DV3, DV7, DV8.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát `ebdb6401..cc835c63` và `1f930254`; 7 phát hiện Thấp; kết luận gộp được vào `release/0.9.7`, không xung đột (K-251231-743) | (Tech Lead) Ben |
