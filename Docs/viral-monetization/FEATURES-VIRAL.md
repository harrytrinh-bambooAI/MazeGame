# Mê Cung Ánh Sáng — Kế hoạch & đặc tả tính năng "viral" (bản 1, 2026-11-16)

> Chi tiết hoá `Docs/viral-monetization/REVIEW-PLAN-VIRAL.md` thành giải pháp và đặc tả xây được. Bối cảnh kỹ thuật: `Docs/AGENT-HANDOFF.md`, `Docs/platform/MULTIPLAYER.md`. Mọi con số là **giá trị khởi điểm** để chơi thử, nằm trong dữ liệu (`src/content/data/*.json`, zod) chứ không trong mã. Phần pháp lý là danh sách cần luật sư xác nhận, không phải tư vấn pháp luật.

## 1. Tóm tắt & quyết định

**Luận điểm sản phẩm.** Game đã có nền chơi tốt (sim tất định, 5 vùng, co-op LAN đang làm, hướng dẫn cho bé chưa biết đọc). Thiếu ba thứ để trẻ quay lại và kể cho bạn: (1) **bất ngờ** mỗi lượt chơi, (2) **thứ để khoe** (ảnh, skin, tem), (3) **lý do để phụ huynh trả tiền** mà không áy náy. Ba trụ: **Đạo diễn sự kiện** (AI quản trò tầng tất định) → **Thẻ Chuyện & mỹ phẩm** → **Mùa Gia Đình** do phụ huynh mua.

**Giả định đã tự chốt (chủ dự án: "tự quyết định"):**

| # | Quyết định | Lý do |
|---|---|---|
| 1 | Tầng LLM tường thuật **không có ở mùa 1**; ra mắt bằng thẻ sự kiện tất định + mẫu câu tĩnh | An toàn, offline, không cần tài khoản; bật LLM khi có tài khoản phụ huynh |
| 2 | Thị trường đầu tiên: **Việt Nam**, PWA tự host + sau đó đóng gói lên App Store/Google Play (Capacitor/TWA) khi bán | Thanh toán kho ứng dụng có Ask to Buy/Family Link sẵn; cổng nội địa để pha 2 |
| 3 | **Mùa 6 tuần**, 36 bậc, không tự gia hạn; "Cả năm" hỏi lại mỗi lần | Khớp nhịp chơi trẻ em, tránh vi phạm quy định gói định kỳ |
| 4 | Ngẫu nhiên **chỉ** từ Đom Đóm kiếm khi chơi; Mùa trả phí **không** tặng lượt quay | Giữ ranh giới tiền thật ↔ ngẫu nhiên tuyệt đối |
| 5 | Bậc skin 4 chỉ làm **mùa 2** trở đi; mùa 1 bán bậc 2–3 (palette + phụ kiện) | Không cần sprite mới ở mùa 1 |
| 6 | Tiến độ mùa/kho mỹ phẩm **lưu cục bộ theo hồ sơ** ở pha miễn phí; đồng bộ cloud khi có tài khoản phụ huynh | Không chặn ra mắt tính năng miễn phí |
| 7 | Kiến trúc 2D Phaser hay 3D (three.js hoặc engine khác, xem §7) **không đổi đặc tả** phần này; chỉ lớp view (hit-stop, VFX, pose) có bản riêng theo engine | Quyết định engine còn chờ |

**Sửa so với bản review:** gacha gộp vào hệ mỹ phẩm (một kho vật phẩm, hai cửa vào: mùa và viên nang); "clip 8 giây" lùi sau khi thử MediaRecorder trên iOS; "Khách Ghé Làng" lùi (cần NPC mới).

## 2. Kiến trúc giải pháp

```mermaid
flowchart LR
  subgraph data["Dữ liệu: JSON + zod"]
    EV["events.json<br/>thẻ sự kiện"]
    HQ["hiddenQuests.json"]
    COS["cosmetics.json<br/>skin · hiệu ứng · vệt · khung · emote"]
    SEA["season.json<br/>bậc · điểm"]
    CAP["capsule.json<br/>tỉ lệ · pity · kho"]
  end
  subgraph sim["src/sim - tất định"]
    HOOK["event hooks<br/>spawn đặc biệt · đổi sáng · vật ẩn · bia"]
  end
  subgraph app["src/app"]
    DIR["Director<br/>ngân sách bất ngờ"]
    PROG["Season / Capsule / Cosmetic<br/>lệnh domain"]
    TEL["Telemetry"]
  end
  subgraph ui["src/ui + lớp view"]
    CARD["Thẻ Chuyện · Sổ · Phòng thử đồ"]
    VFX["hit-stop · flash · shake · pose"]
  end
  NET["src/net + src/party<br/>host chọn eventId + seed rồi broadcast"]
  EV --> DIR
  DIR --> HOOK
  HQ --> DIR
  DIR --> NET
  COS --> PROG
  PROG --> CARD
  SEA --> PROG
  CAP --> PROG
  HOOK --> VFX
  PROG --> TEL
```

**Nguyên tắc:**
- **Sim không biết "sự kiện" là gì ngoài các hook nhỏ, tất định** (ví dụ `spawnSpecial(kind, seed)`, `setAmbient(mode, ms)`, `placeHidden(itemId, seed)`). Mọi hook nhận seed từ `world.rng` theo thứ tự cố định → golden n=1 không đổi vì solo mặc định không có sự kiện trong các kịch bản vàng (Director tắt khi `partyN`/cờ test).
- **Director** (app) quyết định *khi nào* và *thẻ nào*: đọc trạng thái đã có (`heroDown`, gợi ý mức, thời gian lạc, số lượt thắng), chọn trong `events.json`, áp "ngân sách bất ngờ", rồi gọi hook với `eventSeed = hash(levelSeed, runIndex, eventIndex)`.
- **Co-op:** chỉ host chạy Director; phát `{eventId, eventSeed, atTick}` qua kênh party (như seed mê cung); client áp cùng hook ở cùng tick. Rejoin: sự kiện đang chạy nằm trong `netSnapshot`.
- **Tiến trình/mỹ phẩm/mùa** là lệnh domain qua `GameService` (`season.claim`, `capsule.pull`, `cosmetic.equip`) với khoá chống trùng như `reward.claim`; lưu local (IndexedDB) nay, cloud sau không đổi giao diện.
- **Lớp view** đọc sự kiện sim để làm hit-stop/VFX; chỉ ở đây 2D/3D khác nhau.

## 3. Đặc tả tính năng

Mẫu mục: Mục tiêu · Người dùng · Luồng · Quy tắc & con số · Dữ liệu · Kỹ thuật · Co-op & tất định · An toàn · Đo lường · Nghiệm thu · Công sức · Phụ thuộc.

### 3a. Hệ thống thẻ sự kiện + Đạo diễn (AI Quản trò tầng tất định)

- **Mục tiêu:** mỗi lượt vào mê cung có 1–3 "chuyện" nhỏ không đoán trước, luôn có lợi hoặc trung tính; trẻ thấy "lần này khác lần trước".
- **Người dùng:** bé (solo, co-op); phụ huynh chỉ thấy nhật ký.
- **Luồng:** vào mê cung → sau ≥ 60 s Director kiểm điều kiện → khi sự kiện bắt đầu: biểu tượng ✦ lớn nhấp nháy ở hộp Mục tiêu + pet quay nhìn + đọc to 1 câu ("Đom đóm dẫn đường!") → sự kiện diễn ra ≤ 90 s → kết thúc bằng tiếng chuông + đom đóm bay lên (nếu có thưởng) → thẻ cuối chuyến có thêm ô ✦ ghi sự kiện đã gặp.
- **Quy tắc & con số:** ≤ 1 sự kiện lớn + ≤ 3 nhỏ mỗi lượt; cách nhau ≥ 180 s; cấm trong 60 s đầu, trong phòng boss, 20 s quanh đổi ngày/đêm, khi thẻ hướng dẫn đang mở; "ngân sách": lớn = 3 điểm, nhỏ = 1, tối đa 5/lượt; thích ứng: `heroDown ≥ 2` hoặc gợi ý mức 3 → chỉ nhóm `help`; thắng 3 lượt liền không ngã → mở nhóm `challenge`; mỗi thẻ có `cooldownRuns` (không lặp trong N lượt) và `weight`.
- **Dữ liệu** (`src/content/data/events.json`):
  ```json
  { "id": "forest_firefly_trail", "region": "forest", "group": "help", "size": "small",
    "weight": 3, "cooldownRuns": 2, "durationMs": 30000,
    "conditions": { "night": true, "minLevel": 1 },
    "hooks": [{ "type": "trail", "target": "hiddenChest", "color": "#ffe36b" }],
    "reward": { "fireflies": 2 }, "say": "say.firefly_trail", "icon": "firefly" }
  ```
  zod: `EventCardSchema` với enum `group: help|flavor|challenge|coop`, `hooks[].type` enum đóng (không chuỗi tự do).
- **Kỹ thuật:** `src/content/data/events.json` + schema; `src/app/director.ts` (thuần, test bằng đồng hồ giả); hooks trong `src/sim/events.ts` (mới, chỉ gọi hàm sim có sẵn: spawn, ambient, place); `src/game`/`render3d` hiển thị ✦; `src/ui` ô ✦ trên thẻ cuối chuyến; `worldLogger` ghi `event.start/end`.
- **Co-op & tất định:** host chọn, broadcast `{eventId, eventSeed, atTick}`; client áp cùng tick; thẻ `coop` cần ≥ 2 chỗ. Golden: Director tắt khi `opts.events === false` (mặc định cho test).
- **An toàn:** không văn bản sinh; `say` là khoá mẫu câu đã duyệt; không sự kiện gây mất mát.
- **Đo lường:** `event.offered/start/complete/skip`, nhóm, vùng, thời gian còn lại của lượt; KPI: tỉ lệ hoàn thành sự kiện ≥ 60%, lượt có sự kiện ≥ 80%.
- **Nghiệm thu:** unit Director (ngân sách, cấm, thích ứng, cooldown); sim test mỗi hook tất định (2 lần cùng seed = cùng hash); e2e 667×375 & 932×430: ✦ hiện không che HUD/nút, đọc to được gọi; co-op headless: 3 client cùng eventSeed.
- **Công sức:** M (6–8 ngày: 3 sim hooks, Director, 2 UI).
- **Phụ thuộc:** không (solo trước); co-op cần Giai đoạn 2 xong.

### 3b. Nhiệm vụ ẩn + manh mối hình

- **Mục tiêu:** bí mật để tìm, sưu tập trọn bộ theo mùa; dạy khám phá không cần đọc.
- **Luồng:** Director gieo 1 nhiệm vụ ẩn/ngày (ưu tiên lượt thứ 2 trong ngày) → pet chạy 2 bước về hướng vật rồi quay lại nhìn bé + ✦ nhỏ trên bản đồ nhỏ → tới gần: thẻ manh mối 3 ô hình *[vật] → [nơi] → [việc]* (ví dụ 🍃 → 🏮 → E) đọc to → làm đúng → rương ẩn mở → tem/trang nhật ký + đom đóm → Sổ Bí Mật (tab mới trong Bộ sưu tập, thẻ úp cho mục chưa tìm).
- **Quy tắc & con số:** ≤ 1/ngày/hồ sơ; 12 nhiệm vụ ẩn/mùa; gieo ở nhánh phụ cách lối chính ≥ 3 ô, không sau cửa khoá của chính nó (validator); thưởng chỉ mỹ phẩm/tem/đom đóm (5).
- **Dữ liệu** (`hiddenQuests.json`): `{ id, region, season, clue: ["leaf","lamp","interact"], place: { kind: "sideBranch", minDepth: 3 }, reward: { sticker: "hq_forest_01", fireflies: 5 }, say }`.
- **Kỹ thuật:** sim `placeHidden` (dùng validator đặt rương sẵn có), pet hành vi "chỉ hướng" (sim pet đã có "báo bí mật"), UI thẻ manh mối (tái dùng `tutorialArt`), tab Sổ Bí Mật.
- **Co-op & tất định:** host gieo; ai mở cũng được, thưởng cho cả đội (credit radius như hạ quái).
- **An toàn:** không chữ ngoài tên tem.
- **Đo lường:** `hidden.seeded/found/abandoned`; KPI tìm thấy ≥ 50%.
- **Nghiệm thu:** validator không bao giờ đặt sau khoá; e2e thẻ manh mối vừa màn, chạm pet không che nút.
- **Công sức:** M (5 ngày). **Phụ thuộc:** 3a.

### 3c. Sáu thẻ sự kiện đầu tiên

| Thẻ | Vùng · nhóm · cỡ | Hook sim | Kết thúc / thưởng | Co-op |
|---|---|---|---|---|
| **Đom Đóm Dẫn Đường** | Rừng · help · nhỏ | `trail(target=hiddenChest, 30 s)`: chuỗi điểm sáng theo flow field tới rương | Tới rương: +2 đom đóm | Trail tới bé lạc xa nhất |
| **Xe Mỏ Vàng** | Mỏ · flavor · lớn | `spawnSpecial(minecart_gold)` trên ray có sẵn; phòng pha lê là nhánh được mở khoá tạm | Hốt pha lê, +3 đom đóm | Cả đội ngồi được (xe chở mọi bé đứng sát) |
| **Sương Vàng** | Đầm Lầy · help · lớn | `setAmbient(goldMist, 60 s)`: nấm ngủ (`sleep` flag), đèn xua sương bật | Hết 60 s | Đồng bộ ambient |
| **Nhật Thực Ngắn** | Lâu Đài · challenge · lớn | `setAmbient(eclipse, 45 s)` + gương phát tia bạc; cửa nắng ẩn | Rương "Trăng Sao": tem + 5 đom đóm | Cần 2 bé xoay 2 gương |
| **Quái Tinh Anh Đội Mũ** | Mọi vùng · flavor · nhỏ | `spawnSpecial(elite, cosmeticFlag="hat_*")`, chỉ số = tinh anh thường | Tem đặc biệt vào Sổ Quái, rơi Viên Nang Hiếm (trừ hạn mức ngày) | Credit đội |
| **Giấc Mơ Tí Tách** | Pet · help · lớn | Cổng mơ → mê cung con 10×10 không quái (level sinh với `enemies: 0`, 2 phút) | Trang Nhật ký Tí Tách | Solo-only ở mùa 1 |

Mỗi thẻ: 1 unit test hook, 1 kịch bản tất định, 1 ảnh e2e. Công sức tổng: M (6 ngày).

### 3d. Tường thuật LLM tuỳ chọn (mùa 2+)

- **Mục tiêu:** câu mở/kết sự kiện "có hồn" hơn mẫu tĩnh, vẫn an toàn.
- **Luồng:** phụ huynh bật "Quản trò AI trực tuyến" trong góc phụ huynh (mặc định tắt, có giải thích 3 dòng) → khi vào làng, app nạp trước 5–10 câu cho các thẻ có thể gặp → LLM nhận `{region, eventId, timeOfDay, petId, class}` (không tên bé) → trả `{templateId, slots: {...}}` → máy kiểm: templateId ∈ ngân hàng, mỗi slot ∈ danh sách trắng, độ dài ≤ 80 ký tự, không tên riêng ngoài nhân vật → hiện + đọc to; thất bại/offline → mẫu tĩnh (bé không thấy khác).
- **Quy tắc & con số:** 1 gọi/lượt, cache theo (vùng, thẻ, mùa) 7 ngày; ≤ 600 token/gọi; timeout 2 s không chặn gameplay.
- **Dữ liệu:** `narration.json`: `templates[{id, text:"Đom đóm {adj} dẫn {hero} tới {place}!", slots:{adj:["tinh nghịch","lấp lánh"],...}}]`.
- **Kỹ thuật:** `src/app/narrator.ts` (thuần, test với LLM giả); gọi qua service cloud (chưa có) với khoá server-side; bộ lọc `src/domain/safety/text.ts`.
- **Co-op:** host nạp, broadcast câu đã kiểm.
- **An toàn:** không đầu vào từ bé; không PII; nhật ký câu đã hiện trong góc phụ huynh; tắt được bất cứ lúc nào.
- **Đo lường:** tỉ lệ dùng mẫu tĩnh vs LLM, tỉ lệ bị lọc.
- **Nghiệm thu:** 100% câu qua bộ lọc trong fuzz test; offline không lỗi.
- **Công sức:** M (5 ngày) + backend. **Phụ thuộc:** tài khoản phụ huynh (3j), cloud.

### 3e. Đợt 1A cảm giác đánh + màn thắng boss + camera

- **Mục tiêu:** đòn đánh "có lực"; thắng boss là khoảnh khắc đáng chụp.
- **Luồng:** trúng đòn → khựng 60 ms (view, không sim) + quái lóe trắng + lùi nửa ô + 4–8 mảnh (ốc vít/lá) + rung 0,12 + số nảy; hạ quái → nổ mảnh + số to 1,5×; combo 3 đòn liên tiếp trong 2 s → âm cao dần. Thắng boss: slow-motion 0,5 s → boss vỡ thành mảnh sáng → hero pose 2 s (sprite/pose theo nghề) + tên chiêu kết thúc dạng biểu tượng → nút 📸 "Lưu Thẻ Chuyện" nổi bật trên thẻ 3 đom đóm. Camera: zoom 1,3× mặc định điện thoại, 1,45× trong phòng boss, ease 0,4 s.
- **Quy tắc & con số:** hit-stop chỉ ở view (sim chạy đủ tick; view đệm hiển thị 60 ms); tôn trọng "giảm chuyển động" (tắt rung, giữ lóe); trần hạt 120/khung trên điện thoại; số nảy ≤ 12 cùng lúc.
- **Dữ liệu:** `juice.json`: `{ hitStopMs: 60, shake: {hit:0.12, kill:0.2, bossSlam:0.4}, particles: {hit:6, kill:14, boss:40}, zoom: {phone:1.3, boss:1.45} }`.
- **Kỹ thuật:** 2D: `src/game/view/juice.ts` + `FxView`; 3D: cùng API trong `src/render3d/fx`. Pose thắng: 1 khung/nghề/giới (2D) hoặc tư thế thủ tục (3D). Zoom: `src/game/viewport.ts` (ZOOM đã tách RES).
- **Co-op:** thuần view; mỗi máy tự làm.
- **An toàn:** không máu; rung tắt được.
- **Đo lường:** `fps.p95` trước/sau; KPI không giảm > 5 fps.
- **Nghiệm thu:** golden n=1 không đổi; e2e D9 dpr3 fps ≥ 30 trước/sau; ảnh thắng boss ở 2 cỡ máy; giảm chuyển động không rung.
- **Công sức:** S–M (4 ngày 2D; +2 ngày nếu 3D). **Phụ thuộc:** không.

### 3f. Thẻ Chuyện + thư viện Kỷ niệm + chia sẻ

- **Mục tiêu:** mỗi lượt đáng nhớ thành 1 ảnh bé muốn khoe; nền cho viral.
- **Luồng:** sau boss/sự kiện lớn/nhiệm vụ ẩn → nút 📸 → ảnh 1080×1350 dựng từ sprite: hero đang mặc skin + pet + biểu tượng sự kiện + vùng + ngày + 3 đom đóm; viền theo độ hiếm thẻ (thường/mùa/kim) → 📤 Web Share (file) hoặc tải → tự lưu vào **Kỷ niệm** (làng → tủ ảnh; lưới 3 cột, chạm phóng to, xoá bằng giữ 1 s + ✅).
- **Quy tắc & con số:** ≤ 1 Thẻ Chuyện tự động/ngày; chụp tay không giới hạn; kho 60 thẻ/hồ sơ (IndexedDB blob), đầy → gợi ý xoá; không có tên thật, không ảnh camera.
- **Dữ liệu:** `storyCards.json`: `{ id, trigger: "bossPurified|eventComplete|hiddenFound", layout, frame: "plain|season|gold" }`; record `memory` `{ id, charId, ts, blobKey, meta }`.
- **Kỹ thuật:** mở rộng `src/ui/memoryCard.ts` (đã có canvas 1200×675) thêm layout dọc + khung; `src/domain/memories.ts`; UI `src/ui/memories.tsx`; props làng "tủ ảnh".
- **Co-op:** Thẻ Đội (3 hero chung ảnh) khi cả đội có mặt; mỗi máy tự dựng từ snapshot (tên/skin của đội có trong seat summary).
- **An toàn:** chia sẻ ra ngoài chỉ qua Web Share hệ điều hành (phụ huynh kiểm soát ứng dụng nhận); không upload.
- **Đo lường:** `card.created/shared/saved`; KPI share ≥ 15% thẻ tạo.
- **Nghiệm thu:** ảnh render đúng ở Chromium headless; Web Share thử máy thật; thư viện không cuộn ngang, nút ≥ 44 px.
- **Công sức:** M (5 ngày). **Phụ thuộc:** 3e (pose), 3g (skin hiển thị đúng).

### 3g. Hệ mỹ phẩm: skin 4 bậc, biến thể hiệu ứng, vệt/aura, phòng thử đồ

- **Mục tiêu:** "robot của con" khác của anh; lý do mua mùa.
- **Luồng:** Balo → tab 👕 Ngoại hình (mới): 5 ô (Giáp · Hiệu ứng chiêu · Vệt · Khung hồ sơ · Pet) → chạm ô → lưới thẻ ngoại hình (sở hữu sáng, chưa có mờ + nguồn: 🗓 mùa / 🥚 nang / 🎖 thành tích) → chạm → **phòng thử đồ**: hero to 3×, xoay 2 hướng, nút ▶ "Thử chiêu" phát hiệu ứng → ✅ Mặc. Mặc ngay thấy trong làng và mê cung.
- **Quy tắc & con số:** không chỉ số; bậc 1 gốc, bậc 2 palette (2 màu chọn), bậc 3 Giáp Vùng (lớp phụ kiện), bậc 4 Biến Hình (sprite/mô hình mới, mùa 2+); hiệu ứng chiêu 4 chất liệu (lửa/băng/sáng/pha lê) = tint + particle preset; vệt 6 loại; khung 8; pet skin = palette + 1 phụ kiện.
- **Dữ liệu** (`cosmetics.json`): `{ id, kind: "armor|skillFx|trail|frame|petSkin", tier, class?: "guardian|ranger|mage|any", render: { palette?: [..], overlay?: "atlasFrame", fxPreset?: "ice" }, source: "season:s1:t12|capsule:s1|achievement:boss_all", rarity }`; record `cosmetics` theo hồ sơ `{ owned: string[], equipped: Record<kind,id> }`.
- **Kỹ thuật:** `src/domain/cosmetics.ts` + lệnh `cosmetic.equip`; view 2D: palette swap shader cho hero (pet đã có palette), overlay layer; 3D: material/attachment swap; `src/ui/wardrobe.tsx`; seat summary (`src/party/summary.ts`) thêm `cosmetics` để đội thấy skin nhau.
- **Co-op:** chỉ hiển thị; không ảnh hưởng sim.
- **An toàn:** trong Balo không có nút mua; thẻ chưa sở hữu ghi nguồn, nếu nguồn là mùa trả phí → "Hỏi bố mẹ" mở góc phụ huynh.
- **Đo lường:** `cosmetic.equip`, tỉ lệ hồ sơ mặc skin ≠ gốc (KPI ≥ 60% sau mùa 1).
- **Nghiệm thu:** golden không đổi; phòng thử đồ vừa 667×375; palette đúng trên 3 nghề × 2 giới.
- **Công sức:** L (10–12 ngày; bậc 3 cần 5 bộ phụ kiện × 3 nghề). **Phụ thuộc:** không (song song 3e).

### 3h. Mùa Gia Đình (season pass)

- **Mục tiêu:** doanh thu đều, phụ huynh thấy giá trị, bé không bị thúc.
- **Người dùng:** bé (chơi, nhận), phụ huynh (mua, xem).
- **Luồng bé:** làng → bảng Mùa (biểu tượng mùa, thanh tiến độ, hàng bậc cuộn ngang 36 ô, 2 hàng: 🆓 và ⭐) → bậc đạt sáng → chạm nhận (hiệu ứng mở hộp 1 s) → ô ⭐ chưa mở khoá hiện ổ khoá nhỏ + "Hỏi bố mẹ" (không giá). **Luồng phụ huynh:** góc phụ huynh → Mùa Gia Đình: nội dung 2 tuyến, giá VND, "mua cho mọi hồ sơ trên máy này", xác nhận → kho ứng dụng (Ask to Buy) → biên lai.
- **Quy tắc & con số:** mùa 42 ngày; 36 bậc, 100 Đom Đóm/bậc (3 600/mùa); nguồn điểm: quest chính 40, phụ 20, boss 60, hợp đồng 15–40 theo độ khó, 3 việc nhỏ/ngày 10 mỗi việc (không phạt), giúp đồng đội 5, nhiệm vụ ẩn 50, sự kiện 10–30; điểm/giờ giảm 50% sau 60 phút/ngày; **không bán bậc**; hết mùa: bậc chưa nhận vẫn nhận được (không hạn), mùa cũ vào Thư viện mua cùng giá; mua giữa mùa nhận ngay mọi ⭐ đã đạt; tuyến 🆓: 1 skin bậc 2, 1 pet skin, 4 emote, 2 khung, 6 tem, 1 trang trí làng, 3×50 Đom Đóm "nang"; tuyến ⭐: Giáp Vùng ở bậc 1, Biến Hình (mùa 2+) ở bậc 36, 2 hiệu ứng chiêu, 2 pet skin, 3 trang trí, 1 vệt, 6 Thẻ Chuyện khung kim, 1 nhạc làng. Giá khởi điểm: 99 000 đ/mùa; 599 000 đ/năm (hỏi lại mỗi lần, không tự gia hạn).
- **Dữ liệu** (`season.json`): `{ id:"s1", name, start, end, tiers:[{ n, free:{cosmetic|fireflies}, premium:{...} }], points:{...} }`; record `seasonProgress` `{ seasonId, points, claimedFree:number[], claimedPremium:number[], premiumOwned, ownerScope:"device|family" }`.
- **Kỹ thuật:** `src/domain/season.ts` (thuần: cộng điểm, mốc, claim idempotent `season:<charId>:<s>:<tier>`), lệnh `season.addPoints` gọi từ `reward.claim`/Director; UI `src/ui/season.tsx`; quyền sở hữu premium: pha 1 cờ trên máy (`settings.entitlements`), pha 2 từ receipt xác thực server.
- **Co-op:** điểm theo từng bé; "giúp" cộng cho người giúp.
- **An toàn & pháp lý:** không đếm ngược trên màn bé (chỉ góc phụ huynh); giá hiển thị tiền thật; không tự gia hạn; "không mất gì" ghi rõ; mua qua kho ứng dụng (phí 15–30%) để có Ask to Buy/Family Link; VN NĐ 147 (giờ chơi < 18, phân loại), NĐ 13 (dữ liệu trẻ em); COPPA nếu phát hành Mỹ.
- **Đo lường:** D1/D7/D30, conversion gia đình (mục tiêu 3–6%), tỉ lệ đạt bậc 20 🆓 (≥ 50%), hoàn tiền (< 2%), phiên sau 21:00.
- **Nghiệm thu:** unit điểm/mốc/idempotent/hết mùa; e2e bảng mùa không cuộn dọc, ô ⭐ khoá không có giá; cổng phụ huynh chặn 100% đường vào mua.
- **Công sức:** M (8 ngày) + thanh toán (3j). **Phụ thuộc:** 3g (vật phẩm), 3j để bán.

### 3i. Máy Viên Nang Đom Đóm (gacha chỉ bằng điểm kiếm được)

- **Mục tiêu:** cảm giác mở quà bất ngờ, an toàn tuyệt đối.
- **Luồng:** làng → máy nang (hoạt cảnh) → hiển thị số Đom Đóm có / 30 cho 1 lượt + đèn trụ pity (10 và 40 lượt) + bảng tỉ lệ bằng hình & màu (đọc to khi chạm ❓) → bấm 🥚 → nang rơi, **đổi màu đúng độ hiếm trước khi mở** (không tua chậm, không rung "suýt") → mở 3 s (⏭ bỏ qua) → vật phẩm vào kho + ✨ → nếu đủ bộ 5 → mốc cố định (1 skin bậc 3).
- **Quy tắc & con số:** 30 Đom Đóm/lượt; ≤ 3 lượt/ngày, ≤ 12/tuần (hết hạn mức → máy "ngủ" với 😴, không đếm ngược); tỉ lệ 60/30/9/1; pity: Siêu hiếm trong 10, Huyền thoại trong 40 (bộ đếm hiển thị); kho mùa ≈ 40 món **không trùng** cho tới khi đủ; sau khi đủ, lượt quay đổi thẳng thành Mảnh (1 lượt = 30 Mảnh), Mảnh mua món ở bảng giá cố định (thường 60, hiếm 150, siêu hiếm 400, huyền thoại 900); **không** mua Đom Đóm/Mảnh/lượt bằng tiền; mùa trả phí **không** tặng lượt.
- **Dữ liệu** (`capsule.json`): `{ seasonId, costFireflies:30, dailyMax:3, weeklyMax:12, odds:{common:.60,rare:.30,epic:.09,legendary:.01}, pity:{epic:10,legendary:40}, pool:[{cosmeticId, rarity, set?}], setBonus:[{set, pieces:5, reward}] }`; record `capsuleState` `{ pulls:number, sinceEpic, sinceLegendary, pulledToday:[dates], owned }`.
- **Kỹ thuật:** `src/domain/capsule.ts` thuần: `pull(state, rng(seed))` tất định với seed = hash(charId, pullIndex, seasonId) để test và chống gian lận sau này; lệnh `capsule.pull` idempotent theo `pullIndex`; UI `src/ui/capsule.tsx` (hoạt cảnh CSS, giảm chuyển động = tĩnh).
- **Co-op:** không liên quan (mỗi bé riêng).
- **An toàn & pháp lý:** không tiền thật ở bất kỳ nhánh nào → tránh định nghĩa loot box trả tiền (Bỉ/Hà Lan, Apple/Google, NĐ 147); tỉ lệ công khai; hạn mức ngày; không "suýt trúng".
- **Đo lường:** `capsule.pull`, rarity, pity hit, set complete; cờ đỏ: ≥ 3 lượt mỗi ngày liên tục 14 ngày ở hồ sơ < 8 tuổi → nhắc phụ huynh.
- **Nghiệm thu:** test thống kê 100k lượt: tỉ lệ ±1%, pity đúng 100%, không trùng tới khi đủ; e2e hoạt cảnh có ⏭, không đếm ngược.
- **Công sức:** M (6 ngày). **Phụ thuộc:** 3g.

### 3j. Tài khoản phụ huynh + cổng mua + hạn mức + biên lai (tối thiểu)

- **Mục tiêu:** mọi khoản thu đi qua phụ huynh; mở đường cloud/co-op Internet.
- **Luồng:** góc phụ huynh (cổng phép tính đã có) → "Tạo tài khoản phụ huynh" (email + mật khẩu/magic link; đồng ý điều khoản + xử lý dữ liệu trẻ em theo NĐ 13/COPPA) → liên kết tối đa 5 hồ sơ bé → mua: chọn gói → kho ứng dụng (StoreKit/Play Billing qua Capacitor) **hoặc** pha 2 MoMo/VNPay (web) với cổng phụ huynh + PIN → server xác thực receipt → cấp quyền cho nhóm gia đình → biên lai email → hạn mức tháng mặc định 200 000 đ (chỉnh được), vượt → chặn.
- **Quy tắc & con số:** PIN 4 số riêng cho mua (khác cổng phép tính); đăng xuất bé không mất tiến độ (local vẫn là nguồn, cloud là bản sao); không thu thập gì của bé ngoài tên nhân vật đã chọn.
- **Dữ liệu:** `parentAccount { id, email(hash), children:[profileId], limits:{monthlyVnd}, entitlements:[{sku, scope:"family", receiptId, ts}] }`; local `settings.entitlements` cache.
- **Kỹ thuật:** backend nhỏ (chọn: Supabase/Firebase hoặc Node + Postgres trên host trả phí; **không** Vercel Hobby) với: auth, receipt verify, entitlement, sync tiến độ (dùng `GameService` interface đã có → `CloudGameService`), email biên lai; app: `src/services/cloud/*`, UI `src/ui/parentAccount.tsx`.
- **Co-op:** tài khoản phụ huynh là tiền đề co-op Internet (mã phòng dài hơn, danh sách bạn do phụ huynh duyệt).
- **An toàn & pháp lý:** xác minh phụ huynh (COPPA "verifiable parental consent" nếu phát hành Mỹ; NĐ 13 đồng ý xử lý dữ liệu trẻ em); chính sách hoàn tiền theo kho ứng dụng; không SDK quảng cáo/analytics bên thứ ba trong bản trẻ em (Apple Kids Category).
- **Đo lường:** tạo tài khoản, liên kết, mua, hoàn tiền, thử PIN thất bại.
- **Nghiệm thu:** không có đường mua nào mở từ màn bé; receipt giả bị từ chối; hạn mức chặn đúng; e2e cổng PIN.
- **Công sức:** L (3–4 tuần gồm backend + pháp lý). **Phụ thuộc:** quyết định nền tảng; rà soát pháp lý.

### 3k. Co-op thêm: Thẻ Đội, sự kiện vai theo nghề, emote/nhãn dán

- **Mục tiêu:** chơi chung có "chuyện của đội" và cách giao tiếp an toàn.
- **Luồng:** sự kiện `coop` (ví dụ Ba Đèn Cùng Thắp: 3 đèn trụ, mỗi bé 1, trong 10 s) → thành công: Thẻ Đội tự dựng (3 hero + pet) + vệt sáng đội 24 h. Emote: nút 😊 cạnh nút Giúp → bánh xe 8 emote (vẫy, vỗ tay, khiên, tim, ?, !, 😴, 🎉) hiện trên đầu hero 2 s + âm ngắn; nhãn dán Sổ Quái gửi cho bạn qua cùng bánh xe (tab 2).
- **Quy tắc & con số:** emote cooldown 2 s; không chữ; nhãn dán chỉ từ bộ đã mở.
- **Dữ liệu:** `emotes.json` `{ id, icon(atlas), sound }`; sự kiện coop trong `events.json` với `roles:{guardian:"hold", ranger:"shoot", mage:"light"}`.
- **Kỹ thuật:** protocol `emote {seat, id}` (src/net/protocol.ts, zod), hiển thị trong party view; Thẻ Đội = layout 3 hero của 3f.
- **Co-op & tất định:** emote là tin nhắn ngoài sim (không ảnh hưởng world); sự kiện coop là hook tất định như 3a.
- **An toàn:** bộ emote đóng; không nhập liệu.
- **Đo lường:** emote/phiên, sự kiện coop hoàn thành, Thẻ Đội chia sẻ.
- **Nghiệm thu:** 3 trình duyệt thấy cùng emote ≤ 300 ms; bánh xe vừa 667×375 không che joystick.
- **Công sức:** M (5 ngày). **Phụ thuộc:** LAN giai đoạn 2.

### 3l. Telemetry & bảng sức khoẻ

- **Mục tiêu:** đo đúng thứ lành mạnh, phát hiện cờ đỏ sớm.
- **Luồng:** sự kiện ghi cục bộ (đã có session log/telemetry chơi thử) → khi có tài khoản phụ huynh: gửi ẩn danh theo hồ sơ (id ngẫu nhiên), tổng hợp ngày → bảng nội bộ (Dashboard artifact/Sheets) + góc phụ huynh (của riêng nhà họ).
- **Chỉ số lành mạnh:** D1 ≥ 40%, D7 ≥ 20%, D30 ≥ 10%; phiên trung vị 15–25 phút; ≤ 2 phiên/ngày; đạt bậc 20 🆓 ≥ 50%; share Thẻ Chuyện ≥ 15%; phòng co-op/tuần; bật đọc to.
- **Cờ đỏ (tự cảnh báo):** phiên sau 21:00 tăng; > 60 phút/ngày tăng; mua lặp < 24 h; hoàn tiền > 2%; nhiều lần cổng phụ huynh thất bại; bỏ chơi ngay sau hết mùa; chi tiêu tập trung.
- **Dữ liệu:** schema sự kiện zod `{ type, ts, profileHash, props }`; không PII, không vị trí, không thiết bị định danh.
- **Kỹ thuật:** `src/app/telemetry.ts` (hàng đợi, batch, offline), endpoint ingest, job tổng hợp; mở rộng `worldLogger` với `party.n`, `event.*`, `help/revive` theo chỗ.
- **An toàn & pháp lý:** opt-in qua tài khoản phụ huynh; xoá theo yêu cầu; lưu VN hoặc nơi hợp NĐ 13.
- **Nghiệm thu:** không sự kiện nào chứa chuỗi tự do; bảng hiện đủ KPI/cờ đỏ với dữ liệu giả.
- **Công sức:** S–M (4 ngày + backend). **Phụ thuộc:** 3j cho phần gửi.

## 4. Lộ trình cập nhật (sprint 2 tuần)

| Sprint | Nội dung | Phụ thuộc / ghi chú | Bán? |
|---|---|---|---|
| **S1 (tuần 1–2)** | 3e Đợt 1A + màn thắng boss + zoom; hoàn tất LAN giai đoạn 2 (đang dở); chốt quyết định 2D/3D sau bản thử three.js | 3e không phụ thuộc; LAN là đường găng cho mọi thứ co-op | Miễn phí |
| **S2 (3–4)** | 3a Director + hooks + 3 thẻ đầu (Đom Đóm Dẫn Đường, Sương Vàng, Quái Đội Mũ); tiếp `partyScale` (đang dừng giữa chừng) | Director tắt trong golden | Miễn phí |
| **S3 (5–6)** | 3g mỹ phẩm bậc 2–3 + phòng thử đồ + biến thể hiệu ứng; 3b nhiệm vụ ẩn + 3 thẻ còn lại; 3f Thẻ Chuyện + Kỷ niệm | 3f cần 3e, 3g | Miễn phí |
| **S4 (7–8)** | 3h Mùa 1 tuyến 🆓 chạy thử (local), 3i máy nang; 3k emote/Thẻ Đội | cần 3g; LAN xong | Miễn phí (chưa bán ⭐) |
| **S5 (9–10)** | 3j tài khoản phụ huynh + backend + sync; 3l telemetry; đóng gói Capacitor/TWA; rà soát pháp lý | chọn nền tảng; host trả phí | — |
| **S6 (11–12)** | Go/no-go → mở bán Mùa 1 tuyến ⭐; 3d LLM chuẩn bị (mùa 2) | checklist dưới | **Có** |

**Đường găng:** LAN giai đoạn 2 → Director/co-op events → mỹ phẩm → mùa 🆓 → tài khoản phụ huynh + pháp lý → bán.

**Go/no-go trước khi bán (tất cả phải ✅):** luật sư xác nhận NĐ 147/2024 (giấy phép G1/G2? phân loại tuổi, giờ chơi), NĐ 13/2023 (đồng ý phụ huynh, lưu trữ), COPPA nếu bán ở Mỹ; kho ứng dụng: Kids Category + cổng phụ huynh + không SDK bên thứ ba; chính sách hoàn tiền & liên hệ hỗ trợ; không còn Vercel Hobby (gói thương mại hoặc host khác); hạn mức & biên lai chạy đúng trên thiết bị thật; kiểm tra "không nút mua trên màn bé" bằng e2e; thông báo rõ "không mất gì khi hết mùa".

## 5. Rủi ro & giảm thiểu

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Phụ huynh coi mùa là "lôi kéo trẻ" | Mất lòng tin, đánh giá xấu | Tuyến 🆓 thật sự tốt; không đếm ngược; góc phụ huynh minh bạch; không tự gia hạn |
| NĐ 147 yêu cầu giấy phép/xác thực tài khoản cho game trực tuyến | Chậm ra mắt VN | Hỏi luật sư ở S1; thiết kế để bản offline/LAN không phải "trực tuyến" nếu được; chuẩn bị hồ sơ sớm |
| Director làm golden/độ ổn định sim lung lay | Hồi quy | Director tắt mặc định trong test; hook chỉ gọi hàm sim có sẵn; kịch bản vàng riêng cho từng hook |
| Co-op giai đoạn 2 kéo dài | Đẩy lùi mọi tính năng coop | Giữ mọi tính năng chạy solo trước; coop là phần mở rộng |
| Quyết định 3D đổi lớp view | 3e/3g phải làm 2 lần | Đặc tả view là API chung; chọn 2D/3D ở S1 trước khi làm 3g |
| Web Share/ảnh trên iOS PWA không ổn | Thẻ Chuyện mất nửa giá trị | Luôn có "Lưu ảnh" + Kỷ niệm trong game; thử máy thật ở S3 |
| Chi phí backend/LLM | Lỗ ở quy mô nhỏ | LLM mùa 2, cache; backend tối thiểu; đo trước khi mở rộng |
| Trẻ dùng nang quá đà | Cờ đỏ sức khoẻ | Hạn mức ngày/tuần, máy "ngủ" không đếm ngược, nhắc phụ huynh |

## 6. Câu hỏi còn mở (chỉ những gì chặn việc)

1. Phát hành VN qua kho ứng dụng (Capacitor/TWA) có được chấp nhận ngay, hay cần giấy phép G1 trước? (chặn S5–S6)
2. Chọn backend: Supabase/Firebase (nhanh, dữ liệu ngoài VN) hay tự host trong nước (hợp NĐ 13 dễ hơn)? (chặn S5)
3. Có ngân sách hoạ sĩ cho 5 bộ Giáp Vùng × 3 nghề ở mùa 1 không? Nếu không, mùa 1 chỉ bán palette + phụ kiện chung (giảm sức hút tuyến ⭐).

Mọi điểm khác đã chốt bằng giả định ở §1 và có thể đổi bằng dữ liệu, không cần sửa mã.

## 7. Phụ lục kỹ thuật: lựa chọn engine và lộ trình chuyển đổi

> Bối cảnh (2026-11-16): bản thử 3D bằng three.js (`Docs/design-art/RENDER3D.md`, `?r3d=cel|voxel|painted`) chạy được trên màn rừng thật nhưng **trông khác xa ảnh concept** (`Design/StyleExplore/`). Nguyên nhân chính là **thiếu tài sản nghệ thuật** (mô hình, texture, rig, hoạt ảnh, ánh sáng), không phải do engine: ảnh concept do AI vẽ cả cảnh, còn bản thử dựng nhân vật/quái/cây bằng khối cơ bản bằng code và HUD là bản debug. Đổi engine chỉ mang lại **công cụ** cho họa sĩ (trình soạn cảnh, ánh sáng, hậu kỳ, hiệu ứng hạt, shader, hoạt ảnh). Nhận định dưới đây dựa trên kiến thức chung, chưa chạy thử từng engine trong dự án này; kiểm tra lại phiên bản và điều khoản hiện hành trước khi chọn.

### 7.1 So sánh

| Engine | Ngôn ngữ | Mạnh | Yếu với dự án này | Mô phỏng `src/sim` |
|---|---|---|---|---|
| **Unity (URP)** | C# | Chuẩn game mobile; ra app iOS/Android thật; Shader Graph, VFX Graph, Timeline; Asset Store nhiều gói phong cách; có công cụ thanh toán trong app | Viết lại sim và mạng sang C#; bản web nặng, kém ổn định trên Safari iPhone | **Viết lại**; dùng `src/sim/golden` làm chuẩn đối chiếu |
| **Godot 4** | GDScript / C# | Miễn phí, mã nguồn mở, nhẹ; 2D + 3D; xuất web và mobile | Cũng phải viết lại; ít asset sẵn; 3D mobile kém trưởng thành hơn Unity | **Viết lại** |
| **Cocos Creator 3.x** | **TypeScript** | Giữ sim TS; mạnh ở game web/mobile nhẹ; có editor cảnh, hoạt ảnh | Cộng đồng/asset phương Tây ít; 3D mềm kiểu 09 cần công sức | **Giữ nguyên** |
| **PlayCanvas** | **TypeScript / JS** | Trình soạn trên web; 3D web tối ưu điện thoại; build nhỏ | Dịch vụ có phí khi làm nhóm; hậu kỳ/hiệu ứng ít hơn Unity | **Giữ nguyên** |
| **Babylon.js** | **TypeScript** | Thư viện web mạnh; Node Material Editor; hậu kỳ tốt; giữ PWA + LAN | Không có trình soạn cảnh đầy đủ; họa sĩ làm trong Blender rồi nạp glTF | **Giữ nguyên** |
| **three.js** (hiện tại) | TypeScript | Nhẹ, linh hoạt, đã có bản thử | Không có editor/công cụ; mọi thứ tự dựng | **Giữ nguyên** |
| **Unreal** | C++ / Blueprint | Đồ họa đỉnh | Quá nặng cho game trẻ em trên điện thoại tầm trung | Viết lại |

### 7.2 Khuyến nghị

- **Phát hành lên App Store / Google Play** (Mùa Gia Đình, mua qua phụ huynh, nhìn đẹp như concept) → **Unity URP**. Chi phí: viết lại sim + mạng, vài tuần.
- **Giữ web/PWA và code TS** → **Babylon.js** hoặc **PlayCanvas**; gần bản thử hiện tại nhất, chỉ thay phần dựng hình.
- **Trong cả hai trường hợp, làm trước một "lát cắt dọc"** (1–2 tuần): 1 anh hùng + 1 boss có mô hình thật dựng trong Blender (xuất glTF/FBX), ánh sáng + hiệu ứng, chạy trên điện thoại tầm trung. Đo độ đẹp thực tế và độ mượt trước khi cam kết viết lại cả game.

### 7.3 Chuyển đổi: cái gì giữ, cái gì viết lại

| Thành phần | Giữ / viết lại | Ghi chú |
|---|---|---|
| Dữ liệu `src/content/data/*.json`, luật chơi, kịch bản | **Giữ** (nguồn sự thật) | Unity/Godot nạp JSON trực tiếp; schema zod chuyển thành bộ kiểm tra riêng |
| Mô phỏng `src/sim` (TS, tất định) | Giữ nếu engine dùng TS; **viết lại** nếu Unity/Godot | Chuyển số thực cần cùng thứ tự; đối chiếu bằng `src/sim/golden/baseline.json` (33 kịch bản) |
| Chơi chung LAN (`src/net`, `src/party`, `tools/lan-server.mjs`) | Giữ nếu web; viết lại client nếu Unity | Giao thức WebSocket + JSON có thể dùng lại; chủ phòng chạy sim |
| UI DOM (Preact) | Viết lại theo engine | Dùng 4 phong cách giao diện A–D làm tham chiếu; Unity: UI Toolkit/uGUI |
| Đồ họa Phaser/three.js | **Thay** bằng cảnh engine | Mô hình, hoạt ảnh, hiệu ứng làm bởi họa sĩ |
| PWA (cài app, offline, SW) | Mất nếu ra app native | Thay bằng bản build native + cập nhật qua kho ứng dụng |
| Mùa, mỹ phẩm, sự kiện, phụ huynh (các đặc tả §3) | Đặc tả **giữ nguyên**; mã viết lại theo engine | Phần domain/lệnh nên tách để dùng chung nếu có thể |

### 7.4 Điều kiện quyết định

1. Bản chính thức phát hành trên kho ứng dụng hay chạy web?
2. Có ngân sách họa sĩ 3D (mô hình + rig + hoạt ảnh) không? Nếu không, mức đẹp bị giới hạn bởi tài sản procedural/voxel bất kể engine.
3. Có chấp nhận tạm dừng tính năng mới trong lúc viết lại sim không? (đề xuất: giữ bản web hiện tại làm "bản sống", chuyển engine song song)
