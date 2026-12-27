# Nghiệm thu LAN xã hội 0.8.1 · đợt A (SOC-1 / SOC-2 / SOC-3 / SOC-8)
Phiên bản: v1.00 · 2026-12-28
Thẻ K-251228-SOC-8 · Tester Anna (QT-2) · bản thử: `origin/feat/lan-081` @ 2496a856 · nguồn AC: `Docs/product/LAN-SOCIAL.md` (nhánh docs/k249-lan-social), thiết kế `Docs/design/LAN-SOCIAL-UI.md`
Môi trường: relay cục bộ `tools/relay` (không dùng Fly), vite cổng 5345, relay 5346, Chromium ngầm 2–3 máy; cỡ 932×430 (chính), 667×375, 1180×820. Kịch bản: `tests/e2e/soc8_a.spec.ts` (mới, trên nhánh qa/soc8); bằng chứng: `Docs/qa/soc8/ev/` (log-<cỡ>.txt có số đo, ảnh .png, run-*.txt = đầu ra Playwright). Không sửa code sản phẩm.
Ghi chú tải máy: load average 8–35 suốt đợt (máy dùng chung, có tester khác chạy song song) — các số đo thời gian bên dưới là số dưới tải.

## Tổng hợp: 23 AC → **18 Pass · 5 Fail · 0 Blocked**
Fail: AC-SOC-1-5, AC-SOC-2-5, AC-SOC-2-7, AC-SOC-3-2, AC-SOC-3-4 (chi tiết ở `BUGS.md`, 6 bug).

| AC | KQ | Bằng chứng / số đo |
|---|---|---|
| AC-SOC-1-1 (màn nhiệm vụ cốt truyện) | Pass | Màn `gen:forest|s=MQ01-01`. Hình bạn hiện sau tin `start`: A thấy B 287/392/373 ms, B thấy A 271/367/387 ms (932/667/1180). Lệch vị trí host↔máy bạn 0,0–0,3 px (< 1 ô = 64). Nghề khớp (guardian/mage). Không lỗi console, không cuộn dọc. `ev/log-*.txt` dòng `ac11-story`, ảnh `ev/ac11-story-A-*.png` |
| AC-SOC-1-2 (màn boss) | Pass | `boss:forest|s=MQ02-04` (cả hai đã xong 7 nhiệm vụ trước, chế độ 📜). 44–160 ms sau `start`; lệch 0,0–0,2 px; boss MossBear hp 33480 với 2 người (chưa có số "hôm nay" để so cứng; không thấy khác lạ). Dòng `ac12-boss`, ảnh `ev/ac12-boss-A-*.png` |
| AC-SOC-1-3 (mê cung tự do) | Pass | `gen:forest:…|q=…`. A thấy B 337/207/351 ms, B thấy A 348/209/547 ms; lệch ≤ 0,6 px; nghề ranger khớp. Dòng `ac13-free`, ảnh `ev/ac13-free-A-*.png` |
| AC-SOC-1-4 (cả đội về làng) | Pass | Hash lưới 27×19 + 21 NPC giống nhau trên hai máy (4036256196) ở cả 3 cỡ, `level=village`, 2 hình; thấy nhau 262–317 ms (A) và 280–447 ms (B) sau `start` làng. Golden n=1: `git diff v0.7.7..HEAD -- src/sim/golden` rỗng (không chạy lại vitest golden, chỉ soát diff). Dòng `ac14`, ảnh `ev/ac14-village-A-*.png`. Giới hạn: "2 lần dựng" = 2 máy dựng, không dựng lại 1 máy lần 2 |
| AC-SOC-1-5 (vào giữa ván) | **Fail** | Chức năng đúng (C ✔ → vào cùng màn, 3 hình trên cả 3 máy) nhưng thời gian: từ lúc C chạm ✔ tới khi 3 hình hiện: A 1300–2273 ms, B 1444–2343 ms, C 1744–3254 ms (11 lần đo, 3 cỡ, load 8–25) — mọi lần > 1000 ms (chặn dưới 1300 ms ở host). Mốc: invAns tới A ~0,5–1,0 s, A gửi `start` cho C ~1,3–1,6 s, C dựng maze ~1,7–2,4 s. Kèm lỗi console mỗi lần (BUG-SOC8-02). Dòng `ac15`/`ac32/15`, `ev/ac32-after-Kem-*.png` |
| AC-SOC-1-6 (rớt mạng rồi nối lại) | Pass | 932×430: đóng WebSocket của B → A thấy B `removed` sau 112–570 ms, HUD A có chữ 📡 (1); B quay về màn chọn đường mạng, bấm `lobby-rejoin` (hành vi `rejoinSeat` sẵn có) → chỗ cũ (seat 1), 📡 = 0, hero A = 2 / B = 2, `removed=false`, không nhân đôi. Dòng `ac16`, ảnh `ev/ac16-A-away-*.png`, `ac16-A-back-*.png`, `ac16-B-dropped-*.png`. Lưu ý: nối lại cần bé bấm nút rejoin (không tự nối) |
| AC-SOC-1-7 (máy cũ không cờ) | Pass | 932×430: C xoá hết cờ ở `hello.f` (`f=[]` — giả lập bản 0.7.x). 3 hình đủ ở 3 máy, C đi được (1785→1905, A thấy 1906); bấm Về làng → mỗi bé về làng riêng (A/B/C: `village`, heroes 1, party false), lỗi console 0, không treo. Dòng `ac17`, ảnh `ev/ac17-*.png` |
| FC-SOC-1-8 (bạn thứ 4) | Pass | Phòng 3 người đang chơi, bạn thứ 4 nhập mã: `lobby-error` "🚫👥 / Phòng đầy", không vào phòng, phòng vẫn 3. Dòng `fc18`, ảnh `ev/fc18-D-full-932x430.png` |
| AC-SOC-2-1 (chạm hình → thẻ) | Pass | Thẻ hiện 20–29 ms sau `iCard` (≤ 500) ở cả 3 cỡ; trạng thái `loading(⏳)→full`; vùng chạm sprite rộng 87–118 px trang. Mở được ở: mê cung tự do (3 cỡ), nhiệm vụ cốt truyện, boss, làng chung (932×430: 25/22/17 ms). Sim vẫn chạy khi thẻ mở (world.time 6700→7233 ở lượt đo lúc máy nhẹ). Chưa đo nhánh "quá 3 s → ❓" ở máy này. Dòng `ac21*`, ảnh `ev/ac21-card-*.png` |
| AC-SOC-2-2 (nội dung thẻ) | Pass | Gói `iCard.eq` nhận được == `buildInfoCard` từ bản lưu của B từng món (id/độ hiếm/cấp/dòng chỉ số; 9 món); số ô đồ/ô trống 9+1, tên, ⚡, HP/Mana/ATK/DEF/SPD khớp (ví dụ 247,101,30,21,228). 3 cỡ. Dòng `ac22` |
| AC-SOC-2-3 (🙈 ẩn tên) | Pass | B bật 🙈: gói `iCard` khóa = cls,eq,g,lv,pw,st (không có `n`), thẻ hiện icon 🙈 + chân dung, văn bản thẻ không chứa tên (`data-state=few`). Dòng `ac23`, ảnh `ev/ac23-hide-932x430.png` |
| AC-SOC-2-4 (soát gói iCard) | Pass | Khóa gói: `cls,eq,g,lv,n,pw,st`; khóa mỗi món: `id,lines,lv,rarity`; chuỗi JSON không chứa vàng/balo/cờ/pet. Dòng `ac24` |
| AC-SOC-2-5 (hai hình chồng) | **Fail** | B và C cách nhau 17 px trang; chạm đúng tâm C mở thẻ của B (Sua) thay vì C (Kem) — chọn người đầu tiên trong danh sách chứ không phải gần điểm chạm nhất. Không mở hai thẻ. Dòng `ac25`, ảnh `ev/ac25-tapC-932x430.png`. Đọc code: `MazeScene.tapMate` `return` ở hero đầu lọt vùng chạm |
| AC-SOC-2-6 (đổi trang bị lúc thẻ mở) | Pass | B tháo 2 món (9→7) khi thẻ A đang mở: sau 2,5 s thẻ vẫn 9 ô (không tự cập nhật), không lỗi console; đóng, chạm lại → 7 ô. 3 cỡ. Dòng `ac26` |
| AC-SOC-2-7 (kéo / giữ không mở thẻ) | **Fail** (thấp) | Kéo 25 px và giữ 600 ms: không mở (đúng). Kéo **11 px** (AC: > 10 px không mở): vẫn mở thẻ. Code `watchMateTaps` dùng ≤ 12 px và ≤ 400 ms (AC: 10 px / 300 ms). Giữ 350 ms chưa chứng minh được (trễ test > 400 ms). Dòng `ac27` |
| AC-SOC-3-1 (➕ → khung mời) | Pass | Bạn ⏳ không có hình trong ván nên không chạm trực tiếp được; dùng nút ➕ HUD (`party-invite-<seat>`) — đường duy nhất thực tế. Khung mời hiện ở C sau 66–126 ms; ➕ của A `data-inv=wait`; ➕ 74×44 px. Dòng `ac31`, ảnh `ev/ac31-C-invite-*.png`, `ev/ac31-A-wait-*.png`. Xem quan sát về nút ➕ trên thẻ ở BUGS.md (O-1) |
| AC-SOC-3-2 (✔ vào ván) | **Fail** (thời gian) | `partyN` 3 và heroes 3 đúng, cùng màn với A; nhưng "mọi máy thấy heroes đủ ≤ 1000 ms" đo được 1444–2273 ms (A), 1523–2343 (B), 2299–3254 (C) — cùng nguyên nhân AC-SOC-1-5, BUG-SOC8-01 |
| AC-SOC-3-3 (✖ hoặc 30 s) | Pass | ✖ 62–79 px: khung C đóng, A `data-inv=declined`, hero A = 2 (không addSeat), mời lại được; để 30 s: A `expired`, khung C đóng, hero A = 2, ➕ còn. 3 cỡ. Dòng `ac33` |
| AC-SOC-3-4 (không phải đội trưởng) | **Fail** (thấp) | B (không đội trưởng) chạm A: ➕ xám, không gửi `inv` (0 tin), HUD B không có ➕, `inviteBlock`=👑 — nhưng nhãn trên nút thẻ là **🚫**, AC yêu cầu icon 👑 (thứ tự `inviteWhy` kiểm "đã trong tổ" trước). Dòng `ac34`, ảnh `ev/ac34-B-card-*.png` |
| AC-SOC-3-5 (tổ đủ 3) | Pass | Sau khi C vào: thẻ ➕ xám, nhãn 🚫, HUD ➕ ẩn, `inviteBlock`=🚫. Dòng `ac35`, ảnh `ev/ac35-A-card-full-932x430.png` |
| AC-SOC-3-6 (máy cũ không cờ mid) | Pass (kèm quan sát) | Máy cũ ⏳ (f=[]): `inviteBlock`=🔄, 0 tin `inv` gửi đi. HUD không vẽ nút ➕ xám mà **ẩn** hẳn (AC ghi "xám 🔄 — ẩn theo K-222 §4": hai vế mâu thuẫn, chọn hiểu ẩn). Dòng `ac36` |
| AC-SOC-3-7 (đội trưởng rớt khi mời) | Pass (kèm quan sát) | A đóng WebSocket lúc lời mời đang chờ: khung mời ở C tự đóng sau ~15 s (15045/15067 ms), heroes B giữ 2, C không vào ván (không addSeat dở). Khung vẫn bấm được trong ~15 s đầu. Dòng `ac37` |
| AC-SOC-8-1 (không chuỗi tự do) | Pass (kèm quan sát) | Soát `git diff v0.7.7..HEAD -- src/net/protocol.ts` (`ev/ac81-protocol-diff.txt`): tin mới `iAsk`,`iCard`,`inv`,`invAns`,`tPut`,`tTake`,`tGold`,`tLock`,`tCount`. Chuỗi: id mẫu (≤40), `rarity` ≤16, khóa chỉ số ≤24/16, `tTake.key` ≤64 do máy tạo, `cls` ≤24. Duy nhất chuỗi người chơi gõ: `InfoCard.n` ≤12 (tên nhân vật; spec §8 dòng 2 cho phép, không có trong gói nếu 🙈). Gói thật chụp ở AC-SOC-2-4 khớp schema |

## Thông tin thêm
- **info_card ở 1180×820 "đôi khi không hiện thẻ"**: chạy riêng `tests/e2e/info_card.spec.ts -g 1180x820` 6 lần liên tiếp (load 15→35): 6/6 Pass (32–59 s); thêm 4 lần mở thẻ ở 1180×820 trong kịch bản mới: 4/4 hiện. Không tái hiện → chưa xác định lỗi thật; nghi do máy tải (thẻ chỉ hiện khi iCard về; `openCard` thử lại tới 20 s). `ev/flake-1180-summary.txt`.
- Một lượt kịch bản thẻ (`AC-2-1/…` lượt c3) rớt ở khẳng định "sim chạy khi thẻ mở" vì load 30 (world.time chỉ +67 ms/700 ms); các lượt load thấp hơn Pass (+533, +367 ms). Không tính lỗi sản phẩm.
- Hạn chế phạm vi: 1-6, 1-7, 1-8, 2-3, 2-5, 2-7, 3-4..3-6 chạy ở 932×430 (cỡ khác dựa vào đo FC-2-10 và các kịch bản chung); 3-x chỉ có 2 cỡ 667/1180 cho 3-1/3-3/3-7.
- FC-SOC-2-9 (hỏi dồn): 3 `iAsk` liên tiếp → chỉ nhận thêm 1 `iCard` (Pass, ngoài 23 AC). FC-SOC-2-10: xem BUG-SOC8-06.
- Chạy lại: `VITE_RELAY_URL=ws://127.0.0.1:5346/lan RELAY_PORT=5346 PW_PORT=5345 SOC8_SIZE=932x430 npx playwright test --project=chromium --workers=1 tests/e2e/soc8_a.spec.ts -g "<tên>"`.

## Lịch sử
- v1.00 · 2026-12-28 · bản đầu đợt A, 23 AC (18 Pass / 5 Fail / 0 Blocked) · Anna (QT-2)
