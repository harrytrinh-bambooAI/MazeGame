Phiên bản: v1.00 · 2026-12-26

# Tổ đội theo bản đồ: quái tự hồi, phiên theo map, vào cùng giữa ván, đội trưởng · phương án kỹ thuật

Tác giả: (Tech Lead) Ben, TL-1 · thẻ K-251226-40 (REL-0.4.2) · nhánh feat/0.4.2 · chỉ là phương án, chưa sửa mã.
Yêu cầu (Harry 26/12, nguyên ý): "Khi chơi LAN lúc đó map sẽ hết quái, quái sẽ tự động respawn lại HOẶC khi vào map sẽ tạo 1 session, để nhìn thấy ai đang trong map và join cùng; khi join LAN sẽ thiết lập thành tổ đội, đội trưởng sẽ đặt cả đội vào map và cùng làm nhiệm vụ." Áp cho cả LAN và Internet (NET-02).
Nguồn (đọc 26/12/2026): `.claude/DECISIONS.md` LOB-01 (01:58), NET-02 (12:26) · `Docs/platform/INTERNET-PLAY.md` v1.00 §1.3, §2, §3 · `Docs/platform/MULTIPLAYER.md` · `Docs/platform/LAN-DECISIONS.md` #6 · mã: `src/net/protocol.ts`, `src/net/room.ts`, `src/party/link.ts`, `src/app/App.ts`, `src/ui/lobby.tsx`, `tools/relay/core.mjs`, `src/sim/world.ts`, `src/sim/netSnapshot.ts`, `src/sim/golden/scenarios.ts`. Dòng tham chiếu theo bản đang có trên đĩa (feat/0.4.2, có sửa chưa commit ở src/app, src/ui).

Tóm tắt đề xuất:
- **Làm cả A và B, chia 2 đợt.** Đợt 1 (0.4.2, **không đổi giao thức**): quái tự hồi trong ván chung (A), chế độ **đội trưởng** (khách đi theo bản đồ của chủ phòng, chủ phòng bấm 🚀 là cả đội vào), sảnh hiện **ai đang ở bản đồ nào**. Đợt 2 (0.4.3, **giao thức v5**): **vào cùng giữa ván** (thay ⏳ chờ bằng nút "Vào cùng") và **mở phiên từ bản đồ** đang chơi.
- Phòng = **tổ đội** (≤ 3 bé), chủ phòng = **đội trưởng** (đã có, `hostSeat`). Không làm hai ván song song trong một phòng (giữ kết luận INTERNET-PLAY §3.4).
- Golden: mọi thay đổi trong `src/sim` đi sau **cờ tùy chọn mặc định tắt** (`foeRespawn`, `coop`), nên n=1 **và** các kịch bản đội hiện có trong golden đều **0 khác biệt**.
- Tổng ≈ **40 giờ agent**, 11 thẻ (Đợt 1 ≈ 17 giờ, Đợt 2 ≈ 23 giờ).

---

## 1. Hiện trạng

### 1.1 Đã có
| Mảng | Đã có | Tệp:dòng |
|---|---|---|
| Phòng = nhóm ≤ 3 bé, một chủ phòng chạy World | relay giữ `hostSeat`, chủ phòng chạy sim, khách nhận `snap` 20 Hz | `tools/relay/core.mjs:326`, `src/party/link.ts:80-108` (`HostLink`), `:329` (`ClientLink`) |
| Chuyển quyền chủ phòng khi rớt | relay `migrateHost`, khách dựng lại World từ ảnh (`promoteMirror`) | `core.mjs:235-256`, `src/sim/netSnapshot.ts:781-808` |
| Sảnh theo bản đồ (LOB-01, v4) | mỗi bé gửi `pick` bản đồ; nhóm = bạn cùng bản đồ với **chủ phòng**, sẵn sàng, ≥ 2; đếm 3-2-1 `count` | `src/net/protocol.ts:134-145`, `src/net/room.ts:197-241` (`hostGroup`, `planCount`) |
| Vào phòng đang chơi | v4 vào ở dạng **chờ** (⏳), không thuộc `party`; v3 nhận `started` | `core.mjs:380-381`, `protocol.ts:194-204` (`joined.locked/party`), `src/ui/lobby.tsx:202-203`, `:690-692` |
| Khoá phòng theo nhóm | `lock {on, party}`; chủ phòng gửi lại `lock` được bất cứ lúc nào → relay thay `room.party` (dùng được cho vào giữa ván, **không cần sửa relay**) | `core.mjs:455-470` |
| Snap chỉ tới người trong ván | `to:'*'` khi khoá = chỉ `party`; `to:'all'` = cả phòng | `core.mjs:393-401` |
| Rớt / nối lại trong ván | `removeSeat` (bóng đứng yên), `rejoinSeat` (dậy ở dấu an toàn) + gửi ảnh đầy đủ | `src/sim/world.ts:1835-1870`, `link.ts:189-215` |
| Nhiệm vụ / đồ nhiệm vụ chung đội | trạng thái nhiệm vụ nằm ở World (chung); chìa đọc theo `partyKeys`; kho đội | INTERNET-PLAY §2, `src/game/party/teamBag.ts` |
| Quái theo cổng / theo đợt | cổng sinh quái (tối đa còn sống / tổng mỗi cổng) và quái theo đợt — chỉ cho nhiệm vụ | `world.ts:1252-1325` (`updateWaves`, `restoreSpawnerCounts`, `updateSpawners`) |
| Danh sách phòng | LAN có `list` (thẻ phòng: mã, chủ phòng, số người); **Internet tắt** (chỉ vào bằng mã, AC-PARTY-17-3) | `protocol.ts:183-189` (`RoomCard`), INTERNET-PLAY §1.3 |

### 1.2 Thiếu so với yêu cầu
| Yêu cầu | Thiếu gì | Vì sao / chặn ở đâu |
|---|---|---|
| Hết quái thì quái tự hồi | sim **không có** hồi quái thường: quái chỉ đặt lúc dựng màn (`world.ts:300-313`), cổng sinh quái chỉ chạy cho nhiệm vụ và có trần tổng (`:1307`) | cần luật mới trong sim |
| Vào map = mở phiên, thấy ai đang trong map | `RoomCard` không có bản đồ / trạng thái ván (`protocol.ts:183-189`); trong phòng chỉ thấy 🟢/⏳, không thấy "Bơ đang ở 🌲 Rừng" (`lobby.tsx:202-203`); bé đang chơi một mình **không ở trong phòng nào** | sảnh + thẻ phòng; Internet không liệt kê phòng (quyền riêng tư) → chỉ thấy bạn **trong cùng phòng/mã** |
| Vào cùng giữa ván | cố ý **không cho**: "bé chờ không bao giờ được thêm vào World đang chạy" (INTERNET-PLAY §3.2, LAN-DECISIONS #6); `partyN` chốt lúc dựng màn (`world.ts:164-166`, `:286-287`); 8 chỗ rẽ `partyN > 1 / === 1` trong sim (vd. `:706`, `:769`, `:777`, `:779`) | cần `World.addSeat` + gương phía khách thêm chỗ + tin mới → **giao thức v5** |
| Đội trưởng đặt cả đội vào map | LOB-01 cho **mỗi bé tự chọn** bản đồ, chặn đếm khi bạn cùng bản đồ chưa sẵn sàng (`room.ts:197-218`) | đổi luật sảnh phía app, không đổi relay |
| Ván bắt đầu từ bản đồ đang chơi một mình | ván chung luôn dựng World mới (`newMazeId`), không mang lượt riêng (INTERNET-PLAY §3.3); `App.playParty` (`App.ts:487`) chỉ vào từ sảnh | cần đường "Mở cho bạn vào" từ bảng Tạm dừng |

---

## 2. Hướng giải

### 2.A Quái tự hồi khi map hết quái (chỉ ván chung)
- **Cờ sim mới** `WorldOpts.foeRespawn?: boolean` (mặc định tắt). Chỉ `HostLink`/`App.playParty` bật. Golden không truyền cờ → n=1 và các kịch bản đội trong `src/sim/golden/scenarios.ts:140` **0 khác biệt** (cổng kiểm: `npx vitest run src/sim/golden`).
- Luật (*giả định*, chờ Q1): đếm **quái thường** = quái dựng từ `level.spawns` kind `enemy`, không `questId`, không `guardOf`, không `wave`, không boss, không quái cổng. Khi số còn sống ≤ 20 % ban đầu **và** đã qua 30 s kể từ lần hồi trước → hồi lại các chỗ đã chết, **chỉ ở ô cách mọi bé đang đứng ≥ 8 ô** (không hiện trước mặt), mỗi lượt tối đa 6 con, dùng `this.rng` (chỉ chạy khi cờ bật nên không đổi dòng ngẫu nhiên của n=1).
- Quái hồi: `spawnId` dạng `<chỗ gốc>:r<k>` (như cổng `:m<k>`, `world.ts:1312`), `applyParty(this.scale)`, thưởng 50 % kinh nghiệm/vàng, **không** tính vào nhiệm vụ "hạ N quái", không rơi rương (*giả định*, chống cày; chờ Q1).
- Đồng bộ: quái mới đi trong `snap` như quái cổng (`netSnapshot.ts:632` đã tạo quái lạ phía khách) → **không đổi giao thức**. Chuyển quyền chủ phòng: thêm dựng lại bộ đếm hồi như `restoreSpawnerCounts` (`world.ts:1285`).
- Chi phí ≈ 4 giờ (sim + test xác định + test golden 0 khác biệt). Rủi ro thấp.

### 2.B Phiên theo bản đồ + vào cùng giữa ván
Mô hình chọn: **phòng = tổ đội**. Mỗi phòng tối đa một ván (giữ INTERNET-PLAY §3.4 phương án D). "Phiên theo map" = ván của tổ đội đang ở bản đồ nào, hiện cho mọi người trong phòng (và cho thẻ phòng LAN).

B1. **Hiện diện** (Đợt 1, không đổi giao thức)
- Trong sảnh, mỗi thẻ bạn hiện icon bản đồ đang chọn hoặc đang chơi (`picks[seat].r`, `room.playRegion` đã có trong `RoomView`, `room.ts:64`) + trạng thái: 🟢 trong ván / 👑 đội trưởng / 📡 mất sóng.
- LAN: thêm `r?` (bản đồ của ván) và `p?` (đang chơi) vào `RoomCard`. Trường **tùy chọn** → máy v4 cũ bỏ qua; relay chỉ điền khi chủ phòng là v4+ gửi `lock` kèm bản đồ (thêm `r?` vào `lock`, cũng tùy chọn). Không bump. Internet: danh sách vẫn tắt (AC-PARTY-17-3), chỉ thấy trong phòng.

B2. **Vào cùng giữa ván** (Đợt 2, **v5**)
- Sim: cờ `WorldOpts.coop?: boolean` thay 8 chỗ `partyN > 1` bằng `this.coop` (= `partyN > 1 || opts.coop`); `World.addSeat(seat: PartySeat): number` thêm anh hùng vào cuối mảng tại dấu an toàn của đội trưởng, 100 % máu, bất tử ngắn (`reviveIframesMs`). **`partyN` và `scale` giữ nguyên** (LAN-DECISIONS #6: độ khó chốt lúc bắt đầu, bé vào sau chỉ làm ván dễ hơn) — chờ Q2.
- Giao thức v5 (`PROTOCOL_VERSION = 5`, relay nhận 3/4/5; tin mới máy v4 bỏ qua vì `parseAppMsg` trả null):
  | Tin | Chiều | Trường | Ý nghĩa |
  |---|---|---|---|
  | `hello` | như cũ | thêm `v?` | chủ phòng biết máy nào hiểu v5 |
  | `jip` | khách đang chờ → chủ phòng | — | "cho con vào cùng" (sau khi gửi `hello` có `sum`) |
  | `seat` | chủ phòng → `all` | `ls` (chỗ phòng), `slot` (chỗ trong ván), `sum` | mọi máy trong ván thêm anh hùng vào gương (`World.addSeat` phía khách) |
  | `start` | chủ phòng → bé vào | như cũ + `jip: true` | bé vào dựng World với `party` mới rồi xin ảnh đầy đủ (`need`, đã có) |
  - Chủ phòng: nhận `jip` → từ chối (toast trung tính) nếu ván đang đánh boss, có máy trong ván `v < 5`, hoặc đủ 3; ngược lại `addSeat` → gửi `seat` → gửi lại `lock {on:true, party:[…, ls]}` (relay đã hỗ trợ, `core.mjs:455-463`) → `start {jip}` → `sendFull(ls)`.
  - Ánh xạ chỗ: `info.party[slot] = lobbySeat` (`link.ts:102-104`) chỉ thêm cuối, không đánh lại → không có tham chiếu treo (cùng lý do `removeSeat` không xoá chỗ, `world.ts:1830-1834`).
- Sảnh: ⏳ "đội đang chơi" (`lobby.tsx:690-692`, `data-testid="lobby-waiting"`) đổi thành nút lớn **"Vào cùng"** (icon 🤝 + bản đồ của đội), mờ kèm 💀 khi đang đánh boss.

B3. **Mở phiên từ bản đồ** (Đợt 2)
- Bảng Tạm dừng có nút "Mời bạn" → lưu mê cung (như INTERNET-PLAY §3.3) → tạo phòng (LAN hoặc Internet theo lần cuối, `LAST_KIND_KEY`) → **ván chung mới cùng bản đồ**, World dựng với `coop: true` dù chỉ 1 bé, hiện mã để bạn nhập; bạn vào bằng B2. Lượt riêng giữ nguyên, không trộn (chờ Q4).
- Lý do không dời World đang chơi một mình sang mạng: World một mình là đường golden n=1; chuyển giữa chừng phải dựng lại từ bản lưu với `coop` → rủi ro lệch và trộn tiến độ.

### 2.C Tổ đội + đội trưởng (Đợt 1)
- **Chế độ "Theo đội trưởng"** (mặc định, chờ Q3): khách không tự chọn bản đồ; khi chủ phòng gửi `pick`, máy khách tự gửi `pick` cùng bản đồ (đã có tin, `protocol.ts:135`). Thẻ bản đồ của khách hiện 👑 + bản đồ của đội trưởng.
- Chủ phòng bấm 🚀 → `count` cho mọi bạn đang nối (không cần ✅ Sẵn sàng); bạn mất sóng thì không chặn, vào sau bằng nối lại / B2. Thay luật chặn LOB-01(a) — phải ghi dòng PD mới.
- Nhiệm vụ / vật phẩm chung: đã chung sẵn (World + kho đội, INTERNET-PLAY §2); thêm: bé vào giữa ván thấy ngay tiến độ nhiệm vụ của đội (đi trong ảnh đầy đủ, không cần mã mới).
- Thay đổi chỉ ở `room.ts` (`hostGroup` nhánh "theo đội trưởng") + `lobby.tsx` → test thuần dữ liệu trong `src/net/net.test.ts`.

---

## 3. Đề xuất mặc định, chi phí, cách kiểm

**Đề xuất: A + C + B1 ở Đợt 1 (0.4.2), B2 + B3 ở Đợt 2 (0.4.3).** Đợt 1 đã trả lời trọn ý "map hết quái thì quái hồi" và "đội trưởng đặt cả đội vào map", không đụng giao thức nên phát hành an toàn cùng bản cập nhật PWA đang làm. Đợt 2 là phần rủi ro (sim + giao thức), tách để không chặn 0.4.2.

### 3.1 Bảng chi phí
| Hạng mục | Giờ agent | Số thẻ | Đổi sim? | Đổi giao thức? | Rủi ro chính |
|---|---|---|---|---|---|
| A quái tự hồi | 4 | 1 | có, sau cờ `foeRespawn` | không | cày kinh nghiệm; hồi trước mặt bé (đã chặn ≥ 8 ô) |
| C đội trưởng | 3 | 1 | không | không | đổi LOB-01, test `lan_lobby` cũ dùng `?nocount` phải sửa |
| B1 hiện diện + thẻ phòng có bản đồ | 4 | 2 | không | trường tùy chọn, không bump | thẻ phòng LAN cũ thiếu `r` → hiện như cũ |
| Thiết kế (Dom) khung "Vào cùng", thẻ bạn có bản đồ, 👑 theo đội trưởng | 2 | 1 | — | — | — |
| QC US/AC/TC + Tester e2e Đợt 1 | 4 | 2 | — | — | ca LAN 3 trình duyệt nhạy tải (chạy khi load < 15) |
| **Cộng Đợt 1** | **17** | **7** | | | |
| B2 sim `coop` + `addSeat` + gương | 6 | 1 | có, sau cờ `coop` | — | 8 chỗ rẽ `partyN`; sự kiện/credit theo chỗ mới |
| B2 giao thức v5 + HostLink/ClientLink + sảnh "Vào cùng" | 8 | 1 | — | **v5** | máy v4 trong ván; ảnh đầy đủ lớn hơn (~+1 anh hùng) |
| B3 mở phiên từ bản đồ | 5 | 1 | không (dùng `coop`) | — | lưu mê cung xong mới tạo phòng; Internet relay ngủ (suspend) → nối chậm lần đầu |
| QC + Tester e2e Đợt 2 | 4 | 1 | — | — | — |
| **Cộng Đợt 2** | **23** | **4** | | | |
| **Tổng** | **≈ 40** | **11** | | | |

### 3.2 Cách kiểm (lệnh máy)
- Mọi thẻ: `npx tsc --noEmit` · `node tools/check-boundaries.mjs` · `npx vitest run src/sim/golden` (**0 khác biệt**, không tạo lại baseline) · `npx vitest run src/net src/party src/sim/netSnapshot.test.ts`.
- A: test mới `src/sim/foeRespawn.test.ts` — cờ tắt: 600 s không có quái mới; cờ bật: diệt hết quái thường → sau 30 s có quái mới, mọi quái mới cách mọi bé ≥ 8 ô, cùng hạt giống ⇒ cùng kết quả hai lần chạy.
- C: test thuần `room.ts` (khách tự theo `pick` đội trưởng, 🚀 không cần sẵn sàng, bạn 📡 không chặn).
- B1/B2/B3: e2e qua relay thật (`npm run lan`, mỗi agent một cổng `PW_PORT`):
  - `tests/e2e/party_respawn.spec.ts` — 2 trình duyệt, vào ván, hook dev diệt hết quái → thấy quái mới trên **cả hai** máy.
  - `tests/e2e/party_leader.spec.ts` — 3 trình duyệt, đội trưởng chọn bản đồ → hai khách tự đổi theo → 🚀 → cả 3 vào cùng `levelId`.
  - `tests/e2e/party_jip.spec.ts` (Đợt 2) — 2 trình duyệt vào ván; trình duyệt thứ 3 nhập mã → thấy "Vào cùng" → chạm → sau ≤ 5 s cả 3 máy thấy 3 anh hùng, tiến độ nhiệm vụ giống nhau, chủ phòng `stats.fulls` tăng 1.
  - Chạy lại `lan_party.spec.ts`, `lan_lobby.spec.ts` (nhóm cũ không hỏng). Internet: cùng spec với `VITE_RELAY_URL` trỏ relay cục bộ chế độ `internet` (`RELAY_MODE=internet`).

---

## 4. Chia thẻ (người theo TEAM_ROSTER; Mason/Hank đang bận src/ ở 0.4.2 nên không giao)

| # | Thẻ | Người (ghế) | Đợt | Phụ thuộc | Giờ | Xong khi |
|---|---|---|---|---|---|---|
| 1 | DES-PARTY-MAP-01: thẻ bạn có bản đồ + 👑 theo đội trưởng + nút "Vào cùng" (khung cho cả 2 đợt) | (Designer) Dom, DES-1 | 1 | — | 2 | spec + khung 667×375 / 932×430 được Jarvis duyệt |
| 2 | US/AC/TC: US-PARTY-23 quái hồi, US-PARTY-24 đội trưởng, US-PARTY-25 hiện diện | (QC) Tiara, QT-3 (BA/AC theo mẫu US-BACKLOG) | 1 | Q1–Q3 chốt | 2 | TC có ID, map AC 100 % |
| 3 | A: `foeRespawn` trong sim + test | (Dev FE) Sven, FE-4 | 1 | Q1 | 4 | golden 0 khác biệt + `foeRespawn.test.ts` xanh; Ben soát sim |
| 4 | C: chế độ đội trưởng (`room.ts` + `lobby.tsx`) + sửa `lan_lobby` | (Dev FE) Will, FE-1 | 1 | #1, Q3 | 3 | test `net.test.ts` + `party_leader.spec.ts` xanh |
| 5 | B1-UI: thẻ bạn có bản đồ/trạng thái trong sảnh | (Dev FE) Charlie, FE-5 | 1 | #1 | 2 | e2e sảnh 3 máy thấy đúng bản đồ từng bạn |
| 6 | B1-relay: `RoomCard.r/p`, `lock.r?` (tùy chọn) + test relay | (Dev BE) Justin, BE-1 | 1 | — | 2 | `tools/relay/relay.test.ts` xanh, máy v4 cũ vẫn nối |
| 7 | Chạy TC Đợt 1 (LAN + Internet cục bộ) | (Tester) June, QT-4 | 1 | #3–#6 | 2 | bảng Pass/Fail có bằng chứng |
| 8 | B2-sim: cờ `coop` thay 8 chỗ `partyN`, `World.addSeat`, gương thêm chỗ | (Dev BE) Justin, BE-1 | 2 | Q2 | 6 | golden 0 khác biệt + test `addSeat` (sự kiện, credit, cả đội ngã); Ben soát |
| 9 | B2-net: v5 `jip`/`seat`/`hello.v`, HostLink/ClientLink, nút "Vào cùng" | (Dev FE) Will, FE-1 | 2 | #8 | 8 | `party_jip.spec.ts` + `lan_party` xanh |
| 10 | B3: "Mời bạn" từ bảng Tạm dừng | (Dev FE) Charlie, FE-5 | 2 | #8, #9, Q4 | 5 | e2e: 1 máy mở phiên từ mê cung, máy 2 vào bằng mã, lượt riêng còn nguyên |
| 11 | US/TC + chạy TC Đợt 2 | (QC) Tiara QT-3 → (Tester) June QT-4 | 2 | #9, #10 | 4 | Pass/Fail có bằng chứng |

Thứ tự: Đợt 1 song song **#1, #3, #6** → **#4, #5** (sau khung Dom) → #2 song song từ khi Q1–Q3 chốt → #7. Đợt 2: **#8 → #9 → #10 → #11** (tuần tự, cùng đụng `link.ts`/`world.ts`). Tối đa 4 agent cùng lúc ở Đợt 1.

---

## 5. Câu cần Harry chốt (kèm mặc định đề xuất)

1. **Quái hồi khi nào, thưởng ra sao?** Mặc định: chỉ ván chung; còn ≤ 20 % quái thường thì sau 30 s hồi lại, xa đội ≥ 8 ô; quái hồi cho 50 % kinh nghiệm/vàng, không tính nhiệm vụ "hạ N quái", không rơi rương.
2. **Bé vào giữa ván thì độ khó có tăng không?** Mặc định: **không** — giữ độ khó lúc bắt đầu (LAN-DECISIONS #6), bé vào sau làm ván dễ hơn; không vào khi đang đánh boss.
3. **Đội trưởng chọn bản đồ thay cho mỗi bé tự chọn (đổi LOB-01)?** Mặc định: **có** — khách tự đi theo đội trưởng, bỏ bước ✅ Sẵn sàng, chủ phòng bấm 🚀 là cả đội vào.
4. **"Mời bạn" từ mê cung đang chơi một mình:** ván chung mới cùng bản đồ (lượt riêng giữ nguyên) hay mang lượt đang dở vào ván chung? Mặc định: **ván mới cùng bản đồ**, không trộn tiến độ.
5. **Chia đợt:** Đợt 1 (A + đội trưởng + hiện diện, không đổi giao thức) vào 0.4.2, Đợt 2 (vào cùng giữa ván, mời bạn, giao thức v5) sang 0.4.3? Mặc định: **có**.

---

## Lịch sử
- v1.00 · 2026-12-26 · tạo mới: hiện trạng (sảnh theo map v4, chủ phòng, chờ ⏳, relay `lock.party`) và chỗ thiếu có tệp:dòng; hướng A quái tự hồi sau cờ `foeRespawn` (golden 0 khác biệt), hướng B phiên theo map (hiện diện, vào cùng giữa ván v5 qua `World.addSeat` + cờ `coop`, mời bạn từ mê cung), tổ đội + đội trưởng; đề xuất 2 đợt ≈ 40 giờ agent, 11 thẻ, cách kiểm e2e 2–3 trình duyệt, 5 câu chốt · (Tech Lead) Ben (TL-1), thẻ K-251226-40
