# Nhật ký quyết định — chơi chung LAN (ghi 2026-11-16)

> Chủ dự án: "tự quyết định, ghi lại quyết định vào một note, làm đến khi xong mục tiêu". Mục tiêu: **xong phần chơi chung LAN, có cả kiểm thử**. File này ghi các quyết định lead/agent tự chốt để phiên sau không phải hỏi lại. Thêm dòng mới ở cuối bảng, đừng sửa dòng cũ (nếu đổi ý, thêm dòng "đảo ngược #n").

| # | Quyết định | Lý do | Ai chốt |
|---|---|---|---|
| 1 | Kiến trúc **host-authoritative**: trình duyệt chủ phòng chạy `World`, máy khác gửi input và vẽ snapshot ~20 Hz | Lockstep cần số thực giống từng bit giữa iPhone (JavaScriptCore) và Android (V8); host-authoritative còn dễ mở sang Internet và đồng bộ lại khi vào lại | Giai đoạn 0 |
| 2 | Phòng tối đa **3 người**, mã phòng **4 số ngẫu nhiên**, danh sách phòng mở hiện trong sảnh, bàn phím số dự phòng | Theo yêu cầu chủ dự án; trẻ chưa biết đọc chữ vẫn gõ được số | Chủ dự án |
| 3 | Không vào giữa màn; rớt mạng được vào lại trong **150 s** bằng token theo chỗ; chủ phòng rớt = cả đội dừng chờ rồi "đội nghỉ" | Theo yêu cầu; chuyển quyền chủ phòng để giai đoạn Internet | Chủ dự án + Giai đoạn 0 |
| 4 | Nút **Giúp đồng đội**: dùng bình HP của người giúp lên bạn gần nhất đang cần nhất; tầm **5 ô**, hồi **8 s**, phím máy tính **F** (H đã dùng cho uống thuốc) | Đề xuất của agent, lead chấp nhận | Lead |
| 5 | **Cứu** bạn bị hạ bằng **giữ E 1,5 s** trong 1,5 ô; bị hạ 12 s rồi tự đứng dậy 50% máu; cả đội hạ mới thua màn | Từ mô phỏng N anh hùng (1.1); số nằm trong `combat.json` `partyScale` | Giai đoạn 1.1 |
| 6 | Số người chốt **lúc bắt đầu màn**; rớt/vào lại không đổi độ khó | Tránh màn đột ngột khó hơn; nhất quán `partyScale` | Lead |
| 7 | Sảnh gợi ý icon 🖥📱🔌: máy ổn định/đang sạc nên làm chủ phòng | Chủ phòng rớt là trường hợp xấu nhất | Lead |
| 8 | Emote/nhãn dán là kênh giao tiếp duy nhất; **không chat chữ**, không dữ liệu cá nhân | An toàn cho trẻ | Chủ dự án |
| 9 | Tiến trình, EXP, đồ rơi, nhiệm vụ ghi **riêng từng bé** theo `credit`, qua `reward.claim` có khóa chống trùng; chủ phòng không chạm bản lưu bé khác | Tránh cộng trùng khi nối lại, tránh bé nào thiệt | Lead |
| 10 | Test e2e chơi chung dùng cấu hình riêng (`playwright.stage2.config.ts`, cổng 5203); lead chạy lại cuối bằng cổng 5206 để khỏi đụng agent | Nhiều agent chung cổng từng làm test hỏng lẫn nhau | Lead |
| 11 | Nếu một bài e2e chơi chung chập chờn do máy tải, ưu tiên đo thời gian **bên trong trang** (không `waitForTimeout` cố định) và chạy lại riêng ca đó trước khi kết luận lỗi | Kinh nghiệm các đợt trước | Lead |
| 12 | Test hạ bé ngã dùng helper `knock` (hạ máu còn 1 rồi đánh), **không** nới `maxHitPct` ở `damageHero`; bảo hiểm "không ai bị một phát" của `partyScale` là chủ ý (n ≥ 2: một đòn ≤ 40% máu tối đa người bị đánh) | 8 ca `src/sim/party.test.ts` hỏng vì đòn 1e9 bị chặn thành 40% máu → bé không ngã | Lead, 2026-11-16 |

## Điều kiện "xong" (mục tiêu `/goal`)
1. `npx tsc --noEmit` và `node tools/check-boundaries.mjs` sạch.
2. Unit test chơi chung qua: `src/net`, `src/party`, `src/sim/netSnapshot.test.ts`, `src/sim/party.test.ts`, `tools/lan-server.test.ts`.
3. Dấu vân tay một người `src/sim/golden` qua, không tạo lại.
4. `tests/e2e/lan_party.spec.ts` (3 trình duyệt qua máy chủ LAN thật) và `tests/e2e/lan_lobby.spec.ts` qua.
5. Nhóm cũ không hỏng: `core`, `touch`, `mobile_shell -g "MOBILE ·"` (chạy bằng cấu hình đổi cổng nếu spec cố định 5199).
6. `Docs/platform/MULTIPLAYER.md` §5.2/§5.3 cập nhật phần đã/chưa làm; `Docs/PROGRESS.md` có mục "Chơi chung 3 người qua LAN (Giai đoạn 2)".
| 12 | Ảnh đầy đủ gửi riêng một máy dùng số thứ tự của tin phát sóng gần nhất (không tiêu số mới); client nối lại (`connState` đóng→mở) tự xin ảnh đầy đủ | Trước đó mỗi `need` làm lỗ hổng số thứ tự ở máy kia → bão xin ảnh đầy đủ (50 lần/ván); nay 1 lần/máy | Agent LAN giai đoạn 2 |
| 13 | `partyMarks.ts` khai báo kiểu `MarkProfile` tại chỗ thay vì import `@/net/protocol` | Luật phân lớp: game không import net | Agent LAN giai đoạn 2 |
| 14 | `lan_lobby.spec.ts` dừng ở "cả 3 vào màn" (🚀 giờ vào thẳng ván); rớt/nối lại và host rời giữa ván do `lan_party.spec.ts` + `link.test.ts` lo | Màn "đã bắt đầu" của sảnh không còn tới được | Agent LAN giai đoạn 2 |
| 15 | Hook test mới: `partyKill`, `partyCalm`, `state().exp`; `partyDown` xóa giáp bất tử và kéo dài giờ tự dậy | Test e2e ngã/cứu/Giúp không bị quái, bẫy hay giờ chụp ảnh chậm làm nhiễu | Agent LAN giai đoạn 2 |
| 16 | Thêm hook test `partyGather` (tập đội sát nhau, xóa hồi chiêu Giúp, quái yên) dùng trước bước Giúp của `lan_party.spec.ts`; lý do: bước Giúp chập chờn ~50% (host từ chối vì ngoài tầm 5 ô hoặc còn hồi chiêu 8 s) | Làm bước xác định thay vì thêm chờ/thử lại | Lead, 2026-11-16 |

## Mục tiêu mở rộng (2026-11-16, theo `/goal`)
"Xong task LAN **và** xong balance game với multiplayer." Ngoài 6 điều kiện LAN ở trên, thêm: (7) bảng `partyScale` áp dụng đủ khi dựng màn cho n=2,3 và đo bằng bot đạt mục tiêu thời gian +10%/+25% so với solo (chi tiết ở `Docs/balance/HANDOFF-BALANCE-PARTY.md`); (8) golden n=1 không đổi; (9) `Docs/balance/BALANCE.md` mục "Tổ đội" và `Docs/PROGRESS.md` cập nhật; (10) bộ test đầy đủ `npx vitest run` chạy xong một lần ở cuối, không hỏng.

## Kết quả kiểm cuối phần LAN (lead, 2026-11-16, máy tải ~16 → chạy tuần tự)
| Điều kiện | Kết quả |
|---|---|
| 1. `tsc` + `check-boundaries` | sạch |
| 2. Unit: `src/net`, `src/party`, `netSnapshot`, `party` (30/30 sau helper `knock`), `lan-server`, `partyScale` | 126 qua, 3 bỏ qua |
| 3. Golden n=1 (`src/sim/golden`) | qua, không tạo lại |
| 4. e2e `lan_party.spec.ts` ×3 liên tiếp (cổng 5206) sau hook `partyGather` | **3/3 qua** (~2,5 phút mỗi lần); trước đó ~50% |
| 4. e2e `lan_lobby.spec.ts` | 1/1 qua |
| 5. `core` 7/7 · `touch` 9/9 · `mobile_shell -g "MOBILE ·"` 7/7 | qua |
| 6. `MULTIPLAYER.md` + `PROGRESS.md` | đã cập nhật (agent LAN) |
Chưa làm (ghi nhận): chuyển quyền chủ phòng, `worldLogger` theo chỗ, đom đóm theo từng bé; cần máy thật: iOS đóng băng tab chủ phòng, Wi-Fi giật, `http://IP:4174` với PWA.

## Bộ test đầy đủ cuối cùng (lead, 2026-11-16 03:36–03:58)
`npx vitest run` chạy một mình, `nice -n 5`: **86 file qua, 2 bỏ qua; 1105 test qua, 14 bỏ qua; exit 0; 1290 s**. Gồm dấu vân tay n=1 (`src/sim/golden`), `partyScale`, `party.test.ts` (30/30, helper `knock`), `src/net`, `src/party`, `netSnapshot`, `lan-server`. Khung đo bot `partyBalance` bỏ qua theo thiết kế (bật bằng `PARTY_BALANCE=1`). Điều kiện (10) đạt → mục tiêu LAN + cân bằng nhiều người hoàn tất; số đo cân bằng còn cần chơi thử với trẻ em.

## Bổ sung 2026-11-17 (hướng dẫn chơi cùng + lối vào từ màn chọn bản đồ)
| # | Quyết định | Lý do |
|---|---|---|
| 17 | Thẻ hướng dẫn chơi cùng 5 bước (icon trước, 1 câu/bước), tự hiện lần đầu mở sảnh, mở lại bằng ❓ (`src/ui/partyGuide.tsx`) | Trẻ chưa biết cách tạo/vào phòng |
| 18 | Lối vào sảnh từ màn chọn bản đồ là **chip 👥** cuối hàng độ khó (không phải thẻ to), sảnh mở sẵn đúng vùng đang chọn | Thẻ to đẩy thẻ Boss ra khỏi khung ở 667×375 |
| 19 | e2e LAN cũ đặt sẵn cờ `mca.partyGuide.seen`; hướng dẫn có e2e riêng `party_guide.spec.ts` | Thẻ hướng dẫn che sảnh làm `lan_party` hết giờ |
| 20 | **Chuyển quyền chủ phòng giữa ván** (đảo dòng 3 phần "chủ phòng rớt = đội nghỉ"): relay chờ `hostGraceMs` (mặc định **15 s**, `--host-grace`) rồi gửi `{t:'host',seat}` cho bạn **còn nối có chỗ nhỏ nhất**; không còn ai nối → đóng phòng như cũ. Ở sảnh (chưa bắt đầu) giữ luật cũ | Chờ 150 s đứng hình quá lâu với trẻ; 15 s đủ cho rớt Wi-Fi ngắn mà host vẫn giữ quyền. Chỗ nhỏ nhất = luật đơn giản, mọi máy đoán được; chưa bầu theo pin/máy mạnh | Agent P2a |
| 21 | Host cũ sau chuyển quyền là thành viên thường: chỗ giữ tới hết **150 s tính từ lúc rớt** (token cũ); nối lại → `joined` có `host` mới → máy đó đổi sang client tại chỗ (World cũ làm World phản chiếu, nền lấy từ một World dựng mới cùng màn + hạt giống) | Giữ đúng "giữ chỗ 150 s như cũ"; không phải dựng lại cảnh | Agent P2a |
| 22 | Host mới dựng World chuẩn từ **World phản chiếu + ảnh gần nhất** (`promoteMirror`): giữ vị trí/máu/ngã/quái/rương/chìa/cửa/nhiệm vụ/boss/cơ chế/khám phá; **bỏ đạn đang bay**, hẹn giờ nội bộ của quái về mặc định, `rng` gieo lại từ `seed:host:tick`, bộ đếm cổng sinh quái làm lại; kỹ năng/đồ lấy từ tóm tắt mỗi bạn đã gửi kèm `hello` | Không thêm băng thông (không gửi `rng`/trạng thái AI 20 Hz); xác định (cùng ảnh + seed → cùng băm). Mất mát nhỏ, trẻ khó thấy | Agent P2a |
| 23 | Client được chọn mà **chưa có ảnh nào** → gửi `end{quit}` cho cả đội rồi rời → "😴 Đội nghỉ rồi" như cũ | Đúng yêu cầu "không dựng lại được thì rơi về đội nghỉ" | Agent P2a |
| 24 | Giữa ván máy tự nối lại tới **150 s** (`IN_GAME_RECONNECT_MS`, trước là 20 s); sảnh giữ 20 s | Host cũ rớt lâu hơn 20 s vẫn tự về đội làm client; khớp thời gian relay giữ chỗ | Agent P2a |
| 25 | `partyScale.version` = băm FNV-1a của bảng `partyScale` (`ps-xxxxxxxx`, `partyScaleVersion`), không thêm trường vào `combat.json`. Nhật ký theo chỗ chỉ ghi khi n ≥ 2 (nhật ký một mình giữ nguyên dạng) | Đổi số nào cũng đổi phiên bản, không ai phải nhớ tăng tay | Agent P2a |
| 26 | E2E chuyển quyền: spec lâu dài `tests/e2e/lan_host_transfer.spec.ts` (relay riêng `hostGraceMs` 3 s, hook `partyDrop(holdMs)` = mất mạng hẳn); chạy được bằng `playwright.stage2.config.ts`; cấu hình tạm cổng 5221 đã xóa | Không dựa vào giờ thật 15 s | Agent P2a |
| 27 | (đảo dòng 23) Máy được chọn làm chủ phòng mà không dựng lại được → gửi `decline` cho relay; relay chọn bạn còn nối kế tiếp chưa từ chối; hết người → `hostLeft` + đóng phòng ("đội nghỉ") | Soát P4 #4: trước đó một máy thiếu ảnh làm cả đội nghỉ dù máy khác dựng được | Will (T1) |
| 28 | Không dựng World chuẩn khi đang chờ ảnh đầy đủ của **chính mình** (vừa tự nối lại → ảnh có thể cũ) → `decline`. Chủ phòng đổi KHÔNG làm ảnh đang giữ thành "cũ" (vẫn là ảnh mới nhất của host cũ) | Soát P4 #5: tránh tua lùi cả đội | Will (T1) |
| 29 | Giao thức **v2**: create/join/rejoin gửi `v`; relay từ chối khác bản (máy cũ không gửi `v` nhận `bad` — mã nó hiểu; bản khác nhận `ver` → 🔄 "Cần cập nhật"); client thấy relay khác bản thì rời ngay | Soát P4 #6: máy PWA cũ không hiểu tin `host` → không được vào phòng nữa, tránh treo 150 s | Will (T1) |
| 30 | `lvl.sum.party.hostFromTick`/`hostToTick` + sự kiện `party.host`/`party.client`: số đếm theo chỗ chỉ phủ đoạn máy đó chạy sim chuẩn; máy lên host giữa ván mở nhật ký lúc đó; host rời bằng `bye` giữa ván vẫn đóng phòng (chủ ý, có test) | Soát P4 #7, #9, #10 | Will (T1) |

Kiểm lại 2026-11-17: `lan_lobby` 1/1, `lan_party` 1/1, `party_guide` 1/1, `mobile_shell` MOBILE 7/7 (sau sửa chip), vitest ui/net/party 29/29, typecheck + boundaries sạch. Hai lần `lan_lobby` lỗi trước đó là do máy quá tải (load 13–18), chạy lại khi máy rảnh thì qua.
