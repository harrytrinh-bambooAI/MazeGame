Phiên bản: v1.00 · 2026-12-28

# LAN xã hội 0.8.1 · thấy nhau mọi nơi, thẻ thông tin, mời vào tổ, giao dịch (Dev-Ready)

Thẻ K-251228-249 · (BA) Celine (BA-1) · Sprint REL-0.8.1 · Nguồn: Harry 28/12 (hai lần chỉnh trong ngày, xem §0), `Docs/platform/PARTY-VILLAGE-MIDJOIN.md` v1.00 (Ben, K-172; ở gốc repo, chưa có trên nhánh này), `Docs/platform/MULTIPLAYER.md`, `Docs/platform/INTERNET-PLAY.md` §4, `src/net/protocol.ts`, `src/party/trade.ts`, `src/party/tradeVault.ts`, `src/domain/trade/trade.ts`, `src/domain/commands/tradeCommands.ts`, `src/domain/records.ts` (đọc 28/12 trên `origin/feat/0.4.3` = 89fa985b), `Docs/product/PO-DECISIONS.md` PD-477.

## 0. Phạm vi chốt (Harry 28/12, bản mới nhất thắng)

Chỉ 4 phần. Không code trong thẻ này.

| # | Phần | Ghi chú |
|---|---|---|
| 1 | Thấy nhau khi chơi LAN ở mọi nơi: làng, màn nhiệm vụ cốt truyện, phó bản (boss), mê cung tự do | §3 |
| 2 | Chạm vào người chơi → thẻ thông tin: trang bị đang mặc, ⚡ Chiến lực, chỉ số nhân vật | §4 |
| 3 | Mời vào tổ đội | §5 (dùng lại K-222/K-223) |
| 4 | Yêu cầu giao dịch (trade) theo luật Harry | §6, **phần chính** |

**Đã bỏ hẳn: chat** (không chữ, không icon, không sticker, không giọng nói; Harry 28/12 sau tin đầu). Quyết định "chat icon 2 bên xác nhận" của Jarvis/Mia và mục chờ H-34 (chat chữ tự do) **không còn trong tài liệu này**; "cửa sổ 2 bên cùng xác nhận" của Harry là cửa sổ **giao dịch**. Tin `emote` có sẵn (PARTY-19, 8 biểu tượng phát cả đội) giữ nguyên, không đụng.

## 1. Đọc nhanh cho Dev

- Relay **không đổi**: nó chỉ chuyển tin `m` (không kiểm `d`), giới hạn 16 KB/tin. Mọi tin mới nằm trong `AppMsg`.
- Giao dịch **đã có khung** nhưng theo luật cũ PD-477 (một món ↔ vàng theo 3 bậc giá, đếm 5 s). Luật mới của Harry thay nó; phần dùng lại và phần phải đổi ở §6.2.
- Phần "nhìn thấy nhau trong làng + vào giữa ván + nút mời" **do K-251227-222 (BE) / K-251227-223 (FE) làm**, đang chặn chờ gộp. Thẻ này không làm lại; chỉ thêm chạm-chọn người, thẻ thông tin, giao dịch.
- Luật cứng repo: không chat chữ, không dữ liệu cá nhân, nút ≥ 44 px, icon trước chữ ngắn, không cuộn dọc ở 667×375 và 932×430, tôn trọng `--sa-*` và giảm chuyển động, n=1 giữ giống từng bit (golden không tạo lại).

## 2. Từ điển (dùng đúng chữ này trong code, AC, TC)

| Từ | Nghĩa |
|---|---|
| Phòng | phòng LAN (≤ 3 người, `MAX_MEMBERS`) |
| Tổ đội (party) | các chỗ đang trong ván (`room.party`); bạn trong phòng nhưng chưa vào ván hiện ⏳ |
| Người chơi khác | một bạn trong cùng phòng, không phải mình |
| Thẻ thông tin | khung hiện khi chạm người chơi khác (§4) |
| Cửa sổ giao dịch | khung hai bên đặt đồ + vàng (§6) |
| Khóa | sau khi bấm ✔ Xác nhận, đồ và vàng của bên đó không sửa được |
| Hủy | bấm ✖ trong lúc đếm ngược; mở khóa cả hai bên |
| ⚡ Chiến lực | số đã hiện ở khung nhân vật / `charPanel` (tính từ trang bị, bộ sưu tập…); không tính lại, dùng đúng hàm đang có |
| Bên A, bên B | hai người trong một giao dịch; A = chỗ nhỏ hơn |

## 3. US-SOC-1 · Thấy nhau khi chơi LAN ở mọi nơi

**Là** Nhóm bé cùng phòng LAN, **tôi muốn** thấy bạn đi lại trong làng, màn nhiệm vụ, phó bản và mê cung tự do, **để** chơi cùng nhau mọi chỗ.

### 3.1 Hiện trạng (đối chiếu code và tài liệu)

| Nơi chơi | Thấy nhau hôm nay | Còn thiếu | Do thẻ nào |
|---|---|---|---|
| Màn nhiệm vụ cốt truyện | Có (chơi chung 0.7.9; host phát `snap`, World phản chiếu, `partyScale`) | vào giữa ván | K-222/223 |
| Phó bản = màn có boss trong vùng (mẫu đòn `partyPatterns`, cơ chế cần 2 vai) | Có, cùng đường ván tổ đội | vào giữa ván | K-222/223 |
| Mê cung tự do | Có (0.7.9) | vào giữa ván | K-222/223 |
| Làng (nhà) | **Không**: `home` đưa mỗi bé về làng riêng (World 1 người) | làng chung `start{level:'village'}`, bản làng `villageLevel(content)` không `who` | K-222/223 |
| Vào giữa ván (bạn vào sau khi ván đã chạy) | Không (phòng khóa, bạn mới ⏳) | `World.addSeat`, tin `seat`, nút mời | K-222/223 |

*Giả định TẠM (xem PD-482)*: "phó bản" = màn boss/phòng boss của vùng; repo không có loại màn "phó bản" riêng (tìm 28/12 không thấy). Nếu Harry muốn một loại màn mới thì là việc khác, không làm ở đây.

### 3.2 AC (SC = đúng; FC = lỗi). Số đo: ms theo đồng hồ test, ≥ 2 máy trên relay giả hoặc `tools/lan-server.mjs`

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-1-1 | Hai bé cùng phòng, cùng vào một **màn nhiệm vụ cốt truyện** | Mỗi máy vẽ hình của bạn (đúng nghề, vị trí theo host) trong ≤ 1 000 ms sau tin `start`; vị trí bạn lệch host ≤ 1 ô sau khi đứng yên 1 s |
| AC-SOC-1-2 | Như trên với **màn boss** | Như AC-SOC-1-1; mẫu đòn boss theo số người đang có (không đổi so với hôm nay) |
| AC-SOC-1-3 | Như trên với **mê cung tự do** | Như AC-SOC-1-1 |
| AC-SOC-1-4 | Cả đội bấm về làng (đủ cờ `vlg` của mọi bạn, K-222) | Mỗi máy dựng cùng bản làng không theo cờ ai (băm lưới + điểm sinh giống nhau trên 2 lần dựng); thấy hình của nhau ≤ 1 000 ms; golden n=1 không đổi |
| AC-SOC-1-5 | Một bạn vào phòng khi ván đã chạy, đội trưởng mời (xem §5) | Bạn mới thấy cả đội và cả đội thấy bạn mới ≤ 1 000 ms sau khi bạn chấp nhận |
| AC-SOC-1-6 | Một bạn rớt mạng ≤ 150 s rồi nối lại (ở bất kỳ nơi nào trên) | Bạn trở lại đúng chỗ cũ trong tổ (hành vi `rejoinSeat` hiện có); các bạn thấy 📡 rồi mất 📡; không nhân đôi hình |
| AC-SOC-1-7 | Máy chưa có cờ tính năng (bản 0.7.x cũ) nằm trong đội | Đội giữ luật cũ (mỗi bé về làng riêng, không nút mời); máy cũ không treo, không lỗi console |
| FC-SOC-1-8 | Có > 3 người muốn vào | Giữ `MAX_MEMBERS = 3`; bạn thứ 4 nhận mã `full` 🚫 như hôm nay |
| FC-SOC-1-9 | Mọi trường hợp trên | Không cuộn dọc ở 667×375 và 932×430; không đè nút điều khiển (kiểm bằng `buttonRects()` của `mobile_shell.spec.ts`) |

AC-SOC-1-4/1-5 do K-222/223 hiện thực; thẻ này chỉ **nghiệm thu** (xem cột phụ thuộc §9).

## 4. US-SOC-2 · Chạm vào người chơi để xem thông tin

**Là** bé, **tôi muốn** chạm vào hình bạn để xem bạn mặc gì và mạnh cỡ nào, **để** biết mời hay đổi đồ với ai.

### 4.1 Luồng màn (trẻ chưa biết đọc: icon trước, chữ ngắn)

1. Chạm (hoặc bấm chuột) vào hình người chơi khác **ở bất kỳ màn nào có nhiều người** (làng chung, màn nhiệm vụ, boss, mê cung tự do) → hiện **thẻ thông tin** ở giữa màn, game vẫn chạy phía sau (không dừng sim; thẻ không che cần ảo và nút hành động chính).
2. Thẻ gồm, từ trên xuống: chân dung nghề + tên (≤ 12 ký tự; công tắc 🙈 ẩn tên của bạn đó thì chỉ hiện icon nghề) · **Cấp** · **⚡ Chiến lực** · lưới **trang bị đang mặc** (mỗi ô một icon món, viền màu theo độ hiếm, số cấp nhỏ; ô trống mờ) · lưới **chỉ số** (HP, công, thủ… đúng danh sách bảng nhân vật `charPanel`, mỗi dòng icon + số).
3. Ba nút lớn dưới thẻ, mỗi nút ≥ 56 px, icon + 1 từ: **➕ Mời** (§5) · **🔁 Đổi đồ** (§6) · **✖ Đóng**. Nút không dùng được thì xám kèm icon lý do (cùng kiểu nút Giúp: ⚔ đang đánh, ⏳ bạn đã trong tổ…).
4. Chạm ngoài thẻ hoặc ✖ → đóng. Chạm hình mình → không làm gì.

### 4.2 Dữ liệu thẻ và riêng tư

| Hiện | Không bao giờ gửi / hiện |
|---|---|
| tên hiển thị (theo công tắc 🙈), nghề, giới, cấp, ⚡ Chiến lực, chỉ số, trang bị đang mặc (id mẫu + độ hiếm + cấp + dòng chỉ số, dạng `ItemWire`) | vàng, nội dung balo, cờ cốt truyện, nhiệm vụ, pet (Harry không nêu; TẠM bỏ), tên thật, bất kỳ dữ liệu cá nhân |

*Cách lấy dữ liệu (TẠM, PD-479)*: **kéo theo yêu cầu** (pull), không gửi sẵn: bé chạm → gửi `iAsk` tới chỗ đó → máy đó trả `iCard` từ bản lưu của chính nó. Lý do: trang bị đổi liên tục; không rải dữ liệu đồ cho ai không hỏi. Máy tính payload từ bản lưu mình, **máy nhận kiểm lại** mọi `ItemWire` bằng `checkItemWire` (zero-trust), sai dạng thì bỏ và hiện thẻ "không xem được" (icon ❓), không lỗi.

### 4.3 AC

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-2-1 | Chạm hình bạn (vùng chạm rộng ≥ 44 px quanh hình, dù hình nhỏ) ở mỗi nơi trong §3.1 | Thẻ hiện ≤ 500 ms sau khi nhận `iCard` (relay giả, trễ 0); lúc chờ hiện vòng xoay ⏳ ≤ 3 s, quá hạn hiện ❓ |
| AC-SOC-2-2 | Thẻ đã mở | Có đủ: nghề, cấp, ⚡ Chiến lực, mọi ô trang bị đang mặc (khớp bản lưu của bạn đó từng món), chỉ số khớp `charPanel` của bạn đó |
| AC-SOC-2-3 | Bạn bật 🙈 ẩn tên | Thẻ không có tên, chỉ icon nghề; gói `iCard` không chứa trường tên |
| AC-SOC-2-4 | Soát gói `iCard` | Không có vàng, balo, cờ cốt truyện, pet, tên thật (test chụp gói và khẳng định tập khóa) |
| AC-SOC-2-5 | Hai hình chồng nhau tại điểm chạm | Chọn người gần điểm chạm nhất; không mở hai thẻ |
| AC-SOC-2-6 | Bạn mặc món thay đổi lúc thẻ đang mở | Không tự cập nhật (xem lúc hỏi); chạm lại thì hỏi mới. Không lỗi |
| AC-SOC-2-7 | Chạm kéo cần ảo / chạm di chuyển (di chuyển > 10 px hoặc giữ > 300 ms) | Không mở thẻ; không cản điều khiển |
| FC-SOC-2-8 | `iCard` sai dạng / `ItemWire` sai khoản | Hiện ❓, không ném lỗi, không ghi nội dung tin |
| FC-SOC-2-9 | Hỏi dồn: > 1 `iAsk` mỗi 2 s tới cùng một bạn | Bỏ qua phần dư (không trả lời), nút chạm không nhảy trạng thái |
| FC-SOC-2-10 | 667×375 và 932×430 | Thẻ không cuộn dọc, ba nút trong màn, không đè nút điều khiển |

## 5. US-SOC-3 · Mời vào tổ đội

**Là** đội trưởng, **tôi muốn** chạm bạn đang đứng ngoài tổ và mời vào, **để** bạn vào chơi cùng.

- **Đây chính là "mời vào giữa ván" của K-222/223** (PARTY-VILLAGE-MIDJOIN Cách 2A: `World.addSeat`, tin `seat`, re-lock `lock{party}`; nút mời ở K-223 commit 4). Không làm cơ chế thứ hai. Thẻ này chỉ **thêm cách mở nút mời từ thẻ thông tin** (nút ➕ ở §4.1).
- Ai mời được: **đội trưởng** (chủ phòng 👑, US-PARTY-25). Bạn được mời: bạn trong phòng nhưng chưa trong tổ (⏳), hoặc đang ở làng chung.
- Luồng: đội trưởng chạm bạn → ➕ → bên kia thấy khung lớn "👑 mời" với ✔ / ✖ (≥ 56 px) → ✔: host `addSeat` rồi gửi `start` riêng + `snap full` (K-222) → bạn vào ván. ✖ hoặc quá 30 s: yêu cầu đóng, cả hai thấy khung đóng, không ai bị phạt.
- Một yêu cầu mở mỗi người một lúc (không dồn thông báo; trùng thì bỏ).

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-3-1 | Đội trưởng chạm bạn đang ⏳, bấm ➕ | Bạn thấy khung mời ≤ 1 000 ms; nút ➕ của đội trưởng chuyển "đang chờ" |
| AC-SOC-3-2 | Bạn bấm ✔ | Bạn vào ván; mọi máy thấy `heroes` đủ ≤ 1 000 ms (khớp AC-SOC-1-5); `partyN` tăng 1 (luật K-222) |
| AC-SOC-3-3 | Bạn bấm ✖ hoặc 30 s hết | Khung đóng ở cả hai; không `addSeat`; đội trưởng có thể mời lại |
| AC-SOC-3-4 | Người không phải đội trưởng chạm bạn | Nút ➕ xám (icon 👑), không gửi gì |
| AC-SOC-3-5 | Tổ đã đủ 3 | Nút ➕ xám (icon 🚫) |
| AC-SOC-3-6 | Có máy cũ không cờ `mid` trong tổ | Nút ➕ xám (icon 🔄) — ẩn theo K-222 §4 |
| AC-SOC-3-7 | Đội trưởng rớt mạng khi lời mời đang chờ | Lời mời tự đóng, không `addSeat` dở dang |

## 6. US-SOC-4 · Giao dịch (trade) hai bên cùng xác nhận — phần chính

**Là** Nhóm bé, **tôi muốn** đặt đồ và vàng vào một cửa sổ chung, cả hai cùng xác nhận rồi mới đổi, **để** đổi đồ cho nhau an toàn.

### 6.1 Luật (Harry 28/12, thay luật cũ của PD-477 — PD-478)

1. Chạm người chơi → **🔁 Đổi đồ** → bên kia thấy yêu cầu → **chấp nhận** → mở cửa sổ giao dịch trên cả hai máy.
2. Mỗi bên có **20 ô đồ** và **một ô nhập vàng** (bàn số lớn cho trẻ). Mỗi bên chỉ đặt đồ **của mình**.
3. Mỗi bên bấm **✔ Xác nhận** → đồ và vàng của bên đó bị **KHÓA** (không thêm, bớt, đổi số).
4. Khi **cả hai** đã xác nhận → **đếm ngược 10 s** (vòng số lớn) rồi mới giao dịch thành công. Trong 10 s **ai bấm ✖ Hủy** → mở khóa cả hai bên, **phải xác nhận lại từ đầu**.
5. Bên nào **đổi đồ hoặc vàng** thì **xác nhận của bên kia bị xóa** (mở khóa phía bên kia, đếm ngược nếu đang chạy thì dừng).
6. **Chống lỗi**: rớt mạng giữa 10 s → hủy cả giao dịch, không mất đồ, không nhân đôi. Đồ đang mặc / đã khóa ⭐ (ưa thích) / vật nhiệm vụ / pet / đang nằm trong giao dịch khác → **không bỏ được vào ô**.

*Giả định TẠM đã ghi (PD-478..481): ⭐ "ưa thích" = cờ `locked` của món (`whyNotTradable` trả `LOCKED`, UI Balo gọi "khóa ⭐"); vàng chỉ chuyển qua lại, không tạo vàng mới và không phí; giá tự do (không bậc giá).*

### 6.2 Dùng lại gì / đổi gì (đã đọc code 28/12)

| Phần | Hiện có | Dùng lại? |
|---|---|---|
| Lệnh `trade.prepare / commit / abort`, sổ `requestId` chống chạy trùng (`trade:<id>:prep|commit|abort`), `commit/abort` đọc `trades[id].state` nên chạy lại sau tắt app không đổi hai lần | `src/domain/commands/tradeCommands.ts` | **Dùng lại nguyên cơ chế hai pha.** Sửa luật kiểm đầu vào (bên dưới) |
| Bản lưu: `character.trades` (`TradeRecord`: `state prep/done/void`, `give{itemIds,gold}`, `get{items,gold}`, `peer`, `at`, `canExpire`, `got`) và `character.escrowGold` (vàng giữ chỗ) | `src/domain/records.ts` | **Dùng lại.** Nới giới hạn mảng `itemIds` / `items` từ `max(3)` lên `max(20)` (nới thì bản lưu cũ vẫn đọc được) |
| Món đang giữ ẩn khỏi bán / mặc / tự bán / đổi khác (`heldItemIds`), kiểm "đổi được không" (`whyNotTradable`: NOT_OWNED, EQUIPPED, LOCKED, FORBIDDEN pet, QUEST_ITEM, HELD) | `src/domain/trade/trade.ts` | **Dùng lại nguyên** — đúng yêu cầu "mặc / khóa / ưa thích không bỏ vào ô" |
| Kiểm đồ trên dây (zero-trust) `checkItemWire`, `ItemWire` | `trade.ts`, `protocol.ts` | **Dùng lại nguyên** |
| Sức chứa balo `bagHasRoom(items, incoming, leaving)`, `BAG_CAPACITY = 200`, `tReady{why:'bagFull'}` | `trade.ts` | **Dùng lại**; `incoming` lên tới 20 |
| Kho đồ của chính bé `TradeVault` (`findItem/prepare/commit/abort/pending/state`) | `src/party/tradeVault.ts` | **Dùng lại** (`prepare` nhận nhiều món + vàng cả hai bên) |
| Điều phối `TradeEngine`: host điều phối không chạm bản lưu bé khác; `tOffer→tAns→đếm→tPrep→tReady→tDo→tDone/tStop`; `tAsk` nối lại khi thấy giao dịch `prep`; một giao dịch mở mỗi bé; công tắc phụ huynh `enabled()`; huỷ khi rớt mạng trước `prep` (`online()`) | `src/party/trade.ts` (559 dòng, `trade.test.ts`) | **Dùng lại khung và pha sau đếm (`prep→ready→do→done`, khôi phục `tAsk`).** Đổi: thêm pha **cửa sổ chỉnh** (đặt/bớt/vàng/khóa) trước pha đếm; `TRADE_COUNT_MS` 5 000 → **10 000**; ✖ trong đếm (`answer(id,false)`) đổi từ "đóng hẳn" thành "mở khóa cả hai, về pha chỉnh" |
| Kiểm lời đề nghị `checkOffer`, `TRADE_MAX_ITEMS = 1`, `tradePriceTiers` (3 bậc), `tradeNeedsWarn` (⚠ giữ nút 1,5 s) | `trade.ts` + `trade.tsx` | **Bỏ** (luật bậc giá/một món không còn). Thay bằng: ≤ 20 món mỗi bên, vàng 0..999 999 mỗi bên, ít nhất một bên có đồ hoặc vàng > 0 |
| Kiểm đầu vào của `tradePrepare` ("đúng một món", "một bên món một bên vàng", bậc giá) | `tradeCommands.ts` | **Sửa**: ≤ 20 món mỗi bên, vàng cả hai bên được, tổng một bên > 0; **thêm** kiểm vàng khả dụng (`gold − escrowGold ≥ give.gold`) |
| Khung giao diện cũ `src/ui/trade.tsx` (640 dòng) + `trade.css` | giao diện chọn món + 3 bậc xu | **Làm lại** theo cửa sổ 2 bên (§6.4); giữ khung mở/đóng, kết nối `TradeEngine`, công tắc phụ huynh |
| Giao thức: `tOffer/tAns/tPrep/tReady/tDo/tDone/tStop/tAsk`; `TradeSide{items≤3, gold}` | `protocol.ts` | **Dùng lại 7 tin.** `TradeSide.items` nới `max(3)` → `max(20)`; thêm 4 tin mới (§7). `tOffer` thành "yêu cầu mở cửa sổ" (hai bên rỗng) |
| Chỉ cho đổi ở sảnh / màn kết quả (`TradePort.canTrade`) | `trade.ts` | **Nới** (PD-480): thêm làng chung |
| Công tắc phụ huynh "Đổi đồ giữa bạn" ở máy chủ phòng (TRD-01 M-10) | `TradePort.enabled()` | **Giữ nguyên** |

### 6.3 Luồng trạng thái (chủ phòng điều phối, `TradeEngine`)

```mermaid
stateDiagram-v2
    [*] --> Hỏi: A chạm B → 🔁 (tOffer)
    Hỏi --> Chỉnh: B ✔ (tAns ok), mở cửa sổ cả hai máy
    Hỏi --> Đóng: B ✖ hoặc 30 s (TRADE_ANSWER_MS)
    Chỉnh --> Chỉnh: đặt/bớt đồ, đổi vàng (xóa ✔ của bên kia, tLock off)
    Chỉnh --> ChờBên: một bên ✔ Xác nhận (tLock on → KHÓA bên đó)
    ChờBên --> Chỉnh: bên chưa khóa sửa → xóa ✔ bên kia / bên đã khóa bấm ✖
    ChờBên --> Đếm: bên còn lại cũng ✔ (cả hai khóa)
    Đếm --> Chỉnh: ai bấm ✖ Hủy → mở khóa cả hai, xác nhận lại từ đầu
    Đếm --> Đóng: rớt mạng bất kỳ bên (chưa giữ chỗ) → hủy cả giao dịch
    Đếm --> Giữ: hết 10 s (tPrep: giữ chỗ đồ + vàng ở BẢN LƯU CỦA MỖI BÉ)
    Giữ --> Đóng: tReady lỗi (hết chỗ balo / vàng không đủ / món không còn) → abort cả hai
    Giữ --> Xong: tDo lần lượt (A chỗ nhỏ trước), tDone → cả hai thấy MỘT kết quả
    Giữ --> Giữ: rớt mạng ở đây → tAsk khi nối lại (150 s), cả hai ra cùng một kết quả
    Xong --> [*]
    Đóng --> [*]
```

Giữ chỗ (escrow) **chỉ xảy ra sau khi hết 10 s**, nên rớt mạng trong 10 s không có gì để hoàn: hủy là xong, đồ và vàng chưa rời bản lưu ai. Rớt mạng ở pha `Giữ` dùng nguyên cơ chế khôi phục có sẵn (`recover()`, `tAsk`, `TradeRecord.state` + `got`).

### 6.4 Luồng màn cho trẻ chưa biết đọc (nút ≥ 56 px, icon trước; **Dom ra spec trước khi FE làm**)

Cửa sổ nằm giữa màn ngang, hai nửa: **mình (trái)** · **bạn (phải)**. Không cuộn dọc ở 667×375 và 932×430.

| Vùng | Nội dung |
|---|---|
| Đầu mỗi nửa | chân dung nghề; chấm trạng thái: ⚪ đang chỉnh · 🔒 đã khóa (✔ xác nhận) |
| Lưới đồ | 20 ô mỗi bên (5×4); ô đồ = icon món + viền độ hiếm + số cấp. Chạm ô trống của mình → mở **bộ chọn đồ** (lưới balo chỉ các món đặt được; món không đặt được xám kèm icon lý do 👕 đang mặc · ⭐ khóa · 📜 nhiệm vụ · 🐾 pet · 🔁 đang trong giao dịch). Chạm món đã đặt → bỏ ra. Nửa bạn chỉ xem; chạm món bạn → xem chi tiết đọc-một-chiều |
| Ô vàng | 🪙 + số; chạm → **bàn số lớn** (0–9, ⌫, ✖ xóa hết, ✔ xong), mỗi phím ≥ 56 px; kẹp tối đa = vàng khả dụng của mình; ô vàng của bạn chỉ xem |
| Dưới giữa | **✔ Xác nhận** (lớn, xanh) → sau khi cả hai khóa: vòng đếm **10…1** to ở giữa + **✖ Hủy** lớn (đỏ) |
| Đang khóa | ô của bên khóa chuyển nền xám + 🔒, không chạm được; muốn sửa phải ✖ Hủy |
| Kết thúc | ✅ hiệu ứng, balo cập nhật; thất bại: icon lý do (📡 rớt mạng · 🎒 balo đầy · 🪙 thiếu vàng · ✖ bạn hủy) |

Giảm chuyển động: vòng đếm vẫn hiện số, bỏ hoạt ảnh quay.

### 6.5 AC giao dịch

Số đo: cổng giả `TradePort` (như `trade.test.ts`) + e2e 2 trình duyệt qua `tools/lan-server.mjs`.

**Mở cửa sổ**

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-4-1 | A chạm B → 🔁, B bấm ✔ | Cả hai máy mở cửa sổ ≤ 1 000 ms; hai bên rỗng, chưa ai khóa |
| AC-SOC-4-2 | B bấm ✖ hoặc 30 s không trả lời | Khung đóng ở cả hai; không giữ chỗ gì |
| AC-SOC-4-3 | Công tắc phụ huynh "Đổi đồ giữa bạn" TẮT (máy chủ phòng) | Nút 🔁 xám (icon 🔒); không gửi `tOffer` |
| AC-SOC-4-4 | Mình hoặc bạn đã có một giao dịch mở | Nút 🔁 xám (icon ⏳); một giao dịch mở mỗi bé (như hôm nay) |
| AC-SOC-4-5 | Đang ở nơi chưa cho đổi (PD-480: trong ván chiến đấu) | Nút 🔁 xám (icon ⚔); chỉ cho: làng chung, sảnh, màn kết quả |

**Đặt đồ, vàng**

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-4-6 | Mỗi bên đặt đồ | Tối đa **20 ô** mỗi bên; ô thứ 21 không có (lưới 20 ô); mỗi món chỉ đặt một lần |
| AC-SOC-4-7 | Bé chọn món **đang mặc** | Không bỏ vào ô; ô chọn xám kèm icon 👕; không gửi tin |
| AC-SOC-4-8 | Món **khóa ⭐ (ưa thích)** | Không bỏ vào ô; icon ⭐ |
| AC-SOC-4-9 | Món nhiệm vụ / pet / đang trong giao dịch khác (`heldItemIds`) | Không bỏ vào ô; icon 📜 / 🐾 / 🔁 |
| AC-SOC-4-10 | Nhập vàng | Chỉ số nguyên 0..999 999; không vượt vàng khả dụng của mình (`gold − escrowGold`); nhập quá thì kẹp về tối đa và hiện rung nhẹ ⚠ |
| AC-SOC-4-11 | Một bên đặt/bớt đồ hoặc đổi vàng | Bên kia thấy thay đổi ≤ 1 000 ms (tin tăng dần `tPut/tTake/tGold`, không gửi cả danh sách 20 món một tin) |
| AC-SOC-4-12 | Máy nhận một món bạn đặt có `ItemWire` sai (`checkItemWire` lỗi) | Bỏ món đó, không hiện; không lỗi console; bạn đặt vẫn thấy món đó cho tới khi nhận `tStop` (không đồng bộ lệch âm thầm: máy nhận gửi `tStop{why:'fail'}`) |

**Xác nhận, khóa, đếm ngược**

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-4-13 | Bé bấm ✔ Xác nhận | Đồ và vàng bên đó **khóa**: không thêm, không bớt, không đổi số (các nút bị xám, ô vàng không mở bàn số); chấm 🔒 hiện ở cả hai máy ≤ 1 000 ms |
| AC-SOC-4-14 | Chỉ một bên đã xác nhận | **Không** đếm ngược; bên chưa xác nhận vẫn sửa được phần của mình |
| AC-SOC-4-15 | Cả hai đã xác nhận | Cả hai máy hiện đếm ngược từ **10** (10, 9 … 1) trong 10 000 ms ± 500 ms (đồng hồ host); chưa chuyển đồ hay vàng |
| AC-SOC-4-16 | Hết 10 s, không ai hủy | Giao dịch chạy `prep → ready → do → done`; kết quả: đồ và vàng của A sang B, của B sang A **đúng một lần** |
| AC-SOC-4-17 | Trong 10 s, ai bấm ✖ Hủy | Đếm ngược dừng; **cả hai bên mở khóa**; cả hai ✔ bị xóa; phải xác nhận lại từ đầu; chưa giữ chỗ gì ở bản lưu nào |
| AC-SOC-4-18 | Bên A đã ✔ (khóa), bên B (chưa ✔) đổi đồ hoặc vàng | **Xác nhận của A bị xóa** (A mở khóa); đếm ngược (nếu có) không chạy; A thấy B vừa đổi gì |
| AC-SOC-4-19 | Sau Hủy, một bên đổi đồ/vàng | ✔ của bên kia (nếu bên kia đã ✔ lại) bị xóa theo AC-SOC-4-18 |
| AC-SOC-4-20 | Hai bên bấm ✔ cùng lúc / trong 100 ms | Host xếp theo thứ tự nhận, cả hai khóa, đếm ngược bắt đầu **một lần** (không hai bộ đếm) |

**Chống lỗi mạng và nhân đôi** (rủi ro chính: bé không được mất đồ cũng không được có đồ gấp đôi)

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-4-21 | **Rớt mạng của một bên trong 10 s đếm ngược** (hoặc ở pha chỉnh/khóa) | **Hủy cả giao dịch** trên máy còn lại ngay khi host biết (≤ 3 s, `away`); không giữ chỗ nào; **đồ và vàng của cả hai nguyên vẹn** (so băm bản lưu trước/sau bằng nhau); biểu tượng 📡 → hiện ✖ + "bạn rớt mạng" bằng icon |
| AC-SOC-4-22 | Máy rớt mạng nối lại sau khi giao dịch đã hủy | Máy đó thấy cửa sổ đóng; không còn `trades[id].state = 'prep'`; không còn `escrowGold` treo |
| AC-SOC-4-23 | Chủ phòng (host) rớt trong 10 s | Hủy giao dịch (host chuyển quyền §12 MULTIPLAYER không kế thừa giao dịch dở trước khi giữ chỗ); đồ/vàng nguyên vẹn |
| AC-SOC-4-24 | Rớt mạng **sau** khi hết 10 s (đã `prep`, chưa xong) | Nối lại ≤ 150 s: cả hai máy ra **cùng một kết quả** (xong cả hai hoặc không đổi gì) bằng `tAsk`/`recover()`; không nhân đôi, không mất (tái dùng ca TC-041 hiện có) |
| AC-SOC-4-25 | Chạy lại `trade.commit` / `trade.abort` hai lần (tắt app giữa chừng, tin tới trùng) | Không đổi hai lần (sổ `requestId` + đọc `trades[id].state`); `escrowGold` về 0 sau xong |
| AC-SOC-4-26 | Tổng vàng và tổng số món của hai bé trước và sau giao dịch xong | **Bằng nhau** (vàng chỉ chuyển; không tạo, không mất; không phí) |
| AC-SOC-4-27 | Món đang nằm trong giao dịch giữ chỗ | Ẩn khỏi bán / mặc / tự bán / Sắp xếp / đổi khác (`heldItemIds` hiện có) |
| AC-SOC-4-28 | Bên nhận **balo không đủ chỗ** (`bagHasRoom` sai với 20 món vào) | Lúc giữ chỗ `tReady{ok:false, why:'bagFull'}` → `abort` cả hai, **không** chuyển một phần; cả hai thấy 🎒; đồ/vàng nguyên vẹn |
| AC-SOC-4-29 | Vàng không đủ lúc giữ chỗ (đã tiêu giữa chừng) hoặc món không còn trong balo | `abort` cả hai; icon 🪙 / ✖; nguyên vẹn |
| AC-SOC-4-30 | Hai bên cùng đề nghị cho nhau cùng lúc | Chỉ một giao dịch mở (đề nghị đến trước thắng); đề nghị còn lại bị từ chối nhẹ (icon ⏳) |
| AC-SOC-4-31 | Chuyển nơi chơi (vào ván, tới boss) giữa lúc đang có cửa sổ | Hủy cả giao dịch (chưa `prep`) hoặc chạy nốt khôi phục (đã `prep`); không treo cửa sổ |
| FC-SOC-4-32 | Gói tin giao dịch sai dạng / `id` không thuộc phòng / từ chỗ không phải hai bên | Bỏ qua, không lỗi, không ghi nội dung (như hôm nay) |

**Màn hình**

| Mã | Khi | Thì |
|---|---|---|
| AC-SOC-4-33 | Cửa sổ ở 667×375 và 932×430 | Không cuộn dọc; 2 lưới 5×4, ô vàng, ✔/✖ trong màn; mọi nút ≥ 56 px, ô đồ ≥ 44 px (kiểm `buttonRects()`); tôn trọng `--sa-*` |
| AC-SOC-4-34 | Bật giảm chuyển động | Vòng đếm 10 s hiện số, không quay |
| AC-SOC-4-35 | Mọi trạng thái trong cửa sổ | Hiểu được chỉ bằng icon (không câu văn); chữ không quá 2 từ |

### 6.6 Rủi ro đã nêu (không phải câu hỏi)

- Giá tự do + 20 món: bé có thể "tặng" món mạnh hoặc bị gạt (đòi vàng thấp). Luật cũ PD-477 ngăn bằng 3 bậc giá + ⚠ giữ nút; **Harry ghi đè** (PD-478). Còn lại để chống: hai bên cùng xác nhận + khóa + 10 s + ✖ Hủy + công tắc phụ huynh. Không thêm tính năng bảo vệ khác. Ghi vào báo cáo cho Harry biết (tin cậy: cao rằng rủi ro có).
- Bộ chọn đồ có 200 ô balo: Dom cần thiết kế để chọn nhanh (lọc theo loại) — nếu cần lọc thì Dom/PO quyết, BA không thêm.

## 7. Sự kiện relay / giao thức mới (`src/net/protocol.ts`)

Relay `tools/relay/core.mjs`: **không đổi** (chuyển nguyên `d`; giới hạn 16 KB/tin, 600/500 tin mỗi phòng). Cần 1 test relay: 40 tin `tPut/tTake` liên tiếp trong 10 s không chạm giới hạn tốc độ phòng.

`PROTOCOL_VERSION`: K-222 đưa lên 5 (có `seat`). Thẻ này thêm tin → **6** (bài học P4: thêm tin mới phải tăng phiên bản; làm sau K-222 commit 1 để không đụng số). `PROTOCOL_FEATURES` giữ 4. Cờ tính năng trong `hello.f` (K-222): thêm `soc` (thẻ + giao dịch mới). Máy không có `soc` → nút 🔁 và chạm-thẻ xám, không gửi tin mới.

| Tin (`k`) | Hướng | Trường | Kích thước | Mới/đổi |
|---|---|---|---|---|
| `iAsk` | bé → bạn (`to:seat`) | `{}` | < 50 B | mới |
| `iCard` | bạn → người hỏi | `{n?, cls, g, lv, pw, st: Record<string,number>, eq: ItemWire[≤9]}` — `pw` = ⚡ Chiến lực | ≤ ~4 KB (9 món × ~300 B + chỉ số) | mới |
| `tOffer` | bé → host → bạn | `{id?, to?, from?, give, want}`; với luật mới `give/want` rỗng = "mở cửa sổ" | nhỏ | **đổi nghĩa** (dạng schema giữ) |
| `tAns` `tPrep` `tReady` `tDo` `tDone` `tStop` `tAsk` | như hiện có | như hiện có | nhỏ | **giữ** |
| `tPut` | bé → host → bạn | `{id, item: ItemWire}` (một món một tin) | ≤ ~350 B | mới |
| `tTake` | như trên | `{id, key}` (`key` = id mẫu + chỉ số băm ngắn, do máy tạo khi `tPut`) | nhỏ | mới |
| `tGold` | như trên | `{id, gold: 0..999999}` | nhỏ | mới |
| `tLock` | như trên | `{id, on: boolean}` (`on:true` = ✔ Xác nhận, `on:false` = ✖ Hủy / mở khóa) | nhỏ | mới |
| `TradeSide.items` | — | `max(3)` → `max(20)` | — | **đổi schema** |

Máy đếm ngược theo **đồng hồ host** (một nguồn): host phát mốc `count{ms}` (sự kiện có sẵn của `TradeEngine`, 5 s → 10 s); các máy chỉ vẽ.

Mọi tin vào qua `safeParse`, sai dạng → bỏ, không ghi nội dung. Lỗi gặp `ItemWire` sai khoản thì `tStop{why:'fail'}` (đã có).

## 8. An toàn trẻ em (checklist, Dev và QC đối chiếu)

| Luật | Cách đạt | AC |
|---|---|---|
| Không chat chữ, không icon-chat, không sticker, không giọng nói | Phần chat bị loại; không thêm tin nào mang chữ/ảnh do bé tạo | AC-SOC-8-1: soát `AppMsg` mới — không trường chuỗi tự do (chỉ id mẫu, số, boolean) |
| Không dữ liệu cá nhân | Thẻ chỉ có tên nhân vật ≤ 12 ký tự (🙈 ẩn tên giữ), nghề, cấp, ⚡, chỉ số, trang bị; không vàng/balo/cờ cốt truyện | AC-SOC-2-3, 2-4 |
| Không người lạ | Chỉ trong phòng ≤ 3 (LAN, mã phòng) | AC-SOC-1-8 |
| Không hộp quà may rủi, không ép nạp tiền | Giao dịch quyết định hai bên, không xác suất, vàng trong game | AC-SOC-4-26 |
| Không gửi gì ra ngoài | Chỉ qua relay phòng; không lưu nội dung ở relay | luật relay hiện có |
| Mỗi yêu cầu (mời, giao dịch) từ chối được 1 chạm, hết hạn 30 s | ✖ lớn ≥ 56 px | AC-SOC-3-3, 4-2 |
| Không dồn yêu cầu | Một yêu cầu mở mỗi bé một lúc | AC-SOC-3 (mục §5), 4-4 |
| Phụ huynh tắt được giao dịch | Công tắc "Đổi đồ giữa bạn" (đã có) | AC-SOC-4-3 |

## 9. Chia thẻ Dev đề xuất (có thứ tự, phụ thuộc)

Đơn vị là thẻ (không tách sub-task). Ước lượng giờ agent đã gồm test. **Dom (Designer) ra spec trước** vì story FE cần design_spec + ma trận data × UI (skill BA §2).

| Thứ tự | Thẻ đề xuất | Vai / ghế | Giờ | Phụ thuộc | Xong khi |
|---|---|---|---|---|---|
| 0a | **SOC-D · spec 3 màn**: thẻ thông tin, cửa sổ giao dịch (20 ô ×2, bàn số, đếm 10 s, bộ chọn đồ), khung mời; 8 trạng thái; 667×375 và 932×430 | Designer · Dom | 6 | — | `design_spec` + ma trận data × UI + DQ |
| 0b | **SOC-1 · domain giao dịch nhiều món**: `tradePrepare` 20 món + vàng hai bên + kiểm vàng khả dụng; `TradeRecord`/`TradeSide` nới 20; `bagHasRoom` N món; bỏ bậc giá; test chạy lại commit/abort | Dev BE · Justin | 6 | — (độc lập, Ben soát) | `vitest src/domain src/services/local/trade.test.ts` xanh; golden không đổi; boundaries sạch |
| 1 | **SOC-2 · giao thức v6**: `iAsk/iCard`, `tPut/tTake/tGold/tLock`, `TradeSide` 20, cờ `soc`, `PROTOCOL_VERSION 6`; test parse cũ/mới + relay nhận `v:6` + giới hạn tốc độ | Dev BE · Justin | 4 | **K-251227-222 commit 1** (v5, cờ `f`) | `vitest src/net tools/relay` xanh |
| 2a | **SOC-3 · `TradeEngine` chế độ cửa sổ**: pha chỉnh/khóa, đếm 10 s, ✖ về pha chỉnh, rớt mạng hủy, xóa ✔ khi bên kia sửa, `prep` chỉ sau đếm; mở rộng `canTrade` cho làng | Dev BE · Justin | 9 | SOC-1, SOC-2 | `src/party/trade.test.ts` thêm AC-SOC-4-13..31 xanh |
| 2b | **SOC-4 · dữ liệu thẻ thông tin**: dựng `iCard` từ bản lưu (reuse hàm ⚡ Chiến lực của `charPanel`, `itemToWire`), kiểm máy nhận, test riêng tư (tập khóa) | Dev BE · Justin | 4 | SOC-2 | AC-SOC-2-2..4, 2-8, 2-9 xanh |
| 3a | **SOC-5 · chạm chọn người + thẻ**: hit-test hình bạn ≥ 44 px ở `MazeScene` (làng chung + ván), thẻ thông tin, nút ➕ 🔁 | Dev FE · Will | 8 | SOC-D, SOC-4; làng chung cần **K-223 commit 5–6** | AC-SOC-2-1..10 + e2e 2 máy 3 cỡ |
| 3b | **SOC-6 · cửa sổ giao dịch** (chỉ UI + nối `TradeEngine`): 2×20 ô, bàn số, ✔/✖, vòng 10 s, bộ chọn đồ, icon lý do | Dev FE · Hank | 12 | SOC-D, SOC-3 | AC-SOC-4-1..35 (phần UI) + e2e 2 trình duyệt |
| 3c | **SOC-7 · nối nút mời vào thẻ**: mở khung mời của K-223 từ ➕ (không làm cơ chế mời mới); khung chấp nhận ✔/✖ | Dev FE · Will | 3 | **K-223 commit 4** (nút mời), SOC-5 | AC-SOC-3-1..7 |
| 4 | **SOC-8 · nghiệm thu LAN mọi nơi**: e2e 2–3 máy ở làng, màn nhiệm vụ, boss, tự do (AC-SOC-1-1..9) | QC/Tester | 6 | K-222/223 xong, SOC-5 | e2e xanh 3 cỡ |

Tổng ≈ 58 giờ agent (BE 23, FE 23, Designer 6, test 6). Đường găng: K-222 commit 1 → SOC-2 → SOC-3 → SOC-6 (≈ 33 giờ). **SOC-1 và SOC-D bắt đầu ngay** (không phụ thuộc K-222/223). Ben soát SOC-1/SOC-3 (chống nhân đôi). Thẻ này không tạo thẻ con; Jarvis tạo thẻ board theo bảng.

Phụ thuộc K-222/223 (đang `blocked` chờ gộp 0.7.9): SOC-2, SOC-5 (phần làng), SOC-7, SOC-8. Nếu K-222/223 trễ: SOC-1, SOC-D, SOC-3 (làm với `canTrade` = sảnh/kết quả) và SOC-4 vẫn chạy được; trade trong làng bật sau.

## 10. Câu hỏi còn mở (không chặn; đã có mặc định trong PD)

Mọi chỗ mơ hồ đã chốt TẠM vào `PO-DECISIONS` (PD-478..482), kèm độ tin cậy. Không có câu hỏi nào cần Harry trả lời trước khi Dev nhận thẻ.

## Tư duy phía sau

- **Nguồn**: code `origin/feat/0.4.3` (đã đọc `protocol.ts`, `src/party/trade.ts`, `tradeVault.ts`, `domain/trade/trade.ts`, `tradeCommands.ts`, `records.ts`), `MULTIPLAYER.md`, `INTERNET-PLAY.md` §4, PD-477, PARTY-VILLAGE-MIDJOIN (đọc ở gốc repo), hai chỉ đạo của Harry 28/12 (chat bỏ hẳn; trade là phần chính với 6 luật).
- **Lựa chọn**: dùng lại khung hai pha + escrow đã có vì nó chống nhân đôi đã được kiểm (TC-041); chỉ thêm pha cửa sổ trước đếm và đưa giữ chỗ sau đếm, nên rớt mạng trong 10 s không cần hoàn tác gì. Thẻ thông tin dùng kéo-theo-yêu-cầu để không rải dữ liệu đồ. Mời tổ dùng lại cơ chế K-222/223, không làm hai đường.
- **Giả định (đều ghi PD)**: ⭐ ưa thích = `locked`; "phó bản" = màn boss; pet không có trên thẻ; trade ở làng chung + sảnh + kết quả, không giữa ván; mời chỉ đội trưởng; không phí giao dịch.
- **Độ tin cậy**: reuse trade/escrow: cao (đọc mã). Số giờ: trung bình (giao dịch 20 món mới hơn ước tính cũ 15 giờ cho 1 món). Tương thích với K-222/223: trung bình (chưa thấy mã của hai thẻ đó).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu: 4 phần (thấy nhau, thẻ thông tin, mời tổ, giao dịch 2 bên); bỏ chat theo Harry; đọc lại khung trade/escrow; sự kiện relay; an toàn trẻ em; 9 thẻ Dev; PD-478..482 · K-251228-249 | (BA) Celine (BA-1) |
