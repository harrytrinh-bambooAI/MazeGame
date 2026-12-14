# Chơi cùng qua LAN (co-op) — thiết kế và lộ trình

Ngày: 2026-11-15. Trạng thái: **Phase 0 xong** (sảnh + relay + lớp mạng, chưa có ván chơi chung); **sim N anh hùng xong (Giai đoạn 1.1, xem §5.1)**. Mạng/HUD/nút chạm (Giai đoạn 1.2 trở đi) là thiết kế, chưa làm.
Chốt của chủ dự án: các bé chơi cùng nhau trên **cùng Wi-Fi/LAN**; đội tối đa **3** (Bơ/Sữa/Kem), mỗi bé một nhân vật; **trình duyệt của host chạy mô phỏng chuẩn**, máy còn lại gửi input và nhận trạng thái; Internet để sau nhưng không được thiết kế bít đường.

## 1. Kiến trúc

Trình duyệt/PWA không mở được socket lắng nghe → một máy tính trong LAN chạy `npm run lan` (`tools/lan-server.mjs`): vừa phát `dist/` qua HTTP (điện thoại mở một địa chỉ như `vite preview`), vừa mở WebSocket `/lan`. Relay **chỉ ghép phòng và chuyển tin**; không chạy game, không lưu gì, không ghi nội dung tin.

| | Host-authoritative (chọn) | Lockstep |
|---|---|---|
| Ý tưởng | Host chạy `World`; máy khác gửi input, nhận snapshot | Mọi máy chạy `World`, trao input theo tick |
| Đồng nhất kết quả | Chỉ cần xác định trên **một** máy | Cần bit-giống nhau trên mọi máy |
| Rủi ro riêng | Host nóng/ngủ thì cả đội dừng | `Math.sin/cos/atan2/hypot` của JSC (iPhone) và V8 (Android) **không bảo đảm** cùng bit → lệch dần |
| Một máy rớt mạng | Chỉ máy đó treo, nối lại nhận snapshot | Cả đội đứng chờ |
| Độ trễ cảm nhận | RTT + ~50 ms đệm nội suy (LAN: 5–30 ms) | Phải đệm input ≥ RTT/2 cho mọi người |

Lý do chính: sim hiện xác định (`Rng` seed, bước cố định 60 Hz, không `Math.random`/`Date.now` trong `src/sim`) nhưng dùng hàm lượng giác dấu phẩy động và `Rng` dùng chung (`world.rng`) cho sát thương/quái → lockstep chéo thiết bị rất dễ trôi; trẻ chơi bằng điện thoại khác hãng. Host-authoritative cũng cho đường sang Internet (relay đặt trên đám mây, giữ nguyên giao thức) và nối lại giữa ván (chỉ cần gửi snapshot).

Client không chạy luật chơi: giữ một "World phản chiếu" dựng từ cùng `seed` (lưới, điểm sinh, vật cố định — bộ sinh mê cung xác định) rồi ghi đè phần động (anh hùng, quái, đạn, boss, cửa/rương) từ snapshot; `ActorView/FxView` vẽ như cũ.

### Vì sao host rớt thì dừng, chưa chuyển host
Chuyển host cần: (1) client có đủ trạng thái động để dựng lại `World` chuẩn (hiện `WorldSnapshot` chỉ cỡ điểm lưu: anh hùng, cửa, rương, quái đã hạ — không có quái đang đánh dở, đạn, trạng thái boss/cơ chế); (2) bầu host công bằng theo máy mạnh/pin; (3) trạng thái `Rng`. Quá lớn cho Phase 1 và dễ sinh lỗi lệch. Phase 1 (đã thay bằng chuyển quyền ở §12): host rớt → **tạm dừng cho mọi người**, chờ đúng thời gian giữ chỗ (mặc định 150 s, cùng với thành viên thường), host nối lại kịp thì chơi tiếp; quá hạn → relay gửi `hostLeft`, đóng phòng, mọi máy thấy màn "😴 Đội nghỉ rồi". Host bấm ⬅ chủ động thì kết thúc ngay (không chờ). Host migration: Phase 3.

## 2. Giao thức (v1, `src/net/protocol.ts`, zod)
Lớp ngoài (relay hiểu): `t` = `list|create|join|rejoin|m|lock|bye|ping` (client→relay); `rooms|created|joined|join|leave|away|hostLeft|closed|err|pong|m` (relay→client). Nội dung ván nằm trong `d` của tin `m` (relay chuyển nguyên văn, `to` = chỗ hoặc `*`), kiểm bằng `AppMsg` (`hello|ready|start|need|emote|in`; Phase 1 thêm `snap|ev|helpUse|helpOk`). Mọi tin vào đều qua `safeParse`; sai dạng → bỏ, không ném lỗi, **không ghi nội dung**. Có `v` (phiên bản) ở `created/joined`; Phase 1: client so `v`, khác → hiện biểu tượng "cập nhật app" (chưa làm ở Phase 0). Mã lỗi vào phòng: `full 🚫`, `started 🚫 Đã bắt đầu`, `nocode`, `busy`, `rate`, `tries`.

## 3. Vòng đời phòng
1. **Tạo**: host nhận mã 4 số (1000–9999, ngẫu nhiên bằng `crypto.randomInt`, không trùng phòng đang mở, loại mã dễ đoán: cả 4 số giống, dãy liên tiếp, lặp cặp, đối xứng), `seat 0` và **token chỗ** 64 bit ngẫu nhiên. Phòng xuất hiện trong danh sách của mọi máy đang ở sảnh (đẩy sau ≤ 40 ms).
2. **Vào**: bấm thẻ phòng hoặc gõ mã bằng bàn phím số; nhận seat + token (lưu `localStorage`, kèm danh sách biểu tượng nghề để vẽ nút "↩ Về đội"). Đầy 3 người → thẻ mờ + 🚫; đã khóa → thẻ biến mất.
3. **Sẵn sàng/Bắt đầu**: mỗi bé bấm ✅; host (👑) chỉ bấm 🚀 khi đủ ≥ 2 bé, không ai 📡, mọi người sẵn sàng. Bắt đầu = `lock` (relay từ chối người mới từ đây) + `start{party}`. Người rời giữa sảnh → xóa ✅ của mọi người (không vào ván bất ngờ).
4. **Rớt mạng**: relay giữ chỗ `graceMs` (mặc định 150 s, chỉnh được), báo `away` → các bạn thấy 📡. Chỉ **token** đúng mới giành lại chỗ; kết nối mới cho cùng chỗ **thắng**, kết nối cũ nhận `closed:other` ("đã vào từ máy khác"). Client tự nối lại (lùi 0,4→3 s) tới hết ân hạn, rồi hiện "mất kết nối". Mở lại app: splash/sảnh hiện nút lớn **↩ Về đội** (mã + biểu tượng thành viên) và ✖ bỏ. Nối lại giữa ván → gửi `need` cho host → nhận snapshot đầy đủ.
5. **Hết ân hạn (không phải host)**: chỗ được trả, các bạn nhận `leave`; ván tiếp tục không có bé đó (xem §6 "Rớt giữa ván").
6. **Phòng trống** hết ân hạn → xóa. Không lưu trữ gì ở đĩa; tắt relay = mọi phòng mất.

## 4. Tốc độ, băng thông, lấy mẫu, làm mượt
- Host chạy sim 60 Hz; gửi **snapshot 20 Hz** (mỗi 3 tick) và **sự kiện** (`SimEvent`: trúng đòn, nhặt, kỹ năng — để vẽ hiệu ứng/âm thanh) cùng tin kế tiếp, có số thứ tự.
- Ước tính (JSON gọn, chưa nén): 3 anh hùng × ~30 B + ≤ 40 quái thức × ~14 B + ≤ 30 đạn × ~12 B + boss ~40 B + sự kiện ~150 B ≈ **1,3 KB/snapshot ≈ 26 KB/s xuống mỗi máy** (host đẩy 1 tin `*` lên relay, relay nhân ra 2 máy → ~26 KB/s lên từ host). Chỉ gửi vật động trong màn hình người nhận ± 2 ô và delta theo `uid` → ~10–15 KB/s. Input lên: 30 Hz × ~60 B ≈ 2 KB/s. Wi-Fi nhà dư hàng trăm lần; phần đáng lo là **CPU + pin của host**, không phải băng thông. Giới hạn relay: 16 KB/tin; xô token 600 dung lượng, 500/s mỗi phòng (dự toán ≈ 100 tin/s).
- **Lấy mẫu input tại host**: client gửi `in{tick,mx,my,f}` 30 Hz (bit `f`: tấn công/E/K/L/Space/bình/giúp). Hành động theo cạnh (đánh, kỹ năng, E) **không được mất**: client giữ bit cho tới khi host báo đã nhận (lặp ≤ 3 tin). Host giữ input mới nhất mỗi chỗ; mỗi tick gọi `world.step(inputs[])` theo **thứ tự chỗ 0,1,2**; chỗ im > 500 ms → input rỗng (hero đứng yên).
- **Làm mượt client**: vẽ chậm ~100 ms (2 snapshot), nội suy vị trí/hướng; sự kiện phát theo thời gian của snapshot. Anh hùng của chính mình: bắt đầu **không dự đoán** (LAN RTT thấp); nếu playtest thấy trễ thì thêm dự đoán di chuyển (chỉ đi, có hòa giải) — đã có `ClockSync` (RTT, offset) sẵn.

## 5. Sim đang giả định "một anh hùng" ở đâu (đo bằng `grep` ngày 2026-11-15) — bảng là bản đo ban đầu, kết quả xử lý ở §5.1
| Chỗ | Giả định | Phải đổi |
|---|---|---|
| `src/sim/world.ts:152` `readonly hero: Hero` | một `Hero`; ~51 chỗ dùng trong file, ~80 chỗ ở `enemy.ts`, `enemyAttacks.ts`, `boss/*`, `pet.ts`, `vision.ts`, `mechanisms/*`, `skills.ts` | `heroes: Hero[]` + getter `hero` = `heroes[0]` (giữ test n=1) |
| `World.step(input: HeroInput)` | một input | `step(inputs: HeroInput[])`; `updateHero(i)` theo thứ tự chỗ |
| `flow.update(tile của hero)` (`flowField.ts`) | quái đuổi theo một đích | BFS nhiều nguồn (đích gần nhất, gần như miễn phí) |
| Quái "ngủ/thức" (`step`, khoảng `wake`) và `Enemy.aggro` | khoảng cách tới `h` | khoảng cách tới hero gần nhất còn sống |
| `damageHero(atk, from, kb)` (nhiều nơi gọi) | không có đích | thêm tham số `heroIdx`; đạn/boss/bẫy phải biết trúng ai |
| `respawnHero()` | anh hùng gục → **đặt lại mọi quái, boss, đạn** | gục = "ngã" (xem §A.5); chỉ đặt lại khi cả đội ngã |
| `HeroShot`, `swordHit`, `aimAssist`, `aimRanged`, `bonusSpell`, `tryCast`, `skillHeal`, Khiên Sao, rào | chủ đạn/kỹ năng là hero duy nhất | thêm `ownerIdx` |
| `Pet` (`world.pet`) | một pet bám `world.hero` | `pets[]` theo chỗ (3 pet + 3 hero dễ kẹt hẹp → xem partyScale) |
| `Vision` (sương, ngày/đêm, `explored`) | tầm nhìn quanh một hero | vẽ sương theo hero của máy mình; `explored` = hợp của đội |
| Nhiệm vụ (`quests.ts`, `QuestState`, `interact()`, `stageLocked`, xe hộ tống `updateCart`, `updateSpawners`) | tiến độ + tương tác của một người; xe/ổ sinh quái dựa khoảng cách tới hero | tiến độ dùng chung, **ghi công theo từng bé** (§A.6); khoảng cách = hero gần nhất |
| Boss (`boss/base.ts`, `mossBear`…`dragon`, `echoTrials`: 3–11 chỗ mỗi file) | nhắm/đuổi một hero, chọn mẫu đòn theo vị trí hero; `takeHit(world, …)` | chọn mục tiêu theo "đe dọa", mẫu đòn cho nhiều mục tiêu |
| `SimEvent` (`heroHurt`, `heroDown`, `heroHeal`, `skillCast`…) | không có chỗ | thêm `seat` |
| `WorldSnapshot.hero` (số ít) | một hero | mảng; thêm **trạng thái đầy đủ** (quái, đạn, boss, cơ chế, `rng`) cho nối lại |
| `MazeScene` camera/`drinkPotion`/`applyWeapon`; `HudScene` thanh máu/mana/hồi chiêu/thanh boss | một hero là "mình" | `mySeat`; camera theo hero mình (khi ngã: theo bạn); HUD thêm 2 khung bạn đồng đội |
| `bot.ts` | `new Bot(world)` điều khiển `world.hero` | `new Bot(world, heroIdx)` |
| Phần thưởng (EXP/vàng/rơi đồ) | ứng dụng xử lý từ `SimEvent` cho nhân vật đang mở trên máy | giữ: **mỗi máy tự nhận cho nhân vật của mình** (không có đồ nào đi qua máy khác) |
| Lưu/tiến trình | `GameService` + IndexedDB mỗi máy | không đổi — tiến trình theo bé nằm ở máy bé; host không ghi gì hộ |

Rủi ro lớn nhất: (1) `respawnHero()` đặt lại cả màn; (2) `damageHero` ngầm định đích; (3) boss/cơ chế vùng (xoay phòng, tầng, xe mỏ, tường đổi chỗ) giả định một người đứng ở một chỗ — `rotroom`, `layers` (`heroLayer`, `heroSafeFromBelow`), `minecart` cần quyết định theo-từng-hero; (4) mọi test `world.hero` hiện có.

### 5.1 Đã làm ở Giai đoạn 1.1 — "Mô phỏng N anh hùng" (2026-11-15)

Sim giờ chạy **1–3 anh hùng**; **n = 1 giống bit** với trước đây (kịch bản vàng `src/sim/golden/`, 33 kịch bản, không sinh lại fixture). Chưa có mạng, chưa có UI/nút chạm, `combat.json` chưa đổi.

**Cấu trúc**: `World.heroes: Hero[]` (chỗ 0..2, `hero.seat`), `World.hero` = `heroes[0]` chỉ để mã cũ/giao diện chạy tiếp (luật chơi không dựa vào nó), `World.partyN` = số chỗ lúc dựng màn, **không đổi** suốt màn (rớt/nối lại/gỡ chỗ không đổi cân bằng). Dựng đội: `new World(level, content, { seed, party: [{ stats, gear?, petId? }, …] })`; vắng `party` thì một chỗ từ `heroStats/heroGear/petId` như xưa. `step(input | inputs[])`: mảng input **theo thứ tự chỗ** (thiếu = đứng yên). `assembleInputs(n, items, fallback)` (`party.ts`) gom gói tới không theo thứ tự (cùng nhãn tick) về đúng thứ tự chỗ. Thứ tự trong một tick: chỗ 0,1,2 → ngã/cứu → cơ chế → trường dòng chảy → quái → boss → pet → tách quái → đạn → bẫy/xe/cổng sinh/đợt đòn → tầm nhìn.

**`world.rng` dùng chung**: một dòng duy nhất; mọi lần gieo theo thứ tự cố định (input theo chỗ → cơ chế → quái theo mảng → boss → đạn/đòn theo mảng). Mỗi lần trúng quái tốn đúng 1 `rng.next()` (±10%); boss/cơ chế gieo ở chỗ cũ. Cùng seed + cùng chuỗi input theo chỗ ⇒ cùng trạng thái (test `party.test.ts`: 3 chuỗi chạy hai lần, và gói đảo thứ tự tới).

| Vùng | Luật đã chọn | Vì sao |
|---|---|---|
| **Mục tiêu quái/boss** | `World.pickTarget`: điểm = khoảng cách (×1,5 nếu bị tường che) ÷ đe dọa; bé cầm khiên hoặc Khiên Sao đang bật có đe dọa ×1,5 (taunt mềm, chỉ khi n ≥ 2); hòa → `(uid + chỗ) mod n`; **dính 2 s**; ngã/gỡ thì chọn lại. Pet không thu hút quái. Aggro: thấy BẤT KỲ bé còn đứng thì đuổi; bỏ đuổi khi bé gần nhất xa > 2× tầm nhìn | không dồn hết vào chỗ 0; Sữa kéo được quái nhưng không "khóa cứng" |
| **Đường đi** | `FlowField.setTargets`: BFS nhiều nguồn (mọi bé trong `targetPool`) → quái đi về bé gần nhất theo đường thật; chỉ tính lại khi tập ô đổi. Chi phí đo ≈ 1 µs/tick (không đáng kể) | rẻ như một BFS |
| **`targetPool`** | bé còn đứng; nếu không ai đứng → bé còn trong ván; n = 1 luôn `[hero]` | quái không đuổi bóng/bé ngã |
| **Sát thương** | `damageHero(atk, from, kb, target)` bắt buộc nói trúng ai (mặc định chỗ 0 chỉ cho test cũ). Đạn quái trúng bé đầu tiên chạm; đòn vùng/tia/nón/vòng của quái và boss trúng **mọi** bé trong hình (mỗi bé một lần mỗi đòn: `Enemy.hitMask`); đạn/AoE của anh hùng **không bao giờ** trúng đồng đội (`HeroShot.ownerSeat`); Khiên Neo che cả đội | không bắn nhầm; boss khó hơn tự nhiên khi đội dàn hàng |
| **Ngã/cứu (n ≥ 2)** | hết máu → `down` (bất tử, quái bỏ qua) + hạn 12 s; bạn đứng sát (≤ 1,5 ô) **giữ** `input.revive` 1,5 s → dậy 40% máu + 2 s bất tử (đang giữ thì không đánh/dùng kỹ năng, vẫn đi được; nhả thì tiến độ về 0); hết 12 s → tự dậy ở dấu an toàn riêng 50% máu; **không đặt lại quái/boss**. Cả đội ngã → `partyWipe`, sau `respawnMs` đặt lại như một mình (mọi bé về dấu an toàn riêng, đầy máu). n = 1: đúng cũ. Sự kiện: `heroDown/heroRevived{seat,by}/reviveStart/reviveCancel/partyWipe/heroRespawn{seat}` | §A.5 |
| **Nút Giúp** | `input.help = { target?, healPct }` (cạnh lên) → `World.applyHelp`: người cho còn đứng, hết hồi chiêu 8 s, bạn trong 5 ô và thiếu máu (mặc định: thấp tỉ lệ nhất, hòa → gần hơn) → hồi `healPct` (kẹp 0..1) × máu tối đa **người nhận**, tối đa phần thiếu; phát `helpOk{from,to,heal}` + `heroHeal{seat:to}`, lỗi: `helpNo{reason}`. Sim không biết túi: host đọc bình của người cho để điền `healPct`; **máy người cho chỉ trừ bình sau `helpOk`**. Một mình: bỏ qua | §B |
| **Ghi công** | `enemyDefeated`/`bossDefeated` mang `seat` (người hạ) + `credit` (mọi bé còn đứng trong 14 ô + người hạ); `questProgress/questComplete` mang `seat` và `credit` (có mặt quanh chỗ xảy ra); `chestOpened/keyTaken/safeEntered/skillCast/heroHurt/heroHeal/…` mang `seat`. Tiến độ nhiệm vụ dùng chung | mỗi máy tự nhận phần của mình, không ai cướp |
| **Chìa** | của cả đội: mở cửa lấy của người mở trước rồi chỗ có chìa đầu tiên; chỗ bị gỡ giao chìa cho bé còn lại đầu tiên | tránh kẹt cửa vì chìa nằm trên bóng |
| **Trạm an toàn** | dấu hồi sinh riêng; mỗi bé hồi tối đa một lần/trạm (khóa `usedSafes`: chỗ 0 = `id` như cũ, chỗ ≥ 1 = `id#chỗ`) | bé vào sau không mất phần hồi |
| **Tầm nhìn** | hợp tầm nhìn các bé trong `targetPool` (`Vision.update(..., others)`, bản tính sẵn theo từng bé để rẻ khi bạn đứng yên); sương/ngày đêm theo từng bé (`visionMul(w, h)`). Vẽ sương theo bé của máy mình là việc lớp game | n = 3 ≈ 2× chi phí, không 9× |
| **Cổng sinh quái, xe hộ tống** | chạy khi có bé còn đứng gần; xe theo bé còn đứng gần xe nhất | |
| **Cơ chế** | `rotroom`: mọi bé trên đĩa lúc gạt đều được chở. `layers`: **tầng riêng từng bé** (`layerOf(seat)`, `heroSafe(w,h)`). `minecart`: mọi bé đứng sát lúc xe chạy cùng lên xe. `conveyor`/boss `heroPush(w,h)`: tính theo vị trí từng bé. `hazard`/bẫy: trúng mọi bé trong vùng. `crystal`/`bridge`/công tắc: BẤT KỲ bé còn đứng giẫm là mở (nhóm chung, bé nào cũng sửa được cầu). `gear`/`sunmoon`: cửa không đóng đè lên bất kỳ bé nào; đĩa Nhật/Nguyệt chung, gợi ý tính từ bé dẫn đầu. `mist`: sương theo từng bé; đèn thắp bằng đồng hồ chung (hai bé không nhanh gấp đôi) | |
| **Boss** | khung `BossBase.target(w)` (cùng luật mục tiêu); đòn nhắm (húc, mưa, tia hướng) vào mục tiêu; đòn vùng trúng mọi bé; dormant → thức khi BẤT KỲ bé thấy; chỉ nghỉ khi cả đội ngã; khiên Hiệp Sĩ xét theo **từng bé đang đánh** (bé vòng ra sau vẫn đánh được); Rồng: mọi bé đánh cạnh gương sáng đều xoay được gương; Nấm: đèn/cầu dùng đồng hồ chung, mọi bé trên đảo bị đẩy về khi pha 3; hình vọng (CANH-02/03/04): che gương/đứng tấm gạt = bất kỳ bé; mưa bào tử trúng mọi bé ngoài mái | mẫu đòn phối hợp (khe theo n, quái phụ canh) là Giai đoạn 3 (§A.3) |
| **Gỡ chỗ (rớt mạng)** | `removeSeat(seat)`: bé thành **bóng** — đứng yên, bất tử, quái bỏ qua, không tính vào "cả đội ngã", không đổi `partyN`; chìa giao lại. `rejoinSeat(seat)`: đứng dậy ở dấu an toàn, 50% máu. Không xóa khỏi mảng nên chỉ số chỗ/input/pet/sự kiện giữ nguyên, không tham chiếu treo | luật đơn giản nhất |
| **Bot** | `new Bot(world, seat)` / `new Bot(world, opts, seat)`; bot chạy tới đứng sát bạn ngã và giữ nút cứu (trừ khi quái đang sát hoặc vùng cam chắn); `world.allAtExit()` cho "cả đội ra cổng" | |

**Kiểm**: `src/sim/golden/golden.test.ts` (n = 1 giống bit, 33 kịch bản: rừng/mỏ/đầm/thành/lâu đài, 6 boss + biến thể Khó/Rất khó + hình vọng, nhiệm vụ cốt truyện hộ tống/cổng sinh/neo, ngã–hồi sinh, pet), `src/sim/party.test.ts` (30 test: tất định, mục tiêu, ngã/cứu/hết giờ/cả đội ngã, Giúp, ghi công, đạn, cơ chế theo bé, 3 bot hoàn thành 2 màn rừng + hạ boss rừng, bot cứu bạn, gỡ chỗ giữa màn/giữa trận boss + nối lại), đo tốc độ `BENCH=1 npx vitest run src/sim/golden/bench` (`BENCH_N=1..3`).

### 5.2 Còn lại sau Giai đoạn 1.1
- **Mạng**: gửi input theo chỗ + nhãn tick, snapshot, nội suy, nối lại (Giai đoạn 2); `partyScale` đọc từ `combat.json` (hiện `party.ts` giữ hằng tạm: 12 s / 1,5 s / 40% / 50% / 5 ô / 8 s / dính 2 s / ×1,5 taunt); mẫu đòn boss theo n; nút Giúp/cứu bằng chạm, HUD 3 khung, camera theo bạn khi ngã, thẻ hướng dẫn; **lớp game vẫn vẽ/điều khiển chỉ `world.hero`** (đủ để chơi một mình).
- `World.snapshot()/restore()` vẫn là **điểm lưu một anh hùng** (chỗ 0, không quái đang đánh dở/đạn/boss giữa trận/rng/cơ chế đang chạy): **không đủ cho nối lại** — xem 5.3.
- `worldLogger` chỉ ghi chỗ 0 (thêm `party.n`, `partyScale.version`, số ngã/cứu/`helpOk` theo chỗ ở Giai đoạn 2–3).
- Các giá trị `healPct` của nút Giúp phải do host đọc từ bình trong túi người cho (sim kẹp 0..1 nhưng không kiểm tồn kho).

**Cập nhật Giai đoạn 2 (2026-11-15): đã xong** — gửi input theo chỗ (`in{tick,mx,my,f}`, 30 Hz, cạnh lên giữ tới khi host dùng), snapshot 20 Hz + nội suy ~100 ms, nối lại bằng ảnh đầy đủ, nút Giúp/cứu bằng chạm, HUD dải bạn đồng đội, camera theo bạn khi ngã, thẻ hướng dẫn `partyHelp`/`partyRevive`, lớp game vẽ mọi anh hùng (`World.heroes`, `viewSeat`). **Chưa**: `partyScale` (việc riêng, đang dở — xem `Docs/balance/HANDOFF-BALANCE-PARTY.md`), `worldLogger` theo chỗ, thử trên máy thật.

### 5.3 Ghi chú cho "nối lại" (Giai đoạn 2): snapshot chưa đủ
Máy nối lại cần **trạng thái nhìn thấy được** của ván đang chạy, không cần dựng lại sim (host vẫn là nguồn chuẩn). `WorldSnapshot` hiện thiếu: (1) mảng `heroes[]` đủ trường (vị trí, hướng, state, hp/mana, hồi chiêu, khiên, ngã/`reviveMs`, `removed`, chìa, dấu hồi sinh) — chỉ có `hero` số ít; (2) quái đang sống: vị trí, hp, state/`stateUntil`, `aggro`, `targetSeat`, ward, hidden; (3) đạn quái + đạn anh hùng + vùng cam (`dangers`) + tường/bẫy/vùng chậm/`strikes`; (4) boss giữa trận: vị trí, hp, state, pha, mục tiêu, đồ vật phòng (`allProps`); (5) cơ chế đang chạy (đĩa đang xoay, xe đang chạy, cửa đang đóng, tầng của từng bé — `snapshot()` của module chỉ lưu "đã mở/đã sửa" cho điểm lưu); (6) pet từng bé, xe hộ tống, `spawnerState`, `usedSafes#chỗ`, `partyN`, `time/tick`, và — chỉ khi sau này làm chuyển host — `rng.state`. Đề xuất: thêm `World.netSnapshot()` (chỉ dữ liệu vẽ + trạng thái động ở trên, nén theo mảng số) và `World.applyNetSnapshot()` cho "World phản chiếu" của client; giữ `snapshot()/restore()` nguyên cho lưu giữa màn. Chuyển host (Giai đoạn 3) cần thêm `rng.state` và toàn bộ trạng thái riêng của module boss/cơ chế.

**Xác định có giữ được khi nhiều input mỗi tick?** Có, với điều kiện: input áp theo thứ tự chỗ cố định; mọi lần tiêu `world.rng` xảy ra theo thứ tự mảng cố định (đã vậy: không `Math.random`/`Date.now` trong sim); không đọc đồng hồ máy. Vì host là nguồn chuẩn nên **không cần** giống bit giữa các máy; chỉ cần *replay* trên một máy (ghi chuỗi input → chạy lại → cùng kết quả; dùng làm test hồi quy). Điều kiện khó: đường **n=1 phải giống bit với hôm nay** (`heroes.length === 1` đi đúng thứ tự gọi cũ) — kiểm bằng `worldLogger.test`/`sim.test` hiện có.

**Công sức Phase 1 (1 người):** tái cấu trúc sim N-hero 8–12 ngày; mã hóa snapshot + nội suy + nối lại 5–6 ngày; đường input + host loop 3 ngày; HUD/camera cho đội 3 ngày; ngã/cứu 3 ngày; nút Giúp + thẻ hướng dẫn 2,5 ngày; bot N-hero + test 4 ngày; thử máy thật 3 ngày → **≈ 4–5 tuần**.

## 6. Lỗi thường gặp
| Tình huống | Hành vi |
|---|---|
| Điện thoại ngủ/khóa màn | WebSocket bị ngắt → như rớt mạng: ân hạn 150 s, mở app → ↩ Về đội. `Wake Lock` khi đang chơi đã có (M-Mobile D7) |
| Wi-Fi chập chờn | tự nối lại; 📡 cho các bạn; snapshot đầy đủ khi về |
| **Host chuyển sang app khác (iOS đóng băng tab nền)** | (đã làm, §13) host ẩn trang/`freeze`/`pagehide` → gửi `pause` → relay báo cả phòng, các bạn thấy ⏸👑 và chờ (không chuyển quyền kể cả khi socket host bị cắt); quay lại → chơi tiếp đúng chỗ; nghỉ quá ân hạn 150 s → đội nghỉ. Hướng dẫn: *host nên là máy tính hoặc iPad cắm sạc, không khóa màn* (nói rõ trên màn Tạo phòng: biểu tượng 🖥/📱 gợi ý) |
| Pin host yếu | cảnh báo `navigator.getBattery` khi < 20% (nếu có) |
| Rớt giữa ván (không phải host), trong ân hạn | hero của bé đó **đứng yên, vô địch, quái bỏ qua**, hiện 📡; không đổi thang cân bằng; về lại → cử động tiếp tại chỗ |
| Hết ân hạn | hero rời màn; đồ/EXP đã nhận **vẫn ở máy bé đó** (không mất); nhiệm vụ chung đã xong vẫn tính; sau lúc rời bé không được ghi công thêm; không có đồ rơi xuống đất để mất; thang cân bằng không đổi |
| Hai máy cùng một chỗ | máy mới thắng, máy cũ nhận "đã vào từ máy khác" |
| Relay khởi động lại | mọi phòng mất → `nocode` khi nối lại → "đội nghỉ" |

## 7. An toàn cho trẻ
- **Không có chữ tự do**; chỉ nhãn dán/biểu tượng (`EMOTES`). Không hiện thông tin cá nhân: thẻ phòng chỉ có biểu tượng nghề + **tên nhân vật bé tự đặt** (≤ 12 ký tự); công tắc 🙈 **ẩn tên** (có sẵn, nhớ trong `localStorage`).
- Token chỗ là chuỗi ngẫu nhiên, không phải dữ liệu cá nhân; chỉ nằm ở `localStorage` của máy đó.
- Không ghi nội dung tin ở relay (kể cả khi lỗi); giới hạn 16 KB/tin, 600/500 tin mỗi phòng, ≤ 12 lần thử vào phòng mỗi kết nối, ≤ 50 phòng, ≤ 3 thành viên, không lưu trữ, phòng trống hết hạn.
- **Mã 4 số chỉ có ≤ 10 000 giá trị**: chấp nhận được vì relay chỉ nghe trong **LAN** (người lạ phải ở cùng Wi-Fi) và phòng khóa khi bắt đầu; **không đủ** cho Internet — Phase 3 cần mã dài hơn + xác nhận phụ huynh/lời mời.
- Không có giao dịch/lấy đồ giữa các bé ở Phase 1; "giúp" chỉ có tác dụng tốt (§B).

## 8. Kế hoạch kiểm thử
- Vitest (xong): `src/net/net.test.ts` (giao thức, máy trạng thái phòng, nối lại, offset đồng hồ, relay giả) và `tools/lan-server.test.ts` (WebSocket thật, cổng ngẫu nhiên: 3 thành viên, từ chối sau khi bắt đầu, giữ chỗ/token/hết hạn, kết nối trùng, host rớt, mã không trùng, danh sách trực tiếp, MIME/cache).
- Playwright `tests/e2e/lan_lobby.spec.ts`: 3 ngữ cảnh (667×375, 932×430, 667×375) + bé thứ 4, qua relay thật; ảnh ở `test-results-touch/`.
- Phase 1: replay xác định (chuỗi input → hash trạng thái) n=1,2,3; test hồi quy n=1 giống bit; giả lập mất 10–30% gói/độ trễ 150 ms bằng `FakeNetwork`; test nối lại giữa ván (snapshot đầy đủ = trạng thái host); đo CPU host (mục tiêu p95 ≤ 5 ms/tick ở n=3, điện thoại tầm trung); thử 3 máy thật (iPhone + Android + máy tính).

## 9. Lộ trình
| Giai đoạn | Nội dung | Công sức |
|---|---|---|
| 0 (xong) | sảnh, relay, giữ chỗ, ↩ Về đội, ẩn tên | — |
| 1 | sim N-hero + chơi đồng bộ trong một mê cung; ngã/cứu; nút Giúp (bình máu); thẻ hướng dẫn; `partyScale` đọc từ `combat.json` | 4–5 tuần |
| 2 | nhiệm vụ chung + ghi công theo bé; luật rơi đồ; boss nhiều mục tiêu (mẫu đòn phối hợp); mana/hồi sinh nâng cao; huy hiệu "đã giúp"; cân bằng bằng bot + playtest | 2–3 tuần |
| 3 | Internet: relay trên đám mây (wss), mã dài + lời mời + đồng ý phụ huynh, chuyển host, chống gian lận mức cơ bản | 3–4 tuần |

## 10. Rủi ro còn mở
- Host phone yếu/nóng (3 hero + quái + vẽ + mạng). Giảm: host chỉ vẽ đơn giản, hoặc gợi ý host là máy mạnh; đo sớm ở Phase 1 tuần 2.
- `WorldSnapshot` hiện không đủ để dựng lại ván giữa chừng → phải viết `fullState()`, dễ sót trường (kiểm bằng test "snapshot → restore → cùng hash").
- Cơ chế vùng/boss giả định một người (§5 điểm 3) — có thể buộc đổi luật một vài màn.
- iOS có thể giết WebSocket của tab nền ngay lập tức; chưa có số đo trên máy thật.
- Chưa rõ trẻ có chịu giữ nguyên một máy làm host (cần điều tra khi playtest).
- Sai lệch đồng hồ không ảnh hưởng luật (host là chuẩn) nhưng ảnh hưởng nội suy nếu Wi-Fi chập chờn.

---

# A. Cân bằng theo số người

*Đã triển khai (2026-11-15/16); bảng A.2 là đề xuất ban đầu, **bảng chốt và kết quả đo ở A.2b**.*

## A.1 Bối cảnh đã đọc
`combat.json` (`bossScale`, `hero.iframesMs` 1000, `trap.damagePctMaxHp` 0,12, `minTelegraphMs` 600), `enemies.json` (HP/ATK theo cấp, `attack.cooldownMs`), `regions.json` (`mazeSize` 25→65), `maze/params.ts` (`enemyCellChance` 0,24–0,35; `groupSize`; `trapChance`; `locks`), `maze/generate.ts` (rộng hành lang `rng.pick([1,2,2,3])`, `mergeChance`), `maze/regions.ts` (`hazards(…, rate 0,08–0,12)`), `world.ts` `updateSpawners` (tối đa 2 sống / 5 tổng, 7 s một lần), `boss/base.ts` (`phases[]` theo tỉ lệ máu; `addsDone` — đã có chỗ cho quái phụ ở `very_hard`), `enemy.ts` (`cdMul` — sẵn móc để đổi nhịp đánh), `Docs/balance/BALANCE.md` (một đòn boss lấy 5–16% máu; mục tiêu ≤ 2 lần ngã/trận).

## A.2 Bảng `partyScale` (đặt trong `combat.json`, zod: khóa `"1" "2" "3"`, mọi trường bắt buộc; **n=1 là giá trị đơn vị** và test kiểm n=1 cho kết quả giống bit hôm nay)
```
"partyScale": { "1": {...}, "2": {...}, "3": {...} }
```
| Trường | n=1 | n=2 | n=3 | Lý do |
|---|---:|---:|---:|---|
| `enemyCountMul` (nhân `enemyCellChance`, sau đó làm tròn nhóm) | 1,0 | 1,35 | 1,65 | nhiều quái hơn nhưng dưới ×n: bé khỏi phải chờ tới lượt |
| `groupSizeAdd` (cộng vào `groupSize` max) | 0 | 0 | +1 | trận có nhịp "bầy" từ 3 bé |
| `enemyHpMul` | 1,0 | 1,6 | 2,2 | = 1 + 0,6·(n−1): sublinear; tổng sát thương của đội ×n nên mỗi quái chết nhanh hơn solo ~25% |
| `enemyDamageMul` | 1,0 | 1,05 | 1,10 | gần mức solo → không ai bị "một phát" |
| `enemyCooldownMul` (nhân `cooldownMs`, >1 = chậm hơn) | 1,0 | 1,1 | 1,2 | quái nhiều hơn **không** đánh dày hơn; `minTelegraphMs` 600 giữ nguyên |
| `spawnerAliveMax` / `spawnerTotalMax` | 2 / 5 | 3 / 7 | 4 / 9 | ổ sinh quái của nhiệm vụ |
| `spawnerIntervalMul` | 1,0 | 0,9 | 0,8 | |
| `guardCountMul` (quái canh lồng) | 1,0 | 1,3 | 1,6 | |
| `hazardRateMul` (hazard vùng) / `trapChanceMul` (bẫy gai) | 1,0 / 1,0 | 1,1 / 1,1 | 1,2 / 1,2 | vừa phải: 3 bé dễ vấp hơn 1 bé nhưng bẫy không thêm sát thương |
| `mazeSizeMul` | 1,0 | 1,2 | 1,35 | rừng 25→30→34; làm tròn theo lưới ô lớn |
| `cellSizeAdd` | 0 | 0 | +1 | phòng rộng hơn cho 3 hero + 3 pet |
| `corridorWidthMin` | 1 | 2 | 2 | không bao giờ hành lang 1 ô khi đi đội (trừ ô cửa khóa) |
| `mergeChanceMul` | 1,0 | 1,3 | 1,6 | nhiều phòng rộng hơn |
| `bossHpMul` | 1,0 | 1,8 | 2,6 | = 1 + 0,8·(n−1); boss là một mục tiêu nên cần dày hơn quái thường |
| `bossDamageMul` | 1,0 | 1,0 | 1,05 | |
| `bossCooldownMul` | 1,0 | 1,0 | 0,95 | gần như không nhanh hơn |
| `bossPhaseShift` (cộng vào ngưỡng máu mỗi pha) | 0 | 0 | +0,03 | đổi pha sớm hơn một chút vì ba người xả sát thương dồn |
| `bossAdds` (số quái phụ, dùng móc `addsDone`) | 0* | 2 | 3 | *n=1 giữ như hôm nay (chỉ `very_hard`) |
| `bossExtraPatterns` | 0 | 1 | 2 | **mẫu đòn phối hợp có báo trước** thay vì số lớn hơn (xem A.3) |
| `enemyCapAwake` / `enemyCapLevel` | `null` | 24 / 90 | 28 / 100 | chặn cho điện thoại tầm trung làm host; `null` = không giới hạn (n=1 giữ nguyên); mức cụ thể phải đo bằng `mazeLab` + CPU host |
| `maxHitPct` (một đòn tối đa % máu tối đa của người bị đánh) | 1,0 | 0,40 | 0,40 | bảo hiểm "không ai bị một phát"; hôm nay đòn boss ≤ 16% nên gần như không kích hoạt |
| `reviveMs` / `reviveHpPct` | — | 12000 / 0,4 | 12000 / 0,4 | trạng thái ngã (A.5); n=1 giữ `respawnMs` cũ |

Công thức dự kiến: `clear time ≈ Σ(HP quái)/Σ(sát thương đội)` → n=2: (1,35·1,6)/2 ≈ 1,08× solo; n=3: (1,65·2,2)/3 ≈ 1,21× solo. Lệch lên ~10–25% là chủ đích (đi cùng nhau thì ván dài hơn một chút, vui hơn); bot sẽ kiểm (A.7).

## A.2b Bảng chốt và kết quả đo
**Bảng chốt (đã chỉnh bằng bot, 2026-11-16)**: khác đề xuất ban đầu ở các trường sau (còn lại giữ như A.2 / `combat.json`).

| Trường | n=1 | n=2 | n=3 | ghi chú |
|---|---:|---:|---:|---|
| `enemyCountMul` | 1 | 1,3 | 1,55 | (đề xuất 1,35 / 1,65) |
| `enemyHpMul` | 1 | 1,4 | 1,8 | (1,6 / 2,2: quá dày, đội xong màn chậm hơn solo 30–55%) |
| `enemyDamageMul` / `enemyCooldownMul` | 1 / 1 | 1,05 / 1,1 | 1,1 / 1,2 | giữ |
| `mazeSizeMul` | 1 | 1,12 | 1,2 | (1,2 / 1,35: đi bộ lâu hơn nhiều; lưới làm tròn theo ô lớn nên vùng nhỏ n=2 có thể giữ nguyên chiều rộng) |
| `mergeChanceMul` | 1 | 1,2 | 1,4 | `corridorWidthMin` = 2 giữ nguyên, `cellSizeAdd` 0/0/+1 |
| `bossHpMul` | 1 | 2,4 | 3,8 | (1,8 / 2,6: boss chết nhanh hơn solo 10–38%) |
| `bossDamageMul` | 1 | 1,1 | 1,2 | một đòn vẫn ≤ `maxHitPct` 40% |
| `bossAdds` | 0 | 1 | 2 | **chốt 1/2** (không phải 2/3): boss đo đã chạm mốc +25% ở n=3, nên không thêm quái phụ; có thể nâng khi chơi thử thấy dễ |
| `bossExtraPatterns` | 0 | 1 | 1 | mỗi boss đúng một chiêu phụ (split/star/ring), báo cam ~1,2 s |
| `enemyCapLevel` | tắt | 90 | 100 | trần này chạm ở vùng 4–5 (solo đã 55–83 quái) nên các vùng sâu chủ yếu được "khó hơn" nhờ máu/khoảng đi chứ không nhiều quái hơn |

Cách đo: `PARTY_BALANCE=1 PARTY_SEEDS=4 PARTY_ONLY=forest PARTY_JSON=out.json PARTY_OUT=out.md npx vitest run src/sim/partyBalance` (mặc định tắt; `PARTY_TICK_CAP` giới hạn tick, `PARTY_PASSIVE=1` thêm bot thụ động; JSON/MD ghi sau mỗi ca × n). Bot nghề xoay theo hạt giống; bot hiếm khi ngã. Số liệu thô: `Docs/balance/party-measurements.json`.

**Kết quả đo (4 hạt giống mỗi ô, bot giỏi):** n=2 trong −12% … +12%, n=3 trong −9% … +26% so solo (rừng +7%, mỏ +20%, đầm +26%, thành −1%, lâu đài −4%; boss 0 … +25%). 0 lần thua cả đội, 0 NaN, trần quái được tôn trọng. Hai ô (đầm n=2, lâu đài n=3) có 1/4 ván bot không xong trong 10 phút (bot kẹt/lạc, không phải wipe).
| Ca | n | xong | thời gian (so solo) | ngã/bé | thua cả đội | quái | rộng (ô) | sát thương/bé |
|---|---|---|---|---:|---:|---:|---:|---:|
| forest | 1 | 4/4 | 84 s | 0.00 | 0 | 12 | 26 | 78 |
| forest | 2 | 4/4 | 77 s (-8%) | 0.00 | 0 | 15 | 26 | 90 |
| forest | 3 | 4/4 | 90 s (7%) | 0.00 | 0 | 19 | 31 | 99 |
| mine | 1 | 4/4 | 171 s | 0.00 | 0 | 22 | 37 | 324 |
| mine | 2 | 4/4 | 164 s (-4%) | 0.00 | 0 | 35 | 37 | 260 |
| mine | 3 | 4/4 | 204 s (20%) | 0.17 | 0 | 56 | 43 | 512 |
| swamp | 1 | 4/4 | 260 s | 0.00 | 0 | 33 | 43 | 422 |
| swamp | 2 | 3/4 | 278 s (7%) | 0.13 | 0 | 70 | 49 | 902 |
| swamp | 3 | 4/4 | 328 s (26%) | 0.00 | 0 | 93 | 57 | 779 |
| citadel | 1 | 4/4 | 403 s | 0.00 | 0 | 54 | 55 | 1200 |
| citadel | 2 | 4/4 | 355 s (-12%) | 0.00 | 0 | 89 | 61 | 749 |
| citadel | 3 | 4/4 | 399 s (-1%) | 0.00 | 0 | 99 | 64 | 1160 |
| castle | 1 | 4/4 | 449 s | 0.25 | 0 | 81 | 67 | 2434 |
| castle | 2 | 4/4 | 472 s (5%) | 0.00 | 0 | 90 | 73 | 1514 |
| castle | 3 | 3/4 | 431 s (-4%) | 0.00 | 0 | 100 | 78 | 1114 |
| boss:forest | 1 | 4/4 | 127 s | 0.00 | 0 | 0 | 21 | 42 |
| boss:forest | 2 | 4/4 | 133 s (5%) | 0.00 | 0 | 0 | 21 | 90 |
| boss:forest | 3 | 4/4 | 115 s (-9%) | 0.00 | 0 | 0 | 21 | 55 |
| boss:mine | 1 | 4/4 | 161 s | 0.00 | 0 | 0 | 21 | 34 |
| boss:mine | 2 | 4/4 | 143 s (-11%) | 0.00 | 0 | 0 | 21 | 74 |
| boss:mine | 3 | 4/4 | 158 s (-2%) | 0.00 | 0 | 0 | 21 | 128 |
| boss:swamp | 1 | 4/4 | 138 s | 0.00 | 0 | 0 | 21 | 119 |
| boss:swamp | 2 | 4/4 | 147 s (7%) | 0.00 | 0 | 0 | 21 | 135 |
| boss:swamp | 3 | 4/4 | 148 s (7%) | 0.00 | 0 | 0 | 21 | 260 |
| boss:citadel | 1 | 4/4 | 139 s | 0.00 | 0 | 0 | 21 | 104 |
| boss:citadel | 2 | 4/4 | 156 s (12%) | 0.00 | 0 | 0 | 21 | 67 |
| boss:citadel | 3 | 4/4 | 167 s (21%) | 0.00 | 0 | 0 | 21 | 123 |
| boss:castle | 1 | 4/4 | 137 s | 0.00 | 0 | 0 | 21 | 64 |
| boss:castle | 2 | 4/4 | 152 s (12%) | 0.00 | 0 | 0 | 21 | 131 |
| boss:castle | 3 | 4/4 | 170 s (25%) | 0.00 | 0 | 0 | 21 | 231 |

## A.3 Boss: thêm mẫu đòn, không chỉ thêm số
Mỗi boss có `bossExtraPatterns` mẫu **có báo trước (≥ 600 ms, cam)** buộc các bé phối hợp, dùng sẵn `TelegraphShape`:
- **Tách làn**: n vùng `lane` cùng lúc nhắm vào n anh hùng khác nhau → mỗi bé tự tránh phần của mình.
- **Vòng có n khe** (`ring.gap.count = n`) → đội phải tỏa ra các khe khác nhau.
- **Quái phụ có "người canh"** (`bossAdds`): quái phụ nổ/hồi máu boss nếu không bị hạ trong ~10 s → Kem dọn bằng phép vùng, Bơ bắn từ xa.
- **Ngưỡng pha**: giữ danh sách `phases[]` của từng boss; chỉ cộng `bossPhaseShift`.

## A.4 Vai trò từng nghề
Mục tiêu quái = `đe dọa − khoảng cách`, có **dính 2 s** (khỏi nhảy qua lại): Sữa (Hộ vệ) cầm khiên/Khiên Sao ×1,5 đe dọa (taunt mềm, chỉ khi n ≥ 2); Bơ (xạ thủ) ×1,0, quái bắn tầm xa chia mục tiêu luân phiên theo `uid` để không dồn một bé; Kem (pháp sư) giữ kiểm soát vùng (làm chậm/choáng quái phụ) — không đổi số. Pet không thu hút quái.

## A.5 Ngã và cứu (thay vì loại khỏi trận)
Hôm nay `damageHero` → `down` rồi `respawnHero()` đặt lại **toàn màn** (hợp lý khi một mình). Đi đội: hết máu → **ngã** tại chỗ (hiện 🆘 + vòng đếm 12 s), quái bỏ qua bé đã ngã; đồng đội đứng sát và bấm nút Giúp (§B) → dậy với 40% máu + 2 s vô địch. Không ai tới trong 12 s → tự dậy ở dấu an toàn gần nhất (50% máu), **không đặt lại quái/boss**. Cả đội ngã → hành vi cũ (đặt lại quái/boss, mọi người về dấu an toàn). Bé ngã xem camera theo bạn, thấy vòng đếm.

## A.6 Quy tắc
- **n tại lúc bắt đầu màn** = số hero đang nối (kể cả 📡 đang trong ân hạn). Rớt/nối lại giữa màn **không** đổi `partyScale`; ghi `partyN` vào trạng thái màn để nối lại dựng đúng số.
- **EXP/vàng/rơi đồ/ghi công theo từng bé**: không chia nhỏ phần thưởng theo n; quái hạ → mọi bé còn sống trong 14 ô nhận đủ EXP; rương thì mỗi bé mở được phần của mình (tung riêng theo chỗ, mỗi máy tự nhận); tiến độ nhiệm vụ đếm chung, mỗi bé có mặt lúc hoàn thành được ghi công, bé về sau cũng được ghi.
- **Bảo vệ vui tối thiểu**: `maxHitPct`; `iframesMs` 1000 sẵn có giữa các đòn; `enemyCapAwake`/`enemyCapLevel` cho máy tầm trung; không giảm `minTelegraphMs`.

## A.7 Kế hoạch kiểm cân bằng
Bot N-hero (`Bot(world, heroIdx)`) chạy mỗi vùng × 3 nghề × n∈{1,2,3} × ≥ 10 hạt giống bằng nhân vật tham chiếu (`referenceHeroStats`), nối vào `balance.test.ts`. Mục tiêu: thời gian xong màn n=2 ≤ 1,2× và n=3 ≤ 1,35× solo; số lần ngã mỗi bé ≤ solo; thời gian boss 2–5 phút; không bé nào nhận > 55% tổng sát thương quái; mọi đòn ≤ `maxHitPct`; số quái thức đồng thời ≤ cap; CPU sim p95 ≤ 5 ms/tick ở n=3. Telemetry (`worldLogger`): `party.n`, `partyScale.version`, số ngã/cứu/`helpUse`, thời gian ngã, chia sẻ sát thương/nhận đòn theo chỗ, `awakeMax`, thời gian xong màn. Đối chiếu với playtest thật (`Docs/engineering/PLAYTEST.md`) trước khi chốt số n=2,3.

---

# B. Giúp đồng đội

*Chỉ là đặc tả.*

- **Một nút riêng chỉ có biểu tượng** (🤝 trái tim + bàn tay), **≥ 56 px**, **chỉ hiện khi đang trong đội**. Chạm một lần = dùng **bình máu của chính mình** cho đồng đội **gần nhất trong tầm có tỉ lệ máu thấp nhất** (tầm 5 ô). Máy tính: phím **F** (`H` đã là bình máu của mình; `F` chưa dùng).
- **Vị trí chạm** (`src/game/input/TouchControls.ts` `layout()`): cột ngay trên nút Bình máu (cùng `x` với E/Bình), tâm cách Bình `P/2 + gap + 28 px`. Ở 667×375 (tb ≈ 56) tâm ≈ y 219 → cách Dừng/Balo/Gợi ý (hàng trên giữa) và HUD; không chạm cung K/L/Space (bên phải E), không chạm cần ảo (nửa trái). Tay trái (`lefty`) lật tự động theo `side`; đọc `safeArea` qua `margins()`. Kiểm bằng test chồng lấn nút–HUD của `mobile_shell.spec.ts` (đã có `buttonRects()`), thêm `touch-help` vào `TOUCH_PATHS` và test "mọi thao tác có đường chạm".
- **Trạng thái nút**: sáng khi có bạn trong tầm + bạn thiếu máu + mình còn bình; **xám kèm biểu tượng lý do** (🔍 không ai trong tầm · ❤️ bạn đủ máu · 🧪0 hết bình · ⏳ chờ hồi 8 s). Bạn trong tầm có **vòng/mũi tên** quanh chân; bạn lệch ngoài màn hình có mũi tên mép màn. **Nhấn giữ** (≥ 400 ms) → các vòng của bạn hiện số 1/2, chạm vòng để chọn người khác.
- **Luật**: lấy 1 bình từ **túi của người cho** (`inventory.useConsumable` ở máy người cho, như `drinkPotion` hôm nay), hồi **đúng lượng bình thường** (`effect.amount × maxHp` của **người nhận**), có hồi chiêu 8 s, **không dùng khi người nhận đầy máu**. Không có hiệu ứng xấu, không lấy đồ của bé khác, **không có menu trao đổi ở Phase 1**.
- **Mạng**: client gửi `helpUse{target?}` (không kèm số lượng). **Host kiểm** (người cho còn sống, người nhận trong tầm, cần hồi, hết hồi chiêu) rồi áp vào sim và gửi `helpOk{from,to,heal}` hoặc `helpNo{reason}`. Người cho chỉ **trừ bình sau khi nhận `helpOk`** (nếu mất kết nối giữa chừng: không mất bình). Hiển thị lạc quan: ngay khi chạm, nút chuyển sang trạng thái "đang…" và bắn hiệu ứng tay ở người cho; số hồi, tim bay, tiếng chỉ phát khi có `helpOk`. Cả hai bên thấy **tim bay + âm thanh**; người nhận có nhãn dán 💖 "cảm ơn" một chạm; số lần "đã giúp" cộng vào **huy hiệu thẩm mỹ** (không bảng xếp hạng). Host tin máy người cho về việc trừ bình (LAN bạn bè); chống gian lận thật để Phase 3.
- **Mở rộng**: (1) bình mana — thêm một lựa chọn trong phần nhấn giữ, cùng đường `helpUse{kind}`; (2) **cứu người ngã** (A.5): cùng nút, ưu tiên cao nhất; lực chọn mục tiêu = người ngã > máu thấp nhất; không tốn bình, chỉ cần đứng sát 1,5 s (vòng tiến độ).
- **Tác động lên ước tính sim**: thêm cờ `help` vào `HeroInput.f`, `World.applyHelp(giver, target)` (kiểm điều kiện + hồi + sự kiện `heroHeal` kèm `seat`), mảng `helpCd[]`, đếm `helped[]` → **+2,5 ngày** vào Phase 1 (đã tính trong "nút Giúp + thẻ hướng dẫn").
- **Thẻ hướng dẫn bằng hình** khi đội bắt đầu (lần đầu): thêm id `party` vào `src/app/tutorials.ts` + hình `TutorialArt` tương ứng ở `src/ui/tutorialArt.tsx` (`ART_IDS`): tay đưa bình sang bạn đang đỏ máu, tim bay; một câu ngắn + 📖 Đọc + ✅ Đã hiểu (theo khuôn 27 thẻ hiện có).

## 11. Giai đoạn 2 — đã làm (2026-11-15)
- **Ảnh mạng** `src/sim/netSnapshot.ts` (`World.netSnapshot()` delta / `netFull()` / `takeNetEvents()`): anh hùng (chỗ, hp/mana, ngã + `reviveMs`, hồi chiêu, vị trí, hướng, anim), quái, boss + pha + vùng cam, đạn, pet, trạng thái cơ chế, chìa/rương/vật nhặt, thời gian màn, vùng đã khám phá (hợp tầm nhìn của đội, do host tính). Client dựng `World` phản chiếu (`NetMirror`) từ cùng id màn + seed + `seats` trong tin bắt đầu, không `step`.
- **Kích thước** (3 bot, trận đông; `netSnapshot.test.ts` in `NET SIZES`): rừng avg 339 B · p95 515 B · max 888 B · đầy đủ 4,6 KB → **6,6 KB/s**; boss avg 230 B · max 1,1 KB · đầy đủ 1,5 KB → 4,5 KB/s; mỏ avg 418 B · max 1,7 KB · đầy đủ 7,4 KB → 8,2 KB/s. Mọi vùng: ảnh đầy đủ < 15 KB (giới hạn relay 16 KB/tin). Input lên ≈ 30 Hz × ~40 B ≈ 1,2 KB/s (10 Hz khi đứng yên). Ảnh đầy đủ định kỳ mỗi 8 s + khi nối lại/lệch số thứ tự (`need`).
- **Dây nối** `src/party/link.ts`: `HostLink` (bên cạnh `World` thật: `inputs()` → `assembleInputs`, cạnh lên `attack/interact/skill/help` giữ tới khi sim dùng, `revive` giữ theo mức, im > 400 ms = thả cần, gói `tick` cũ bị bỏ; `afterStep()` phát ảnh mỗi 3 tick; host mất relay = `paused`) và `ClientLink` (đệm khung, nội suy `INTERP_MS=100`, chính mình làm mượt ~60 ms thay vì trễ 100 ms, `state()` = `stalled` sau 700 ms không có ảnh → 📡, `need` khi thiếu số thứ tự).
- **Tin thêm vào giao thức**: `in`, `snap{n,full?,d,ev?}`, `need`, `helpUse{t?}`, `potion`, `end{why}`; `helpOk`/`helpNo` đi bằng sự kiện trong `snap`. Host điền `healPct` từ `potionPct` trong tóm tắt của người cho; client chỉ trừ bình sau `helpOk`.
- **Tiến trình riêng**: mỗi máy tự `reward.claim` (khóa nguồn chống trùng) khi sự kiện có `credit` chứa chỗ của mình; host không đụng save của ai. Kiểm bằng e2e (`partyKill`: mỗi máy +EXP/vàng của mình đúng một lần). Hết màn: host phát `end{win}`, mỗi máy mở thẻ kết quả của mình.
- **Test**: `netSnapshot.test.ts`, `src/party/link.test.ts` (host + 2 client trên relay giả: bám host, latch input, ngã/cứu/Giúp, rớt/nối lại, host rớt = tạm dừng/📡/đóng), `tests/e2e/lan_party.spec.ts` (3 trình duyệt 667×375 · 932×430 · 1280×720 qua `tools/lan-server.mjs`).
- **Còn hở**: chưa thử iOS (tab nền của host bị đóng băng = cả đội đứng), Wi-Fi giật; host chuyển quyền chưa có; không vào giữa ván (rớt thì vào lại được); nút Giúp nằm sát vùng nhìn bên phải anh hùng ở 667×375 (đè một phần nền, không đè nút khác).

## 12. P2a — chuyển quyền chủ phòng + nhật ký theo chỗ (2026-12-13)
- **Đã làm**: chủ phòng rớt giữa ván quá `hostGraceMs` (15 s, `npm run lan -- --host-grace <giây>`) → relay gửi `host{seat}` cho bạn còn nối có chỗ nhỏ nhất (không ai còn nối → đóng phòng như cũ; ở sảnh giữ luật cũ). Máy đó dựng World chuẩn từ World phản chiếu + ảnh gần nhất (`promoteMirror` trong `src/sim/netSnapshot.ts`; kỹ năng/đồ từ tóm tắt `hello`; `rng` gieo lại `seed:host:tick`), `PartyContext` đổi `ClientLink` → `HostLink` (bộ mã hóa dùng nền tick 0 của `NetMirror` nên ảnh đầy đủ vẫn gọn), cả đội chơi tiếp; client khác thấy host đổi → xin ảnh đầy đủ từ host mới. Host cũ nối lại bằng token (chỗ giữ tới hết 150 s kể từ lúc rớt) → đổi sang client tại chỗ. Không có ảnh nào để dựng → `end{quit}` → "đội nghỉ". Toast 👑 (host mới) / 🤝 (host cũ về). Giữa ván máy tự nối lại tới 150 s.
- **Nhật ký** (`worldLogger`, máy host): `lvl.world`/`lvl.sum` có `party{n, scale: ps-xxxxxxxx, seats[]}`; theo chỗ: ngã, được cứu, cứu bạn, Giúp cho/nhận/máu, rớt/về; sự kiện `party.revive|help|lost|back|role`. Một mình giữ dạng cũ.
- **Test**: `src/sim/netSnapshot.test.ts` (cùng ảnh + seed → cùng băm, chạy tiếp vẫn cùng; giữ trạng thái nhìn thấy; nền tick 0), `src/party/link.test.ts` (chuyển quyền 3 máy trên relay giả; không có ảnh → đội nghỉ), `src/net/net.test.ts`, `tools/lan-server.test.ts` (chuyển quyền, không ai nối, sảnh), `src/sim/worldLogger.test.ts`, e2e `tests/e2e/lan_host_transfer.spec.ts`.
- **Giới hạn còn lại**: đạn đang bay mất, quái "quên" hồi chiêu và cổng sinh quái đếm lại khi đổi host; host mới chưa ghi nhật ký phiên (logger chỉ mở lúc vào màn); chọn host theo chỗ chứ chưa theo pin/máy mạnh; chưa thử máy thật (iPhone đóng băng tab nền, Wi-Fi thật, thời gian dựng lại trên điện thoại yếu).
- **Sửa sau soát P4 (2026-12-13)**: `decline` (máy không dựng được nhường bạn kế tiếp), không dựng từ ảnh cũ, giao thức v2 (máy bản cũ bị từ chối, báo 🔄), cổng sinh quái dựng lại bộ đếm, nhật ký có `hostFromTick`/`hostToTick` và host mới mở nhật ký lúc lên host. Còn: đạn đang bay mất, quái quên hồi chiêu khi đổi host.

## 13. US-PARTY-18 — chủ phòng ẩn/đóng băng + Wi-Fi giật (2026-12-14, giả lập; còn thử máy thật)
- **Giao thức v3**: client→relay `pause{on}`; relay→client `pause{seat,on}`; `joined.members[].p` (đang nghỉ). Máy bản 2 bị từ chối (`ver` 🔄) — relay và app phát hành cùng nhau.
- **Chủ phòng ẩn trang** (`visibilitychange` hidden, `freeze`, `pagehide`; nghe ở `src/party/lifecycle.ts`, gắn trong `App.playParty`): gửi `pause on` → relay báo cả phòng; HUD các bạn hiện **⏸👑** (icon, không chữ), `ClientLink.state() = 'wait'`, client KHÔNG gửi input lúc chờ (quay lại không dồn cú đánh cũ). Sim host dừng (`HostLink.paused`), quay lại thì host bỏ input đọng + phát ảnh đầy đủ cho cả đội (ảnh đè). Đang nghỉ mà socket host bị cắt (iOS) → relay **không** chuyển quyền (khác §12); hạn duy nhất là `graceMs` (150 s) tính từ lúc nghỉ → `hostLeft` + đóng phòng → "😴 Đội nghỉ rồi". Hiện lại (`visibilitychange` visible, `resume`, `pageshow`) → `pause off` + `kick()` kiểm kết nối ngay; nối lại bằng token thì gửi lại trạng thái nghỉ nếu relay còn nhớ khác.
- **Wi-Fi giật**: `LanConnection` coi kết nối chết khi không nhận gì (kể cả `pong`) quá `deadMs` = 3,5 × ping (7 s) → bỏ socket, tự nối lại bằng token (không chờ trình duyệt báo close); mở kết nối treo quá 5 s → bỏ, thử lại; nhịp ping trễ xa (trang vừa đóng băng) không bị tính là chết. Sự kiện `online` / trang hiện lại → `kick()` (đang chờ lùi thì thử ngay; đang mở thì ping thử, 1,5 s không hồi âm → nối lại). Input: client không gom/gửi khi mất sóng; host đếm gói theo `tick` (gói cũ/trùng bỏ), nối lại → ảnh đầy đủ đè.
- **Test**: `src/party/link.test.ts` (7 ca US-PARTY-18: chờ chủ phòng + không chuyển quyền + quay lại đúng chỗ; nghỉ quá hạn → đội nghỉ; client vào lại lúc chủ phòng nghỉ thấy chờ; không nhân đôi input; socket chết im; mở kết nối treo; kick), `src/party/lifecycle.test.ts`, `tools/lan-server.test.ts` (3 ca pause), e2e `tests/e2e/lan_resilience.spec.ts` (relay thật + proxy TCP riêng mỗi máy giả trễ 300–1500 ms / treo 12 s + `context.setOffline`; đóng băng bằng CDP `Page.setWebLifecycleState`; 2 điện thoại 667×375 · 932×430).

### 13.1 Checklist thử tay trên máy thật (chưa làm — cần iPhone/iPad + Android + máy chạy `npm run lan`)
Chuẩn bị: `npm run build && npm run lan`; 1 iPhone (Safari, **đã "Thêm vào MH chính"** = PWA) làm chủ phòng, 1–2 máy khác (Android Chrome / iPad) cùng Wi-Fi. Ghi kết quả + video vào `Docs/qa/`.
- [ ] iPhone PWA chủ phòng vuốt về màn hình chính 10 s rồi mở lại: máy khác thấy ⏸👑 trong ≤ 2 s; mở lại → ⏸👑 tắt ≤ 3 s, chơi tiếp đúng chỗ (máu, quái, vị trí), không ai đổi chủ phòng.
- [ ] Như trên nhưng để nền 60 s (iOS thường cắt socket): máy khác vẫn ⏸👑, không thấy 👑 đổi chủ phòng; chủ phòng mở lại tự vào lại (không bấm ↩ Về đội).
- [ ] Để nền > 150 s: máy khác hiện "😴 Đội nghỉ rồi" đúng lúc hết hạn; chủ phòng mở lại thấy đội nghỉ, không treo.
- [ ] Khóa màn hình iPhone chủ phòng (nút nguồn) 20 s rồi mở: như mục 1. Có cuộc gọi đến / kéo Trung tâm điều khiển: ghi lại có báo ⏸👑 không (chỉ `blur`, có thể không ẩn trang).
- [ ] Safari tab thường (không PWA) chủ phòng chuyển tab khác 20 s rồi quay lại: như mục 1.
- [ ] Android Chrome làm chủ phòng chuyển app 30 s: ⏸👑 ở máy khác; quay lại chơi tiếp.
- [ ] Wi-Fi giật thật: máy client đi xa router / bật-tắt Wi-Fi 5 s, 10 s, 20 s giữa trận: 📡 hiện, có mạng lại tự vào lại ≤ 5 s, vị trí khớp chủ phòng, không đánh/dùng kỹ năng hai lần.
- [ ] Chủ phòng tắt Wi-Fi 10 s (không ẩn trang): cả đội dừng 📡; quá 15 s → chuyển quyền (§12); bật lại → chủ phòng cũ vào làm client.
- [ ] Điện thoại yếu nhất trong nhà làm chủ phòng: thời gian từ mở lại app tới hết ⏸👑; khung hình sau khi quay lại (ảnh đầy đủ có giật không).
- [ ] Màn 667×375 thật: biểu tượng ⏸👑 không che nút, không cuộn dọc.
- **Giới hạn còn lại**: chủ phòng chỉ `blur` (thông báo kéo xuống) không ẩn trang → không báo nghỉ, sim host vẫn chạy (như cũ); chủ phòng nghỉ thì không chuyển quyền dù bạn khác muốn chơi tiếp (theo story: chờ hoặc đội nghỉ) — nếu muốn chuyển quyền sau N giây nghỉ cần PO quyết.

