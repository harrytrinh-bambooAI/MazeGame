Phiên bản: v1.00 · 2026-12-28

# Gameplay kế tiếp (0.9.x → 1.0) · phương án kỹ thuật

Tác giả: (Tech Lead) Ben, TL-1 · thẻ K-251228-274 · nhánh `plan/gameplay-next-tech` (từ `origin/feat/0.4.3` @ 53a6c5a6, 28/12) · **chỉ là phương án, chưa sửa mã.** Phần sản phẩm: (PO) Mia, `Docs/product/GAMEPLAY-NEXT-PLAN.md` (nhánh `plan/gameplay-next-po`, viết song song).

Yêu cầu (Harry 28/12, nguyên văn): "suggest updating game play giúp trẻ thú vị hơn, có thể sử dụng thêm các thiết kế map của option lúc ban đầu làm option customize map. Update thêm nhiệm vụ có sự kết nối, team mate dạng co-op. Plan cho sinh ra 2 class mới, hệ mới, feature mới. Next step cho phép lựa chọn nhân vật và chọn ngành tuỳ ý, không bị trói buộc, kèm theo skill trấn phái của mỗi class, mỗi hệ, skill trấn phái gồm 3-4 skill to kèm theo node nhỏ, total 8 point, cần làm quest riêng để mở skill trấn phái, kèm theo require level để unlock (level 10-20-30-40). Discuss cùng techlead, đưa ra plan và t sẽ review."

Nguồn (đọc 28/12/2026, commit 53a6c5a6): `src/content/schemas.ts`, `src/content/data/{classes,classKit,quests,story,regions,progression}.json`, `src/domain/character/{character,classKit,skills,skillBooks,power}.ts`, `src/domain/records.ts`, `src/storage/{saveBundle,characterBundle}.ts`, `src/sim/{world,hero,quests}.ts`, `src/sim/maze/{generate,params}.ts`, `src/sim/golden/scenarios.ts`, `src/net/protocol.ts`, `src/domain/story/partyStory.ts`, `src/game/scenes/MazeScene.ts`, `src/game/view/{LevelView,ActorView}.ts`, `src/ui/screens.tsx`, `Design/03-ban-do/*`, `Design/StyleExplore/*`, `Design/_kit/{DECISIONS,STYLE}.md`, `Docs/design/CLASS-SKILL-PROPOSAL.md` (mẫu "cờ tắt mặc định" §5), `Docs/platform/PARTY-MAP-PLAN.md`.

Tóm tắt:
- **Tổng ≈ 46–60 agent-ngày** (5 mục + cân bằng 1.0, chưa tính vẽ mới cho 2 nghề và bộ map). Mục nặng nhất: (c) 2 nghề + hệ mới ≈ 16–20.
- **Không mục nào cần tạo lại golden.** Mọi luật mới trong `src/sim` đi sau cờ `WorldOptions` mặc định tắt (mẫu `classKit`, `foeRespawn`, `castRefund`); golden dựng World bằng `baseStats`/`referenceHeroStats` của 3 nghề cũ (`scenarios.ts:132`) nên chỉ cần **không sửa số của 3 nghề cũ** trong `classes.json`/`classKit.json`.
- Dữ liệu người chơi mới lưu bằng **cờ trong `flags`** (mẫu `kitslot:`, `skilltier:`, `variant:`) để app bản cũ và đồng bộ đám mây không làm rơi dữ liệu; riêng nghề mới phải chặn app cũ (xem §2.3 R1).
- Chơi chung với máy bản cũ: thêm **giao thức v7 + cờ trong `hello.f`**; máy thiếu cờ vẫn vào phòng được nhưng tính năng mới tắt cho cả ván (host quyết định).
- Thứ tự an toàn: (a) skin map → (b1) nhiệm vụ nối chuỗi → (e) cây trấn phái cho 3 nghề cũ → (b2) co-op → (d) chọn nhân vật/đổi nghề → (c) 2 nghề + hệ → 1.0.

## 1. Hiện trạng

| Khu | Hiện có | Tệp | Ý nghĩa cho kế hoạch |
|---|---|---|---|
| Nhân vật ↔ nghề | Bơ/Sữa/Kem **không** là dữ liệu: chỉ là tên gợi ý `HERO_PRESET` theo nghề (guardian→Sữa, ranger→Bơ, mage→Kem). Bản lưu chỉ có `classId` + `gender` + tên tự gõ. Hình = atlas `${classId}_${m\|f}` (6 atlas), mỗi atlas chứa clip theo từng loại vũ khí (`HERO_CLIPS[h.weapon]`) | `ui/screens.tsx:490-500`, `domain/character/character.ts`, `game/scenes/MazeScene.ts:254-260`, `game/view/ActorView.ts:154` | "Chọn nhân vật" = thêm khái niệm **ngoại hình** tách khỏi nghề; vũ khí đang vẽ dính vào atlas nghề → tách là việc vẽ lớn |
| Danh sách nghề | `ClassId = z.enum(['guardian','ranger','mage'])` (đóng); nghề đổi được không có | `content/schemas.ts:11`, `domain/records.ts:54` | Thêm nghề = nới enum → app cũ đọc save nghề mới **báo lỗi parse** |
| classKit (đang bật `CLASS_KIT_LIVE`) | 3 nghề × dòng chiêu, mốc 10/20/30/40/50; 35 chiêu + 77 chiêu theo vũ khí (`weapon`, `counterpart`); 3 ô K/L/SPACE lưu bằng cờ `kitslot:<ô>:<chiêu>`; chí mạng/xuyên/hồi chiêu trong `KitCombat` | `domain/character/classKit.ts`, `content/data/classKit.json` | Cây trấn phái nên ghép vào đây (cùng chỗ đọc chiêu, cùng kiểu cờ) |
| Sách / biến thể / Ấn | Cờ `skilltier:`, `variant:`, `skillform:`, `skillrune:` | `domain/character/skillBooks.ts` | Mẫu lưu "mở khoá theo cờ" đã chạy ổn qua đồng bộ |
| Mở chiêu theo cấp + nhiệm vụ | `progression.skillUnlocks[{unlock, level, story?}]` + `unlockReady` (cấp ≥ và nhiệm vụ cốt truyện xong) + `pendingRitual` (HUD "Đã đủ cấp — tới nhiệm vụ …") | `domain/character/skills.ts:10-37` | **Đúng mẫu "quest riêng + require level"** cho trấn phái → tái dùng, không đẻ cơ chế mới |
| Hệ (nguyên tố) | **Không có** hệ thống hệ / kháng hệ trong sim hay content (grep `element`/`resist` = 0) | — | "Hệ mới" là hệ thống mới hoàn toàn trong sim (đụng công thức sát thương) |
| Chiến lực | `characterPower = powerOfStats(characterStats(...))` | `domain/character/power.ts` | Nút nhỏ cộng chỉ số đi qua `characterStats` thì ⚡ tự đúng |
| Bản lưu | `SAVE_VERSION = 2`, `MIGRATIONS` từng bước; bundle theo nhân vật từ chối `saveVersion` lớn hơn ("hãy cập nhật game"); `CharacterRecord` là `z.object` (bỏ khoá lạ) | `domain/records.ts`, `storage/{saveBundle,characterBundle}.ts` | Trường mới ở gốc record → app cũ đọc rồi ghi lại sẽ **làm mất**; cờ trong `flags` thì giữ được |
| Nhiệm vụ tự do | 15 mẫu (`quests.json → templates`) + `QuestLogic` đăng ký theo mẫu; hook `interact/pickup/enemyDefeated/chestOpened` **không biết bé nào làm** | `sim/quests.ts:91-110` | Co-op theo vai cần thêm `seat` vào ngữ cảnh hook |
| Nhiệm vụ cốt truyện | `StoryQuest.prereq[]` (đã nối chuỗi), `stages[].after` (thứ tự bước), 15 loại bước | `content/schemas.ts:755-890` | Nối chuỗi đã có ở cốt truyện; chơi chung chế độ Cốt truyện chọn màn = tiến độ thấp nhất (`partyStory.ts`) |
| Bản đồ | Tileset theo vùng: `tiles_${regionId}` (+@2x) trong `public/assets/atlases`; bộ sinh `generateMaze({seed, params, quests, party})` thuần sim | `game/view/LevelView.ts:52-94`, `sim/maze/{generate,params}.ts` | Đổi tileset = chỉ lớp vẽ; đổi bố cục = đổi sim |
| "Option ban đầu" | Bảng map `Design/03-ban-do/*` chỉ còn hướng A; 9 phong cách thử ở `Design/StyleExplore/*.png` (pixel, vector, anime-cel, lowpoly, voxel, neon, watercolor, stylized3d, soft3d-toy); đã chốt hướng A "Anh Hùng Ánh Sáng" (`Design/_kit/STYLE.md:77`) | — | *Giả định*: "option ban đầu" = 9 phong cách StyleExplore → làm **bộ skin map**. Cần PO/Harry xác nhận (Q1) |
| Chơi chung | Giao thức v6, relay nhận 3–6; `hello.f` cờ tính năng (`mid`, `soc`); `HeroProfile.cls` là **chuỗi tự do** (máy cũ thấy nghề lạ → atlas dự phòng `guardian_m`, không vỡ); `SeatBase.weapon` là **enum đóng 8 loại**; `InfoCard` là `.strict()`; host chạy World, máy khác phản chiếu; `SeatBase.stats` do **máy của bé tự tính** | `net/protocol.ts:10-140`, `game/scenes/MazeScene.ts:390-402` | Vũ khí mới / trường mới trong InfoCard làm máy cũ **từ chối cả tin** → phải gắn cờ `hello.f` |
| Luật cứng | n=1 giống từng bit; `check-boundaries` sạch; sim không Math.random/Date.now | `CLAUDE.md`, `tools/check-boundaries.mjs` | Mọi phương án dưới tuân thủ |

## 2. Phương án theo mục

Ký hiệu ước lượng: S ≤ 3, M 4–7, L 8–12, XL > 12 agent-ngày (1 agent-ngày ≈ 6–8 giờ agent gồm test + review, chưa gồm Tester E2E).

### 2.1 (a) Map tuỳ chọn: đổi bộ hình, không đổi sim

**Cách làm**
1. Content: `mapSkins.json` (zod trong `schemas.ts`): `{ id, name, icon, regions: { <regionId>: { tileset, decorTint?, bg? } }, unlock?: { level?, flag? } }`. Skin mặc định = tileset hiện có.
2. Lưu lựa chọn: cờ `mapskin:<regionId>:<skinId>` trong `flags` (theo nhân vật, sống qua đồng bộ và app cũ). Không đổi `SAVE_VERSION`.
3. Lớp vẽ: `MazeScene` truyền `tiles_${regionId}` → hàm `tileGroupFor(content, regionId, flags)`; `LevelView` đã nhận `tileGroup` qua tham số nên chỉ đổi chỗ gọi. Atlas skin nạp lười theo bundle (như atlas vùng hiện tại), SW cache theo phiên bản.
4. UI: ô chọn skin ở làng (bảng dịch chuyển hoặc Cài đặt). Chơi chung: **mỗi máy tự vẽ skin của mình**, không gửi qua mạng → không đổi giao thức.
5. Vẽ: mỗi skin cần 6 tileset (5 vùng + làng) × 2 độ phân giải. Designer dựng từ ảnh StyleExplore.

**Không làm trong đợt này (ghi để Harry biết)**: đổi *bố cục* mê cung (kích thước, vòng, mật độ) theo lựa chọn. Lý do: máy khách dựng mê cung từ seed giống host, thêm tham số bố cục thì máy cũ sinh mê cung khác → lệch ván; và đụng sim. Nếu PO muốn: tham số `layoutPreset` tùy chọn trong `MazeGenOptions` (vắng = như cũ), chỉ ở Mê cung tự do một mình, chơi chung cần cờ `hello.f` — ước thêm M (4–5 agent-ngày).

| Đụng | `content/data/mapSkins.json` (mới), `schemas.ts`, `MazeScene.ts` (chỗ dựng `LevelView`), `game/assets/bundles*`, `public/assets/atlases/tiles_*_<skin>*`, UI làng/Cài đặt |
|---|---|
| Ước lượng | **S–M: 3–4 agent-ngày code** + vẽ ≈ 1–2 agent-ngày Designer **mỗi skin** |
| Golden | **Không** (`src/sim` 0 dòng) |
| Rủi ro | Dung lượng tải (mỗi skin ~6 atlas) → chỉ nạp skin đang dùng; tương phản tường/sàn với trẻ (nhãn, bẫy phải còn đọc được) → Designer soát ở 667×375; ánh sáng/đêm (`hasDayNight`) đang chỉnh theo tileset vùng |
| Phụ thuộc | Q1 (option nào), Designer vẽ |

### 2.2 (b) Nhiệm vụ nối chuỗi + nhiệm vụ co-op

**(b1) Nối chuỗi**: cốt truyện đã có `prereq`. Phần mới là **chuỗi ở Mê cung tự do / trạm vùng**:
- Content: `questChains.json`: `{ id, region, steps: [{ template, variant, after? }], reward }`. Bước kế chỉ mở khi bước trước xong.
- Tiến độ: cờ `qchain:<chainId>:<step>` (domain, ghi khi kết thúc ván thắng).
- Chọn nhiệm vụ: `pickQuests(…)` nhận tham số **tùy chọn** `chain?` — vắng thì đường cũ y nguyên (giữ dòng ngẫu nhiên). Bước chuỗi đưa vào như một `QuestSpec` thường → sim không đổi.
- Chơi chung: `start.g` đã mang danh sách nhiệm vụ của host → máy khác không cần biết chuỗi; tiến độ ghi cho bé nào có chuỗi đó đang mở.
- Ước lượng **S–M: 3–4**. Golden **không** (sim 0 dòng; `pickQuests` giữ nhánh cũ khi vắng `chain` — thêm test so dòng RNG trước/sau).

**(b2) Co-op theo vai** (mỗi bé một vai, host đồng bộ):
- Sim: cờ `WorldOptions.coopQuests` (mặc định tắt). Thêm `seat` vào ngữ cảnh `QuestLogic.on(…)` (tham số tùy chọn — logic cũ bỏ qua).
- 2–3 loại bước mới, **chỉ đăng ký khi cờ bật**: `together` (N bé khác nhau cùng giữ/gạt trong cửa sổ T ms, kiểu 2 cần gạt cửa đôi), `handoff` (bé A nhặt vật, bé B mới đặt được), `role` (bước gán cho chỗ có nghề X — Hộ vệ giữ cổng, Pháp sư thắp đèn). Thời gian lấy theo `world.time`/tick, không Date.now.
- Một mình (n=1) hoặc đội thiếu nghề: bước co-op **tự đổi sang dạng một người** lúc dựng màn (vd `together` → gạt lần lượt) để không kẹt.
- Mạng: trạng thái nhiệm vụ đã là trạng thái World chung và đi trong snapshot. Thêm giao thức **v7**, cờ `coop` trong `hello.f`. Host chỉ chọn nhiệm vụ co-op khi **mọi** bé có cờ `coop`; có máy cũ → chọn nhiệm vụ thường (máy cũ không có nhãn/hình cho bước mới).
- HUD: dấu vai của mình (icon nghề trên vật thể), không chữ dài.
- Ước lượng **M: 5–7** (sim 2–3, mạng + host chọn 1, HUD/icon 1–2, bot/test 1). Golden **không** (cờ tắt; golden không có mẫu mới; ca đội trong golden dựng World không có `coopQuests`).
- Rủi ro: kẹt nhiệm vụ khi bạn rớt mạng giữa bước `together`/`handoff` (cần luật: chỗ rớt → bước hạ về dạng một người sau X giây); khác biệt cảm nhận độ trễ (giữ nút cùng lúc qua Internet 100–200 ms → cửa sổ T ≥ 1,5 s); bot đo không bấm phối hợp → cần bot co-op đơn giản trong test.
- Phụ thuộc: (b1) không bắt buộc; PO chốt loại bước và phần thưởng.

### 2.3 (c) Thêm 2 nghề + hệ mới

**Dữ liệu và luật**
1. `ClassId` thêm 2 giá trị; `classes.json` + `classKit.json` thêm 2 lớp (dòng chiêu, mốc 10–50, ~12 chiêu/nghề) + `weaponSkills` theo vũ khí. **Không sửa số 3 nghề cũ** (golden đọc `baseStats`/`referenceHeroStats`).
2. Vũ khí: ưu tiên **tái dùng 8 loại vũ khí có sẵn** cho nghề mới (vd nghề 4 dùng `hammer`/`scepter` với clip riêng). Thêm loại vũ khí mới phải nới `HeroWeapon` + `SeatBase.weapon` (enum đóng) → máy cũ từ chối tin `start` → bắt buộc cờ.
3. Hành vi chiêu: dùng lại 13 `behavior` có sẵn (power_shot, rain, slow_zone, shield, slam, bounce_shot, root_zone, ice_wall, dash, shield_slam, anchor_shield…) càng nhiều càng tốt; mỗi behavior mới = code sim + VFX + snapshot + bot né → tốn nhất.
4. **Hệ** (*giả định*: nguyên tố kiểu Lửa/Băng/Sét/Ánh sáng — Q2): `combat.json` thêm `elements` (bảng khắc chế, hệ số), `enemies.json` thêm `element?`/`resist?` tùy chọn, `SkillDef.element?`. Sim: nhân hệ số trong công thức sát thương **chỉ khi** `WorldOptions.elements` bật; tắt thì không đọc trường mới, không gọi RNG thêm. Hiệu ứng hệ (cháy, đóng băng) nếu có là trạng thái mới của quái → snapshot thêm trường tùy chọn.
5. Bản lưu: app cũ parse `classId` lạ sẽ lỗi. Chọn: ghi bundle nhân vật nghề mới với `saveVersion = 3` (bước migrate 2→3 rỗng), nhân vật nghề cũ vẫn ghi 2 → app cũ **báo rõ "hãy cập nhật game"** cho riêng nhân vật nghề mới, không đụng các bé khác (fail-loud, không rơi dữ liệu).
6. Chơi chung: cờ `cls2` trong `hello.f`. Bé nghề mới chỉ vào được phòng mà **mọi máy** có `cls2` (sảnh hiện khoá + lời nhắc cập nhật); máy cũ không bao giờ phải dựng nghề mới.

**Hình và kiểm**: 2 nghề × 2 giới = 4 atlas (clip theo từng vũ khí dùng được), chân dung `icons_portraits`, mô hình `render3d/models.ts`, VFX chiêu mới; bot đo cân bằng (`sim/balance*.test.ts`, `partyScale`) cho 5 nghề ở 5 vùng, solo và 2–3 người.

| Đụng | `schemas.ts` (ClassId, SkillDef.element, combat.elements), `classes/classKit/combat/enemies.json`, `sim/hero.ts`, `sim/skills.ts` (behavior mới), `sim/world.ts` (công thức sát thương sau cờ), `sim/netSnapshot.ts`, `net/protocol.ts` (v7, `cls2`), `storage/*` (saveVersion theo nhân vật), `ui/screens.tsx` (thẻ nghề), atlas/chân dung/VFX, bot + test cân bằng |
|---|---|
| Ước lượng | **XL: 16–20 agent-ngày** (dữ liệu + cân bằng 4–5, sim behavior + hệ 5–6, mạng/lưu 2, UI 2, bot/test 3–4) + vẽ 4 atlas + VFX (Designer, ngoài con số trên) |
| Golden | **Không**, nếu: (1) không đổi số 3 nghề cũ; (2) hệ sau cờ `elements` tắt; (3) behavior mới chỉ được gọi khi chiêu nghề mới có mặt. Kiểm: `npx vitest run src/sim/golden` sau từng bước |
| Rủi ro | Cân bằng 5 nghề × hệ × đội (lớn nhất); vẽ là đường găng; nới enum chạm nhiều `Record<ClassId, …>` (tsc bắt hết — tốt) |
| Phụ thuộc | Q2 (hệ là gì), PO chốt vai 2 nghề, Designer; nên sau (e) để cây trấn phái của nghề mới làm một lần |

### 2.4 (d) Chọn nhân vật + nghề tự do

Hai phần, nên tách thẻ:

**(d1) Chọn nhân vật (ngoại hình) tách khỏi nghề**
- Content: `heroes.json`: `{ id: 'bo'|'sua'|'kem'|…, name, gender, palette/portrait }`.
- Lưu: cờ `look:<heroId>` (vắng = suy từ `classId`+`gender` như bây giờ → save cũ không cần migrate).
- Hình — 3 cách, chi phí rất khác (Q3):
  - **D1-a (khuyên)**: giữ atlas theo nghề, ngoại hình = **bảng màu/tóc/mặt** thay bằng tint hoặc lớp đầu riêng ghép lên thân nghề. Vẽ ít (3 đầu × 5 nghề clip đầu), code M.
  - D1-b: tách vũ khí thành lớp riêng (thân theo nhân vật, vũ khí theo nghề). Đổi `ActorView` (`HERO_CLIPS[weapon]` đang nằm trong atlas nghề) + vẽ lại toàn bộ clip → L lớn.
  - D1-c: atlas cho mọi cặp nhân vật × nghề (3×5×… = 15+ atlas) → vẽ rất nặng.
- Chơi chung: thêm `lk` tùy chọn vào `HeroProfile` (z.object thường — máy cũ bỏ qua, thấy hình theo nghề). **Không** thêm vào `InfoCard` (`.strict()` → máy cũ từ chối cả thẻ) trừ khi gắn cờ `hello.f`.

**(d2) Nghề tự do (đổi nghề sau khi tạo)**
- Domain: lệnh `changeClass` (ở làng): đổi `classId`; tháo món không hợp nghề về balo; ô chiêu `kitslot:` theo nghề cũ bị bỏ qua (chiêu không thuộc nghề mới) — giữ cờ để đổi lại không mất; sách/Ấn khoá theo id chiêu nên tự giữ.
- Cây trấn phái lưu **theo nghề** (`tal:<classId>:…`, §2.5) → đổi qua lại không mất điểm.
- Cần PO chốt: miễn phí hay có giá, có cần nhiệm vụ, giới hạn số lần (Q4).
- Chơi chung: đổi nghề chỉ ở làng, ngoài ván → không có tin mới; `hello` gửi lại hồ sơ khi vào phòng.
- Bản lưu: `classId` vẫn là trường cũ → không migrate.

| Đụng | `content/data/heroes.json` (mới), `schemas.ts`, `domain/character/*` (lệnh đổi nghề, chọn ngoại hình), `ui/screens.tsx` (màn tạo bé: chọn nhân vật rồi nghề), `MazeScene.ts:254` (khoá atlas), `HudScene` chân dung, `net/protocol.ts` (`HeroProfile.lk`) |
|---|---|
| Ước lượng | d1-a **M: 4–5** + vẽ đầu/bảng màu; d2 **M: 3–4** → tổng **7–9** |
| Golden | **Không** (không đụng sim; World nhận chỉ số như cũ) |
| Rủi ro | Đổi nghề làm lệch các chỗ đang giả định "một bé một nghề suốt đời": đồ bộ nghề, nhiệm vụ cốt truyện theo nghề, sách biến thể, thành tựu; cần quét `classId` toàn repo (232 dòng ngoài test, `grep -rn classId src`) và test chuyển đổi |
| Phụ thuộc | Q3, Q4; (e) trước (d2) để cây lưu theo nghề ngay từ đầu |

### 2.5 (e) Cây trấn phái (3–4 chiêu lớn + nút nhỏ, 8 điểm, khoá nhiệm vụ + cấp 10/20/30/40)

**Mô hình dữ liệu** (`content/data/talents.json`, zod trong `schemas.ts`):
```
TalentTree { id, classId, element?, nodes: TalentNode[], points: 8 }
TalentNode { id, kind: 'major' | 'minor', name, icon, maxRank: 1..3, cost: 1..2,
             requires?: nodeId[],                       // đường nối trong cây
             gate: { level: 10|20|30|40, story?: questId }, // dùng lại mẫu progression.skillUnlocks
             effect: { stats?: {atk?,def?,hp?,mana?,speed?,crit?,cdr?…}   // nút nhỏ
                     | skill?: skillId                   // chiêu lớn: một SkillDef trong classKit.json
                     | mod?: { skill: skillId, params: {...} } } }
```
- 3–4 nút `major` (mỗi mốc 10/20/30/40 một chiêu lớn) + 6–8 nút `minor`; tổng chi phí cả cây > 8 để bé **phải chọn**.
- "Mỗi hệ" (*giả định*): cây theo nghề, có 1–2 nhánh theo hệ (`element`) khi (c) có hệ; trước đó cây chỉ theo nghề.

**Điểm và khoá**
- Điểm có = số mốc đã qua × 2 (cấp 10/20/30/40 → tối đa 8) — *giả định*, PO chốt (Q5).
- Mở nút khi: đủ cấp `gate.level` **và** xong nhiệm vụ `gate.story` → gọi thẳng `unlockReady` hiện có. HUD nhắc bằng `pendingRitual` hiện có.
- Nhiệm vụ trấn phái: thêm `StoryQuest` `kind: 'side'` theo nghề (4 nhiệm vụ/nghề, chạy bằng các loại bước có sẵn) → content, không code sim mới.

**Lưu**: cờ `tal:<classId>:<nodeId>:<rank>` (theo nghề để đổi nghề không mất). Tẩy điểm = xoá cờ của nghề đó. Không đổi `SAVE_VERSION`; app cũ giữ nguyên cờ khi đồng bộ (chỉ không áp hiệu lực).

**Áp hiệu lực**
- Nút nhỏ: cộng trong `characterStats` (đã nhận `flags`) → **⚡ Chiến lực tự đúng** (`power.ts`) và tự đi vào `SeatBase.stats` (máy của bé tự tính) → chơi chung đúng **kể cả host bản cũ**.
- Chiêu lớn: đưa vào kho chiêu `kitPool`/`kitVault` như một chiêu mở thêm, gắn vào ô K/L/SPACE bằng cờ `kitslot:` hiện có. Chiêu là `SkillDef` thường → đi qua `SkillWire` (`behavior` là chuỗi). Nếu chiêu lớn dùng **behavior mới** thì host bản cũ không chạy được → host gỡ chiêu đó khỏi chỗ của bé khi bé thiếu cờ `tal` trong `hello.f` (hoặc chỉ dùng behavior có sẵn — khuyên cho đợt đầu).
- Sim: không đổi nếu chỉ dùng chỉ số + behavior có sẵn + `params`. Behavior mới (nếu có) đi sau cờ như (c).

**UI**: cây 3–4 cột theo mốc, nút ≥ 44 px, icon trước chữ, trạng thái khoá (🔒 cấp / 📜 nhiệm vụ), nút "Tẩy điểm" ở làng; không cuộn dọc ở 667×375 (cây ngang).

| Đụng | `content/data/talents.json` + `story.json` (nhiệm vụ trấn phái) + `classKit.json` (chiêu lớn), `schemas.ts`, `domain/character/{talents.ts mới, stats.ts, classKit.ts (kitPool), power.ts (test)}`, `ui/` bảng cây, `HudScene` nhắc, `net/protocol.ts` (cờ `tal` chỉ khi có behavior mới) |
|---|---|
| Ước lượng | **L: 9–12** cho 3 nghề cũ (mô hình + domain + test 2–3, UI cây 2–3, nhiệm vụ 12 cái 2–3, chiêu lớn 12 cái + cân bằng 3) ; +2–3 mỗi nghề mới (tính trong c) |
| Golden | **Không** (golden dựng chỉ số bằng `baseStats`/`referenceHeroStats`, không qua cờ người chơi; sim không đổi khi chỉ dùng behavior có sẵn) |
| Rủi ro | Phình chỉ số (8 điểm cộng dồn với classKit + bộ đồ + Ấn) → cần trần trong `characterStats` và đo bot; trẻ khó hiểu cây → giới hạn 3–4 lựa chọn mỗi mốc |
| Phụ thuộc | Q5; PO viết 12 nhiệm vụ (dùng loại bước có sẵn) |

## 3. Ràng buộc: kiểm theo từng mục

| Ràng buộc | Cách giữ | Lệnh kiểm (mỗi thẻ) |
|---|---|---|
| n=1 giống từng bit, không tạo lại golden | Cờ `WorldOptions` tắt mặc định (`coopQuests`, `elements`); không sửa số 3 nghề cũ; tham số mới trong sim đều tùy chọn | `npx vitest run src/sim/golden` xanh, `git diff --stat src/sim/golden` = 0 |
| Phân lớp | Lựa chọn skin/ngoại hình ở game/ui; luật cây ở domain; sim chỉ nhận số đã tính | `node tools/check-boundaries.mjs` sạch |
| Sim không ngẫu nhiên ngoài | Cửa sổ thời gian co-op theo tick; hệ không gọi RNG thêm khi tắt | grep `Math.random\|Date.now` trong `src/sim` = 0 (có trong check-boundaries) |
| Máy cũ chơi chung được | Giao thức v7, cờ `hello.f`: `coop`, `cls2`, (`tal` nếu cần); host chọn tính năng theo giao của mọi bé; không thêm trường vào `InfoCard`/`SeatBase.weapon` khi chưa có cờ | test `src/net`, `src/party` + e2e `lan_party` với một máy giả lập v6 |
| Save cũ / app cũ | Dữ liệu mới trong `flags`; nghề mới ghi `saveVersion 3` theo nhân vật | test `storage/*` round-trip: v2 → app mới → v2 đọc lại không mất cờ |

## 4. Chia đợt đề xuất (0.9.x → 1.0)

| Đợt | Nội dung | Cờ | Giao thức | Golden | Agent-ngày |
|---|---|---|---|---|---|
| 0.9.0 | (a) skin map (1 skin thử) · (b1) nhiệm vụ nối chuỗi | `MAP_SKIN_LIVE` (app) | không đổi | không | 6–8 |
| 0.9.1 | (e) cây trấn phái 3 nghề cũ (chỉ behavior có sẵn) + 12 nhiệm vụ trấn phái | `TALENT_LIVE` (app) | không đổi | không | 9–12 |
| 0.9.2 | (b2) nhiệm vụ co-op | `WorldOptions.coopQuests` | v7 + `coop` | không | 5–7 |
| 0.9.3 | (d1) chọn nhân vật + (d2) đổi nghề | `HERO_PICK_LIVE` (app) | `HeroProfile.lk` tùy chọn | không | 7–9 |
| 0.9.4–0.9.5 | (c) 2 nghề + hệ (dữ liệu → sim sau cờ → vẽ → cân bằng) + cây trấn phái nghề mới | `WorldOptions.elements`, `cls2` | v7 + `cls2` | không | 16–20 |
| 1.0 | Cân bằng tổng 5 nghề × hệ × đội, bật mặc định các cờ app, dọn cờ đã ổn, e2e đủ bộ | — | — | không | 3–4 |

Vì sao thứ tự này: đợt đầu chỉ đụng lớp vẽ/domain (rủi ro thấp, ra sản phẩm nhanh); cây trấn phái trước đổi nghề để lưu theo nghề từ đầu; co-op mới đụng sim nhưng nhỏ và có cờ; 2 nghề + hệ nặng nhất, phụ thuộc vẽ, để sau khi khung (cây, chọn nhân vật) ổn để làm một lần.

## 5. Bảng ước lượng tổng

| Mục | Cỡ | Agent-ngày | Đụng golden? | Rủi ro chính |
|---|---|---|---|---|
| (a) Map tuỳ chọn (skin) | S–M | 3–4 (+1–2 vẽ/skin) | Không | Tải atlas; độ tương phản với trẻ |
| (b1) Nhiệm vụ nối chuỗi | S–M | 3–4 | Không | Lệch dòng RNG `pickQuests` nếu sửa nhánh cũ |
| (b2) Nhiệm vụ co-op | M | 5–7 | Không (cờ `coopQuests`) | Kẹt khi rớt mạng; trễ mạng khi bấm cùng lúc |
| (c) 2 nghề + hệ mới | XL | 16–20 (+vẽ 4 atlas, VFX) | Không (cờ `elements`, không sửa số nghề cũ) | Cân bằng 5 nghề × hệ; vẽ là đường găng; máy/app cũ |
| (d) Chọn nhân vật + nghề tự do | M | 7–9 (+vẽ đầu/bảng màu) | Không | Giả định "một bé một nghề" rải khắp repo |
| (e) Cây trấn phái | L | 9–12 | Không | Phình chỉ số; trẻ khó hiểu cây |
| Cân bằng + phát hành 1.0 | S | 3–4 | Không | e2e chập chờn khi máy tải |
| **Tổng** | | **≈ 46–60** | **0 mục** | |

3 rủi ro lớn nhất: (1) cân bằng 5 nghề × hệ × cây 8 điểm × đội 1–3 — cần bot đo trước khi bật; (2) vẽ (4 atlas nghề mới + đầu nhân vật + bộ skin) là đường găng, code xong trước vẽ sẽ phải chờ; (3) tương thích bản cũ: app cũ dưới SW nhiều ngày — enum đóng (`ClassId`, `SeatBase.weapon`) và `InfoCard.strict()` làm máy cũ từ chối tin/save nếu thêm trường mà không có cờ.

## 6. Câu cần Harry / PO chốt (kèm mặc định đề xuất)

| # | Câu | Mặc định kỹ thuật đề xuất |
|---|---|---|
| Q1 | "Thiết kế map của option ban đầu" là 9 phong cách `Design/StyleExplore` hay bố cục mê cung khác? | Phong cách → skin tileset (chỉ vẽ); bố cục để sau |
| Q2 | "Hệ" là nguyên tố (Lửa/Băng/…) hay hệ phái/nhánh nghề? | Nguyên tố, 4 hệ, khắc chế vòng tròn, sau cờ |
| Q3 | Chọn nhân vật đổi đến mức nào: màu/mặt hay cả dáng người? | D1-a: đầu/bảng màu trên thân nghề |
| Q4 | Đổi nghề: miễn phí? cần nhiệm vụ? | Miễn phí ở làng, giữ điểm cây theo nghề |
| Q5 | 8 điểm có theo mốc (2 điểm mỗi mốc 10/20/30/40)? Tẩy điểm có giá? | 2 điểm/mốc; tẩy miễn phí ở làng |

## 7. Soát kỹ thuật bản PO (Mia)

Chưa có bản nháp `Docs/product/GAMEPLAY-NEXT-PLAN.md` trên `origin/plan/gameplay-next-po` lúc viết (28/12, kiểm bằng `git ls-remote`). Mục này sẽ được ghi ở v1.01 khi Jarvis gửi bản v0.01: mỗi ý tưởng một dòng *khả thi / công sức / rủi ro / đụng golden?*. Không sửa tài liệu của Mia.

## Lịch sử
- v1.00 · 2026-12-28 · Tạo mới: hiện trạng, phương án (a)–(e), ràng buộc, chia đợt 0.9.0 → 1.0, bảng ước lượng, 5 câu chốt; mục Soát bản PO chờ bản v0.01 · (Tech Lead) Ben, K-251228-274
