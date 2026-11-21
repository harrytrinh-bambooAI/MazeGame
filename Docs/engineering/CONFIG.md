# Cấu hình dữ liệu khi chơi thử (không cần build lại)

Mọi con số, tên gọi, cốt truyện của game nằm trong `src/content/data/*.json`. Khi chơi thử, phụ huynh / nhóm kiểm thử
**không sửa các file đó** mà ghi đè bằng một trong hai cách dưới đây, rồi tải lại trang (F5). Game kiểm toàn bộ dữ liệu
sau khi gộp; nếu sai, game **vẫn chạy bằng dữ liệu mặc định** và hiện thông báo lỗi (tên file, đường dẫn trường, id).

| Cách | Ở đâu | Dùng khi |
|---|---|---|
| File `public/config/overrides.json` | Sửa bằng trình soạn thảo bất kỳ (bản build: `dist/config/overrides.json`) | Chỉnh nhiều, lưu lại để dùng chung |
| Bảng trong game | **Cài đặt › Cấu hình dữ liệu (kiểm thử)** — lưu trong trình duyệt (localStorage `mca.contentOverrides.v1`) | Chỉnh nhanh ngay khi đang chơi |

Thứ tự áp: dữ liệu gốc → `overrides.json` → ghi đè trong game (cái sau thắng).

Bản sao **tham khảo** đầy đủ của mọi file (để tra tên trường): `npm run config:export` → `public/config/mac-dinh/<tên>.json`.
Sửa các file trong `mac-dinh/` không có tác dụng.

## 0. File tên gọi — `public/config/ten-goi.json` (đổi tên, không đụng số liệu)

File riêng chỉ chứa **tên hiển thị** (chốt SKILL-01 / NPC-01 ngày 2026-10-24): tên kỹ năng và 6 dạng biến thể (tên tạm), NPC (tên, vai, nhãn dưới tên ở làng — đổi tên NPC thì nhãn người nói trong hội thoại cũng đổi, lời thoại giữ nguyên văn), pet + ngoại hình pet, Ấn kỹ năng, nghề.

- Sửa giá trị `name` / `role` / `label` / `move`, **giữ nguyên `id`**, lưu rồi tải lại trang (F5).
- Thứ tự áp: `ten-goi.json` → `overrides.json` → bảng cấu hình trong game. Lớp sau thắng lớp trước.
- Tạo lại từ dữ liệu gốc: `npm run config:names -- --force` (mất tên đã sửa). Không có `--force` thì giữ file đang có.
- Gõ sai `id` → game dùng dữ liệu mặc định và báo lỗi chỉ rõ chỗ sai.

NPC còn có `npcs.json` (vị trí đứng ở làng `at`, dịch vụ `service`, vùng `region`, điều kiện xuất hiện `requires`) và pet có `pets.json` (tốc độ, vùng sáng, bay/chạy, vị trí so với người chơi) — ghi đè được qua `overrides.json` như mọi file khác.

## 1. Định dạng file ghi đè

```json
{
  "enemies": [{ "id": "moss_wolf", "atk": { "base": 5 } }],
  "progression": { "expCurve": { "a": 60 } }
}
```

Khóa cấp cao = tên file dữ liệu bỏ `.json`: `skills`, `progression`, `items`, `itemization`, `sets`, `enemies`, `combat`,
`story`, `quests`, `shop`, `loot`, `consumables`, `classes`, `regions`, `materials`, `recipes`, `rarities`, `slots`,
`weaponTypes`, `meta`, `levels`. Gõ sai tên → báo lỗi. Khóa cấp cao bắt đầu bằng `_` (`_huong_dan`, `_vi_du`) bị bỏ qua.

## 2. Quy tắc gộp

1. **Mảng mà mọi phần tử có `id`** (skills, items, enemies, sets, story.quests, quests.templates, quests.difficulties,
   loot.consumableDrops, progression.skillBooks.runes…) → **gộp theo id**: chỉ cần ghi `{"id": "...", <trường đổi>}`.
   - id chưa có → **thêm** vào cuối (phải đủ mọi trường bắt buộc).
   - `{"id": "...", "_remove": true}` → **xóa**. Bị chặn nếu id đó còn được nơi khác nhắc tới (vd xóa vùng `forest` khi quái còn ở vùng đó).
2. **Object** (combat, progression, loot, shop, story.npcs, story.dialogues…) → **gộp sâu**: chỉ ghi khóa muốn đổi, các khóa khác giữ nguyên.
   Gộp sâu cả bên trong phần tử mảng: `{"id":"star_shield_intro","params":{"durationMs":3500}}` giữ nguyên `params.frontArcDeg`.
3. **Mảng không có id** (progression.skillUnlocks, progression.passives, progression.speedMilestones, shop.counter,
   story.quests[].steps / stages, classes[].weapons…) → **thay cả mảng**: phải ghi lại toàn bộ.
4. Số, chữ, true/false, null → thay.

## 3. File nào điều khiển gì

| File | Nội dung chính (tên trường thật) |
|---|---|
| `skills` | Kỹ năng: `name`, `desc`, `manaCost`, `cooldownMs`, `castMs`, `unlock` (mốc mở trong progression), `params` (sát thương, bán kính, thời gian… tùy kỹ năng, vd `durationMs`, `frontArcDeg`) |
| `progression` | `maxLevel`; `expCurve {a,b,c}`: EXP từ cấp L lên L+1 = a + b·L + c·L²; `skillUnlocks [{level, unlock, story?}]`: cấp mở kỹ năng; `passives`; `speedMilestones`, `speedBonusPerMilestone`, `speedMaxMultiplier`; `skillBooks`: `tierCost [trang lên bậc 2, bậc 3]`, `tierCdr`, `tierPower`, `pagesPerBook`, `rune {shards, badges}`, `runes` |
| `classes` | Nghề: `name`, `baseStats {hp,mana,atk,def}`, `growth` (tăng mỗi cấp), `baseSpeed` |
| `items` | Mẫu trang bị: `name`, `slot`, `minLevel`, `maxLevel`, `setId`, `craftOnly`, `questOnly` |
| `itemization` | Chỉ số trang bị: `slotStats`, `weaponStats` (`{stat, base, perLevel}`), `affixes` (tên & giá trị thuộc tính phụ), `baseVariance`, `price {base, perLevel, sellRate, craftFeeRate…}` |
| `sets` | Bộ trang bị: `name`, `slots`, `bonuses [{pieces, text, effects}]` |
| `rarities` | Độ hiếm: `name`, `statMultiplier`, `priceMultiplier`, `affixCount` (hệ số phải tăng dần) |
| `enemies` | Quái: `name`, `hp/atk/def/exp {base, perLevel}`, `gold {min, max, perLevel}`, `speed`, `chaseSpeed`, `sightTiles`, `attack {telegraphMs (≥ combat.minTelegraphMs), cooldownMs, …}` |
| `combat` | `hero` (`iframesMs`, `respawnMs`…), `sword`/`hammer`/`ranged.*` (`damageMul`, `windupMs`…), `trap {damagePctMaxHp, warnMs…}`, `chestGold`/`chestExp {base, perLevel}`, `shieldBlock.damageTaken`, `manaRegenPerSec`, `dayNight {dayMs, nightMs, transitionMs, dayRadius, nightRadius, warnMs}` |
| `regions` | Vùng: `name`, `levelRange`, `hasDayNight`, `bossName`, `blurb` |
| `story` | `quests [{id, title, minLevel, prereq, exp, gold, steps, guide, rewardText, stages, grants}]`; `dialogues {<mã NV>: {intro:[{who,text}], outro}}`; `npcs {<mã>: {name, role}}` |
| `quests` | Hợp đồng lặp: `reward {goldShare, expShare, expRate, gold {a,b,c}, pages}`, `difficulties [{id, name, rewardMul, goldMul}]`, `templates [{id, name, goal, hint, variants}]` |
| `shop` | Cửa hàng: `offerCount`, `rarityWeights`, `counter [{consumableId, price}]` (giá quầy) |
| `loot` | Rơi đồ: `sources.<enemy/elite/boss/chest/treasure> {equipChance, rarityWeights, consumableChance}`, `boss {exp, gold, shards, badges…}`, `elite`, `treasure`, `consumableDrops` |
| `consumables` | Bình/vật phẩm dùng: `name`, `effect {type, amount, durationMs}` |
| `recipes`, `materials` | Công thức xưởng (`materials`, `feeRate`) và nguyên liệu |
| `meta` | `contentVersion`, mã bật chế độ kiểm thử |

Game còn tự kiểm chéo (vd `skills[].unlock` phải có trong `progression.skillUnlocks`; kinh tế vàng/giá phải hợp lý). Vi phạm → báo lỗi, dùng mặc định.

## 4. Ví dụ: làm game dễ hơn cho bé nhỏ

```json
{
  "enemies": [
    { "id": "moss_wolf", "atk": { "base": 5, "perLevel": 1.2 }, "hp": { "base": 20 } }
  ],
  "combat": {
    "trap": { "damagePctMaxHp": 0.06 },
    "hero": { "iframesMs": 1500 },
    "dayNight": { "dayMs": 600000, "nightMs": 180000 }
  },
  "progression": {
    "expCurve": { "a": 60, "b": 25, "c": 6 },
    "skillBooks": { "tierCost": [1, 2] }
  },
  "skills": [
    { "id": "star_shield_intro", "name": "Khiên Sao Bé", "manaCost": 5, "params": { "durationMs": 3500 } }
  ],
  "shop": {
    "counter": [
      { "consumableId": "hp_potion", "price": 10 },
      { "consumableId": "mana_potion", "price": 10 },
      { "consumableId": "lantern", "price": 60 },
      { "consumableId": "wind_boots", "price": 80 },
      { "consumableId": "bubble_shield", "price": 90 }
    ]
  }
}
```

- **Quái yếu hơn**: giảm `enemies[].atk.base/perLevel` (công) và `hp.base` (máu) cho từng id quái.
- **Bẫy nhẹ hơn**: `combat.trap.damagePctMaxHp` (0,12 = mất 12% máu tối đa mỗi lần).
- **Lên cấp nhanh hơn**: giảm `progression.expCurve` (a, b, c).
- **Bậc kỹ năng rẻ hơn**: `progression.skillBooks.tierCost` (số trang cho bậc 2, bậc 3).
- **Mở kỹ năng sớm hơn**: ghi lại cả mảng `progression.skillUnlocks` với `level` nhỏ hơn.
- **Ngày dài hơn**: `combat.dayNight.dayMs` (ms; 600000 = 10 phút), đêm ngắn hơn: `nightMs`; tầm nhìn đêm rộng hơn: `nightRadius`.
- **Bình máu rẻ**: `shop.counter` (mảng không có id → ghi lại cả mảng).
- **Đổi chữ nhiệm vụ / cấp yêu cầu**: `{"story": {"quests": [{"id": "MQ01-01", "title": "…", "minLevel": 1}]}}`.

## 5. Bảng cấu hình trong game

**Cài đặt › Cấu hình dữ liệu (kiểm thử)**:

- **Dữ liệu game**: chọn file → xem JSON đang dùng (ô tìm theo id/tên). Bấm một mục trong danh sách để chép `{id, …}` vào
  ô ghi đè, xóa bớt trường không đổi, bấm **Kiểm tra** (báo hợp lệ hoặc lỗi), rồi **Lưu & tải lại**. **Xóa ghi đè file này** /
  **Xóa toàn bộ ghi đè** chỉ xóa ghi đè trong game, không đụng tới `overrides.json`.
- **Dữ liệu nhân vật (JSON)**: chọn nhân vật → JSON gồm `character`, `items`, `stacks` (bình, nguyên liệu, trang sách),
  `grants` (thưởng đã nhận), `sales`, `shops`, `mazes`. Sửa trực tiếp (vd `character.gold`, `character.level`,
  `stacks[].qty`) → **Kiểm tra** → **Lưu** (hỏi xác nhận, tự sao lưu trước khi ghi, rồi tải lại). **Xuất file .json** /
  **Nhập file .json…** để lưu/chép nhân vật sang máy khác. Cùng `character.id` → thay nhân vật đó; id mới → thêm nhân vật.
  Mọi bản ghi phải có `charId` = `character.id`; khóa không được trùng (vd hai dòng `stacks` cùng `key`).

## 6. Tải lại & giới hạn

- Sửa `overrides.json` → **F5**. Game tải file với `cache: no-store` nên không bị bộ nhớ đệm.
- Ghi đè chỉ áp lúc khởi động: phải tải lại trang mới có hiệu lực.
- Nếu `overrides.json` không phải JSON hợp lệ: bỏ qua file đó (vẫn áp ghi đè trong game) và hiện cảnh báo.
- Chỉnh thứ ảnh hưởng nhân vật đã có (vd `classes[].baseStats`, `expCurve`) không viết lại số liệu đã lưu như cấp/EXP hiện tại;
  máu/công được tính lại theo dữ liệu mới.
- Thêm kỹ năng / quái **mới** chỉ có tác dụng nếu `behavior` là khóa mà game đã có (xem các mục sẵn có trong `mac-dinh/`).
- Xóa vật phẩm/quái mà save đang dùng có thể làm hỏng save: nên sửa thuộc tính thay vì xóa.
