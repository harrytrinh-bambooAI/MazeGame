# Kiểm kê vật nhặt trên map · K-251227-192
Phiên bản: v1.00 · 2026-12-27

(Designer) Heather (DES-2). Yêu cầu Harry 27/12: "nhiều vật phẩm đang có dấu cộng / như y tế, hồi máu — kiểm lại các map, chưa có thì thiết kế lại và bổ sung".
Nguồn: `src/sim/level.ts` (SpawnKind), `src/sim/quests.ts` (bước pickup → spawn `supply`), `src/content/data/story.json` + `quests.json` (câu mục tiêu bước "pickup"), lớp hình `src/game/view/LevelView.ts`, `QuestProps.ts`, `CombatFeel.ts`, atlas `props_quest`, `tiles_<vùng>`, `icons_core`.
Cách kiểm: script `/tmp/hk192/audit.mjs` (đi hết bước pickup ở mọi vùng → khung trước/sau, đối chiếu khung có trong `public/assets/atlases/props_quest.json` sau `npm run assets`). Kết quả script: `rows 47 bad 0 atlasFrames 22 stop_flag true`.

## Kết luận
- Lỗi gốc: sim chỉ có MỘT loại spawn `supply` cho mọi bước "nhặt" của cốt truyện / nhiệm vụ phụ / hợp đồng và nhiệm vụ "Thu hồi vật tư". Lớp hình vẽ tất cả bằng `supply_crate` có **chữ thập lime** → trẻ đọc là "hộp cứu thương / hồi máu"; chìa, bản vẽ, lá thư, ngọc… trông y hệt nhau. Xe hộ tống cũng mượn thùng này; cờ ga dừng mượn dấu "!" nhiệm vụ.
- Sửa (chỉ lớp hình, sim/golden không đổi): 16 khung mới trong atlas `props_quest` (`art/src/props_pickups.mjs`) + `supply_crate` bỏ chữ thập (đai ốc lục giác). Chọn khung theo câu mục tiêu của bước ở `src/game/view/pickupLook.ts` (bảng từ khoá → khung; "vật tư" → thùng theo vùng). Test: `src/game/view/pickupLook.test.ts` kiểm mọi câu pickup trong nội dung ra khung riêng.
- Còn lại: **0** vật nhặt dùng hình tạm / chung. Không cần đợt sau (17 hình < 40).

## Bảng 1 · Vật nhặt của bước nhiệm vụ (spawn `supply`) theo vùng
| Vật (câu mục tiêu) | Nguồn | Vùng | Khung trước | Tạm / chung? | Khung sau | Có trong atlas |
|---|---|---|---|---|---|---|
| Lấy mảnh bảng chỉ đường sau phòng bẫy | MQ01-03 | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_sign` | có |
| Tìm sơ đồ mạch bị đảo chiều | MQ03-03 | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_blueprint` | có |
| Thu bản ghi cố định trong máy | MQ03-04 | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_record` | có |
| Thu hai bộ phận cầu ở hai phòng lân cận | MQ05-03 | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_part` | có |
| Tìm bản ghi điều khiển trong tháp | MQ06-03 | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_record` | có |
| Nhặt ba chi tiết sửa chữa | MQ07-01 | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_part` | có |
| Lấy bản vẽ Ngày Vĩnh Cửu | MQ07-04 | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_blueprint` | có |
| Tìm ba phần bản ghi | MQ08-02 | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_record` | có |
| Tìm ba lá thư trong hòm kẹt dưới rễ | SQ-THU-01 | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_letter` | có |
| Thu hồi bánh xe | SQ-BUON-01 | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_wheel` | có |
| Mang bản vẽ trong xưởng về bàn rèn | SQ-REN-01 | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_blueprint` | có |
| Phục hồi bản thiết kế | SQ-REN-02 | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_blueprint` | có |
| Thu hồi ba kiện hàng đánh dấu | SQ-BUON-03 | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_parcel` | có |
| Tìm ba bản đo luồng sương | SQ-REN-03 | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_record` | có |
| Tìm bản thiết kế bộ ở phòng phụ | SQ-REN-04 | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_blueprint` | có |
| Đưa bản rèn Nhật Nguyệt về xưởng | SQ-REN-05 | sun_moon_castle | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_blueprint` | có |
| Tìm chìa cửa phụ | find_key | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa cửa phụ | find_key | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa cửa phụ | find_key | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa cửa phụ | find_key | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa cửa phụ | find_key | sun_moon_castle | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa ở hai nhánh | find_key | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa ở hai nhánh | find_key | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa ở hai nhánh | find_key | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa ở hai nhánh | find_key | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Tìm chìa ở hai nhánh | find_key | sun_moon_castle | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_key` | có |
| Thu vật liệu sửa cổng | defend_gate | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_material` | có |
| Thu vật liệu sửa cổng | defend_gate | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_material` | có |
| Thu vật liệu sửa cổng | defend_gate | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_material` | có |
| Thu hai bộ phận | repair | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_part` | có |
| Thu hai bộ phận | repair | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_part` | có |
| Thu hai bộ phận | repair | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_part` | có |
| Nhặt lại vật tư | thief | forest | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_forest` | có |
| Nhặt lại vật tư | thief | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_crystal_mine` | có |
| Nhặt lại vật tư | thief | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_mist_swamp` | có |
| Nhặt lại vật tư | thief | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_gear_citadel` | có |
| Nhặt lại vật tư | thief | sun_moon_castle | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_sun_moon_castle` | có |
| Nhặt ngọc năng lượng | energy_gem | forest | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_gem` | có |
| Nhặt ngọc năng lượng | energy_gem | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_gem` | có |
| Nhặt ngọc năng lượng | energy_gem | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_gem` | có |
| Nhặt ngọc năng lượng | energy_gem | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_gem` | có |
| Nhặt ngọc năng lượng | energy_gem | sun_moon_castle | `supply_crate` (chữ thập lime) | tạm + chung | `pickup_gem` | có |
| Nhặt N thùng vật tư | supplies | forest | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_forest` | có |
| Nhặt N thùng vật tư | supplies | crystal_mine | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_crystal_mine` | có |
| Nhặt N thùng vật tư | supplies | mist_swamp | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_mist_swamp` | có |
| Nhặt N thùng vật tư | supplies | gear_citadel | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_gear_citadel` | có |
| Nhặt N thùng vật tư | supplies | sun_moon_castle | `supply_crate` (chữ thập lime) | tạm + chung | `supply_crate_sun_moon_castle` | có |

## Bảng 2 · Vật / điểm nhặt khác trên map
| Loại | Vùng | Khung hiện tại | Tạm / chung? | Đề xuất / xử lý |
|---|---|---|---|---|
| Chìa vùng (`key`, nhặt mở cửa) | Rừng, Mỏ, Đầm, Thành Cổ, Lâu Đài | `tiles_<vùng>/key` (lá / pha lê / … theo vùng) | riêng | giữ |
| Rương thường (`chest`) | 5 vùng | `tiles_<vùng>/chest_closed/open` | riêng theo vùng | giữ |
| Rương kho báu (`treasure`) | 5 vùng | `props_quest/treasure_chest_*` (viền vàng) | riêng | giữ |
| Mảnh bản đồ (`clue`) | 5 vùng | `props_quest/clue` (hologram cam) | riêng | giữ |
| Lồng cư dân (`cage`) | 5 vùng | `props_quest/cage_*` | riêng | giữ |
| Trụ sáng (`light`) | 5 vùng | `tiles_<vùng>/light_pillar_*` | riêng | giữ |
| Điểm tương tác cốt truyện (`beacon`) | 5 vùng | `icons_core/quest_marker` "!" | đúng nghĩa (dấu "làm việc ở đây") | giữ |
| Cờ ga xe hộ tống (`stop`) | vùng có hộ tống | `icons_core/quest_marker` "!" xanh (mượn) | **tạm** | → `props_quest/stop_flag` (cờ lime) |
| Xe hộ tống (`cart`) | vùng có hộ tống | `props_quest/supply_crate` ×1.5 (chữ thập) | **chung** | thùng mới không chữ thập (đai ốc) |
| Quả cầu chiêu thử (skill trial) | 5 vùng | `icons_skills/<chiêu>` | riêng theo chiêu | giữ |
| Điểm an toàn (`safe`, đứng vào hồi máu) | mọi vùng + Làng | `tiles_<vùng>/safe_pad` có dấu cộng | dấu cộng **đúng nghĩa** (ô này hồi máu thật), là ô sàn không phải vật nhặt | giữ (ghi chú cho owner) |
| Bình máu / bình mana | — | không rơi trên map (chỉ ở Balo / HUD: `icons_core/potion_hp`, `potion_mana`) | — | ngoài phạm vi (không phải vật trên map) |

## Ảnh
- Sheet trước / sau: `Docs/qa/heather-map-items/truoc.png`, `Docs/qa/heather-map-items/sau.png` (96 px + cỡ trong trận 32 px).
- Trong trận mỗi vùng (667×375 và 1920×1080): `Docs/qa/heather-map-items/e2e/` — spec `tests/e2e/heather192_map_items.spec.ts`.

## Lịch sử
- v1.00 · 2026-12-27 · tạo bảng kiểm kê + xử lý 17 khung · Heather (DES-2), K-251227-192
