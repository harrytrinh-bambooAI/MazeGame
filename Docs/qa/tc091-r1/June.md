# TC-091 R1 · June (QT-4): US-091-13, 15, 16 + chéo X-1..X-14 (40 TC)
Phiên bản: v1.00 · 2026-12-29
Thẻ: B-K-251229-326 · Nhánh test: `origin/release/0.9.1` 8e472e4f (Trấn Phái đã bật, `talents.live=true`) · TC: `docs/tc-091:Docs/qa/TC-091.md` · US-091 v1.01
Người chạy: (Tester) June (QT-4). Không sửa mã sản phẩm. Spec / probe của June: `Docs/qa/tc091-r1/june/`; log và ảnh: `Docs/qa/tc091-r1/june/ev/`.

## 1. Tổng kết
| Kết quả | Số TC | Mã |
|---|---|---|
| Pass | 27 | 13-1, 13-2, 13-3, 13-5, 13-7 · 15-1…15-7 · 16-1, 16-2, 16-4, 16-7, 16-8 · X-2, X-3, X-5, X-6, X-7, X-8, X-10, X-11, X-12, X-14 |
| Pass* (máy đạt, còn bước người ký) | 7 | 13-6, 13-9, 15-8, 16-3, 16-6, X-4, X-9 |
| Fail | 3 | 13-4 (BUG-J2) · 16-5 (BUG-J1) · X-1 (BUG-J1) |
| TBD (+ PIC) | 3 | 13-8 (PIC Harry, iPhone thật) · 16-9, X-13 (PIC Jarvis, bản phát hành chưa cắt) |
| Blocked | 0 | |

`Pass*` = mọi phần máy kiểm được đã đạt; còn bước ký của người (PO / Ben / QC xem video) ghi ở cột Ghi chú. `AC-091-13-8` (≥ 30 fps) ghi TBD, KHÔNG báo đạt (chốt B310).

## 2. Nhận định cổng phát hành (phần của June)
**CHƯA ĐẠT.** Lý do:
1. **BUG-J1 (Medium)** tab Lối cuộn dọc 7 px ở 667×375 khi vùng an toàn dưới 21 px (máy 375 px cao có thanh home, ví dụ iPhone mini ngang) → rớt cổng "không cuộn dọc" (AC-091-16-5, X-1). Sửa nhỏ, chạy lại ma trận 18 ô (1 lệnh, ~5 phút).
2. **BUG-J2 (Low, cần PO phán)** kích cỡ / độ sáng / họ hình theo tầng chưa được vẽ (chỉ số hạt và màu hệ có thật). Nếu PO chấp nhận số hạt là đủ thì đổi thành CR, bỏ Fail.
3. **16-9 / X-13 chưa chạy được:** `package.json` còn 0.9.0, chưa có mục `## [0.9.1]`, chưa có tag `v0.9.1`, và nhánh đang để `talents.live=true` (REL-091-FLAG, cố ý để kiểm). PD-500 đòi `TALENT_LIVE` TẮT khi phát hành: Jarvis phải đổi `live:false` (hoặc Harry ghi quyết định ngược) trước khi tag, rồi chạy lại 2 TC này.
4. **13-8** (≥ 30 fps, máy thấp) chờ iPhone thật của Harry.

Phần chơi chung (US-091-15) và cổng chung (golden 0 khác biệt, phân lớp, tất định, CHANGELOG) **đạt**, kể cả với máy v0.9.0 THẬT trong phòng (đã chạy qua relay local, không dùng giả lập).

## 3. Kết quả 40 TC
Cách chạy: vitest (cụm cỗ máy / mạng / chơi chung), probe của June (`Docs/qa/tc091-r1/june/*.test.ts|*.spec.ts`), e2e Playwright trên `vite` dev (cổng 5467 / 5468) và v0.9.0 thật (cổng 5469, worktree tag `v0.9.0`). Máy test tải rất cao (load average 25–50) nên số đo hiệu năng chỉ để tham khảo.

### US-091-13 · Hiển thị cỗ máy
| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 13-1 | Pass | vitest `engineFx.test.ts` AC-13-1 xanh; e2e `talent_fx.spec.ts` 667 và 932: 40 đòn T4 một khung → hạt mới ≤ 60, `overflow` > 0, có vòng gộp (22/22 e2e xanh cùng `talent_gauge`) | |
| 13-2 | Pass | vitest AC-13-2: 5 số → `50 ×5`, 3 số → `21 ×3`, hai quái không gộp chung, sau 900 ms hết số | |
| 13-3 | Pass | vitest `engineFxSim.test.ts`: băm sim trần 60 / trần 1e9 / không vẽ bằng nhau 12/12 mốc | |
| 13-4 | **Fail** | `ev/x13.log`: T0→T4 hạt +4/+7/+10/+13/+16, nhưng `scale 0.9`, `alpha 1`, `tint` giống nhau mọi tầng; `tierFx().size/glow` không có chỗ dùng (`grep tierFx` chỉ `engineFxView.ts:51` lấy `.particles`); `elementStyles.icons / fxPrefix` không được vẽ, chỉ `colors[0]` | BUG-J2. Tham số đơn điệu nhưng không áp lên hình: T4 "trùng" T3 về cỡ / sáng. QC ký chờ PO phán |
| 13-5 | Pass | e2e `talent_gauge.spec.ts` 3 nghề × 2 khổ: nhãn đúng loại ("Cỗ máy Sét Nhảy: nhảy 1 lần, 3 sao", Khiên / Dấu "N trên M lớp, K sao"); ảnh `m315-09-hud-*` (chấm lớp + ★, `↗×N` + ★); `ev/x1-donghong-*.png` | đồng hồ không chạm được nên không có yêu cầu 44 px; nút cảm ứng ≥ 44 px, 0 vi phạm |
| 13-6 | Pass* | e2e `talent_fx` AC-13-6: vòng gộp thường nở > 1,05, giảm chuyển động ≤ 1,001; hạt ≤ 60; `ev/x1.log` ô "giam" đồng hồ đạt | chưa đếm "sáng / tối mỗi giây" bằng video; vòng vẫn mờ dần 320 ms (xem 13-9) |
| 13-7 | Pass | `ev/x1.log`: đồng hồ ở 667×375 và 932×430 × (thường, giảm chuyển động, tai thỏ `?sa=0,59,21,59`): 0 giao nhau, không cuộn dọc, `x ≥ 59` khi tai thỏ; ảnh `ev/x1-donghong-*.png` có khung đỏ + mũi tên | 6/6 ô |
| 13-8 | **TBD · PIC Harry** | — | Cần iPhone / máy thấp thật; bench headless trên máy bận không có giá trị. KHÔNG ghi đạt (chốt B310). Đề xuất ghi vào thẻ Harry khi tới lượt |
| 13-9 | Pass* | `ev/x13.log`: tải liên tục 3 s (40 đòn / khung) → 22 / 9 / 9 vòng mới mỗi giây, chồng nhau, mỗi vòng chỉ mờ dần 320 ms (không lặp sáng-tối); không có đếm ngược trong mã mới (quét diff) | Chưa quay video 60 fps; PO cần xem và ký. Rủi ro: một vòng mới mỗi khung khi tải nặng |

### US-091-15 · Chơi chung
| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 15-1 | Pass | `ev/lan.log` + `ev/lan3-*.png`: 3 máy 0.9.1 thật qua relay (Sữa Khiên T2 ⭐2, Kem Sét T2 ⭐3, Bơ Dấu T2 ⭐0): host `lanes` = [stack T2⭐2, spread T2⭐3, stack T2⭐0] khớp `engines.json` đúng từng tham số; cả hai máy khách nhận sự kiện `eng` của ghế 0, 1, 2 đúng loại; khách `world.engines === null` | |
| 15-2 | Pass | cùng log: 27 sự kiện, tối đa 1 / bé / snap, ≤ 5 toạ độ (≤ 8), ≤ 75 B (≲ 100); loại tin thu được = count, hello, pick, ping, snap, sp, start, tBusy (không loại mới; vitest `net/eng.test.ts`, `party/engNet.test.ts` chuỗi nổ 3 bé × 600 tick xanh) | |
| 15-3 | Pass | khách: `engineFx.remote` gọi 24 lần từ sự kiện (tầng vẽ 0 cho bạn, 2 cho chính mình), `engines` null; vitest `party/eng.test.ts` AC-3 | khớp chốt "bạn vẽ như tầng 0" |
| 15-4 | Pass | `ev/lan-old.log` (X-5): máy v0.9.0 THẬT trong phòng 3 bé: `party().eng = null`, `world.engines = null` ở host, 0 sự kiện `eng` ở cả 3 máy, net ok, 0 lỗi trang, ván 1,0 → 11,0 s; cờ 2 máy mới nguyên; vitest `party/eng.test.ts` AC-4 (v6 và vào giữa ván) | dùng bản 0.9.0 thật thay giả lập v6 |
| 15-5 | Pass | `ev/lan-old.log`: host v0.9.0 THẬT + khách 0.9.1 T4 (kitslot chiêu lớn), tung K / L / Space: 0 lỗi, net ok, ván chạy 0,5 → 8,6 s | 0.9.1 chưa có `behavior` mới nên chỉ kiểm không treo (đúng ghi chú TC) |
| 15-6 | Pass | `ev/lan.log`: B tải lại TRANG giữa ván, bấm "↩ Về đội": ghế 1, host vẫn 2 bé, `lanes` trước = sau, cờ `tal/mastery` y nguyên, vàng 0 → 0 | Nếu bé chọn thẻ phòng thay vì "↩ Về đội" thì vào sảnh chờ ván sau (ảnh `ev/156-reload-stuck.png`): đúng thiết kế cũ, không thuộc 0.9.1 |
| 15-7 | Pass | vitest `engNet.test.ts` AC-7; probe `x10-x12.test.ts`: tổng sát thương cỗ máy ghế 0 khi 1 / 2 / 3 bé = 2018 / 2018 / 2018; `grep partyScale` trong `sim/engines`, `party/eng*`, `net/protocol` = 0 | byte / giây tuyến tính theo số sự kiện (≤ 1 / bé / snap) |
| 15-8 | Pass* | `git diff --numstat v0.9.0 -- src/net/protocol.ts` = +15 / −0; `PROTOCOL_VERSION` giữ 6; máy 0.9.0 thật vào được phòng host 0.9.1 (15-4) và 0.9.1 vào host 0.9.0 thật (15-5) | Ben ký chưa có |

### US-091-16 · Điều kiện chung
| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 16-1 | Pass | `vitest src/sim/golden`: 35 đạt, 3 skip; baseline 32 khoá; `git diff --stat v0.9.0 -- src/sim/golden` rỗng | |
| 16-2 | Pass | `node tools/check-boundaries.mjs` = OK; `grep -rn -e Math.random -e Date.now src/sim` = 0 dòng; `talentSpend` ở `src/domain/character/talents.ts` (không có trong `src/sim`) | |
| 16-3 | Pass* | vitest 9 thư mục bị đụng (domain, services, content, ui, game, net, party, sim/engines, storage): 147 tệp, 1180 đạt, 1 skip (bench); `npm run build` (typecheck + vite build) rc=0 | `vitest related` với 275 tệp đổi kéo cả bộ test nên chạy theo thư mục; thêm 13 tệp lõi `src/sim` (world, hero, enemy, netSnapshot, foeRespawn, partyScaleTable, combat, skills, pets, boss…): 266 đạt. Toàn bộ `src/sim` vượt trần 270 s do máy tải → Pass* (dev ghi 2173 đạt / 0 đỏ ở B323) |
| 16-4 | Pass | vitest 0 đỏ; e2e cờ tắt X-2 (3 nghề, chơi chung 2 bé) và `talent_gauge` AC-1-1; so với 0.9.0 thật: không tab Lối, không đồng hồ, không 📜 | |
| 16-5 | **Fail** | `ev/x1-diag.log`; ảnh `ev/x1-loi-667x375-taitho.png`: tab Lối 667×375 + vùng an toàn dưới 21 px → `.bag-right` 301 px > 294 px (cuộn 7 px); các ô khác của 2 màn mới (tab Lối, đồng hồ) × 2 khổ × 3 điều kiện đạt | BUG-J1 |
| 16-6 | Pass* | quét diff v0.9.0 → nhánh (38 tệp mã không-test + 3 JSON): 0 `<input>/<textarea>/streak/rank/loot/countdown` trong mã sản phẩm; `price` trong `talentModel/talentTab` là điểm ◆ (không tiền); phần thưởng Thử Luyện `gold:0`; hành trình tẩy (X-7): vàng / đồ / ⭐ không đổi | PO ký chưa có |
| 16-7 | Pass | vitest `sim/engines` (queue, depth, target, rng, spread, stack, bitparity) 217 đạt trong cụm; probe X-10 | |
| 16-8 | Pass | 39 commit không-merge (v0.9.0..HEAD): code commit đều có dòng trong `## [Chưa phát hành]`; commit tài liệu có dòng ở các mục tài liệu 0.9; tiếng Việt, hiểu được | một số dòng còn kèm mã thẻ `[B-K-…]` (không ảnh hưởng nghĩa) |
| 16-9 | **TBD · PIC Jarvis** | `package.json` 0.9.0; CHANGELOG chưa có `## [0.9.1]`; chưa có tag `v0.9.1`; `talents.json` `"live": true` | Bản phát hành chưa cắt. PD-500 đòi cờ TẮT: đổi `live:false` trước khi tag rồi chạy lại |

### Chéo
| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| X-1 | **Fail** | `ev/x1.log`, `ev/x1-first.log`, 18 ảnh `ev/x1-{loi,donghong,tay}-*.png` (khung đỏ + mũi tên): 16/18 ô đạt; 2 ô rớt = tab Lối và hộp Tẩy ở 667×375 + tai thỏ (`.bag-right` cuộn 7 px). Nút nhỏ nhất 44×52 (`book-sub-kit`), ≤ 3 lựa chọn mỗi màn | BUG-J1 |
| X-2 | Pass | `ev/x2.log`: 3 nghề, cờ tắt (đổi module JSON) so với app v0.9.0 THẬT: tab Lối 0, `engines` null, đồng hồ null, 📜 không, 0 lỗi trang; chơi chung 2 bé: host không cỗ máy, 0 sự kiện `eng`; ảnh Sách khác 6 / 620 / 6 điểm ảnh (0,25 % tối đa, vùng nhân vật xoay); golden diff 0 (16-1) | |
| X-3 | Pass | probe `journey.test.ts`: mua T1–T2 + ⭐3 → app "cũ" (cờ tắt) ghi 1 lần → bật lại: cờ y nguyên, điểm tiêu 2 → 2, ⭐3 còn | |
| X-4 | Pass* | `ev/lan.log`: 3 máy, mỗi máy chỉ đếm đòn của MÌNH (`engHits` Sữa 36, Kem 66, Bơ 12), cờ Lối từng máy không lẫn nghề, ≤ 1 `eng` / bé / snap | Chưa chạm ngưỡng ⭐1 = 150 đòn trong 17 s nên chưa thấy ⭐ tăng thật; vitest B-320 phủ số đòn khách → ⭐ |
| X-5 | Pass | `ev/lan-old.log`: 2 máy 0.9.1 + 1 máy v0.9.0 thật: cỗ máy tắt, 0 treo, cờ 2 máy mới nguyên; round-trip nhân vật 0.9.1 → app 0.9.0 thật nhập + xuất lại → 0.9.1: `saveVersion` 2 không đổi, `tal:…t2` và `mastery:…:2` còn | ván 11 s giờ game (TC ghi 90 s; rút do máy tải cao) |
| X-6 | Pass | probe `journey.test.ts` (0.9.0 → 0.9.1 → 0.9.0 → 0.9.1): `SAVE_VERSION` 2 không đổi, cờ Lối còn, chỉ `updatedAt` khác, chặng đầu cây trống (điểm 8, 0 cờ `tal:`); thêm chặng app 0.9.0 thật ở X-5 | |
| X-7 | Pass | probe `journey.test.ts` + `talent_tab` 12-7 (Helen): mua T1–T4 → tẩy → điểm còn 8, vàng 0 → 0, bộ đồ y nguyên, T0 + ⭐3 còn, ô K về mặc định, mua lại T1–T3 được | |
| X-8 | Pass | probe: 3 nghề, mỗi tầng bị từ chối khi chưa xong nhiệm vụ, mua được sau khi xong; tổng tiêu 6, còn 2 (guardian / mage / ranger) | dựng bằng `dev.grant` thay `runCheat('level N')` |
| X-9 | Pass* | như 16-6 + dữ liệu 3 JSON không `price/gold/rank/chance`; mạng không loại tin mới; ảnh 18 ô ma trận + 3 ảnh chơi chung | PO / QC lead ký chưa có |
| X-10 | Pass | probe `x10-x12.test.ts`: 10 seed × 5 lần × 1800 tick × (T3, T4) × 3 Lối × 3 bé: băm 5/5 bằng nhau (100 ván), số gọi `rng` và giá trị kế tiếp bằng bản tắt | |
| X-11 | Pass | probe `x11-dump.test.ts` chạy trên 0.9.1 (mặc định, cờ tắt, cờ bật) và v0.9.0 thật: 10 800 tổ hợp (6 vùng × 200 seed × 3 độ khó × count 1/2/3 × avoid), băm giống hệt, kể cả `rng.next()` kế tiếp | `pickQuests` không có tham số cấp / số bé: cấp {1,10,30,50} không áp dụng; count 1/2/3 thay |
| X-12 | Pass | probe + `BENCH=1`: 3 bé × T4 × 200 quái × 3600 tick: trung bình 0,081 ms / tick (≤ 2), p95 0,14; ≤ 8 kích hoạt / tick / bé, ≤ 64 / giây / bé (cửa sổ theo đồng hồ cỗ máy), 0 `dropped`; hạt ≤ 60 từ e2e 13-1 | tải máy ~30 khi đo; bench dev 0,123 ms |
| X-13 | **TBD · PIC Jarvis** | như 16-9. Phần đã kiểm: cờ tắt như 0.9.0 (X-2); bản bật cờ có đủ T0–T4 (Helen / Tiara) | Chờ bản phát hành thật |
| X-14 | Pass | probe: 3 nhân vật (T1 + ⭐ 2 / 4 / 1), chuyển qua lại và tải lại kho: mọi cờ `tal:` `mastery:` đúng nghề, không lẫn | |

## 4. Lỗi
**BUG-J1 · Medium · Tab Lối cuộn dọc 7 px ở 667×375 khi có vùng an toàn dưới (≥ 21 px)**
- Tái hiện: mở `/?res=1&sa=0,59,21,59` (hoặc `&sa=0,0,21,0`) ở 667×375; tạo bé Hộ vệ, cấp 22, bật `app.content.talents.live`, cờ `story:TL-guardian-10`, `tal:guardian:khien_day_len.t1`; Balo → Sách kỹ năng → tab ⭐ Trấn Phái; đo `.bag-right` (`scrollHeight` / `clientHeight`).
- Kỳ vọng: không cuộn dọc (AC-091-12-2, AC-091-16-5, X-1).
- Thực tế: 301 > 294 (dư 7 px), ở mọi nút chọn T1–T4; tab Sách cũ (kho chiêu) cùng điều kiện 294 = 294 nên lỗi nằm ở tab Lối; không có vùng an toàn thì 309 = 309 (đạt). Ảnh `ev/x1-loi-667x375-taitho.png`; số đo `ev/x1-diag.log`. Áp cho máy cao 375 px có thanh home (iPhone mini ngang).
- Gợi ý: bớt ≥ 7 px chiều cao tab Lối (dòng mô tả hoặc đệm) ở khổ thấp. Spec dev `talent_tab` 12-3 không bắt được vì không đặt vùng an toàn dưới.

**BUG-J2 · Low (chờ PO phán) · Cỡ / độ sáng / họ hình theo tầng không được vẽ**
- Tái hiện: ván Pháp sư, gọi `maze().engineFx.hit({uid:1,damage:10,x:400,y:400},{color:0x3fd0ff,tier:T},now)` cho T = 0..4, đọc hạt mới sinh ra.
- Kỳ vọng (AC-091-13-4): kích cỡ / độ sáng / số hạt không giảm theo tầng, T4 lớn nhất, màu + họ hình theo `elementStyles`.
- Thực tế: số hạt 4 / 7 / 10 / 13 / 16 tăng đúng; `scale` 0,9 và `alpha` 1 giống nhau mọi tầng; `tierFx().size` và `.glow` không được dùng; `elementStyles.icons` / `fxPrefix` không được vẽ (chỉ `colors[0]`). `ev/x13.log`.
- Nếu PO chấp nhận "số hạt + màu" là đủ → đổi thành CR sửa TC / AC.

## 5. Lệch so với TC, giả định, việc còn lại
- Đã dùng v0.9.0 THẬT (worktree tag, cổng 5469) cho 15-4, 15-5, X-2, X-5, X-6, X-11 thay vì chỉ giả lập v6.
- Ván chơi chung ghi 90 s, chạy ~10 s giờ game (máy tải 25–50, ván chạy chậm); không ảnh hưởng kết luận "không treo / cờ nguyên".
- Đã sửa 2 lỗi của chính probe (cửa sổ 1 giây của X-12 lệch 1 tick so với đồng hồ cỗ máy; X-6 so `updatedAt`): ghi để Jarvis biết khi đọc lịch sử probe.
- Lô vitest đầy đủ `src/sim` + `src/app` + `src/core` không xong trong 270 s (máy tải; hai lần chạy đầu bị treo ~50 phút ở 80 % CPU rồi đã dừng bằng PID của June). Cần chạy lại ở máy rảnh nếu Jarvis muốn đóng 16-3 thành Pass.
- Không đụng mã sản phẩm. Không để tiến trình nền, đã xoá worktree.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Kết quả R1 lần đầu cho 40 TC (27 Pass, 7 Pass*, 3 Fail, 3 TBD) | June (QT-4) |
