# Mê Cung Ánh Sáng — Kế hoạch phát triển (bản chờ duyệt)

Ngày lập: 2026-10-15 · Trạng thái: **ĐÃ DUYỆT 2026-10-15** — user chốt mọi đề xuất mục 6; lưu DB local trước, sau chuẩn bị deploy server lưu trữ cloud
Nguồn: `Input/me_cung_anh_sang_game_context_v1_1.md` (gọi tắt **Input**), `Design/_kit/DECISIONS.md`, 45 bảng thiết kế trong `Design/`, prototype `src/` (Phaser 3 + TS + Vite).

---

## 0. Hiện trạng & nguyên tắc

**Đã có:** bộ thiết kế đầy đủ (6 nhân vật, 3 pet, 5 map + làng, quái 5 vùng, 5 boss, đồ, UI, hoạt ảnh, VFX, âm thanh). Prototype "Maze Hero" (~800 dòng: slime, xu, 1 level dạng chữ) — chỉ dùng làm tham khảo, sẽ tái cấu trúc.
**Chưa có:** git, test, kiến trúc dữ liệu, lưu trữ, pipeline ảnh.

**8 nguyên tắc xuyên suốt**
1. **Logic tách khỏi engine.** Toàn bộ luật game (chỉ số, loot, balo, shop, craft, nhiệm vụ, sinh maze) là TypeScript thuần, không import Phaser → test nhanh, chạy được cả ở trình duyệt lẫn server sau này.
2. **Nội dung là dữ liệu.** Quái, đồ, kỹ năng, công thức, nhiệm vụ, bảng tỉ lệ… nằm trong file dữ liệu có schema + số phiên bản. Thêm nội dung = thêm dữ liệu, không sửa code lõi (Input 20.3).
3. **Mở rộng bằng "đăng ký" (registry).** Hành vi mới (kỹ năng, AI quái, cơ cấu maze, loại mục tiêu nhiệm vụ) là một module tự đăng ký vào registry; lõi không biết danh sách cụ thể.
4. **Mọi thay đổi tài sản đi qua Lệnh → Giao dịch.** Mua/bán/craft/nhận thưởng là *command* có `requestId`, xử lý nguyên tử, ghi sổ (ledger), gửi lại trả kết quả cũ (Input 17.3).
5. **Ngẫu nhiên có seed.** Mọi RNG nhận seed → tái hiện được lỗi, test thống kê được.
6. **Placeholder trước, ảnh thật sau.** Gameplay không chờ art; ảnh thay vào qua manifest, không sửa code.
7. **Mỗi Epic có cổng chất lượng** (test tự động + ngân sách hiệu năng + checklist chơi thử) trước khi sang Epic sau.
8. **Không làm người chơi bực:** không mất đồ, không mắc kẹt, không chết oan, không giật lag — đây là tiêu chí nghiệm thu, không phải "nice to have".

---

## 1. Kiến trúc hệ thống

### 1.1. Các lớp

```
┌──────────────────────────────────────────────────────────────────┐
│ PRESENTATION                                                     │
│  game/  (Phaser: scene, sprite, vật lý, VFX, camera, âm thanh)    │
│  ui/    (DOM overlay: balo, shop, xưởng, nhiệm vụ, cài đặt)       │
└───────────────▲───────────────────────────────▲──────────────────┘
                │ đọc state / phát Intent        │
┌───────────────┴───────────────────────────────┴──────────────────┐
│ APPLICATION  app/  — Store (state đọc được), EventBus, Command   │
│   dispatcher; gọi GameService (cổng backend)                     │
└───────────────▲──────────────────────────────────────────────────┘
                │ interface GameService (async)
┌───────────────┴───────────────┐         ┌────────────────────────┐
│ LocalGameService (bản đầu)    │   hoặc  │ RemoteGameService (sau)│
│  domain + storage IndexedDB   │         │  HTTP → server/        │
└───────────────▲───────────────┘         └───────────▲────────────┘
                │                                     │ cùng code domain
┌───────────────┴─────────────────────────────────────┴────────────┐
│ DOMAIN  domain/  — TS thuần, deterministic, không Phaser/DOM      │
│  stats · leveling · items · loot · inventory · autosell · shop    │
│  craft · quest · maze(gen+validator) · daynight · ledger          │
└───────────────▲──────────────────────────────────────────────────┘
┌───────────────┴──────────────────────────────────────────────────┐
│ CONTENT  content/  — dữ liệu + schema (zod), có contentVersion    │
└──────────────────────────────────────────────────────────────────┘
```

Quy tắc phụ thuộc (kiểm bằng `dependency-cruiser` trong CI): `domain` → chỉ `core`, `content`; `game`/`ui` → `app`; không ai import ngược lên. Vi phạm = build đỏ.

### 1.2. Cấu trúc thư mục đề xuất

```
src/
  core/        rng (seeded), eventBus, ids, math, fixed-step clock
  content/     schemas/*.ts, data/{classes,skills,items,sets,loot,shop,recipes,
               quests,regions,enemies,bosses,pets}.json, contentVersion
  domain/      character/ items/ loot/ inventory/ autosell/ shop/ craft/
               quest/ maze/ daynight/ ledger/ commands/
  services/    GameService.ts (interface) · local/ · remote/ (sau)
  storage/     idb/ repositories, migrations/, saveSlots
  app/         store, dispatcher, selectors
  game/        scenes/ entities/ components/ systems/ mechanisms/ ai/ skills/
               fx/ audio/ input/ assets/(manifest loader)
  ui/          screens/ widgets/ (Preact) · theme (token màu từ STYLE.md)
  dev/         debug overlay, perf HUD, test hooks (chỉ bản dev/test)
tools/         asset-pipeline/ (SVG→PNG→atlas), maze-lab/, content-validate
tests/         unit (cạnh code), e2e/, visual/, perf/
server/        (Epic 16, tùy chọn) Fastify + PostgreSQL, import domain/
```

### 1.3. Runtime game (Phaser)

- **Thực thể = sprite + component** (Health, Mover, Hurtbox/Hitbox, Weapon, Brain, LightSource, Interactable, Loot). Không kế thừa sâu kiểu `Slime extends Sprite`. Quái mới = tổ hợp component + dữ liệu.
- **System chạy theo thứ tự cố định mỗi tick**: Input → Brain(AI) → Movement → Combat → Projectile → Mechanism → Vision → Camera → FX. Logic chạy **fixed step 60 Hz**; render nội suy → mượt kể cả khi máy dao động fps.
- **Registry mở rộng:**
  - `SkillRegistry`: id kỹ năng → handler (dash, projectile, aoe, shield…); dữ liệu chỉ cấu hình số.
  - `BehaviorRegistry`: AI quái dạng state machine dữ liệu (`idle→patrol→telegraph→attack→recover`), boss = danh sách pha + ngưỡng HP (50% / 65%-30% / 70%-35% theo DECISIONS).
  - `MechanismRegistry`: cửa, chìa, công tắc, bẫy chu kỳ, tường di động, xe mỏ, cầu sửa, sương, gương/đĩa nhật nguyệt… mỗi loại 1 module có `serialize()/restore()` để lưu trạng thái maze.
  - `ObjectiveRegistry`: mục tiêu nguyên thủy (đến nơi, nhặt, hạ, tương tác, hộ tống, phòng thủ, kích hoạt theo thứ tự). **15 loại nhiệm vụ = tổ hợp các mục tiêu này** + biến thể Trung bình/Khó/Rất khó.
- **Scene:** Boot → Preload(theo vùng) → Title/ClassSelect → Village(hub) ⇄ Maze → (Boss trong Maze). UI overlay luôn chạy song song.
- **Giao tiếp:** scene không gọi trực tiếp nhau; dùng EventBus + Store.

### 1.4. Giao diện menu: DOM overlay (Preact) — *đề xuất*
HUD trong trận vẽ bằng Phaser (nhanh, ăn khớp camera). Màn nặng chữ (balo vô hạn, shop, xưởng, nhiệm vụ, cài đặt) dùng DOM + Preact (~4 KB): chữ tiếng Việt sắc nét, phóng to chữ, cuộn ảo hàng nghìn món, điều hướng bàn phím ↑↓←→/Enter/Esc (CORE-01), dễ test bằng Playwright.

### 1.5. Độ phân giải & đơn vị
Kích thước logic **1280×720**, ô **64 px**, scale FIT (máy tính + tablet). Tầm nhìn ngày 8–10 ô, đêm tối thiểu 4–5 ô vừa khung hình. Ảnh xuất 1× và 2× (màn Retina).

---

## 2. Back-end & lưu dữ liệu

### 2.1. Chiến lược: **Local-first, sẵn sàng server**
- Bản đầu (Epic 2→15): `LocalGameService` chạy domain ngay trong trình duyệt, lưu **IndexedDB**. Chơi offline, không cần tài khoản (phù hợp trẻ em, không thu dữ liệu cá nhân).
- Sau (Epic 16, khi cần đồng bộ nhiều máy/"toàn server"): `RemoteGameService` gọi server **Node (Fastify) + PostgreSQL** dùng **chính code domain** → server quyết định loot, giá, số dư (Input 17.3). UI/game không đổi một dòng vì chỉ nói chuyện với interface `GameService`.

### 2.2. Mô hình dữ liệu (dùng chung cho IndexedDB và PostgreSQL)

| Store/bảng | Khóa | Nội dung chính |
|---|---|---|
| `profile` | profileId | tên hiển thị, cài đặt (phím, âm lượng, cỡ chữ, hỗ trợ), saveVersion |
| `character` | charId | nghề, giới tính, cấp, EXP, HP/mana hiện tại, vàng, vùng mở, cờ mở khóa (xưởng, pet, kỹ năng), pet đang chọn, điểm dịch chuyển đã mở |
| `item_instance` | itemId (uuid) | templateId, cấp, độ hiếm, affix thực tế, setId, **source** (DROP/SHOP/CRAFT/QUEST), cờ khóa/ưa thích, trạng thái (OWNED/EQUIPPED/SOLD/BOUGHT_BACK) |
| `stack` | (charId, kind, id) | vật phẩm dùng, nguyên liệu, huy hiệu, trang sách — chỉ đếm số lượng |
| `equipment` | (charId, slot) | 11 ô: Mũ, Áo, Dây lưng, Quần, Bao tay, Giày, Vũ khí, Khiên, Nhẫn, Dây chuyền, Pet |
| `recipe_unlock`, `skill_state` | charId | công thức đã học; cấp/biến thể kỹ năng |
| `quest_instance` | questId | templateId, độ khó, seed, mục tiêu, tiến độ, thưởng đã nhận |
| `maze_instance` | mazeId | regionId, **seed + contentVersion** (sinh lại bố cục), *delta* trạng thái (cửa/công tắc/tường/rương đã mở, ô đã khám phá dạng bitset), đồng hồ ngày đêm, vị trí checkpoint |
| `loot_event` | eventId | nguồn (quái/rương/boss + id trong maze), kết quả, granted=true → **mở lại game không cấp lại** |
| `shop_visit` / `shop_offer` / `pinned_offer` | visitId / offerId | 8 ô mỗi lượt ghé, giá chốt, trạng thái; tối đa 10 ghim giữ nguyên giá/thuộc tính |
| `autosell_policy` | charId | bật/tắt, độ hiếm cho phép |
| `ledger` | txId | loại (LOOT/BUY/SELL/AUTOSELL/BUYBACK/CRAFT/EXCHANGE), **requestId (unique)**, vàng trước/sau, vật phẩm vào/ra, liên kết hoàn tác |

**Bảo đảm an toàn dữ liệu**
- **Nguyên tử:** mỗi command chạy trong 1 transaction IndexedDB (PostgreSQL: 1 transaction + khóa dòng `character`). Hoặc đủ cả trừ & cấp, hoặc không gì cả.
- **Idempotent:** `requestId` unique → bấm lặp/gửi lại trả đúng kết quả cũ (CRAFT-05, SHOP-02).
- **Không mất save:** 2 khe lưu xoay vòng + checksum; hỏng khe mới → dùng khe trước. Nút Xuất/Nhập file save (phụ huynh sao lưu).
- **Migration:** `saveVersion` + chuỗi hàm migrate v1→v2→…; test với file save mẫu của mọi phiên bản cũ.
- **Phiên bản nội dung:** món đã sinh lưu affix thực tế, không tính lại khi cân bằng đổi (Input 20.3).
- **Thời điểm lưu:** vào điểm an toàn, sau mỗi giao dịch/thưởng quan trọng, mỗi 30 giây trong maze (nền, không khựng hình), khi tab ẩn/đóng.

---

## 3. Các Epic & thứ tự thực hiện

Kích thước: S (vài ngày) · M (~1 tuần) · L (~2 tuần) · XL (nhiều tuần) — ước lượng thô để xếp thứ tự, không phải cam kết.
Mỗi Epic: **Đầu ra → Kiểm thử bắt buộc → Điều kiện xong (DoD)**. Mã test (CORE-01, SELL-03…) theo Input 21.1.

### Mốc M1 — Nền móng + vòng lõi (Input giai đoạn 1)

**E0 · Nền móng kỹ thuật (M)**
- git init, cấu trúc thư mục mới, ESLint + Prettier, `dependency-cruiser`, Vitest, Playwright, CI (GitHub Actions: typecheck → lint → unit → content-validate → maze-validate → e2e → perf), alias import.
- Dev tools: overlay debug (hitbox, đường AI, lưới ô), **perf HUD** (fps, frame time p95, số đối tượng, draw call), lệnh console (dịch chuyển, đặt cấp, ra đồ, tua ngày đêm), chế độ **deterministic** (seed + fixed step) cho test.
- DoD: `npm run check` chạy toàn bộ cổng; CI xanh với prototype đã chuyển sang cấu trúc mới.

**E1 · Domain lõi & dữ liệu nội dung (M)**
- RNG seed, schema zod cho mọi nhóm dữ liệu Input 20.2, `content-validate` (tham chiếu chéo: công thức trỏ đúng nguyên liệu, loot table cộng 100%, mỗi độ hiếm có mẫu đồ ở mọi dải cấp…).
- Chỉ số tuyến tính theo nghề, EXP `100+40L+10L²`, trần 50, tốc độ +2% tại 10/20/30/40/50 có trần.
- Test: LEVEL-01, LEVEL-02 (tổng 458.150), thứ tự cộng chỉ số không áp 2 lần.

**E2 · Lưu trữ & GameService local (M)**
- Interface `GameService`, LocalGameService, repository IndexedDB, ledger, requestId, 2 khe lưu, migration khung, xuất/nhập save.
- Test: SAVE-01; ngắt giữa giao dịch (giả lập throw) → không trạng thái nửa vời; save hỏng → khôi phục khe trước; migrate save mẫu.

**E3 · Gameplay lõi — 1 nghề Hộ vệ, 1 maze nhỏ (L)**
- Di chuyển 8 hướng, đánh thường J (kiếm 6 khung · 14 fps, khung 3 gây sát thương), HP, bị đánh → i-frame + đẩy lùi, hit-stop, rung camera nhẹ.
- 3 quái Rừng (cận chiến, đánh xa, phòng thủ) với đòn báo trước; rương, chìa, cửa, lối thoát; HP = 0 → "được giải cứu" về điểm an toàn, không mất gì.
- **Chống bực:** đệm phím 120 ms, hurtbox người chơi nhỏ hơn hình, hitbox đòn đánh rộng rãi, không sát thương xuyên tường, camera lead mượt.
- Test: CORE-01 (e2e chỉ bàn phím), bot chạy hết maze; cảm giác điều khiển qua checklist chơi thử.
- DoD: chơi 1 maze 25×25 hoàn chỉnh bằng ảnh placeholder, 60 fps trên máy chuẩn.

**E4 · Pipeline hình ảnh & hoạt ảnh (L, chạy song song từ E3)**
- `tools/asset-pipeline`: SVG (vẽ theo bảng thiết kế, mỗi khung 1 file hoặc rig ghép phần) → PNG 1×/2× → **texture atlas** + `manifest.json` (clip, số khung, fps, khung gây sát thương, điểm neo vũ khí/khiên).
- Kiểm tự động: số khung đúng chuẩn DECISIONS (idle 4·12, run 8·12, hurt 2, rescued 6, level-up 8, transform 12, block 4·16, đánh theo vũ khí), kích thước khung, pivot, kích thước atlas ≤ 2048², không thiếu clip.
- Sinh **contact sheet** (ảnh ghép mọi khung) để duyệt mắt trước khi vào game.
- Đợt đầu: Hộ vệ nam/nữ đủ clip, tileset Rừng Đom Đóm, 3 quái Rừng, icon UI cơ bản.

### Mốc M2 — Maze, tầm nhìn, đồ & kinh tế (Input giai đoạn 2)

**E5 · Hệ thống mê cung (XL)**
- **Phòng mẫu làm bằng Tiled** (Phaser đọc sẵn JSON Tiled) + **bộ ghép có seed** theo vùng: tuyến chính có kiểm soát, nhánh phụ, ngõ cụt có thưởng, điểm an toàn, phòng boss. Kích thước theo vùng 25/35/45/55/65 ô, chia chặng.
- **Validator trạng thái** (BFS trên vị trí × chìa × công tắc × trạng thái tường): luôn giải được, chìa không nằm sau cửa của nó, tường đổi không nhốt người/NPC/vật phẩm, điểm an toàn không bị chặn (MAZE-01). Biến đổi không hợp lệ → hủy.
- Chỉ số độ khó (số ngã rẽ, vòng nối, độ dài đường chính) nằm trong khoảng cấu hình mỗi vùng.
- Bản đồ nhỏ + bản đồ đã khám phá (cập nhật đoạn đổi tường).
- `tools/maze-lab`: trang web xem trước maze theo seed, tô đường giải, xuất số liệu.
- Test: CI sinh **≥ 1.000 seed mỗi vùng** → 100% hợp lệ; sinh maze trong Web Worker < 200 ms (không khựng hình).

**E6 · Tầm nhìn & ngày đêm (M)**
- Đồng hồ 5'+5' chỉ chạy trong maze (dừng khi pause/menu), đầu đêm co dần 30–60 s có báo trước, tầm nhìn tối thiểu cấu hình; tường che tầm nhìn (raycast trên lưới, tính khi đổi ô, không mỗi khung).
- Mặt nạ sáng vẽ ở nửa độ phân giải; nguồn sáng: người, pet, đèn trụ, đèn lồng. Quái ngoài tầm nhìn không hiện.
- Test: DAY-01 (tua thời gian), tầm nhìn không dưới min; perf ban đêm với 20 nguồn sáng.

**E7 · Rơi đồ, tự nhặt, balo, tự bán (L)**
- LootEvent 2 bước (có đồ? → độ hiếm), bảng Input 13.2; tự ghi nhận ngay, hiệu ứng bay về chỉ là hình (LOOT-01/02).
- Balo vô hạn: 8 nhóm, lọc/tìm tiếng Việt, cuộn ảo, khung độ hiếm chuẩn `rarity-frames` + biểu tượng hình dạng.
- Tự bán: mặc định tắt, **kiểm bảo vệ trước, quy tắc sau** (Input 14.4–14.5), xem trước khi đổi quy tắc, lịch sử + mua lại đúng giá.
- Test: SELL-01…05, BAG-01 (100.000 món vẫn mượt), **property test**: chuỗi lệnh ngẫu nhiên 10.000 bước → tổng vàng & món khớp ledger, không món nào nhân đôi/biến mất.

**E8 · Cửa hàng & ghim (M)**
- Lượt ghé = 8 ô mới (tỉ lệ 55/30/12/2,8/0,2), ≥ 4 món dùng được ngay, cấp ≤ min(cấp, trần vùng, 50)+3; quầy cố định; ghim 10 món; giá = nền × hệ số hiếm × hệ số bộ; bán lại 20%.
- Test: SHOP-01…06 (SHOP-05: kiểm định chi-bình-phương trên 1.000.000 ô).

**E9 · Chế tạo + nhiệm vụ "Ánh Lửa Trong Xưởng" + Boss 1 Gấu Rêu (L)**
- Công thức, phí 25%, biến thể Tấn công/Chống chịu/Năng lượng, đổi 4 huy hiệu → 1 lõi, lượt hướng dẫn miễn phí 1 lần; boss nhiều pha theo bảng boss-1.
- Test: CRAFT-01…05; boss: mỗi pha có telegraph ≥ thời gian phản ứng tối thiểu (cấu hình, đề xuất ≥ 600 ms cho trẻ), không bị kẹt góc phòng.

### Mốc M3 — Bản chơi thử Vùng 1 hoàn chỉnh (Input giai đoạn 3)

**E10 · Hệ nhiệm vụ (L)** — Khung ObjectiveRegistry, theo dõi trên HUD, gợi ý 3 mức (nhắc mục tiêu → chỉ vùng → chỉ bước), không lặp ngay loại vừa xong; 5 mẫu đầu cho Vùng 1 (chìa khóa, kho báu, giải cứu, thắp sáng, săn thủ lĩnh). Test: mỗi mẫu × 3 độ khó × nhiều seed đều giải được (bot), nhiệm vụ không đòi đúng 1 nghề.

**E11 · Ba nghề, kỹ năng, pet (XL)** — Xạ thủ (cung/nỏ/pháo/súng), Pháp sư (gậy/quyền trượng), quy tắc 1 tay/2 tay + khiên tự cất; kỹ năng nhập môn cấp 3 + gói 20/40/50; mana; block; 3 pet (Drone/Cáo/Rùa) với tìm đường & dịch chuyển bắt kịp. Test: SKILL-01; đạn đánh xa không xuyên tường; 3 nghề đều qua tuyến chính Vùng 1 (bot + người).

**E12 · Làng hub & điểm an toàn (M)** — Map-0 Căn cứ vòng Đèn Trụ, NPC (Bảo, Thiết, Hải, Lan, Đá, Bin), Bệ Đồng Hành, trạm sạc, Cuộn Về Làng (phím T) dịch chuyển giữa điểm đã mở, vùng bảo vệ. Test: SAFE-01, MAP-02, MAP-03.

**E13 · Âm thanh (M)** — Nhạc A Điện tử hành động, crossfade ngày/đêm 8 s, SFX A Năng lượng & kim loại; bus âm lượng nhạc/SFX/giọng; giới hạn số âm cùng lúc (tránh ồn khi đông quái). Giọng đọc: hỏi user khi đến bước này.

**E14 · UI/UX, hướng dẫn, trợ năng (L)** — Title + chọn nghề (3 bệ đèn, Q/E nam/nữ) + chọn pet, HUD đầy đủ, hướng dẫn theo tình huống (Input 18.3), đổi phím, cỡ chữ, hỗ trợ đánh lặp, tạm dừng thật, nhắc nghỉ do phụ huynh đặt, gộp thông báo rơi đồ. Test: UI-01, e2e bàn phím toàn bộ màn hình, visual regression.

→ **Cổng M3:** chơi thử với trẻ theo Input 21.2 (xem mục 4.6). Chỉ sang M4 khi chỉ số "bực bội" đạt ngưỡng.

### Mốc M4 — Nội dung đầy đủ (Input giai đoạn 4)

**E15 · Vùng 2–5 (mỗi vùng là 1 "gói nội dung", XL×4)** — Mỗi gói: tileset + quái + boss + cơ chế riêng (xe mỏ/cửa pha lê; sương/nền chậm/cầu; tường đổi chỗ/phòng xoay; gương nhật nguyệt) + công thức thợ rèn + loại nhiệm vụ còn lại. Nhờ registry, gói mới **không sửa lõi** — chỉ thêm module mechanism/behavior + dữ liệu. Tải tài nguyên theo vùng (lazy load). Hoàn tất 15 loại nhiệm vụ, bộ trang bị 2/4/6, nội dung cấp 50.

### Mốc M5 — Phát hành

**E16 · Server & tài khoản (tùy chọn, L)** — Fastify + PostgreSQL, tài khoản phụ huynh → hồ sơ trẻ (không PII trẻ), đồng bộ save local ↔ server, server quyết định loot/shop/craft. Test: chạy lại toàn bộ test domain qua RemoteGameService (cùng bộ test, khác adapter).
**E17 · Phát hành (M)** — PWA chơi offline, cache tài nguyên, deploy tĩnh, theo dõi lỗi (không thu dữ liệu cá nhân), checklist phát hành.

---

## 4. Chiến lược kiểm thử & bảo đảm chất lượng

### 4.1. Kim tự tháp test

| Tầng | Công cụ | Bao phủ | Khi chạy |
|---|---|---|---|
| Unit domain | Vitest | công thức, loot, balo, tự bán, shop, craft, quest, ledger | mỗi lần lưu file / CI |
| Property-based | fast-check | bất biến: không nhân đôi/mất đồ, vàng = tổng ledger, không vượt cấp 50 | CI |
| Thống kê | Vitest + chi-bình-phương | tỉ lệ loot/shop hội tụ cấu hình (SHOP-05) | CI (nightly mẫu lớn) |
| Nội dung | content-validate | schema, tham chiếu chéo, đủ mẫu đồ mọi dải cấp | CI |
| Maze | maze-validate | ≥1.000 seed/vùng giải được, ràng buộc 8.3 | CI |
| Tích hợp | Vitest + fake-indexeddb | lưu/tải, migration, giao dịch bị ngắt | CI |
| E2E | Playwright (Chromium + WebKit) | luồng bàn phím, shop, craft, chết→giải cứu, lưu/tiếp tục | CI |
| Hình ảnh | Playwright screenshot diff | màn UI, khung game seed cố định, contact sheet hoạt ảnh | CI |
| Hiệu năng | Playwright + perf HUD | kịch bản tải nặng, ngân sách mục 4.4 | CI + trước mỗi mốc |
| Bot chơi | bot dùng đường giải của validator | hoàn thành maze/nhiệm vụ, đo thời gian, phát hiện kẹt | nightly |
| Người chơi thử | checklist + log cục bộ | cảm giác, mức hiểu, độ bực | cuối mỗi mốc |

Test hook (`window.__test`, chỉ bản dev/test): đặt seed, dịch chuyển, tua đồng hồ, đọc state — giúp e2e ổn định, không phụ thuộc may mắn.

### 4.2. Chất lượng màn chơi (level)
- Validator logic (giải được, không kẹt) + **chỉ số thiết kế** mỗi maze: độ dài đường chính, số ngã rẽ, số vòng nối, khoảng cách điểm an toàn, mật độ quái — phải nằm trong khoảng của vùng.
- Bot "lạc đường" (đi ngẫu nhiên có trí nhớ) đo thời gian tìm lối ra → maze quá khó/quá dễ bị gắn cờ.
- Không có sát thương ngoài tầm nhìn/xuyên tường (test tự động bắn đạn từ mọi ô ngoài tầm).

### 4.3. Chất lượng hình ảnh
- Kiểm tự động atlas/manifest (mục E4). Contact sheet so khớp bảng thiết kế trước khi merge.
- Visual regression: ảnh chụp chuẩn cho từng màn UI × 3 nghề × cỡ chữ; lệch > ngưỡng → review.
- Kiểm tương phản chữ/màu độ hiếm (không chỉ dùng màu — luôn có biểu tượng hình dạng, UI-01).
- Kiểm z-order (nhân vật/khiên/vũ khí đúng lớp theo hướng), không nhấp nháy texture khi đổi clip.

### 4.4. Ngân sách hiệu năng (cổng bắt buộc)

| Chỉ số | Ngân sách | Máy chuẩn |
|---|---|---|
| FPS | 60 ổn định; frame time **p95 ≤ 16,7 ms**, p99 ≤ 25 ms; 0 khung > 50 ms khi chơi | laptop tầm trung + tablet tầm trung (vd iPad đời 9), Chrome có CPU throttle 4× trong CI |
| Draw call | ≤ 100 / khung | |
| Đối tượng | kịch bản nặng: 40 quái + 150 đạn + 300 hạt + đêm 20 nguồn sáng vẫn đạt FPS | |
| Tải | màn tiêu đề < 3 s, vào maze < 2 s (đã cache) | |
| Bộ nhớ | heap ổn định sau 20 lần vào/ra maze (không rò rỉ) | |
| GC | không cấp phát trong vòng lặp update (pool đạn/hạt/số sát thương) | |
| Kích thước | JS khởi đầu < 2,5 MB gzip; tài nguyên tải theo vùng | |

Kỹ thuật: texture atlas, pooling, culling theo camera, tilemap layer tĩnh, mặt nạ sáng nửa độ phân giải, AI quái xa cập nhật thưa (stagger), flow-field tìm đường dùng chung cho đàn quái, sinh maze trong Web Worker, lưu save nền không chặn khung hình.

### 4.5. "Không làm trẻ bực" — tiêu chí đo được
- Đệm phím, i-frame sau trúng đòn, đòn quái có báo trước ≥ ngưỡng cấu hình, không chết vì thứ không nhìn thấy.
- Chết → giải cứu gần checkpoint, giữ mọi thứ đã nhận (LOOT-02).
- Gợi ý đường 3 mức luôn sẵn; NPC hộ tống chờ người chơi.
- Log cục bộ khi chơi thử: số lần chết mỗi phòng, thời gian đứng yên/đi vòng, số lần mở gợi ý, số lần mở-đóng shop → ngưỡng cảnh báo để cân bằng.

### 4.6. Quy trình mỗi Epic
1. Viết test chấp nhận (mã Input 21.1) trước/cùng code.
2. Code + unit test → `npm run check` xanh.
3. Chạy perf & visual; cập nhật ảnh chuẩn nếu thay đổi có chủ đích.
4. Demo ngắn cho user (ảnh/clip hoặc link chạy local) → user duyệt → đánh dấu xong trong `Docs/PROGRESS.md`.

---

## 5. Thích ứng thay đổi yêu cầu — ví dụ cụ thể

| Thay đổi có thể xảy ra | Chỗ phải sửa |
|---|---|
| Cân bằng giá, tỉ lệ, EXP, HP quái | chỉ file dữ liệu (+ tăng contentVersion) |
| Thêm loại vũ khí/kỹ năng mới | dữ liệu + 1 handler trong SkillRegistry (nếu cơ chế mới) |
| Thêm cơ cấu maze (vd cổng dịch chuyển) | 1 module Mechanism + phòng mẫu Tiled; validator tự hiểu qua interface |
| Đổi refresh shop sang "sau mỗi hành trình" (Input 15.7) | 1 policy trong domain/shop |
| Thêm server / chơi nhiều máy | thêm RemoteGameService, không đổi game/ui |
| Đổi art | thay file trong pipeline, manifest giữ nguyên tên clip |
| Hợp tác 2 người (sau) | input đã tách theo "người điều khiển"; domain không giả định 1 người ở tầng thực thể |

---

## 6. Các quyết định cần user chốt (kèm đề xuất)

1. **Back-end:** local-first (IndexedDB) cho tới khi chơi thử Vùng 1 xong, server là Epic 16 tùy chọn — *đề xuất: đồng ý*.
2. **Menu UI:** DOM overlay + Preact cho màn nặng chữ, HUD trong trận bằng Phaser — *đề xuất: đồng ý*.
3. **Sản xuất sprite:** agent vẽ SVG từng khung theo bảng thiết kế → pipeline ra atlas (giống cách đã làm bảng thiết kế); thuê họa sĩ là phương án thay thế — *đề xuất: SVG + pipeline*.
4. **Thiết bị:** máy tính (bàn phím) là chính; tablet (cảm ứng) giữ hỗ trợ như prototype — *đề xuất: giữ cả hai, bàn phím ưu tiên*.
5. **Maze:** phòng mẫu Tiled + ghép theo seed (không sinh thuần ngẫu nhiên) — *đề xuất: đồng ý*.
6. **Độ phân giải:** 1280×720, ô 64 px (prototype đang 960×540, ô 48) — *đề xuất: đổi*.
7. **Git:** khởi tạo repo git + CI GitHub Actions (cần repo GitHub nếu muốn chạy CI trên mây; không có thì chạy `npm run check` tại máy) — *đề xuất: git init ngay, CI khi có repo*.

Sau khi duyệt: bắt đầu **E0 → E1 → E2 → E3** (E4 song song từ E3), tối đa 2 agent song song theo quy tắc hiện tại; tiến độ ghi ở `Docs/PROGRESS.md`.
