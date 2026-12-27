Phiên bản: v1.01 · 2026-12-27

# Thiết kế lại icon (IN-38): kiểm kê, chuẩn, lô 1, kế hoạch

Thẻ K-251227-129 · (Designer) Dom · nguồn: lời Harry 27/12 ("không dùng icon có sẵn — emoji, icon cũ — nữa; vẽ lại đẹp hơn, hợp phong cách game"), code `feat/0.4.3` HEAD `df9bd48`, mẫu gần nhất `Docs/design/CLASS-KIT-ICONS.md` v1.00.

## 1. Kiểm kê

### 1.1 Số liệu (đếm bằng script, 27/12)
| Nguồn | Số | Tình trạng |
|---|---|---|
| Emoji / ký hiệu Unicode trong `src/ui`, `src/game`, `src/app` | **170 ký hiệu**, 757 lần dùng | Thay dần (bảng 1.2 + phụ lục A). Mũi tên chữ (→ ✓ ✖ ★ ↑ ↓) dùng trong câu thì giữ dạng chữ, chỉ thay khi đứng một mình như icon. |
| Atlas `icons_ui` (cũ 28 khung) | 28 | Đã vẽ theo chuẩn anh hùng (DES-ICON-01). **Giữ**: `close`, `lock`, `settings`, `hud_pause` đáp ứng mục "nút đóng/khóa/cài đặt/tạm dừng" của lô 1 → Dev chỉ cần nối thay emoji ✖ 🔒 ⚙ ⏸. |
| Atlas `icons_core` | 17 | Vẽ sớm (0.1–0.3), nét mảnh hơn, không quầng. Vẽ lại ở lô 3 (`coin`, `heart`, `mana`, `exp`, `key_leaf`, `potion_*`, `rarity_*`, `quest_marker`, `return_scroll`). |
| Atlas `icons_items` | 102 | Ảnh vật phẩm (đồ, nguyên liệu) — là nội dung, không phải icon chức năng. Giữ. |
| Atlas `icons_skills` | 53 | Icon chiêu 0.7.0 — chuẩn mẫu. Giữ. |
| Atlas `icons_portraits` | 6 | Chân dung. Giữ. |
| **Lô 1 mới** | **18** | Đã vẽ, đã vào atlas `icons_ui` (tổng 46 khung). |

### 1.2 Bảng thay (id · chỗ dùng · hiện là gì · thay bằng gì)
Khung = `icons_ui/<id>` trừ khi ghi atlas khác. **Lô** 1 = đã vẽ lần này, "có" = khung đã có sẵn đúng chuẩn, 2/3 = lô sau.

| Nhóm | Chỗ dùng (tệp) | Hiện | Thay bằng | Lô |
|---|---|---|---|---|
| Thanh công cụ Balo | `base.tsx` `bag-sort` | 🕒 ↓ | `tb_sort` | 1 |
| | `base.tsx` `bag-quicksell`, `autosellSettings.tsx` tiêu đề | 💰 | `tb_quicksell` | 1 |
| | `base.tsx` `equip-best`, `App.ts` toast tự mặc | 🧥 ✨ | `tb_autoequip` | 1 |
| So Chiến lực | `base.tsx` ô đồ, khung chi tiết, `screens.tsx` | ↑ ↓ ▲ ▼ (đỏ/xanh) | `cmp_up` · `cmp_down` · `cmp_same` | 1 |
| Chiến lực | `base.tsx`, `charPanel.tsx`, `paperDoll.tsx`, `petDetail.tsx`, `HudScene.ts` | ⚡ | `stat_power` | 1 |
| Nhóm Balo (`GROUP_ICON`) | `base.tsx` d.306 | ⚔️ 🧪 📖 🪵 ⭐ 🧾 | `bag_gear` `bag_potion` `bag_book` `bag_material` `bag_favorite` `bag_history` | 1 |
| Túi vàng | `base.tsx`, `journeys.tsx`, `autosellSettings.tsx` | 💰 | `cur_goldbag` (đồng xu lẻ: `icons_core/coin`) | 1 |
| Đồng xu thưởng | `station.tsx`, `victory.tsx`, `trade.tsx` | 🪙 (xám) | `icons_core/coin` (đang có) | có |
| Chức năng NPC (`npcIcons.ts`) | làng, minimap, bản đồ | 🛒 🔨 ❗ (board, region) | `npc_shop` `npc_smith` `npc_quest` | 1 |
| | `HudScene.ts` NPC đang nói | 🙂 😊 | `npc_talk` | 1 |
| | `npcIcons.ts` help / bag / pet | ❓ 🎒 🐾 | `help` · `bag` · `pet` (đang có) | có |
| Đóng / khoá / cài đặt / tạm dừng | `closeX.tsx`, `base.tsx`, `journeys.tsx`, `lobby*.tsx`, `kitVault.tsx`… | ✖ ✕ 🔒 ⚙ ⏸ | `close` · `lock` · `settings` · `hud_pause` | có |
| Mở khoá | `charPanel.tsx`, `journeys.tsx`, `lobby.tsx` | 🔓 | `unlock` | 2 |
| Âm thanh / đọc to | `readAloud.tsx`, `parentCorner.tsx`, `accountId.tsx`, `skillPopup.tsx` | 🔊 🔇 | `sound_on` · `sound_off` (đang có) | có |
| Đọc / sách hướng dẫn | `coach.tsx`, thẻ hướng dẫn | 📖 | `read` | 2 |
| Đồng ý | thẻ hướng dẫn, `parentCorner.tsx`, `bossPick.tsx` | ✅ ✔ | `ok` (đang có) | có |
| Học chơi / trợ giúp | `screens.tsx` Pause, `charPanel.tsx`, `coach.tsx` | ❓ (đỏ) | `help_q` | 2 |
| Về làng | `victory.tsx`, `restNudge.tsx`, `screens.tsx`, `collection.tsx` | 🏡 🏠 | `base` (đang có) | có |
| Chơi tiếp / lại | `victory.tsx`, `journeys.tsx`, `parentCorner.tsx` | ▶ ⏯ 🔁 🔄 | `play` · `replay` | 2 |
| Hành trình | `journeys.tsx` | 🏁 🏰 🎲 💰 🎁 👑 💡 📜 💀 🌀 🎓 | `race` `castle` `maze_new` `cur_goldbag` `reward` `crown`(có) `hint`(có) `story`(có) `boss` `maze_free` `tutorial` | 2 |
| Cài đặt (tab) | `settings.tsx` | 🔊 📱 👁 ⌨ 🛠 🎵 🔔 🗣 🔠 📳 ⛶ 🆔 | `set_sound` `set_device` `set_view` `set_keys` `set_tools` `music` `sfx` `voice` `text_size` `vibrate` `fullscreen` `player_id` | 2 |
| Sưu tập (tab) | `collection.tsx` | 🗺 🎖 🐾 🏡 📖 🏅 🚚 | `stamp` `memento` `pet`(có) `village` `bestiary` `medal` `cart` | 2 |
| Chơi cùng / mạng | `lobby*.tsx`, `partyGuide.tsx`, `teamCard.tsx` | 📶 🌐 💻 🖥 📱 👥 👤 🔑 🚀 🙈 💾 🪪 🔌 | `net`(có) `lan` `wifi` `host` `join` `party` `player`(có) `code_key` `start` `hide` `save`(có) `badge` | 3 |
| Tạm dừng | `screens.tsx` Pause | 🔄 🏠 🔒 | `switch_player`(có) `base`(có) `lock`(có) | có |
| Vai / lớp | `paperDoll.tsx`, `race.tsx`, `teamCard.tsx`, `partyMarks.ts` | 🛡 🏹 🔮 ⚔ | `class_guardian` `class_ranger` `class_mage` | 3 |
| Trạng thái HUD / mê cung | `HudScene.ts`, `MazeScene.ts`, `partyMarks.ts` | 💤 😴 🤝 🔍 📡 🏮 ❤ 💖 ⏳ ⏱ | `sleep` `help`(có) `scan` `signal` `lantern`(có) `icons_core/heart` `cooldown` `timer` | 3 |
| Thẻ hướng dẫn / nghỉ | `tutorialArt.tsx`, `restNudge.tsx`, `memoryCard.ts` | 🤖 🦊 🐢 🐿 🐻 🦀 🍄 🐲 | chân dung pet / boss thật trong atlas (`pets`, `boss_*`) — emoji thú dễ thương **sai phong cách** | 2 |
| Khác (đơn lẻ) | xem phụ lục A | ~90 ký hiệu | quyết theo từng màn ở lô 3 | 3 |

## 2. Chuẩn icon (ngắn)
- **Lưới:** 64×64, vùng vẽ an toàn 4–60 (chừa 4 px cho quầng và viền), tâm thị giác (32, 32–34). Icon nền trong suốt; nút / ô vẽ khung tối bo góc (CSS), như icon chiêu nằm trong `skill_frame`.
- **Nét:** viền mực `#14122B` 3,5–4 px cho khối chính, 2–2,5 px cho chi tiết; không nét dưới 1,5 px (mất ở 44 px).
- **Khối:** 2 tông (mặt sáng trái-trên, mặt tối phải-dưới, `block()`), 1 vệt sáng trắng 2 px, quầng `glow` màu nhóm độ mờ 0,3–0,45.
- **Dáng:** góc cạnh kiểu giáp / robot anh hùng (vát góc, lục giác, đinh tán, lõi phát sáng). **Không** mặt cười, mắt to, thú dễ thương, bóng tròn mềm.
- **Bảng màu theo nghĩa** (`art/src/lib.mjs` `C`): hệ thống / điều hướng cyan `#2DE2FF` · tiền / Chiến lực vàng `#FFD23F` (tối `#B88400`) · đồng ý / tốt hơn lime `#9BFF3C` (tối `#4E9E12`) · huỷ / nguy hiểm cam `#FF7A1A` · yếu hơn / máu đỏ `#FF4D5E` (tối `#B3203A`) · đồng hành / sách tím `#B98CFF` · trang bị lam `#2F6BFF` · thép `#5B6478 / #8C97AD / #DDE6F5` · nền giáp `#232A45`.
- **Họ hình:** icon NPC dùng chung khiên lục giác viền màu chức năng (nhìn là biết "NPC"), icon dòng chiêu dùng huy hiệu tròn — khác khối để không lẫn.
- **Cỡ:** atlas xuất 1x (64 px) và 2x (128 px). Dùng trên màn: 44 px (nút cảm ứng tối thiểu), 30–32 px (chip, nhóm Balo), 20–24 px (đi kèm chữ, ví dụ ⚡ cạnh số). Dưới 20 px dùng bản đơn giản (lô 3 nếu cần).
- **Soát:** sheet 96 px + 44 px trên nút tối, nhìn bằng mắt; mỗi icon một hình bóng riêng, không dựa vào màu.

## 3. Lô 1 đã vẽ (18 icon)
- Nguồn vẽ: `art/src/icons_ui_lot1.mjs` (gọi từ `art/src/icons_ui.mjs`) → SVG `art/icons/icons_ui/<id>.svg` → atlas `public/assets/atlases/icons_ui{,@2x}.{png,json}` (bundle core). 28 khung cũ giữ nguyên từng byte.
- DOM: `<Icon atlas="icons_ui" frame="<id>" size={…} />` (loader tự nạp mọi atlas `icons_*`, không cần sửa).
- Sheet soát: `Docs/qa/icon-redesign/sheet-lot1.png` (96 px + 44 px). Lần soát đầu sửa 3 icon: `bag_gear` (kiếm bị khiên che, chỉ còn vạch), `bag_material` (cọc gỗ thừa, rối), `npc_smith` (đầu búa lệch cán).

| id | Thay cho | Hình |
|---|---|---|
| `tb_sort` | 🕒 ↓ Sắp xếp | 3 thanh thép dài→ngắn + mũi tên cyan chỉ xuống |
| `tb_quicksell` | 💰 Bán nhanh | túi vàng có tia chớp trắng + đồng xu bay |
| `tb_autoequip` | 🧥✨ Tự mặc đồ | giáp ngực lam lõi cyan + mũi tên vòng lime + sao |
| `cmp_up` | ↑ mạnh hơn | mũi tên lime vát dày |
| `cmp_same` | = bằng | 2 thanh thép vát |
| `cmp_down` | ↓ yếu hơn | mũi tên đỏ vát dày |
| `stat_power` | ⚡ Chiến lực | tia sét vàng trên lõi lục giác viền cam |
| `bag_gear` | ⚔️ Trang bị | khiên lục giác lam + kiếm thép chéo |
| `bag_potion` | 🧪 Vật phẩm dùng | bình máu giáp đỏ chữ thập (khớp bình máu thật) |
| `bag_book` | 📖 Sách kỹ năng | sách bìa giáp tím, ngọc chiêu cyan |
| `bag_material` | 🪵 Nguyên liệu | 2 thỏi thép + mảnh pha lê |
| `bag_favorite` | ⭐ Đã khóa/Ưa thích | sao vàng trong huy hiệu bát giác thép |
| `bag_history` | 🧾 Lịch sử bán (hết chữ "RECEIPT") | bảng kẹp giáp 3 dòng + mũi tên lime ra |
| `cur_goldbag` | 💰 túi vàng | túi vàng thắt dây cam, đồng lục giác |
| `npc_shop` | 🛒 | khiên NPC vàng + xe đẩy thùng hàng |
| `npc_quest` | ❗ | khiên NPC cam + chấm than vàng vát |
| `npc_talk` | 😊 🙂 | khiên NPC cyan + bóng thoại 3 chấm (không mặt cười) |
| `npc_smith` | 🔨 | khiên NPC cam + búa rèn trên đe, tia lửa |

## 4. Kế hoạch lô sau
| Lô | Nội dung | Số icon (ước) | Ghi chú |
|---|---|---|---|
| 2 | Hành trình, Cài đặt, Sưu tập, Tạm dừng / thắng (play, replay, help_q, read, unlock, reward, boss, maze_new, maze_free, race, castle, tutorial, stamp, memento, village, bestiary, medal, cart, 12 icon cài đặt) + thay emoji thú trong thẻ hướng dẫn bằng ảnh pet/boss có sẵn | ~36 | Sau khi Dev nối xong lô 1 |
| 3 | Chơi cùng / mạng, vai lớp, trạng thái HUD, vẽ lại `icons_core` (17), các ký hiệu đơn lẻ còn lại | ~45 + 17 | Theo phụ lục A |
| Dev | Nối khung thay emoji theo bảng 1.2 (Dev FE) — Designer không sửa `src/ui`, `src/game` | — | Thẻ đề xuất: "IN-38 nối icon lô 1" |

## 5. DQ mở
- DQ-IC-01: 😊 trong brief không thấy trong code; NPC đang nói ở HUD dùng 🙂 (`HudScene.ts`). Đã vẽ `npc_talk` cho cả hai.
- DQ-IC-02: ↑ ↓ trong câu chữ (ví dụ "↓ Giảm", "↑ Tăng" ở bảng sắp xếp) giữ dạng chữ hay thay icon — đề xuất thay bằng `cmp_up`/`cmp_down` cỡ 16 px cho đồng bộ.

## Phụ lục A. Toàn bộ ký hiệu đang dùng (script, 27/12)
Tổng: **170 ký hiệu khác nhau**, 757 lần dùng (dòng code, không tính chú thích, tệp test, json).

| Ký hiệu | Lần | Tệp |
|---|---|---|
| → | 48 | App, BootScene, HudScene, MazeScene, QuestProps, asyncLevel, base, bossPurify, c |
| ✓ | 33 | App, HudScene, MazeScene, album, base, collection, configPanel, hudGoals, journe |
| 🔒 | 32 | accountPin, album, base, collection, journeys, kitVault, lobby, lobbyNet, paperD |
| ⏳ | 27 | HudScene, MazeScene, accountId, accountPin, base, closeX, kitVault, lobby, lobby |
| ✖ | 24 | MazeScene, base, closeX, coach, journeys, lobby, lobbyNet, parentCorner, partyEm |
| ⭐ | 19 | App, MazeScene, base, collection, forgeGame, kitVault, lobby, setBenefits, teamC |
| 📜 | 17 | HudScene, hudGoals, journeys, questBoard, screens, station, tutorialArt, victory |
| ⏱ | 15 | base, charPanel, journeys, kitVault, paperDoll, perfMeter, race, screens, skillP |
| ➜ | 15 | base, lobby, partyGuide, trade, tutorialArt |
| ✔ | 14 | App, coach, parentCorner, partyGuide, reloadButton, teamCard, tutorialArt |
| ⚔ | 13 | base, charPanel, coach, hudGoals, journeys, kitVault, screens, setBenefits, sett |
| ★ | 13 | HudScene, MazeScene, album, base, petDetail, questBoard, race, screens, station |
| ✅ | 13 | base, bossPick, forgeGame, parentCorner, race, screens, setBenefits |
| 👑 | 13 | App, MazeScene, journeys, race, victory, victoryParty |
| 🔑 | 12 | accountPin, hudGoals, lobby, partyGuide |
| 📱 | 11 | lobby, settings |
| ⚡ | 11 | CombatFeel, HudScene, base, charPanel, collection, paperDoll, petDetail, race |
| 🤝 | 11 | HudScene, MazeScene, TouchControls, teamCard, tutorialArt, tutorials |
| 🔊 | 10 | accountId, lobby, parentCorner, readAloud, skillPopup |
| ⚠ | 10 | App, cheats, journeys, lobby, trade, updateChip |
| 🏡 | 9 | collection, race, restNudge, screens, victory |
| 🗺 | 9 | base, collection, lobby, lobbyNet, partyGuide, questBoard |
| 🏁 | 9 | HudScene, hudGoals, journeys, race |
| 💤 | 9 | HudScene, MazeScene, partyMarks, tutorialArt, tutorials |
| ❓ | 8 | accountId, accountPin, charPanel, coach, lobby, lobbyNet, npcIcons, screens |
| ✨ | 8 | FxView, base, coach, forgeGame, memoryCard, petDetail, setBenefits |
| 👻 | 7 | RaceView, race, settings |
| 🎒 | 7 | coach, npcIcons, screens, trade, tutorialArt |
| 🛡 | 7 | charPanel, paperDoll, partyMarks, race, screens, setBenefits, teamCard |
| 🐾 | 7 | collection, npcIcons, petDetail, restNudge, screens, swampMechs |
| 🚫 | 7 | lobby, paperDoll, parentCorner |
| 🚪 | 7 | App, exitGuide, fireflyCard, hudGoals, questBoard |
| 🔄 | 6 | base, lobbyNet, parentCorner, reloadButton, screens, tutorialArt |
| 📖 | 6 | base, collection, kitVault, screens, skillPopup |
| 🎁 | 6 | bossPick, journeys |
| 🪙 | 6 | base, station, trade, victory |
| 🧪 | 6 | HudScene, MazeScene, base, tutorialArt |
| 💀 | 6 | journeys |
| 🌀 | 5 | journeys, settings, victory |
| 🧥 | 5 | App, base, settings |
| 📶 | 5 | accountId, lobby, lobbyNet, partyGuide |
| 🔇 | 5 | parentCorner, readAloud, voiceOffChip |
| 📌 | 5 | base, screens, tutorialArt |
| 💡 | 5 | HudScene, journeys, petDetail, screens |
| ↓ | 5 | base, screens, trade |
| 😴 | 5 | MazeScene, lobby, restNudge, screens, victory |
| 🙈 | 5 | lobby, teamCard, trade |
| 🔍 | 5 | HudScene, MazeScene |
| 💰 | 4 | autosellSettings, base, journeys |
| ↑ | 4 | base, screens |
| 🚀 | 4 | lobby, partyGuide |
| 👤 | 4 | lobby |
| ⇄ | 4 | lobby, lobbyNet, tutorialArt |
| 🌐 | 4 | lobby, lobbyNet, parentCorner |
| 🏹 | 4 | paperDoll, partyMarks, race, teamCard |
| 💥 | 4 | base, kitVault, paperDoll |
| ✕ | 4 | base, journeys, notice, trade |
| ❤ | 4 | HudScene, MazeScene, fireflyCard, setBenefits |
| 📡 | 4 | HudScene, MazeScene, trade |
| 🔔 | 3 | settings |
| ↩ | 3 | kitVault, lobby, screens |
| 🏠 | 3 | lobbyNet, partyGuide, screens |
| 👥 | 3 | MazeScene, lobby |
| 💻 | 3 | lobby, lobbyNet |
| 🔓 | 3 | charPanel, journeys, lobby |
| 💧 | 3 | charPanel, setBenefits, skillPopup |
| 🔮 | 3 | partyMarks, race, teamCard |
| 🔁 | 3 | parentCorner, race, victory |
| 🙌 | 3 | MazeScene, teamCard, tutorialArt |
| 🧰 | 3 | fireflyCard, teamCard, victory |
| 🏮 | 3 | MazeScene, TouchControls, base |
| 🤖 | 3 | memoryCard, restNudge, tutorialArt |
| ❌ | 3 | accountPin, swampMechs |
| ⬇ | 3 | parentCorner |
| 🎵 | 2 | settings |
| 🤚 | 2 | coach, settings |
| ⏰ | 2 | parentCorner, settings |
| 👁 | 2 | album, settings |
| 🖼 | 2 | screens |
| 🕹 | 2 | coach, screens |
| 🗝 | 2 | screens, teamCard |
| ➕ | 2 | lobby, partyGuide |
| 👆 | 2 | charPanel, partyGuide |
| 💾 | 2 | lobby, lobbyNet |
| 🪪 | 2 | lobby, victory |
| ↔ | 2 | kitVault, lobby |
| ⚒ | 2 | base, forgeGame |
| ⏸ | 2 | journeys, updateChip |
| 🛤 | 2 | HudScene, race |
| 💎 | 2 | race |
| ⬆ | 2 | hudGoals, race |
| 😕 | 2 | victory |
| 🪵 | 2 | base |
| 🧾 | 2 | base |
| 🦊 | 2 | restNudge, tutorialArt |
| 🐢 | 2 | restNudge, tutorialArt |
| ⏯ | 2 | journeys, parentCorner |
| 🎯 | 2 | charPanel, station |
| 🎉 | 2 | coach, station |
| 🏪 | 2 | trade |
| 💖 | 2 | MazeScene, tutorialArt |
| 🏅 | 2 | collection |
| 🙂 | 2 | HudScene |
| 🔋 | 2 | CombatFeel |
| ❗ | 2 | npcIcons |
| 🗣 | 1 | settings |
| 🔠 | 1 | settings |
| 📝 | 1 | settings |
| 🔘 | 1 | settings |
| 📳 | 1 | settings |
| ⛶ | 1 | settings |
| ⌨ | 1 | settings |
| 🛠 | 1 | settings |
| 🔷 | 1 | screens |
| 🧭 | 1 | screens |
| ⛰ | 1 | screens |
| 🕘 | 1 | screens |
| ← | 1 | screens |
| ⏭ | 1 | screens |
| 👀 | 1 | partyGuide |
| 🔎 | 1 | lobby |
| 🎮 | 1 | lobby |
| 🟢 | 1 | lobby |
| 🔀 | 1 | lobby |
| 🖥 | 1 | lobby |
| 🔌 | 1 | lobby |
| 💨 | 1 | forgeGame |
| 🕊 | 1 | petDetail |
| 👇 | 1 | bossPick |
| 📸 | 1 | victory |
| 📤 | 1 | victory |
| 🎬 | 1 | album |
| 👈 | 1 | base |
| 🕒 | 1 | base |
| 🎚 | 1 | base |
| 🔤 | 1 | base |
| 🧩 | 1 | base |
| 🧍 | 1 | base |
| 🔥 | 1 | base |
| 🐻 | 1 | memoryCard |
| 🦀 | 1 | memoryCard |
| 🍄 | 1 | memoryCard |
| 🐲 | 1 | memoryCard |
| 🐿 | 1 | restNudge |
| 👪 | 1 | lobbyNet |
| 🏰 | 1 | journeys |
| 🎓 | 1 | journeys |
| 🎲 | 1 | journeys |
| 👟 | 1 | setBenefits |
| 😀 | 1 | partyEmote |
| 📋 | 1 | station |
| ➤ | 1 | trade |
| 🤕 | 1 | tutorialArt |
| 👕 | 1 | coach |
| 📲 | 1 | readAloud |
| 💫 | 1 | kitVault |
| 🕸 | 1 | kitVault |
| 🧱 | 1 | kitVault |
| 📵 | 1 | parentCorner |
| 🗑 | 1 | parentCorner |
| 🌈 | 1 | charPanel |
| 🚚 | 1 | collection |
| 🌲 | 1 | hudGoals |
| ✚ | 1 | TouchControls |
| 🏆 | 1 | CombatFeel |
| 🛒 | 1 | npcIcons |
| 🔨 | 1 | npcIcons |
| 🏷 | 1 | LevelView |
| ↺ | 1 | FxView |
| 🔼 | 1 | App |

## Phụ lục · Full HD lô 1: nút HUD vẽ lại (Heather, K-251227-154)
Lý do (Harry 27/12): máy tính Full HD, icon HUD chỉ cao 26–34 px, viền mực `#14122B` chìm trên nền nút tối nên hình mờ. Cách làm: cùng tên khung (code không đổi), nguồn `art/src/icons_ui_fullhd.mjs`; hình lấp ~90% ô, thêm VIỀN SÁNG `#DDE6F5` ngoài viền mực, bỏ quầng glow và chi tiết nhỏ hơn 3 đơn vị, nét mực 4–4.5. Dáng giáp/robot giữ nguyên.

| Khung | Atlas | Dùng ở | Thay đổi |
|---|---|---|---|
| `interact` | `icons_ui` | nút E (touch 34 px) | găng chỉ ngón to hơn, 2 vòng chạm cyan thay sao nhỏ |
| `help` | `icons_ui` | nút Giúp bạn (30 px) | hai nắm giáp to, chớp lime lớn |
| `lantern` | `icons_ui` | nút đèn (30 px) + HUD (16 px) | khung thép + lõi lửa to, bỏ quầng |
| `hud_pause` | `icons_ui` | nút Dừng (26 px) | 2 thanh dày có vạch cyan |
| `bag` | `icons_ui` | nút Balo (26 px) + tab căn cứ | thân to, khoá lục giác cyan lớn |
| `hint` | `icons_ui` | nút Gợi ý (26 px) | la bàn lục giác viền cyan, kim to |
| `potion_hp`, `potion_mana` | `icons_core` | nút Máu (30 px) | bình to, mực lỏng 2 tông, bỏ bọt nhỏ |

Sheet trước / sau: `Docs/qa/heather-lot1/before.png`, `after.png` (khung 128 / 44 / 30 px, nền tối). Dev không phải nối gì (cùng tên khung). Đề xuất (Dev/Ben quyết): atlas hiện chỉ có @1x và @2x; nếu màn Full HD vẫn mờ ở icon > 40 px, thêm @3x vào `SCALES` của `tools/asset-pipeline/build.mjs` (ngoài phạm vi Designer). Chưa làm: icon DOM lô 1 (Balo, Cửa hàng, Hành trình, Cài đặt) và nút đánh J / 3 nút chiêu, vì `Docs/design/FULLHD-ART.md` của Dom chưa có danh sách.

## Lịch sử
- v1.01 · 2026-12-27 · +Phụ lục Full HD lô 1: 7 khung nút HUD vẽ lại (viền sáng, hình to) · (Designer) Heather, K-251227-154
- v1.00 · 2026-12-27 · Tạo: kiểm kê 170 ký hiệu + 5 atlas, chuẩn icon, lô 1 18 icon (atlas icons_ui), kế hoạch lô 2–3 · (Designer) Dom · K-251227-129
