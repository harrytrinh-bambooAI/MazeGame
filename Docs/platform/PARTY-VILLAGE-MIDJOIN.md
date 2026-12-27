Phiên bản: v1.00 · 2026-12-27

# Làng chung của đội + vào giữa ván · phương án kỹ thuật (chưa code)

Thẻ K-251227-172 · (Tech Lead) Ben (TL-1) · Nguồn: code nhánh `hotfix/0.7.4` (commit 7d7b344 "Phát hành 0.7.4", trên d2dc5c5), yêu cầu Harry 27/12, ghi chú của Justin (0.7.4).

Hai yêu cầu (Harry 27/12):
- **R1 Làng chung**: "coi sảnh về làng cũng là 1 map chung có thể nhìn thấy nhau". Cả đội về làng thì thấy nhau đi lại trong cùng một làng.
- **R2 Vào giữa ván**: "đội start từ sớm lúc không đủ người, đồng đội tham gia vào sau khi mời". Bạn vào sau được thả vào đúng ván đang chạy.

Tài liệu chỉ nêu phương án. Không thêm tính năng ngoài hai ý trên. Những chỗ cần PO chốt ghi ở §6.

## 1. Hiện trạng (dòng code)

| Chỗ | Hiện nay | Ảnh hưởng |
|---|---|---|
| `src/net/protocol.ts:90-95` `StartInfo.seats` | `min(2).max(3)`; tin `start` (dòng 115) có `party` `min(2)` | Số chỗ chốt trong tin `start`; ván 1 người không đi qua mạng được |
| `src/sim/world.ts:169, 221, 310-311` | `partyN` là `readonly`, bằng số chỗ lúc dựng; `scale = partyScaleRow(partyN)` cố định cả màn; quái nhân hệ số lúc dựng (`Enemy.applyParty`, `enemy.ts:98`) | Không có cách thêm anh hùng sau khi dựng |
| `src/sim/world.ts:1974, 1995` `removeSeat/rejoinSeat` | Chỉ "tắt/bật" chỗ đã có (bóng bất tử), không đổi `partyN` | Tái dùng được cho chỗ đã có, không dùng được cho chỗ mới |
| `src/sim/netSnapshot.ts:304` (mã hoá) | Lặp `w.heroes`, ghi `h[seat]` | Host thêm anh hùng thì ảnh tự có `h[2]` |
| `src/sim/netSnapshot.ts:530-547, 585` `NetMirror.apply` | Lặp `w.heroes` của World phản chiếu; `h[seat]` không có anh hùng tương ứng thì bị bỏ qua | Client bản cũ nhận `h[2]` không lỗi nhưng **không thấy** bạn mới |
| `src/sim/netSnapshot.ts:781` `promoteMirror` | Dựng World host mới từ mirror + `seats` | Sau chuyển quyền phải biết đủ chỗ đã thêm |
| `src/party/link.ts:16-32` `PartyInfo` | `party: number[]` chụp một lần từ phòng lúc `started` | Cần cho phép thêm phần tử |
| `src/party/link.ts:107-109` `HostLink` ctor | `remotes` dựng từ `info.party` | Cần thêm remote khi có chỗ mới |
| `src/party/link.ts:196-219` `HostLink.onRoom` | away → `removeSeat`, về → `rejoinSeat` + `sendFull` | Mẫu sẵn để nối chỗ mới |
| `src/game/scenes/HudScene.ts:446` | `w.heroes[seat]!` theo danh sách chỗ của thẻ đội | Client cũ: danh sách lấy từ `info` cũ nên không chạm chỗ 2 (an toàn), cần kiểm khi đổi |
| `src/net/room.ts:176-180` (tin `start`) | Máy trong `party` → `phase:'started'`; ngoài nhóm → `waiting` (⏳) | Đã có "bạn vào phòng đang chơi thì chờ" |
| `tools/relay/core.mjs:417-418` | Phòng khoá: máy v4 vào ở dạng chờ, v3 bị `started` | Bạn mới đã vào được phòng, chỉ chưa vào ván |
| `tools/relay/core.mjs:431-436` `route` | `to:'*'` khi khoá chỉ gửi cho `room.party` | Bạn chờ không nhận `snap` |
| `tools/relay/core.mjs:493-500` `lock` | Host gửi `lock{on:true, party}` **lần nữa** khi đang khoá thì relay tính lại `room.party` | **Thêm bạn vào nhóm nhận snap không cần sửa relay** |
| `src/ui/victoryParty.tsx:66-71` + `session.ts:339` | `home` → mỗi khách gọi `onHome()` riêng | Mỗi bé về làng của mình (World 1 người), không thấy nhau |
| `src/sim/resolveLevel.ts:31` + `src/sim/village.ts:34-57` | `villageLevel(content, who)`: NPC lõi sáng và đồ trang trí phụ thuộc cờ của **từng bé** | Làng mỗi bé khác nhau, nên World chung phải chọn một bản làng |
| `src/game/scenes/MazeScene.ts:160, 223` | `isVillage`; nhánh party gọi `resolveLevel(..., seats.length)` | Đường party chạy được màn `village`, chưa ai thử |

## 2. R1: Làng chung

### Cách 1A. Làng là một "ván đội" màn `village` (đề xuất)
- Nút "về làng cả đội" gửi `start{party, g:{level:'village', lv, seed, seats}}` thay cho `home`. Mọi máy dựng World `village` có N anh hùng, host phát `snap` như ván thường. Làng không có quái nên ảnh nhỏ.
- Bản làng: dựng bằng `villageLevel(content)` **không có `who`** (giống golden/xem bản đồ: NPC giữ chỗ, không đồ trang trí theo cờ) để mọi máy ra cùng lưới. Phần riêng của từng bé (cửa hàng, bảng nhiệm vụ, tháp, NPC sáng) vẫn mở trên máy của bé, đọc bản lưu của bé (cách làm này cần PO chốt, §6 Q1).
- Giao thức: không thêm tin. Chỉ thêm nhánh nhận `level === 'village'`. Relay: không đổi.
- Máy 0.7.x cũ: nhận `start` village thì vào ván như màn thường; `resolveLevel` cũ ra làng **có** `who` của bé đó nên lưới có thể lệch so với host (NPC/đồ trang trí khác chỗ) → vị trí nhìn sai. Vì vậy host chỉ đưa làng chung khi mọi bạn trong đội gửi cờ tính năng (§4); còn máy cũ thì giữ `home` như cũ.
- n=1/golden: không đụng `src/sim` (chỉ gọi lại `villageLevel` không `who`). Golden không đổi.
- Rủi ro: (a) thoát làng vào mê cung giờ là một `start` mới từ làng (đã có sẵn ở "Chơi tiếp"); (b) các nút tương tác NPC trong làng đang đi qua World cục bộ (`interact`); trên client, tương tác này phải chạy trên giao diện riêng, không gửi vào sim của host. Cần soát `MazeScene` nhánh village + party (ước tính phần lớn công ở đây); (c) đi lạc khỏi máy đội trưởng: cùng luật như ván.
- Ước tính: ~6–8 giờ agent (FE chính) + 2 giờ test.

### Cách 1B. Làng riêng, chỉ phát vị trí (bóng bạn)
- Mỗi bé vẫn chạy World làng của mình. Thêm tin `pos{x,y,fx,fy,s}` ~5–10 Hz `to:'all'`. Mỗi máy vẽ các bạn như hình bóng (không va chạm, không sim).
- Giao thức: +1 `AppMsg` (máy cũ bỏ qua vì `parseAppMsg` trả null). Relay: không đổi (relay không kiểm `d`), nhưng băng thông 3 máy × 10 Hz qua relay Fly, cần đo.
- Ưu: không cần lưới làng giống nhau tuyệt đối (làng chỉ lệch NPC/đồ trang trí, nền giống). Nhược: là một kênh mạng mới song song với `snap`, hai đường để bảo trì; không có "đội trưởng giữ" nên đi lệch lưới thì bóng xuyên tường.
- Ước tính: ~5–6 giờ + 2 giờ test.

### Cách 1C. Sảnh chờ (lobby React) vẽ thêm bản đồ mini
- Không phải "map chung nhìn thấy nhau" đúng nghĩa. Ghi lại để loại: không đạt yêu cầu.

## 3. R2: Vào giữa ván

### Cách 2A. Thêm chỗ động: `World.addSeat` + tin `join` của ván (đề xuất)
- Sim: thêm `World.addSeat(seat: PartySeat): number`: tạo `Hero` ở dấu an toàn hiện tại của chỗ 0 (`checkpoint`), `seat = heroes.length`, `iframes` như `rejoinSeat`, phát sự kiện `seatBack`, `computePool` + `refreshFlow`. `partyN` thôi `readonly`, tăng 1; `scale` tính lại cho phần **về sau** (quái sinh sau, nhịp hồi quái). Quái đang sống giữ hệ số cũ hay nâng lên là quyết định PO (§6 Q2).
- Mạng (giao thức v5, `PROTOCOL_VERSION = 5`, `PROTOCOL_FEATURES` giữ 4):
  1. Bạn mới vào phòng đang khoá, hiện ⏳ như nay. Đội trưởng bấm mời (nút mời là phần của yêu cầu, không thêm gì khác).
  2. Host: `lock{on:true, party:[…cũ, mới]}` (relay tính lại nhóm, không sửa relay) → `world.addSeat(seatFromSummary(sum))` → gửi `start{party:[…], g:{…seats đủ}}` **riêng** cho bạn mới → ngay sau đó `snap full` cho bạn mới (`sendFull(ls)`).
  3. Bạn cũ: host gửi tin mới `seat{i, ls, base: SeatBase}` `to:'*'`. ClientLink gọi `mirror.w.addSeat(seatFromBase(base))`, thêm `info.party.push(ls)` và `profiles`.
  4. HostLink thêm `Remote` cho chỗ mới (mẫu ở `link.ts:107`).
- `StartInfo.seats` giữ `min(2)` (§6 Q3 nếu muốn bắt đầu 1 người).
- Relay: **không đổi**, không cần deploy Fly (re-lock đã chạy được, `core.mjs:493-500`). Cần 1 test relay chứng minh re-lock giữa ván đổi nhóm nhận snap.
- Máy 0.7.x cũ trong đội: tin `seat` không qua `parseAppMsg` → bỏ qua; mirror cũ lặp `w.heroes` nên bỏ qua `h[2]` → không treo, **chỉ không thấy bạn mới**. Vì thế nút mời chỉ hiện khi mọi bạn trong đội có cờ tính năng (§4). Sự kiện có `seat=2` (credit, cứu…) trên client cũ: phải rà các chỗ `heroes[ev.x]` dùng `?.` (MazeScene:870 đã dùng `?.`); test giả lập client cũ là bắt buộc.
- Chuyển quyền: `promoteMirror` nhận `seats` theo chiều dài `w.heroes` của mirror, nên tự gồm chỗ mới nếu mirror đã `addSeat`. Tóm tắt (`sum`) của bạn mới đã có ở `hello`.
- n=1/golden: `addSeat` không được gọi khi chơi 1 người; `partyN` đổi từ readonly sang mutable không đổi giá trị. Golden phải giống từng bit (chạy `golden` + `check-boundaries` để chứng minh).
- Rủi ro: (a) `partyN` được đọc ở nhiều chỗ (`world.ts:534, 733, 797, 814, 816, 1803`), khi đổi từ 1 lên 2 thì luật ngã/hồi sinh đổi giữa màn (bé đang chờ `respawnMs` chuyển sang chờ cứu); cần test; (b) cửa/chìa/quest đếm theo đội (`computePool`) phải tính lại; (c) bạn mới vào lúc đang đánh boss: thả ở checkpoint, có thể ngoài phòng boss, nên PO chốt có chặn khi đang trận boss hay không (§6 Q4); (d) `MAX_PARTY` = 3 vẫn là trần.
- Ước tính: sim 3–4 giờ, mạng/link 4–5 giờ, UI nút mời + thẻ đội 2 giờ, test 4 giờ → **~13–15 giờ agent**.

### Cách 2B. Chỗ dự trữ: dựng đủ 3 chỗ từ đầu, chỗ trống là bóng
- Bắt đầu luôn với 3 chỗ; chỗ chưa có người `removeSeat` ngay tick 0; bạn vào thì nạp chỉ số vào chỗ đó rồi `rejoinSeat`.
- Giao thức: `party` cần giá trị "trống" (−1) → sai `Seat` schema, **máy cũ từ chối tin `start`** (không vào ván được). `seats` phải có SeatBase giả.
- Cân bằng: `partyN = 3` cả ván dù chỉ có 1–2 bé → quái máu ×3 (sai hẳn bảng `partyScale`); muốn đúng thì phải sửa luật "chỗ gỡ không đổi thang", tức là đổi sim nhiều hơn 2A.
- Relay: không đổi. Ước tính ~10 giờ nhưng sai cân bằng hoặc phải đổi luật; **loại**.

### Cách 2C. Vào lại từ đầu màn (khởi động lại ván với đội mới)
- Bạn mới chờ ⏳ (đã có). Đội trưởng bấm mời → host gửi `start` mới cùng `level`/`seed` với `party` mới → cả đội chơi lại màn từ đầu.
- Không đổi sim, không đổi giao thức, không đổi relay; ~3–4 giờ (UI + luồng). Máy cũ chạy được.
- Nhược: mất tiến độ màn đang chơi (rương đã mở, quái đã hạ) → không đúng ý "tham gia vào sau". Dùng làm phương án lùi nếu 2A trượt.

## 4. Tương thích bản 0.7.x cũ

- Cờ tính năng: thêm trường tùy chọn `f?: string[]` (ví dụ `['vlg','mid']`) vào `hello` (`protocol.ts:113`). Zod mặc định bỏ khoá lạ nên máy cũ vẫn đọc được `hello` mới; máy cũ không gửi `f` → coi là cũ (cùng mẫu với `elig`, PARTY-NEXT-01).
- Đội có máy cũ: R1 giữ `home` (mỗi bé về làng riêng); R2 ẩn nút mời (bạn mới chờ ván kế như nay).
- `PROTOCOL_VERSION` lên 5 vì có tin mới (`seat`) (bài học P4: thêm tin mới phải tăng phiên bản). Relay so `v` chỉ để chặn v3 và bật `to:'all'` (`>= PROTOCOL_FEATURES` = 4), nên v5 vẫn đi qua relay đang chạy mà không cần deploy. Cần 1 test relay với `v:5`.

## 5. Đề xuất + thứ tự commit nhỏ

**Chọn 1A + 2A**, relay **không đổi** (không cần deploy Fly). Ước tính tổng ~21–25 giờ agent (R1 ~8–10, R2 ~13–15), 1 Dev BE (sim/mạng) + 1 Dev FE (scene/UI) chạy song song sau commit 2, Ben soát sim.

Thứ tự commit (mỗi commit qua lệnh kiểm rồi mới sang bước sau):
1. `protocol`: `f` trong `hello`, tin `seat`, `PROTOCOL_VERSION=5`; test parse cũ/mới + relay nhận `v:5`. (BE)
2. `sim`: `World.addSeat` + `partyN` mutable; test sim; golden giống bit, boundaries sạch. (BE, Ben soát)
3. `link`: HostLink thêm chỗ (re-lock, `start` riêng, `snap full`, `seat` phát nhóm); ClientLink nhận `seat`; test 3 máy trên relay giả (`link.test.ts`), có cả ca client cũ. (BE)
4. `ui`: nút mời của đội trưởng trên thẻ ⏳ + thẻ đội 3 chỗ; e2e 2→3 máy. (FE)
5. `party village`: `home` mới = `start` level `village` khi cả đội có cờ `vlg`; làng chung dùng `villageLevel(content)` không `who`. (FE + BE)
6. `village scene`: tương tác NPC/cửa hàng trong làng chung chạy trên máy bé, không qua sim host; e2e 2 máy về làng thấy nhau. (FE)
7. Tài liệu `MULTIPLAYER.md`/`INTERNET-PLAY.md` + CHANGELOG, phát hành MINOR.

## 6. Câu hỏi cần PO chốt (không tự quyết)

- Q1 (R1): làng chung dùng bản làng không theo cờ của ai (NPC giữ chỗ, không đồ trang trí mở khoá), hay theo bản của đội trưởng? Đề xuất mặc định: không theo cờ ai (giống nhau trên mọi máy, không lộ tiến độ bé khác).
- Q2 (R2): quái đang sống khi có bạn vào: giữ hệ số cũ (dễ hơn một chút cho tới hết màn) hay nâng theo số người mới? Đề xuất mặc định: giữ cũ, chỉ quái sinh sau theo số mới.
- Q3 (R2): "bắt đầu khi không đủ người" là từ 2 người (giữ `min(2)`) hay cho phép 1 người? Đề xuất mặc định: giữ 2; cho 1 người là đổi schema `min(1)` và luật `canStart`, +2 giờ.
- Q4 (R2): có cho vào lúc đội đang đánh boss không? Đề xuất mặc định: cho vào, thả ở dấu an toàn.

## 7. Test cần có

| Mã | Lớp | Nội dung | Tệp |
|---|---|---|---|
| T1 | unit sim | `addSeat` trên World 2 chỗ → 3 anh hùng, `partyN=3`, hero mới ở checkpoint chỗ 0, `seatBack` phát | `src/sim/party.test.ts` (hoặc tệp mới cạnh) |
| T2 | unit sim | `addSeat` khi chỗ 0 đang chờ respawn (partyN 1→2) → chuyển luật ngã/cứu đúng | như trên |
| T3 | golden | n=1 giống bit; 18 kịch bản M4 không đổi | test golden hiện có trong `src/sim/golden` (vitest); không chạy `golden:update-m4` |
| T4 | boundaries | `node tools/check-boundaries.mjs` sạch | hiện có |
| T5 | unit net | `hello` có/không `f`; tin `seat` parse; máy cũ bỏ qua `seat` | `src/net/net.test.ts` |
| T6 | relay | phòng khoá, host gửi `lock` lần 2 với nhóm lớn hơn → bạn mới nhận `snap`; máy `v:5` vào được | `tools/relay/relay.test.ts` |
| T7 | link | 3 máy trên relay giả: bắt đầu 2, máy 3 vào giữa ván → cả 3 thấy cùng `h` của 3 chỗ sau ≤ 1 s | `src/party/link.test.ts` |
| T8 | link | như T7 nhưng một client cũ (không `f`) → nút mời không bật; nếu ép gửi `seat` thì client cũ không ném lỗi | như trên |
| T9 | link | bạn mới vào rồi đội trưởng rớt → chuyển quyền, World host mới có đủ 3 chỗ | như trên |
| T10 | room | `home` khi cả đội có `vlg` → `start` village; có máy cũ → `home` cũ | `src/net/room` test / `lobbyReturn.test.ts` |
| T11 | unit | `villageLevel(content)` không `who` giống nhau trên 2 lần dựng (băm lưới + spawn) | `src/sim/village` test |
| T12 | e2e | 2 máy về làng chung, thấy chấm/hình của nhau, mở cửa hàng chỉ trên máy mình; 667×375 không cuộn | `tests/e2e/` mới, cổng riêng |
| T13 | e2e | 2 máy chơi, máy 3 vào phòng → ⏳ → đội trưởng mời → vào ván, thấy cả đội | `tests/e2e/` mới |

## Tư duy phía sau

- Nguồn: đọc trực tiếp code nhánh `hotfix/0.7.4` (7d7b344) ở các dòng trong §1; `MULTIPLAYER.md` §6 (luật "không đổi thang khi rớt"), `INTERNET-PLAY.md` §3.2 (định tuyến khoá/`to:'all'`). Ghi chú Justin nói "cần đổi relay": **đọc lại `core.mjs:493-500` thì thấy re-lock đã tính lại nhóm**, nên relay không cần đổi; đây là điểm khác ghi chú ban đầu, cần T6 để chứng minh trước khi tin.
- Lựa chọn: 2A thay 2B vì 2B sai bảng cân bằng hoặc phải phá luật cũ, và làm máy cũ không vào được ván; 2C chỉ là phương án lùi vì mất tiến độ. 1A thay 1B vì dùng lại đúng đường `start/snap` đã chạy thật qua Fly, không thêm kênh thứ hai.
- Giả định: làng không quái nên ảnh nhỏ (chưa đo); `MazeScene` chạy được màn `village` ở nhánh party (chưa chạy thử, nên commit 5–6 có rủi ro ước tính lớn nhất); Zod bỏ khoá lạ ở `hello` (mặc định `z.object`, đã thấy schema không dùng `.strict()`).
- Độ tin cậy: relay không đổi: cao (đọc mã, cần T6). Ước tính R2: trung bình. Ước tính R1: thấp–trung bình (phần tương tác làng chưa rà hết).
- Mindset: DV3 (zero-trust: bạn cũ không tin host khi thiếu cờ tính năng), DV7 (tương thích dữ liệu/bản cũ), DV8 (client cũ không được treo âm thầm, phải có test T8), thay đổi nhỏ có đường lùi (2C).

## Lịch sử
- v1.00 · 2026-12-27 · tạo mới: hiện trạng, 3 cách cho R1 + 3 cách cho R2, tương thích 0.7.x, đề xuất 1A+2A (relay không đổi), 7 commit, 4 câu hỏi PO, 13 test · (Tech Lead) Ben (TL-1), K-251227-172
