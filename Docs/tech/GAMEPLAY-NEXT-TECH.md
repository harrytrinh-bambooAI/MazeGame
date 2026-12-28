Phiên bản: v1.04 · 2026-12-28

# Gameplay kế tiếp (0.9.x → 1.0) · phương án kỹ thuật

Tác giả: (Tech Lead) Ben, TL-1 · thẻ K-251228-274 · nhánh `plan/gameplay-next-tech` (từ `origin/feat/0.4.3` @ 53a6c5a6, 28/12) · **chỉ là phương án, chưa sửa mã.** Phần sản phẩm: (PO) Mia, `Docs/product/GAMEPLAY-NEXT-PLAN.md` (nhánh `plan/gameplay-next-po`, viết song song).

Yêu cầu (Harry 28/12, nguyên văn): "suggest updating game play giúp trẻ thú vị hơn, có thể sử dụng thêm các thiết kế map của option lúc ban đầu làm option customize map. Update thêm nhiệm vụ có sự kết nối, team mate dạng co-op. Plan cho sinh ra 2 class mới, hệ mới, feature mới. Next step cho phép lựa chọn nhân vật và chọn ngành tuỳ ý, không bị trói buộc, kèm theo skill trấn phái của mỗi class, mỗi hệ, skill trấn phái gồm 3-4 skill to kèm theo node nhỏ, total 8 point, cần làm quest riêng để mở skill trấn phái, kèm theo require level để unlock (level 10-20-30-40). Discuss cùng techlead, đưa ra plan và t sẽ review."

Nguồn (đọc 28/12/2026, commit 53a6c5a6): `src/content/schemas.ts`, `src/content/data/{classes,classKit,quests,story,regions,progression}.json`, `src/domain/character/{character,classKit,skills,skillBooks,power}.ts`, `src/domain/records.ts`, `src/storage/{saveBundle,characterBundle}.ts`, `src/sim/{world,hero,quests}.ts`, `src/sim/maze/{generate,params}.ts`, `src/sim/golden/scenarios.ts`, `src/net/protocol.ts`, `src/domain/story/partyStory.ts`, `src/game/scenes/MazeScene.ts`, `src/game/view/{LevelView,ActorView}.ts`, `src/ui/screens.tsx`, `Design/03-ban-do/*`, `Design/StyleExplore/*`, `Design/_kit/{DECISIONS,STYLE}.md`, `Docs/design/CLASS-SKILL-PROPOSAL.md` (mẫu "cờ tắt mặc định" §5), `Docs/platform/PARTY-MAP-PLAN.md`.

Tóm tắt:
- **Tổng ≈ 133–175 agent-ngày** (v1.04: lõi 84–111 + Lối Chơi Bùng Nổ / 7 động cơ / 30 Lối / 9 vũ khí / 38 chiêu ≈ 49–64, mục 8). Lộ trình chung với PO ở **mục 8.4** (thay §4). Lịch sử số: v1.03 lõi 84–111 (Dược Sĩ, bộ đồ hệ, tổ đội 6); v1.02 (c) 22–28; v1.01 cây trấn phái 11–15. G1–G8 + ý PO thêm ≈ 33–45 tính riêng. Chưa tính vẽ.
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

**v1.02 · NEW-CLASS-01 (Harry 28/12): 2 nghề mới là Sát Thủ (hệ Ám) và Người Gọi Thú (hệ Động vật/Sinh vật)**, thay cặp Người Thắp Sáng + Kiếm Sĩ Lướt. Phần chung ở trên (ClassId, `saveVersion 3`, cờ `cls2`, tái dùng 8 loại vũ khí, không sửa số 3 nghề cũ) giữ nguyên. Phần riêng:

**Sát Thủ: tàng hình, lướt sau lưng, đòn hiểm**
- Hero thêm `stealthUntil` (mặc định 0). Chiêu `stealth` (behavior mới) đặt `stealthUntil = time + durationMs`; đánh hoặc trúng đòn thì hết sớm.
- Aggro: trong `World.pickTarget` (`world.ts:554`), bé đang tàng hình bị **bỏ khỏi pool** khi còn bé khác; nếu mọi bé đều tàng hình (kể cả n=1) quái trả về trạng thái **lang thang/đứng canh**, không đuổi. Nhánh mới đặt **trước** `if (pool.length === 1)` nhưng chỉ chạy khi có `stealthUntil > time` → bé nghề cũ/golden không bao giờ vào nhánh.
- Lướt sau lưng: tham số mới `behind: 1` cho `dash` có sẵn: điểm đến = vị trí mục tiêu + 1 ô ngược hướng quái đang nhìn (hướng = vector quái → mục tiêu của nó), kiểm tường bằng `grid.clearPath`; không có chỗ thì lướt thường.
- Đòn hiểm: `backstabMul` — trúng quái từ cung sau (góc > 120° so với hướng quái) hoặc khi đang tàng hình thì ×hệ số, **không dùng RNG** (chí mạng classKit vẫn dùng `rng` như cũ, không đổi).
- Chơi chung: bạn vẫn thấy Sát Thủ (mờ 50 %), chỉ quái bỏ qua; snapshot thêm cờ `st` cho bé (trường tùy chọn, sau `cls2`). Boss: tàng hình chỉ giảm ưu tiên, không mất mục tiêu (tránh boss đứng im) — tham số trong `combat.json`.
- Trẻ em: không "giết lén" về lời thoại/hình — đòn hiểm hiện sao vàng, quái bị đánh văng như mọi nghề.

**Người Gọi Thú: thú triệu hồi đánh cùng**
- Thực thể mới `Summon` trong sim (khung giống `Pet` ở `sim/pet.ts`, đã có di chuyển theo bé, tầm nhìn, bản ghi snapshot `petRec`): `{ kind, ownerSeat, hp?, until, atkMul, ai: 'melee'|'ranged'|'guard' }`, dữ liệu ở `summons.json` (3–4 loài, mỗi hướng trấn phái đổi loài/biến thể).
- AI tất định: chọn quái gần nhất trong tầm (thứ tự uid khi hòa), đi bằng `w.flow`/`clearPath` như pet, đánh bằng đường sát thương có sẵn (đạn/đòn cận chiến của bé, ghi công cho `ownerSeat`). Không gọi `Math.random`; nếu cần ngẫu nhiên thì dùng `world.rng` **chỉ khi có thú** → golden không đổi dòng RNG.
- Va chạm và bị đánh: đợt đầu thú **không làm mục tiêu cho quái** và đi xuyên bé/quái (chỉ chặn tường) → không phải đổi `pickTarget` (đang trả về `Hero`). Thú biến mất khi hết `until` hoặc chủ ngã. Thú "đỡ đòn" (quái nhắm thú) để sau: cần đổi kiểu mục tiêu của quái sang `Hero | Summon` → L riêng.
- Giới hạn: ≤ 2 thú/bé, ≤ 4 thú/ván (tham số `combat.summonCap`, chia theo `partyScale`); chiêu gọi khi đầy thì thay con cũ nhất. Đo hiệu năng `BENCH=1 BENCH_N=3`.
- Đồng bộ: host chạy AI; máy khác chỉ vẽ theo snapshot (danh sách `summons` mới, mã hoá như `pets`). Máy cũ không hiểu `summons` → chỉ cho Gọi Thú vào phòng mà mọi máy có `cls2` (như mục chung). Pet đồng hành vẫn giữ (pet không đánh) → phân biệt rõ hình pet và thú triệu hồi (Designer).

**Hệ Ám và hệ Động vật/Sinh vật trong vòng khắc chế** (sau cờ `elements`, dữ liệu `combat.elements`):
- Vòng 5 của PO (Lửa → Thổ → Kim → Nước → Thực vật → Lửa) giữ nguyên. Đề xuất mặc định: **Ám** và **Động vật** là một cặp ngoài vòng: Ám khắc Ánh Sáng/ngược lại (quái hệ Sáng/Tối của Lâu Đài Nhật Nguyệt), Động vật mạnh với Thực vật và yếu với Lửa. Toàn bộ là bảng số trong content → PO/Harry đổi không cần code.
- Quái chưa gắn hệ → hệ số 1. Cờ tắt → không đọc bảng, không đổi sát thương.

| Đụng (thêm so với phần chung) | `sim/hero.ts` (`stealthUntil`), `sim/world.ts` (`pickTarget`, danh sách `summons`, bước AI), `sim/summon.ts` (mới), `sim/skills.ts` (`stealth`, `summon`, `dash.behind`, `backstabMul`), `sim/enemy.ts` (lang thang khi mất mục tiêu), `sim/netSnapshot.ts` (`summons`, `st`), `content/data/summons.json` (mới), `combat.json` (`summonCap`, `elements` thêm Ám/Động vật), lớp vẽ thú + mờ tàng hình, bot biết tàng hình và gọi thú |
|---|---|
| Ước lượng (v1.02) | **XL: 22–28 agent-ngày**: phần chung (dữ liệu, cân bằng, lưu, mạng, UI) 10–12; Sát Thủ tàng hình + aggro + lướt sau lưng + đòn hiểm M 4–5; thú triệu hồi (thực thể, AI, giới hạn, snapshot) L 6–8; bot + test cân bằng 5 nghề 2–3. Vẽ thêm: 4 atlas nghề + 3–4 loài thú + VFX Ám (ngoài con số) |
| Golden | **Không**, với 3 điều kiện kiểm bằng test: (1) nhánh tàng hình chỉ chạy khi `stealthUntil > time` (golden luôn 0); (2) mảng `summons` rỗng thì bước AI thú không chạy và không gọi `rng`; (3) không đổi thứ tự cập nhật thực thể hiện có (thú cập nhật **sau** pet). Lệnh: `npx vitest run src/sim/golden` + `git diff --stat src/sim/golden` = 0 |
| Rủi ro (v1.02) | Cao: thú triệu hồi là thực thể mới (hiệu năng 3 bé × 2 thú, đồng bộ, cân bằng sát thương thú cộng dồn với pet + Phản Ứng Hệ); tàng hình làm quái "đứng im" khó hiểu với trẻ → cần dấu "?" trên quái; nhánh `pickTarget` là đường nóng của mọi ván → test bảng n = 1/2/3. Phụ thuộc: vẽ thú + Designer bảng phong cách Ám/Động vật (ART-SYNC-01) |

**v1.03 · NEW-CLASS-02 (Harry 28/12): nghề thứ 3 Dược Sĩ, hệ Y dược + Độc dược** (đánh bằng độc: sát thương theo thời gian + làm chậm; y dược tăng sức mạnh/tốc độ/giáp cho đội). Phần chung (ClassId, `saveVersion 3`, `cls2`, tái dùng vũ khí, không sửa số 3 nghề cũ) như trên.

Hiện trạng đọc mã (53a6c5a6):
- **Chưa có độc theo thời gian bám quái.** Quái chỉ có `freezeUntil` (choáng/trói) và vùng chậm `w.slowZones`; chiêu `rain` có lịch đòn `w.strikes` (nhiều đợt cách `intervalMs`) — gần với "mây độc" nhưng là vùng, không bám quái.
- **Chưa có buff sức mạnh/tốc độ có thời hạn cho bé.** Có: `healTeamPct` (hồi cả đội, `skills.ts:51`), khiên `starShieldUntil`/`gearShieldUntil`, `visionBonusUntil`.
- Ném bình: `power_shot` đã có đạn nổ vùng (`aoeRadius`) → dùng lại.

Phương án:
1. **Độc**: đợt đầu "mây độc" = chiêu ghép (`also`, v1.01) `rain` nhiều đợt sát thương nhỏ + `slow_zone` → **không thêm trạng thái**. Độc bám quái thật (đi theo quái khi chạy khỏi vùng): `Enemy.poisonUntil/poisonDmg/poisonNextAt`, trừ máu theo nhịp 500 ms trong bước quái, chỉ chạy khi `poisonUntil > time`; snapshot thêm cờ `pz` (quái ánh xanh lục) sau `cls2`. Hệ Độc dược trong `combat.elements` (sau cờ `elements`).
2. **Buff đội**: `Hero.buff = { atkMul, speedMul, defMul, until }` (mặc định không có). Chiêu `team_buff` (behavior mới) đặt cho mọi bé trong bán kính; trùng thì lấy mạnh nhất, không cộng dồn. Giáp: dùng lại `teamShieldPct` (v1.01) thay vì nhân thủ. **Bẫy đã biết**: tốc độ buff phải vào **cùng công thức tốc độ** mà máy khách dùng để tự đoán bước đi (`party/predict.ts`, bài học NET-LAG-02) — thiếu là giật ở máy khách.
3. **Ném bình**: `power_shot` + `aoeRadius` + `fx: 'potion'`; bình buff ném vào bạn = `team_buff` tâm tại điểm rơi.
4. Chơi chung / máy cũ: chỉ vào phòng mọi máy có `cls2`; buff/độc tính trên host, đi qua snapshot.
5. Golden: **không** — quái/bé mặc định không có độc/buff, nhánh mới chỉ chạy khi `until > time`; không nhân thêm ×1 trên đường cũ (dùng `if`, tránh lệch số thực).

| Ước lượng | **L: 12–15**: phần nghề chung (dữ liệu, kit, cân bằng, UI, cây trấn phái) 6–8; độc bám quái 2–3; buff đội + sửa dự đoán bước đi 3; bot 1 |
|---|---|
| Rủi ro | Buff tốc độ × dự đoán máy khách (giật); độc cộng dồn với Phản Ứng Hệ và nhiều bé (6 bé) → trần sát thương độc mỗi quái |

**v1.03 · ELEM-GEAR-01: bộ trang phục + vũ khí riêng cho 4 hệ mới** (Ám, Sinh Vật, Y dược, Độc dược)
- Hiện có 8 bộ (`sets.json`): 3 bộ nghề (`classAffinity`) + 5 bộ vùng; 12 ô mỗi bộ; màu bậc `setTiers.json` (uncommon/rare/legendary/mythic, `bySet`, `display`).
- Dữ liệu: thêm 4 bộ với trường mới `element` (tùy chọn), `classAffinity` = nghề hợp nhất (Sát Thủ / Gọi Thú / Dược Sĩ×2); mục `bySet` + `display` theo màu hệ (bảng `elementStyles` của ART-SYNC-01). Thưởng bộ: chỉ số thường; "+% sát thương hệ" chỉ có hiệu lực khi cờ `elements` bật.
- Vũ khí: **dùng lại 8 loại sim** (vd Sát Thủ: `sword` song dao; Gọi Thú: `scepter` còi/sáo; Dược Sĩ: `wand` bình ném) với **mẫu đồ mới + icon mới**; clip đánh lấy từ atlas nghề mới (đã tính trong (c)). Không thêm loại vũ khí mới (enum `HeroWeapon`/`SeatBase.weapon` đóng → máy cũ từ chối tin).
- Hình trên người: đồ hiện chỉ đổi icon/balo (bộ nghề có hình riêng ở K-188); không vẽ lại thân theo bộ đồ.
- Chiến lực: tự đúng vì `characterPower` đi qua `characterStats` + thưởng bộ.
- Nơi rơi: thêm vào bảng rơi boss/vùng → đổi phân phối đồ rơi của người chơi (domain, không phải sim) → PO duyệt tỉ lệ.
- Golden: **không** — đồ tham chiếu của golden lấy mẫu theo id cố định `${prefix}_${slot}` (`domain/testing/heroes.ts` `referenceGear`); điều kiện: không đổi mẫu cũ, không thêm thuộc tính phụ vào bảng dùng chung mà `craftItemSpec` đang rút.
- Ước lượng **M: 5–7** (schema + dữ liệu 4 bộ × 12 ô + bậc màu 2–3, bảng rơi 1, test content/ART-SYNC 1, UI balo/bộ 1–2) + vẽ ≈ 52 icon (Designer).

### 2.6 Tổ đội tối đa 6 bé (PARTY-6-01, Harry 28/12)

**Hiện trạng**: `MAX_MEMBERS = 3` ở cả `src/net/protocol.ts` và `tools/relay/core.mjs:14`; `Seat = 0..MAX_MEMBERS−1`; `partyScale` có hàng "1".."3" (`combat.json`); bộ sinh mê cung nhận `MazeParty`; quái nhớ "bit i = đã trúng bé chỗ i".

**Relay + giao thức**
- Relay: sức chứa **theo phòng** (`room.max` 3 hoặc 6, chủ phòng xin khi `create` bằng trường tùy chọn); mặc định 3 → máy cũ và phòng cũ y nguyên. Cần deploy relay mới lên Fly (đổi `core.mjs`) — ngoài thẻ này.
- Giao thức v7, cờ `p6` trong `hello.f`. Máy cũ có `Seat.max(2)` → nhận tin có chỗ 3–5 sẽ **từ chối cả tin** → phòng 6 chỉ cho máy có `p6`; phòng có máy cũ khoá ở 3.
- Xô tốc độ (`rateBurst 600 / rateRefill 500` mỗi kết nối) giữ nguyên nếu input chỉ gửi tới host (dưới).

**Sức tải relay** (gốc: `Docs/platform/RELAY-LOAD.md`, nhánh `feat/k268-relay-load`, đo 28/12 trên Mac M5: 3 người/phòng, ~280 tin ra/s/phòng, ước Fly shared-cpu-1x ≈ 150 phòng ≈ 450 người; hệ số Mac→Fly ×2 chưa kiểm):
| Cách gửi | Tin ra/s mỗi phòng (n người) | n = 3 | n = 6 | Tin/s mỗi người (n=6) | Người tối đa ước trên Fly 1 máy |
|---|---|---|---|---|---|
| Hiện tại: host 20 Hz tới mọi khách + mỗi khách input 60 Hz tới mọi máy | 20(n−1) + 60(n−1)² | 280 | **1600** | 267 | **≈ 150–160** (≈ 26 phòng 6 người) — tăng theo n² |
| Input khách chỉ gửi `to` host | 20(n−1) + 60(n−1) | 160 | 400 | 67 | ≈ 600 (≈ 100 phòng) |
| + gộp 2 input/tin (30 Hz) | 20(n−1) + 30(n−1) | 100 | 250 | 42 | ≈ 900 (chạm trần cấu hình 1000 kết nối) |
- Cách giảm tải (đề xuất, theo thứ tự rẻ → đắt): (1) input khách **chỉ gửi tới host** (khách khác không cần input của nhau — snapshot host đã đủ; phải kiểm `party/predict.ts`/`interp.ts` không đọc input bạn); (2) gộp 2 input một tin; (3) tách máy relay theo vùng / 2 máy Fly (phòng trong bộ nhớ → cần định tuyến theo mã phòng). Số trên là **ước**, phải đo lại bằng script của RELAY-LOAD với 6 người/phòng.

**Sim + máy**
- `partyScale` thêm hàng "4".."6" (máu/số quái, cỡ mê cung, bề rộng lối); hàng 1–3 **không đổi**. Bot đo cân bằng 4–6 bé.
- Snapshot: ~600 B @20 Hz cho 3 bé → ước 1,2–1,6 KB @20 Hz cho 6 bé + thú (≈ 30 KB/s tải về mỗi máy khách; dưới `maxPayload 16 KB`). Host gửi một lần (`to:'all'`), relay nhân bản.
- Thú triệu hồi (v1.02): trần theo ván đổi thành **≤ 6 thú/ván, ≤ 1 thú/bé khi n ≥ 4** (`combat.summonCap` theo hàng `partyScale`).
- Điện thoại host: chạy sim 6 bé + quái nhân theo n + thú; đo `BENCH=1 BENCH_N=6` (bench hiện đo 1 và 3) và đo khung hình trên máy thật thấp nhất; nếu quá tải: host là máy khoẻ nhất (đã có chuyển host) hoặc giảm quái/thú theo hàng 4–6.
- UI: sảnh 6 chỗ, HUD chân dung 6 bạn, chấm bản đồ 6 màu, không cuộn ở 667×375.
- Golden: **không** — hàng `partyScale` 1–3 giữ nguyên; kịch bản đội trong golden ≤ 3 bé; bit chỗ 3–5 chưa bao giờ dùng ở golden.

| Ước lượng | **L: 13–18**: relay + giao thức + test 3–4; partyScale 4–6 + bộ sinh + bot cân bằng 4–6; UI 6 chỗ 3–4; đo tải relay 6 người + bench điện thoại 2–3; e2e 6 máy 1 |
|---|---|
| Rủi ro | Tải relay tăng theo n² nếu không đổi cách gửi input; điện thoại host yếu; cân bằng 6 bé × thú × độc; e2e 6 trình duyệt nặng máy |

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

**Mô hình dữ liệu** (`content/data/talents.json`, zod trong `schemas.ts`) — **sửa ở v1.01 theo TRAN-PHAI-01** (Harry 28/12: 8 điểm là tổng điểm bé TIÊU; cây ≈ 16 nút, nhiều hướng; mỗi hướng trọn 2/3/4/5 điểm tính cả nút nhỏ; nút lớn giá 1 hoặc 3):
```
TalentTree   { id, kind: 'class' | 'element', classId?, element?, budget: 8, branches: TalentBranch[] }
TalentBranch { id, element,                        // mỗi hướng bám đúng MỘT hệ (ART-SYNC-01)
               gate: { level: 10|20|30|40, story?: questId },   // mẫu progression.skillUnlocks
               style: { icon, color, fx, sfx },    // bảng phong cách Designer duyệt (ART-SYNC-01)
               nodes: TalentNode[] }               // 1 nút lớn + 1–3 nút nhỏ
TalentNode   { id, kind: 'major' | 'minor', name, icon,
               cost: number,                       // GIÁ RIÊNG TỪNG NÚT: major ∈ {1,3}, minor = 1
               requires?: nodeId[],                // nút nhỏ cần nút lớn của hướng
               effect: { stats?: {...} | skill?: skillId | mod?: { skill, params } } }
```
- Bất biến (test content, chạy máy): tổng `cost` mỗi hướng ∈ {2,3,4,5}; tổng cả cây > `budget` (≈ 18 > 8 → bé phải chọn); major có `cost` 1|3, minor 1; mỗi nút nhỏ `requires` nút lớn cùng hướng; `node.icon/fx` thuộc họ hình của `branch.element` (ART-SYNC-01, có bảng `elementStyles` trong content để test so).
- Bỏ `maxRank`: mỗi nút mua một lần (giá đã nằm ở `cost`), đơn giản cho trẻ.

**Điểm và khoá** (sửa v1.01)
- Ngân sách cố định **8 điểm tiêu** (`budget`), **không** phát điểm theo cấp (bỏ giả định v1.00 "2 điểm mỗi mốc"). Cái giới hạn ở cấp thấp là **hướng còn khoá**, không phải số điểm: cấp 10 chỉ mở hướng mốc 10 (trọn 2 điểm) → bé tiêu được tối đa 2. Bản PO v0.01 §5.2 còn ghi "2 điểm mỗi mốc" → xem 7.1 #1.
- Mở hướng khi: đủ cấp `gate.level` **và** xong nhiệm vụ `gate.story` → gọi thẳng `unlockReady` hiện có. HUD nhắc bằng `pendingRitual` hiện có.
- Hợp lệ khi mua nút: hướng đã mở, `requires` đã có, tổng `cost` đã tiêu + giá ≤ 8. Hàm thuần `talentSpend(tree, owned, level, flags)` → test bảng.
- Nhiệm vụ trấn phái: `StoryQuest` `kind: 'side'` theo nghề (4 mẫu Gan/Trí/Đội/Lòng của PO, đổi bối cảnh) → dữ liệu, không code sim mới.
- Cây nghề + cây hệ (Q1 của PO): nếu làm cả hai thì **chung một ngân sách 8** hay mỗi cây 8? Đề xuất kỹ thuật: chung 8 (tránh phình chỉ số gấp đôi).
**Lưu**: cờ `tal:<classId|element>:<nodeId>` (theo nghề để đổi nghề không mất). Tẩy điểm = xoá cờ của nghề đó. Không đổi `SAVE_VERSION`; app cũ giữ nguyên cờ khi đồng bộ (chỉ không áp hiệu lực).

**Áp hiệu lực**
- v1.01: phần lớn chiêu lớn mẫu của PO **ghép 2 hành vi** (vd `slow_zone` + `shield`) hoặc cần luật nhỏ mới (lao tới bạn ngã, khiên cho bạn, chia sát thương) → cần (1) chiêu ghép `also: [behavior]` trong sim, (2) 2–3 tham số mới (`dashTo: ally`, `teamShieldPct`, `reviveOnArrive`). Chỉ chạy khi chiêu trấn phái có mặt → golden không đổi; nhưng host bản cũ không hiểu → bắt buộc cờ `tal` trong `hello.f` (host cũ: gỡ chiêu lớn khỏi chỗ đó, nút nhỏ chỉ số vẫn đúng).
- Nút nhỏ: cộng trong `characterStats` (đã nhận `flags`) → **⚡ Chiến lực tự đúng** (`power.ts`) và tự đi vào `SeatBase.stats` (máy của bé tự tính) → chơi chung đúng **kể cả host bản cũ**.
- Chiêu lớn: đưa vào kho chiêu `kitPool`/`kitVault` như một chiêu mở thêm, gắn vào ô K/L/SPACE bằng cờ `kitslot:` hiện có. Chiêu là `SkillDef` thường → đi qua `SkillWire` (`behavior` là chuỗi). Nếu chiêu lớn dùng **behavior mới** thì host bản cũ không chạy được → host gỡ chiêu đó khỏi chỗ của bé khi bé thiếu cờ `tal` trong `hello.f` (hoặc chỉ dùng behavior có sẵn — khuyên cho đợt đầu).
- Sim: không đổi nếu chỉ dùng chỉ số + behavior có sẵn + `params`. Behavior mới (nếu có) đi sau cờ như (c).

**UI**: cây 3–4 cột theo mốc, nút ≥ 44 px, icon trước chữ, trạng thái khoá (🔒 cấp / 📜 nhiệm vụ), nút "Tẩy điểm" ở làng; không cuộn dọc ở 667×375 (cây ngang).

| Đụng | `content/data/talents.json` + `story.json` (nhiệm vụ trấn phái) + `classKit.json` (chiêu lớn), `schemas.ts`, `domain/character/{talents.ts mới, stats.ts, classKit.ts (kitPool), power.ts (test)}`, `ui/` bảng cây, `HudScene` nhắc, `net/protocol.ts` (cờ `tal` chỉ khi có behavior mới) |
|---|---|
| Ước lượng | **L: 11–15** cho 3 nghề cũ (v1.01; mô hình + domain + test 2–3, UI cây 16 nút + nút Gợi ý 3, 12 nhiệm vụ 2–3, chiêu ghép + 3 tham số sim 2–3, 15 chiêu lớn + cân bằng 2–3) ; +2–3 mỗi nghề mới (tính trong c); cây hệ riêng (Q1 b) +6–8 |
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
> v1.04: bảng này đã được thay bằng **lộ trình chung 8.4** (thống nhất với PO v0.04). Giữ bảng dưới để đối chiếu.

| Đợt | Nội dung | Cờ | Giao thức | Golden | Agent-ngày |
|---|---|---|---|---|---|
| 0.9.0 | (a) skin map (1 skin thử) · (b1) nhiệm vụ nối chuỗi | `MAP_SKIN_LIVE` (app) | không đổi | không | 6–8 |
| 0.9.1 | (e) cây trấn phái 3 nghề cũ (16 nút, ngân sách 8, chiêu ghép) + 12 nhiệm vụ trấn phái + G4 nút Gợi ý | `TALENT_LIVE` (app) | v7 + `tal` | không | 11–15 |
| 0.9.2 | (b2) nhiệm vụ co-op | `WorldOptions.coopQuests` | v7 + `coop` | không | 5–7 |
| 0.9.3 | (d1) chọn nhân vật + (d2) đổi nghề | `HERO_PICK_LIVE` (app) | `HeroProfile.lk` tùy chọn | không | 7–9 |
| 0.9.4 | Tổ đội 6 bé (PARTY-6-01): relay sức chứa theo phòng + input chỉ tới host, partyScale 4–6, UI 6 chỗ | `p6` | v7 + `p6` (deploy relay) | không | 13–18 |
| 0.9.5 | (c1) Sát Thủ + hệ Ám + phần chung 2 nghề (ClassId, `saveVersion 3`, `cls2`) + cây trấn phái Sát Thủ | `WorldOptions.elements`, `cls2` | v7 + `cls2` | không | 12–15 |
| 0.9.6 | (c2) Người Gọi Thú + thú triệu hồi + hệ Động vật + cây trấn phái Gọi Thú | `cls2` | v7 (`summons` trong snapshot) | không | 10–13 |
| 0.9.7 | (c3) Dược Sĩ (độc bám quái, buff đội, ném bình) + hệ Y dược/Độc dược + bộ đồ/vũ khí 4 hệ (ELEM-GEAR-01) | `cls2`, `elements` | v7 | không | 17–22 |
| 1.0 | Cân bằng tổng 6 nghề × 1–6 bé × hệ × đội, bật mặc định các cờ app, dọn cờ đã ổn, e2e đủ bộ | — | — | không | 3–4 |

Vì sao thứ tự này: đợt đầu chỉ đụng lớp vẽ/domain (rủi ro thấp, ra sản phẩm nhanh); cây trấn phái trước đổi nghề để lưu theo nghề từ đầu; co-op mới đụng sim nhưng nhỏ và có cờ; 2 nghề + hệ nặng nhất, phụ thuộc vẽ, để sau khi khung (cây, chọn nhân vật) ổn để làm một lần.

## 5. Bảng ước lượng tổng

| Mục | Cỡ | Agent-ngày | Đụng golden? | Rủi ro chính |
|---|---|---|---|---|
| (a) Map tuỳ chọn (skin) | S–M | 3–4 (+1–2 vẽ/skin) | Không | Tải atlas; độ tương phản với trẻ |
| (b1) Nhiệm vụ nối chuỗi | S–M | 3–4 | Không | Lệch dòng RNG `pickQuests` nếu sửa nhánh cũ |
| (b2) Nhiệm vụ co-op | M | 5–7 | Không (cờ `coopQuests`) | Kẹt khi rớt mạng; trễ mạng khi bấm cùng lúc |
| (c) Sát Thủ + Người Gọi Thú + hệ Ám/Động vật (v1.02) | XL | 22–28 (+vẽ 4 atlas, 3–4 loài thú, VFX) | Không (cờ `elements`; tàng hình/thú chỉ chạy khi có) | Thú triệu hồi: thực thể mới (hiệu năng, đồng bộ, cân bằng); `pickTarget` đường nóng; vẽ là đường găng |
| (c3) Dược Sĩ + hệ Y/Độc dược (v1.03) | L | 12–15 | Không | Buff tốc độ × dự đoán máy khách; độc cộng dồn |
| Bộ đồ + vũ khí 4 hệ (v1.03) | M | 5–7 (+≈52 icon) | Không | Phân phối đồ rơi đổi; giữ id mẫu cũ |
| Tổ đội 6 bé (v1.03) | L | 13–18 | Không | Tải relay ∝ n²; điện thoại host; cần deploy relay |
| (d) Chọn nhân vật + nghề tự do | M | 7–9 (+vẽ đầu/bảng màu) | Không | Giả định "một bé một nghề" rải khắp repo |
| (e) Cây trấn phái (v1.01) | L | 11–15 | Không | Phình chỉ số; trẻ khó hiểu cây 16 nút; chiêu ghép cần cờ `tal` |
| Cân bằng + phát hành 1.0 | S | 3–4 | Không | e2e chập chờn khi máy tải |
| **Tổng lõi** | | **≈ 84–111** | **0 mục** | |
| Mục 0 + 0B của PO (v1.04: 7 động cơ, 30 Lối, 9 vũ khí, 38 chiêu) | XL | ≈ 49–64 | Không (`WorldOptions.engines` tắt, không rút `rng`) | Hiệu năng 6 bé × nổ dây chuyền; cân bằng 30 Lối |
| **Tổng (v1.04)** | | **≈ 133–175** | **0 mục** | |
| Ý PO thêm + G1–G8 (mục 7.3) | | ≈ 33–45 | 0 mục (điều kiện: Phòng Thử Chiêu không đặt trong level `village`) | |

3 rủi ro lớn nhất: (1) cân bằng 5 nghề × hệ × cây 8 điểm × đội 1–3 — cần bot đo trước khi bật; (2) vẽ (4 atlas nghề mới + đầu nhân vật + bộ skin) là đường găng, code xong trước vẽ sẽ phải chờ; (3) tương thích bản cũ: app cũ dưới SW nhiều ngày — enum đóng (`ClassId`, `SeatBase.weapon`) và `InfoCard.strict()` làm máy cũ từ chối tin/save nếu thêm trường mà không có cờ.

## 6. Câu cần Harry / PO chốt (kèm mặc định đề xuất)

| # | Câu | Mặc định kỹ thuật đề xuất |
|---|---|---|
| Q1 | "Thiết kế map của option ban đầu" là 9 phong cách `Design/StyleExplore` hay bố cục mê cung khác? | Phong cách → skin tileset (chỉ vẽ); bố cục để sau |
| Q2 | "Hệ" là nguyên tố (Lửa/Băng/…) hay hệ phái/nhánh nghề? | Nguyên tố, 4 hệ, khắc chế vòng tròn, sau cờ |
| Q3 | Chọn nhân vật đổi đến mức nào: màu/mặt hay cả dáng người? | D1-a: đầu/bảng màu trên thân nghề |
| Q4 | Đổi nghề: miễn phí? cần nhiệm vụ? | Miễn phí ở làng, giữ điểm cây theo nghề |
| Q5 | ĐÃ CHỐT TRAN-PHAI-01 (v1.01): 8 điểm là tổng tiêu, giá riêng từng nút. Còn hỏi: cây nghề + cây hệ chung 8 hay mỗi cây 8? Tẩy điểm có giá? | Chung 8; tẩy miễn phí ở làng |

## 7. Soát kỹ thuật bản PO (Mia)

Bản soát: `Docs/product/GAMEPLAY-NEXT-PLAN.md` **v0.01 · 2026-12-28**, đọc từ worktree `plan-po` (chưa commit). Không sửa tài liệu của Mia. Luật Harry 28/12 đã áp: TRAN-PHAI-01, ART-SYNC-01, GAME-BLEND-01 (`.claude/DECISIONS.md`). Cỡ: S ≤ 3 · M 4–7 · L 8–12 · XL > 12 agent-ngày, chưa tính vẽ.

### 7.1 Trả lời 6 câu PO nhờ (§9 của Mia)

| # | Câu | Trả lời kỹ thuật | Cỡ · agent-ngày | Golden |
|---|---|---|---|---|
| 1 | Schema có "hướng", nút lớn giá 3, tổng tiêu ≤ 8; Đồng Lòng (chia sát thương) làm bằng hành vi có sẵn được không | Được: mô hình §2.5 đã sửa (`branches`, `cost` riêng từng nút, `budget: 8`, bất biến 2/3/4/5 kiểm bằng test). **Khác PO**: theo TRAN-PHAI-01 không phát "2 điểm mỗi mốc"; ngân sách 8 cố định, cấp thấp bị giới hạn bằng hướng còn khoá (đề nghị Mia sửa §5.2 dòng "Điểm có"). Đồng Lòng **chia thật** sát thương = luật sim mới (chuyển sát thương sang Hộ vệ) → không có sẵn; rẻ hơn: `teamShieldPct` (bạn trong vùng giảm sát thương, Hộ vệ không gánh) — 1 tham số mới | trong (e); chia thật +2 | Không (chỉ chạy khi chiêu có mặt) |
| 2 | PA-B (classKit trong ván chung) trước 0.9.4? trước 0.9.2? | Mã ở 53a6c5a6 **đã gửi kit qua `SeatSummary.kit`** và chiêu kit qua `kitSkillsFor` (`party/summary.ts:34,45`), World ván chung bật `classKit` (`MazeScene.ts:402`). Ghi CLASS-PARTY-A (27/12) đã cũ so với mã → chỉ cần Jarvis/PO ghi lại quyết định + bot đo đội. Không chặn 0.9.2 (vai hành động) | S · 1 (đo + ghi) | Không |
| 3 | Phản Ứng Hệ: khoá RNG thế nào; có bảng khắc chế vòng không | **Không cần RNG**: mỗi quái nhớ `lastElement` + tick trúng; trúng hệ khác trong 180 tick (3 s) → phản ứng tất định, hiệu ứng dùng lại `slowMul`/`stunMs`/`pushForce`/`healTeamPct`. Cờ `elements` tắt → không đọc trường, không ghi trạng thái. Bảng khắc chế vòng 5 hệ (G2) = dữ liệu `combat.elements.cycle` + hệ số, cùng cờ | F1 M · 4–5 trên nền `elements` | Không (cờ) |
| 4 | Một hệ dùng chung nhiều nghề (Gió ở Xạ thủ và Kiếm Sĩ Lướt) | Được: `classKit.json` đã có `line` (chuỗi) theo từng chiêu; thêm `element` vào `SkillDef` + bảng `lineElement` (line → hệ). Chiêu vẫn theo `classId`, hệ là nhãn chung | S · 1 | Không |
| 5 | Mục 6: Đá Ghép, Thẻ Map, vòng Hệ, Giữ Đèn | Xem bảng 7.3 | — | — |
| 6 | Trần chỉ số nút nhỏ; Phòng Thử Chiêu; Cùng Gia Đình | Trần: `combat.talentCaps` theo chỉ số, kẹp **riêng phần cộng từ cây** trong `characterStats` (không đụng số cũ) — trong (e). Phòng Thử Chiêu: S · 2–3 — đã có `game/skillTrial.ts` (thử phím chưa mở); phòng bù nhìn phải là **level riêng** (`training`), **không** thêm vào level `village` vì golden có kịch bản `village-script`. Cùng Gia Đình: S–M · 2–3 — hệ số nhận sát thương theo chỗ `PartySeat.dmgTakenMul` sau cờ, máy bé tự khai trong `SeatSummary` (trường tùy chọn) | xem cột trái | Không (điều kiện level riêng) |

### 7.2 Từng ý tưởng của PO (§1.1, §3, §4)

| Ý (PO) | Khả thi | Cỡ · agent-ngày | Golden | Ghi chú kỹ thuật / rủi ro |
|---|---|---|---|---|
| #1 Nhiệm vụ đội chia vai | Có | M · 5–7 (= b2) | Không | Vai theo hành động: đúng, không phụ thuộc nghề. Bảng 5 nhiệm vụ dùng bước có sẵn + `together`/`handoff`/`role`. "Tường Đổi Chỗ" cần `anchor` giữ khi người neo rớt mạng → luật hạ dạng một người |
| #2 Map tuỳ chọn (4 bộ) | Có | S–M · 3–4 + vẽ | Không | Mở bằng cờ `boss:<id>` có sẵn: đúng. Chọn theo vùng ở `ui/base.tsx`: đúng chỗ |
| #3 Phản Ứng Hệ | Có, sau `elements` | M · 4–5 | Không | Tất định (7.1 #3). Rủi ro: hiệu ứng chồng → giới hạn 1 phản ứng/quái/2 s |
| #4 Phòng Thử Chiêu | Có | S · 2–3 | Không nếu level riêng | Bù nhìn = quái không đánh, máu hồi đầy |
| #5 Huy hiệu vai | Có | S · 1–2 | Không | Đếm hành động theo chỗ ở host (giả định: cần thêm bộ đếm theo chỗ nếu sim chưa có) |
| #6 Cùng Gia Đình | Có | S–M · 2–3 | Không (cờ) | Cần PO chốt ai bật (đội trưởng) — không đọc tuổi (không dữ liệu cá nhân) |
| #7 Phòng Đố Vui | Có | S · 2 | Không | Dữ liệu: bước `rotate`/`sequence`/`light` có sẵn, mẫu mới id mới |
| #8 Boss chia vai mọi vùng | Có | L · 8–10 | Không nếu sau cờ ván chung | Mỗi boss một mẫu `partyPatterns`; bot đo từng boss |
| #9 Căn Nhà Đom Đóm | Có | M · 5–6 | Không | Lưu cờ/bản ghi trang trí; vẽ nhiều |
| #10 Pet đi nhặt | Có | M · 4 | Không (cờ) | Pet là thực thể sim → sau cờ; loại trừ vật nhiệm vụ |
| #11 Truyện tranh theo chặng | Có | S code · 1 + vẽ L | Không | Chỉ UI + cờ mốc |
| N1 Người Thắp Sáng | **Thay bằng Sát Thủ (v1.02, NEW-CLASS-01)** | — | — | Xem §2.3 v1.02 |
| N2 Kiếm Sĩ Lướt | **Thay bằng Người Gọi Thú (v1.02, NEW-CLASS-01)** | — | — | Xem §2.3 v1.02; trước đây PO xếp Gọi Thú rủi ro C vì thực thể mới — đúng, nay là phần nặng nhất của (c) |
| H1 Ánh Sáng | Không còn là hệ của nghề mới (v1.02) | — | — | Hệ mới là Ám + Động vật/Sinh vật; Ánh Sáng chỉ còn là hệ quái (cặp với Ám) |
| §4 Chọn bé + đổi nghề | Có | M · 7–9 (= d) | Không | "Tủ đồ nghề" (mặc lại bộ cũ khi đổi nghề) là phần mới so với v1.00: +1 (cờ `wardrobe:<classId>:<slot>:<itemId>` hoặc bản ghi) |

### 7.3 Mục 6 của PO: G1–G8 (GAME-BLEND-01 — chưa có ước tính ở v0.01)

| # | Ý | Khả thi | Cỡ · agent-ngày | Golden | Cách làm / rủi ro |
|---|---|---|---|---|---|
| G1 | Nghề = Môn Phái (Sư Phụ NPC, huy hiệu) | Có | S · 2–3 + vẽ NPC | Không | `npcs.json` thêm 5 NPC (giá trị `service` mới `school`), huy hiệu = icon; nhiệm vụ nhập môn = dữ liệu. Thêm NPC vào làng **đổi level `village`** nếu NPC đứng trong sim → đặt NPC ở lớp vẽ làng như NPC hiện có (kiểm golden `village-script`) |
| G2 | Vòng Hệ tương sinh khắc bằng màu | Có, sau `elements` | S · 2–3 (trên c) | Không (cờ) | `combat.elements.cycle` + `enemies.element?`; viền màu quái ở lớp vẽ. Hệ phụ (Gió/Sét/Ánh Sáng) ngoài vòng = hệ số 1 |
| G3 | Chuỗi NPC + mở trấn phái bằng nhiệm vụ | Có | 0 thêm | Không | = (b1) + nhiệm vụ của (e) |
| G4 | Cây nhiều hướng + nút Gợi ý | Có | S · 1 (trên e) | Không | Gợi ý = `presets[]` theo vai trong `talents.json`, áp bằng cùng hàm `talentSpend` |
| G5 | Đá Ghép Chiêu | Có, **nên gộp với Ấn** | M · 5–7 | Không | Ấn hiện tại đã là "gắn vào chiêu, cộng/nhân `params`" (`skillBooks.ts` `applySkillProgress`, cờ `skillrune:`). Đá = mở rộng Ấn: ô đá mọi bậc, nhiều loại. Đá Đôi = `count` (chỉ `power_shot`), Đá Nảy = `bounces` (chỉ `bounce_shot`), Đá Rộng = `radius`/`aoeRadius` → cần bảng "đá hợp hành vi nào". **Đá Lửa (cháy theo thời gian) = trạng thái mới trong sim** → để sau, sau cờ. Ưu điểm: `SkillWire.params` đã đi qua mạng → host bản cũ vẫn áp đúng các đá chỉ đổi tham số. Rủi ro: 2 hệ thống trùng (Ấn + Đá) → PO chọn gộp |
| G6 | Thẻ Map biến tấu | Có | M · 4–6 | Không (cờ) | Thẻ = hệ số lúc chạy trong `WorldOptions.mapCards` (máu/cỡ quái, tầm nhìn), **không** đổi bộ sinh mê cung (máy khách sinh mê cung từ seed → lệch). "Nhiều Đom Đóm" = hệ số thưởng ở lớp app, không thêm vật sim. Ván chung: host gửi thẻ trong `start.g` (trường tùy chọn) + cờ `card` trong `hello.f` |
| G7 | Vai đội rõ + chiêu cuối theo cấp | Có | S · 2 | Không | Icon vai ở sảnh/HUD; chiêu cuối = chiêu lớn của (e). Không ép đội hình |
| G8 | Chế độ Giữ Đèn (không PvP) | Có nhưng lớn | L · 9–12 | Không (level mới + cờ) | Mới: thực thể Đèn có máu, quái **nhắm Đèn** (AI mới), đợt quái theo nhịp, điều kiện thua, snapshot máu Đèn, cờ `lamp` trong `hello.f`. Dùng lại `spawner`/`elite`. Đề xuất **sau 1.0** (đợt 1.1), không đưa vào 1.0 |
| — | ART-SYNC-01 (skin/icon/hiệu ứng/hệ/thuộc tính đồng bộ) | Có | S · 1–2 | Không | Kiểm bằng máy: bảng `elementStyles` (màu, họ icon, họ fx) trong content + test: mọi chiêu/nút/đá có `element` thì `fx`/`icon` thuộc họ của hệ đó. Bắt được lỗi kiểu H-26 (icon đá, hiệu ứng búa sấm) trước khi phát hành |

Tổng mục 7.3 + ý PO thêm (#4–#11 trừ #1–#3, F1, tủ đồ, ART-SYNC): **≈ 33–45 agent-ngày** (G1 2–3, G2 2–3, G4 1, G5 5–7, G6 4–6, G7 2, G8 9–12, F1 4–5, #4 2–3, #5 1–2, #6 2–3, #7 2; tủ đồ 1; ART-SYNC 1–2; chưa gồm #8–#11). Golden: 0 mục, với điều kiện Phòng Thử Chiêu và NPC Sư Phụ không thêm vật vào level `village` của sim.

### 7.4 Lộ trình của PO (§7): góp ý

- Đồng ý thứ tự 0.9.0 → 1.0. Sửa: 0.9.1 cần **giao thức v7 + cờ `tal`** (chiêu lớn ghép hành vi), không phải "không đổi giao thức"; ước 11–15 thay 9–12.
- G8 Giữ Đèn chuyển **sau 1.0** (L, AI mới); G5 Đá Ghép làm ở 0.9.5–1.0 chỉ với đá đổi tham số (gộp Ấn), Đá Lửa sau 1.0.
- 52 nhiệm vụ Thử Luyện (Q1 b): dữ liệu 4 mẫu → ≈ 5–6 agent-ngày nội dung + thoại; khuyên Q1 (a) như PO.
- Lệnh kiểm mỗi thẻ giữ như §3: `npx vitest run src/sim/golden`, `git diff --stat src/sim/golden` = 0, `node tools/check-boundaries.mjs`.

## 8. Soát v0.04 của PO (Mục 0 Lối Chơi Bùng Nổ, Mục 0B vũ khí + chiêu, lộ trình)

Bản soát: `Docs/product/GAMEPLAY-NEXT-PLAN.md` **v0.04 · 2026-12-28** (Mia, chưa commit, đọc từ worktree `plan-po`). Không sửa bên Mia. Mã đối chiếu: 53a6c5a6.

### 8.1 Trả lời từng ⚑

| ⚑ (PO) | Trả lời | Ghi chú kỹ thuật |
|---|---|---|
| Trần hiệu ứng ≤ 60 hạt, gộp "×N", hạ chi tiết theo máy | **Đồng ý** | Hoàn toàn ở lớp vẽ (`src/game/view`); sim không biết trần hạt. Gộp số sát thương theo quái mỗi 250 ms. Giảm chuyển động: bỏ nhấp nháy, giữ cỡ |
| Tất định: chọn mục tiêu theo id quái + RNG World | **Đồng ý theo id, nhưng đề xuất KHÔNG dùng RNG** kể cả khi cờ bật | Chọn theo (khoảng cách, `uid`) — đủ "bất ngờ" với bé mà không đụng dòng `rng` (chí mạng classKit đang dùng `rng`; thêm lần rút sẽ làm lệch mọi ván so với bản không có cỗ máy → khó đo cân bằng). Không `Math.random`/`Date.now` (check-boundaries) |
| Chống vòng lặp: ≤ 8 kích hoạt/tick, ≤ 64/s/bé | **Đồng ý, đổi "cắt" thành "hàng đợi"** | Mỗi kích hoạt **xếp hàng**, không gọi đệ quy → không thể lặp vô hạn trong một tick. Mỗi tick xử ≤ 8/bé (≤ 48/tick cả đội 6); phần dư **dời sang tick sau, không mất** → bé vẫn thấy "không giới hạn", chỉ lan chậm hơn vài khung. Ghép chéo hai cỗ máy (combo 0.6): mỗi kích hoạt mang `depth`, ≤ 4 tầng chéo |
| Mạng: 1 gói sự kiện gộp (tâm, số lần, hạt giống) | **Đồng ý gộp, bỏ "hạt giống"** | Sự kiện sim đã đi kèm tin `snap` (`ev`, `party/link.ts:305`) → không thêm tin. Mỗi bé mỗi tick tối đa 1 sự kiện `eng` {loại, ≤ 8 toạ độ, tổng số}. Máy khách là World phản chiếu, **không chạy lại** sim → không cần hạt giống. Máy cũ: cờ `eng` trong `hello.f` (máy cũ trong phòng → tắt cỗ máy cả ván, như PO) |
| Hiệu năng: 60 s × 6 bé × T4, ≥ 30 fps máy thấp | **Đồng ý, thêm ngân sách sim** | Ngân sách host: bước cỗ máy ≤ 2 ms/tick ở 6 bé. Tìm quái gần bằng lưới ô (bucket) thay vì quét mọi quái. Đo: `BENCH=1 BENCH_N=6` + kịch bản bench mới "T4 × 6" (ngoài golden), và khung hình máy thật thấp nhất |
| Cờ `engineLive` (app) + `eng` | **Đồng ý, thêm cờ sim** | Cần `WorldOptions.engines` (mặc định tắt) — cờ app không đủ vì sim phải biết; golden không truyền → không có cỗ máy |
| 0B.1: 9 vũ khí loại RIÊNG | **Khả thi, đắt hơn tái dùng** | Nới `HeroWeapon` (`sim/hero.ts:10`), `SeatBase.weapon` (`net/protocol.ts:44`), `weaponTypes.json`, `RANGED_WEAPONS`; đánh thường mới cho 3 kiểu thật sự mới (3 nhát liên hoàn, ném vòng cung nổ, "3 đòn gọi 1 thú"); 6 kiểu còn lại ghép từ đường cũ (kiếm/búa/súng/quyền trượng + `count`/`bounces`/`rootMs`). Clip nằm trong atlas nghề mới (mỗi nghề 3 vũ khí × 2 giới). Sau `cls2` |
| 0B.3: "dòng ngoại" học chéo, tối đa 1 ô | **Khả thi** | `classKit.json` thêm `crossLines` (dòng chiêu theo hệ, không theo nghề, `level` 30/50, `unlock.story`); luật "≤ 1 chiêu ngoại trong 3 ô" kiểm ở `kitSlotsAfter` |

### 8.2 Kiến trúc 7 động cơ dạng dữ liệu

```
content/data/engines.json   Lối { id, classId, element, engine: 'spread'|'stack'|'chain'|'clone'|'bless'|'refund'|'charge',
                                  tiers: [T0..T4] { skill?, params: { jumps, growMul, decay, cap, threshold, burstMul, … } },
                                  mastery: { perStar: { jumps?, cap?, … }, earlyT4Stars: 4 } }
src/sim/engines/            registerEngine(kind, { onHit?, onKill?, onCast?, onTick? })  — mẫu registerSkill/registerQuestLogic
```
- **Móc vào sim** ở 4 chỗ đã có: `hitEnemy` (`world.ts:1597`), đoạn hạ quái (`enemyDefeated`, `world.ts:1635`), lúc tung chiêu, cuối bước tick. Mỗi móc là `if (this.engines) …` — cờ tắt thì `engines = null`, không vào nhánh, không cấp bộ nhớ.
- **Trạng thái**: theo quái chỉ khi dùng (`e.eng?: { stacks[seat], poison… }`); theo bé (`charge`, `bless`); hàng đợi kích hoạt `{ seat, kind, target uid, depth, power }`.
- **7 động cơ = 7 hàm nhỏ trên cùng hàng đợi**: LAN (nhảy tới quái gần chưa trúng, ×growMul, giảm `decay`), TÍCH (cộng lớp, đủ `threshold` → nổ vùng), CHUỖI (kích chiêu khác của chính bé/bạn — xếp hàng, không gọi thẳng), NHÂN BẢN (đẻ thực thể con: dùng `Summon` của v1.02, trần riêng), PHƯỚC (buff chồng — dùng `Hero.buff` của v1.03, trần ×2 ở 3 bạn / ×2,5 ở 6), HỒI TIẾP (hạ quái → giảm `cooldownUntil`/hồi mana, trần mỗi giây), DỒN (tích từ đòn nhận/gây, xả khi tung chiêu).
- **Giáp Cỗ Máy**: mọi sát thương từ cỗ máy gắn `mods.engine = true`; quái boss/tinh anh có xô 60 tick: tổng ≤ X% máu tối đa, dư → bộ đếm vỡ giáp → choáng ngắn + sự kiện nổ. Tất định.
- **Độ Thuần Thục ⭐**: sim chỉ **đếm** kích hoạt theo bé (trả về trong kết quả ván); domain cộng có trần mỗi ván, lưu cờ `mastery:<classId>:<lối>:<sao>` (cờ là `true`, mức nằm trong khoá → sống qua app cũ). Phòng Thử Chiêu không ghi.
- **6 bé × nổ dây chuyền**: trần 8/tick/bé + 48/tick cả ván + trần thực thể NHÂN BẢN (≤ 4/bé, ≤ 16/ván, chung trần với thú v1.02) + lưới ô tìm quái. Băng thông: `eng` ≤ ~100 B/bé/tick lúc đỉnh → 6 bé ≈ 12 KB/s thêm vào snap — chấp nhận được; đo lại cùng RELAY-LOAD 6 người.
- **Golden: không** — golden không truyền `engines` → mọi móc là nhánh chết; không rút `rng`; vũ khí mới chỉ thêm giá trị enum. Lệnh: `npx vitest run src/sim/golden` + `git diff --stat src/sim/golden` = 0.

### 8.3 Ước lượng Mục 0 + 0B

| Phần | Cỡ | Agent-ngày | Golden | Ghi chú |
|---|---|---|---|---|
| Khung cỗ máy (hàng đợi, trần, móc, `WorldOptions.engines`, sự kiện gộp, cờ `eng`) | M | 5–6 | Không | Làm trước mọi động cơ |
| 7 động cơ: LAN 1,5 · TÍCH 1,5 · CHUỖI 2 · NHÂN BẢN 3 · PHƯỚC 1,5 · HỒI TIẾP 1 · DỒN 1,5 | L | 12 | Không | NHÂN BẢN cần `Summon` (v1.02), PHƯỚC cần `Hero.buff` (v1.03) |
| Giáp Cỗ Máy | S | 2 | Không | |
| Độ Thuần Thục ⭐ (đếm sim + domain + UI sao) | S | 2–3 | Không | |
| Vẽ gộp hạt / "×N" / đồng hồ cỗ máy | S–M | 3–4 | Không | lớp game |
| Bench + bot đo Lối × cấp × số bé | S–M | 3–4 | Không | bench ngoài golden |
| **Cộng 7 động cơ** | **XL** | **27–31** | | |
| 30 Lối (dữ liệu T0–T4, tham số, bot cân bằng) | L | 12–17 | Không | Thay phần "chiêu lớn" của (e) → trừ ~3 trùng |
| 9 vũ khí riêng (enum, giao thức, 3 đánh thường mới, ghép 6 kiểu, mẫu đồ, nối clip) | L | 9–12 | Không | + vẽ 9 bộ clip × 2 giới (Designer) |
| 38 chiêu (30 kho + 8 học chéo, dạng a/b/c theo vũ khí ≈ 90 dòng, `crossLines`) | L | 10–13 | Không | trùng ~6 với "dữ liệu kit" trong (c) |
| **Cộng Mục 0 + 0B (đã trừ trùng ≈ 9)** | **XL** | **≈ 49–64** | **0 mục** | |

Tổng mới: **lõi 84–111 + Mục 0/0B 49–64 ≈ 133–175 agent-ngày** (chưa vẽ; G1–G8 và ý thêm 33–45 vẫn tính riêng).

### 8.4 Lộ trình chung (thay bảng §4 và bảng §7 của Mia)

| Đợt | Nội dung | Cờ / giao thức | Agent-ngày | Khác Mia ở đâu · vì sao |
|---|---|---|---|---|
| 0.9.0 | Skin map (Neon + 3 bộ) · chuỗi Lời Nhắn L1–L5 | `MAP_SKIN_LIVE` · không đổi | 6–8 | Giống |
| 0.9.1 | Khung cỗ máy + cây trấn phái (ngân sách 8, tầng T0–T4, ⭐) + động cơ **LAN, TÍCH** + **1 Lối mỗi nghề cũ** (3 Lối) + nhiệm vụ Thử Luyện | `TALENT_LIVE`, `WorldOptions.engines` · v7 + `tal`, `eng` | 20–25 | Mia: LAN/TÍCH/CHUỖI + 2 Lối/nghề trong 9–12 ngày → **không vừa**. CHUỖI dời sang 0.9.2 vì cần chặn vòng lặp chéo kiểm kỹ; 1 Lối/nghề để có showcase sớm |
| 0.9.2 | Nhiệm vụ đội (Rừng, Mỏ) + huy hiệu · **CHUỖI, PHƯỚC** (+ `Hero.buff`) + Lối thứ 2 mỗi nghề cũ · tổ 6 bé **pha 1** (làng/sảnh/HUD/mời; relay sức chứa theo phòng + input chỉ tới host) | `coopQuests`, `p6` · v7 + `coop`, `p6` · **deploy relay** | 18–23 | Đồng ý tách 6 bé 2 pha như Mia; nhắc: pha 1 đã cần deploy relay + đổi cách gửi input (tải ∝ n²) |
| 0.9.3 | Chọn bé + đổi nghề, Bệ Đổi Nghề, Tủ đồ nghề, Phòng Thử Chiêu (level riêng, không đụng `village`) · **HỒI TIẾP, DỒN** | `HERO_PICK_LIVE` | 12–15 | Mia đặt HỒI TIẾP/DỒN/NHÂN BẢN ở 0.9.3; NHÂN BẢN dời sang 0.9.6 vì cần thực thể thú |
| 0.9.4 | **Sát Thủ** + hệ Ám + 3 vũ khí riêng + 10 chiêu + bộ đồ Ám + 3 Lối · vòng khắc chế (`elements`) | `cls2`, `elements` | 20–25 | Giống thứ tự Mia; thêm số |
| 0.9.5 | **Dược Sĩ** + Y/Độc dược + 3 vũ khí + 10 chiêu + 2 bộ đồ + 3 Lối · Phản Ứng Hệ (nếu duyệt) | `cls2`, `elements` | 20–25 | **Theo Mia** (đổi so với v1.03 của tôi): `Hero.buff` đã có từ 0.9.2 nên Dược Sĩ rẻ hơn Gọi Thú |
| 0.9.6 | **Người Gọi Thú** + Sinh Vật + 3 vũ khí + 10 chiêu + bộ đồ + 3 Lối · `Summon` + động cơ **NHÂN BẢN** · 8 chiêu học chéo | `cls2` | 22–28 | NHÂN BẢN đi cùng thực thể thú (dùng chung) |
| 0.9.7 | Ván 4–6 bé (`partyScale` 4–6, nhiệm vụ đội 4–6 vai) · Giáp Cỗ Máy · bench 6 bé × T4 | `p6` | 14–18 | Mia để ở 1.0; tách ra để 1.0 chỉ còn cân bằng — 1.0 của Mia quá nặng |
| 0.9.8 | Điền đủ 30 Lối + combo đội 6 bé | — | 8–12 | Mia gộp vào 1.0 |
| 1.0.0 | Cân bằng 6 nghề × 11 hệ × 1–6 bé, bật mặc định cờ app, e2e đủ bộ | — | 4–6 | Chỉ cân bằng + phát hành |
| Sau 1.0 | G8 Giữ Đèn (L 9–12), Đá Lửa (trạng thái cháy), cây hệ riêng (Q1 b), Cơ Thủ, Boss chia vai mọi vùng | — | — | Mia để G8 ở 1.0: dời vì AI mới (quái nhắm Đèn) |

Cộng các đợt ≈ 144–185 agent-ngày (gồm một phần G1/G4/G7 đi kèm). Mọi đợt: 0 mục đụng golden; lệnh kiểm mỗi thẻ như §3.

## Lịch sử
- v1.04 · 2026-12-28 · Mục 8 soát PO v0.04: trả lời 8 ⚑ (không rút RNG, hàng đợi thay cắt, bỏ hạt giống, thêm `WorldOptions.engines`), kiến trúc 7 động cơ dạng dữ liệu, ước Mục 0 + 0B ≈ 49–64, lộ trình chung 0.9.0 → 1.0 (khác PO: CHUỖI → 0.9.2, NHÂN BẢN → 0.9.6, ván 4–6 + 30 Lối tách khỏi 1.0, G8 sau 1.0); tổng 133–175 · (Tech Lead) Ben
- v1.03 · 2026-12-28 · NEW-CLASS-02 Dược Sĩ (độc bám quái, buff đội, ném bình; chưa có trạng thái độc/buff trong sim); ELEM-GEAR-01 bộ đồ + vũ khí 4 hệ (dùng lại 8 loại vũ khí); PARTY-6-01 tổ đội 6 bé (§2.6: relay theo phòng, tải ∝ n², ước Fly ≈150 người nếu giữ cách gửi cũ / ≈600 nếu input chỉ tới host); lõi 54–71 → 84–111; lộ trình 0.9.4 tổ đội 6, 0.9.5–0.9.7 ba nghề · (Tech Lead) Ben
- v1.02 · 2026-12-28 · NEW-CLASS-01: (c) đổi sang Sát Thủ (tàng hình, aggro, lướt sau lưng, đòn hiểm) + Người Gọi Thú (thực thể thú triệu hồi, AI tất định, giới hạn, snapshot, cờ `cls2`) + hệ Ám/Động vật sau cờ `elements`; (c) 16–20 → 22–28, lõi 48–63 → 54–71; tách đợt 0.9.4 / 0.9.5–0.9.6 · (Tech Lead) Ben
- v1.01 · 2026-12-28 · Mục 7 soát bản PO v0.01 (Mia, K-251228-273): khả thi/cỡ/agent-ngày/golden cho 11 ý, nghề, hệ, F1, G1–G8 và 6 câu §9; sửa mô hình cây trấn phái theo TRAN-PHAI-01 (ngân sách 8 cố định, giá riêng từng nút, hướng, bảng phong cách ART-SYNC-01); (e) 9–12 → 11–15; bảng tổng thêm dòng G1–G8 · (Tech Lead) Ben
- v1.00 · 2026-12-28 · Tạo mới: hiện trạng, phương án (a)–(e), ràng buộc, chia đợt 0.9.0 → 1.0, bảng ước lượng, 5 câu chốt; mục Soát bản PO chờ bản v0.01 · (Tech Lead) Ben, K-251228-274
